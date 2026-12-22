/**
 * Tạo dữ liệu rồi chạy 3 case còn trống vì thiếu fixture:
 * SATCK_13 · SATCK_52 · S05
 * node projects/SmartAttend/automation/run-blank-create.mjs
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
const SCHOOL = '00000000';
const OTHER = '24326016';
const PREFIX = 'QA-AUTOTEST-CK';
const RUN_ID = `blank-create-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

const ctx = { machines: [], pins: [], serials: [] };

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  if (!admin || !term) throw new Error('Thiếu admin_A hoặc terminal_sim_A trong account.md');
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); }
function numericPin() {
  const pin = `7${String(Date.now()).slice(-8)}${String(Math.floor(Math.random() * 90) + 10)}`;
  ctx.pins.push(pin);
  return pin;
}
async function shot(page, folder, name) {
  const dir = path.join(EVID, folder);
  ensureDir(dir);
  const fp = path.join(dir, `${folder}__${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function toastText(page) {
  return (await page.locator('.ant-message, .ant-notification, .toast, .alert').allTextContents().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ');
}
async function formErrors(page) {
  return (await page.locator('.ant-form-item-explain-error:visible, .invalid-feedback:visible, .text-danger:visible, .ant-alert-message:visible').allTextContents().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(500);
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
async function loginTerm(page, key) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(page.url())) {
    await page.locator('#Key').fill(key);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await page.waitForTimeout(800);
}
async function pickSchool(page, code = SCHOOL) {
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
async function pickSelect(page, root, labelRe, optText) {
  const item = root.locator('.ant-form-item').filter({ hasText: labelRe }).first();
  await item.locator('.ant-select').first().click();
  await page.waitForTimeout(350);
  const dd = page.locator('.ant-select-dropdown:visible');
  if (optText) await dd.locator('.ant-select-item-option').filter({ hasText: optText }).first().click({ force: true });
  else await dd.locator('.ant-select-item-option:not(.ant-select-item-option-disabled)').first().click({ force: true });
  await page.waitForTimeout(250);
}
async function clickLuuModal(page) {
  await page.locator('.ant-modal:visible button').filter({ hasText: /^Lưu$/ }).first().click();
  await page.waitForTimeout(1800);
}
async function waitForList(page, ms = 18000) {
  await page.waitForTimeout(700);
  const start = Date.now();
  while (Date.now() - start < ms) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) return;
    await page.waitForTimeout(300);
  }
}
async function searchGrid(page, q) {
  const f = page.locator('input[placeholder*="Serial"], input[placeholder*="Tìm"], input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1100);
  }
}

async function createMachine(term, name, serial) {
  ctx.machines.push(name);
  ctx.serials.push(serial);
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(700);
  await term.locator('#btnCreate').click();
  await term.waitForTimeout(500);
  await term.locator('#Input_Name').fill(name);
  await term.locator('#Input_Serial').fill(serial);
  await term.locator('a, button, .nav-link').filter({ hasText: /^Cloud Server$/ }).first().click();
  await term.waitForTimeout(300);
  await term.locator('#Input_CloudAddress').fill('attendance-zk.ddns.net');
  await term.locator('#Input_CloudPort').fill('443');
  const https = term.locator('#Input_CloudHttps');
  if (!(await https.isChecked().catch(() => false))) await https.check().catch(() => {});
  await term.getByRole('button', { name: /Lưu/ }).last().click();
  await term.waitForTimeout(2200);
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(1200);
  return (await pageText(term)).includes(serial);
}
async function waitOnline(term, serial) {
  for (let i = 0; i < 18; i++) {
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    await term.waitForTimeout(1500);
    const row = term.locator('tr').filter({ hasText: serial }).first();
    const rowTxt = await row.innerText().catch(() => '');
    if (/Online/i.test(rowTxt)) return true;
    await term.waitForTimeout(3000);
  }
  return false;
}
async function openMachine(term, name, serial) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const link = term.locator('a').filter({ hasText: name }).first();
  if (await link.isVisible().catch(() => false)) await link.click();
  else await term.locator('tr').filter({ hasText: serial }).locator('a').first().click();
  await term.waitForTimeout(1000);
}
async function punch(term, { name, serial, pin, date, time, state }) {
  await openMachine(term, name, serial);
  await term.locator('button, a, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(500);
  await term.locator('input[name="pin"][list="pinList"]').fill(pin);
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Vân tay' }).catch(() => {});
  await term.locator('select[name="state"]').selectOption({ label: state });
  const at = `${date}T${time}`;
  const atInp = term.locator('input[name="at"]');
  await atInp.click({ force: true }).catch(() => {});
  try { await atInp.fill(at); } catch {
    await atInp.evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, at);
  }
  let filled = await atInp.inputValue();
  if (!String(filled).startsWith(date)) {
    await atInp.evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, at);
    filled = await atInp.inputValue();
  }
  const unk = term.locator('#pfUnknown');
  if (!(await unk.isChecked().catch(() => false))) await unk.check().catch(() => {});
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1600);
  const toast = await toastText(term);
  const body = await pageText(term);
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(1800);
  const rejected = /từ chối|không hợp lệ|sai trường|không thuộc trường|thất bại/i.test(`${toast}`);
  const ok = /Đã ghi lượt|Đã đẩy/i.test(`${toast} ${body}`) && !/PIN chỉ gồm chữ số/i.test(`${toast} ${body}`);
  return { toast, body: body.slice(0, 500), ok, rejected, filled, at, state };
}
async function createTb(web, serial, name, school) {
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web, school);
  await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const modal = web.locator('.ant-modal:visible');
  await modal.waitFor({ timeout: 10000 });
  await modal.locator('#serialNumber').fill(serial);
  await modal.locator('#name').fill(name);
  if (await modal.locator('#secret').isVisible().catch(() => false)) {
    await modal.locator('#secret').fill(`qa-ck-${serial}`);
  }
  await clickLuuModal(web);
  const toast = await toastText(web);
  const errs = await formErrors(web);
  let found = false;
  for (let i = 0; i < 12 && !found; i++) {
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web, school);
    await searchGrid(web, serial).catch(() => {});
    await waitForList(web);
    found = (await pageText(web)).includes(serial);
    if (!found) await web.waitForTimeout(1500);
  }
  return { found, toast, errs };
}
async function waitTbConnected(web, serial, school) {
  let row = '';
  for (let i = 0; i < 16; i++) {
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web, school);
    await searchGrid(web, serial).catch(() => {});
    await waitForList(web);
    row = ((await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: serial }).first().innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
    if (row && !/Chưa kết nối/i.test(row)) return { ok: true, row };
    await web.waitForTimeout(3000);
  }
  return { ok: false, row };
}
async function ensureClass(web, school, className) {
  await web.goto(`${BASE}/khai-bao/danh-muc`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1000);
  await pickSchool(web, school);
  await web.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /^Lớp$/ }).first().click().catch(async () => {
    await web.getByText('Lớp', { exact: true }).first().click();
  });
  await web.waitForTimeout(800);
  const before = await pageText(web);
  if (/Lớp học của Trang|Lớp /.test(before) && school === SCHOOL) {
    return { created: false, existing: true, name: 'Lớp học của Trang', text: before.slice(0, 300) };
  }
  const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (rows.length) return { created: false, existing: true, name: rows[0], rows, text: before.slice(0, 300) };
  await web.locator('button').filter({ hasText: /Thêm lớp|Thêm mới/i }).first().click();
  const m = web.locator('.ant-modal:visible').last();
  await m.waitFor({ timeout: 10000 });
  const selects = m.locator('.ant-select');
  const n = await selects.count();
  for (let i = 0; i < n; i++) {
    await selects.nth(i).click();
    await web.waitForTimeout(300);
    const opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option:not(.ant-select-item-option-disabled)').first();
    if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
    else await web.keyboard.press('Escape');
    await web.waitForTimeout(200);
  }
  const nameInp = m.locator('#name, input:not([disabled])').first();
  await nameInp.fill(className);
  await clickLuuModal(web);
  const toast = await toastText(web);
  const errs = await formErrors(web);
  await web.goto(`${BASE}/khai-bao/danh-muc`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web, school);
  await web.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /^Lớp$/ }).first().click().catch(() => {});
  await web.waitForTimeout(800);
  const after = await pageText(web);
  return { created: after.includes(className), existing: false, name: className, toast, errs, text: after.slice(0, 300) };
}
async function createHs(web, code, name, school) {
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1100);
  await pickSchool(web, school);
  await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const m = web.locator('.ant-modal:visible').last();
  await m.waitFor({ timeout: 10000 });
  const codeInp = m.locator('.ant-form-item').filter({ hasText: /Mã học sinh/ }).locator('input').first();
  const nameInp = m.locator('.ant-form-item').filter({ hasText: /Họ tên/ }).locator('input').first();
  if (await codeInp.isVisible().catch(() => false)) await codeInp.fill(code);
  else await m.locator('input').nth(0).fill(code);
  if (await nameInp.isVisible().catch(() => false)) await nameInp.fill(name);
  else await m.locator('input').nth(1).fill(name);
  if (school === SCHOOL) {
    await pickSelect(web, m, /^Lớp/, 'Lớp học của Trang').catch(async () => { await pickSelect(web, m, /Lớp/); });
  } else {
    await pickSelect(web, m, /Lớp/, '10A1').catch(async () => { await pickSelect(web, m, /Lớp/); });
  }
  await clickLuuModal(web);
  const toast = await toastText(web);
  const errs = await formErrors(web);
  let found = false;
  let seen = '';
  for (let i = 0; i < 10 && !found; i++) {
    await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1400);
    await pickSchool(web, school);
    await searchGrid(web, code);
    await waitForList(web);
    seen = await pageText(web);
    found = seen.includes(code) || seen.includes(name);
    if (!found) await web.waitForTimeout(1500);
  }
  return { found, toast, errs, seen: seen.slice(0, 300) };
}
async function waitUnmapped(web, pin, school = SCHOOL) {
  let seen = '';
  for (let i = 0; i < 16; i++) {
    await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1100);
    await pickSchool(web, school);
    await waitForList(web);
    seen = await pageText(web);
    const rowN = await web.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: pin }).count();
    if (rowN > 0) return { ok: true, seen: seen.slice(0, 400) };
    await web.waitForTimeout(3500);
  }
  return { ok: false, seen: seen.slice(0, 400) };
}
async function tryMap(web, pin, hsQuery, school = SCHOOL, shotFolder = '') {
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1100);
  await pickSchool(web, school);
  await waitForList(web);
  await web.locator('.ant-table-content, .ant-table-body, .ant-table').evaluateAll((els) => {
    for (const el of els) el.scrollLeft = el.scrollWidth;
  }).catch(() => {});
  const row = web.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: pin }).first();
  const ganAria = row.locator('button[aria-label="Gán học sinh"]').first();
  if (await ganAria.count()) {
    await ganAria.scrollIntoViewIfNeeded().catch(() => {});
    await ganAria.click({ force: true, timeout: 10000 });
  } else {
    const assignBtn = row.locator('button[aria-label*="Gán"]').first();
    if (await assignBtn.count()) await assignBtn.click({ force: true });
    else await row.locator('button').nth(0).click({ force: true });
  }
  await web.waitForTimeout(800);
  const modal = web.locator('.ant-modal:visible').last();
  const modalOk = await modal.waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
  if (!modalOk) {
    return { optionVisible: false, emptyOpts: [], opts: [], toast: '', stillUnmapped: true, saveNet: null, detail: 'không mở được modal Gán học sinh' };
  }
  const sel = modal.locator('.ant-select').first();
  if (!(await sel.isVisible().catch(() => false))) {
    await web.keyboard.press('Escape').catch(() => {});
    return { optionVisible: false, emptyOpts: [], opts: [], toast: await toastText(web), stillUnmapped: true, saveNet: null, detail: 'modal Gán không có ô chọn học sinh' };
  }
  await sel.click();
  await web.waitForTimeout(400);
  if (shotFolder) await shot(web, shotFolder, 'map-dropdown');
  const emptyOpts = (await web.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  await modal.locator('input').last().fill(hsQuery);
  await web.waitForTimeout(900);
  if (shotFolder) await shot(web, shotFolder, 'map-search');
  const opts = (await web.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: hsQuery }).first();
  const visible = await opt.isVisible().catch(() => false);
  let toast = '';
  let saveNet = null;
  if (visible) {
    await opt.click({ force: true });
    await web.waitForTimeout(300);
    const saveWait = web.waitForResponse(
      (res) => /\/api\//.test(res.url()) && ['POST', 'PUT', 'PATCH'].includes(res.request().method()),
      { timeout: 20000 },
    ).catch((e) => ({ _err: String(e.message || e) }));
    await modal.locator('button').filter({ hasText: /^Gán$/ }).click();
    const saveRes = await saveWait;
    saveNet = saveRes && saveRes._err ? { err: saveRes._err } : {
      status: saveRes.status?.(),
      url: String(saveRes.url?.() || '').replace(/^https?:\/\/[^/]+/i, ''),
      body: '',
    };
    if (saveRes && !saveRes._err) {
      try { saveNet.body = (await saveRes.text()).replace(/\s+/g, ' ').slice(0, 300); } catch { /* ignore */ }
    }
    await web.waitForTimeout(1500);
    toast = await toastText(web);
  } else {
    await web.keyboard.press('Escape').catch(() => {});
  }
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1000);
  await pickSchool(web, school);
  await waitForList(web);
  await web.waitForTimeout(800);
  const still = (await web.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: pin }).count()) > 0;
  return { optionVisible: visible, emptyOpts, opts, toast, stillUnmapped: still, saveNet };
}
async function setHistoryDate(web, ymd) {
  const [y, m, d] = ymd.split('-');
  const want = `${d}/${m}/${y}`;
  const start = web.locator('input[placeholder="Ngày bắt đầu"]').first();
  const end = web.locator('input[placeholder="Ngày kết thúc"]').first();
  for (const inp of [start, end]) {
    for (let i = 0; i < 4; i++) {
      await inp.click({ force: true });
      await inp.fill('');
      await inp.fill(want);
      await inp.press('Enter').catch(() => {});
      await web.keyboard.press('Escape').catch(() => {});
      await web.waitForTimeout(250);
      if ((await inp.inputValue()).includes(want)) break;
    }
  }
  return {
    start: await start.inputValue(),
    end: await end.inputValue(),
    ok: (await start.inputValue()).includes(want) && (await end.inputValue()).includes(want),
  };
}
async function openHistoryGvTab(web) {
  const content = web.locator('.ant-layout-content, main').first();
  const tab = content.getByText('Giáo viên/ nhân viên', { exact: true }).first();
  if (await tab.isVisible().catch(() => false)) {
    await tab.click();
    await web.waitForTimeout(1000);
    await waitForList(web);
  }
  const txt = await pageText(web);
  return /bao-cao\/diem-danh/.test(web.url())
    && /Lịch sử điểm danh/.test(txt)
    && !/Khai báo khuôn mặt/.test(txt);
}
async function readHistory(web, q, ymd, school = SCHOOL, tabGv = false) {
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web, school);
  let gvTab = null;
  if (tabGv) {
    gvTab = await openHistoryGvTab(web);
    if (!gvTab) {
      return { rows: [], dates: { ok: false }, text: (await pageText(web)).slice(0, 700), gvTab: false };
    }
  }
  const dates = await setHistoryDate(web, ymd);
  await searchGrid(web, q);
  await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
  await waitForList(web);
  await web.waitForTimeout(800);
  const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim())
    .filter((t) => t.includes(q));
  return { rows, dates, text: (await pageText(web)).slice(0, 700), gvTab };
}

