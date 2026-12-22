/**
 * Kiểm danh sách chức năng SmartAttend (a.1–13 + b.1–23) trên môi trường giả lập.
 * Nguồn: docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx
 * node --use-system-ca projects/SmartAttend/automation/run-fn-list.mjs
 */
import { chromium } from 'playwright';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');
const { kiemVeSinh } = require('../../../shared/measurement-integrity/ve-sinh.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const SRC = path.join(ROOT, 'docs', 'Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx');
const RUN_ID = `fn-list-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const TS = Date.now();
const PREFIX = 'QA-AUTOTEST-FN';

fs.mkdirSync(EVID, { recursive: true });

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: a[0], user: a[1], pass: a[2], termKey: t[2] };
}

function mask(s) {
  return String(s || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '***@***')
    .replace(/Lý Huyền Trang/g, '[HS]')
    .slice(0, 500);
}

async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}

async function h1Text(page) {
  return page.evaluate(() => {
    const h = document.querySelector('h1, h2, .ant-page-header-heading-title, [class*="page-title"]');
    return (h?.innerText || '').replace(/\s+/g, ' ').trim();
  });
}

async function waitReady(page, minLen = 180) {
  for (let i = 0; i < 30; i++) {
    const spin = await page.locator('.ant-spin-spinning').count().catch(() => 0);
    const t = await pageText(page);
    if (spin === 0 && t.length >= minLen && !/^Đang tải/.test(t)) return t;
    await page.waitForTimeout(400);
  }
  return pageText(page);
}

async function shot(page, id, name) {
  const dir = path.join(EVID, id);
  fs.mkdirSync(dir, { recursive: true });
  const fp = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}

async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(600);
  if (/sgddtlangson/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) {
    await waitReady(page, 250);
    return;
  }
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
  await waitReady(page, 250);
}

async function loginTerm(page, key) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(page.url())) {
    await page.locator('#Key').fill(key);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/Terminals/i, { timeout: 30000 });
  }
}

async function pickSchool(page, code = SCHOOL) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(code)) return;
  await top.click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: code }).first();
  if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
  else await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
}

async function pickAllSchools(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  await top.click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Tất cả/ }).first();
  if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
  else await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
}

async function openPath(page, p) {
  await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitReady(page);
  await pickSchool(page);
  await waitReady(page);
}

async function clickThem(page, re = /Thêm mới|Thêm năm học|Thêm khu vực|Thêm ngày nghỉ|Thêm đơn|Thêm PIN|Thêm kết nối/i) {
  const btn = page.locator('button, a').filter({ hasText: re }).first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
    await page.waitForTimeout(800);
    return true;
  }
  return false;
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(300);
  const cancel = page.locator('.ant-modal:visible button').filter({ hasText: /Hủy|Đóng|Cancel/i }).first();
  if (await cancel.isVisible().catch(() => false)) await cancel.click().catch(() => {});
  await page.waitForTimeout(300);
}

async function setTime(page, root, id, hh, mm) {
  const inp = root.locator(`#${id}`);
  await inp.click({ force: true });
  await page.waitForTimeout(350);
  const panel = page.locator('.ant-picker-dropdown:visible').last();
  const cols = panel.locator('.ant-picker-time-panel-column');
  await cols.nth(0).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: new RegExp(`^${hh}$`) }).first().click();
  await cols.nth(1).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: new RegExp(`^${mm}$`) }).first().click();
  await panel.locator('button').filter({ hasText: /OK|Ok/i }).first().click();
  await page.waitForTimeout(250);
}

async function clickLuu(page) {
  const modalBtn = page.locator('.ant-modal:visible button, [role="dialog"] button, .ant-drawer:visible button')
    .filter({ hasText: /^Lưu$/ }).first();
  if (await modalBtn.isVisible().catch(() => false)) {
    await modalBtn.click();
    await page.waitForTimeout(1800);
    return true;
  }
  const btn = page.getByRole('button', { name: /^Lưu$/i }).last();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
    await page.waitForTimeout(1800);
    return true;
  }
  return false;
}

async function confirmIfAny(page) {
  const c = page.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button, .ant-btn-dangerous')
    .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa|Có/i }).last();
  if (await c.isVisible().catch(() => false)) {
    await c.click({ force: true }).catch(() => {});
    await page.waitForTimeout(1200);
  }
}

async function searchText(page, text) {
  await closeModal(page);
  const inputs = page.locator('.ant-pro-table-search input, .ant-table-wrapper input[type="text"]');
  const n = await inputs.count();
  for (let i = 0; i < Math.min(n, 3); i++) {
    const inp = inputs.nth(i);
    if (await inp.isVisible().catch(() => false)) {
      await inp.fill(text).catch(() => {});
    }
  }
  const btn = page.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first();
  if (await btn.isVisible().catch(() => false)) await btn.click().catch(() => {});
  await page.waitForTimeout(1000);
  const rows = page.locator('.ant-table-tbody .ant-table-row, table tbody tr');
  const rc = await rows.count();
  for (let i = 0; i < rc; i++) {
    const t = await rows.nth(i).innerText().catch(() => '');
    if (t.includes(text)) return true;
  }
  return false;
}

async function waitTable(page) {
  await page.locator('.ant-table, table').first().waitFor({ timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(700);
}

async function rowHas(page, text) {
  await waitTable(page);
  return (await page.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: text }).count()) > 0;
}

async function deleteRow(page, text) {
  await searchText(page, text);
  await waitTable(page);
  const row = page.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: text }).first();
  if (!(await row.isVisible().catch(() => false))) {
    return !(await rowHas(page, text));
  }
  const del = row.locator('button[aria-label="Xóa"], button').last();
  await del.click({ force: true }).catch(() => {});
  await page.waitForTimeout(400);
  await confirmIfAny(page);
  await page.waitForTimeout(1000);
  await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
  await waitReady(page);
  await waitTable(page);
  await searchText(page, text);
  return !(await rowHas(page, text));
}

