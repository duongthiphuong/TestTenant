/**
 * Công khai thu chi — cột Số tiền thu/chi: đ hay VNĐ?
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const URL = `${BASE}/cong-khai-thu-chi`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);

const info = await page.evaluate(() => {
  const body = document.body?.innerText || '';
  const samples = [];
  const re = /(\d[\d.,]*)\s*(VNĐ|VND|₫|đ)\b/gi;
  let m;
  while ((m = re.exec(body)) && samples.length < 40) {
    samples.push(m[0]);
  }
  // table cells / amount-looking nodes
  const cells = [...document.querySelectorAll('td, th, .amount, [class*="tien"], [class*="money"], [class*="amount"]')]
    .map((el) => (el.innerText || '').trim().replace(/\s+/g, ' '))
    .filter((t) => /\d/.test(t) && /(VNĐ|VND|₫|\bđ\b)/i.test(t))
    .slice(0, 30);

  const hasDong = samples.some((s) => /\sđ$/i.test(s) || /₫/.test(s));
  const hasVnd = samples.some((s) => /VNĐ|VND/i.test(s));
  const headers = [...document.querySelectorAll('th, thead td, .table th')]
    .map((el) => (el.innerText || '').trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .slice(0, 20);

  return {
    title: document.title,
    h1: (document.querySelector('h1')?.innerText || '').trim(),
    headers,
    samples: [...new Set(samples)].slice(0, 25),
    cells: [...new Set(cells)].slice(0, 25),
    hasDong,
    hasVnd,
    bodySnippet: body.slice(0, 800),
  };
});

await page.screenshot({ path: path.join(dir, '_shot_congkhai_currency_20261214.png'), fullPage: false });
// try capture table area
const table = page.locator('table, .table, [class*="thu-chi"]').first();
if (await table.count()) {
  await table.screenshot({ path: path.join(dir, '_shot_congkhai_currency_table_20261214.png') }).catch(() => {});
}

const out = {
  url: page.url(),
  ...info,
  bug: info.hasDong && !info.hasVnd,
  mixed: info.hasDong && info.hasVnd,
};
fs.writeFileSync(path.join(dir, '_probe-congkhai-currency-20261214.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
