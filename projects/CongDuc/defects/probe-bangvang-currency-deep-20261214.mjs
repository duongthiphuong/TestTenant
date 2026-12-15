/** Deep scan for đ / ₫ / VNĐ on bang-vang public + homepage widgets */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const targets = ['/bang-vang', '/', '/cong-khai-thu-chi'];
const out = [];
for (const p of targets) {
  await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => {
    const html = document.body?.innerHTML || '';
    const text = document.body?.innerText || '';
    const findAll = (re) => {
      const m = text.match(re);
      return m ? [...new Set(m)].slice(0, 30) : [];
    };
    return {
      href: location.href,
      withDongLetter: findAll(/\d[\d.,]*\s*đ\b/g),
      withDongSymbol: findAll(/\d[\d.,]*\s*₫/g),
      withVnd: findAll(/\d[\d.,]*\s*VNĐ/gi),
      htmlHasDong: />([^<]*\d[\d.,]*\s*đ[^<]*)</.test(html) || /\d[\d.,]*&nbsp;đ|\d[\d.,]*\s*đ/.test(html),
      htmlHasSymbol: /₫|&\#8363;|&#8363;/.test(html),
      moneyCells: [...document.querySelectorAll('.dt-donor-directory__amount, [class*="amount"], [class*="money"], [class*="gia"], td')]
        .map((el) => el.innerText.trim().replace(/\s+/g, ' '))
        .filter((t) => /\d/.test(t) && t.length < 30)
        .slice(0, 20),
    };
  });
  await page.screenshot({ path: path.join(dir, `_shot_currency_deep_${p.replace(/\W+/g, '_')}.png`), fullPage: false });
  out.push({ path: p, ...info });
  console.log(p, JSON.stringify({ letter: info.withDongLetter, symbol: info.withDongSymbol, vnd: info.withVnd, cells: info.moneyCells.slice(0, 8) }));
}
await browser.close();
fs.writeFileSync(path.join(dir, '_probe-bangvang-currency-deep-20261214.json'), JSON.stringify(out, null, 2));