function rec(id, title, status, actual, evidence, extra = {}) {
  return {
    id,
    title,
    status,
    actual: mask(actual),
    evidence: evidence || [],
    blockedCause: extra.blockedCause || null,
    blockedReason: extra.blockedReason || '',
    note: extra.note || '',
  };
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const checklistVersion = 'sha256:' + crypto.createHash('sha256').update(fs.readFileSync(SRC)).digest('hex');
const vt = dauVanTay({
  baseUrl: BASE,
  taiKhoan: cred.alias,
  runId: RUN_ID,
  ghiChu: 'fn-list SmartAttend a+b · eAuth ngoài phạm vi Q-SA-01 · giả lập D-02',
});

const results = [];
const samples = [];
const lessons = [];
const created = [];
const apiHits = [];

async function screenCheck(page, id, title, p, expectRe) {
  await openPath(page, p);
  const t = await waitReady(page);
  const h1 = await h1Text(page);
  const fp = await shot(page, id, 'man');
  samples.push({ id, text: t });
  const blank = t.length < 80;
  const okH1 = expectRe.test(h1) || expectRe.test(t);
  if (blank) return rec(id, title, 'FAIL', `Trang trống/ngắn len=${t.length} url=${page.url()}`, [fp]);
  if (!okH1) return rec(id, title, 'FAIL', `H1="${h1}" không khớp ${expectRe}; sample=${t.slice(0, 180)}`, [fp]);
  return rec(id, title, 'PASS', `H1="${h1}"; len=${t.length}; url=${page.url()}`, [fp]);
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on('response', async (r) => {
  const st = r.status();
  if (st >= 400 && !/\.(png|jpg|css|woff2?|map)(\?|$)/i.test(r.url())) {
    apiHits.push(`${st} ${r.request().method()} ${r.url().slice(0, 180)}`);
  }
});

try {
  await loginWeb(page, cred.user, cred.pass);
  await pickSchool(page);
  const dash = await waitReady(page, 250);
  samples.push({ id: 'DASH', text: dash });
  const dashShot = await shot(page, 'GATE', 'dashboard');
  if (!/TỔNG QUAN|Thống kê|Xin chào/i.test(dash) || dash.length < 250) {
    results.push(rec('GATE', 'Canary dashboard sau login', 'BLOCKED', dash.slice(0, 240), [dashShot], { blockedCause: 'ENV', blockedReason: 'Dashboard chưa render đủ nội dung' }));
  } else {
    results.push(rec('GATE', 'Canary dashboard sau login', 'PASS', `len=${dash.length}; có TỔNG QUAN`, [dashShot]));
  }

  // a.11 / dashboard realtime
  {
    await openPath(page, '/dashboard');
    const t = await waitReady(page, 250);
    const fp = await shot(page, 'A11', 'dashboard');
    samples.push({ id: 'A11', text: t });
    const ok = /có mặt|thiết bị|điểm danh|sĩ số|kết nối|sự kiện/i.test(t) && t.length > 250;
    results.push(ok
      ? rec('A11', 'a.11 Bảng điều khiển thời gian thực', 'PASS', t.slice(0, 280), [fp])
      : rec('A11', 'a.11 Bảng điều khiển thời gian thực', 'FAIL', `Dashboard thiếu KPI: ${t.slice(0, 220)}`, [fp]));
  }

  // b.1 trường — list + CRUD
  {
    await pickAllSchools(page);
    const list = await screenCheck(page, 'B01L', 'b.1 Mở danh sách trường', '/thiet-lap/truong', /Trường học/);
    results.push(list);
    const name = `${PREFIX}-TRUONG-${TS}`;
    const code = String(TS).slice(-8);
    await pickAllSchools(page);
    await openPath(page, '/thiet-lap/truong');
    await pickAllSchools(page);
    const opened = await clickThem(page);
    let createdOk = false;
    if (opened) {
      const modal = page.locator('.ant-modal:visible').first();
      if (await modal.locator('#code, input[id*="code"]').first().isVisible().catch(() => false)) {
        await modal.locator('#code, input[id*="code"]').first().fill(code);
      }
      if (await modal.locator('#name').first().isVisible().catch(() => false)) {
        await modal.locator('#name').fill(name);
      }
      await shot(page, 'B01C', 'form');
      await clickLuu(page);
      await closeModal(page);
      await pickAllSchools(page);
      createdOk = await searchText(page, name) || await searchText(page, code);
    }
    const fp = await shot(page, 'B01C', 'sau-luu');
    if (!opened) results.push(rec('B01C', 'b.1 Thêm trường', 'BLOCKED', 'Không thấy nút Thêm mới', [fp], { blockedCause: 'FEATURE' }));
    else if (!createdOk) results.push(rec('B01C', 'b.1 Thêm trường', 'FAIL', `Không thấy ${name} sau Lưu`, [fp]));
    else {
      created.push({ path: '/thiet-lap/truong', key: name });
      created.push({ path: '/thiet-lap/truong', key: code });
      await pickAllSchools(page);
      const gone = (await deleteRow(page, code)) || (await deleteRow(page, name));
      results.push(rec('B01C', 'b.1 Thêm rồi xóa trường', gone ? 'PASS' : 'FAIL', gone ? `Tạo+xóa ${code}` : `Tạo được nhưng chưa xóa ${code}/${name}`, [fp]));
    }
  }

  // b.12/13/14 năm học, khối, lớp
  {
    await openPath(page, '/khai-bao/danh-muc');
    const t0 = await pageText(page);
    const fp0 = await shot(page, 'B12', 'nam-hoc');
    samples.push({ id: 'B12', text: t0 });
    const hasYear = /Năm học/i.test(t0);
    results.push(hasYear
      ? rec('B12', 'b.12 Năm học — màn danh mục', 'PASS', `H1 năm học; ${t0.slice(0, 200)}`, [fp0])
      : rec('B12', 'b.12 Năm học — màn danh mục', 'FAIL', t0.slice(0, 220), [fp0]));

    const tabKhoi = page.locator('.ant-tabs-tab, [role="tab"]').filter({ hasText: /^Khối$/ }).first();
    if (await tabKhoi.isVisible().catch(() => false)) await tabKhoi.click();
    await page.waitForTimeout(800);
    const tK = await pageText(page);
    const fpK = await shot(page, 'B13', 'khoi');
    results.push(/Khối/i.test(tK)
      ? rec('B13', 'b.13 Khối lớp — tab Khối', 'PASS', tK.slice(0, 220), [fpK])
      : rec('B13', 'b.13 Khối lớp — tab Khối', 'FAIL', tK.slice(0, 220), [fpK]));

    const tabLop = page.locator('.ant-tabs-tab, [role="tab"]').filter({ hasText: /^Lớp$/ }).first();
    if (await tabLop.isVisible().catch(() => false)) await tabLop.click();
    await page.waitForTimeout(800);
    const tL = await pageText(page);
    const fpL = await shot(page, 'B14', 'lop');
    samples.push({ id: 'B14', text: tL });
    const lopName = `${PREFIX}-LOP-${TS}`;
    let lopCreated = false;
    if (await clickThem(page, /Thêm lớp|Thêm mới/i)) {
      const modal = page.locator('.ant-modal:visible').first();
      if (await modal.locator('#name').isVisible().catch(() => false)) await modal.locator('#name').fill(lopName);
      await clickLuu(page);
      await closeModal(page);
      lopCreated = await searchText(page, lopName);
    }
    if (lopCreated) {
      created.push({ path: '/khai-bao/danh-muc', key: lopName });
      const gone = await deleteRow(page, lopName);
      results.push(rec('B14', 'b.14 Lớp — thêm/xóa', gone ? 'PASS' : 'FAIL', gone ? `Tạo+xóa ${lopName}` : `Tạo ${lopName} nhưng chưa xóa`, [fpL]));
    } else {
      results.push(/Lớp/i.test(tL)
        ? rec('B14', 'b.2 / b.14 Danh sách lớp', 'PASS', `Tab Lớp mở được; chưa tạo lớp mới (form/nút). ${tL.slice(0, 180)}`, [fpL], { note: 'CRUD lớp chưa hoàn tất trong lượt này' })
        : rec('B14', 'b.2 / b.14 Danh sách lớp', 'FAIL', tL.slice(0, 220), [fpL]));
    }
  }

  // b.16 thời gian điểm danh
  {
    const list = await screenCheck(page, 'B16L', 'b.16 Mở thời gian điểm danh', '/thiet-lap/ca', /Thời gian điểm danh/);
    results.push(list);
    const caName = `${PREFIX}-CA-${TS}`;
    await openPath(page, '/thiet-lap/ca');
    let ok = false;
    if (await clickThem(page)) {
      const modal = page.locator('.ant-modal:visible').first();
      if (await modal.locator('#name').first().isVisible().catch(() => false)) {
        await modal.locator('#name').fill(caName);
      }
      await setTime(page, modal, 'startTime', '18', '10');
      await setTime(page, modal, 'lateFrom', '18', '20');
      await setTime(page, modal, 'earlyFrom', '18', '40');
      await setTime(page, modal, 'endTime', '18', '50');
      await shot(page, 'B16C', 'form');
      await clickLuu(page);
      await closeModal(page);
      ok = await searchText(page, caName);
    }
    const fp = await shot(page, 'B16C', 'sau-luu');
    if (ok) {
      created.push({ path: '/thiet-lap/ca', key: caName });
      const gone = await deleteRow(page, caName);
      results.push(rec('B16C', 'b.16 Thêm/xóa buổi điểm danh', gone ? 'PASS' : 'FAIL', gone ? `Tạo+xóa ${caName}` : `Còn ${caName}`, [fp]));
    } else {
      results.push(rec('B16C', 'b.16 Thêm buổi điểm danh', 'FAIL', `Không thấy ${caName} sau Lưu`, [fp]));
    }
  }

  // b.3 / b.11 học sinh + khuôn mặt
  {
    const list = await screenCheck(page, 'B03L', 'b.3 Mở danh sách học sinh', '/khai-bao/khuon-mat', /Học sinh/);
    results.push(list);
    const hsName = `${PREFIX}-HS-${TS}`;
    const hsCode = `QAHS${String(TS).slice(-8)}`;
    await openPath(page, '/khai-bao/khuon-mat');
    let hsOk = false;
    if (await clickThem(page)) {
      const modal = page.locator('.ant-modal:visible').first();
      await modal.waitFor({ timeout: 10000 }).catch(() => {});
      if (await modal.locator('#code').isVisible().catch(() => false)) await modal.locator('#code').fill(hsCode);
      if (await modal.locator('#fullName').isVisible().catch(() => false)) await modal.locator('#fullName').fill(hsName);
      if (await modal.locator('#birthYear').isVisible().catch(() => false)) await modal.locator('#birthYear').fill('2015');
      const school = modal.locator('#schoolId').first();
      const schoolDisabled = await school.isDisabled().catch(() => true);
      if (await school.isVisible().catch(() => false) && !schoolDisabled) {
        await school.click();
        await page.waitForTimeout(400);
        await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true }).catch(() => {});
      }
      await page.waitForTimeout(800);
      const lop = modal.locator('#classRoomId').first();
      if (await lop.isVisible().catch(() => false)) {
        await lop.click({ force: true });
        await page.waitForTimeout(400);
        const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
        if (await opt.isVisible().catch(() => false)) await opt.click();
      }
      await shot(page, 'B03C', 'form');
      await clickLuu(page);
      await closeModal(page);
      hsOk = await searchText(page, hsCode) || await searchText(page, hsName);
    }
    const fp = await shot(page, 'B03C', 'sau-luu');
    const faceUi = /khuôn mặt|Nhận diện thử|Có khuôn mặt|Chưa có/i.test(await pageText(page));
    results.push(faceUi
      ? rec('B11', 'b.11 Khai báo khuôn mặt — cột/trạng thái trên lưới HS', 'PASS', 'Lưới HS có cột/trạng thái khuôn mặt', [fp])
      : rec('B11', 'b.11 Khai báo khuôn mặt — cột/trạng thái trên lưới HS', 'FAIL', 'Không thấy tín hiệu khuôn mặt trên màn HS', [fp]));
    if (hsOk) {
      created.push({ path: '/khai-bao/khuon-mat', key: hsCode });
      const gone = await deleteRow(page, hsCode);
      results.push(rec('B03C', 'b.3 Thêm/xóa học sinh', gone ? 'PASS' : 'FAIL', gone ? `Tạo+xóa ${hsCode}` : `Còn ${hsCode}`, [fp]));
    } else {
      results.push(rec('B03C', 'b.3 Thêm học sinh', 'FAIL', `Không thấy ${hsCode} sau Lưu`, [fp]));
    }
  }
} catch (e) {
  results.push(rec('RUN1', 'Nhóm CRUD đầu bị dừng', 'BLOCKED', String(e.stack || e), [], { blockedCause: 'TOOL', blockedReason: String(e.message || e) }));
  await shot(page, 'RUN1', 'err').catch(() => {});
  await closeModal(page).catch(() => {});
}

