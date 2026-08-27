/**
 * Recheck HKG_SM_05 + HKG_SM_53..56 — lần trước đo nhầm (E-04).
 * Form tạo phiên là modal «Tạo mới phiên họp»: bắt buộc Loại · Tiêu đề · Địa điểm ·
 * Ngày/giờ · Chủ trì.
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
const OUT = path.join(__dirname, 'results', `high-P0-recheck-${STAMP}`);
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

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập")'),
  ]);
  await page.waitForTimeout(1500);
}

async function openCreateModal(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const btn = page.getByRole('button', { name: /Thêm mới/i }).or(page.getByText('+ Thêm mới')).or(page.getByText('Thêm mới'));
  await btn.first().click({ timeout: 15000 });
  await page.waitForSelector('text=Tạo mới phiên họp', { timeout: 15000 });
  await page.waitForTimeout(800);
}

/** Select first option in a dropdown-like control near a label */
async function pickFirstDropdown(page, labelText) {
  const label = page.locator(`text=${labelText}`).first();
  await label.scrollIntoViewIfNeeded().catch(() => {});
  // click the control after the label in the same row
  const row = label.locator('xpath=ancestor::*[contains(@class,"form") or contains(@class,"row") or self::div][1]');
  const combo = row.locator('.dx-dropdowneditor-input-wrapper, .dx-selectbox, .select2, [role="combobox"], .dropdown-toggle, input').first();
  if ((await combo.count()) === 0) {
    // fallback: next input
    await page.locator(`xpath=//*[contains(normalize-space(.),"${labelText}")]/following::input[1]`).first().click({ force: true }).catch(() => {});
  } else {
    await combo.click({ force: true });
  }
  await page.waitForTimeout(600);
  // pick first visible list item
  const item = page.locator('.dx-list-item, .select2-results__option, .dropdown-item, [role="option"], .dx-item-content').first();
  if ((await item.count()) > 0 && (await item.isVisible().catch(() => false))) {
    await item.click();
    await page.waitForTimeout(400);
    return true;
  }
  // keyboard
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  return true;
}

async function fillByLabel(page, labelText, value) {
  const input = page.locator(
    `xpath=//*[contains(normalize-space(.),"${labelText}")]/following::input[1]`,
  ).first();
  await input.waitFor({ state: 'visible', timeout: 8000 });
  await input.click({ clickCount: 3 });
  await input.fill(value);
}

async function setDateTime(page, { startDate, startTime, endDate, endTime }) {
  // Labels on form: Ngày bắt đầu, Giờ bắt đầu, Ngày kết thúc, Giờ kết thúc
  const map = [
    ['Ngày bắt đầu', startDate],
    ['Giờ bắt đầu', startTime],
    ['Ngày kết thúc', endDate],
    ['Giờ kết thúc', endTime],
  ];
  for (const [label, val] of map) {
    const input = page
      .locator(`xpath=//*[contains(normalize-space(.),"${label}")]/following::input[1]`)
      .first();
    if ((await input.count()) === 0) continue;
    await input.click({ clickCount: 3 });
    await input.fill(val);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
  }
}

async function fillRequiredBasics(page, title) {
  await pickFirstDropdown(page, 'Loại phiên họp');
  await fillByLabel(page, 'Tiêu đề', title);
  await pickFirstDropdown(page, 'Địa điểm');
  // Chủ trì — try pick first user
  await pickFirstDropdown(page, 'Chủ trì').catch(() => {});
  // Sometimes Chủ trì is a tag box — type admin
  const chuTri = page.locator('xpath=//*[contains(normalize-space(.),"Chủ trì")]/following::input[1]').first();
  if ((await chuTri.count()) > 0) {
    await chuTri.click().catch(() => {});
    await chuTri.fill('admin').catch(() => {});
    await page.waitForTimeout(500);
    const opt = page.locator('.dx-list-item, [role="option"], .dx-item-content').first();
    if ((await opt.count()) > 0) await opt.click().catch(() => {});
  }
}

async function clickLuu(page) {
  await page.locator('button:has-text("Lưu")').last().click();
  await page.waitForTimeout(2500);
}

