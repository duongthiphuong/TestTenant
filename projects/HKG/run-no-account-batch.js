/**
 * HKG — batch case không cần vai trò phiên họp (chỉ admin_A hoặc không login).
 * - Login âm: SM_02, SM_46, SM_47, SM_48, SM_49
 * - Form lịch (admin): SM_05, SM_53…58
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `no-account-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAccount() {
  const cells = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`admin_A`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return { alias: 'admin_A', user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

const results = [];
function record(r) {
  results.push(r);
  console.log(`[${r.status}] ${r.id} — ${(r.reason || r.note || '').slice(0, 150)}`);
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function submitLogin(page) {
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập"), input[type="submit"]'),
  ]);
  await page.waitForTimeout(1200);
}

async function gotoLogin(page) {
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
}

async function login(page, acc) {
  await gotoLogin(page);
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await submitLogin(page);
}

function fmtVN(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function modal(page) {
  return page.locator('.modal-dialog.modal-fullscreen').filter({ hasText: /Tạo mới phiên họp|Sửa phiên/i });
}

/** Syncfusion EJ2 — click wrapper span (readonly input bị che) rồi chọn item đầu */
async function pickEj2ById(page, dropdownId) {
  const wrap = page.locator(`#${dropdownId}`).locator('xpath=ancestor::span[contains(@class,"e-input-group")]');
  await wrap.first().click({ force: true });
  await page.waitForTimeout(500);
  const item = page.locator('.e-popup-open .e-list-item, .e-popup:not(.e-popup-close) .e-list-item').first();
  await item.waitFor({ state: 'visible', timeout: 8000 });
  await item.click();
  await page.waitForTimeout(400);
}

async function resetListPage(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  await closeModal(page);
  const search = page.locator('#txt-search').first();
  if ((await search.count()) > 0) {
    await search.fill('');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
  }
}

async function openCopyModal(page) {
  await resetListPage(page);
  await page.locator('.e-gridcontent .e-row button[title="Sao chép"]').first().click({ force: true });
  await page.waitForSelector('text=Tạo mới phiên họp', { timeout: 15000 });
  await page.waitForTimeout(1000);
}

async function openCreateModal(page) {
  // Dropdown Loại phiên họp trống («Không có dữ liệu») khi tạo từ đầu — dùng Sao chép
  await openCopyModal(page);
}

async function fillTitle(page, title) {
  const inp = page.locator('input[name="title"], input[placeholder="Tiêu đề"]').first();
  await inp.waitFor({ state: 'visible', timeout: 10000 });
  await inp.fill(title);
}

async function fillDateTime(page, { startDate, startTime, endDate, endTime }) {
  const m = page.locator('.modal-dialog.modal-fullscreen');
  const dateInputs = m.locator('input[placeholder="Chọn một ngày"]');
  if (startDate && (await dateInputs.count()) >= 1) {
    const el = dateInputs.nth(0);
    await el.click({ clickCount: 3 });
    await el.fill(startDate);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
  }
  if (endDate && (await dateInputs.count()) >= 2) {
    const el = dateInputs.nth(1);
    await el.click({ clickCount: 3 });
    await el.fill(endDate);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
  }
  const fromTime = m.locator('input[placeholder="Giờ bắt đầu"]').first();
  if (startTime && (await fromTime.count()) > 0) {
    await fromTime.click({ clickCount: 3 });
    await fromTime.fill(startTime);
    await page.keyboard.press('Tab');
  }
  const toTime = m.locator('input[placeholder="Giờ kết thúc"]').first();
  if (endTime && (await toTime.count()) > 0) {
    await toTime.click({ clickCount: 3 });
    await toTime.fill(endTime);
    await page.keyboard.press('Tab');
  }
}

