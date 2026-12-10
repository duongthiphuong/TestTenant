import { chromium } from 'playwright';

const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'admin';
const PASS = 'AdminLS@1212';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });

await page.goto(BASE + '/Admin', { waitUntil: 'networkidle', timeout: 60000 });
if (await page.locator('input[type="password"]').count()) {
  await page.locator('input:not([type="password"]):not([type="hidden"])').first().fill(USER);
  await page.locator('input[type="password"]').first().fill(PASS);
  await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
  await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1000);
}

await page.goto(BASE + '/Admin/TinTuc', { waitUntil: 'networkidle', timeout: 30000 });
const rows = await page.evaluate(() => {
  return [...document.querySelectorAll('table tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' ').trim());
});
console.log('=== ADMIN TIN TUC ROWS ===');
console.log(JSON.stringify(rows, null, 2));

await browser.close();
