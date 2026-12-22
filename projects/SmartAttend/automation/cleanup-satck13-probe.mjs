/** Dọn máy giả lập QA còn sót sau probe SATCK_13. Không đụng máy seed. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const termLine = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
const key = termLine.split('|').map((s) => s.trim()).filter(Boolean)[2];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
if (/Account\/Login/i.test(page.url())) {
  await page.locator('#Key').fill(key);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/Terminals/i, { timeout: 30000 });
}
const deleted = [];
for (let i = 0; i < 10; i++) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const names = await page.evaluate(() => [...document.querySelectorAll('table tbody tr')]
    .map((tr) => tr.innerText.replace(/\s+/g, ' ').trim())
    .filter((t) => /QA-AUTOTEST-CK/i.test(t)));
  if (!names.length) break;
  const link = page.locator('a').filter({ hasText: /QA-AUTOTEST-CK/ }).first();
  const name = (await link.innerText()).trim();
  await link.click();
  await page.waitForTimeout(800);
  const toggle = page.locator('button.dropdown-toggle:visible').last();
  if (await toggle.isVisible().catch(() => false)) await toggle.click({ force: true });
  await page.locator('.dropdown-item, a, button').filter({ hasText: /^Xóa máy$/ }).first().click({ force: true });
  await page.waitForTimeout(400);
  const conf = page.locator('.modal.show button, button').filter({ hasText: /Xóa|Đồng ý|OK|Xác nhận/i }).last();
  if (await conf.isVisible().catch(() => false)) await conf.click();
  await page.waitForTimeout(1200);
  deleted.push(name);
}
await page.goto(TERM, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
const remain = await page.evaluate(() => [...document.querySelectorAll('table tbody tr')]
  .map((tr) => tr.innerText.replace(/\s+/g, ' ').trim())
  .filter((t) => /QA-AUTOTEST-CK/i.test(t)));
const seed = await page.evaluate(() => [...document.querySelectorAll('table tbody tr')]
  .map((tr) => tr.innerText.replace(/\s+/g, ' ').trim())
  .filter((t) => /6283620584|SenseFace 1/.test(t)));
console.log(JSON.stringify({ deleted, remain, seedPresent: seed.length > 0 }, null, 2));
await browser.close();
if (remain.length) process.exitCode = 2;