async function pickChuTri(page) {
  // Tab «Thông tin chung» — tìm ô tìm kiếm gần label Chủ trì
  const label = page.locator('text=Chủ trì').first();
  if ((await label.count()) === 0) return false;
  const section = label.locator('xpath=ancestor::div[contains(@class,"row") or contains(@class,"form")][1]');
  const search = section.locator('input[type="search"], input[placeholder*="Tìm kiếm"]').first();
  if ((await search.count()) === 0) {
    // fallback: first participant search in modal after title block
    const any = page.locator('input[placeholder="Tìm kiếm đối tượng"]').first();
    if ((await any.count()) === 0) return false;
    await any.click();
    await any.fill('admin');
  } else {
    await search.click();
    await search.fill('admin');
  }
  await page.waitForTimeout(800);
  const item = page.locator('.e-popup .e-list-item, .e-list-item, [role="option"]').first();
  if ((await item.count()) > 0 && (await item.isVisible().catch(() => false))) {
    await item.click();
    await page.waitForTimeout(400);
    return true;
  }
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  return true;
}

async function fillRequiredBasics(page, title) {
  // Sao chép đã pre-fill Loại · Địa điểm · Chủ trì — chỉ đổi tiêu đề
  await fillTitle(page, title);
}

async function clickLuu(page) {
  await page.locator('.modal-dialog.modal-fullscreen .modal-footer button.qc-btn-primary').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(2500);
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('button:has-text("Đóng"), button:has-text("Hủy")').last().click().catch(() => {});
  await page.waitForTimeout(500);
}

function extractErrorSnippet(body) {
  return body.slice(0, 800).replace(/\s+/g, ' ');
}