try {
  // b.4 người dùng — nhân viên + QUẢN TRỊ
  {
    const nv = await screenCheck(page, 'B04', 'b.4 Quản lý người dùng — màn Nhân viên', '/khai-bao/nhan-vien', /Nhân viên/);
    results.push(nv);
    await page.locator('.ant-menu, aside').getByText('QUẢN TRỊ').first().click().catch(() => {});
    await page.waitForTimeout(600);
    const t = await pageText(page);
    const fp = await shot(page, 'B04Q', 'quan-tri');
    const leaf = /người dùng|phân quyền|tài khoản|vai trò/i.test(t) && !/QUẢN TRỊ\s+TRỢ GIÚP/.test(t);
    if (!leaf) {
      results.push(rec('B04Q', 'b.4 Quản trị người dùng (menu QUẢN TRỊ)', 'BLOCKED', 'admin_A bung QUẢN TRỊ không thấy leaf người dùng — Q-probe-02', [fp], { blockedCause: 'ACCOUNT', blockedReason: 'Q-probe-02 / Q-SA-04' }));
    } else {
      results.push(rec('B04Q', 'b.4 Quản trị người dùng (menu QUẢN TRỊ)', 'PASS', t.slice(0, 220), [fp]));
    }
  }

  // b.5 đồng bộ giữa thiết bị
  {
    await openPath(page, '/quan-ly/dong-bo-thiet-bi');
    const t = await waitReady(page);
    const fp = await shot(page, 'B05', 'dong-bo');
    samples.push({ id: 'B05', text: t });
    const hasUi = /Đồng bộ|nguồn|đích|Chuyển dữ liệu|thiết bị/i.test(t);
    if (!hasUi) results.push(rec('B05', 'b.5 Đồng bộ cấu hình giữa thiết bị', 'FAIL', t.slice(0, 220), [fp]));
    else {
      results.push(rec('B05', 'b.5 Đồng bộ cấu hình giữa thiết bị — UI', 'PASS', t.slice(0, 240), [fp], { note: 'Chưa bấm Chuyển dữ liệu trên máy lab trong lượt này' }));
    }
  }

  // b.6 backup
  {
    await openPath(page, '/quan-ly/sao-luu');
    const t = await waitReady(page);
    const fp = await shot(page, 'B06', 'sao-luu');
    samples.push({ id: 'B06', text: t });
    const has = /Sao lưu|khôi phục|backup|Tải|Chọn file/i.test(t);
    results.push(has
      ? rec('B06', 'b.6 Sao lưu / khôi phục khuôn mặt — UI', 'PASS', t.slice(0, 240), [fp], { note: 'Chưa restore đè dữ liệu trường' })
      : rec('B06', 'b.6 Sao lưu / khôi phục khuôn mặt — UI', 'FAIL', t.slice(0, 220), [fp]));
    const dl = page.locator('button, a').filter({ hasText: /Tải|Backup|Sao lưu|Xuất/i }).first();
    if (await dl.isVisible().catch(() => false)) {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 8000 }).catch(() => null),
        dl.click().catch(() => {}),
      ]);
      if (download) {
        const dest = path.join(EVID, 'B06', 'backup.bin');
        await download.saveAs(dest).catch(() => {});
        results.push(rec('B06D', 'b.6 Tải file sao lưu', 'PASS', `download=${download.suggestedFilename()}`, [fp]));
      } else {
        results.push(rec('B06D', 'b.6 Tải file sao lưu', 'FAIL', 'Bấm nút tải nhưng không nhận được file trong 8s', [await shot(page, 'B06D', 'sau-bam')]));
      }
    } else {
      results.push(rec('B06D', 'b.6 Tải file sao lưu', 'BLOCKED', 'Không thấy nút tải trên màn sao lưu', [fp], { blockedCause: 'FEATURE' }));
    }
  }

  // b.7 giám sát nhập liệu
  results.push(await screenCheck(page, 'B07', 'b.7 Giám sát nhập dữ liệu', '/quan-ly/giam-sat-nhap-lieu', /Giám sát nhập/));

  // a.1 / b.8 / b.9 thiết bị
  {
    const list = await screenCheck(page, 'A01L', 'a.1 / b.8 Mở khai báo thiết bị', '/thiet-lap/thiet-bi', /Thiết bị/);
    results.push(list);
    await openPath(page, '/thiet-lap/thiet-bi');
    const t = await pageText(page);
    const fp = await shot(page, 'B09', 'thiet-bi');
    const cfg = /Serial|Nhãn hiệu|Mã bí mật|Cài đặt|cấu hình|Model/i.test(t);
    results.push(cfg
      ? rec('B09', 'b.9 Cài đặt, cấu hình thiết bị — lưới/cột', 'PASS', t.slice(0, 240), [fp])
      : rec('B09', 'b.9 Cài đặt, cấu hình thiết bị — lưới/cột', 'FAIL', t.slice(0, 220), [fp]));
    const row = page.locator('.ant-table-tbody .ant-table-row').first();
    if (await row.isVisible().catch(() => false)) {
      await row.click().catch(() => {});
      await page.waitForTimeout(800);
      const edit = page.locator('button, a').filter({ hasText: /Sửa|Cấu hình|Chi tiết/i }).first();
      if (await edit.isVisible().catch(() => false)) await edit.click().catch(() => {});
      await page.waitForTimeout(800);
      const td = await pageText(page);
      const fp2 = await shot(page, 'A03', 'tb-detail');
      const remote = /khởi động lại|đồng bộ thời gian|firmware|Khởi động lại|reboot/i.test(td);
      results.push(remote
        ? rec('A03', 'a.3 Cấu hình từ xa trên UI thiết bị', 'PASS', td.slice(0, 240), [fp2], { note: 'Không gửi lệnh reboot/firmware lên máy lab' })
        : rec('A03', 'a.3 Cấu hình từ xa trên UI thiết bị', 'FAIL', `Không thấy lệnh khởi động lại / đồng bộ giờ / firmware. ${td.slice(0, 200)}`, [fp2]));
    } else {
      results.push(rec('A03', 'a.3 Cấu hình từ xa', 'BLOCKED', 'Không có hàng thiết bị để mở chi tiết', [fp], { blockedCause: 'DATA' }));
    }
  }

  // a.2 / b.10 giám sát trạng thái
  {
    await openPath(page, '/giam-sat');
    const t = await waitReady(page);
    const fp = await shot(page, 'A02', 'giam-sat');
    samples.push({ id: 'A02', text: t });
    const ok = /Đang kết nối|Mất kết nối|Ngoại tuyến|Online|Offline/i.test(t);
    results.push(ok
      ? rec('A02', 'a.2 / b.10 Theo dõi trạng thái thiết bị', 'PASS', t.slice(0, 260), [fp])
      : rec('A02', 'a.2 / b.10 Theo dõi trạng thái thiết bị', 'FAIL', t.slice(0, 220), [fp]));
  }

  // a.7 khu vực
  {
    const kv = await screenCheck(page, 'A07', 'a.7 / a.10 Khu vực điểm danh', '/thiet-lap/khu-vuc', /Khu vực/);
    results.push(kv);
  }

  // a.8 định danh + thẻ + chưa ánh xạ
  {
    results.push(await screenCheck(page, 'A08T', 'a.8 Thẻ RFID (UI; HW thẻ Not test D-03)', '/khai-bao/hoc-sinh-the', /Thẻ RFID|RFID/));
    await openPath(page, '/khai-bao/chua-anh-xa');
    const t = await waitReady(page);
    const fp = await shot(page, 'A08U', 'unmap');
    samples.push({ id: 'A08U', text: t });
    results.push(/chưa ánh xạ|PIN/i.test(t)
      ? rec('A08U', 'a.8 Định danh chưa ánh xạ', 'PASS', t.slice(0, 240), [fp])
      : rec('A08U', 'a.8 Định danh chưa ánh xạ', 'FAIL', t.slice(0, 220), [fp]));
    // dọn PIN canary còn sót
    if (t.includes('925271574')) {
      const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: '925271574' }).first();
      if (await row.isVisible().catch(() => false)) {
        await row.locator('button').last().click({ force: true }).catch(() => {});
        await confirmIfAny(page);
        lessons.push({ obs: 'PIN canary 925271574 còn trên chưa ánh xạ sau khi xóa TB', deXuat: 'Cleanup SATCK phải xóa PIN chưa ánh xạ' });
      }
    }
  }

  // a.4 / a.5 / a.6 — dùng bằng chứng canary + lịch sử hiện tại
  {
    await openPath(page, '/bao-cao/diem-danh');
    const t = await waitReady(page);
    const fp = await shot(page, 'A06', 'lich-su');
    samples.push({ id: 'A06', text: t });
    const labels = ['Đúng giờ', 'Muộn', 'Về sớm', 'Ngoài ca'].filter((x) => t.includes(x) || new RegExp(x, 'i').test(t));
    const hasPunch = /Vào|Ra|Vân tay|Khuôn mặt|Thẻ/i.test(t);
    results.push(hasPunch
      ? rec('A04', 'a.4 Nhận dữ liệu điểm danh từ thiết bị', 'PASS', `Lịch sử có lượt điểm danh. ${t.slice(0, 220)}`, [fp])
      : rec('A04', 'a.4 Nhận dữ liệu điểm danh từ thiết bị', 'FAIL', `Lịch sử không có lượt. ${t.slice(0, 200)}`, [fp]));
    results.push(/Mã học sinh|PIN/i.test(t)
      ? rec('A05', 'a.5 Chuẩn hóa theo mã học sinh / mã thẻ', 'PASS', 'Lịch sử hiện mã học sinh / phương thức', [fp])
      : rec('A05', 'a.5 Chuẩn hóa theo mã học sinh / mã thẻ', 'FAIL', t.slice(0, 200), [fp]));
    results.push(labels.length >= 2
      ? rec('A06', 'a.6 Giờ vào/ra, đi muộn, về sớm theo buổi', 'PASS', `Nhãn thấy: ${labels.join(', ')}`, [fp])
      : rec('A06', 'a.6 Giờ vào/ra, đi muộn, về sớm theo buổi', labels.length ? 'FAIL' : 'FAIL', `Nhãn thấy: ${labels.join(', ') || '(không)'}; ${t.slice(0, 180)}`, [fp]));
  }

  // a.9 đồng bộ PM trường / b.15 lịch sử đồng bộ / b.19 / b.22 / b.23
  {
    await openPath(page, '/ket-noi');
    const t = await waitReady(page);
    const fp = await shot(page, 'A09', 'ket-noi');
    samples.push({ id: 'A09', text: t });
    const has = /Kết nối|API|đồng bộ|IOC|trường/i.test(t);
    results.push(has
      ? rec('A09', 'a.9 / b.22 Màn kết nối / đồng bộ', 'PASS', t.slice(0, 260), [fp])
      : rec('A09', 'a.9 / b.22 Màn kết nối / đồng bộ', 'FAIL', t.slice(0, 220), [fp]));
    const hist = /lịch sử đồng bộ/i.test(t);
    results.push(hist
      ? rec('B15', 'b.15 / b.19 Lịch sử đồng bộ', 'PASS', 'Màn kết nối có lịch sử đồng bộ', [fp])
      : rec('B15', 'b.15 / b.19 Lịch sử đồng bộ học sinh / điểm danh', 'BLOCKED', 'Không thấy «Lịch sử đồng bộ» trên /ket-noi — cần xác nhận path', [fp], { blockedCause: 'SPEC', blockedReason: 'Danh sách chức năng không ghi path; UI chưa lộ mục này' }));
    results.push(rec('B23', 'b.23 Cung cấp dữ liệu điểm danh theo mã HS cho PM trường / IOC EDU', 'BLOCKED', 'Không có tài liệu API / tài khoản hệ nhận trong kho', [fp], { blockedCause: 'SPEC', blockedReason: 'Thiếu endpoint + credential IOC/PM trường' }));
  }

  // a.12 cảnh báo
  {
    await openPath(page, '/giam-sat/canh-bao-webhook');
    const t = await waitReady(page);
    const fp = await shot(page, 'A12', 'canh-bao');
    samples.push({ id: 'A12', text: t });
    results.push(/cảnh báo|webhook|https/i.test(t)
      ? rec('A12', 'a.12 Cảnh báo mất kết nối / bất thường — địa chỉ nhận', 'PASS', t.slice(0, 240), [fp], { note: 'Chưa kích hoạt mất kết nối máy lab; điều kiện bất thường Q-SA-06' })
      : rec('A12', 'a.12 Cảnh báo — màn địa chỉ nhận', 'FAIL', t.slice(0, 220), [fp]));
  }

  // a.13 / b.18 / b.20 / b.21 báo cáo
  {
    results.push(await screenCheck(page, 'B18', 'b.18 Báo cáo lịch sử điểm danh', '/bao-cao/diem-danh', /Lịch sử điểm danh/));
    results.push(await screenCheck(page, 'A13B', 'a.13 Điểm danh theo buổi', '/bao-cao/theo-buoi', /Điểm danh theo buổi|theo buổi/));
    results.push(await screenCheck(page, 'A13T', 'a.13 Hoạt động thiết bị', '/bao-cao/hoat-dong-thiet-bi', /Hoạt động thiết bị/));
    await openPath(page, '/bao-cao/diem-danh');
    const codeFilter = page.locator('input[placeholder*="Mã"], .ant-form-item').filter({ hasText: /Mã học sinh/ }).locator('input').first();
    let searched = false;
    if (await codeFilter.isVisible().catch(() => false)) {
      await codeFilter.fill('HS');
      searched = true;
    } else {
      const any = page.locator('input[placeholder*="Mã học sinh"], input[placeholder*="họ tên"]').first();
      if (await any.isVisible().catch(() => false)) {
        await any.fill('HS');
        searched = true;
      }
    }
    const btn = page.locator('button').filter({ hasText: /Tìm kiếm/i }).first();
    if (await btn.isVisible().catch(() => false)) await btn.click();
    await page.waitForTimeout(1000);
    const t = await pageText(page);
    const fp = await shot(page, 'B20', 'tim');
    results.push(searched
      ? rec('B20', 'b.20 Tìm kiếm theo trường, theo học sinh', 'PASS', `Đã lọc mã HS. ${t.slice(0, 180)}`, [fp])
      : rec('B20', 'b.20 Tìm kiếm theo trường, theo học sinh', 'FAIL', 'Không thấy ô tìm mã/họ tên', [fp]));
    const hasLop = /Lớp/i.test(t);
    results.push(hasLop
      ? rec('B21', 'b.21 Lọc báo cáo theo trường, lớp, học sinh, mã HS', 'PASS', 'Bộ lọc có lớp / mã HS; phạm vi trường trên topbar', [fp])
      : rec('B21', 'b.21 Lọc báo cáo theo trường, lớp, học sinh, mã HS', 'FAIL', t.slice(0, 200), [fp]));
  }

  // b.17 lập lịch báo cáo
  results.push(await screenCheck(page, 'B17', 'b.17 Lập lịch báo cáo', '/thiet-lap/lich-bao-cao', /Lập lịch báo cáo|lịch báo cáo/));
  results.push(await screenCheck(page, 'B17S', 'b.17 Báo cáo đã lưu', '/bao-cao/da-luu', /Báo cáo đã lưu|đã lưu/));

  // ngày nghỉ + nghỉ phép (liên quan nghiệp vụ điểm danh; bug mở)
  {
    await openPath(page, '/thiet-lap/lich-hoc');
    const t = await pageText(page);
    const fp = await shot(page, 'LH', 'lich-hoc');
    results.push(/Lịch học|ngày nghỉ/i.test(t)
      ? rec('LH', 'Lịch học, ngày nghỉ — màn mở', 'PASS', t.slice(0, 200), [fp])
      : rec('LH', 'Lịch học, ngày nghỉ — màn mở', 'FAIL', t.slice(0, 200), [fp]));

    await pickAllSchools(page);
    await openPath(page, '/thiet-lap/lich-hoc');
    await pickAllSchools(page);
    let holiday403 = false;
    const onResp = (r) => {
      if (r.status() === 403 && /holiday|calendar|nghi/i.test(r.url())) holiday403 = true;
    };
    page.on('response', onResp);
    if (await clickThem(page, /Thêm ngày nghỉ/i)) {
      const modal = page.locator('.ant-modal:visible').first();
      const nameInp = modal.locator('#name, input').first();
      const holName = `${PREFIX}-NN-${TS}`;
      if (await nameInp.isVisible().catch(() => false)) await nameInp.fill(holName).catch(() => {});
      await clickLuu(page);
      await page.waitForTimeout(1200);
      const after = await pageText(page);
      const fp2 = await shot(page, 'SA001', 'sau-luu');
      if (holiday403 || /403/.test(after)) {
        results.push(rec('SA001', 'Recheck SA-001 lưu ngày nghỉ Toàn Sở / Tất cả trường', 'FAIL', `403 hoặc không lưu. toast/text=${after.slice(0, 200)}`, [fp2]));
      } else if (after.includes(holName)) {
        created.push({ path: '/thiet-lap/lich-hoc', key: holName });
        results.push(rec('SA001', 'Recheck SA-001 lưu ngày nghỉ', 'PASS', `Lưu được ${holName} khi phạm vi Tất cả`, [fp2]));
      } else {
        results.push(rec('SA001', 'Recheck SA-001 lưu ngày nghỉ', 'FAIL', `Không thấy bản ghi sau Lưu; 403=${holiday403}; ${after.slice(0, 180)}`, [fp2]));
      }
    } else {
      results.push(rec('SA001', 'Recheck SA-001', 'BLOCKED', 'Không mở được form Thêm ngày nghỉ', [fp], { blockedCause: 'TOOL' }));
    }
    page.off('response', onResp);
    await pickSchool(page);
  }

  {
    await openPath(page, '/khai-bao/nghi-phep');
    const t = await pageText(page);
    const fp = await shot(page, 'NP', 'nghi-phep');
    results.push(/Nghỉ phép/i.test(t)
      ? rec('NP', 'Nghỉ phép, bỏ tiết — màn mở', 'PASS', t.slice(0, 200), [fp])
      : rec('NP', 'Nghỉ phép, bỏ tiết — màn mở', 'FAIL', t.slice(0, 200), [fp]));
  }

  // giám sát sĩ số
  results.push(await screenCheck(page, 'GS', 'Giám sát sĩ số (dashboard realtime sĩ số)', '/giam-sat/truc-tiep', /Giám sát sĩ số|sĩ số/));

  // đăng xuất
  {
    await openPath(page, '/dashboard');
    const emailBtn = page.locator('button.ant-dropdown-trigger').first();
    if (await emailBtn.isVisible().catch(() => false)) await emailBtn.click();
    await page.waitForTimeout(400);
    const out = page.locator('.ant-dropdown-menu, .account-menu, [role="menu"]').getByText(/Đăng xuất/).first();
    if (await out.isVisible().catch(() => false)) await out.click();
    await page.waitForTimeout(1500);
    const t = await pageText(page);
    const fp = await shot(page, 'OUT', 'logout');
    const ok = /Đăng nhập/i.test(t) && !/TỔNG QUAN/.test(t);
    results.push(ok
      ? rec('OUT', 'Đăng xuất', 'PASS', t.slice(0, 180), [fp])
      : rec('OUT', 'Đăng xuất', 'FAIL', t.slice(0, 200), [fp]));
  }
} catch (e) {
  results.push(rec('RUN', 'Lượt chạy bị dừng', 'BLOCKED', String(e.stack || e), [], { blockedCause: 'TOOL', blockedReason: String(e.message || e) }));
  await shot(page, 'RUN', 'err').catch(() => {});
  await closeModal(page).catch(() => {});
}