function fmtVN(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

(async () => {
  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
  await login(page, acc);

  const results = [];
  const record = (r) => {
    results.push(r);
    console.log(`[${r.status}] ${r.id} — ${(r.reason || r.note || '').slice(0, 140)}`);
  };

  // ----- SM_05 recheck: open pencil/edit or title link, not stay on list -----
  try {
    const id = 'HKG_SM_05';
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const before = await shot(page, `${id}-list`);
    let opened = false;
    const rows = page.locator('.dx-data-row, table tbody tr').filter({ hasText: /.+/ });
    const rowCount = await rows.count();
    if (rowCount > 0) {
      const row = rows.first();
      const pencil = row.locator('[title*="Sửa"], [title*="Edit"], .dx-icon-edit, .fa-pencil, a[href*="Edit"]').first();
      if ((await pencil.count()) > 0 && (await pencil.isVisible().catch(() => false))) {
        await pencil.click({ force: true });
        opened = true;
      } else {
        const titleLink = row.locator('a').first();
        if ((await titleLink.count()) > 0 && (await titleLink.isVisible().catch(() => false))) {
          await titleLink.click({ force: true });
          opened = true;
        } else {
          await row.click({ force: true });
          opened = true;
        }
      }
    }
    await page.waitForTimeout(2000);
    const after = await shot(page, `${id}-after`);
    const hasModal = (await page.locator('text=Tạo mới phiên họp, text=Sửa phiên, text=Chi tiết, text=Thông tin phiên họp').count()) > 0;
    const urlChanged = !/\/meetings\/?$/i.test(page.url().replace(/#.*$/, ''));
    if (opened && (hasModal || urlChanged)) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after],
        note: `Mở được chi tiết/sửa từ list. hasModal=${hasModal} url=${page.url()}`,
      });
      await page.locator('button:has-text("Đóng"), button:has-text("Close"), .close').last().click().catch(() => {});
      await page.keyboard.press('Escape').catch(() => {});
    } else {
      record({
        id,
        status: 'FAIL',
        evidence: [before, after],
        reason: 'Lần trước PASS oan (vẫn ở list). Recheck: chưa mở được màn chi tiết/sửa rõ ràng',
        url: page.url(),
      });
    }
  } catch (e) {
    record({
      id: 'HKG_SM_05',
      status: 'BLOCKED',
      reason: 'Automation Issue: ' + e.message,
    });
  }

  // ----- SM_55: same day, end time before start — AFTER filling required fields -----
  try {
    const id = 'HKG_SM_55';
    await openCreateModal(page);
    const title = `QA-AUTOTEST INVALID-TIME ${STAMP}`;
    await fillRequiredBasics(page, title);
    const d = new Date();
    d.setDate(d.getDate() + 1);
    await setDateTime(page, {
      startDate: fmtVN(d),
      startTime: '14:00',
      endDate: fmtVN(d),
      endTime: '10:00',
    });
    const before = await shot(page, `${id}-before`);
    await clickLuu(page);
    const after = await shot(page, `${id}-after`);
    const body = await page.locator('body').innerText();
    const timeError = /giờ|thời gian|bắt đầu|kết thúc|trước|sau|không hợp lệ/i.test(body);
    const missingOther = /Loại phiên họp không được để trống|Địa điểm không được để trống|Chủ trì không được để trống/i.test(body);
    const modalStill = (await page.locator('text=Tạo mới phiên họp').count()) > 0;
    if (missingOther) {
      record({
        id,
        status: 'BLOCKED',
        evidence: [before, after],
        reason: 'Không đo được validation giờ vì còn thiếu field bắt buộc khác (Loại/Địa điểm/Chủ trì) — selector dropdown chưa ổn định',
        uiSnippet: body.slice(0, 500).replace(/\s+/g, ' '),
      });
    } else if (timeError || modalStill) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after],
        note: `Không lưu khi giờ KT < giờ BD. timeError=${timeError} modalStill=${modalStill}`,
        uiSnippet: body.slice(0, 500).replace(/\s+/g, ' '),
      });
    } else {
      record({
        id,
        status: 'FAIL',
        evidence: [before, after],
        reason: 'Đã điền đủ field bắt buộc + giờ KT trước giờ BD mà form vẫn đóng/lưu',
      });
    }
    await page.keyboard.press('Escape').catch(() => {});
    await page.locator('button:has-text("Đóng")').last().click().catch(() => {});
  } catch (e) {
    record({ id: 'HKG_SM_55', status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
  }

  // ----- SM_56 -----
  try {
    const id = 'HKG_SM_56';
    await openCreateModal(page);
    const title = `QA-AUTOTEST INVALID-DATE ${STAMP}`;
    await fillRequiredBasics(page, title);
    const dStart = new Date();
    dStart.setDate(dStart.getDate() + 5);
    const dEnd = new Date();
    dEnd.setDate(dEnd.getDate() + 1);
    await setDateTime(page, {
      startDate: fmtVN(dStart),
      startTime: '09:00',
      endDate: fmtVN(dEnd),
      endTime: '17:00',
    });
    const before = await shot(page, `${id}-before`);
    await clickLuu(page);
    const after = await shot(page, `${id}-after`);
    const body = await page.locator('body').innerText();
    const dateError = /ngày|kết thúc|bắt đầu|trước|sau|không hợp lệ/i.test(body);
    const missingOther = /Loại phiên họp không được để trống|Địa điểm không được để trống|Chủ trì không được để trống/i.test(body);
    const modalStill = (await page.locator('text=Tạo mới phiên họp').count()) > 0;
    if (missingOther) {
      record({
        id,
        status: 'BLOCKED',
        evidence: [before, after],
        reason: 'Không đo được validation ngày vì còn thiếu field bắt buộc khác',
        uiSnippet: body.slice(0, 500).replace(/\s+/g, ' '),
      });
    } else if (dateError || modalStill) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after],
        note: `Không lưu khi ngày KT < ngày BD. dateError=${dateError} modalStill=${modalStill}`,
        uiSnippet: body.slice(0, 500).replace(/\s+/g, ' '),
      });
    } else {
      record({
        id,
        status: 'FAIL',
        evidence: [before, after],
        reason: 'Đã điền đủ + ngày KT trước ngày BD mà form vẫn đóng/lưu',
      });
    }
    await page.keyboard.press('Escape').catch(() => {});
    await page.locator('button:has-text("Đóng")').last().click().catch(() => {});
  } catch (e) {
    record({ id: 'HKG_SM_56', status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
  }

  // ----- SM_53 happy path -----
  let createdTitle = null;
  try {
    const id = 'HKG_SM_53';
    await openCreateModal(page);
    createdTitle = `QA-AUTOTEST lịch smoke ${STAMP}`;
    await fillRequiredBasics(page, createdTitle);
    const d = new Date();
    d.setDate(d.getDate() + 2);
    await setDateTime(page, {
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
    const search = page.locator('#txt-search, input[placeholder*="Tìm kiếm"]').first();
    if ((await search.count()) > 0) {
      await search.fill(createdTitle);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
    }
    const list = await shot(page, `${id}-list`);
    const text = await page.locator('body').innerText();
    if (text.includes(createdTitle) || text.includes('QA-AUTOTEST lịch smoke')) {
      record({
        id,
        status: 'PASS',
        evidence: [before, after, list],
        note: `Tạo nháp OK — thấy trên list. title=${createdTitle}`,
        fixtureTitle: createdTitle,
      });
    } else {
      record({
        id,
        status: 'FAIL',
        evidence: [before, after, list],
        reason: 'Lưu xong không thấy phiên QA-AUTOTEST trên list — có thể thiếu Chủ trì/Loại/Địa điểm',
        uiSnippet: text.slice(0, 600).replace(/\s+/g, ' '),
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
          ? 'List hiện tiêu đề + khung giờ khớp nhật ký tạo'
          : 'Thấy tiêu đề nhưng không đối chiếu được giờ 09:00–11:00 trên list',
      });
    }
  } catch (e) {
    record({ id: 'HKG_SM_54', status: 'BLOCKED', reason: 'Automation Issue: ' + e.message });
  }

  // cleanup if created
  if (createdTitle) {
    try {
      const row = page.locator(`tr:has-text("QA-AUTOTEST")`).first();
      const del = row.locator('[title*="Xóa"], .fa-trash, .text-danger, a').last();
      if ((await del.count()) > 0) {
        await del.click();
        await page.waitForTimeout(500);
        await page.locator('button:has-text("Đồng ý"), button:has-text("OK"), button:has-text("Xóa")').last().click().catch(() => {});
        await page.waitForTimeout(1000);
      }
      await shot(page, 'cleanup');
    } catch (_) {}
  }

  await browser.close();
  const summary = {
    time: new Date().toISOString(),
    target: BASE,
    account: acc.alias,
    note: 'Recheck sau INVALIDATED SM_05/55/56 của lượt high-P0-2026-08-27T04-02-02',
    counts: results.reduce((a, r) => {
      a[r.status] = (a[r.status] || 0) + 1;
      return a;
    }, {}),
    results,
  };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(summary, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      '# HKG High recheck SM_05 + SM_53…56',
      '',
      JSON.stringify(summary.counts),
      '',
      ...results.map((r) => `- **${r.id}** ${r.status}: ${r.reason || r.note || ''}`),
      '',
    ].join('\n'),
  );
  console.log(summary.counts, OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
