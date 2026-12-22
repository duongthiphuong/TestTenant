/**
 * Chụp lại lịch sử R02 còn trên web. Không tạo/xoá fixture.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', 'recapture-s-history-2026-12-22');

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}
async function pickSchool(page, code) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return '';
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(code)) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: code }).first().click({ force: true });
  await page.waitForTimeout(900);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}
async function waitList(page) {
  const start = Date.now();
  while (Date.now() - start < 15000) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) break;
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(500);
}
async function setDate(page, ymd) {
  const [y, m, d] = ymd.split('-');
  const want = `${d}/${m}/${y}`;
  const start = page.locator('input[placeholder="Ngày bắt đầu"]').first();
  const end = page.locator('input[placeholder="Ngày kết thúc"]').first();
  for (const inp of [start, end]) {
    for (let i = 0; i < 5; i++) {
      await inp.click({ force: true });
      await inp.fill('');
      await inp.fill(want);
      await inp.press('Enter').catch(() => {});
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(250);
      if ((await inp.inputValue()).includes(want)) break;
    }
  }
  return { start: await start.inputValue(), end: await end.inputValue() };
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1920, height: 1080 } });
await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await web.waitForTimeout(500);
if (!/dashboard/i.test(web.url()) || !(await web.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await web.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(web.url())) {
    const btn = web.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await web.waitForTimeout(400);
    await btn.click();
  }
  await web.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await web.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await web.locator('#AuthLoginPassword').fill(cred.pass);
  await web.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await web.waitForURL(/i-attendance/i, { timeout: 90000 });
}
await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1200);
await pickSchool(web, '00000000');
const dates = await setDate(web, '2026-11-26');
const f = web.locator('input[placeholder="Mã hoặc họ tên"], input[placeholder*="Tìm"], input[placeholder*="Mã"]').first();
await f.fill('MS41480570');
await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
await waitList(web);
await web.locator('.ant-table-content, .ant-table-body, .ant-table').evaluateAll((els) => {
  for (const el of els) el.scrollLeft = el.scrollWidth;
}).catch(() => {});
await web.waitForTimeout(400);
const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
  .map((t) => t.replace(/\s+/g, ' ').trim());
await web.screenshot({ path: path.join(OUT, 'evidence', 'R02__history-times.png'), fullPage: false });
const report = { dates, rows };
fs.writeFileSync(path.join(OUT, 'R02.json'), JSON.stringify(report, null, 2));
await browser.close();
console.log(JSON.stringify(report, null, 2));
