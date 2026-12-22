/** Dump nút hàng máy giả lập QA còn sót — không xóa. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const key = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean)[2];
const OUT = path.join(ROOT, 'results', `probe-satck-row-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await page.goto(TERM, { waitUntil: 'domcontentloaded' });
if (/Account\/Login/i.test(page.url())) {
  await page.locator('#Key').fill(key);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/Terminals/i, { timeout: 30000 });
}
await page.waitForTimeout(2000);
const dump = await page.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((tr) => ({
  text: tr.innerText.replace(/\s+/g, ' ').trim().slice(0, 120),
  buttons: [...tr.querySelectorAll('button, a')].map((el) => ({
    tag: el.tagName, text: (el.innerText || '').trim(), title: el.getAttribute('title'),
    aria: el.getAttribute('aria-label'), cls: el.className, href: el.getAttribute('href'),
  })),
})));
await page.screenshot({ path: path.join(OUT, 'list.png'), fullPage: true });

const qa = page.locator('table tbody tr').filter({ hasText: /QA-AUTOTEST-CK|CK\d{8,}/ }).first();
if (await qa.isVisible().catch(() => false)) {
  const last = qa.locator('button, a').last();
  await last.click().catch(() => {});
  await page.waitForTimeout(500);
  const menu = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 2000));
  await page.screenshot({ path: path.join(OUT, 'menu.png'), fullPage: true });
  fs.writeFileSync(path.join(OUT, 'DUMP.json'), JSON.stringify({ dump, menuAfterLastClick: menu }, null, 2));
} else {
  fs.writeFileSync(path.join(OUT, 'DUMP.json'), JSON.stringify({ dump, menuAfterLastClick: null }, null, 2));
}
console.log(JSON.stringify({ out: OUT, dump }, null, 2));
await browser.close();
