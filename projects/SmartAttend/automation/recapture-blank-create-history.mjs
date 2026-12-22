/**
 * Chụp lại lịch sử SATCK_52 + S05 sau lượt blank-create-2026-12-21T12-10-58.
 * Không tạo/xoá fixture. node projects/SmartAttend/automation/recapture-blank-create-history.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN = 'blank-create-2026-12-21T12-10-58';
const OUT = path.join(ROOT, 'results', RUN, 'evidence');

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function pickSchool(page, code) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return '';
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(code)) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: code }).first().click({ force: true });
  await page.waitForTimeout(900);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}
async function waitList(page) {
  const start = Date.now();
  while (Date.now() - start < 15000) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) break;
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(500);
}
async function setDate(page, ymd) {
  const [y, m, d] = ymd.split('-');
  const want = `${d}/${m}/${y}`;
  const start = page.locator('input[placeholder="Ngày bắt đầu"]').first();
  const end = page.locator('input[placeholder="Ngày kết thúc"]').first();
  for (const inp of [start, end]) {
    for (let i = 0; i < 5; i++) {
      await inp.click({ force: true });
      await inp.fill('');
      await inp.fill(want);
      await inp.press('Enter').catch(() => {});
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(250);
      if ((await inp.inputValue()).includes(want)) break;
    }
  }
  return {
    start: await start.inputValue(),
    end: await end.inputValue(),
    ok: (await start.inputValue()).includes(want) && (await end.inputValue()).includes(want),
  };
}
async function search(page, q) {
  const f = page.locator('input[placeholder="Mã hoặc họ tên"], input[placeholder*="Tìm"], input[placeholder*="Mã"]').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await waitList(page);
  }
}
async function shot(page, folder, name) {
  const dir = path.join(OUT, folder);
  fs.mkdirSync(dir, { recursive: true });
  const fp = path.join(dir, `${folder}__${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function scrollTimes(page) {
  await page.locator('.ant-table-content, .ant-table-body, .ant-table').evaluateAll((els) => {
    for (const el of els) el.scrollLeft = el.scrollWidth;
  }).catch(() => {});
  await page.waitForTimeout(400);
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1920, height: 1080 } });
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

const report = {};

await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1200);
await pickSchool(web, '00000000');
report.satck52Dates = await setDate(web, '2026-12-07');
await search(web, 'CKH55076588');
await scrollTimes(web);
report.satck52Rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
  .map((t) => t.replace(/\s+/g, ' ').trim());
await shot(web, 'SATCK_52', 'history-trang-times');

await pickSchool(web, '24326016');
report.satck52OtherDates = await setDate(web, '2026-12-07');
await search(web, 'CKH55076588');
report.satck52OtherRows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
  .map((t) => t.replace(/\s+/g, ' ').trim());
await shot(web, 'SATCK_52', 'history-other-recapture');

await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1200);
await pickSchool(web, '24326016');
await waitList(web);
report.unmapOtherHasPin = (await pageText(web)).includes('75523889424');
await shot(web, 'SATCK_52', 'unmap-other-after');
await pickSchool(web, '00000000');
await waitList(web);
report.unmapTrangHasPin52 = (await pageText(web)).includes('75523889424');
report.unmapTrangHasPin13 = (await pageText(web)).includes('75510961171');
report.unmapTrangHasPinS05 = (await pageText(web)).includes('75569749387');

await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1200);
await pickSchool(web, '00000000');
report.tabDump = await web.evaluate(() => {
  const nodes = [...document.querySelectorAll('a, button, span, div, li')].filter((el) => {
    const t = (el.innerText || '').replace(/\s+/g, ' ').trim();
    return t === 'Giáo viên/ nhân viên' || t === 'Học sinh';
  }).slice(0, 20).map((el) => ({
    tag: el.tagName,
    cls: el.className,
    role: el.getAttribute('role'),
    text: (el.innerText || '').replace(/\s+/g, ' ').trim(),
  }));
  return nodes;
});

const clickTries = [];
const tryClick = async (label, loc) => {
  const n = await loc.count().catch(() => 0);
  clickTries.push({ label, n });
  if (!n) return false;
  await loc.first().click({ force: true }).catch(() => {});
  await web.waitForTimeout(1000);
  await waitList(web);
  const txt = await pageText(web);
  const ok = /MÃ NHÂN VIÊN|Mã nhân viên|Tổng giáo viên|Tổng nhân viên/i.test(txt);
  clickTries.push({ label, ok, snippet: txt.slice(0, 240) });
  return ok;
};
let gvOk = await tryClick('text-exact', web.getByText('Giáo viên/ nhân viên', { exact: true }));
if (!gvOk) gvOk = await tryClick('a', web.locator('a').filter({ hasText: /^Giáo viên\/ nhân viên$/ }));
if (!gvOk) gvOk = await tryClick('span', web.locator('span').filter({ hasText: /^Giáo viên\/ nhân viên$/ }));
report.gvOk = gvOk;
report.clickTries = clickTries;
await shot(web, 'S05', 'history-gv-tab');
report.s05Dates = await setDate(web, '2027-01-21');
await search(web, 'NV55076588');
await scrollTimes(web);
report.s05Rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
  .map((t) => t.replace(/\s+/g, ' ').trim());
report.s05Text = (await pageText(web)).slice(0, 800);
await shot(web, 'S05', 'history-gv-recapture');
await search(web, '75569749387');
report.s05PinRows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
  .map((t) => t.replace(/\s+/g, ' ').trim());
await shot(web, 'S05', 'history-gv-pin');

const outJson = path.join(ROOT, 'results', RUN, 'RECAPTURE.json');
fs.writeFileSync(outJson, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
