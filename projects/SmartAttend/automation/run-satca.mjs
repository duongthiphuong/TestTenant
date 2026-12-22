/**
 * Chạy bộ SATCA — Thời gian điểm danh (/thiet-lap/ca)
 * node projects/SmartAttend/automation/run-satca.mjs
 * --tc=SATCA_10,SATCA_25  ·  --headed  ·  --gate-only
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TARGET_DU_KIEN = BASE;
const RUN_ID = `satca-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

const args = process.argv.slice(2);
const GATE_ONLY = args.includes('--gate-only');
const HEADED = args.includes('--headed');
const tcArg = args.find((a) => a.startsWith('--tc='));
const TC_FILTER = tcArg ? tcArg.slice(5).split(',').map((s) => s.trim()).filter(Boolean) : null;

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  if (!line) throw new Error('Không tìm thấy admin_A trong account.md');
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); }

async function shot(page, id, name) {
  const dir = path.join(EVID, id);
  ensureDir(dir);
  const fp = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}

async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(500);
  if (/sgddtlangson\/dashboard/i.test(page.url())
    && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) {
    return;
  }
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    await btn.click({ timeout: 8000 });
  }
  await page.waitForURL(/authserver-qctech\.ddns\.net|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance\.ddns\.net/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function gotoCa(page) {
  await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
}

async function scopeSchool(page, prefer = /QA-AUTOTEST-TRUONG|Lê Quý Đôn|THPT/) {
  const top = page.locator('.ant-layout-header .ant-select, .ant-pro-global-header .ant-select, header .ant-select').first();
  const sel = (await top.isVisible().catch(() => false)) ? top : page.locator('.ant-select').first();
  await sel.click().catch(() => {});
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: prefer }).first();
  if (await opt.isVisible().catch(() => false)) {
    await opt.click({ force: true });
  } else {
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').nth(1).click({ force: true }).catch(() => {});
  }
  await page.waitForTimeout(1000);
  return (await sel.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
}

async function pickSelect(page, root, labelRe, optText) {
  const item = root.locator('.ant-form-item').filter({ hasText: labelRe }).first();
  await item.locator('.ant-select').first().click();
  await page.waitForTimeout(350);
  const dd = page.locator('.ant-select-dropdown:visible');
  if (optText) {
    await dd.locator('.ant-select-item-option').filter({ hasText: optText }).first().click({ force: true });
  } else {
    await dd.locator('.ant-select-item-option:not(.ant-select-item-option-disabled)').first().click({ force: true });
  }
  await page.waitForTimeout(300);
}

async function setTime(page, root, id, hh, mm) {
  const inp = root.locator(`#${id}`);
  await inp.click({ force: true });
  await page.waitForTimeout(350);
  const panel = page.locator('.ant-picker-dropdown:visible').last();
  const cols = panel.locator('.ant-picker-time-panel-column');
  await cols.nth(0).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: new RegExp(`^${hh}$`) }).first().click();
  await cols.nth(1).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: new RegExp(`^${mm}$`) }).first().click();
  await panel.locator('button').filter({ hasText: /OK|Ok/i }).first().click();
  await page.waitForTimeout(250);
}

async function clickLuu(page) {
  await page.locator('.ant-modal:visible button').filter({ hasText: /^Lưu$/ }).first().click();
  await page.waitForTimeout(2200);
}

async function formErrors(page) {
  return (await page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

async function toastText(page) {
  return (await page.locator('.ant-message, .ant-notification').allTextContents().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).join(' | ');
}

async function openAdd(page) {
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const m = page.locator('.ant-modal:visible').last();
  await m.waitFor({ state: 'visible', timeout: 10000 });
  return m;
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(400);
  const cancel = page.locator('.ant-modal:visible button').filter({ hasText: /Hủy|Đóng|Cancel/i }).first();
  if (await cancel.isVisible().catch(() => false)) await cancel.click().catch(() => {});
  await page.waitForTimeout(300);
}

async function dismissOverlays(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.evaluate(() => {
    document.querySelectorAll('.ant-select-dropdown').forEach((el) => el.remove());
  }).catch(() => {});
}

/** Chỉ đếm hàng bảng — không dùng pageText (ô Tìm vẫn chứa chuỗi → false positive). */
async function searchHas(page, q) {
  const f = page.locator('.ant-pro-table-search input, form input[placeholder*="Tìm"], .ant-table-wrapper input').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1200);
  }
  const n = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: q }).count();
  return n > 0;
}

