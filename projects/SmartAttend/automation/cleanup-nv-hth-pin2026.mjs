/**
 * Dọn PIN 2026 còn trên máy 8465561899 sau lượt NV đồng thời bị hủy đo.
 * node --use-system-ca projects/SmartAttend/automation/cleanup-nv-hth-pin2026.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SERIAL = '8465561899';
const PIN = '2026';
const OUT = path.join(ROOT, 'results', 'nv-dongthoi-hth-2026-12-24T09-24-19');

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { termKey: t[2] };
}
function mask(s) {
  return String(s || '')
    .replace(/Bùi Hữu Hải/g, 'HS-00-70')
    .replace(/Mai Ngọc Hiếu/g, 'PIN-1002')
    .replace(/QA-AUTOTEST-NVHTH-04260064/g, 'NV-HTH');
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const term = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
if (/Account\/Login/i.test(term.url())) {
  await term.locator('#Key').fill(cred.termKey);
  await term.locator('button[type="submit"]').click();
  await term.waitForURL(/Terminals/i, { timeout: 30000 });
}
const q = term.locator('input[placeholder*="Tìm"]').first();
if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
await term.waitForTimeout(800);
await term.locator('button, a, .nav-link').filter({ hasText: /Người dùng/ }).first().click();
await term.waitForTimeout(1000);
const search = term.locator('input[placeholder*="PIN"], input[placeholder*="Tìm PIN"]').first();
if (await search.isVisible().catch(() => false)) {
  await search.fill(PIN);
  await term.waitForTimeout(600);
}
await term.screenshot({ path: path.join(OUT, 'cleanup-users-truoc.png'), fullPage: true });
const row = term.locator('table tbody tr').filter({ hasText: `QA-AUTOTEST-NVHTH` }).filter({ hasText: PIN }).first();
await row.scrollIntoViewIfNeeded().catch(() => {});
const rowText = mask((await row.innerText().catch(() => '')).replace(/\s+/g, ' ').trim());
const html = await row.evaluate((tr) => tr.outerHTML).catch(() => '');
let deleted = false;
let menu = [];
if (rowText.includes(PIN)) {
  const more = row.locator('button.dropdown-toggle').first();
  await more.click({ force: true });
  await term.waitForTimeout(500);
  menu = (await row.locator('.dropdown-item').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim());
  await term.screenshot({ path: path.join(OUT, 'cleanup-menu.png'), fullPage: true });
  const item = row.locator('.dropdown-item').filter({ hasText: /Xóa người dùng/i }).first();
  await item.click({ force: true });
  deleted = true;
  await term.waitForTimeout(600);
  const conf = term.getByRole('button', { name: /^Đồng ý$/ }).last();
  await conf.waitFor({ state: 'visible', timeout: 8000 });
  await conf.click();
  await term.waitForTimeout(2000);
}
if (await search.isVisible().catch(() => false)) {
  await search.fill('');
  await term.waitForTimeout(500);
}
await term.locator('button, a, .nav-link').filter({ hasText: /Người dùng/ }).first().click().catch(() => {});
await term.waitForTimeout(800);
await term.screenshot({ path: path.join(OUT, 'cleanup-users-sau.png'), fullPage: true });
const after = (await term.locator('table tbody tr').allInnerTexts()).map((t) => mask(t.replace(/\s+/g, ' ').trim()))
  .filter((t) => /^\d{3,}/.test(t));
const remain = after.some((t) => new RegExp(`\\b${PIN}\\b`).test(t));
const out = { rowText, html: html.slice(0, 800), menu, deleted, after, remain, status: remain ? 'CLEANUP_FAILED' : 'CLEAN' };
fs.writeFileSync(path.join(OUT, 'CLEANUP-PIN2026.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
if (remain) process.exit(2);
