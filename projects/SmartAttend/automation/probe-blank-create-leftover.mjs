/**
 * Đọc leftover fixture SATCK_13/52/S05 — không xoá seed.
 * node projects/SmartAttend/automation/probe-blank-create-leftover.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOLS = ['00000000', '24326016'];
const SERIALS = [
  'CK1351856328', 'CK5251856328', 'CKS551856328',
  'CK1351216204', 'CK5251216204', 'CKS551216204',
  'CK1350628273', 'CK5250628273',
  'CK1355076588', 'CKT555076588', 'CK5255076588', 'CKS555076588',
];
const PINS = [
  '75188964554', '75198478934', '75237628422',
  '75125306216', '75132328555', '75152298149', '75085243693',
  '75510961171', '75523889424', '75569749387',
];
const PREFIX = 'QA-AUTOTEST-CK';
const PROTECTED_TB = ['123', '6283620584', '6283620584BB'];
const PROTECTED_PIN = ['2000', '2001'];

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
async function pickSchool(page, code) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(code)) return;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: code }).first().click({ force: true });
  await page.waitForTimeout(800);
}
async function search(page, q) {
  const f = page.locator('input[placeholder*="Serial"], input[placeholder*="Tìm"], input[placeholder*="Mã"], input[placeholder*="PIN"]').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1100);
  }
}
async function waitList(page) {
  const start = Date.now();
  while (Date.now() - start < 15000) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) break;
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(400);
}
async function rowHits(page, keys) {
  const rows = (await page.locator('.ant-table-tbody .ant-table-row, table tbody tr').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  return keys.filter((k) => rows.some((r) => r.includes(k)));
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 900 } });
const term = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });

await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await web.waitForTimeout(500);
if (!/dashboard/i.test(web.url()) || !(await web.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await web.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(web.url())) {
    const btn = web.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await web.waitForTimeout(400);
    await btn.click();
  }
  await web.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await web.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await web.locator('#AuthLoginPassword').fill(cred.pass);
  await web.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await web.waitForURL(/i-attendance/i, { timeout: 90000 });
}

const report = { tb: {}, hs: {}, nv: {}, unmap: {}, term: '' };

for (const school of SCHOOLS) {
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web, school);
  await waitList(web);
  const tbHits = [];
  for (const serial of SERIALS) {
    await search(web, serial);
    await waitList(web);
    if ((await rowHits(web, [serial])).length) tbHits.push(serial);
  }
  await search(web, PREFIX).catch(() => {});
  await waitList(web);
  report.tb[school] = { serials: tbHits, prefixVisible: (await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: PREFIX }).count()) };

  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web, school);
  await search(web, PREFIX);
  await waitList(web);
  report.hs[school] = await rowHits(web, [PREFIX, 'CKO', 'CKH']);

  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web, school);
  await waitList(web);
  const pinHits = [];
  for (const pin of PINS) {
    await search(web, pin).catch(() => {});
    await waitList(web);
    if ((await rowHits(web, [pin])).length) pinHits.push(pin);
  }
  report.unmap[school] = pinHits;
}

await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1200);
await pickSchool(web, '00000000');
await search(web, PREFIX);
await waitList(web);
report.nv['00000000'] = await rowHits(web, [PREFIX, 'NV']);

await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
if (/Account\/Login/i.test(term.url())) {
  await term.locator('#Key').fill(cred.termKey);
  await term.locator('button[type="submit"]').click();
  await term.waitForURL(/Terminals/i, { timeout: 30000 });
}
await term.waitForTimeout(1000);
const termTxt = (await term.evaluate(() => document.body?.innerText || '')).replace(/\s+/g, ' ');
report.term = {
  prefix: /QA-AUTOTEST-CK/.test(termTxt),
  serials: SERIALS.filter((s) => termTxt.includes(s)),
};

report.protectedUntouched = {
  tbNote: PROTECTED_TB,
  pinNote: PROTECTED_PIN,
};

const out = path.join(ROOT, 'results', 'BLANK-CREATE-LEFTOVER.json');
fs.writeFileSync(out, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
