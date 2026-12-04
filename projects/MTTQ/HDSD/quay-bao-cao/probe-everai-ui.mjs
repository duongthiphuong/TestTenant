import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve('projects/MTTQ/HDSD/quay-bao-cao');
const text = fs.readFileSync(path.join(ROOT, 'thoai/00-intro.txt'), 'utf8').trim();

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(60000);

await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);
await page.screenshot({ path: path.join(ROOT, 'step1-load.png') });

// Click Thùy Trang in left voice list (avoid marketing grid below)
const leftVoice = page.locator('div').filter({ hasText: /^Thùy Trang/ }).first();
await page.getByText('Thùy Trang', { exact: true }).first().click({ force: true });
await page.waitForTimeout(1000);
await page.screenshot({ path: path.join(ROOT, 'step2-voice.png') });

const ta = page.locator('textarea').first();
await ta.fill(text);
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(ROOT, 'step3-text.png') });

// Dump button geometry
const dump = await page.evaluate(() => {
  return [...document.querySelectorAll('button')].map((b, i) => {
    const r = b.getBoundingClientRect();
    return {
      i,
      text: (b.innerText || '').trim().slice(0, 40),
      aria: b.getAttribute('aria-label'),
      cls: (b.className || '').toString().slice(0, 60),
      x: Math.round(r.x),
      y: Math.round(r.y),
      w: Math.round(r.width),
      h: Math.round(r.height),
    };
  }).filter((b) => b.w > 0 && b.h > 0);
});
fs.writeFileSync(path.join(ROOT, 'buttons.json'), JSON.stringify(dump, null, 2));
console.log('buttons', dump.length);

// Listen for responses
page.on('response', async (r) => {
  const u = r.url();
  if (/tts|audio|speech|synthesize|media/i.test(u)) {
    console.log('RESP', r.status(), u.slice(0, 160));
  }
});

// Click play-looking buttons: round ~48-64 near y>400
const playish = dump.filter((b) => b.w >= 40 && b.h >= 40 && Math.abs(b.w - b.h) <= 12 && b.y > 350 && b.y < 700);
console.log('playish', playish);

if (playish[0]) {
  await page.locator('button').nth(playish[0].i).click({ force: true });
  console.log('clicked index', playish[0].i);
}

await page.waitForTimeout(15000);
await page.screenshot({ path: path.join(ROOT, 'step4-after-play.png') });

const audio = await page.evaluate(() => ({
  audioSrc: document.querySelector('audio')?.src || document.querySelector('audio')?.currentSrc || null,
  sources: [...document.querySelectorAll('source')].map((s) => s.src),
  downloadLinks: [...document.querySelectorAll('a')].map((a) => a.href).filter((h) => /mp3|audio|download/i.test(h)).slice(0, 20),
}));
console.log(JSON.stringify(audio, null, 2));

await browser.close();
