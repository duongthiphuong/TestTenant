import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve('projects/MTTQ/HDSD/quay-bao-cao');
const text = fs.readFileSync(path.join(ROOT, 'thoai/00-intro.txt'), 'utf8').trim();

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

page.on('response', async (r) => {
  const u = r.url();
  if (!/text-to-speech|tts|audio|create-request|get-request/i.test(u)) return;
  let body = '';
  try {
    body = (await r.text()).slice(0, 800);
  } catch {}
  console.log('\nRESP', r.status(), u);
  if (body) console.log(body);
});

await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
await page.getByText('Thùy Trang', { exact: true }).first().click({ force: true });
await page.locator('textarea').first().fill(text);
await page.waitForTimeout(500);

// Hook convertAudio if exists
const infoBefore = await page.evaluate(() => ({
  hasConvert: typeof window.convertAudio === 'function',
  selected: document.querySelector('.voice-item.active, .selected, [aria-selected=true]')?.innerText?.slice(0, 80) || null,
}));
console.log('before', infoBefore);

await page.locator('#playButton').click({ force: true });
await page.waitForTimeout(20000);
await page.screenshot({ path: path.join(ROOT, 'debug-after-convert.png'), fullPage: true });

const toast = await page.locator('body').innerText();
console.log('BODY_SNIP', toast.slice(0, 1500));

await browser.close();