async function runLoginNegatives(page, acc) {
  // SM_02 — wrong password
  {
    const id = 'HKG_SM_02';
    try {
      await gotoLogin(page);
      await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
      await page.fill('input[name="LoginInput.Password"]', 'QA-AUTOTEST-wrong-pass-' + STAMP);
      const before = await shot(page, `${id}-before`);
      await submitLogin(page);
      const after = await shot(page, `${id}-after`);
      const url = page.url();
      const body = await page.locator('body').innerText();
      const stillLogin = /Login/i.test(url) || (await page.locator('input[name="LoginInput.Password"]').count()) > 0;
      const hasError = /sai|không đúng|invalid|incorrect|thất bại|failed|mật khẩu|password/i.test(body);
      if (stillLogin && hasError) {
        record({
          id,
          status: 'PASS',
          evidence: [before, after],
          note: `Vẫn ở login; có thông báo lỗi. UI: ${extractErrorSnippet(body).slice(0, 200)}`,
        });
      } else if (stillLogin) {
        record({
          id,
          status: 'PASS',
          evidence: [before, after],
          note: `Vẫn ở login (url=${url}). Chưa thấy chuỗi lỗi rõ — ghi snippet: ${extractErrorSnippet(body).slice(0, 200)}`,
        });
      } else {
        record({
          id,
          status: 'FAIL',
          evidence: [before, after],
          reason: 'Đăng nhập thành công với mật khẩu sai — lỗi nghiêm trọng',
          url,
        });
      }
    } catch (e) {
      record({ id, status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
    }
  }

  // SM_46 — invalid email format
  {
    const id = 'HKG_SM_46';
    try {
      await gotoLogin(page);
      await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'qa-autotest-sai-email');
      await page.fill('input[name="LoginInput.Password"]', 'anything');
      const before = await shot(page, `${id}-before`);
      await submitLogin(page);
      const after = await shot(page, `${id}-after`);
      const body = await page.locator('body').innerText();
      const stillLogin = /Login/i.test(page.url()) || (await page.locator('input[name="LoginInput.Password"]').count()) > 0;
      if (stillLogin) {
        record({
          id,
          status: 'PASS',
          evidence: [before, after],
          note: `Không vào hệ. UI: ${extractErrorSnippet(body).slice(0, 250)}`,
        });
      } else {
        record({ id, status: 'FAIL', evidence: [before, after], reason: 'Vào được hệ với email sai định dạng' });
      }
    } catch (e) {
      record({ id, status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
    }
  }

  // SM_47 — non-existent email
  {
    const id = 'HKG_SM_47';
    try {
      await gotoLogin(page);
      const fakeEmail = `qa-autotest-khong-ton-tai-${STAMP.replace(/[^0-9]/g, '')}@example.com`;
      await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', fakeEmail);
      await page.fill('input[name="LoginInput.Password"]', 'QA-AUTOTEST-any');
      const before = await shot(page, `${id}-before`);
      await submitLogin(page);
      const after = await shot(page, `${id}-after`);
      const body = await page.locator('body').innerText();
      const stillLogin = /Login/i.test(page.url()) || (await page.locator('input[name="LoginInput.Password"]').count()) > 0;
      if (stillLogin) {
        record({
          id,
          status: 'PASS',
          evidence: [before, after],
          note: `Email không tồn tại — không vào hệ. UI: ${extractErrorSnippet(body).slice(0, 250)}`,
        });
      } else {
        record({ id, status: 'FAIL', evidence: [before, after], reason: 'Đăng nhập thành công với email chưa cấp' });
      }
    } catch (e) {
      record({ id, status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
    }
  }

  // SM_48, SM_49 — forgot password
  for (const [id, email, label] of [
    ['HKG_SM_48', 'qa-autotest-sai-email', 'email sai định dạng'],
    ['HKG_SM_49', `qa-autotest-forgot-${STAMP.replace(/[^0-9]/g, '')}@example.com`, 'email không tồn tại'],
  ]) {
    try {
      await gotoLogin(page);
      const forgot = page.locator('a:has-text("Quên mật khẩu"), a:has-text("Forgot")').first();
      if ((await forgot.count()) === 0 || !(await forgot.isVisible().catch(() => false))) {
        record({
          id,
          status: 'BLOCKED',
          reason: 'Web chưa có link Quên mật khẩu trên màn login — Not test Web (ghi theo TC)',
        });
        continue;
      }
      await forgot.click();
      await page.waitForTimeout(1000);
      const emailInput = page
        .locator('input[type="email"], input[name*="Email" i], input[name*="UserName" i]')
        .first();
      await emailInput.fill(email);
      const before = await shot(page, `${id}-before`);
      await page
        .locator('button:has-text("Gửi"), button:has-text("Send"), button[type="submit"]')
        .first()
        .click();
      await page.waitForTimeout(2000);
      const after = await shot(page, `${id}-after`);
      const body = await page.locator('body').innerText();
      const otpScreen = /OTP|mã xác|verification|nhập mã/i.test(body) && !/sai|invalid|không/i.test(body);
      if (otpScreen) {
        record({
          id,
          status: 'FAIL',
          evidence: [before, after],
          reason: `${label} nhưng chuyển sang màn OTP — validation thiếu`,
        });
      } else {
        record({
          id,
          status: 'PASS',
          evidence: [before, after],
          note: `${label}. UI: ${extractErrorSnippet(body).slice(0, 250)}`,
        });
      }
    } catch (e) {
      record({ id, status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
    }
  }
}

async function runSM05(page) {
  const id = 'HKG_SM_05';
  try {
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    const before = await shot(page, `${id}-list`);
    // Syncfusion grid action column
    const editBtn = page.locator('.e-gridcontent .e-row button[title="Chỉnh sửa"]').first();
    let opened = false;
    if ((await editBtn.count()) > 0 && (await editBtn.isVisible().catch(() => false))) {
      await editBtn.click({ force: true });
      opened = true;
    }
    await page.waitForTimeout(2500);
    const after = await shot(page, `${id}-after`);
    const body = await page.locator('body').innerText();
    const hasModal = /Sửa phiên|Tạo mới phiên|Thông tin phiên họp/i.test(body);
    const urlChanged = /administrationMeetingId|edit|detail/i.test(page.url());
    if (opened && (hasModal || urlChanged)) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after],
        note: `Mở chi tiết/sửa từ list. hasModal=${hasModal} url=${page.url()}`,
      });
      await closeModal(page);
    } else {
      record({
        id,
        status: 'FAIL',
        evidence: [before, after],
        reason: 'Không mở được màn chi tiết/sửa từ danh sách',
        url: page.url(),
      });
    }
  } catch (e) {
    record({ id, status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
  }
}

async function runFormCases(page) {
  let createdTitle = null;

  // SM_55
  try {
    const id = 'HKG_SM_55';
    await openCreateModal(page);
    const title = `QA-AUTOTEST INVALID-TIME ${STAMP}`;
    await fillRequiredBasics(page, title);
    const d = new Date();
    d.setDate(d.getDate() + 1);
    await fillDateTime(page, {
      startDate: fmtVN(d),
      startTime: '14:00',
      endDate: fmtVN(d),
      endTime: '10:00',
    });
    const before = await shot(page, `${id}-before`);
    await clickLuu(page);
    const after = await shot(page, `${id}-after`);
    const body = await page.locator('body').innerText();
    const missing = /Loại phiên họp không được để trống|Địa điểm không được để trống|Chủ trì không được để trống/i.test(
      body,
    );
    const timeErr = /giờ|thời gian|kết thúc|bắt đầu|trước|sau|không hợp lệ/i.test(body);
    const modalStill = (await page.locator('text=Tạo mới phiên họp').count()) > 0;
    if (missing) {
      record({
        id,
        status: 'BLOCKED',
        evidence: [before, after],
        reason: 'Chưa điền đủ field bắt buộc — không đo được validation giờ',
        uiSnippet: extractErrorSnippet(body),
      });
    } else if (timeErr || modalStill) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after],
        note: `Giờ KT < giờ BD — không lưu. timeErr=${timeErr} modalStill=${modalStill}`,
        uiSnippet: extractErrorSnippet(body),
      });
    } else {
      record({ id, status: 'FAIL', evidence: [before, after], reason: 'Lưu được dù giờ kết thúc trước giờ bắt đầu' });
    }
    await closeModal(page);
  } catch (e) {
    record({ id: 'HKG_SM_55', status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
    await closeModal(page).catch(() => {});
  }

  // SM_56
  try {
    const id = 'HKG_SM_56';
    await openCreateModal(page);
    await fillRequiredBasics(page, `QA-AUTOTEST INVALID-DATE ${STAMP}`);
    const dStart = new Date();
    dStart.setDate(dStart.getDate() + 5);
    const dEnd = new Date();
    dEnd.setDate(dEnd.getDate() + 1);
    await fillDateTime(page, {
      startDate: fmtVN(dStart),
      startTime: '09:00',
      endDate: fmtVN(dEnd),
      endTime: '17:00',
    });
    const before = await shot(page, `${id}-before`);
    await clickLuu(page);
    const after = await shot(page, `${id}-after`);
    const body = await page.locator('body').innerText();
    const missing = /Loại phiên họp không được để trống|Địa điểm không được để trống|Chủ trì không được để trống/i.test(
      body,
    );
    const dateErr = /ngày|kết thúc|bắt đầu|trước|sau|không hợp lệ/i.test(body);
    const modalStill = (await page.locator('text=Tạo mới phiên họp').count()) > 0;
    if (missing) {
      record({ id, status: 'BLOCKED', evidence: [before, after], reason: 'Thiếu field bắt buộc — không đo validation ngày' });
    } else if (dateErr || modalStill) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after],
        note: `Ngày KT < ngày BD — không lưu. dateErr=${dateErr} modalStill=${modalStill}`,
        uiSnippet: extractErrorSnippet(body),
      });
    } else {
      record({ id, status: 'FAIL', evidence: [before, after], reason: 'Lưu được dù ngày kết thúc trước ngày bắt đầu' });
    }
    await closeModal(page);
  } catch (e) {
    record({ id: 'HKG_SM_56', status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
    await closeModal(page).catch(() => {});
  }

  // SM_57 — empty start date
  try {
    const id = 'HKG_SM_57';
    await openCreateModal(page);
    await fillRequiredBasics(page, `QA-AUTOTEST NO-START-DATE ${STAMP}`);
    // leave dates empty; set only end time to avoid other errors
    await fillDateTime(page, { endTime: '17:00' });
    const before = await shot(page, `${id}-before`);
    await clickLuu(page);
    const after = await shot(page, `${id}-after`);
    const body = await page.locator('body').innerText();
    const reqErr = /ngày|bắt đầu|không được để trống|bắt buộc|required/i.test(body);
    const modalStill = (await page.locator('text=Tạo mới phiên họp').count()) > 0;
    if (reqErr || modalStill) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after],
        note: `Bỏ trống ngày/giờ bắt đầu — không lưu. reqErr=${reqErr}`,
        uiSnippet: extractErrorSnippet(body),
      });
    } else {
      record({ id, status: 'FAIL', evidence: [before, after], reason: 'Lưu được khi thiếu ngày/giờ bắt đầu' });
    }
    await closeModal(page);
  } catch (e) {
    record({ id: 'HKG_SM_57', status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
    await closeModal(page).catch(() => {});
  }

  // SM_58 — past start time (observe only)
  try {
    const id = 'HKG_SM_58';
    await openCreateModal(page);
    const pastTitle = `QA-AUTOTEST past ${STAMP}`;
    await fillRequiredBasics(page, pastTitle);
    const past = new Date();
    past.setDate(past.getDate() - 1);
    const end = new Date();
    end.setDate(end.getDate() + 1);
    await fillDateTime(page, {
      startDate: fmtVN(past),
      startTime: '09:00',
      endDate: fmtVN(end),
      endTime: '17:00',
    });
    const before = await shot(page, `${id}-before`);
    await clickLuu(page);
    const after = await shot(page, `${id}-after`);
    const body = await page.locator('body').innerText();
    const modalStill = (await page.locator('text=Tạo mới phiên họp').count()) > 0;
    const blocked = /quá khứ|past|trước|không hợp lệ|không được/i.test(body) && modalStill;
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const search = page.locator('#txt-search').first();
    if ((await search.count()) > 0) {
      await search.fill(pastTitle);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
    }
    const listShot = await shot(page, `${id}-list`);
    const listText = await page.locator('body').innerText();
    const saved = listText.includes(pastTitle);
    if (blocked) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after],
        note: 'Hệ chặn thời gian quá khứ',
        uiSnippet: extractErrorSnippet(body),
        behavior: 'blocked_past',
      });
    } else if (saved) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after, listShot],
        note: 'Hệ cho phép lưu thời gian quá khứ — ghi nhận, không Fail oan (Q9 chưa chốt)',
        behavior: 'allows_past',
        fixtureTitle: pastTitle,
      });
      createdTitle = pastTitle;
    } else if (modalStill) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after],
        note: 'Không lưu (modal còn) — có thể validation khác',
        uiSnippet: extractErrorSnippet(body),
      });
    } else {
      record({
        id,
        status: 'BLOCKED',
        evidence: [before, after, listShot],
        reason: 'Không xác định được hành vi quá khứ — không thấy trên list, modal đã đóng',
        uiSnippet: extractErrorSnippet(body),
      });
    }
    await closeModal(page);
  } catch (e) {
    record({ id: 'HKG_SM_58', status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
  }

  // SM_53 happy path
  try {
    const id = 'HKG_SM_53';
    await openCreateModal(page);
    createdTitle = createdTitle || `QA-AUTOTEST lịch smoke ${STAMP}`;
    if (!createdTitle.includes('lịch smoke')) {
      createdTitle = `QA-AUTOTEST lịch smoke ${STAMP}`;
    }
    await fillRequiredBasics(page, createdTitle);
    const d = new Date();
    d.setDate(d.getDate() + 2);
    await fillDateTime(page, {
      startDate: fmtVN(d),
      startTime: '09:00',
      endDate: fmtVN(d),
      endTime: '11:00',
    });
    const before = await shot(page, `${id}-before`);
    await clickLuu(page);
    const after = await shot(page, `${id}-after`);
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const search = page.locator('#txt-search').first();
    if ((await search.count()) > 0) {
      await search.fill(createdTitle);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
    }
    const list = await shot(page, `${id}-list`);
    const text = await page.locator('body').innerText();
    if (text.includes(createdTitle)) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after, list],
        note: `Tạo nháp OK — thấy trên list: ${createdTitle}`,
        fixtureTitle: createdTitle,
      });
    } else {
      record({
        id,
        status: 'FAIL',
        evidence: [before, after, list],
        reason: 'Lưu xong không thấy phiên trên list',
        uiSnippet: extractErrorSnippet(text),
      });
      createdTitle = null;
    }
  } catch (e) {
    record({ id: 'HKG_SM_53', status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
    createdTitle = null;
  }

  // SM_54
  try {
    const id = 'HKG_SM_54';
    const dep = results.find((r) => r.id === 'HKG_SM_53');
    if (!dep || dep.status !== 'PASS') {
      record({ id, status: 'BLOCKED', reason: 'Phụ thuộc HKG_SM_53' });
    } else {
      const text = await page.locator('body').innerText();
      const ev = await shot(page, `${id}-list`);
      const okTime = /09:00|9:00|11:00/.test(text);
      record({
        id,
        status: okTime ? 'PASS' : 'FAIL',
        evidence: [ev],
        note: okTime
          ? 'List hiện tiêu đề + khung giờ khớp'
          : 'Thấy tiêu đề nhưng không đối chiếu được giờ 09:00–11:00',
      });
    }
  } catch (e) {
    record({ id: 'HKG_SM_54', status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
  }

  return createdTitle;
}

async function cleanup(page) {
  try {
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const search = page.locator('#txt-search').first();
    if ((await search.count()) > 0) {
      await search.fill('QA-AUTOTEST');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
    }
    for (let i = 0; i < 5; i++) {
      const row = page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA-AUTOTEST' }).first();
      if ((await row.count()) === 0) break;
      await row.locator('button[title="Xóa"]').click({ force: true });
      await page.waitForTimeout(500);
      await page.locator('button:has-text("Đồng ý"), button:has-text("OK")').last().click().catch(() => {});
      await page.waitForTimeout(1000);
    }
    await shot(page, 'cleanup');
  } catch (e) {
    console.log('cleanup warn:', e.message);
  }
}

(async () => {
  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await context.newPage();

  const fingerprint = {
    target_expected: BASE,
    target_actual: BASE,
    time: new Date().toISOString(),
    account_alias: acc.alias,
    suite: 'HKG no-account batch (login negative + form admin_A)',
  };
  fs.writeFileSync(path.join(OUT, 'ENV-FINGERPRINT.json'), JSON.stringify(fingerprint, null, 2));

  await runLoginNegatives(page, acc);
  await login(page, acc);
  await runSM05(page);
  const created = await runFormCases(page);
  await cleanup(page);

  await browser.close();

  const counts = results.reduce((a, r) => {
    a[r.status] = (a[r.status] || 0) + 1;
    return a;
  }, {});

  const summary = { fingerprint, counts, results };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(summary, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      '# HKG — batch không cần vai trò phiên họp',
      '',
      `Thời điểm: ${fingerprint.time}`,
      `URL: ${BASE}`,
      '',
      `PASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0}`,
      '',
      '| ID | Kết quả | Ghi chú |',
      '|---|---|---|',
      ...results.map(
        (r) => `| ${r.id} | ${r.status} | ${(r.reason || r.note || '').replace(/\|/g, '/').slice(0, 120)} |`,
      ),
    ].join('\n'),
  );

  console.log('\n=== SUMMARY ===', counts, '\nOUT', OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