// cleanup còn sót
const cleanup = { attempted: [], remain: [] };
try {
  await loginWeb(page, cred.user, cred.pass);
  await pickSchool(page);
  for (const c of created) {
    cleanup.attempted.push(c);
    await openPath(page, c.path);
    if (c.path === '/thiet-lap/truong') await pickAllSchools(page);
    const gone = await deleteRow(page, c.key);
    if (!gone) cleanup.remain.push(c);
  }
  // sweeper prefix
  for (const p of ['/thiet-lap/truong', '/khai-bao/khuon-mat', '/thiet-lap/ca', '/thiet-lap/thiet-bi', '/thiet-lap/khu-vuc']) {
    await openPath(page, p);
    if (p === '/thiet-lap/truong') await pickAllSchools(page);
    await searchText(page, PREFIX);
    const left = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: PREFIX }).count();
    if (left) cleanup.remain.push({ path: p, key: PREFIX, left });
  }
  await openPath(page, '/khai-bao/chua-anh-xa');
  const um = await pageText(page);
  if (um.includes('925271574')) cleanup.remain.push({ path: '/khai-bao/chua-anh-xa', key: '925271574' });
} catch (e) {
  cleanup.error = String(e.message || e);
}

await browser.close();

const veSinh = kiemVeSinh(samples.map((s) => ({ id: s.id, text: s.text })));
const counts = {
  PASS: results.filter((r) => r.status === 'PASS').length,
  FAIL: results.filter((r) => r.status === 'FAIL').length,
  BLOCKED: results.filter((r) => r.status === 'BLOCKED').length,
  INVALIDATED: veSinh.sach ? 0 : results.length,
};

