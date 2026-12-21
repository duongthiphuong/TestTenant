/** Dump TB web trường Trang — không mutate. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean);
const OUT = path.join(ROOT, 'results', `probe-satck-tb-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });

await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await page.waitForTimeout(800);
if (!(/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(admin[1]);
  await page.locator('#AuthLoginPassword').fill(admin[2]);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
await top.click();
await page.waitForTimeout(400);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: '00000000' }).first().click({ force: true });
await page.waitForTimeout(800);

await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
const tb = await page.evaluate(() => ({
  url: location.href,
  rows: [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()),
  snippet: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1800),
}));
await page.screenshot({ path: path.join(OUT, 'tb.png'), fullPage: true });

await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const ca = await page.evaluate(() => ({
  rows: [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()),
}));
await page.screenshot({ path: path.join(OUT, 'ca.png'), fullPage: true });

fs.writeFileSync(path.join(OUT, 'DUMP.json'), JSON.stringify({ tb, ca }, null, 2));
console.log(JSON.stringify({ out: OUT, tb, ca }, null, 2));
await browser.close();
