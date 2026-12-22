/**
 * Chụp lại lịch sử S05 trên tab Giáo viên/nhân viên của trang Lịch sử điểm danh.
 * Không bấm menu sidebar cùng tên.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN = 'blank-create-2026-12-21T12-10-58';
const OUT = path.join(ROOT, 'results', RUN, 'evidence', 'S05');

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
  await start.waitFor({ state: 'visible', timeout: 15000 });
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
  const f = page.locator('input[placeholder="Mã hoặc họ tên"]').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await waitList(page);
  }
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
await web.waitForTimeout(1500);
await pickSchool(web, '00000000');
await waitList(web);

const content = web.locator('.ant-layout-content, main').first();
report.tabCandidates = await web.evaluate(() => {
  return [...document.querySelectorAll('a, button, span, div')].filter((el) => {
    const t = (el.innerText || '').replace(/\s+/g, ' ').trim();
    return t === 'Giáo viên/ nhân viên' || t === 'Học sinh';
  }).slice(0, 25).map((el) => ({
    tag: el.tagName,
    cls: String(el.className || '').slice(0, 80),
    inMenu: !!el.closest('.ant-menu, .ant-layout-sider, aside'),
    text: (el.innerText || '').replace(/\s+/g, ' ').trim(),
  }));
});

const tab = content.getByText('Giáo viên/ nhân viên', { exact: true }).first();
report.tabVisible = await tab.isVisible().catch(() => false);
if (report.tabVisible) await tab.click();
await web.waitForTimeout(1200);
await waitList(web);
report.afterTabUrl = web.url();
report.afterTabText = (await pageText(web)).slice(0, 500);
report.gvReady = /Lịch sử điểm danh/.test(report.afterTabText)
  && /MÃ NHÂN VIÊN|Mã nhân viên|Tổng giáo viên|Tổng nhân viên|Giáo viên\/ nhân viên/.test(report.afterTabText)
  && !/Khai báo khuôn mặt/.test(report.afterTabText);
fs.mkdirSync(OUT, { recursive: true });
await web.screenshot({ path: path.join(OUT, 'S05__history-gv-tab.png'), fullPage: false });

if (/bao-cao\/diem-danh/.test(web.url())) {
  report.dates = await setDate(web, '2027-01-21');
  await search(web, 'NV55076588');
  await web.locator('.ant-table-content, .ant-table-body, .ant-table').evaluateAll((els) => {
    for (const el of els) el.scrollLeft = el.scrollWidth;
  }).catch(() => {});
  report.rowsNv = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim());
  report.textNv = (await pageText(web)).slice(0, 900);
  await web.screenshot({ path: path.join(OUT, 'S05__history-gv-recapture.png'), fullPage: false });
  await search(web, '75569749387');
  report.rowsPin = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim());
  await web.screenshot({ path: path.join(OUT, 'S05__history-gv-pin.png'), fullPage: false });

  await content.getByText('Học sinh', { exact: true }).first().click().catch(() => {});
  await web.waitForTimeout(800);
  report.hsDates = await setDate(web, '2027-01-21');
  await search(web, 'NV55076588');
  report.rowsHsNv = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim());
  await web.screenshot({ path: path.join(OUT, 'S05__history-hs-nv.png'), fullPage: false });
}

fs.writeFileSync(path.join(ROOT, 'results', RUN, 'RECAPTURE-S05.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
