import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto('https://www.everai.vn/login', { waitUntil: 'domcontentloaded' });
await page.locator('input[type=email], #email').first().fill(process.env.EVERAI_EMAIL);
await page.locator('input[type=password]').first().fill(process.env.EVERAI_PASSWORD);
await page.getByRole('button', { name: /đăng nhập/i }).first().click();
await page.waitForTimeout(3500);
await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

const html = await page.evaluate(async () => {
  const csrf = document.cookie.match(/csrftoken=([^;]+)/)[1];
  const r = await fetch('/text-to-speech/get-tts-outputs?type=tts&num=6', {
    credentials: 'include',
    headers: { 'X-CSRFToken': csrf, 'X-Requested-With': 'XMLHttpRequest' },
  });
  return await r.text();
});
fs.writeFileSync('projects/MTTQ/scripts-hdsd-baocao/outputs-sample.html', html);
console.log('len', html.length);
const mp3s = [...html.matchAll(/https?:[^"'\\\s>]+\.mp3[^"'\\\s>]*/gi)].map((m) => m[0]);
const media = [...html.matchAll(/\/media\/audio\/[^"'\\\s>]+/gi)].map((m) => m[0]);
const hrefs = [...html.matchAll(/href="([^"]+)"/gi)].map((m) => m[1]).filter((h) => /audio|mp3|download|media/i.test(h));
console.log('mp3s', mp3s.slice(0, 10));
console.log('media', media.slice(0, 10));
console.log('hrefs', hrefs.slice(0, 20));
console.log('snippet', html.slice(0, 2500));
await browser.close();
