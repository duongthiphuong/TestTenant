import { chromium } from 'playwright';
import fs from 'fs';

const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const line = fs.readFileSync('projects/SmartAttend/account.md', 'utf8')
  .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
const p = line.split('|').map((s) => s.trim()).filter(Boolean);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, ignoreHTTPSErrors: true });

await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 });
if (!(await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.getByText(/^Đăng nhập$/i).first().click();
  await page.waitForURL(/authserver/i, { timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(p[1]);
  await page.locator('#AuthLoginPassword').fill(p[2]);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
}
await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });

async function hits(pathUrl, q, tab) {
  await page.goto(`${BASE}${pathUrl}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  if (pathUrl.includes('danh-muc')) {
    await page.locator('.ant-select').first().click();
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /QA-AUTOTEST-TRUONG/ }).first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(800);
    if (tab) {
      await page.locator('.ant-tabs-tab').filter({ hasText: tab }).first().click().catch(() => {});
      await page.waitForTimeout(600);
    }
  }
  const inp = page.locator('input[placeholder*="Tìm"], input[placeholder*="tìm"], .ant-pro-table-search input').first();
  if (await inp.isVisible().catch(() => false)) {
    await inp.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1000);
  }
  const text = await page.evaluate(() => document.body.innerText);
  const broad = [...text.matchAll(/QA-AUTOTEST-[A-Z0-9_-]+|SN-SEED-[0-9]+|HS[0-9]{5,}/gi)].map((m) => m[0]);
  console.log(`\n${pathUrl}${tab ? ' tab=' + tab : ''} q=${q}`);
  console.log(' ', [...new Set(broad)].slice(0, 15).join(', ') || '(không)');
}

await hits('/thiet-lap/truong', 'QA-AUTOTEST');
await hits('/khai-bao/danh-muc', 'QA-AUTOTEST', 'Năm học');
await hits('/khai-bao/danh-muc', 'QA-AUTOTEST', 'Khối');
await hits('/khai-bao/danh-muc', 'QA-AUTOTEST', 'Lớp');
await hits('/thiet-lap/ca', 'QA-AUTOTEST');
await hits('/thiet-lap/thiet-bi', 'SN-SEED');
await hits('/khai-bao/khuon-mat', 'QA-AUTOTEST-HS');
await hits('/thiet-lap/khu-vuc', 'QA-AUTOTEST');

await browser.close();
