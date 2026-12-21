/** Xóa máy giả lập còn sót serial CK* / tên QA-AUTOTEST-CK-* */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
const key = term.split('|').map((s) => s.trim()).filter(Boolean)[2];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await page.goto(TERM, { waitUntil: 'domcontentloaded' });
if (/Account\/Login/i.test(page.url())) {
  await page.locator('#Key').fill(key);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/Terminals/i, { timeout: 30000 });
}
await page.waitForTimeout(1000);

async function listQa() {
  return page.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((tr) => tr.innerText.replace(/\s+/g, ' ').trim())
    .filter((t) => /QA-AUTOTEST-CK|CK\d{8,}/.test(t)));
}

console.log('before', await listQa());
const rows = page.locator('table tbody tr').filter({ hasText: /QA-AUTOTEST-CK|CK\d{8,}/ });
const n = await rows.count();
for (let i = 0; i < n; i++) {
  const row = page.locator('table tbody tr').filter({ hasText: /QA-AUTOTEST-CK|CK\d{8,}/ }).first();
  if (!(await row.isVisible().catch(() => false))) break;
  const label = (await row.innerText()).replace(/\s+/g, ' ').slice(0, 80);
  console.log('deleting', label);
  // checkbox + nút Xóa bulk, hoặc dropdown hàng
  const cb = row.locator('input[type="checkbox"]').first();
  if (await cb.isVisible().catch(() => false)) await cb.check().catch(() => {});
  const drop = row.locator('button.dropdown-toggle, button').last();
  await drop.click().catch(() => {});
  await page.waitForTimeout(400);
  const item = page.locator('.dropdown-menu.show .dropdown-item, .dropdown-menu.show button, a, button').filter({ hasText: /^Xóa$/ }).last();
  if (await item.isVisible().catch(() => false)) await item.click();
  else await page.locator('button').filter({ hasText: /^Xóa$/ }).first().click().catch(() => {});
  await page.waitForTimeout(500);
  const confirm = page.locator('.modal.show button, button').filter({ hasText: /Xóa|Đồng ý|OK|Yes|Xác nhận/i }).last();
  if (await confirm.isVisible().catch(() => false)) await confirm.click();
  await page.waitForTimeout(1500);
  await page.goto(TERM, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
}
console.log('after', await listQa());
await browser.close();