async function createNv(web, code, name) {
  const nets = [];
  const onResp = async (res) => {
    const u = res.url();
    const method = res.request().method();
    if (!/\/api\//i.test(u)) return;
    if (method === 'GET' && res.status() < 400) return;
    let body = '';
    try { body = (await res.text()).slice(0, 400); } catch { /* ignore */ }
    nets.push({ method, status: res.status(), url: u.replace(/^https?:\/\/[^/]+/i, ''), body: body.replace(/\s+/g, ' ').slice(0, 240) });
  };
  web.on('response', onResp);
  try {
    await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web, SCHOOL);
    await shot(web, 'S05', 'nv-grid-truoc');
    await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
    const modal = web.locator('.ant-modal:visible').last();
    await modal.waitFor({ timeout: 10000 });
    await modal.locator('#code').fill(code).catch(async () => {
      await modal.locator('input').nth(0).fill(code);
    });
    await modal.locator('#fullName').fill(name).catch(async () => {
      await modal.locator('input').nth(1).fill(name);
    });
    if (await modal.locator('#email').isVisible().catch(() => false)) {
      await modal.locator('#email').fill(`qa.ck.s05.${Date.now()}@example.test`);
    }
    await shot(web, 'S05', 'form-dien');
    const saveWait = web.waitForResponse(
      (res) => /\/api\//.test(res.url()) && ['POST', 'PUT', 'PATCH'].includes(res.request().method()),
      { timeout: 30000 },
    ).catch((e) => ({ _err: String(e.message || e) }));
    await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
    const saveRes = await saveWait;
    const startSave = Date.now();
    while (Date.now() - startSave < 20000 && await modal.isVisible().catch(() => false)) await web.waitForTimeout(400);
    const toast = await toastText(web);
    const errs = await formErrors(web);
    const stillOpen = await modal.isVisible().catch(() => false);
    if (stillOpen) await shot(web, 'S05', 'form-loi');
    else await shot(web, 'S05', 'form-sau-luu');
    const saveNet = saveRes && saveRes._err ? { err: saveRes._err } : {
      status: saveRes.status?.(),
      url: String(saveRes.url?.() || '').replace(/^https?:\/\/[^/]+/i, ''),
    };
    await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web, SCHOOL);
    await searchGrid(web, code);
    await waitForList(web);
    const found = (await pageText(web)).includes(code) || (await pageText(web)).includes(name);
    await shot(web, 'S05', 'nv-grid');
    return { found, toast, errs, stillOpen, saveNet, nets: nets.slice(-12), page: (await pageText(web)).slice(0, 400) };
  } finally {
    web.off('response', onResp);
  }
}

