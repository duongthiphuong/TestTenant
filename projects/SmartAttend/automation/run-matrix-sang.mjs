/**
 * Chạy ma trận chấm công ca Buổi sáng (07:00–12:00).
 * Mỗi case một ngày làm việc riêng — lịch sử không xóa được.
 * node projects/SmartAttend/automation/run-matrix-sang.mjs
 * --canary  --cleanup-only  --tc=V01,V04  --headed
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');
const { CASES, validate } = require('../testcases/smartattend/tc-data/matrix-sang.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const PREFIX = 'QA-AUTOTEST-MS';
const RUN_ID = `matrix-sang-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

const args = process.argv.slice(2);
const CANARY = args.includes('--canary');
const CLEANUP_ONLY = args.includes('--cleanup-only');
const HEADED = args.includes('--headed');
const tcArg = args.find((a) => a.startsWith('--tc='));
const TC_FILTER = tcArg ? tcArg.slice(5).split(',').map((s) => s.trim()).filter(Boolean) : null;

validate();

const ctx = {
  ts: Date.now(),
  serial: '',
  tbName: '',
  pins: [],
  caBefore: [],
  noLateOn: false,
};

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
function result(id, status, actual, evidence = [], extra = {}) {
  return { id, status, actual, evidence, at: new Date().toISOString(), ...extra };
}
function numericPin() {
  const pin = `7${String(Date.now()).slice(-8)}${String(Math.floor(Math.random() * 90) + 10)}`;
  ctx.pins.push(pin);
  return pin;
}
function dmy(ymd) {
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}
function normLabel(s) {
  const t = String(s || '').toLowerCase();
  if (t.includes('về sớm')) return 'Về sớm';
  if (t.includes('ngoài ca')) return 'Ngoài ca';
  if (t.includes('muộn')) return 'Muộn';
  if (t.includes('đúng giờ')) return 'Đúng giờ';
  return '';
}
function timeInRow(row, time) {
  const hhmm = time.slice(0, 5);
  return row.includes(time) || row.includes(`${hhmm}:`) || row.includes(` ${hhmm} `);
}

async function shot(page, id, name) {
  const dir = path.join(EVID, id);
  ensureDir(dir);
  const fp = path.join(dir, `${id}__${name}.png`);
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
  return (await page.locator('.ant-form-item-explain-error:visible, .invalid-feedback:visible, .text-danger:visible').allTextContents().catch(() => []))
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
async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return '';
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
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
  await page.waitForTimeout(800);
  const start = Date.now();
  while (Date.now() - start < ms) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) {
      const n = await page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
      if (n > 0) return n;
      const empty = await page.getByText(/Không có dữ liệu|Không tìm thấy|Chưa có/i).first().isVisible().catch(() => false);
      if (empty) return 0;
    }
    await page.waitForTimeout(400);
  }
  return page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
}
async function searchGrid(page, q) {
  const f = page.locator('input[placeholder*="Tìm"], input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1100);
  }
}

async function createMachine(term, name, serial) {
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
async function openMachine(term) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const link = term.locator('a').filter({ hasText: ctx.tbName }).first();
  if (await link.isVisible().catch(() => false)) await link.click();
  else await term.locator('tr').filter({ hasText: ctx.serial }).locator('a').first().click();
  await term.waitForTimeout(1000);
}
async function punch(term, { pin, date, time, state }) {
  await openMachine(term);
  await term.locator('button, a, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(500);
  await term.locator('input[name="pin"][list="pinList"]').fill(pin);
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Vân tay' }).catch(() => {});
  await term.locator('select[name="state"]').selectOption({ label: state });
  const at = `${date}T${time}`;
  const atInp = term.locator('input[name="at"]');
  await atInp.click({ force: true }).catch(() => {});
  try {
    await atInp.fill(at);
  } catch {
    await atInp.evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, at);
  }
  let filled = await atInp.inputValue();
  if (filled !== at && filled !== at.slice(0, 16)) {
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
  const ok = /Đã ghi lượt|Đã đẩy/i.test(`${toast} ${body}`) && !/PIN chỉ gồm chữ số/i.test(`${toast} ${body}`);
  return { toast, body: body.slice(0, 400), ok, filled, at };
}

async function createTb(web, serial, name) {
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const modal = web.locator('.ant-modal:visible');
  await modal.waitFor({ timeout: 10000 });
  await modal.locator('#serialNumber').fill(serial);
  await modal.locator('#name').fill(name);
  if (await modal.locator('#secret').isVisible().catch(() => false)) {
    await modal.locator('#secret').fill(`qa-ms-${serial}`);
  }
  await clickLuuModal(web);
  const toast = await toastText(web);
  const errs = await formErrors(web);
  if (await modal.isVisible().catch(() => false)) {
    await shot(web, 'SEED', 'tb-modal').catch(() => {});
  }
  let found = false;
  for (let i = 0; i < 12 && !found; i++) {
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    await searchGrid(web, serial).catch(() => {});
    await waitForList(web);
    found = (await pageText(web)).includes(serial)
      || (await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: serial }).count()) > 0;
    if (!found) await web.waitForTimeout(1500);
  }
  return { found, toast, errs };
}
async function createHs(web, code, name) {
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1100);
  await pickSchool(web);
  await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const m = web.locator('.ant-modal:visible').last();
  await m.waitFor({ timeout: 10000 });
  const codeInp = m.locator('.ant-form-item').filter({ hasText: /Mã học sinh/ }).locator('input').first();
  const nameInp = m.locator('.ant-form-item').filter({ hasText: /Họ tên/ }).locator('input').first();
  if (await codeInp.isVisible().catch(() => false)) await codeInp.fill(code);
  else await m.locator('input').nth(0).fill(code);
  if (await nameInp.isVisible().catch(() => false)) await nameInp.fill(name);
  else await m.locator('input').nth(1).fill(name);
  await pickSelect(web, m, /^Lớp/, 'Lớp học của Trang').catch(async () => {
    await pickSelect(web, m, /Lớp/);
  });
  await clickLuuModal(web);
  const toast = await toastText(web);
  const errs = await formErrors(web);
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await searchGrid(web, code);
  await waitForList(web);
  const found = (await pageText(web)).includes(code) || (await pageText(web)).includes(name);
  return { found, toast, errs };
}
async function mapPin(web, pin, hsQuery) {
  for (let i = 0; i < 12; i++) {
    await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1100);
    await pickSchool(web);
    await waitForList(web);
    if ((await pageText(web)).includes(pin)) break;
    await web.waitForTimeout(3500);
    if (i === 11) return { ok: false, detail: `không thấy PIN ${pin} trên chưa ánh xạ` };
  }
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: pin }).first();
  await row.locator('button[aria-label="Gán học sinh"]').click();
  await web.waitForTimeout(800);
  const modal = web.locator('.ant-modal:visible').last();
  await modal.locator('.ant-select').first().click();
  await web.waitForTimeout(300);
  await modal.locator('input').last().fill(hsQuery);
  await web.waitForTimeout(700);
  const opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: hsQuery }).first();
  if (!(await opt.isVisible().catch(() => false))) {
    await web.keyboard.press('Escape');
    return { ok: false, detail: `không thấy HS ${hsQuery} trong dropdown gán` };
  }
  await opt.click({ force: true });
  await web.waitForTimeout(300);
  await modal.locator('button').filter({ hasText: /^Gán$/ }).click();
  await web.waitForTimeout(1500);
  const toast = await toastText(web);
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1000);
  await pickSchool(web);
  const still = (await pageText(web)).includes(pin);
  return { ok: !still, toast, still };
}

async function setHistoryDate(web, ymd) {
  const want = dmy(ymd);
  for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
    const inp = web.locator(`input[placeholder="${ph}"]`).first();
    await inp.click({ force: true });
    await web.waitForTimeout(200);
    await inp.fill('');
    await inp.fill(want);
    await inp.press('Enter').catch(() => {});
    await web.waitForTimeout(250);
  }
  await web.keyboard.press('Escape').catch(() => {});
}

async function readHistory(web, code, ymd) {
  for (let i = 0; i < 10; i++) {
    await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    await setHistoryDate(web, ymd);
    await searchGrid(web, code);
    await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await waitForList(web, 12000);
    const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => t.replace(/\s+/g, ' ').trim())
      .filter((t) => t.includes(code));
    if (rows.length) return { rows, text: await pageText(web) };
    const empty = /Không tìm thấy|Không có dữ liệu/i.test(await pageText(web));
    if (empty && i >= 3) return { rows: [], text: await pageText(web) };
    await web.waitForTimeout(4000);
  }
  const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim())
    .filter((t) => t.includes(code));
  return { rows, text: await pageText(web) };
}

async function readCaRows(web) {
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  return (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
}

async function setSangNoLate(web, on) {
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: 'Buổi sáng' }).first();
  const edit = row.locator('button').first();
  await edit.click({ force: true });
  const m = web.locator('.ant-modal:visible').last();
  await m.waitFor({ timeout: 10000 });
  const box = m.locator('.ant-checkbox-wrapper, label').filter({ hasText: /Không có giờ muộn/i }).first();
  const checked = await m.locator('input[type="checkbox"]').first().isChecked().catch(() => false);
  if (on && !checked) await box.click();
  if (!on && checked) await box.click();
  await web.waitForTimeout(400);
  if (!on) {
    const late = m.locator('#lateFrom');
    if (await late.isVisible().catch(() => false)) {
      await late.click({ force: true });
      await web.waitForTimeout(300);
      const panel = web.locator('.ant-picker-dropdown:visible').last();
      const cols = panel.locator('.ant-picker-time-panel-column');
      await cols.nth(0).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: /^07$/ }).first().click();
      await cols.nth(1).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: /^15$/ }).first().click();
      await panel.locator('button').filter({ hasText: /OK|Ok/i }).first().click();
    }
  }
  await clickLuuModal(web);
  const toast = await toastText(web);
  const rows = await readCaRows(web);
  const sang = rows.find((r) => /Buổi sáng/.test(r)) || '';
  ctx.noLateOn = on;
  return { toast, sang, rows };
}

function pickRow(rows, state, time) {
  const st = state === 'Vào' ? /(?:^|\s)Vào(?:\s|$)/ : /(?:^|\s)Ra(?:\s|$)/;
  const byTime = rows.filter((r) => timeInRow(r, time));
  const both = byTime.filter((r) => st.test(r) || r.includes(state));
  return (both[0] || byTime[0] || '');
}

function scoreRows(c, rows) {
  if (c.kind === 'special' || c.kind === 'gv') {
    return {
      status: 'NOT TEST',
      actual: `Quy tắc chưa chốt — ghi nhận: ${rows.join(' || ') || '(không có hàng lịch sử)'}`,
    };
  }
  if (c.id === 'Q11') {
    if (!rows.length) return { status: 'PASS', actual: `Ngày ${c.date} không có lượt chấm của HS` };
    return { status: 'FAIL', actual: `Kỳ vọng chưa có lượt; thấy ${rows.join(' || ')}` };
  }
  const parts = [];
  let ok = true;
  const inPunch = (c.punches || []).find((p) => p.state === 'Vào');
  const outPunch = (c.punches || []).find((p) => p.state === 'Ra');
  if (c.expectIn === 'Chưa có') {
    const hasIn = rows.some((r) => /(?:^|\s)Vào(?:\s|$)/.test(r) || r.includes(' Vào '));
    if (hasIn) { ok = false; parts.push(`vào kỳ vọng Chưa có nhưng có hàng: ${rows.join(' || ')}`); }
    else parts.push('vào=Chưa có (không hàng Vào)');
  } else if (c.expectIn) {
    if (!inPunch) { ok = false; parts.push('thiếu punch vào trong case'); }
    else {
      const row = pickRow(rows, 'Vào', inPunch.time);
      const lab = normLabel(row);
      parts.push(`vào ${inPunch.time} nhãn=${lab || '(không đọc)'} hàng=${row.slice(0, 180) || '(không hàng)'}`);
      if (!row || lab !== c.expectIn) ok = false;
    }
  }
  if (c.expectOut === 'Chưa có') {
    const hasOut = rows.some((r) => /(?:^|\s)Ra(?:\s|$)/.test(r) || r.includes(' Ra '));
    if (hasOut) { ok = false; parts.push(`ra kỳ vọng Chưa có nhưng có hàng Ra`); }
    else parts.push('ra=Chưa có (không hàng Ra)');
  } else if (c.expectOut) {
    const row = pickRow(rows, 'Ra', outPunch?.time);
    const lab = normLabel(row);
    parts.push(`ra ${outPunch?.time} nhãn=${lab || '(không đọc)'} hàng=${row.slice(0, 180) || '(không hàng)'}`);
    if (!row || lab !== c.expectOut) ok = false;
  }
  if (!rows.length && (c.expectIn && c.expectIn !== 'Chưa có' || c.expectOut && c.expectOut !== 'Chưa có')) {
    return { status: 'FAIL', actual: `không thấy hàng lịch sử ngày ${c.date}; ${parts.join('; ')}` };
  }
  return { status: ok ? 'PASS' : 'FAIL', actual: `ngày=${c.date}; ${parts.join('; ')}` };
}

async function runOne(web, term, c) {
  const ev = [];
  const code = `MS${String(Date.now()).slice(-8)}`;
  const name = `${PREFIX}-HS-${c.id}-${Date.now()}`;
  const pin = numericPin();
  const hs = await createHs(web, code, name);
  ev.push(await shot(web, c.id, 'hs'));
  if (!hs.found) return result(c.id, 'BLOCKED', `không tạo HS ${code}; toast=${hs.toast}; err=${hs.errs.join(';')}`, ev, { blockedCause: 'DATA' });

  if (c.id === 'S05') {
    return result(c.id, 'NOT TEST', 'S05 chạy riêng bằng hồ sơ nhân viên QA mới — xem run-s05-nhan-vien.mjs', ev);
  }

  let mapped = false;
  for (let i = 0; i < (c.punches || []).length; i++) {
    const p = c.punches[i];
    const punched = await punch(term, { pin, date: c.date, time: p.time, state: p.state });
    ev.push(await shot(term, c.id, `punch-${i + 1}`));
    if (!punched.ok) {
      return result(c.id, 'FAIL', `punch ${p.state} ${c.date} ${p.time} lỗi toast=${punched.toast}; filled=${punched.filled}`, ev);
    }
    if (punched.filled && !punched.filled.startsWith(c.date)) {
      return result(c.id, 'BLOCKED', `ô giờ không nhận ngày ${c.date}: filled=${punched.filled}`, ev, { blockedCause: 'TOOL' });
    }
    if (!mapped) {
      const mp = await mapPin(web, pin, name);
      ev.push(await shot(web, c.id, 'map'));
      if (!mp.ok) return result(c.id, 'BLOCKED', `map PIN thất bại: ${mp.detail || mp.toast}`, ev, { blockedCause: 'DATA' });
      mapped = true;
    }
  }
  if (!(c.punches || []).length) mapped = true;

  const hist = await readHistory(web, code, c.date);
  ev.push(await shot(web, c.id, 'history'));
  const scored = scoreRows(c, hist.rows);
  const actual = `${scored.actual}; HS=${code}; pin=${pin}; hàng=${hist.rows.join(' || ').slice(0, 500) || '(trống)'}`;
  if (scored.status === 'PASS' && !hist.rows.length && c.id !== 'Q11') {
    return result(c.id, 'FAIL', actual, ev);
  }
  if ((scored.status === 'PASS' || scored.status === 'FAIL') && !ev.length) {
    return result(c.id, 'BLOCKED', 'thiếu ảnh bằng chứng', ev, { blockedCause: 'TOOL' });
  }
  return result(c.id, scored.status, actual, ev);
}

async function seed(web, term) {
  ctx.serial = `MS${String(ctx.ts).slice(-10)}`;
  ctx.tbName = `${PREFIX}-TB-${ctx.ts}`;
  const created = await createMachine(term, ctx.tbName, ctx.serial);
  if (!created) throw new Error('không tạo máy giả lập');
  const online = await waitOnline(term, ctx.serial);
  if (!online) throw new Error('máy giả lập không Online');
  const tb = await createTb(web, ctx.serial, ctx.tbName);
  await shot(web, 'SEED', 'tb-grid').catch(() => {});
  if (!tb.found) throw new Error(`TB không lên lưới toast=${tb.toast}; err=${(tb.errs || []).join(';')}; serial=${ctx.serial}`);
  ctx.caBefore = await readCaRows(web);
  const sang = ctx.caBefore.find((r) => /Buổi sáng/.test(r)) || '';
  if (!/07:00:00/.test(sang) || !/07:15:00/.test(sang) || !/11:30:00/.test(sang) || !/12:00:00/.test(sang)) {
    throw new Error(`Ca Buổi sáng lệch ma trận: ${sang}`);
  }
  return { online, sang };
}

async function deleteMachine(term, name) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const compact = String(name || '').replace(/\s+/g, '');
  let link = term.locator('a').filter({ hasText: name }).first();
  if (!(await link.isVisible().catch(() => false))) {
    link = term.locator('a').filter({ hasText: /MS-TB-/ }).first();
  }
  if (!(await link.isVisible().catch(() => false))) {
    const txt = (await pageText(term)).replace(/\s+/g, '');
    return !txt.includes(compact) && !/MS-TB-/.test(txt);
  }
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

async function sweepPrefix(web, url, prefix) {
  await web.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  let deleted = 0;
  for (let i = 0; i < 80; i++) {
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

async function sweepTbMs(web) {
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  let deleted = 0;
  for (let i = 0; i < 20; i++) {
    const rows = web.locator('.ant-table-tbody .ant-table-row');
    const n = await rows.count();
    let hit = null;
    for (let r = 0; r < n; r++) {
      const txt = (await rows.nth(r).innerText()).replace(/\s+/g, ' ');
      if (/QA-AUTOTEST-MS|\bMS\d{8,}\b/.test(txt)) { hit = rows.nth(r); break; }
    }
    if (!hit) break;
    const del = hit.locator('button[aria-label="Xóa"]').first();
    if (await del.isVisible().catch(() => false)) await del.click({ force: true });
    else await hit.locator('button').last().click({ force: true });
    await web.waitForTimeout(350);
    await web.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button')
      .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
    await web.waitForTimeout(1000);
    deleted++;
  }
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  const remainTxt = await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []);
  const remain = remainTxt.filter((t) => /QA-AUTOTEST-MS|\bMS\d{8,}\b/.test(t)).length;
  return { deleted, remain };
}

async function cleanup(web, term) {
  if (ctx.noLateOn) {
    await setSangNoLate(web, false).catch(() => {});
  }
  const hs = await sweepPrefix(web, '/khai-bao/khuon-mat', PREFIX);
  const tb = await sweepTbMs(web);
  const unmap = await sweepPrefix(web, '/khai-bao/chua-anh-xa', PREFIX).catch(() => ({ deleted: 0, remain: -1 }));
  let machinesDeleted = 0;
  for (let i = 0; i < 8; i++) {
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    await term.waitForTimeout(900);
    const link = term.locator('a').filter({ hasText: /QA-AUTOTEST-MS|MS-TB-/ }).first();
    if (!(await link.isVisible().catch(() => false))) break;
    const name = (await link.innerText()).replace(/\s+/g, '');
    const gone = await deleteMachine(term, name.includes('QA-') ? name : ctx.tbName || name);
    if (!gone) {
      const raw = (await link.innerText()).trim();
      const gone2 = await deleteMachine(term, raw);
      if (!gone2) break;
    }
    machinesDeleted++;
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const machines = { deleted: machinesDeleted, remain: /AUTOTEST-?\s*MS-TB|QA-AUTOTEST-MS/.test(await pageText(term)) };
  const caAfter = await readCaRows(web);
  const sang = caAfter.find((r) => /Buổi sáng/.test(r)) || '';
  return { hs, tb, unmap, machines, sangAfter: sang };
}

function writeReport(results, meta) {
  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0, 'NOT TEST': 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  const vt = dauVanTay({
    baseUrl: `${BASE} + ${TERM}`,
    taiKhoan: 'admin_A',
    runId: RUN_ID,
    ghiChu: 'Ma trận ca Buổi sáng · mỗi case một ngày làm việc · alias terminal_sim_A · trường 00000000',
  });
  const lines = [
    '# Báo cáo kiểm thử — SmartAttend ma trận chấm công buổi sáng',
    '',
    khoiMarkdown(vt),
    '',
    `- **Tiến độ:** ${results.length}/${meta.total} · PASS ${counts.PASS} · FAIL ${counts.FAIL} · BLOCKED ${counts.BLOCKED} · chưa chấm ${counts['NOT TEST']}`,
    `- **Cổng dụng cụ đo:** ${meta.self || ''}`,
    `- **Ca trước chạy:** ${(ctx.caBefore || []).join(' || ')}`,
    '',
    '## FAIL',
  ];
  for (const r of results.filter((x) => x.status === 'FAIL')) {
    lines.push(`### ${r.id}`, `- ${r.actual}`, `- Evidence: ${(r.evidence || []).join(' · ')}`, '');
  }
  if (!results.some((x) => x.status === 'FAIL')) lines.push('(không)', '');
  lines.push('## BLOCKED');
  for (const r of results.filter((x) => x.status === 'BLOCKED')) lines.push(`### ${r.id}`, `- ${r.actual}`, '');
  if (!results.some((x) => x.status === 'BLOCKED')) lines.push('(không)', '');
  lines.push('## Chưa chấm');
  for (const r of results.filter((x) => x.status === 'NOT TEST')) lines.push(`- ${r.id}: ${r.actual}`);
  lines.push('', '## PASS', results.filter((x) => x.status === 'PASS').map((x) => x.id).join(', ') || '(không)');
  lines.push('', '## Bảng', '| ID | Status | Actual |', '|---|---|---|');
  for (const r of results) lines.push(`| ${r.id} | ${r.status} | ${String(r.actual).replace(/\|/g, '/')} |`);
  lines.push('', '## Dọn dẹp', `- ${JSON.stringify(meta.cleanup || {})}`);
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify({ runId: RUN_ID, results, meta, ctx }, null, 2));
  fs.writeFileSync(path.join(ROOT, 'results', 'MATRIX-SANG-LATEST.md'), lines.join('\n'));
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  xacNhanDungHe(BASE, BASE);
  const cred = loadCred();
  const self = (() => {
    try {
      const { execSync } = require('child_process');
      return execSync('node shared/measurement-integrity/selftest.js', { cwd: path.join(ROOT, '..', '..'), encoding: 'utf8' }).trim();
    } catch (e) {
      return String(e.stdout || e.message);
    }
  })();
  if (!/0 hỏng/.test(self)) {
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), self);
    throw new Error('Cổng dụng cụ đo KHÔNG ĐẠT');
  }

  const browser = await chromium.launch({ headless: !HEADED });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const web = await context.newPage();
  const term = await context.newPage();
  const results = [];

  try {
    await loginWeb(web, cred.user, cred.pass);
    await pickSchool(web);
    await loginTerm(term, cred.termKey);

    if (CLEANUP_ONLY) {
      const cl = await cleanup(web, term);
      console.log(JSON.stringify(cl, null, 2));
      return;
    }

    const seeded = await seed(web, term);
    await shot(web, 'SEED', 'ca');
    await shot(term, 'SEED', 'machine');

    if (CANARY) {
      const fake = {
        id: 'CANARY', date: '2026-12-17', kind: 'vao',
        punches: [{ time: '07:05:00', state: 'Vào' }],
        expectIn: 'Đúng giờ', expectOut: null,
      };
      const r = await runOne(web, term, fake);
      results.push(r);
      const cl = await cleanup(web, term);
      writeReport(results, { total: 1, self, cleanup: cl, seeded });
      console.log(JSON.stringify({ canary: r, cleanup: cl, seeded }, null, 2));
      return;
    }

    let cases = CASES;
    if (TC_FILTER) cases = cases.filter((c) => TC_FILTER.includes(c.id));
    let kPrepared = false;
    for (const c of cases) {
      if (c.noLate && !kPrepared) {
        const prep = await setSangNoLate(web, true);
        await shot(web, 'K-PREP', 'nolate');
        kPrepared = true;
        if (!/Buổi sáng/.test(prep.sang)) {
          results.push(result(c.id, 'BLOCKED', `không tick được noLate; sang=${prep.sang}; toast=${prep.toast}`, [], { blockedCause: 'TOOL' }));
          continue;
        }
      }
      if (!c.noLate && kPrepared && ctx.noLateOn) {
        await setSangNoLate(web, false);
        kPrepared = false;
      }
      process.stdout.write(`>> ${c.id} ${c.date} `);
      let r;
      try {
        r = await runOne(web, term, c);
      } catch (e) {
        r = result(c.id, 'BLOCKED', `exception: ${String(e.message || e).slice(0, 300)}`, [], { blockedCause: 'TOOL' });
        await shot(web, c.id, 'exception-web').catch(() => {});
        await shot(term, c.id, 'exception-term').catch(() => {});
      }
      results.push(r);
      console.log(r.status, String(r.actual).slice(0, 160));
      writeReport(results, { total: cases.length, self, cleanup: { pending: true }, seeded });

      const done = results.length;
      if (done % 10 === 0) {
        const blocked = results.filter((x) => x.status === 'BLOCKED');
        if (blocked.length / done > 0.3) {
          const causes = {};
          for (const b of blocked) causes[b.blockedCause || 'UNK'] = (causes[b.blockedCause || 'UNK'] || 0) + 1;
          const top = Object.entries(causes).sort((a, b) => b[1] - a[1])[0];
          if (top && top[1] / done > 0.3) {
            fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `Nguyên nhân ${top[0]} chiếm ${top[1]}/${done}\n`);
            break;
          }
        }
      }
    }

    if (ctx.noLateOn) await setSangNoLate(web, false);
    const cl = await cleanup(web, term);
    writeReport(results, { total: cases.length, self, cleanup: cl, seeded });
    console.log(JSON.stringify({ runId: RUN_ID, n: results.length, cleanup: cl }, null, 2));
  } catch (e) {
    try { await cleanup(web, term); } catch { /* giữ lỗi gốc */ }
    throw e;
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
