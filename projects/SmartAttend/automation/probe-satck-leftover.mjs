/** Dump leftover SATCK rows — không xóa. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean);
const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean);
const OUT = path.join(ROOT, 'results', `probe-satck-leftover-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

await page.goto(TERM, { waitUntil: 'domcontentloaded' });
if (/Account\/Login/i.test(page.url())) {
  await page.locator('#Key').fill(term[2]);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/Terminals/i, { timeout: 30000 });
}
await page.waitForTimeout(2500);
const termDump = await page.evaluate(() => ({
  tables: document.querySelectorAll('table').length,
  tbodyTr: document.querySelectorAll('table tbody tr').length,
  rows: [...document.querySelectorAll('table tbody tr')].map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()),
  bodyHasQa: /QA-AUTOTEST-CK|CK\d{8,}/.test(document.body.innerText),
  snippet: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1200),
}));
await page.screenshot({ path: path.join(OUT, 'term.png'), fullPage: true });

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
if (!/authserver-qctech|Account\/Login/i.test(page.url()) && !/dashboard/i.test(page.url())) {
  const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
  await btn.waitFor({ state: 'visible', timeout: 25000 });
  await btn.click();
}
if (/authserver-qctech|Account\/Login/i.test(page.url())) {
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(admin[1]);
  await page.locator('#AuthLoginPassword').fill(admin[2]);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
}
await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
const tbDump = await page.evaluate(() => ({
  rows: [...document.querySelectorAll('.ant-table-tbody .ant-table-row, table tbody tr')]
    .map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()),
  snippet: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1500),
}));
await page.screenshot({ path: path.join(OUT, 'tb.png'), fullPage: true });

await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const caDump = await page.evaluate(() => ({
  rows: [...document.querySelectorAll('.ant-table-tbody .ant-table-row')]
    .map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()),
}));

fs.writeFileSync(path.join(OUT, 'DUMP.json'), JSON.stringify({ termDump, tbDump, caDump }, null, 2));
console.log(JSON.stringify({ out: OUT, termDump, tbDump, caDump }, null, 2));
await browser.close();