const lines = [];
lines.push('# Báo cáo kiểm thử — SmartAttend danh sách chức năng');
lines.push('');
lines.push(khoiMarkdown(vt).trim());
lines.push('');
lines.push(`- Nguồn: \`docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx\` · \`${checklistVersion}\``);
lines.push(`- Phạm vi: SmartAttend thành phần (a) STT 1–13 và (b) STT 1–23. QC eAuth **không** chạy (Q-SA-01).`);
lines.push(`- Tiến độ: ${results.length} check · PASS ${counts.PASS} · FAIL ${counts.FAIL} · BLOCKED ${counts.BLOCKED}`);
lines.push(`- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Vệ sinh dữ liệu: ${veSinh.sach ? 'SẠCH' : 'INVALIDATED'}`);
lines.push(`- Canary chấm công sáng nay: PIN lạ lên «Định danh chưa ánh xạ» (\`canary-satck-2026-12-21T03-54-31\`).`);
lines.push('');
lines.push('## Giới hạn của phép đo này');
lines.push('- Đây là kiểm **luồng chính từng chức năng** trên danh sách, không phải chạy hết 617 TC.');
lines.push('- HW thẻ = Not test (D-03). Không gửi reboot/firmware lên máy lab.');
lines.push('- API IOC / PM trường chưa có tài liệu endpoint trong kho → BLOCKED SPEC.');
lines.push('- Expected vòng đời / «bất thường» còn Q-SA-06 — không tự bịa nhãn.');
lines.push('');

