import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', 'admin');
await page.fill('#LoginForm_Password', 'AdminLS@1212');
await page.locator('#LoginForm_RememberMe').check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2500);
await page.goto(`${BASE}/Admin/Merit/CongDuc/Quy/DoiSoatKet`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);

// collapse sidebar if possible
const toggles = ['button.ta-navbar-toggler', '.leftbar-toggler', '[data-bs-toggle="collapse"]', 'button:has-text("☰")', '.navbar-toggler'];
for (const s of toggles) {
  const loc = page.locator(s).first();
  if (await loc.count()) {
    await loc.click({ force: true }).catch(() => {});
    await page.waitForTimeout(400);
  }
}

const meta = await page.evaluate(() => {
  const note = document.querySelector('.cd-note');
  const grid = document.querySelector('.cd-grid-2');
  const panels = [...document.querySelectorAll('.cd-panel, .cd-panel__body, .cd-grid-2 > *')].map((el) => {
    const r = el.getBoundingClientRect();
    return {
      cls: String(el.className).slice(0, 80),
      text: (el.innerText || '').trim().slice(0, 200),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
    };
  });
  const nr = note?.getBoundingClientRect();
  return {
    note: note
      ? {
          text: note.innerText.trim(),
          html: note.outerHTML.slice(0, 500),
          rect: nr ? { x: Math.round(nr.x), y: Math.round(nr.y), w: Math.round(nr.width), h: Math.round(nr.height) } : null,
          style: getComputedStyle(note).cssText.slice(0, 400),
        }
      : null,
    gridCls: grid?.className || null,
    panels,
  };
});

fs.writeFileSync(path.join(dir, '_probe-doisoatket-note-meta-20261214.json'), JSON.stringify(meta, null, 2));
await page.locator('.cd-grid-2, .cd-mock, .ta-content').first().screenshot({ path: path.join(dir, '_shot_doisoatket_form_area_20261214.png') }).catch(() => {});
if (await page.locator('.cd-note').count()) {
  await page.locator('.cd-note').screenshot({ path: path.join(dir, '_shot_doisoatket_cd_note_20261214.png') });
}
await page.screenshot({ path: path.join(dir, '_shot_doisoatket_wide_20261214.png'), fullPage: false });
console.log(JSON.stringify(meta, null, 2));
await browser.close();
