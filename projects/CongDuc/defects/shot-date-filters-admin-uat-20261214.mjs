/** Full-page / filter-region shots for admin date filters */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const pages = [
  { name: 'CongDuc', path: '/Admin/Merit/CongDuc/CongDuc' },
  { name: 'Thu', path: '/Admin/Merit/CongDuc/Thu' },
  { name: 'Chi', path: '/Admin/Merit/CongDuc/Chi' },
  { name: 'PaymentEvents', path: '/Admin/PaymentEvents' },
  { name: 'public_bang_vang', path: '/bang-vang' },
];

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ locale: 'en-US', viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', 'admin');
await page.fill('#LoginForm_Password', 'AdminLS@1212');
await page.locator('#LoginForm_RememberMe').check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2500);

for (const p of pages) {
  await page.goto(`${BASE}${p.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  // scroll first date into view
  const date = page.locator('input[type="date"]').first();
  if (await date.count()) {
    await date.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: path.join(dir, `_shot_datefilter_full_${p.name}.png`), fullPage: false });
  if (await date.count()) {
    // highlight box around filter row
    const box = await date.boundingBox();
    if (box) {
      await page.screenshot({
        path: path.join(dir, `_shot_datefilter_crop_${p.name}.png`),
        clip: {
          x: Math.max(0, box.x - 80),
          y: Math.max(0, box.y - 40),
          width: Math.min(900, box.width + 520),
          height: Math.min(160, box.height + 100),
        },
      });
    }
  }
  console.log('shot', p.name);
}
await browser.close();
