/**
 * Dump lịch sử + option Trạng thái giả lập sau batch SATCK. Không mutate, trừ đọc form.
 * node projects/SmartAttend/automation/probe-satck-after.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean);
const termLine = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean);
const OUT = path.join(ROOT, 'results', `probe-satck-after-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 900 } });
const web = await ctx.newPage();
const term = await ctx.newPage();

await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await web.waitForTimeout(800);
if (!(/dashboard/i.test(web.url()) && await web.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await web.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(web.url())) {
    const btn = web.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    await btn.click();
  }
  await web.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await web.locator('#LoginInput_UserNameOrEmailAddress').fill(admin[1]);
  await web.locator('#AuthLoginPassword').fill(admin[2]);
  await web.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await web.waitForURL(/i-attendance/i, { timeout: 90000 });
  await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await web.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

const top = web.locator('.ant-layout-header .ant-select, header .ant-select').first();
await top.click();
await web.waitForTimeout(400);
await web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: '00000000' }).first().click({ force: true });
await web.waitForTimeout(800);

await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(2000);
const tb = await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts();
await web.screenshot({ path: path.join(OUT, 'tb.png'), fullPage: true });

await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1500);
const hsSearch = web.locator('input[placeholder*="Mã"], input[placeholder*="Tìm"]').first();
if (await hsSearch.isVisible().catch(() => false)) {
  await hsSearch.fill('QA-AUTOTEST-CK');
  await web.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
  await web.waitForTimeout(1200);
}
const hs = await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts();

await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1500);
const ca = await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts();

await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1800);
const histSearch = web.locator('input[placeholder*="Mã"], input[placeholder*="Tìm"], input[placeholder*="họ tên"]').first();
if (await histSearch.isVisible().catch(() => false)) {
  await histSearch.fill('QA-AUTOTEST-CK');
  await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
  await web.waitForTimeout(1500);
}
const histQa = await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts();
await web.screenshot({ path: path.join(OUT, 'hist-qa.png'), fullPage: true });

const codes = ['CK26268038', 'CK26420729', 'CK26461046', 'CK26976956', 'CKHS26087625'];
const byCode = {};
for (const code of codes) {
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  const inp = web.locator('input[placeholder*="Mã"], input[placeholder*="Tìm"], input[placeholder*="họ tên"]').first();
  if (await inp.isVisible().catch(() => false)) {
    await inp.fill(code);
    await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await web.waitForTimeout(1200);
  }
  byCode[code] = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
  await web.screenshot({ path: path.join(OUT, `hist-${code}.png`), fullPage: true });
}

await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
if (/Account\/Login/i.test(term.url())) {
  await term.locator('#Key').fill(termLine[2]);
  await term.locator('button[type="submit"]').click();
  await term.waitForURL(/Terminals/i, { timeout: 30000 });
}
await term.waitForTimeout(1000);
const machines = (await term.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 1500);
await term.screenshot({ path: path.join(OUT, 'term.png'), fullPage: true });

const dump = {
  tb: tb.map((t) => t.replace(/\s+/g, ' ').trim()),
  hsQa: hs.map((t) => t.replace(/\s+/g, ' ').trim()),
  ca: ca.map((t) => t.replace(/\s+/g, ' ').trim()),
  histQa: histQa.map((t) => t.replace(/\s+/g, ' ').trim()),
  byCode,
  machines,
};
fs.writeFileSync(path.join(OUT, 'DUMP.json'), JSON.stringify(dump, null, 2));
console.log(JSON.stringify({ out: OUT, dump }, null, 2));
await browser.close();
