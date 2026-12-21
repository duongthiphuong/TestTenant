import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', 'fn-sweep-verify');
fs.mkdirSync(OUT, { recursive: true });
const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8').split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
const cred = line.split('|').map((s) => s.trim()).filter(Boolean);

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
if (!(await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  await page.waitForURL(/authserver/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred[1]);
  await page.locator('#AuthLoginPassword').fill(cred[2]);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
}

async function pick(all) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  await top.click();
  await page.waitForTimeout(400);
  const re = all ? /Tất cả/ : /00000000/;
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: re }).first().click({ force: true });
  await page.waitForTimeout(1000);
}

for (const [name, url, all] of [
  ['truong', '/thiet-lap/truong', true],
  ['ca', '/thiet-lap/ca', false],
  ['hs', '/khai-bao/khuon-mat', false],
  ['lop', '/khai-bao/danh-muc', false],
]) {
  await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await pick(all);
  if (name === 'lop') {
    await page.locator('.ant-tabs-tab, [role="tab"]').filter({ hasText: /^Lớp$/ }).first().click().catch(() => {});
    await page.waitForTimeout(800);
  }
  const txt = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  console.log(name, 'FN=', txt.includes('QA-AUTOTEST-FN'), 'code=', txt.includes('25908814'), 'QAHS=', txt.includes('QAHS25908814'));
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
}
await browser.close();