async function deleteMachine(term, name) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const link = term.locator('a').filter({ hasText: name }).first();
  if (!(await link.isVisible().catch(() => false))) return !(await pageText(term)).includes(name);
  await link.click();
  await term.waitForTimeout(800);
  const toggle = term.locator('button.dropdown-toggle:visible').last();
  if (await toggle.isVisible().catch(() => false)) await toggle.click({ force: true });
  await term.locator('.dropdown-item, a, button').filter({ hasText: /^Xóa máy$/ }).first().click({ force: true });
  await term.waitForTimeout(400);
  const conf = term.locator('.modal.show button, button').filter({ hasText: /Xóa|Đồng ý|OK|Xác nhận/i }).last();
  if (await conf.isVisible().catch(() => false)) await conf.click();
  await term.waitForTimeout(1200);
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  return !(await pageText(term)).includes(name);
}
async function sweepPrefix(web, url, prefix, school) {
  await web.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web, school);
  await waitForList(web);
  let deleted = 0;
  for (let i = 0; i < 30; i++) {
    await searchGrid(web, prefix).catch(() => {});
    await waitForList(web);
    const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: prefix }).first();
    if (!(await row.isVisible().catch(() => false))) break;
    const del = row.locator('button[aria-label="Xóa"]').first();
    if (await del.isVisible().catch(() => false)) await del.click({ force: true });
    else await row.locator('button').last().click({ force: true });
    await web.waitForTimeout(350);
    await web.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button')
      .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
    await web.waitForTimeout(900);
    deleted++;
  }
  await searchGrid(web, prefix).catch(() => {});
  const remain = await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: prefix }).count();
  return { deleted, remain };
}
async function cleanup(web, term) {
  const hsTrang = await sweepPrefix(web, '/khai-bao/khuon-mat', PREFIX, SCHOOL);
  const hsOther = await sweepPrefix(web, '/khai-bao/khuon-mat', PREFIX, OTHER);
  const nv = await sweepPrefix(web, '/khai-bao/nhan-vien', PREFIX, SCHOOL);
  const tbTrang = await sweepPrefix(web, '/thiet-lap/thiet-bi', PREFIX, SCHOOL);
  const tbOther = await sweepPrefix(web, '/thiet-lap/thiet-bi', PREFIX, OTHER);
  for (const serial of ctx.serials) {
    await sweepPrefix(web, '/thiet-lap/thiet-bi', serial, SCHOOL);
    await sweepPrefix(web, '/thiet-lap/thiet-bi', serial, OTHER);
  }
  const unmap = await sweepPrefix(web, '/khai-bao/chua-anh-xa', PREFIX, SCHOOL).catch(() => ({ deleted: 0, remain: -1 }));
  for (const pin of ctx.pins) {
    await sweepPrefix(web, '/khai-bao/chua-anh-xa', pin, SCHOOL).catch(() => {});
    await sweepPrefix(web, '/khai-bao/chua-anh-xa', pin, OTHER).catch(() => {});
  }
  const tbRemain = [];
  for (const school of [SCHOOL, OTHER]) {
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1000);
    await pickSchool(web, school);
    for (const serial of ctx.serials) {
      await searchGrid(web, serial).catch(() => {});
      await waitForList(web);
      const hit = await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: serial }).count();
      if (hit > 0) tbRemain.push(`${school}:${serial}`);
    }
  }
  let machinesDeleted = 0;
  for (const name of ctx.machines) {
    if (await deleteMachine(term, name)) machinesDeleted++;
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  const termRemain = /QA-AUTOTEST-CK/.test(await pageText(term));
  return { hsTrang, hsOther, nv, tbTrang, tbOther, tbRemain, unmap, machines: { deleted: machinesDeleted, remain: termRemain } };
}

