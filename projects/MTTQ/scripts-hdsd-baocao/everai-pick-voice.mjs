import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://www.everai.vn/login', { waitUntil: 'domcontentloaded' });
await page.locator('input[type=email], #email').first().fill(process.env.EVERAI_EMAIL);
await page.locator('input[type=password]').first().fill(process.env.EVERAI_PASSWORD);
await page.getByRole('button', { name: /đăng nhập/i }).first().click();
await page.waitForTimeout(3500);
await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);

// Click current speaker card (Lê Đức)
await page.getByText('Lê Đức', { exact: false }).first().click({ force: true });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(ROOT, 'voice-modal-1.png'), fullPage: true });

// Try library menu
await page.goto('https://www.everai.vn/voices', { waitUntil: 'domcontentloaded' }).catch(() => {});
await page.waitForTimeout(1500);
console.log('voices url', page.url());
await page.screenshot({ path: path.join(ROOT, 'voices-page.png'), fullPage: true });

await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
// click the avatar/name area at top of editor
const speaker = page.locator('.speaker, .voice-card, .selected-voice, [class*=speaker], [class*=voice]').first();
console.log('speaker count-ish', await page.locator('text=Lê Đức').count());
await page.locator('text=Lê Đức').first().click({ force: true });
await page.waitForTimeout(2000);
const body = await page.locator('body').innerText();
console.log('after click led uc', body.includes('Thùy Trang'), body.slice(0, 500).replace(/\s+/g, ' '));
await page.screenshot({ path: path.join(ROOT, 'after-click-leduc.png'), fullPage: true });

// Search Thùy Trang in any input
const search = page.locator('input[placeholder*=[Tt]ìm], input[type=search], input.search-input, #searchInput').first();
if (await search.count()) {
  await search.fill('Thùy Trang');
  await page.waitForTimeout(1000);
  await page.locator('text=Thùy Trang').first().click({ force: true });
  await page.waitForTimeout(1000);
}
await page.screenshot({ path: path.join(ROOT, 'after-select-thuytrang.png'), fullPage: true });
console.log('final snip', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300));
await browser.close();
