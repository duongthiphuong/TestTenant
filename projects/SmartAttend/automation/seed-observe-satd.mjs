/**
 * Seed QA-AUTOTEST-SEED-* đủ field để test (KHÔNG xóa).
 * Chọn trường scope trước khi seed danh mục / lớp / HS.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TS = Date.now();
const OUT = path.join(ROOT, 'results', `seed-observe-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: p[1], pass: p[2] };
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.getByText(/^Đăng nhập$/i).first().click();
  await page.waitForURL(/authserver/i, { timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function scopeSchool(page, prefer = /QA-AUTOTEST-TRUONG/) {
  await page.goto(`${BASE}/khai-bao/danh-muc`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(700);
  await page.locator('.ant-select').first().click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: prefer }).first();
  if (await opt.isVisible().catch(() => false)) {
    await opt.click({ force: true });
  } else {
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').nth(1).click({ force: true });
  }
  await page.waitForTimeout(1000);
  return (await page.locator('.ant-select').first().innerText()).trim();
}

async function pickSelect(page, root, labelRe) {
  await root.locator('.ant-form-item').filter({ hasText: labelRe }).locator('.ant-select').first().click();
  await page.waitForTimeout(350);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option:not(.ant-select-item-option-disabled)').first();
  await opt.click({ force: true });
  await page.waitForTimeout(350);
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

async function errs(page) {
  return page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => []);
}

async function pageHas(page, text) {
  return (await page.evaluate(() => document.body.innerText)).includes(text);
}

async function searchHas(page, q) {
  const f = page.locator('form input, .ant-pro-table-search input').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1200);
  }
  return pageHas(page, q);
}

async function seedTruong(page) {
  const name = `QA-AUTOTEST-TRUONG-SEED-${TS}`;
  await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  if (await searchHas(page, 'QA-AUTOTEST-TRUONG')) {
    const t = await page.evaluate(() => document.body.innerText);
    const m = t.match(/QA-AUTOTEST-TRUONG-[A-Z0-9-]+/);
    return { ok: true, name: m[0], detail: `dùng sẵn ${m[0]}` };
  }
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  await page.locator('.ant-modal:visible #name').fill(name);
  await clickLuu(page);
  await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
  const ok = await searchHas(page, name);
  return { ok, name, detail: ok ? 'OK' : 'không thấy' };
}

async function seedNamHoc(page) {
  const name = `QA-AUTOTEST-NH-SEED-${TS}`;
  await page.locator('button').filter({ hasText: /Thêm năm học/i }).first().click();
  const m = page.locator('.ant-modal:visible');
  await m.locator('#name').fill(name);
  await m.locator('#range').click();
  await page.waitForTimeout(400);
  const cells = page.locator('.ant-picker-dropdown:visible td.ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
  await cells.nth(0).click();
  await page.waitForTimeout(200);
  await cells.nth(10).click();
  await page.waitForTimeout(300);
  await clickLuu(page);
  const e = await errs(page);
  if (e.length) return { ok: false, name, detail: e.join(' | ') };
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(500);
  const ok = await pageHas(page, name);
  return { ok, name, detail: ok ? 'OK' : 'đã Lưu — kiểm tra lưới' };
}

async function seedKhoi(page) {
  const name = `QA-AUTOTEST-KHOI-SEED-${TS}`;
  await page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /^Khối$/ }).first().click().catch(async () => {
    await page.getByText('Khối', { exact: true }).first().click();
  });
  await page.waitForTimeout(800);
  const btn = page.locator('button').filter({ hasText: /Thêm khối|Thêm mới|^Thêm$/i }).first();
  if (!(await btn.isVisible().catch(() => false))) {
    return { ok: false, name, detail: 'Không nút Thêm khối' };
  }
  await btn.click();
  const m = page.locator('.ant-modal:visible');
  await m.locator('input:not([disabled])').first().fill(name);
  await clickLuu(page);
  const e = await errs(page);
  if (e.length) return { ok: false, name, detail: e.join(' | ') };
  return { ok: await pageHas(page, name), name, detail: 'OK' };
}

async function seedLop(page) {
  const name = `QA-AUTOTEST-LOP-SEED-${TS}`;
  await page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /^Lớp$/ }).first().click().catch(async () => {
    await page.getByText('Lớp', { exact: true }).first().click();
  });
  await page.waitForTimeout(800);
  await page.locator('button').filter({ hasText: /Thêm lớp/i }).first().click();
  const m = page.locator('.ant-modal:visible');
  await m.waitFor({ state: 'visible' });
  // chọn năm học / khối nếu có
  const selects = m.locator('.ant-select');
  const n = await selects.count();
  for (let i = 0; i < n; i++) {
    await selects.nth(i).click();
    await page.waitForTimeout(300);
    const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
    if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
    else await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
  }
  await m.locator('#name, input:not([disabled])').first().fill(name);
  await clickLuu(page);
  const e = await errs(page);
  if (e.length) {
    await page.screenshot({ path: path.join(OUT, 'lop_err.png') });
    return { ok: false, name, detail: e.join(' | ') };
  }
  await page.locator('.ant-tabs-tab').filter({ hasText: /^Lớp$/ }).first().click().catch(() => {});
  await page.waitForTimeout(500);
  return { ok: await pageHas(page, name), name, detail: 'OK' };
}

async function seedCa(page) {
  const name = `QA-AUTOTEST-CA-SEED-${TS}`;
  await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const m = page.locator('.ant-modal:visible');
  await pickSelect(page, m, /^Trường/);
  await m.locator('#name').fill(name);
  await pickSelect(page, m, /Loại buổi/);
  await setTime(page, m, 'startTime', '07', '00');
  await setTime(page, m, 'lateFrom', '07', '15');
  await setTime(page, m, 'earlyFrom', '10', '30');
  await setTime(page, m, 'endTime', '11', '00');
  await clickLuu(page);
  const e = await errs(page);
  if (e.length) {
    await page.screenshot({ path: path.join(OUT, 'ca_err.png') });
    await page.keyboard.press('Escape');
    return { ok: false, name, detail: e.join(' | ') };
  }
  const msg = (await page.locator('.ant-message').allTextContents().catch(() => [])).join(' ');
  await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  const ok = await searchHas(page, name);
  return { ok: ok || /Đã thêm|thành công/i.test(msg), name, detail: ok ? 'OK' : `msg=${msg || 'đã lưu?'}` };
}

async function seedKv(page) {
  const name = `QA-AUTOTEST-KV-SEED-${TS}`;
  await page.goto(`${BASE}/thiet-lap/khu-vuc`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  // có thể cần scope — thử select trên trang
  const topSel = page.locator('.ant-select').first();
  if (await topSel.isVisible().catch(() => false)) {
    await topSel.click().catch(() => {});
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /QA-AUTOTEST-TRUONG/ }).first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(800);
  }
  const btn = page.locator('button').filter({ hasText: /Thêm/i }).first();
  if (!(await btn.isVisible().catch(() => false))) {
    return { ok: false, name, detail: 'Không nút Thêm khu vực' };
  }
  await btn.click();
  const m = page.locator('.ant-modal:visible');
  await m.locator('#name, input:not([disabled])').first().fill(name);
  await clickLuu(page);
  const e = await errs(page);
  if (e.length) return { ok: false, name, detail: e.join(' | ') };
  await page.goto(`${BASE}/thiet-lap/khu-vuc`, { waitUntil: 'domcontentloaded' });
  return { ok: await searchHas(page, name), name, detail: 'OK' };
}

async function seedTb(page) {
  const serial = `SN-SEED-${TS}`;
  const name = `QA-AUTOTEST-TB-SEED-${TS}`;
  await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const m = page.locator('.ant-modal:visible');
  await m.locator('#serialNumber').fill(serial);
  await pickSelect(page, m, /Nhãn hiệu/);
  await pickSelect(page, m, /^Trường/);
  await m.locator('#name').fill(name).catch(() => {});
  await m.locator('#secret').fill(`secret-${TS}`);
  await m.locator('#pushAllowedSources').fill('203.0.113.10').catch(() => {});
  await clickLuu(page);
  const e = await errs(page);
  if (e.length) {
    await page.screenshot({ path: path.join(OUT, 'tb_err.png') });
    return { ok: false, name: serial, detail: e.join(' | ') };
  }
  const msg = (await page.locator('.ant-message').allTextContents().catch(() => [])).join(' ');
  await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const ok = await searchHas(page, serial);
  return { ok: ok || /Đã thêm/i.test(msg), name: serial, detail: ok ? 'OK' : `API/toast: ${msg || 'xem lưới không lọc'}` };
}

async function seedHs(page) {
  const name = `QA-AUTOTEST-HS-SEED-${TS}`;
  await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const m = page.locator('.ant-modal:visible');
  await m.locator('#fullName').fill(name);
  await m.locator('#birthYear').fill('2015').catch(() => {});
  await pickSelect(page, m, /^Trường/);
  await page.waitForTimeout(700);
  await pickSelect(page, m, /Trạng thái/);
  try {
    await pickSelect(page, m, /^Lớp/);
  } catch {
    await page.screenshot({ path: path.join(OUT, 'hs_no_lop.png') });
    await page.keyboard.press('Escape');
    return { ok: false, name, detail: 'Chưa chọn được Lớp — cần SEED lớp trước' };
  }
  await clickLuu(page);
  const e = await errs(page);
  if (e.length) {
    await page.screenshot({ path: path.join(OUT, 'hs_err.png') });
    await page.keyboard.press('Escape');
    return { ok: false, name, detail: e.join(' | ') };
  }
  await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  return { ok: await searchHas(page, name), name, detail: 'OK' };
}

async function main() {
  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, ignoreHTTPSErrors: true });
  const results = [];
  try {
    await login(page, cred.user, cred.pass);

    process.stdout.write('→ Trường ');
    const truong = await seedTruong(page);
    results.push({ key: 'P0-3 Trường', ...truong });
    console.log(truong.ok ? 'OK' : 'FAIL', truong.detail);

    process.stdout.write('→ Scope ');
    const scoped = await scopeSchool(page, new RegExp(truong.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 40)));
    console.log(scoped);
    results.push({ key: 'Scope trường', ok: true, name: scoped, detail: scoped });

    process.stdout.write('→ Năm học ');
    const nh = await seedNamHoc(page);
    results.push({ key: 'P0-4 Năm học', ...nh });
    console.log(nh.ok ? 'OK' : 'FAIL', nh.detail);

    process.stdout.write('→ Khối ');
    await scopeSchool(page);
    const khoi = await seedKhoi(page);
    results.push({ key: 'P0-4 Khối', ...khoi });
    console.log(khoi.ok ? 'OK' : 'FAIL', khoi.detail);

    process.stdout.write('→ Lớp ');
    await scopeSchool(page);
    const lop = await seedLop(page);
    results.push({ key: 'P0-4 Lớp', ...lop });
    console.log(lop.ok ? 'OK' : 'FAIL', lop.detail);

    process.stdout.write('→ Ca ');
    const ca = await seedCa(page);
    results.push({ key: 'P0-5 Ca', ...ca });
    console.log(ca.ok ? 'OK' : 'FAIL', ca.detail);

    process.stdout.write('→ Khu vực ');
    const kv = await seedKv(page);
    results.push({ key: 'P0-8 Khu vực', ...kv });
    console.log(kv.ok ? 'OK' : 'FAIL', kv.detail);

    process.stdout.write('→ Thiết bị ');
    const tb = await seedTb(page);
    results.push({ key: 'P0-7 Thiết bị', ...tb });
    console.log(tb.ok ? 'OK' : 'FAIL', tb.detail);

    process.stdout.write('→ Học sinh ');
    const hs = await seedHs(page);
    results.push({ key: 'P0-6 Học sinh', ...hs });
    console.log(hs.ok ? 'OK' : 'FAIL', hs.detail);
  } finally {
    await browser.close();
  }

  const lines = [
    '# Seed dữ liệu test — KHÔNG dọn',
    '',
    `- TS: \`${TS}\``,
    `- BASE: ${BASE}`,
    '',
    '| Màn | Bản ghi | Kết quả |',
    '|-----|---------|---------|',
    ...results.map((r) => `| ${r.key} | \`${r.name || ''}\` | ${r.ok ? '✅' : '❌'} ${r.detail || ''} |`),
    '',
    '## Cách xem trên UI',
    '1. Login admin_A',
    '2. Thanh trên / select: chọn trường `QA-AUTOTEST-TRUONG-*` (không «Tất cả»)',
    '3. Từng màn → ô tìm: `SEED` hoặc `QA-AUTOTEST` / `SN-SEED`',
    '',
    '## Không seed',
    '- Auth, Dashboard, Giám sát, Báo cáo điểm danh (cần sự kiện/HW)',
  ];
  fs.writeFileSync(path.join(OUT, 'SEED-INDEX.md'), lines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'results', 'SEED-OBSERVE-LATEST.md'), lines.join('\n'), 'utf8');
  console.log('\n→ results/SEED-OBSERVE-LATEST.md');
  const fail = results.filter((r) => r.key.startsWith('P0') && !r.ok).length;
  console.log(`[xong] fail=${fail}`);
  process.exitCode = fail ? 1 : 0;
}

main().catch((e) => { console.error(e); process.exit(2); });
