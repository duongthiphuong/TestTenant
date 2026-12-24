import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const termLine = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
const key = termLine.split('|').map((s) => s.trim()).filter(Boolean)[2];
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
await page.goto('https://qc-gialap.ddns.net/Terminals', { waitUntil: 'domcontentloaded', timeout: 60000 });
if (/Account\/Login/i.test(page.url())) {
  await page.locator('#Key').fill(key);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/Terminals/i, { timeout: 30000 });
}
const q = page.locator('input[placeholder*="Tìm"]').first();
if (await q.isVisible().catch(() => false)) { await q.fill('8465561899'); await page.waitForTimeout(400); }
await page.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
await page.waitForTimeout(800);
await page.locator('button, a, .nav-link').filter({ hasText: /Người dùng/ }).first().click();
await page.waitForTimeout(1000);
const search = page.locator('input[placeholder*="PIN"], input[placeholder*="Tìm PIN"]').first();
if (await search.isVisible().catch(() => false)) { await search.fill('2026'); await page.waitForTimeout(600); }
const dump = await page.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((tr, i) => ({
  i,
  text: (tr.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160),
  tags: [...tr.querySelectorAll('a,button')].map((el) => `${el.tagName}:${el.className || ''}:${(el.getAttribute('title') || el.getAttribute('aria-label') || el.innerText || '').slice(0, 40)}`),
})));
console.log(JSON.stringify(dump, null, 2));
await browser.close();
