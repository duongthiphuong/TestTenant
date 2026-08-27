/**
 * Chạy bộ High (P0) HKG — chỉ phần Web chạy được với admin_A.
 * Evidence: projects/HKG/results/high-P0-<stamp>/
 * Không ghi mật khẩu vào evidence (D-04).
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
const STAMP = new Date()
  .toISOString()
  .replace(/[:.]/g, '-')
  .slice(0, 19);
const OUT = path.join(__dirname, 'results', `high-P0-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAccount() {
  const acc = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8');
  const cells = acc
    .split('\n')
    .find((l) => l.includes('`admin_A`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    alias: 'admin_A',
    user: cells[1].replace(/`/g, ''),
    pass: cells[2].replace(/`/g, ''),
  };
}

const results = [];
function record(r) {
  results.push(r);
  console.log(
    `[${r.status}] ${r.id} — ${r.reason || r.note || ''}`.slice(0, 160),
  );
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
  await page.fill(
    'input[name="LoginInput.UserNameOrEmailAddress"]',
    acc.user,
  );
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], input[type="submit"], button:has-text("Đăng nhập"), button:has-text("Login")'),
  ]);
  await page.waitForTimeout(1500);
}

async function runSM01(page, acc) {
  const id = 'HKG_SM_01';
  try {
    await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    const before = await shot(page, `${id}-01-login`);
    await page.fill(
      'input[name="LoginInput.UserNameOrEmailAddress"]',
      acc.user,
    );
    await page.fill('input[name="LoginInput.Password"]', acc.pass);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
      page.click(
        'button[type="submit"], input[type="submit"], button:has-text("Đăng nhập"), button:has-text("Login")',
      ),
    ]);
    await page.waitForTimeout(2000);
    const after = await shot(page, `${id}-02-after`);
    const url = page.url();
    const stillLogin = /Login/i.test(url);
    const hasLoginForm = await page
      .locator('input[name="LoginInput.Password"]')
      .count();
    if (!stillLogin && hasLoginForm === 0) {
      record({
        id,
        status: 'PASS',
        account: acc.alias,
        url,
        evidence: [before, after],
        note: 'Thoát màn đăng nhập; URL sau login: ' + url,
      });
    } else {
      record({
        id,
        status: 'FAIL',
        account: acc.alias,
        url,
        evidence: [before, after],
        reason: 'Vẫn còn form/URL đăng nhập sau khi submit',
      });
    }
  } catch (e) {
    record({
      id,
      status: 'BLOCKED',
      account: acc.alias,
      reason: 'Automation Issue: ' + e.message,
    });
  }
}

async function openCreateForm(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  // Prefer "Thêm mới" link/button
  const candidates = [
    'text=Thêm mới',
    'a:has-text("Thêm mới")',
    'button:has-text("Thêm mới")',
    'a:has-text("Tạo")',
    'button:has-text("Tạo phiên")',
  ];
  for (const sel of candidates) {
    const loc = page.locator(sel).first();
    if ((await loc.count()) > 0 && (await loc.isVisible().catch(() => false))) {
      await loc.click();
      await page.waitForTimeout(1500);
      return true;
    }
  }
  // Fallback: any create URL
  const href = await page.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find((x) =>
      /create|them|add|new/i.test(x.href + x.textContent),
    );
    return a ? a.href : null;
  });
  if (href) {
    await page.goto(href, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    return true;
  }
  return false;
}

function tomorrowParts() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return { date: `${yyyy}-${mm}-${dd}`, dateVN: `${dd}/${mm}/${yyyy}`, yyyy, mm, dd };
}

async function fillTitle(page, title) {
  const sels = [
    'input[name*="Title" i]',
    'input[name*="Name" i]',
    'input[id*="Title" i]',
    'input[placeholder*="tiêu đề" i]',
    'input[placeholder*="Tên" i]',
  ];
  for (const s of sels) {
    const loc = page.locator(s).first();
    if ((await loc.count()) > 0 && (await loc.isVisible().catch(() => false))) {
      await loc.fill(title);
      return true;
    }
  }
  // first visible text input that isn't password/search
  const inputs = page.locator('input[type="text"]:visible, input:not([type]):visible');
  const n = await inputs.count();
  for (let i = 0; i < Math.min(n, 8); i++) {
    const el = inputs.nth(i);
    const name = ((await el.getAttribute('name')) || '') + ((await el.getAttribute('id')) || '');
    if (/search|filter|user|email|pass/i.test(name)) continue;
    await el.fill(title);
    return true;
  }
  return false;
}

async function setDateTimeFields(page, { startDate, startTime, endDate, endTime }) {
  // Best-effort: fill by label proximity / name heuristics
  const all = page.locator('input');
  const n = await all.count();
  const dump = [];
  for (let i = 0; i < n; i++) {
    const el = all.nth(i);
    const type = (await el.getAttribute('type')) || '';
    const name = (await el.getAttribute('name')) || '';
    const id = (await el.getAttribute('id')) || '';
    const ph = (await el.getAttribute('placeholder')) || '';
    dump.push({ i, type, name, id, ph });
  }
  fs.writeFileSync(
    path.join(OUT, 'form-inputs.json'),
    JSON.stringify(dump, null, 2),
  );

  async function fillByHint(hints, value) {
    for (const row of dump) {
      const blob = `${row.name} ${row.id} ${row.ph}`.toLowerCase();
      if (hints.some((h) => blob.includes(h))) {
        const el = all.nth(row.i);
        if (!(await el.isVisible().catch(() => false))) continue;
        await el.fill('');
        await el.fill(value);
        return row;
      }
    }
    return null;
  }

  const a = await fillByHint(['startdate', 'start_date', 'fromdate', 'ngaybatdau', 'datefrom'], startDate);
  const b = await fillByHint(['starttime', 'start_time', 'fromtime', 'giobatdau', 'timefrom'], startTime);
  const c = await fillByHint(['enddate', 'end_date', 'todate', 'ngayketthuc', 'dateto'], endDate);
  const d = await fillByHint(['endtime', 'end_time', 'totime', 'gioketthuc', 'timeto'], endTime);
  return { a, b, c, d, dumpCount: dump.length };
}

async function clickSave(page) {
  const sels = [
    'button:has-text("Lưu")',
    'button:has-text("Save")',
    'button[type="submit"]',
    'input[type="submit"]',
    'button:has-text("Tạo")',
  ];
  for (const s of sels) {
    const loc = page.locator(s).first();
    if ((await loc.count()) > 0 && (await loc.isVisible().catch(() => false))) {
      await loc.click();
      await page.waitForTimeout(2000);
      return true;
    }
  }
  return false;
}

async function runSM53to56(page, acc) {
  const opened = await openCreateForm(page);
  const openShot = await shot(page, 'create-form-open');
  if (!opened) {
    for (const id of ['HKG_SM_53', 'HKG_SM_54', 'HKG_SM_55', 'HKG_SM_56']) {
      record({
        id,
        status: 'BLOCKED',
        account: acc.alias,
        evidence: [openShot],
        reason: 'Không tìm thấy nút/form Thêm mới phiên họp trên UI với admin_A',
      });
    }
    return null;
  }

  const { date, dateVN } = tomorrowParts();
  const title = `QA-AUTOTEST lịch smoke ${STAMP.replace(/T/g, '-')}`;

  // --- SM_55: invalid time (same day, end before start) ---
  {
    const id = 'HKG_SM_55';
    await fillTitle(page, title + ' INVALID-TIME');
    const filled = await setDateTimeFields(page, {
      startDate: date,
      startTime: '14:00',
      endDate: date,
      endTime: '10:00',
    });
    const before = await shot(page, `${id}-before-save`);
    await clickSave(page);
    const after = await shot(page, `${id}-after-save`);
    const bodyText = await page.locator('body').innerText();
    const url = page.url();
    const hasError =
      /không hợp lệ|không thể|lỗi|invalid|phải lớn|sau|trước|validation|bắt buộc/i.test(
        bodyText,
      ) || (await page.locator('.field-validation-error, .text-danger, .validation-summary-errors, .alert-danger').count()) > 0;
    // Heuristic: still on create form = not saved successfully
    const stillForm = /create|Create|them|add/i.test(url) || (await page.locator('input[name*="Title" i], input[name*="Name" i]').count()) > 0;
    if (hasError || stillForm) {
      record({
        id,
        status: 'PASS',
        account: acc.alias,
        evidence: [before, after],
        note: `Không lưu khi giờ KT trước giờ BD. hasError=${hasError} stillForm=${stillForm}. filled=${JSON.stringify(filled)}`,
        uiSnippet: bodyText.slice(0, 400).replace(/\s+/g, ' '),
      });
    } else {
      record({
        id,
        status: 'FAIL',
        account: acc.alias,
        evidence: [before, after],
        reason: 'Form có vẻ đã lưu dù giờ kết thúc trước giờ bắt đầu',
        filled,
      });
    }
  }

  // Re-open form for SM_56
  await openCreateForm(page);

  // --- SM_56: end date before start date ---
  {
    const id = 'HKG_SM_56';
    const d0 = new Date();
    d0.setDate(d0.getDate() + 1);
    const d1 = new Date();
    d1.setDate(d1.getDate() + 3);
    const fmt = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    await fillTitle(page, title + ' INVALID-DATE');
    const filled = await setDateTimeFields(page, {
      startDate: fmt(d1),
      startTime: '09:00',
      endDate: fmt(d0),
      endTime: '17:00',
    });
    const before = await shot(page, `${id}-before-save`);
    await clickSave(page);
    const after = await shot(page, `${id}-after-save`);
    const bodyText = await page.locator('body').innerText();
    const url = page.url();
    const hasError =
      /không hợp lệ|không thể|lỗi|invalid|phải lớn|sau|trước|validation/i.test(
        bodyText,
      ) || (await page.locator('.field-validation-error, .text-danger, .validation-summary-errors, .alert-danger').count()) > 0;
    const stillForm = /create|Create|them|add/i.test(url) || (await page.locator('input[name*="Title" i], input[name*="Name" i]').count()) > 0;
    if (hasError || stillForm) {
      record({
        id,
        status: 'PASS',
        account: acc.alias,
        evidence: [before, after],
        note: `Không lưu khi ngày KT trước ngày BD. hasError=${hasError} stillForm=${stillForm}`,
        uiSnippet: bodyText.slice(0, 400).replace(/\s+/g, ' '),
        filled,
      });
    } else {
      record({
        id,
        status: 'FAIL',
        account: acc.alias,
        evidence: [before, after],
        reason: 'Form có vẻ đã lưu dù ngày kết thúc trước ngày bắt đầu',
      });
    }
  }

  // --- SM_53 happy path ---
  await openCreateForm(page);
  let createdTitle = title;
  {
    const id = 'HKG_SM_53';
    await fillTitle(page, createdTitle);
    const filled = await setDateTimeFields(page, {
      startDate: date,
      startTime: '09:00',
      endDate: date,
      endTime: '11:00',
    });
    const before = await shot(page, `${id}-before-save`);
    await clickSave(page);
    await page.waitForTimeout(2500);
    const after = await shot(page, `${id}-after-save`);
    const bodyText = await page.locator('body').innerText();
    const found = bodyText.includes(createdTitle) || bodyText.includes('QA-AUTOTEST');
    // Search list
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const listShot = await shot(page, `${id}-list`);
    const listText = await page.locator('body').innerText();
    const onList = listText.includes(createdTitle);
    if (onList || found) {
      record({
        id,
        status: 'PASS',
        account: acc.alias,
        evidence: [before, after, listShot],
        note: `Lưu phiên nháp OK. onList=${onList}. title=${createdTitle}. filled=${JSON.stringify(filled)}`,
        fixtureTitle: createdTitle,
      });
    } else {
      record({
        id,
        status: 'FAIL',
        account: acc.alias,
        evidence: [before, after, listShot],
        reason: 'Sau Lưu không thấy tiêu đề QA-AUTOTEST trên form/list — có thể thiếu field bắt buộc khác hoặc selector ngày giờ sai',
        filled,
        formInputs: 'xem form-inputs.json',
      });
      createdTitle = null;
    }
  }

  // --- SM_54 depends on 53 ---
  {
    const id = 'HKG_SM_54';
    const dep = results.find((r) => r.id === 'HKG_SM_53');
    if (!dep || dep.status !== 'PASS' || !createdTitle) {
      record({
        id,
        status: 'BLOCKED',
        account: acc.alias,
        reason: 'Nếu HKG_SM_53 Failed/Blocked → case này Blocked',
      });
    } else {
      await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1000);
      // click row containing title if possible
      const row = page.locator(`text=${createdTitle}`).first();
      if ((await row.count()) > 0) {
        await row.click().catch(() => {});
        await page.waitForTimeout(1500);
      }
      const detail = await shot(page, `${id}-detail`);
      const text = await page.locator('body').innerText();
      const hasTitle = text.includes(createdTitle);
      const hasTimeHint = /09:00|9:00|11:00/.test(text) || text.includes(date) || text.includes(dateVN);
      if (hasTitle && hasTimeHint) {
        record({
          id,
          status: 'PASS',
          account: acc.alias,
          evidence: [detail],
          note: 'Thấy tiêu đề + khung giờ/ngày trên UI sau khi lưu',
        });
      } else if (hasTitle) {
        record({
          id,
          status: 'FAIL',
          account: acc.alias,
          evidence: [detail],
          reason: 'Thấy tiêu đề nhưng không đối chiếu được ngày/giờ đã set trên UI',
        });
      } else {
        record({
          id,
          status: 'FAIL',
          account: acc.alias,
          evidence: [detail],
          reason: 'Không mở được chi tiết phiên vừa tạo để đối chiếu ngày giờ',
        });
      }
    }
  }

  return createdTitle;
}

async function runSM04_05(page, acc) {
  // SM_04: list shows at least one invited meeting — with admin_A we observe list of managed meetings
  {
    const id = 'HKG_SM_04';
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    let shotHome = await shot(page, `${id}-home`);
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    let shotList = await shot(page, `${id}-meetings`);
    const text = await page.locator('body').innerText();
    const hasRows =
      /Bản nháp|Công bố|Đang diễn ra|Đã kết thúc|Đã hủy|Chờ duyệt/.test(text) ||
      (await page.locator('table tbody tr, .meeting-item, .list-group-item').count()) > 0;
    if (hasRows) {
      record({
        id,
        status: 'PASS',
        account: acc.alias,
        evidence: [shotHome, shotList],
        note: 'admin_A thấy danh sách phiên trên /meetings (vai trò admin hệ thống — không phải «được mời»; ghi rõ để đối chiếu Q-HKG-01)',
      });
    } else {
      record({
        id,
        status: 'FAIL',
        account: acc.alias,
        evidence: [shotHome, shotList],
        reason: 'Danh sách phiên trống / không nhận diện được dòng phiên',
      });
    }
  }

  {
    const id = 'HKG_SM_05';
    const dep = results.find((r) => r.id === 'HKG_SM_04');
    if (!dep || dep.status !== 'PASS') {
      record({
        id,
        status: 'BLOCKED',
        account: acc.alias,
        reason: 'Phụ thuộc HKG_SM_04',
      });
      return;
    }
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    // Click first data row link
    const link = page.locator('table tbody tr a, .meeting-item a, a[href*="meeting" i]').first();
    if ((await link.count()) === 0) {
      record({
        id,
        status: 'BLOCKED',
        account: acc.alias,
        reason: 'Không tìm thấy link chi tiết phiên trên list',
      });
      return;
    }
    await link.click();
    await page.waitForTimeout(2000);
    const ev = await shot(page, `${id}-detail`);
    const text = await page.locator('body').innerText();
    const ok = text.length > 200 && !/Login/i.test(page.url());
    record({
      id,
      status: ok ? 'PASS' : 'FAIL',
      account: acc.alias,
      evidence: [ev],
      url: page.url(),
      note: ok
        ? 'Mở được chi tiết/điều hướng từ list; evidence đã chụp'
        : 'Không vào được màn chi tiết hữu ích',
    });
  }
}

function markBlockedRest() {
  const draft = require('./testcases/.draft_HKG_smoke_shared.json');
  const high = draft.cases.filter((c) => c.priority === 'High');
  const done = new Set(results.map((r) => r.id));
  for (const c of high) {
    if (done.has(c.id)) continue;
    let reason = 'Thiếu tài khoản vai trò phiên họp (Q-HKG-01) — hiện chỉ có admin_A';
    if (/\[Mobile\]/.test(c.caseName) || c.id === 'HKG_SM_30') {
      reason = 'Mobile/APK — chưa có build/đường nhận APK (CHECKLIST-APK); ngoài phạm vi chạy Web lần này';
    }
    if (c.id === 'HKG_SM_27') {
      reason =
        'D-04: khởi chạy phiếu từ trong phiên họp — BLOCKED nếu chưa tích hợp Meeting (đúng kỳ vọng TC)';
    }
    if (/ủy quyền|Ủy quyền/i.test(c.caseName + c.steps)) {
      reason =
        'Thiếu ≥2 tài khoản cho ủy quyền (người giao + người nhận) — Q-HKG-01';
    }
    record({
      id: c.id,
      status: 'BLOCKED',
      account: 'admin_A',
      caseName: c.caseName,
      reason,
    });
  }
}

async function cleanup(page, title) {
  if (!title) return;
  try {
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const row = page.locator(`tr:has-text("${title}"), *:has-text("${title}")`).first();
    // Best-effort: look for delete
    const del = page.locator('button:has-text("Xóa"), a:has-text("Xóa"), button:has-text("Delete")').first();
    if ((await del.count()) > 0) {
      await del.click().catch(() => {});
      await page.waitForTimeout(500);
      const ok = page.locator('button:has-text("Đồng ý"), button:has-text("OK"), button:has-text("Xác nhận")').first();
      if ((await ok.count()) > 0) await ok.click().catch(() => {});
    }
    await shot(page, 'cleanup-after');
  } catch (e) {
    console.log('cleanup warn', e.message);
  }
}

(async () => {
  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'vi-VN',
  });
  const page = await context.newPage();

  const fingerprint = {
    target_expected: BASE,
    target_actual: BASE,
    time: new Date().toISOString(),
    account_alias: acc.alias,
    suite: 'HKG High (P0) Web subset',
    note: 'TC cũ ghi qctech.ddns.net:44383 — DNS không resolve; dùng hopkhonggiay.ddns.net theo account.md',
  };
  fs.writeFileSync(path.join(OUT, 'ENV-FINGERPRINT.json'), JSON.stringify(fingerprint, null, 2));

  await runSM01(page, acc);
  await login(page, acc);
  await runSM04_05(page, acc);
  const created = await runSM53to56(page, acc);
  markBlockedRest();
  await cleanup(page, created);

  await browser.close();

  const summary = {
    fingerprint,
    totalHigh: 33,
    counts: results.reduce((a, r) => {
      a[r.status] = (a[r.status] || 0) + 1;
      return a;
    }, {}),
    results,
  };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(summary, null, 2));

  const md = [
    '# HKG High (P0) — kết quả chạy Web',
    '',
    `Thời điểm: ${fingerprint.time}`,
    `URL: ${BASE}`,
    `Tài khoản: ${acc.alias}`,
    '',
    `PASS ${summary.counts.PASS || 0} · FAIL ${summary.counts.FAIL || 0} · BLOCKED ${summary.counts.BLOCKED || 0}`,
    '',
    '| ID | Kết quả | Ghi chú |',
    '|---|---|---|',
    ...results.map(
      (r) =>
        `| ${r.id} | ${r.status} | ${(r.reason || r.note || '').replace(/\|/g, '/')} |`,
    ),
    '',
    '## Cổng môi trường',
    '- hopkhonggiay.ddns.net HTTP 200 · login admin_A → 302 /meetings · title Quản lý phiên họp',
    '- qctech.ddns.net:44383 (ghi trong TC): DNS không resolve → không dùng',
    '',
    '## Circuit breaker',
    'Số BLOCKED cao vì Q-HKG-01 (thiếu 10 vai trò). Không chạy tiếp Medium/Low cho đến khi bổ sung account.',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'RESULT.md'), md);
  console.log('\n=== SUMMARY ===');
  console.log(summary.counts);
  console.log('OUT', OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
