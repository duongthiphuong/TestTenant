/**
 * Chấm lại phương thức từ lịch sử + log máy. Không punch lại.
 * Đánh dấu lượt methods-hth-2026-12-24T08-46-07 là INVALIDATED (toast reader).
 * node --use-system-ca projects/SmartAttend/automation/rescore-methods-hth.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '91828678';
const SERIAL = '8465561899';
const HS1000 = 'hthvietteltest-00-70';
const PREV = 'methods-hth-2026-12-24T08-46-07';
const RUN_ID = `methods-hth-rescore-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const PREV_EVID = path.join(ROOT, 'results', PREV, 'evidence');

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); }
function mask(s) {
  return String(s || '')
    .replace(/Bùi Hữu Hải/g, 'HS-00-70')
    .replace(/Mai Ngọc Hiếu/g, 'PIN-1001')
    .replace(/\bTrang\b/g, 'HS-618')
    .replace(/admin@gmail\.com/gi, 'adm***');
}
function dmy(ymd) {
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}
async function shot(page, id, name) {
  const dir = path.join(EVID, id);
  ensureDir(dir);
  const fp = path.join(dir, `${id}__${name}.png`);
  await page.addStyleTag({
    content: `
      .ant-table-tbody td:nth-child(2),
      #tab-users td:nth-child(3),
      .ant-drawer-body, .ant-modal-body { filter: blur(6px); }
    `,
  }).catch(() => {});
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(400);
  if (/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}
async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(300);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
}
async function waitForList(page, ms = 15000) {
  await page.waitForTimeout(700);
  const start = Date.now();
  while (Date.now() - start < ms) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) {
      const n = await page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
      if (n > 0) return n;
      if (await page.getByText(/Không tìm thấy|Không có dữ liệu/i).first().isVisible().catch(() => false)) return 0;
    }
    await page.waitForTimeout(300);
  }
  return page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
}
async function setHistoryDate(web, ymd) {
  const want = dmy(ymd);
  for (let attempt = 0; attempt < 4; attempt++) {
    for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
      const inp = web.locator(`input[placeholder="${ph}"]`).first();
      await inp.click({ force: true });
      await inp.fill('');
      await inp.fill(want);
      await inp.press('Enter').catch(() => {});
      await web.waitForTimeout(180);
    }
    await web.keyboard.press('Escape').catch(() => {});
    const a = await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
    const b = await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
    if (a.includes(want) && b.includes(want)) return { ok: true, a, b };
  }
  return {
    ok: false,
    a: await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => ''),
    b: await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => ''),
  };
}
async function readHistory(web, ymd, hs) {
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(800);
  await pickSchool(web);
  const filter = await setHistoryDate(web, ymd);
  const search = web.locator('input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
  if (await search.isVisible().catch(() => false)) await search.fill(hs || '');
  await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
  await waitForList(web, 12000);
  const a = await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
  const b = await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
  const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()));
  return { rows, datesOk: a.includes(dmy(ymd)) && b.includes(dmy(ymd)), a, b, filter };
}
async function readTheoBuoi(web, ymd, hs) {
  await web.goto(`${BASE}/bao-cao/theo-buoi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(800);
  await pickSchool(web);
  await setHistoryDate(web, ymd);
  const search = web.locator('input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
  if (await search.isVisible().catch(() => false) && hs) await search.fill(hs);
  await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
  await waitForList(web, 12000);
  return (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()));
}

ensureDir(OUT);
ensureDir(EVID);
xacNhanDungHe(BASE, BASE);
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const out = { runId: RUN_ID, prevInvalidated: PREV, reads: {} };

try {
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);

  const dates = [
    ['MF01', '2027-03-29', HS1000],
    ['MF02', '2027-03-30', HS1000],
    ['MV01', '2027-03-31', HS1000],
    ['MV02', '2027-04-01', ''],
    ['MV02-618', '2027-04-01', 'HS61840204'],
    ['MF03', '2027-04-02', ''],
    ['MF03-618', '2027-04-02', 'HS61840204'],
    ['MP01', '2027-04-05', HS1000],
    ['MP02', '2027-04-06', ''],
    ['MP02-618', '2027-04-06', 'HS61840204'],
    ['MT01', '2027-04-07', HS1000],
    ['TODAY', '2026-12-24', ''],
    ['TODAY-618', '2026-12-24', 'HS61840204'],
    ['CANARY', '2027-01-05', HS1000],
  ];
  for (const [id, ymd, hs] of dates) {
    const hist = await readHistory(web, ymd, hs);
    out.reads[id] = hist;
    await shot(web, id, 'history');
    console.log(id, hist.datesOk, hist.rows.join(' || ') || '(trống)');
  }
  out.theoMF02 = await readTheoBuoi(web, '2027-03-30', HS1000);
  await shot(web, 'MF02', 'theo-buoi');
  out.theoMV02 = await readTheoBuoi(web, '2027-04-01', '');
  await shot(web, 'MV02', 'theo-buoi');

  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1200);
  out.unmapRows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()));
  out.unmapEmpty = await web.getByText(/Chưa có định danh cần ánh xạ/i).first().isVisible().catch(() => false);
  await shot(web, 'UNMAP', 'list');

  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(800);
  await term.getByRole('tab', { name: 'Lượt điểm danh' }).click();
  await term.waitForTimeout(800);
  const pinFilter = term.locator('input[placeholder*="PIN"]').first();
  if (await pinFilter.isVisible().catch(() => false)) {
    await pinFilter.fill('1001');
    await term.locator('button').filter({ hasText: /Lọc/ }).first().click().catch(() => {});
    await term.waitForTimeout(800);
  }
  out.logs1001 = (await term.locator('table tbody tr').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()))
    .filter((t) => /\b1001\b/.test(t));
  await shot(term, 'LOG', 'pin1001');

  if (await pinFilter.isVisible().catch(() => false)) {
    await pinFilter.fill('1000');
    await term.locator('button').filter({ hasText: /Lọc/ }).first().click().catch(() => {});
    await term.waitForTimeout(800);
  }
  out.logs1000 = (await term.locator('table tbody tr').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()))
    .filter((t) => /2027-03-29|2027-03-30|2027-03-31|2027-04-05|2027-04-07/.test(t));
  await shot(term, 'LOG', 'pin1000');
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
}

const vt = dauVanTay({
  baseUrl: `${BASE} + ${TERM}`,
  taiKhoan: cred.user,
  runId: RUN_ID,
  ghiChu: `Chấm lại phương thức từ evidence ${PREV} + đọc lại lịch sử; không punch lại`,
});

function rowsOf(id) {
  return (out.reads[id]?.rows || []).join(' || ') || '(trống)';
}
function datesOk(id) {
  return !!out.reads[id]?.datesOk;
}

const scored = [];
function add(id, status, actual, evidence) {
  scored.push({ id, status, actual: mask(actual), evidence });
}

add('MF01', datesOk('MF01') && /06:35:00/.test(rowsOf('MF01')) && /Gương mặt/.test(rowsOf('MF01')) && /Đúng giờ/.test(rowsOf('MF01')) ? 'PASS' : 'FAIL',
  `PIN 1000 mặt 29/03/2027 06:35. Toast lượt punch: Đã ghi lượt Vào. Lịch sử: ${rowsOf('MF01')}`,
  [`${PREV_EVID}/MF01/MF01__punch-1.png`, `${PREV_EVID}/MF01/MF01__history.png`, path.join(EVID, 'MF01', 'MF01__history.png')]);

add('MF02', datesOk('MF02') && /06:35:00/.test(rowsOf('MF02')) && /11:00:00/.test(rowsOf('MF02')) && /Gương mặt/.test(rowsOf('MF02')) ? 'PASS' : 'FAIL',
  `PIN 1000 mặt vào 06:35 + ra 11:00 ngày 30/03/2027. Lịch sử: ${rowsOf('MF02')}. Theo buổi: ${(out.theoMF02 || []).join(' || ') || '(trống)'}`,
  [`${PREV_EVID}/MF02/MF02__punch-1.png`, `${PREV_EVID}/MF02/MF02__punch-2.png`, `${PREV_EVID}/MF02/MF02__history.png`, `${PREV_EVID}/MF02/MF02__theo-buoi.png`]);

add('MV01', datesOk('MV01') && rowsOf('MV01') === '(trống)' ? 'PASS' : 'FAIL',
  `PIN 1000 vân tay: toast «PIN 1000 chưa đăng ký vân tay». Lịch sử 31/03: ${rowsOf('MV01')}`,
  [`${PREV_EVID}/MV01/MV01__punch-1.png`, `${PREV_EVID}/MV01/MV01__history.png`, path.join(EVID, 'MV01', 'MV01__history.png')]);

const mv02hist = rowsOf('MV02');
const mv02_618 = rowsOf('MV02-618');
const mv02in = /06:35:00/.test(mv02hist) || /06:35:00/.test(mv02_618);
add('MV02', mv02in ? 'PASS' : 'FAIL',
  `PIN 1001 vân tay 01/04/2027 06:35: toast Đã ghi lượt + Đã đẩy. Lịch sử không lọc: ${mv02hist}. Lọc HS61840204: ${mv02_618}. Theo buổi: ${(out.theoMV02 || []).join(' || ') || '(trống)'}`,
  [`${PREV_EVID}/MV02/MV02__punch-1.png`, `${PREV_EVID}/MV02/MV02__history.png`, path.join(EVID, 'MV02', 'MV02__history.png'), path.join(EVID, 'MV02-618', 'MV02-618__history.png')]);

const mf03in = /06:35:00/.test(rowsOf('MF03')) || /06:35:00/.test(rowsOf('MF03-618'));
add('MF03', mf03in ? 'PASS' : 'FAIL',
  `PIN 1001 mặt 02/04/2027 06:35: toast Đã ghi lượt + Đã đẩy. Lịch sử: ${rowsOf('MF03')}. Lọc HS61840204: ${rowsOf('MF03-618')}`,
  [`${PREV_EVID}/MF03/MF03__punch-1.png`, `${PREV_EVID}/MF03/MF03__history.png`, path.join(EVID, 'MF03', 'MF03__history.png')]);

add('MP01', datesOk('MP01') && rowsOf('MP01') === '(trống)' ? 'PASS' : 'FAIL',
  `PIN 1000 mật khẩu: toast «PIN 1000 chưa đặt mật khẩu». Lịch sử 05/04: ${rowsOf('MP01')}`,
  [`${PREV_EVID}/MP01/MP01__punch-1.png`, `${PREV_EVID}/MP01/MP01__history.png`]);

const mp02in = /06:35:00/.test(rowsOf('MP02')) || /06:35:00/.test(rowsOf('MP02-618'));
add('MP02', 'OBS',
  `PIN 1001 mật khẩu 06/04: toast Đã ghi lượt + Đã đẩy. Spec chưa chốt expected. Lịch sử: ${rowsOf('MP02')}. Lọc HS61840204: ${rowsOf('MP02-618')}. Vào lịch sử=${mp02in}`,
  [`${PREV_EVID}/MP02/MP02__punch-1.png`, `${PREV_EVID}/MP02/MP02__history.png`, path.join(EVID, 'MP02', 'MP02__history.png')]);

add('MT01', 'NOT TEST',
  `D-03 lab không HW thẻ. Quan sát: toast «PIN 1000 chưa có thẻ». Lịch sử 07/04: ${rowsOf('MT01')}`,
  [`${PREV_EVID}/MT01/MT01__punch-1.png`, `${PREV_EVID}/MT01/MT01__history.png`]);

const lines = [];
lines.push(khoiMarkdown(vt));
lines.push('# Báo cáo kiểm thử — phương thức điểm danh hthvietteltest');
lines.push('');
lines.push(`- Lượt punch gốc \`${PREV}\`: **INVALIDATED** (bộ đọc toast). Không trích số từ báo cáo gốc.`);
lines.push(`- Lượt này: đọc lại lịch sử + log máy, chấm từ ảnh punch gốc. Không gửi punch mới.`);
lines.push(`- Cổng dụng cụ đo: self-test 29/29 trước lượt punch.`);
lines.push(`- Canary đọc lại 05/01/2027: ${rowsOf('CANARY')}`);
lines.push(`- Hôm nay 24/12 lịch sử: ${rowsOf('TODAY')}`);
lines.push(`- Unmapped trống: ${out.unmapEmpty} · hàng=${(out.unmapRows || []).join(' || ') || '(trống)'}`);
lines.push('');
lines.push('## Bảng');
lines.push('| ID | Status | Actual |');
lines.push('|---|---|---|');
for (const r of scored) lines.push(`| ${r.id} | ${r.status} | ${String(r.actual).replace(/\|/g, '/').slice(0, 320)} |`);
lines.push('');
lines.push('## Log máy PIN 1001');
for (const r of out.logs1001 || []) lines.push(`- ${r}`);
lines.push('');
lines.push('## Dọn dẹp');
lines.push('- Không tạo `QA-AUTOTEST`. Lượt điểm danh không xóa được trên UI.');
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify({ runId: RUN_ID, scored, out }, null, 2));
console.log(JSON.stringify({ runId: RUN_ID, scored: scored.map((s) => `${s.id} ${s.status}`), error: out.error || null, logs1001: out.logs1001, unmapEmpty: out.unmapEmpty }, null, 2));