async function envGate(web) {
  const httpWeb = await fetch(BASE, { redirect: 'manual' }).then((r) => r.status).catch((e) => String(e));
  const httpTerm = await fetch(TERM, { redirect: 'manual' }).then((r) => r.status).catch((e) => String(e));
  await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await web.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
  const dash = await pageText(web);
  await web.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  const schools = await pageText(web);
  return {
    httpWeb, httpTerm,
    dashboard: /TỔNG QUAN/.test(dash),
    hasTrang: schools.includes('00000000') || schools.includes('Trường học của Trang'),
    hasOther: schools.includes(OTHER) || schools.includes('Trường 1'),
    schoolSnippet: schools.slice(0, 500),
  };
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  xacNhanDungHe(BASE, BASE);
  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const web = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 900 } });
  const term = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const results = [];
  let gate;
  let cleaned = null;
  try {
    await loginWeb(web, cred.user, cred.pass);
    await loginTerm(term, cred.termKey);
    gate = await envGate(web);
    await shot(web, 'GATE', 'dashboard');
    if (!gate.dashboard || !(gate.httpWeb >= 200 && gate.httpWeb < 400) && gate.httpWeb !== 302) {
      throw new Error(`ENV-GATE-FAILED ${JSON.stringify(gate)}`);
    }

    const stamp = String(Date.now()).slice(-8);

    // leftover TB của lượt trước: lưới thiết bị hiện serial, không hiện tiền tố QA-AUTOTEST
    for (const serial of ['CK1350628273', 'CK5250628273']) {
      await sweepPrefix(web, '/thiet-lap/thiet-bi', serial, SCHOOL);
      await sweepPrefix(web, '/thiet-lap/thiet-bi', serial, OTHER);
    }
    await sweepPrefix(web, '/khai-bao/chua-anh-xa', '75085243693', OTHER).catch(() => {});
    await sweepPrefix(web, '/khai-bao/chua-anh-xa', '75085243693', SCHOOL).catch(() => {});

    // —— SATCK_13 ——
    {
      const folder = 'SATCK_13';
      const otherCode = `CKO${stamp}`;
      const otherName = `${PREFIX}-HS-OTHER-${stamp}`;
      const className = `${PREFIX}-LOP-OTHER-${stamp}`;
      const serial = `CK13${stamp}`;
      const tbName = `${PREFIX}-TB-13-${stamp}`;
      const pin = numericPin();
      await pickSchool(web, OTHER);
      await shot(web, folder, 'other-school');
      const lop = await ensureClass(web, OTHER, className);
      await shot(web, folder, 'other-class');
      const hs = await createHs(web, otherCode, otherName, OTHER);
      await shot(web, folder, 'other-hs');
      const createdM = await createMachine(term, tbName, serial);
      const online = await waitOnline(term, serial);
      const tb = await createTb(web, serial, tbName, SCHOOL);
      const tbConn = await waitTbConnected(web, serial, SCHOOL);
      await shot(web, folder, 'tb-trang');
      const punched = hs.found && tb.found && online
        ? await punch(term, { name: tbName, serial, pin, date: '2026-12-04', time: '09:00:00', state: 'Vào' })
        : { ok: false, toast: '', body: 'thiếu HS/TB/online' };
      await shot(term, folder, 'punch');
      const unmapped = await waitUnmapped(web, pin, SCHOOL);
      await shot(web, folder, 'unmap');
      let mapped = { optionVisible: false, emptyOpts: [], opts: [], toast: '', stillUnmapped: true };
      if (unmapped.ok && hs.found) mapped = await tryMap(web, pin, otherCode, SCHOOL, folder);
      await waitForList(web);
      await shot(web, folder, 'map-try');
      await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
      await web.waitForTimeout(1200);
      await pickSchool(web, OTHER);
      await searchGrid(web, otherCode);
      await waitForList(web);
      const otherStill = (await pageText(web)).includes(otherCode);
      await shot(web, folder, 'other-hs-after');

      let status = 'BLOCKED';
      let actual = '';
      if (!hs.found) {
        actual = `không tạo được HS trường khác ${otherCode}; toast=${hs.toast}; lớp=${JSON.stringify(lop)}`;
      } else if (!unmapped.ok) {
        actual = `đã tạo HS trường khác ${otherCode} nhưng PIN ${pin} không lên chưa ánh xạ; punch=${punched.toast || punched.body}`;
      } else if (!mapped.optionVisible) {
        status = 'NOT TEST';
        actual = `HS trường khác ${otherCode} đã tạo. PIN ${pin} lên chưa ánh xạ. Dropdown gán không hiện HS trường khác khi đang chọn 00000000. options=${mapped.opts.join(' | ') || '(trống)'}. empty=${mapped.emptyOpts.slice(0, 8).join(' | ')}`;
      } else if (!mapped.stillUnmapped) {
        status = 'FAIL';
        actual = `Gán được PIN ${pin} sang HS trường khác ${otherCode}. toast=${mapped.toast}; save=${JSON.stringify(mapped.saveNet)}`;
      } else {
        status = 'PASS';
        actual = `Không map sang HS trường khác ${otherCode}. PIN ${pin} vẫn chưa ánh xạ. toast=${mapped.toast || '(không toast)'}; save=${JSON.stringify(mapped.saveNet)}; options=${mapped.opts.join(' | ')}`;
      }
      results.push({
        id: 'SATCK_13', status, actual, hs, lop, tb, createdM, online, punched, unmapped, mapped, otherStill,
        tbConn,
        evidence: [
          path.join(EVID, folder, `${folder}__other-hs.png`),
          path.join(EVID, folder, `${folder}__unmap.png`),
          path.join(EVID, folder, `${folder}__map-dropdown.png`),
          path.join(EVID, folder, `${folder}__map-search.png`),
        ].filter((p) => fs.existsSync(p)),
      });
    }

    // —— SATCK_52 ——
    {
      const folder = 'SATCK_52';
      const serialTrang = `CKT5${stamp}`;
      const tbTrangName = `${PREFIX}-TB-52T-${stamp}`;
      const serial = `CK52${stamp}`;
      const tbName = `${PREFIX}-TB-52-${stamp}`;
      const hsCode = `CKH${stamp}`;
      const hsName = `${PREFIX}-HS-52-${stamp}`;
      const pin = numericPin();
      const hs = await createHs(web, hsCode, hsName, SCHOOL);
      await shot(web, folder, 'hs-trang');
      const createdTrangM = await createMachine(term, tbTrangName, serialTrang);
      const onlineTrang = await waitOnline(term, serialTrang);
      const tbTrang = await createTb(web, serialTrang, tbTrangName, SCHOOL);
      const tbTrangConn = await waitTbConnected(web, serialTrang, SCHOOL);
      await shot(web, folder, 'tb-trang');
      const punchedMap = onlineTrang && hs.found
        ? await punch(term, { name: tbTrangName, serial: serialTrang, pin, date: '2026-12-07', time: '03:00:00', state: 'Vào' })
        : { ok: false, toast: '', body: 'thiếu HS/TB Trang/online' };
      await shot(term, folder, 'punch-map');
      const unmappedTrang = await waitUnmapped(web, pin, SCHOOL);
      await shot(web, folder, 'unmap-trang');
      let mapped = { optionVisible: false, stillUnmapped: true };
      if (unmappedTrang.ok && hs.found) mapped = await tryMap(web, pin, hsCode, SCHOOL, folder);
      const mappedOk = !!(mapped.optionVisible && mapped.stillUnmapped === false);
      const createdM = await createMachine(term, tbName, serial);
      const online = await waitOnline(term, serial);
      const tbOther = await createTb(web, serial, tbName, OTHER);
      const tbConn = await waitTbConnected(web, serial, OTHER);
      await shot(web, folder, 'tb-other');
      await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
      await web.waitForTimeout(1200);
      await pickSchool(web, SCHOOL);
      await searchGrid(web, serial).catch(() => {});
      await waitForList(web);
      const tbOnTrang = (await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: serial }).count()) > 0;
      await shot(web, folder, 'tb-trang-check');
      const punched = online && mappedOk
        ? await punch(term, { name: tbName, serial, pin, date: '2026-12-07', time: '09:05:00', state: 'Vào' })
        : { ok: false, toast: '', body: mappedOk ? 'máy trường khác không Online' : 'chưa map HS Trang' };
      await shot(term, folder, 'punch');
      const unmappedAfterOther = await waitUnmapped(web, pin, OTHER);
      const unmappedAfterTrang = await waitUnmapped(web, pin, SCHOOL);
      await shot(web, folder, 'unmap-after');
      let histTrang = { rows: [] };
      let histOther = { rows: [] };
      let histPinTrang = { rows: [] };
      for (let i = 0; i < 8; i++) {
        histTrang = await readHistory(web, hsCode, '2026-12-07', SCHOOL);
        histOther = await readHistory(web, hsCode, '2026-12-07', OTHER);
        histPinTrang = await readHistory(web, pin, '2026-12-07', SCHOOL);
        if ((histTrang.rows || []).some((r) => r.includes('09:05:00')) || (histOther.rows || []).some((r) => r.includes('09:05:00'))) break;
        await web.waitForTimeout(4000);
      }
      await readHistory(web, hsCode, '2026-12-07', SCHOOL);
      await shot(web, folder, 'history-trang');
      await readHistory(web, hsCode, '2026-12-07', OTHER);
      await shot(web, folder, 'history-other');

      const punch0905Trang = (histTrang.rows || []).filter((r) => r.includes('09:05:00'));
      const punch0905Other = (histOther.rows || []).filter((r) => r.includes('09:05:00'));
      let status = 'NOT TEST';
      let actual = '';
      if (!hs.found) {
        status = 'BLOCKED';
        actual = `không tạo được HS Trang ${hsCode}`;
      } else if (!tbTrang.found || !tbTrangConn.ok) {
        status = 'BLOCKED';
        actual = `không tạo/kết nối được TB phụ trường Trang serial=${serialTrang}`;
      } else if (!mappedOk) {
        status = 'BLOCKED';
        actual = `PIN ${pin} chưa gán được sang HS Trang ${hsCode} trên TB Trang ${serialTrang}. map=${JSON.stringify({ optionVisible: mapped.optionVisible, still: mapped.stillUnmapped, toast: mapped.toast })}`;
      } else if (!tbOther.found && !createdM) {
        actual = `không tạo được TB phụ trường khác serial=${serial}. Không đụng TB seed.`;
      } else if (!tbConn.ok) {
        status = 'BLOCKED';
        actual = `TB phụ trường ${OTHER} serial=${serial} chưa kết nối. row=${tbConn.row}`;
      } else {
        actual = `Cách an toàn: tạo TB phụ trường ${OTHER} serial=${serial} kết nối=${tbConn.ok}; không gỡ/xóa TB seed Trang nên trường 00000000 vẫn còn TB hợp lệ. HS ${hsCode} đã map PIN ${pin} trên TB Trang ${serialTrang}. Chấm Vào 09:05:00 ngày 07/12/2026 trên TB trường khác: giả lập ok=${punched.ok} rejected=${punched.rejected} toast=${punched.toast || '(toast trống)'}. Lịch sử Trang 09:05=${punch0905Trang.join(' || ') || '(không có hàng 09:05)'}. Lịch sử Trường 1 09:05=${punch0905Other.join(' || ') || '(không có hàng 09:05)'}. PIN còn chưa ánh xạ: Trang=${unmappedAfterTrang.ok} · Trường 1=${unmappedAfterOther.ok}. Điều kiện «thiếu TB hợp lệ / chỉ còn TB trường khác» chưa tái hiện đủ vì không tạm bỏ gắn TB seed.`;
      }
      results.push({
        id: 'SATCK_52', status, actual, hs, tbTrang, tbTrangConn, createdTrangM, onlineTrang, punchedMap, mapped, tbOther, tbOnTrang, createdM, online, punched, unmappedTrang, unmappedAfterTrang, unmappedAfterOther, histTrang, histOther, histPinTrang,
        tbConn,
        evidence: [
          path.join(EVID, folder, `${folder}__hs-trang.png`),
          path.join(EVID, folder, `${folder}__tb-other.png`),
          path.join(EVID, folder, `${folder}__map-search.png`),
          path.join(EVID, folder, `${folder}__punch.png`),
          path.join(EVID, folder, `${folder}__history-trang.png`),
          path.join(EVID, folder, `${folder}__history-other.png`),
        ].filter((p) => fs.existsSync(p)),
      });
    }

    // —— S05 ——
    {
      const folder = 'S05';
      const code = `NV${stamp}`;
      const name = `${PREFIX}-NV-S05-${stamp}`;
      const nv = await createNv(web, code, name);
      let status = 'BLOCKED';
      let actual = '';
      let punchRes = null;
      let hist = null;
      if (!nv.found) {
        actual = `không tạo được hồ sơ nhân viên ${code}. toast=${nv.toast}; errs=${(nv.errs || []).join(' | ')}; save=${JSON.stringify(nv.saveNet)}; nets=${JSON.stringify(nv.nets)}`;
      } else {
        const serial = `CKS5${stamp}`;
        const tbName = `${PREFIX}-TB-S05-${stamp}`;
        const pin = numericPin();
        await createMachine(term, tbName, serial);
        await waitOnline(term, serial);
        await createTb(web, serial, tbName, SCHOOL);
        await waitTbConnected(web, serial, SCHOOL);
        punchRes = await punch(term, { name: tbName, serial, pin, date: '2027-01-21', time: '07:20:00', state: 'Vào' });
        await shot(term, folder, 'punch-unmap');
        const unmapped = await waitUnmapped(web, pin, SCHOOL);
        await shot(web, folder, 'unmap');
        let mappedNv = null;
        if (unmapped.ok) mappedNv = await tryMap(web, pin, code, SCHOOL, folder);
        punchRes = await punch(term, { name: tbName, serial, pin, date: '2027-01-21', time: '07:20:00', state: 'Vào' });
        await shot(term, folder, 'punch');
        for (let i = 0; i < 8; i++) {
          hist = await readHistory(web, code, '2027-01-21', SCHOOL, true);
          if (hist.gvTab && hist.rows.length) break;
          await web.waitForTimeout(4000);
        }
        await readHistory(web, code, '2027-01-21', SCHOOL, true);
        await shot(web, folder, 'history-gv');
        nv.mappedNv = mappedNv;
        nv.unmapOk = unmapped.ok;
        status = 'NOT TEST';
        actual = `Tạo được NV ${code}. Chấm Vào 07:20:00 ngày 21/01/2027. Map NV: option=${nv.mappedNv && nv.mappedNv.optionVisible} stillUnmapped=${nv.mappedNv && nv.mappedNv.stillUnmapped} opts=${((nv.mappedNv && nv.mappedNv.opts) || []).join(' | ') || '(trống)'} toast=${(nv.mappedNv && nv.mappedNv.toast) || ''}. Tab GV=${hist && hist.gvTab}. Lịch sử GV=${(hist && hist.rows.join(' || ')) || '(trống)'}. Expected đề xuất — không chấm Pass/Fail.`;
      }
      results.push({
        id: 'S05', status, actual, nv, punchRes, hist,
        evidence: [
          path.join(EVID, folder, `${folder}__form-dien.png`),
          path.join(EVID, folder, fs.existsSync(path.join(EVID, folder, `${folder}__form-loi.png`)) ? `${folder}__form-loi.png` : `${folder}__nv-grid.png`),
          path.join(EVID, folder, `${folder}__nv-grid.png`),
          path.join(EVID, folder, `${folder}__unmap.png`),
          path.join(EVID, folder, `${folder}__map-search.png`),
          path.join(EVID, folder, `${folder}__history-gv.png`),
        ].filter((p) => fs.existsSync(p)),
      });
    }
  } catch (e) {
    results.push({ id: 'BATCH', status: 'BLOCKED', actual: String(e && e.stack || e) });
  } finally {
    try { cleaned = await cleanup(web, term); } catch (ce) { cleaned = { error: String(ce) }; }
    await browser.close().catch(() => {});
  }

  const fingerprint = dauVanTay({
    baseUrl: BASE,
    taiKhoan: 'admin_A',
    runId: RUN_ID,
    ghiChu: `TERM=${TERM}; school=${SCHOOL}; other=${OTHER}; tạo fixture SATCK_13/52 + thử S05`,
  });
  const report = { fingerprint, gate, results, cleaned };
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify(report, null, 2));
  const md = [
    khoiMarkdown(fingerprint),
    '',
    '# Tạo fixture rồi chạy SATCK_13 · SATCK_52 · S05',
    '',
    `- Cổng môi trường: ${JSON.stringify(gate)}`,
    ...results.map((r) => `- **${r.id}:** ${r.status} — ${r.actual}`),
    '',
    '## Cleanup',
    '```json',
    JSON.stringify(cleaned, null, 2),
    '```',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'results', 'BLANK-CREATE-LATEST.md'), md, 'utf8');
  console.log(md);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
