/**
 * Probe UI P0 trên product-QC theo bộ prototype (không ghi workbook).
 * Evidence → results/probe-ui-p0-<stamp>/
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { loadConfig, loadAlias } = require('./lib/config.js');

const cfg = loadConfig();
const cred = loadAlias(cfg, 'host_admin_qc');
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const out = path.resolve(cfg.resultsRoot || '../../results', `probe-ui-p0-${stamp}`);
fs.mkdirSync(out, { recursive: true });

const cases = [];
function record(id, name, ok, detail, evidence) {
  cases.push({ id, name, ok, detail, evidence });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} · ${name} · ${detail}`);
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

// CT_01 home brand/nav/CTA
await page.goto(cfg.baseUrl + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(out, 'CT_01-home.png'), fullPage: true });
const home = await page.evaluate(() => document.body.innerText);
record(
  'CT_01',
  'Trang chủ brand + nav + CTA Công đức ngay',
  /Công Đức QC|Công đức ngay/i.test(home) && /Trang chủ|Tin tức|Bảng vàng/i.test(home),
  /Công đức ngay/i.test(home) ? 'thấy CTA + nav' : 'thiếu CTA/nav',
  'CT_01-home.png'
);

// CT_04 lối tắt
const shortcuts = ['Công đức trực tuyến', 'Tra cứu công đức', 'Công khai thu chi', 'Bản đồ di tích'];
const missing = shortcuts.filter((s) => !home.includes(s));
record('CT_04', 'Lối tắt chức năng', missing.length === 0, missing.length ? 'thiếu: ' + missing.join(', ') : 'đủ shortcut', 'CT_01-home.png');

// CT_09 form tạo QR online (public) — điền + submit nếu có
const formVisible = await page.getByRole('button', { name: /Tạo mã QR công đức/i }).count();
if (formVisible) {
  const name = 'QA-AUTOTEST-UI-' + Date.now();
  await page.getByLabel(/Họ và tên/i).first().fill(name).catch(() =>
    page.locator('input').nth(0).fill(name)
  );
  const preset = page.getByRole('button', { name: /500\.000|500,000/ }).first();
  if (await preset.count()) await preset.click();
  else {
    const amount = page.locator('input[type=number], input[name*=amount i]').first();
    if (await amount.count()) await amount.fill('500000');
  }
  await page.getByRole('button', { name: /Tạo mã QR công đức/i }).first().click();
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(out, 'CT_09-qr.png'), fullPage: true });
  const after = await page.evaluate(() => document.body.innerText);
  const okQr = /QR|VietQR|Số tài khoản|quét/i.test(after);
  record('CT_09', 'Form Phát tâm — tạo QR 500k', okQr, okQr ? 'có khối QR/CK' : 'không thấy QR sau submit', 'CT_09-qr.png');
} else {
  record('CT_09', 'Form Phát tâm — tạo QR 500k', false, 'Không thấy nút Tạo mã QR công đức', 'CT_01-home.png');
}

// Login + TN_CTV_01/03 chọn điểm
await page.goto(cfg.baseUrl + '/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.locator('input[type=password]').first().fill(cred.pass);
await page.locator('input[type=text], input:not([type=password])').first().fill(cred.user);
await page.getByRole('button', { name: /log in|đăng nhập|login/i }).first().click();
await page.waitForLoadState('domcontentloaded');
await page.waitForTimeout(800);

await page.goto(cfg.baseUrl + '/tiep-nhan-cong-duc', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(out, 'TN_CTV_01.png'), fullPage: true });
const pick = await page.evaluate(() => document.body.innerText);
record(
  'TN_CTV_01',
  'Màn chọn điểm tiếp nhận',
  /Chọn điểm tiếp nhận/i.test(pick) && /Bàn tiếp nhận|Chính điện/i.test(pick),
  /Chọn điểm tiếp nhận/i.test(pick) ? 'thấy filter/card' : 'không đúng màn chọn điểm',
  'TN_CTV_01.png'
);

const card = page.locator('text=Bàn tiếp nhận chính').first();
if (await card.count()) await card.click();
await page.waitForTimeout(400);
const start = page.getByRole('button', { name: /Bắt đầu tiếp nhận/i }).first();
if (await start.count()) await start.click();
await page.waitForTimeout(2000);
await page.screenshot({ path: path.join(out, 'TN_CTV_03.png'), fullPage: true });
const form = await page.evaluate(() => document.body.innerText);
record(
  'TN_CTV_03',
  'Chọn điểm + Bắt đầu → form tạo phiếu',
  /Tạo phiếu công đức/i.test(form) && /Tiền mặt|Chuyển khoản|Hiện vật/i.test(form),
  /Tạo phiếu công đức/i.test(form) ? 'vào form' : 'không vào form',
  'TN_CTV_03.png'
);

// TN_CTV_06 tiền mặt happy (không bắt buộc in)
if (/Tạo phiếu công đức/i.test(form)) {
  const donor = 'QA-AUTOTEST-CASH-' + Date.now();
  await page.getByLabel(/Họ và tên/i).first().fill(donor).catch(async () => {
    await page.locator('input').first().fill(donor);
  });
  // ensure cash selected
  const cash = page.getByRole('button', { name: /^Tiền mặt$/i }).first();
  if (await cash.count()) await cash.click();
  const p100 = page.getByRole('button', { name: /100\.000/ }).first();
  if (await p100.count()) await p100.click();
  await page.locator('input').nth(0).fill(donor).catch(() => {});
  // fill amount if needed
  const amountBox = page.locator('input').filter({ hasText: '' });
  await page.getByRole('button', { name: /Tạo phiếu & in|Tạo phiếu/i }).first().click();
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(out, 'TN_CTV_06.png'), fullPage: true });
  const done = await page.evaluate(() => document.body.innerText);
  const okCash = /thành công|Xem phiếu|Tạo phiếu mới|đã được ghi nhận/i.test(done);
  record('TN_CTV_06', 'Cá nhân + Tiền mặt tạo phiếu', okCash, okCash ? 'màn thành công' : 'không thấy success — ' + done.slice(0, 120).replace(/\n/g, ' '), 'TN_CTV_06.png');
} else {
  record('TN_CTV_06', 'Cá nhân + Tiền mặt tạo phiếu', false, 'BLOCKED — chưa vào form', null);
}

// AD_01 already logged in — open Admin CongDuc
await page.goto(cfg.baseUrl + '/Admin/Merit/CongDuc/Dashboard', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: path.join(out, 'AD_02.png'), fullPage: true });
const adm = await page.evaluate(() => document.body.innerText);
record('AD_02', 'Admin menu CÔNG ĐỨC Dashboard', /Công đức|Dashboard|Tiếp nhận|Phiếu/i.test(adm) && !/Login/i.test(page.url()), 'url=' + page.url(), 'AD_02.png');

await browser.close();

const summary = {
  env: 'product-qc',
  productUrl: cfg.baseUrl,
  time: new Date().toISOString(),
  alias: 'host_admin_qc',
  cases,
  passed: cases.filter((c) => c.ok).length,
  failed: cases.filter((c) => !c.ok).length,
};
fs.writeFileSync(path.join(out, 'RESULT.json'), JSON.stringify(summary, null, 2));
const md = [
  '# Probe UI P0 — product-QC',
  '',
  `- Product: ${cfg.baseUrl}`,
  `- Time: ${summary.time}`,
  `- Alias: host_admin_qc`,
  `- Score: ${summary.passed}/${cases.length} PASS`,
  '',
  '| ID | Tên | Kết quả | Chi tiết |',
  '|---|---|---|---|',
  ...cases.map((c) => `| ${c.id} | ${c.name} | ${c.ok ? 'PASS' : 'FAIL'} | ${c.detail.replace(/\|/g, '/')} |`),
].join('\n');
fs.writeFileSync(path.join(out, 'RESULT.md'), md);
console.log('\nWrote', out);
console.log(md);