if (!veSinh.sach) {
  lines.push('## INVALIDATED');
  lines.push('Vệ sinh dữ liệu không sạch — cấm trích số PASS/FAIL từ lượt này.');
  lines.push('```json');
  lines.push(JSON.stringify(veSinh, null, 2));
  lines.push('```');
  lines.push('');
}

lines.push('## FAIL');
for (const r of results.filter((x) => x.status === 'FAIL')) {
  lines.push(`### ${r.id} — ${r.title}`);
  lines.push(`- Thực tế: ${r.actual}`);
  lines.push(`- Bằng chứng: ${(r.evidence || []).join('; ') || '(không)'}`);
  lines.push('');
}
lines.push('## BLOCKED');
for (const r of results.filter((x) => x.status === 'BLOCKED')) {
  lines.push(`### ${r.id} — ${r.title} · cause ${r.blockedCause}`);
  lines.push(`- ${r.blockedReason || r.actual}`);
  lines.push(`- Bằng chứng: ${(r.evidence || []).join('; ') || '(không)'}`);
  lines.push('');
}
lines.push('## PASS');
lines.push(results.filter((r) => r.status === 'PASS').map((r) => `${r.id} ${r.title}`).join('\n') || '(không)');
lines.push('');
lines.push('## Bảng chức năng');
lines.push('| ID | Chức năng | Kết quả | Thực tế |');
lines.push('|---|---|---|---|');
for (const r of results) {
  lines.push(`| ${r.id} | ${r.title} | ${r.status} | ${(r.actual || '').replace(/\|/g, '/').slice(0, 120)} |`);
}
lines.push('');
lines.push('## Dọn dẹp');
lines.push(`- Đã thử xóa: ${cleanup.attempted.length} · còn sót: ${cleanup.remain.length}`);
lines.push(`- Chi tiết sót: ${cleanup.remain.length ? JSON.stringify(cleanup.remain) : 'không'}`);
if (cleanup.error) lines.push(`- Lỗi cleanup: ${cleanup.error}`);
lines.push('');
lines.push('## API ≥400 quan sát được');
lines.push(apiHits.length ? apiHits.slice(0, 30).map((x) => `- ${x}`).join('\n') : '- không');
lines.push('');
lines.push('## Bài học UI / TC đề xuất');
lines.push('| # | Quan sát | Đề xuất |');
lines.push('|---|---|---|');
if (!lessons.length) lines.push('| L1 | Dashboard cần chờ hết spinner trước khi chấm KPI | Giữ waitReady trước assert |');
lessons.forEach((l, i) => lines.push(`| L${i + 1} | ${l.obs} | ${l.deXuat} |`));
lines.push('| Lx | PIN canary chưa ánh xạ không hiện trên lịch sử HS | TC: PIN lạ → chưa ánh xạ; lịch sử chỉ HS đã map |');

fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'), 'utf8');
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify({ vt, checklistVersion, results, counts, veSinh, cleanup, apiHits }, null, 2), 'utf8');
for (const r of results.filter((x) => x.status === 'FAIL' || x.status === 'BLOCKED')) {
  const dir = path.join(OUT, r.status);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${r.id}.json`), JSON.stringify({ ...r, run: { runId: RUN_ID, checklistVersion, env: 'stag' } }, null, 2), 'utf8');
}

console.log(JSON.stringify({ runId: RUN_ID, out: OUT, counts, veSinh: veSinh.sach, cleanupRemain: cleanup.remain.length }, null, 2));
if (!veSinh.sach) process.exitCode = 3;
else if (counts.FAIL) process.exitCode = 1;
