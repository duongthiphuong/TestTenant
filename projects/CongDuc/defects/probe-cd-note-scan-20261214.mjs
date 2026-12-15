import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const pages = [
  '/Admin/Merit/CongDuc/Quy/DoiSoatKet',
  '/Admin/Merit/CongDuc/Quy',
  '/Admin/Merit/CongDuc/Thu',
  '/Admin/Merit/CongDuc/Chi',
  '/Admin/Merit/CongDuc/CongDuc',
  '/Admin/Merit/CongDuc/Dashboard',
  '/Admin/Merit/CongDuc/TaiKhoanNhan',
];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', 'admin');
await page.fill('#LoginForm_Password', 'AdminLS@1212');
await page.locator('#LoginForm_RememberMe').check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2000);

const out = [];
for (const p of pages) {
  try {
    await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(800);
    const info = await page.evaluate(() => {
      const notes = [...document.querySelectorAll('.cd-note')].map((el) => {
        const r = el.getBoundingClientRect();
        const strong = el.querySelector('strong');
        const sr = strong?.getBoundingClientRect();
        return {
          text: el.innerText.trim().slice(0, 240),
          hasStrong: !!strong,
          strongText: strong?.innerText?.trim() || null,
          noteW: Math.round(r.width),
          strongW: sr ? Math.round(sr.width) : null,
          // heuristic: strong sits oddly if its left is far from previous text flow / tall wrap
          strongH: sr ? Math.round(sr.height) : null,
          lineBreaky: sr ? sr.height > 30 : false,
        };
      });
      return { href: location.href, notes };
    });
    out.push({ path: p, ...info, status: info.notes.length ? (info.notes.some((n) => n.lineBreaky || n.hasStrong) ? 'HAS_NOTE' : 'NOTE_OK') : 'NO_NOTE' });
    console.log(p, out.at(-1).status, info.notes.map((n) => `${n.hasStrong}:${n.strongText}:${n.strongH}`).join('|') || '-');
  } catch (e) {
    out.push({ path: p, status: 'ERROR', error: String(e.message || e).slice(0, 200) });
  }
}
await browser.close();
fs.writeFileSync(path.join(dir, '_probe-cd-note-scan-20261214.json'), JSON.stringify(out, null, 2));