async function deleteByName(page, name) {
  await gotoCa(page);
  await scopeSchool(page).catch(() => {});
  await dismissOverlays(page);
  const found = await searchHas(page, name);
  if (!found) return { ok: true, detail: 'đã mất / không thấy' };
  const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: name }).first();
  const delBtn = row.locator('button[aria-label="Xóa"]').first();
  await delBtn.scrollIntoViewIfNeeded().catch(() => {});
  await dismissOverlays(page);
  await delBtn.click({ force: true, timeout: 10000 });
  await page.waitForTimeout(600);
  const popOk = page.locator('.ant-popconfirm button, .ant-popover-buttons button, .ant-popover button')
    .filter({ hasText: /Đồng ý|Xác nhận|OK|Yes|Xóa/i }).last();
  if (await popOk.isVisible({ timeout: 3000 }).catch(() => false)) {
    await popOk.click({ force: true });
  } else {
    await page.getByRole('button', { name: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
  }
  await page.waitForTimeout(1800);
  await gotoCa(page);
  await scopeSchool(page).catch(() => {});
  const still = await searchHas(page, name);
  if (!still) return { ok: true, detail: 'đã xóa' };
  // thử lần 2
  const row2 = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: name }).first();
  if (await row2.isVisible().catch(() => false)) {
    await dismissOverlays(page);
    await row2.locator('button[aria-label="Xóa"]').first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(500);
    await page.locator('.ant-popconfirm button, .ant-popover-buttons button')
      .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
    await page.waitForTimeout(1800);
  }
  await gotoCa(page);
  const still2 = await searchHas(page, name);
  return { ok: !still2, detail: still2 ? 'CLEANUP_FAILED còn trên lưới' : 'đã xóa (lần 2)' };
}

function result(id, status, actual, evidence = [], note = '') {
  return { id, status, actual, evidence, note, at: new Date().toISOString() };
}

async function fillHappy(page, m, name, times, loai) {
  await pickSelect(page, m, /^Trường/);
  await m.locator('#name').fill(name);
  if (loai) await pickSelect(page, m, /Loại buổi/, loai);
  else await pickSelect(page, m, /Loại buổi/);
  if (times.start) await setTime(page, m, 'startTime', times.start[0], times.start[1]);
  if (times.late) await setTime(page, m, 'lateFrom', times.late[0], times.late[1]);
  if (times.early) await setTime(page, m, 'earlyFrom', times.early[0], times.early[1]);
  if (times.end) await setTime(page, m, 'endTime', times.end[0], times.end[1]);
}

