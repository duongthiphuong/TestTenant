import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`${BASE}/tin-tuc`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1000);
const links = await page.evaluate(() =>
  [...document.querySelectorAll('a[href]')].map((a) => a.href).filter((h) => /\/tin-tuc\/[^/?#]+/i.test(h)),
);
console.log('links', links.slice(0, 5));
await page.goto(links[0] || `${BASE}/tin-tuc`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
const info = await page.evaluate(() => {
  const textareas = [...document.querySelectorAll('textarea')].map((el) => ({
    name: el.name,
    id: el.id,
    ph: el.placeholder,
    visible: el.offsetParent !== null,
  }));
  const buttons = [...document.querySelectorAll('button, input[type="submit"], a.btn')]
    .map((el) => ({
      tag: el.tagName,
      type: el.type || '',
      text: (el.innerText || el.value || '').trim().slice(0, 60),
      cls: String(el.className).slice(0, 80),
      visible: el.offsetParent !== null,
    }))
    .filter((b) => b.text);
  const inputs = [...document.querySelectorAll('input')]
    .filter((el) => el.type !== 'hidden')
    .map((el) => ({ name: el.name, id: el.id, type: el.type, ph: el.placeholder, visible: el.offsetParent !== null }));
  return { href: location.href, title: document.title, textareas, buttons: buttons.slice(0, 30), inputs, hasBinhLuan: /[Bb]ình luận/.test(document.body.innerText) };
});
await page.screenshot({ path: path.join(dir, '_shot_article_for_comment_20261214.png'), fullPage: true });
fs.writeFileSync(path.join(dir, '_probe-comment-form-find-20261214.json'), JSON.stringify(info, null, 2));
console.log(JSON.stringify(info, null, 2));
await browser.close();
