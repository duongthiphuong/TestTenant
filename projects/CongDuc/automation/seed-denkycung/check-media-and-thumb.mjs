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

// 1. Check Media Library images
await page.goto(BASE + '/Admin/Media', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(1500);
const mediaImgs = await page.evaluate(() => {
  return [...document.querySelectorAll('img')].map(i => ({ src: i.src, alt: i.alt })).filter(x => x.src.includes('/media/'));
});
console.log('=== MEDIA LIBRARY ===', mediaImgs.length);
console.log(JSON.stringify(mediaImgs.slice(0, 15), null, 2));

// 2. Check first article edit page for image/media fields
await page.goto(BASE + '/Admin/TinTuc', { waitUntil: 'networkidle', timeout: 30000 });
const firstHref = await page.evaluate(() => document.querySelector('table tbody tr a[href]')?.getAttribute('href'));
if (firstHref) {
  await page.goto('https://congduclangson.ddns.net' + firstHref, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(800);
  const imgFields = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('input[type="file"], [class*="media-field"], [id*="Image"], [name*="Image"], [id*="Thumb"], [name*="Thumb"], [id*="Avatar"], [name*="Avatar"], [id*="Media"]').forEach(el => {
      out.push({ tag: el.tagName, id: el.id, name: el.name, cls: el.className?.toString().slice(0, 80), text: (el.innerText || '').trim().slice(0, 80) });
    });
    return out;
  });
  console.log('=== ARTICLE IMAGE FIELDS ===');
  console.log(JSON.stringify(imgFields, null, 2));
}

await browser.close();