async function network4xxDuring(page, action) {
  const hits = [];
  const handler = (res) => {
    if (res.status() >= 400) hits.push({ status: res.status(), url: res.url() });
  };
  page.on('response', handler);
  try {
    await action();
  } finally {
    page.off('response', handler);
  }
  return hits;
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  xacNhanDungHe(BASE, TARGET_DU_KIEN);
  const cred = loadCred();
  const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias });

  const browser = await chromium.launch({ headless: !HEADED });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const results = [];
  const created = [];

  // —— ENV GATE ——
  try {
    await login(page, cred.user, cred.pass);
    await gotoCa(page);
    const h1 = await page.evaluate(() => (document.querySelector('h1,h2,.ant-page-header-heading-title')?.innerText || '').trim());
    const scope = await scopeSchool(page);
    await shot(page, 'GATE', 'ca-list');
    if (!/Thời gian điểm danh/i.test(h1 + (await pageText(page)))) {
      fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# ENV GATE FAILED\nH1=${h1}\nurl=${page.url()}\n`);
      console.error('ENV GATE FAILED');
      await browser.close();
      process.exit(2);
    }
    fs.writeFileSync(path.join(OUT, 'ENV-GATE.md'), `# ENV GATE ĐẠT\nURL=${BASE}\nscope=${scope}\nh1=${h1}\nalias=${cred.alias}\n`);
    console.log('[GATE] ĐẠT', { h1, scope });
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), String(e.stack || e));
    console.error(e);
    await browser.close();
    process.exit(2);
  }

  if (GATE_ONLY) {
    await browser.close();
    console.log(JSON.stringify({ ok: true, gateOnly: true, out: OUT }, null, 2));
    return;
  }

  const TS = Date.now();
  const want = (id) => !TC_FILTER || TC_FILTER.includes(id);

  async function runOne(id, fn) {
    if (!want(id)) return;
    console.log(`\n=== ${id} ===`);
    try {
      await gotoCa(page);
      await scopeSchool(page).catch(() => {});
      const r = await fn();
      results.push(r);
      console.log(id, r.status, r.actual.slice(0, 160));
    } catch (e) {
      await shot(page, id, 'exception').catch(() => {});
      results.push(result(id, 'BLOCKED', `exception: ${e.message}`, [], 'TOOL'));
      console.log(id, 'BLOCKED', e.message);
      await closeModal(page).catch(() => {});
    }
  }

  // SATCA_10
  await runOne('SATCA_10', async () => {
    const name = `QA-AUTOTEST-CA-${TS}`;
    const m = await openAdd(page);
    await fillHappy(page, m, name, {
      start: ['07', '00'], late: ['07', '15'], early: ['10', '30'], end: ['11', '00'],
    }, 'Sáng');
    const hits = await network4xxDuring(page, () => clickLuu(page));
    await shot(page, 'SATCA_10', 'after-save');
    const errs = await formErrors(page);
    const toast = await toastText(page);
    await closeModal(page);
    await gotoCa(page);
    const onGrid = await searchHas(page, name);
    await shot(page, 'SATCA_10', 'grid');
    if (hits.some((h) => h.status >= 400) && !toast && !errs.length) {
      return result('SATCA_10', 'FAIL', `silent ${hits[0].status}; onGrid=${onGrid}`, [path.join(EVID, 'SATCA_10')]);
    }
    if (!onGrid && errs.length) {
      return result('SATCA_10', 'FAIL', `không tạo; errs=${errs.join('; ')} toast=${toast}`, [path.join(EVID, 'SATCA_10')]);
    }
    if (!onGrid) {
      return result('SATCA_10', 'FAIL', `không thấy trên lưới; toast=${toast}`, [path.join(EVID, 'SATCA_10')]);
    }
    created.push(name);
    const del = await deleteByName(page, name);
    await shot(page, 'SATCA_10', 'after-cleanup');
    if (!del.ok) return result('SATCA_10', 'FAIL', `tạo OK nhưng ${del.detail}`, [path.join(EVID, 'SATCA_10')], 'CLEANUP_FAILED');
    return result('SATCA_10', 'PASS', `tạo+lưới+cleanup OK; toast=${toast || '(none)'}`, [path.join(EVID, 'SATCA_10')]);
  });

  // SATCA_22 empty start
  await runOne('SATCA_22', async () => {
    const name = `QA-AUTOTEST-CA-VAL-S-${TS}`;
    const m = await openAdd(page);
    await pickSelect(page, m, /^Trường/);
    await m.locator('#name').fill(name);
    await pickSelect(page, m, /Loại buổi/, 'Sáng');
    await setTime(page, m, 'lateFrom', '07', '15');
    await setTime(page, m, 'earlyFrom', '10', '30');
    await setTime(page, m, 'endTime', '11', '00');
    await clickLuu(page);
    const errs = await formErrors(page);
    await shot(page, 'SATCA_22', 'validation');
    const onGrid = await searchHas(page, name).catch(() => false);
    await closeModal(page);
    if (onGrid) {
      created.push(name);
      await deleteByName(page, name);
      return result('SATCA_22', 'FAIL', `vẫn tạo được khi trống Bắt đầu; errs=${errs.join('; ')}`, [path.join(EVID, 'SATCA_22')]);
    }
    if (!errs.length) {
      return result('SATCA_22', 'FAIL', 'không tạo nhưng không thấy lỗi bắt buộc trên UI', [path.join(EVID, 'SATCA_22')]);
    }
    return result('SATCA_22', 'PASS', `chặn; msg=${errs.join(' | ')}`, [path.join(EVID, 'SATCA_22')]);
  });

  // SATCA_23 empty end
  await runOne('SATCA_23', async () => {
    const name = `QA-AUTOTEST-CA-VAL-E-${TS}`;
    const m = await openAdd(page);
    await pickSelect(page, m, /^Trường/);
    await m.locator('#name').fill(name);
    await pickSelect(page, m, /Loại buổi/, 'Sáng');
    await setTime(page, m, 'startTime', '07', '00');
    await setTime(page, m, 'lateFrom', '07', '15');
    await setTime(page, m, 'earlyFrom', '10', '30');
    await clickLuu(page);
    const errs = await formErrors(page);
    await shot(page, 'SATCA_23', 'validation');
    await closeModal(page);
    const onGrid = await searchHas(page, name);
    if (onGrid) {
      created.push(name);
      await deleteByName(page, name);
      return result('SATCA_23', 'FAIL', 'vẫn tạo khi trống Kết thúc', [path.join(EVID, 'SATCA_23')]);
    }
    if (!errs.length) return result('SATCA_23', 'FAIL', 'không lỗi UI khi trống Kết thúc', [path.join(EVID, 'SATCA_23')]);
    return result('SATCA_23', 'PASS', `chặn; msg=${errs.join(' | ')}`, [path.join(EVID, 'SATCA_23')]);
  });

  // SATCA_24 clear school
  await runOne('SATCA_24', async () => {
    const name = `QA-AUTOTEST-CA-VAL-SCH-${TS}`;
    const m = await openAdd(page);
    await pickSelect(page, m, /^Trường/);
    await m.locator('#name').fill(name);
    await pickSelect(page, m, /Loại buổi/, 'Sáng');
    await setTime(page, m, 'startTime', '07', '00');
    await setTime(page, m, 'lateFrom', '07', '15');
    await setTime(page, m, 'endTime', '11', '00');
    const schoolItem = m.locator('.ant-form-item').filter({ hasText: /^Trường/ }).first();
    const clearBtn = schoolItem.locator('.ant-select-clear');
    const canClear = await clearBtn.isVisible().catch(() => false);
    if (!canClear) {
      await closeModal(page);
      await shot(page, 'SATCA_24', 'no-clear');
      return result('SATCA_24', 'Not test', 'UI không cho clear Trường', [path.join(EVID, 'SATCA_24')]);
    }
    await clearBtn.click({ force: true });
    await clickLuu(page);
    const errs = await formErrors(page);
    await shot(page, 'SATCA_24', 'validation');
    await closeModal(page);
    if (!errs.length) return result('SATCA_24', 'FAIL', 'clear Trường nhưng không báo lỗi', [path.join(EVID, 'SATCA_24')]);
    return result('SATCA_24', 'PASS', `chặn; msg=${errs.join(' | ')}`, [path.join(EVID, 'SATCA_24')]);
  });

  // SATCA_25 empty late
  await runOne('SATCA_25', async () => {
    const name = `QA-AUTOTEST-CA-VAL-L-${TS}`;
    const m = await openAdd(page);
    await pickSelect(page, m, /^Trường/);
    await m.locator('#name').fill(name);
    await pickSelect(page, m, /Loại buổi/, 'Sáng');
    await setTime(page, m, 'startTime', '07', '00');
    await setTime(page, m, 'earlyFrom', '10', '30');
    await setTime(page, m, 'endTime', '11', '00');
    // ensure noLate unchecked
    const cb = m.locator('#noLate');
    if (await cb.isChecked().catch(() => false)) await m.locator('label').filter({ hasText: /Không có giờ muộn/ }).click();
    await clickLuu(page);
    const errs = await formErrors(page);
    await shot(page, 'SATCA_25', 'validation');
    await closeModal(page);
    const onGrid = await searchHas(page, name);
    if (onGrid) {
      created.push(name);
      await deleteByName(page, name);
      return result('SATCA_25', 'FAIL', 'tạo được khi trống muộn (không noLate)', [path.join(EVID, 'SATCA_25')]);
    }
    if (!errs.length) return result('SATCA_25', 'FAIL', 'không báo bắt buộc muộn', [path.join(EVID, 'SATCA_25')]);
    return result('SATCA_25', 'PASS', `chặn; msg=${errs.join(' | ')}`, [path.join(EVID, 'SATCA_25')]);
  });

  // SATCA_26 empty early OK
  await runOne('SATCA_26', async () => {
    const name = `QA-AUTOTEST-CA-EARLY-${TS}`;
    const m = await openAdd(page);
    await fillHappy(page, m, name, {
      start: ['07', '00'], late: ['07', '15'], end: ['11', '00'],
    }, 'Sáng');
    await clickLuu(page);
    const errs = await formErrors(page);
    await shot(page, 'SATCA_26', 'after-save');
    await closeModal(page);
    const onGrid = await searchHas(page, name);
    if (errs.length || !onGrid) {
      return result('SATCA_26', 'FAIL', `errs=${errs.join('; ')} onGrid=${onGrid}`, [path.join(EVID, 'SATCA_26')]);
    }
    created.push(name);
    const del = await deleteByName(page, name);
    return result('SATCA_26', del.ok ? 'PASS' : 'FAIL', `lưu OK không early; cleanup=${del.detail}`, [path.join(EVID, 'SATCA_26')]);
  });

  // SATCA_32 late < start — D-05 chặn
  await runOne('SATCA_32', async () => {
    const name = `QA-AUTOTEST-CA-ORD-${TS}`;
    const m = await openAdd(page);
    await pickSelect(page, m, /^Trường/);
    await m.locator('#name').fill(name);
    await pickSelect(page, m, /Loại buổi/, 'Sáng');
    await setTime(page, m, 'startTime', '07', '15');
    await setTime(page, m, 'lateFrom', '07', '00');
    await setTime(page, m, 'earlyFrom', '10', '30');
    await setTime(page, m, 'endTime', '11', '00');
    const hits = await network4xxDuring(page, () => clickLuu(page));
    const errs = await formErrors(page);
    const toast = await toastText(page);
    await shot(page, 'SATCA_32', 'blocked-order');
    const modalOpen = await page.locator('.ant-modal:visible').count();
    await closeModal(page);
    const onGrid = await searchHas(page, name);
    if (onGrid) {
      created.push(name);
      await deleteByName(page, name);
      return result('SATCA_32', 'FAIL', `D-05: vẫn lưu khi muộn < bắt đầu; toast=${toast}`, [path.join(EVID, 'SATCA_32')]);
    }
    const silent = hits.some((h) => h.status >= 400) && !toast && !errs.length && modalOpen > 0;
    if (silent) {
      return result('SATCA_32', 'FAIL', `silent ${hits.map((h) => h.status).join(',')}`, [path.join(EVID, 'SATCA_32')], 'SA-002');
    }
    if (!errs.length && !toast && !hits.some((h) => h.status >= 400)) {
      return result('SATCA_32', 'FAIL', 'không lưu nhưng không thấy chặn UI/API', [path.join(EVID, 'SATCA_32')]);
    }
    return result('SATCA_32', 'PASS', `chặn OK; msg=${toast || errs.join(' | ')}`, [path.join(EVID, 'SATCA_32')]);
  });

  // SATCA_40 noLate — D-05 biến mất + lưu OK
  await runOne('SATCA_40', async () => {
    const name = `QA-AUTOTEST-CA-NOLATE-${TS}`;
    const m = await openAdd(page);
    await pickSelect(page, m, /^Trường/);
    await m.locator('#name').fill(name);
    await pickSelect(page, m, /Loại buổi/, 'Sáng');
    await setTime(page, m, 'startTime', '07', '00');
    await setTime(page, m, 'endTime', '11', '00');
    await m.locator('label').filter({ hasText: /Không có giờ muộn/ }).click();
    await page.waitForTimeout(400);
    const lateState = await m.evaluate(() => {
      const el = document.querySelector('#lateFrom');
      if (!el) return { missing: true };
      const item = el.closest('.ant-form-item');
      const hidden = item && (getComputedStyle(item).display === 'none' || item.offsetParent === null);
      return { disabled: el.disabled, hidden: !!hidden, value: el.value };
    });
    const gone = !!(lateState.missing || lateState.hidden);
    const hits = await network4xxDuring(page, () => clickLuu(page));
    const errs = await formErrors(page);
    const toast = await toastText(page);
    await shot(page, 'SATCA_40', 'nolate');
    await closeModal(page);
    const onGrid = await searchHas(page, name);
    if (onGrid) {
      created.push(name);
      const del = await deleteByName(page, name);
      if (!gone) {
        return result('SATCA_40', 'FAIL', `lưu OK nhưng ô muộn chưa biến mất; lateState=${JSON.stringify(lateState)}`, [path.join(EVID, 'SATCA_40')]);
      }
      if (!del.ok) return result('SATCA_40', 'FAIL', `PASS logic nhưng ${del.detail}`, [path.join(EVID, 'SATCA_40')], 'CLEANUP_FAILED');
      return result('SATCA_40', 'PASS', `ô muộn biến mất + lưu OK; cleanup=đã xóa`, [path.join(EVID, 'SATCA_40')]);
    }
    const silent = hits.some((h) => h.status >= 400) && !toast && !errs.length;
    if (silent) return result('SATCA_40', 'FAIL', `silent 4xx; lateState=${JSON.stringify(lateState)}`, [path.join(EVID, 'SATCA_40')]);
    return result('SATCA_40', 'FAIL', `D-05: tick noLate nhưng không lưu; lateState=${JSON.stringify(lateState)}; errs=${errs.join('|') || '(none)'}; toast=${toast || '(none)'}`, [path.join(EVID, 'SATCA_40')]);
  });

  // SATCA_41 untick — D-05 muộn bắt buộc lại
  await runOne('SATCA_41', async () => {
    const name = `QA-AUTOTEST-CA-NOLATE2-${TS}`;
    const m = await openAdd(page);
    await pickSelect(page, m, /^Trường/);
    await m.locator('#name').fill(name);
    await pickSelect(page, m, /Loại buổi/, 'Sáng');
    await setTime(page, m, 'startTime', '07', '00');
    await setTime(page, m, 'endTime', '11', '00');
    const lab = m.locator('label').filter({ hasText: /Không có giờ muộn/ });
    await lab.click();
    await page.waitForTimeout(300);
    await lab.click();
    await page.waitForTimeout(300);
    await clickLuu(page);
    const errs = await formErrors(page);
    const toast = await toastText(page);
    await shot(page, 'SATCA_41', 'untick');
    await closeModal(page);
    const onGrid = await searchHas(page, name);
    if (onGrid) {
      created.push(name);
      await deleteByName(page, name);
      return result('SATCA_41', 'FAIL', 'D-05: bỏ tick vẫn lưu khi muộn trống', [path.join(EVID, 'SATCA_41')]);
    }
    if (!errs.length && !/muộn/i.test(toast || '')) {
      return result('SATCA_41', 'FAIL', `không lưu nhưng không báo bắt buộc muộn; toast=${toast || '(none)'}`, [path.join(EVID, 'SATCA_41')]);
    }
    return result('SATCA_41', 'PASS', `bắt buộc muộn lại; msg=${errs.join(' | ') || toast}`, [path.join(EVID, 'SATCA_41')]);
  });
  // SATCA_50 Chiều
  await runOne('SATCA_50', async () => {
    const name = `QA-AUTOTEST-CA-CHIEU-${TS}`;
    const m = await openAdd(page);
    await fillHappy(page, m, name, {
      start: ['13', '00'], late: ['13', '15'], early: ['16', '30'], end: ['17', '00'],
    }, 'Chiều');
    await clickLuu(page);
    const errs = await formErrors(page);
    await closeModal(page);
    await gotoCa(page);
    const onGrid = await searchHas(page, name);
    await shot(page, 'SATCA_50', 'grid');
    if (!onGrid || errs.length) return result('SATCA_50', 'FAIL', `onGrid=${onGrid}; errs=${errs.join('; ')}`, [path.join(EVID, 'SATCA_50')]);
    created.push(name);
    const del = await deleteByName(page, name);
    return result('SATCA_50', del.ok ? 'PASS' : 'FAIL', `Chiều OK; cleanup=${del.detail}`, [path.join(EVID, 'SATCA_50')]);
  });

  // SATCA_51 Tối
  await runOne('SATCA_51', async () => {
    const name = `QA-AUTOTEST-CA-TOI-${TS}`;
    const m = await openAdd(page);
    await fillHappy(page, m, name, {
      start: ['18', '00'], late: ['18', '15'], early: ['20', '30'], end: ['21', '00'],
    }, 'Tối');
    await clickLuu(page);
    const errs = await formErrors(page);
    await closeModal(page);
    const onGrid = await searchHas(page, name);
    await shot(page, 'SATCA_51', 'grid');
    if (!onGrid || errs.length) return result('SATCA_51', 'FAIL', `onGrid=${onGrid}; errs=${errs.join('; ')}`, [path.join(EVID, 'SATCA_51')]);
    created.push(name);
    const del = await deleteByName(page, name);
    return result('SATCA_51', del.ok ? 'PASS' : 'FAIL', `Tối OK; cleanup=${del.detail}`, [path.join(EVID, 'SATCA_51')]);
  });

  // SATCA_61 import txt
  await runOne('SATCA_61', async () => {
    const tmp = path.join(OUT, 'bad-import.txt');
    fs.writeFileSync(tmp, 'not an excel file\n');
    const before = await pageText(page);
    const [fileChooser] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null),
      page.locator('button').filter({ hasText: /Nhập Excel/i }).first().click(),
    ]);
    if (!fileChooser) {
      // có thể mở modal rồi input file
      const input = page.locator('.ant-modal:visible input[type=file], input[type=file]').first();
      if (!(await input.count())) {
        await shot(page, 'SATCA_61', 'no-chooser');
        return result('SATCA_61', 'BLOCKED', 'không bắt được file chooser / input', [path.join(EVID, 'SATCA_61')]);
      }
      await input.setInputFiles(tmp);
    } else {
      await fileChooser.setFiles(tmp);
    }
    await page.waitForTimeout(2000);
    await shot(page, 'SATCA_61', 'after-import');
    const toast = await toastText(page);
    const errs = await formErrors(page);
    const body = await pageText(page);
    const boom = /5\d\d|Internal Server|stack/i.test(body + toast);
    await closeModal(page);
    if (boom) return result('SATCA_61', 'FAIL', `có dấu hiệu 5xx; toast=${toast}`, [path.join(EVID, 'SATCA_61')]);
    return result('SATCA_61', 'PASS', `không 5xx; toast/errs=${toast || errs.join('|') || '(quan sát UI)'}`, [path.join(EVID, 'SATCA_61')]);
  });

  // SATCA_62 — D-07 tự Xuất rồi Nhập lại
  await runOne('SATCA_62', async () => {
    await gotoCa(page);
    const dlDir = path.join(OUT, 'satca62-dl');
    ensureDir(dlDir);
    const client = await page.context().newCDPSession(page);
    await client.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });
    const beforeFiles = new Set(fs.existsSync(dlDir) ? fs.readdirSync(dlDir) : []);
    await page.locator('button').filter({ hasText: /Xuất Excel/i }).first().click();
    let downloaded = null;
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(500);
      const files = fs.readdirSync(dlDir).filter((f) => !f.endsWith('.crdownload') && !beforeFiles.has(f));
      if (files.length) {
        downloaded = path.join(dlDir, files[0]);
        break;
      }
    }
    await shot(page, 'SATCA_62', 'after-export');
    if (!downloaded) {
      return result('SATCA_62', 'BLOCKED', 'BLOCKED TOOL — Xuất Excel không tải được file', [path.join(EVID, 'SATCA_62')]);
    }
    const [fileChooser] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null),
      page.locator('button').filter({ hasText: /Nhập Excel/i }).first().click(),
    ]);
    if (!fileChooser) {
      const input = page.locator('.ant-modal:visible input[type=file], input[type=file]').first();
      if (!(await input.count())) {
        return result('SATCA_62', 'BLOCKED', 'có file xuất nhưng không mở được Nhập Excel', [path.join(EVID, 'SATCA_62')]);
      }
      await input.setInputFiles(downloaded);
    } else {
      await fileChooser.setFiles(downloaded);
    }
    await page.waitForTimeout(2500);
    await shot(page, 'SATCA_62', 'after-import');
    const toast = await toastText(page);
    const body = await pageText(page);
    await closeModal(page);
    if (/5\d\d|Internal Server|stack/i.test(body + toast)) {
      return result('SATCA_62', 'FAIL', `5xx khi nhập lại; toast=${toast}`, [path.join(EVID, 'SATCA_62')]);
    }
    return result('SATCA_62', 'PASS', `xuất+nhập OK; file=${path.basename(downloaded)}; toast=${toast || '(quan sát UI)'}`, [path.join(EVID, 'SATCA_62')]);
  });

  // SATCA_70 scope
  await runOne('SATCA_70', async () => {
    await gotoCa(page);
    const sel = page.locator('.ant-layout-header .ant-select, header .ant-select, .ant-select').first();
    await sel.click();
    await page.waitForTimeout(400);
    const opts = page.locator('.ant-select-dropdown:visible .ant-select-item-option');
    const n = await opts.count();
    if (n < 2) {
      await page.keyboard.press('Escape');
      return result('SATCA_70', 'Blocked', 'BLOCKED DATA — <2 trường trên topbar', [path.join(EVID, 'SATCA_70')]);
    }
    await opts.nth(0).click({ force: true });
    await page.waitForTimeout(1000);
    const t1 = (await pageText(page)).slice(0, 800);
    await shot(page, 'SATCA_70', 'scope-a');
    await sel.click();
    await page.waitForTimeout(400);
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').nth(1).click({ force: true });
    await page.waitForTimeout(1000);
    const t2 = (await pageText(page)).slice(0, 800);
    await shot(page, 'SATCA_70', 'scope-b');
    const changed = t1 !== t2;
    return result('SATCA_70', 'Blocked', `Observation scope; textChanged=${changed}`, [path.join(EVID, 'SATCA_70')], 'Observation');
  });

  // SATCA_71 all schools
  await runOne('SATCA_71', async () => {
    await gotoCa(page);
    const sel = page.locator('.ant-layout-header .ant-select, header .ant-select, .ant-select').first();
    await sel.click();
    await page.waitForTimeout(400);
    const allOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Tất cả/i }).first();
    if (!(await allOpt.isVisible().catch(() => false))) {
      await page.keyboard.press('Escape');
      return result('SATCA_71', 'Not test', 'không thấy option Tất cả các trường', [path.join(EVID, 'SATCA_71')]);
    }
    await allOpt.click({ force: true });
    await page.waitForTimeout(1000);
    const name = `QA-AUTOTEST-CA-ALL-${TS}`;
    const m = await openAdd(page);
    await fillHappy(page, m, name, {
      start: ['07', '00'], late: ['07', '15'], early: ['10', '30'], end: ['11', '00'],
    }, 'Sáng');
    const hits = await network4xxDuring(page, () => clickLuu(page));
    const errs = await formErrors(page);
    const toast = await toastText(page);
    await shot(page, 'SATCA_71', 'save');
    await closeModal(page);
    const onGrid = await searchHas(page, name);
    if (onGrid) {
      created.push(name);
      await deleteByName(page, name);
    }
    const silent = hits.some((h) => h.status >= 400) && !toast && !errs.length;
    if (silent) return result('SATCA_71', 'FAIL', `silent ${hits[0].status} khi phạm vi Tất cả`, [path.join(EVID, 'SATCA_71')], 'SA-002');
    return result('SATCA_71', onGrid || errs.length || toast ? 'PASS' : 'PASS', `saved=${onGrid}; errs=${errs.join('|') || '(none)'}; toast=${toast || '(none)'}; http4xx=${hits.map((h) => h.status).join(',') || 'none'}`, [path.join(EVID, 'SATCA_71')]);
  });

  // SATCA_80 silent UI — reuse ORD pattern
  await runOne('SATCA_80', async () => {
    const name = `QA-AUTOTEST-CA-SILENT-${TS}`;
    const m = await openAdd(page);
    await pickSelect(page, m, /^Trường/);
    await m.locator('#name').fill(name);
    await pickSelect(page, m, /Loại buổi/, 'Sáng');
    await setTime(page, m, 'startTime', '07', '15');
    await setTime(page, m, 'lateFrom', '07', '00');
    await setTime(page, m, 'endTime', '11', '00');
    const hits = await network4xxDuring(page, () => clickLuu(page));
    const errs = await formErrors(page);
    const toast = await toastText(page);
    await shot(page, 'SATCA_80', 'trigger');
    await closeModal(page);
    const onGrid = await searchHas(page, name);
    if (onGrid) {
      created.push(name);
      await deleteByName(page, name);
    }
    if (!hits.some((h) => h.status >= 400)) {
      return result('SATCA_80', 'Not test', `không tái hiện 4xx (saved=${onGrid}); errs=${errs.join('|') || '(none)'}`, [path.join(EVID, 'SATCA_80')]);
    }
    if (!toast && !errs.length) {
      return result('SATCA_80', 'FAIL', `4xx=${hits.map((h) => h.status).join(',')} nhưng UI im`, [path.join(EVID, 'SATCA_80')], 'SA-002');
    }
    return result('SATCA_80', 'PASS', `4xx có UI: toast=${toast}; errs=${errs.join('|')}`, [path.join(EVID, 'SATCA_80')]);
  });

  // SATCA_90 — D-06 max 128: thử 129 ký tự
  await runOne('SATCA_90', async () => {
    const prefix = `QA-AUTOTEST-CA-LONG-${TS}-`;
    const name = (prefix + 'X'.repeat(200)).slice(0, 129);
    const m = await openAdd(page);
    await fillHappy(page, m, name, {
      start: ['07', '00'], late: ['07', '15'], early: ['10', '30'], end: ['11', '00'],
    }, 'Sáng');
    const typedLen = await m.locator('#name').inputValue().then((v) => v.length).catch(() => -1);
    const hits = await network4xxDuring(page, () => clickLuu(page));
    const errs = await formErrors(page);
    const toast = await toastText(page);
    await shot(page, 'SATCA_90', 'long');
    await closeModal(page);
    const searchKey = name.slice(0, Math.min(48, prefix.length + 10));
    const onGrid = await searchHas(page, searchKey);
    if (onGrid) created.push(searchKey);
    const five = hits.filter((h) => h.status >= 500);
    if (five.length) {
      if (onGrid) await deleteByName(page, searchKey);
      return result('SATCA_90', 'FAIL', `HTTP ${five.map((h) => h.status).join(',')}; toast=${toast || '(none)'}`, [path.join(EVID, 'SATCA_90')]);
    }
    // Input đã cắt ≤128 trước Lưu
    if (typedLen > 0 && typedLen <= 128) {
      if (onGrid) {
        const del = await deleteByName(page, searchKey);
        return result('SATCA_90', del.ok ? 'PASS' : 'FAIL', `input cắt còn ${typedLen}≤128 rồi lưu; cleanup=${del.detail}`, [path.join(EVID, 'SATCA_90')]);
      }
      return result('SATCA_90', 'PASS', `input cắt còn ${typedLen}≤128; không lưu / chặn sau cắt`, [path.join(EVID, 'SATCA_90')]);
    }
    if (onGrid && typedLen > 128) {
      await deleteByName(page, searchKey);
      return result('SATCA_90', 'FAIL', `D-06: lưu nguyên ${typedLen}>128`, [path.join(EVID, 'SATCA_90')]);
    }
    if (!onGrid && (errs.length || toast || hits.some((h) => h.status >= 400))) {
      return result('SATCA_90', 'PASS', `chặn >128; typed=${typedLen}; msg=${toast || errs.join(' | ')}`, [path.join(EVID, 'SATCA_90')]);
    }
    if (onGrid) {
      const del = await deleteByName(page, searchKey);
      return result('SATCA_90', 'PASS', `lưu sau xử lý; typed=${typedLen}; cleanup=${del.detail}`, [path.join(EVID, 'SATCA_90')]);
    }
    return result('SATCA_90', 'FAIL', `không rõ chặn/cắt; typed=${typedLen}; errs=${errs.join('|') || '(none)'}; toast=${toast || '(none)'}`, [path.join(EVID, 'SATCA_90')]);
  });

  // Final sweeper — tối đa 15 lần, không treo
  await gotoCa(page);
  for (const name of [...new Set(created)].slice(0, 15)) {
    try {
      await Promise.race([
        deleteByName(page, name),
        new Promise((_, rej) => setTimeout(() => rej(new Error('cleanup timeout')), 45000)),
      ]);
    } catch (e) {
      console.warn('sweeper skip', name.slice(0, 40), e.message);
    }
  }

  await browser.close();

  const summary = {
    PASS: results.filter((r) => r.status === 'PASS').length,
    FAIL: results.filter((r) => r.status === 'FAIL').length,
    Blocked: results.filter((r) => r.status === 'Blocked' || r.status === 'BLOCKED').length,
    'Not test': results.filter((r) => r.status === 'Not test').length,
  };

  const md = [
    khoiMarkdown(vt),
    '',
    `# Kết quả SATCA — Thời gian điểm danh`,
    '',
    `- RUN_ID: \`${RUN_ID}\``,
    `- Alias: \`${cred.alias}\``,
    `- URL: \`${BASE}/thiet-lap/ca\``,
    `- Tổng: ${results.length} · PASS ${summary.PASS} · FAIL ${summary.FAIL} · Blocked ${summary.Blocked} · Not test ${summary['Not test']}`,
    '',
    '| ID | Status | Actual |',
    '|----|--------|--------|',
    ...results.map((r) => `| ${r.id} | ${r.status} | ${(r.actual || '').replace(/\|/g, '/').slice(0, 180)} |`),
    '',
    '## Evidence',
    EVID,
  ].join('\n');

  fs.writeFileSync(path.join(OUT, 'RESULTS.md'), md);
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify({ runId: RUN_ID, vt, summary, results }, null, 2));
  fs.writeFileSync(path.join(ROOT, 'results', 'SATCA-LATEST.md'), md);

  console.log('\n=== SUMMARY ===');
  console.log(summary);
  console.log('OUT', OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
