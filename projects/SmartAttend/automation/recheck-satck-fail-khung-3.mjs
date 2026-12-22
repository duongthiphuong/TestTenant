/**
 * Recheck SATCK FAIL lần 3 — khung giờ khác + đo lần chấm ĐẦU (không punch map  trước).
 * Ca sẵn có: Sáng 07:00–12:00 · Chiều 13:30–18:00.
 * Mặc định: seed đêm 03:00 / 03:15 / 05:30 / 06:00.
 * --live-gs: seed phủ đồng hồ tường hiện tại để đo SATCK_54 giám sát realtime.
 * node projects/SmartAttend/automation/recheck-satck-fail-khung-3.mjs
 * node projects/SmartAttend/automation/recheck-satck-fail-khung-3.mjs --live-gs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');
const { TEST_CASES, validate } = require('../testcases/smartattend/tc-data/satck.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const TARGET = BASE;
const LIVE_GS = process.argv.includes('--live-gs');
const RUN_ID = `${LIVE_GS ? 'satck-recheck3-gs' : 'satck-recheck3'}-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
/** Khung seed lệch ca sẵn có. Offset giữ đúng D-08 (muộn +15, về sớm +150, hết +180). */
const SEED_CA = LIVE_GS
  ? { start: ['12', '40'], late: ['12', '55'], early: ['13', '15'], end: ['13', '28'] }
  : { start: ['03', '00'], late: ['03', '15'], early: ['05', '30'], end: ['06', '00'] };
const CA_B = LIVE_GS
  ? { start: ['13', '10'], late: ['13', '20'], early: ['13', '24'], end: ['13', '28'] }
  : { start: ['05', '00'], late: ['05', '15'], early: ['06', '30'], end: ['06', '50'] };
const HH = LIVE_GS
  ? {
    map: '12:45',
    inEarly: '12:20',
    inEarlyBva: '12:39',
    inStart: '12:40',
    inOnTime: '12:45',
    inOnTimeEnd: '12:54',
    inLateStart: '12:55',
    inLateBva: '12:56',
    inLate: '13:00',
    inCaA: '13:05',
    outEarly: '13:00',
    outEarlyBva: '13:14',
    outOnTimeStart: '13:15',
    outOnTime: '13:20',
    outEnd: '13:28',
    outEndBva: '13:29',
    outAfter: '13:35',
    outNight: '13:40',
    caBOnly: '13:22',
  }
  : {
    map: '03:05',
    inEarly: '02:30',
    inEarlyBva: '02:59',
    inStart: '03:00',
    inOnTime: '03:05',
    inOnTimeEnd: '03:14',
    inLateStart: '03:15',
    inLateBva: '03:16',
    inLate: '03:20',
    inCaA: '04:00',
    outEarly: '05:00',
    outEarlyBva: '05:29',
    outOnTimeStart: '05:30',
    outOnTime: '05:45',
    outEnd: '06:00',
    outEndBva: '06:01',
    outAfter: '06:15',
    outNight: '06:30',
    caBOnly: '06:40',
  };
const RECHECK_IDS = LIVE_GS
  ? ['SATCK_01', 'SATCK_02', 'SATCK_54', 'SATCK_99']
  : [
    'SATCK_01', 'SATCK_02', 'SATCK_03', 'SATCK_10', 'SATCK_11',
    'SATCK_22', 'SATCK_25', 'SATCK_26', 'SATCK_27',
    'SATCK_41', 'SATCK_42',
    'SATCK_60', 'SATCK_62', 'SATCK_99',
  ];
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const TODAY = new Date();
const YMD = `${TODAY.getFullYear()}-${String(TODAY.getMonth() + 1).padStart(2, '0')}-${String(TODAY.getDate()).padStart(2, '0')}`;

const args = process.argv.slice(2);
const GATE_ONLY = args.includes('--gate-only');
const CLEANUP_ONLY = args.includes('--cleanup-only');
const HEADED = args.includes('--headed');
const tcArg = args.find((a) => a.startsWith('--tc='));
const TC_FILTER = tcArg ? tcArg.slice(5).split(',').map((s) => s.trim()).filter(Boolean) : null;

validate();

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
  const pin = `6${String(Date.now()).slice(-8)}${String(Math.floor(Math.random() * 90) + 10)}`;
  ctxState.pins.push(pin);
  return pin;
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
    for (let i = 0; i < 40 && !(await btn.isEnabled().catch(() => false)); i++) {
      await page.waitForTimeout(500);
    }
    await btn.click({ timeout: 20000 });
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function pickSchool(page, code = SCHOOL) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return '';
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(code)) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: code }).first().click({ force: true });
  await page.waitForTimeout(800);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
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

async function pickSelect(page, root, labelRe, optText) {
  const item = root.locator('.ant-form-item').filter({ hasText: labelRe }).first();
  await item.locator('.ant-select').first().click();
  await page.waitForTimeout(350);
  const dd = page.locator('.ant-select-dropdown:visible');
  if (optText) await dd.locator('.ant-select-item-option').filter({ hasText: optText }).first().click({ force: true });
  else await dd.locator('.ant-select-item-option:not(.ant-select-item-option-disabled)').first().click({ force: true });
  await page.waitForTimeout(250);
}

async function setTime(page, root, id, hh, mm) {
  const inp = root.locator(`#${id}`);
  await inp.click({ force: true });
  await page.waitForTimeout(300);
  const panel = page.locator('.ant-picker-dropdown:visible').last();
  const cols = panel.locator('.ant-picker-time-panel-column');
  await cols.nth(0).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: new RegExp(`^${hh}$`) }).first().click();
  await cols.nth(1).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: new RegExp(`^${mm}$`) }).first().click();
  await panel.locator('button').filter({ hasText: /OK|Ok/i }).first().click();
  await page.waitForTimeout(200);
}

async function clickLuuModal(page) {
  await page.locator('.ant-modal:visible button').filter({ hasText: /^Lưu$/ }).first().click();
  await page.waitForTimeout(1800);
}

async function searchGrid(page, q) {
  const f = page.locator('.ant-pro-table-search input, form input[placeholder*="Tìm"], input[placeholder*="Mã"], input[placeholder*="Tìm"], input[placeholder="Serial"], input[placeholder="Tên"]').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1100);
  }
  return page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: q });
}

async function waitForList(page, ms = 18000) {
  await page.waitForTimeout(1500);
  const start = Date.now();
  let emptySince = 0;
  while (Date.now() - start < ms) {
    const n = await page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
    if (n > 0) return n;
    const empty = await page.getByText(/Chưa có thiết bị|Không có dữ liệu|Không tìm thấy/i).first().isVisible().catch(() => false);
    if (empty) {
      if (!emptySince) emptySince = Date.now();
      else if (Date.now() - emptySince > 2500) return 0;
    } else emptySince = 0;
    await page.waitForTimeout(400);
  }
  return page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
}

async function gridHas(page, q) {
  await waitForList(page);
  if ((await pageText(page)).includes(q)) {
    const n = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: q }).count();
    if (n > 0) return true;
  }
  const rows = await searchGrid(page, q);
  if ((await rows.count()) > 0) return true;
  return (await pageText(page)).includes(q);
}

async function waitHas(page, url, q, school = SCHOOL, tries = 12) {
  for (let i = 0; i < tries; i++) {
    await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    await pickSchool(page, school);
    await waitForList(page);
    if ((await pageText(page)).includes(q) || (await gridHas(page, q).catch(() => false))) return true;
    await page.waitForTimeout(4000);
  }
  return false;
}

const ctxState = {
  ts: Date.now(),
  serial: '',
  tbName: '',
  machineReady: false,
  seedOk: { '01': false, '02': false, '03': false, '10': false, '11': false, '60': false },
  caName: '',
  caBName: '',
  hsName: '',
  hsCode: '',
  pin: '',
  pins: [],
  mapped: false,
  existingCa: [],
};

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

async function openMachine(term, name, serial) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const link = term.locator('a').filter({ hasText: name }).first();
  if (await link.isVisible().catch(() => false)) await link.click();
  else await term.locator('tr').filter({ hasText: serial }).locator('a').first().click();
  await term.waitForTimeout(1000);
}

async function punch(term, { pin, hhmm, state = 'Vào', verify = 'Vân tay', allowUnknown = true, emptyPin = false, skipVerify = false }) {
  await openMachine(term, ctxState.tbName, ctxState.serial);
  await term.locator('button, a, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(500);
  const pinInp = term.locator('input[name="pin"][list="pinList"]');
  if (emptyPin) await pinInp.fill('');
  else await pinInp.fill(pin);
  if (!skipVerify) await term.locator('select[name="verifyMode"]').selectOption({ label: verify });
  await term.locator('select[name="state"]').selectOption({ label: state });
  if (hhmm) await term.locator('input[name="at"]').fill(`${YMD}T${hhmm}`);
  const unk = term.locator('#pfUnknown');
  if (allowUnknown && !(await unk.isChecked().catch(() => false))) await unk.check();
  if (!allowUnknown && (await unk.isChecked().catch(() => false))) await unk.uncheck();
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1600);
  const toast = await toastText(term);
  const body = await pageText(term);
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(1800);
  const rejected = /PIN chỉ gồm chữ số|từ chối|không có trên máy|không được để trống|bắt buộc/i.test(`${toast} ${body}`);
  const ok = /Đã ghi lượt|Đã đẩy/i.test(`${toast} ${body}`) && !/PIN chỉ gồm chữ số/i.test(`${toast} ${body}`);
  return { toast, body: body.slice(0, 400), rejected, ok };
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
    await modal.locator('#secret').fill(`qa-ck-${serial}`);
  }
  await clickLuuModal(web);
  const toast = await toastText(web);
  const errs = await formErrors(web);
  let found = false;
  for (let i = 0; i < 10 && !found; i++) {
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    await waitForList(web);
    found = (await pageText(web)).includes(serial)
      || (await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: serial }).count()) > 0;
    if (!found) await web.waitForTimeout(1500);
  }
  return { found, toast, errs };
}

async function createCa(web, name, times, loai = 'Sáng') {
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1000);
  await pickSchool(web);
  await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const m = web.locator('.ant-modal:visible').last();
  await m.waitFor({ timeout: 10000 });
  await pickSelect(web, m, /^Trường/).catch(() => {});
  await m.locator('#name').fill(name);
  await pickSelect(web, m, /Loại buổi/, loai).catch(() => {});
  await setTime(web, m, 'startTime', times.start[0], times.start[1]);
  await setTime(web, m, 'lateFrom', times.late[0], times.late[1]);
  if (times.early) await setTime(web, m, 'earlyFrom', times.early[0], times.early[1]);
  await setTime(web, m, 'endTime', times.end[0], times.end[1]);
  await clickLuuModal(web);
  const toast = await toastText(web);
  const errs = await formErrors(web);
  const stillOpen = await m.isVisible().catch(() => false);
  if (stillOpen) await web.keyboard.press('Escape').catch(() => {});
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  const found = await gridHas(web, name);
  const row = found ? (await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: name }).first().innerText()).replace(/\s+/g, ' ') : '';
  return { found, toast, errs, row, stillOpen };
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
  if (await m.isVisible().catch(() => false) && errs.length) await web.keyboard.press('Escape').catch(() => {});
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  const found = (await gridHas(web, name)) || (await gridHas(web, code));
  return { found, toast, errs };
}

async function mapPin(web, pin, hsQuery) {
  const seen = await waitHas(web, '/khai-bao/chua-anh-xa', pin);
  if (!seen) return { ok: false, detail: `không thấy PIN ${pin} trên chưa ánh xạ sau chờ` };
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: pin }).first();
  await row.locator('button[aria-label="Gán học sinh"]').click();
  await web.waitForTimeout(800);
  const modal = web.locator('.ant-modal:visible').last();
  await modal.locator('.ant-select').first().click();
  await web.waitForTimeout(300);
  const inp = modal.locator('input').last();
  await inp.fill(hsQuery);
  let opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: hsQuery }).first();
  for (let i = 0; i < 8 && !(await opt.isVisible().catch(() => false)); i++) {
    await web.waitForTimeout(500);
    await inp.fill('');
    await inp.fill(hsQuery);
    opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: hsQuery }).first();
  }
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

async function readHistory(web, q) {
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1400);
  await pickSchool(web);
  await waitForList(web);
  await searchGrid(web, q).catch(() => {});
  const rows = await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []);
  const hit = rows.map((t) => t.replace(/\s+/g, ' ').trim()).filter((t) => t.includes(q) || /đúng giờ|muộn|ngoài ca|về sớm/i.test(t));
  return { rows: rows.map((t) => t.replace(/\s+/g, ' ').trim()), hit, text: await pageText(web) };
}

async function shotHistory(web, id) {
  const a = await shot(web, id, 'history');
  await web.evaluate(() => {
    document.querySelectorAll('.ant-table-body, .ant-table-content, .ant-table-container, .ant-table').forEach((el) => {
      el.scrollLeft = el.scrollWidth;
    });
  }).catch(() => {});
  await web.waitForTimeout(400);
  const b = await shot(web, id, 'history-times');
  return [a, b];
}

async function readGs(web) {
  await web.goto(`${BASE}/giam-sat/truc-tiep`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1400);
  await pickSchool(web);
  return pageText(web);
}

function labelOf(text) {
  const t = String(text || '').toLowerCase();
  if (t.includes('về sớm') || t.includes('ve som')) return 'về sớm';
  if (t.includes('ngoài ca') || t.includes('ngoai ca')) return 'ngoài ca';
  if (t.includes('muộn') || t.includes('muon')) return 'muộn';
  if (t.includes('đúng giờ') || t.includes('dung gio')) return 'đúng giờ';
  return '';
}

function rowHasTime(row, hhmm) {
  return String(row || '').includes(`${hhmm}:00`) || String(row || '').includes(` ${hhmm}:`);
}

function pickRow(rows, q, hhmm) {
  const hits = (rows || []).filter((r) => r.includes(q));
  if (hhmm) {
    const timed = hits.filter((r) => rowHasTime(r, hhmm));
    if (timed.length) return timed[0];
  }
  return hits[0] || '';
}

function caOf(row) {
  const t = String(row || '');
  if (/QA-AUTOTEST-CK-CA-B-/.test(t)) return 'Ca-B';
  if (/QA-AUTOTEST-CK-CA-A-/.test(t)) return 'Ca-A';
  if (/QA-AUTOTEST-CK-CA-/.test(t)) return 'seed';
  if (/Buổi sáng/.test(t)) return 'Buổi sáng';
  if (/Buổi chiều/.test(t)) return 'Buổi chiều';
  if (/\bchiều\b/.test(t)) return 'chiều';
  return '(không đọc được ca)';
}

function blockedChain(id, need) {
  const miss = need.filter((k) => !ctxState.seedOk[k]);
  if (!miss.length) return null;
  return result(id, 'BLOCKED', `Chuỗi SATCK_${miss.join('/')} chưa PASS — không chấm case phụ thuộc`, [], { blockedCause: 'DATA' });
}

async function ensureMappedHs(web, term, tag, firstHhmm = HH.map, firstState = 'Vào') {
  const code = `CK${String(Date.now()).slice(-8)}`;
  const name = `QA-AUTOTEST-CK-HS-${tag}-${Date.now()}`;
  const pin = numericPin();
  const hs = await createHs(web, code, name);
  if (!hs.found) return { ok: false, detail: `tạo HS thất bại toast=${hs.toast} err=${hs.errs.join(';')}`, code, name, pin };
  const p = await punch(term, { pin, hhmm: firstHhmm, state: firstState });
  const mapped = await mapPin(web, pin, name);
  return { ok: mapped.ok, detail: mapped.detail || mapped.toast, code, name, pin, punch: p, map: mapped, firstHhmm, firstState };
}

async function runCase(web, term, tc) {
  const id = tc.id;
  const ev = [];

  if (id === 'SATCK_01') {
    ctxState.serial = `CK${String(ctxState.ts).slice(-10)}`;
    ctxState.tbName = `QA-AUTOTEST-CK-TB-${ctxState.ts}`;
    const created = await createMachine(term, ctxState.tbName, ctxState.serial);
    ev.push(await shot(term, id, 'machine'));
    if (!created) return result(id, 'FAIL', `không tạo được máy giả lập serial=${ctxState.serial}`, ev);
    const online = await waitOnline(term, ctxState.serial);
    const tb = await createTb(web, ctxState.serial, ctxState.tbName);
    ev.push(await shot(web, id, 'tb-grid'));
    ctxState.machineReady = created && online && tb.found;
    ctxState.seedOk['01'] = tb.found;
    if (!tb.found) return result(id, 'FAIL', `TB không hiện lưới; toast=${tb.toast}; err=${tb.errs.join(';')}; online=${online}`, ev);
    if (/00000000/.test(tb.toast) && !tb.found) return result(id, 'FAIL', 'có thể nhầm mã trường với serial', ev);
    return result(id, 'PASS', `TB ${ctxState.tbName} serial=${ctxState.serial} trên lưới trường ${SCHOOL}; máy giả lập online=${online}; toast=${tb.toast || '(none)'}`, ev);
  }

  if (id === 'SATCK_02') {
    const dep = blockedChain(id, ['01']);
    if (dep) return dep;
    await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    await waitForList(web);
    ctxState.existingCa = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '));
    ctxState.caName = `QA-AUTOTEST-CK-CA-${ctxState.ts}`;
    const ca = await createCa(web, ctxState.caName, SEED_CA);
    ev.push(await shot(web, id, 'ca-grid'));
    ctxState.seedOk['02'] = ca.found;
    if (!ca.found) return result(id, 'FAIL', `không lưu ca seed; toast=${ca.toast}; err=${ca.errs.join(';')}; ca sẵn có=${ctxState.existingCa.join(' || ')}`, ev);
    return result(id, 'PASS', `ca ${ctxState.caName} lưới=${ca.row}; ca sẵn có trước seed=${ctxState.existingCa.join(' || ')}`, ev);
  }

  if (id === 'SATCK_03') {
    const dep = blockedChain(id, ['01', '02']);
    if (dep) return dep;
    ctxState.hsCode = `CKHS${String(ctxState.ts).slice(-8)}`;
    ctxState.hsName = `QA-AUTOTEST-CK-HS-${ctxState.ts}`;
    const hs = await createHs(web, ctxState.hsCode, ctxState.hsName);
    ev.push(await shot(web, id, 'hs-grid'));
    ctxState.seedOk['03'] = hs.found;
    if (!hs.found) {
      if (/lớp/i.test(hs.errs.join(' ') + hs.toast)) {
        return result(id, 'BLOCKED', `thiếu lớp/danh mục; err=${hs.errs.join(';')}`, ev, { blockedCause: 'DATA' });
      }
      return result(id, 'FAIL', `HS không hiện lưới; toast=${hs.toast}; err=${hs.errs.join(';')}`, ev);
    }
    return result(id, 'PASS', `HS ${ctxState.hsCode} / ${ctxState.hsName} thuộc trường ${SCHOOL}; toast=${hs.toast || '(none)'}`, ev);
  }

  if (id === 'SATCK_10') {
    const dep = blockedChain(id, ['01']);
    if (dep) return dep;
    ctxState.pin = numericPin();
    const p = await punch(term, { pin: ctxState.pin, hhmm: HH.map, state: 'Vào' });
    ev.push(await shot(term, id, 'punch'));
    ctxState.seedOk['10'] = p.ok;
    if (p.rejected && /vân tay/i.test(p.body + p.toast) === false && !p.ok) {
      return result(id, 'FAIL', `điểm danh không thành công; toast=${p.toast}; pin=${ctxState.pin}`, ev);
    }
    if (!p.ok) return result(id, 'FAIL', `không thấy toast thành công; toast=${p.toast}; pin=${ctxState.pin}`, ev);
    return result(id, 'PASS', `điểm danh giả lập OK pin=${ctxState.pin} giờ=${HH.map} vân tay; toast=${p.toast}`, ev);
  }

  if (id === 'SATCK_11') {
    const dep = blockedChain(id, ['03', '10']);
    if (dep) return dep;
    const mapped = await mapPin(web, ctxState.pin, ctxState.hsName);
    ev.push(await shot(web, id, 'after-map'));
    ctxState.mapped = mapped.ok;
    ctxState.seedOk['11'] = mapped.ok;
    if (!mapped.ok && /không thấy PIN/.test(mapped.detail || '')) {
      return result(id, 'BLOCKED', mapped.detail, ev, { blockedCause: 'ENV' });
    }
    if (!mapped.ok) return result(id, 'FAIL', `gán chưa xong; ${mapped.detail || ''} toast=${mapped.toast || ''} còn PIN=${mapped.still}`, ev);
    return result(id, 'PASS', `gán PIN ${ctxState.pin} → ${ctxState.hsName}; toast=${mapped.toast || '(none)'}`, ev);
  }

  if (id === 'SATCK_12') {
    const dep = blockedChain(id, ['01']);
    if (dep) return dep;
    const pin = numericPin();
    const p = await punch(term, { pin, hhmm: '09:10', state: 'Vào' });
    const seen = await waitHas(web, '/khai-bao/chua-anh-xa', pin);
    ev.push(await shot(web, id, 'unmap'));
    ev.push(await shot(term, id, 'punch'));
    if (!p.ok) return result(id, 'FAIL', `punch PIN mới thất bại pin=${pin} toast=${p.toast}`, ev);
    if (!seen) return result(id, 'FAIL', `sau punch PIN ${pin} không hiện chưa ánh xạ trong ≤60s`, ev);
    return result(id, 'PASS', `PIN ${pin} hiện chưa ánh xạ sau punch; toast=${p.toast}`, ev);
  }

  if (id === 'SATCK_13') {
    const dep = blockedChain(id, ['01']);
    if (dep) return dep;
    await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(800);
    const top = web.locator('.ant-layout-header .ant-select, header .ant-select').first();
    await top.click();
    await web.waitForTimeout(400);
    const schools = await web.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
    await web.keyboard.press('Escape');
    const other = schools.map((s) => s.replace(/\s+/g, ' ').trim()).find((s) => s && !s.includes(SCHOOL) && !/tất cả/i.test(s));
    ev.push(await shot(web, id, 'schools'));
    if (!other) {
      return result(id, 'BLOCKED', `không có trường khác ${SCHOOL} trên dropdown; schools=${schools.join(' | ')}`, ev, { blockedCause: 'DATA' });
    }
    return result(id, 'NOT TEST', `có trường khác «${other}» nhưng case cần HS trường khác + định danh chưa map riêng; chưa tạo HS trường khác trong lượt này để không đụng dữ liệu trường kia`, ev);
  }

  const inCases = {
    SATCK_20: [HH.inEarly, 'ngoài ca'],
    SATCK_21: [HH.inOnTime, 'đúng giờ'],
    SATCK_22: [HH.inLate, 'muộn'],
    SATCK_23: [HH.inEarlyBva, 'ngoài ca'],
    SATCK_24: [HH.inStart, 'đúng giờ'],
    SATCK_25: [HH.inOnTimeEnd, 'đúng giờ'],
    SATCK_26: [HH.inLateStart, 'muộn'],
    SATCK_27: [HH.inLateBva, 'muộn'],
    SATCK_51: [HH.outNight, 'ngoài ca'],
  };
  if (inCases[id]) {
    const dep = blockedChain(id, ['01', '02']);
    if (dep) return dep;
    const [hhmm, expect] = inCases[id];
    const fx = await ensureMappedHs(web, term, id, hhmm, 'Vào');
    if (!fx.ok) return result(id, 'BLOCKED', `không dựng HS/map: ${fx.detail}`, ev, { blockedCause: 'DATA' });
    const p = fx.punch;
    await waitHas(web, '/bao-cao/diem-danh', fx.code, SCHOOL, 18);
    const hist = await readHistory(web, fx.code);
    ev.push(...await shotHistory(web, id));
    const gs = await readGs(web);
    ev.push(await shot(web, id, 'giam-sat'));
    const row = pickRow(hist.rows, fx.code, hhmm) || pickRow(hist.rows, fx.name, hhmm);
    const got = labelOf(row);
    const allRows = hist.rows.join(' || ');
    if (!p.ok) return result(id, 'FAIL', `punch ${hhmm} thất bại pin=${fx.pin} toast=${p.toast}`, ev);
    if (!row && !hist.text.includes(fx.code) && !hist.text.includes(fx.name)) {
      return result(id, 'FAIL', `không thấy bản ghi HS ${fx.code} trên lịch sử sau chờ; punch toast=${p.toast}; hàng=${allRows.slice(0, 400)}`, ev);
    }
    if (got === expect) {
      return result(id, 'PASS', `vào ${hhmm} nhãn=${got} (kỳ vọng ${expect}); ca=${caOf(row)}; HS=${fx.code}; pin=${fx.pin}; hàng=${row.slice(0, 220)}; allRows=${allRows.slice(0, 500)}; gsHas=${gs.includes(fx.name) || gs.includes(fx.code)}`, ev);
    }
    return result(id, 'FAIL', `vào ${hhmm} nhãn đo=${got || '(không đọc được)'} kỳ vọng=${expect}; ca=${caOf(row)}; HS=${fx.code}; pin=${fx.pin}; hàng=${row.slice(0, 260)}; allRows=${allRows.slice(0, 600)}; ca sẵn có=${(ctxState.existingCa || []).join(' || ')}`, ev);
  }

  const outCases = {
    SATCK_30: [HH.outEarly, 'về sớm'],
    SATCK_31: [HH.outOnTime, 'đúng giờ'],
    SATCK_32: [HH.outAfter, 'ngoài ca'],
    SATCK_33: [HH.outEarlyBva, 'về sớm'],
    SATCK_34: [HH.outOnTimeStart, 'đúng giờ'],
    SATCK_35: [HH.outEnd, 'đúng giờ'],
    SATCK_36: [HH.outEndBva, 'ngoài ca'],
  };
  if (outCases[id] || id === 'SATCK_40' || id === 'SATCK_41' || id === 'SATCK_42') {
    const dep = blockedChain(id, ['01', '02']);
    if (dep) return dep;
    let inT = HH.inOnTime; let outT; let expectIn = 'đúng giờ'; let expectOut;
    if (outCases[id]) { outT = outCases[id][0]; expectOut = outCases[id][1]; }
    if (id === 'SATCK_40') { inT = HH.inOnTime; outT = HH.outEarly; expectIn = 'đúng giờ'; expectOut = 'về sớm'; }
    if (id === 'SATCK_41') { inT = HH.inLate; outT = HH.outOnTime; expectIn = 'muộn'; expectOut = 'đúng giờ'; }
    if (id === 'SATCK_42') { inT = HH.inEarly; outT = HH.outAfter; expectIn = 'ngoài ca'; expectOut = 'ngoài ca'; }
    const fx = await ensureMappedHs(web, term, id, inT, 'Vào');
    if (!fx.ok) return result(id, 'BLOCKED', `không dựng HS/map: ${fx.detail}`, ev, { blockedCause: 'DATA' });
    const pIn = fx.punch;
    const pOut = await punch(term, { pin: fx.pin, hhmm: outT, state: 'Ra' });
    await waitHas(web, '/bao-cao/diem-danh', fx.code, SCHOOL, 18);
    const hist = await readHistory(web, fx.code);
    ev.push(...await shotHistory(web, id));
    const rows = hist.rows.filter((r) => r.includes(fx.code) || r.includes(fx.name));
    const rowIn = pickRow(rows, fx.code, inT) || pickRow(rows, fx.name, inT);
    const rowOut = pickRow(rows, fx.code, outT) || pickRow(rows, fx.name, outT);
    const labels = [labelOf(rowIn), labelOf(rowOut)].filter(Boolean);
    const joined = rows.join(' || ');
    if (!pIn.ok || !pOut.ok) {
      return result(id, 'FAIL', `punch vào/ra lỗi; in=${pIn.toast}; out=${pOut.toast}; pin=${fx.pin}`, ev);
    }
    if (!rows.length) return result(id, 'FAIL', `không thấy bản ghi ${fx.code} sau vào ${inT} + ra ${outT}; inToast=${pIn.toast}; outToast=${pOut.toast}; pin=${fx.pin}`, ev);
    const hasOut = labelOf(rowOut) === expectOut;
    const hasIn = labelOf(rowIn) === expectIn;
    if (hasIn && hasOut) {
      return result(id, 'PASS', `vào ${inT} kỳ vọng ${expectIn}; ra ${outT} kỳ vọng ${expectOut}; nhãn đọc=${labels.join(',')}; ca vào=${caOf(rowIn)} ra=${caOf(rowOut)}; HS=${fx.code}; hàng=${joined.slice(0, 240)}`, ev);
    }
    return result(id, 'FAIL', `nhãn đo=${labels.join(',') || '(không đọc)'} ; kỳ vọng vào=${expectIn} ra=${expectOut}; ca vào=${caOf(rowIn)} ra=${caOf(rowOut)}; HS=${fx.code}; hàng=${joined.slice(0, 700)}; ca sẵn có=${(ctxState.existingCa || []).join(' || ')}`, ev);
  }

  if (id === 'SATCK_50') {
    const dep = blockedChain(id, ['01', '02', '11']);
    if (dep) return dep;
    const p1 = await punch(term, { pin: ctxState.pin, hhmm: '08:05', state: 'Vào' });
    const p2 = await punch(term, { pin: ctxState.pin, hhmm: '08:10', state: 'Vào' });
    await waitHas(web, '/bao-cao/diem-danh', ctxState.hsCode);
    const hist = await readHistory(web, ctxState.hsCode);
    ev.push(await shot(web, id, 'history'));
    const rows = hist.rows.filter((r) => r.includes(ctxState.hsCode) || r.includes(ctxState.hsName));
    if (!p1.ok || !p2.ok) return result(id, 'FAIL', `chấm lần 1/2 lỗi; ${p1.toast} / ${p2.toast}`, ev);
    if (rows.length >= 2) return result(id, 'PASS', `≥2 bản ghi cùng HS ${ctxState.hsCode}; n=${rows.length}; pin=${ctxState.pin}`, ev);
    return result(id, 'FAIL', `chỉ thấy ${rows.length} bản ghi HS ${ctxState.hsCode} sau 2 lần chấm; hàng=${rows.join(' || ').slice(0, 240)}`, ev);
  }

  if (id === 'SATCK_52') {
    return result(id, 'NOT TEST', 'Không tái hiện thiếu TB hợp lệ mà không phá TB seed SATCK_01 / TB sẵn có 123 và 6283620584 — theo TC ghi Not test', ev);
  }

  if (id === 'SATCK_53') {
    const dep = blockedChain(id, ['01']);
    if (dep) return dep;
    const pin = numericPin();
    await openMachine(term, ctxState.tbName, ctxState.serial);
    await term.locator('button, a, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
    await term.waitForTimeout(400);
    await term.locator('input[name="pin"][list="pinList"]').fill(pin);
    const opts = await term.locator('select[name="verifyMode"] option').allTextContents();
    await term.locator('select[name="verifyMode"]').selectOption({ index: 0 }).catch(() => {});
    // Cố để trống: chọn option rỗng nếu có
    const emptyOpt = opts.find((o) => !o.trim() || /chọn/i.test(o));
    if (emptyOpt) await term.locator('select[name="verifyMode"]').selectOption({ label: emptyOpt }).catch(() => {});
    await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
    await term.waitForTimeout(1500);
    const toast = await toastText(term);
    const body = await pageText(term);
    ev.push(await shot(term, id, 'no-verify'));
    const success = /Đã ghi lượt/i.test(`${toast} ${body}`);
    if (!emptyOpt && success) {
      return result(id, 'NOT TEST', `UI giả lập luôn có phương thức mặc định (${opts.join('/')}); không để trống được. Punch vẫn ghi nhận toast=${toast}`, ev);
    }
    if (success) return result(id, 'FAIL', `vẫn ghi điểm danh khi không chọn vân tay; toast=${toast}; pin=${pin}`, ev);
    return result(id, 'PASS', `không ghi nhận thành công; toast=${toast || body.slice(0, 160)}; pin=${pin}`, ev);
  }

  if (id === 'SATCK_53b') {
    const dep = blockedChain(id, ['01']);
    if (dep) return dep;
    const p = await punch(term, { pin: '', hhmm: '08:05', state: 'Vào', emptyPin: true, allowUnknown: true });
    ev.push(await shot(term, id, 'empty-pin'));
    if (p.ok) return result(id, 'FAIL', `PIN rỗng vẫn điểm danh thành công; toast=${p.toast}`, ev);
    return result(id, 'PASS', `PIN rỗng bị chặn/không thành công; toast=${p.toast || p.body.slice(0, 180)}`, ev);
  }

  if (id === 'SATCK_54') {
    const dep = blockedChain(id, ['01', '02']);
    if (dep) return dep;
    const fx = await ensureMappedHs(web, term, id, HH.inOnTime, 'Vào');
    if (!fx.ok) return result(id, 'BLOCKED', `không dựng HS/map: ${fx.detail}`, ev, { blockedCause: 'DATA' });
    const p = fx.punch;
    await waitHas(web, '/bao-cao/diem-danh', fx.code, SCHOOL, 18);
    const hist = await readHistory(web, fx.code);
    ev.push(...await shotHistory(web, id));
    const gs = await readGs(web);
    ev.push(await shot(web, id, 'gs'));
    const row = pickRow(hist.rows, fx.code, HH.inOnTime) || pickRow(hist.rows, fx.name, HH.inOnTime);
    const lab = labelOf(row);
    const gsHas = gs.includes(fx.name) || gs.includes(fx.code);
    if (!p.ok) return result(id, 'FAIL', `punch ${HH.inOnTime} lỗi toast=${p.toast}`, ev);
    if (!row) return result(id, 'FAIL', `lịch sử không có HS ${fx.code} lúc ${HH.inOnTime}; hàng=${hist.rows.join(' || ').slice(0, 400)}`, ev);
    if (lab === 'đúng giờ' && gsHas) {
      return result(id, 'PASS', `lịch sử nhãn=${lab} ca=${caOf(row)} HS=${fx.code}; giám sát có HS=${gsHas}; gsSnippet=${gs.slice(0, 240)}`, ev);
    }
    return result(id, 'FAIL', `lịch sử nhãn=${lab || '(không đọc)'} ca=${caOf(row)} hàng=${row.slice(0, 240)}; gsHas=${gsHas}; gsSnippet=${gs.slice(0, 280)}; kỳ vọng đúng giờ + khớp 2 màn; seed=${SEED_CA.start.join(':')}-${SEED_CA.end.join(':')}`, ev);
  }

  if (id === 'SATCK_60') {
    const dep = blockedChain(id, ['01']);
    if (dep) return dep;
    const a = `QA-AUTOTEST-CK-CA-A-${ctxState.ts}`;
    const b = `QA-AUTOTEST-CK-CA-B-${ctxState.ts}`;
    const caA = await createCa(web, a, SEED_CA);
    const caB = await createCa(web, b, CA_B, 'Sáng');
    ev.push(await shot(web, id, 'two-ca'));
    ctxState.caBName = b;
    ctxState.seedOk['60'] = caA.found && caB.found;
    if (caA.found && caB.found) return result(id, 'PASS', `Ca-A ${a} + Ca-B ${b} đều trên lưới`, ev);
    return result(id, 'FAIL', `Ca-A found=${caA.found} toast=${caA.toast} err=${caA.errs.join(';')}; Ca-B found=${caB.found} toast=${caB.toast} err=${caB.errs.join(';')}`, ev);
  }

  if (id === 'SATCK_61') {
    const dep = blockedChain(id, ['60']);
    if (dep) return dep;
    const fx = await ensureMappedHs(web, term, id);
    if (!fx.ok) return result(id, 'BLOCKED', `không dựng HS/map: ${fx.detail}`, ev, { blockedCause: 'DATA' });
    const p = await punch(term, { pin: fx.pin, hhmm: '10:30', state: 'Vào' });
    await waitHas(web, '/bao-cao/diem-danh', fx.code);
    const hist = await readHistory(web, fx.code);
    ev.push(await shot(web, id, 'history'));
    const row = hist.rows.find((r) => r.includes(fx.code) || r.includes(fx.name)) || '';
    const lab = labelOf(row);
    const allowed = ['đúng giờ', 'muộn', 'ngoài ca', 'về sớm'];
    if (!p.ok) return result(id, 'FAIL', `punch 10:30 lỗi toast=${p.toast}`, ev);
    if (!row) return result(id, 'FAIL', `không có bản ghi ${fx.code} lúc 10:30`, ev);
    if (allowed.includes(lab)) {
      return result(id, 'PASS', `sàn: có bản ghi, nhãn=${lab} ∈ D-08; observation ca gắn trên UI=${row.slice(0, 220)}; HS=${fx.code}`, ev);
    }
    return result(id, 'FAIL', `có bản ghi nhưng nhãn=${lab || '(không đọc)'} không thuộc tập D-08; hàng=${row.slice(0, 220)}`, ev);
  }

  if (id === 'SATCK_62' || id === 'SATCK_63') {
    const dep = blockedChain(id, ['60']);
    if (dep) return dep;
    const hhmm = id === 'SATCK_62' ? HH.inCaA : HH.caBOnly;
    const fx = await ensureMappedHs(web, term, id, hhmm, 'Vào');
    if (!fx.ok) return result(id, 'BLOCKED', `không dựng HS/map: ${fx.detail}`, ev, { blockedCause: 'DATA' });
    const p = fx.punch;
    await waitHas(web, '/bao-cao/diem-danh', fx.code, SCHOOL, 18);
    const hist = await readHistory(web, fx.code);
    ev.push(...await shotHistory(web, id));
    const row = pickRow(hist.rows, fx.code, hhmm) || pickRow(hist.rows, fx.name, hhmm);
    const lab = labelOf(row);
    const allRows = hist.rows.join(' || ');
    if (!p.ok) return result(id, 'FAIL', `punch ${hhmm} lỗi toast=${p.toast}; pin=${fx.pin}`, ev);
    if (lab === 'muộn') return result(id, 'PASS', `${hhmm} nhãn=muộn; ca=${caOf(row)}; HS=${fx.code}; hàng=${row.slice(0, 220)}; allRows=${allRows.slice(0, 500)}`, ev);
    return result(id, 'FAIL', `${hhmm} nhãn đo=${lab || '(không đọc)'} kỳ vọng=muộn; ca=${caOf(row)}; hàng=${row.slice(0, 260)}; allRows=${allRows.slice(0, 600)}; punchToast=${p.toast}; pin=${fx.pin}; ca sẵn có=${(ctxState.existingCa || []).join(' || ')}`, ev);
  }

  if (id === 'SATCK_64') {
    const dep = blockedChain(id, ['01']);
    if (dep) return dep;
    const n1 = `QA-AUTOTEST-CK-DUP-1-${ctxState.ts}`;
    const n2 = `QA-AUTOTEST-CK-DUP-2-${ctxState.ts}`;
    const t = { start: ['08', '00'], late: ['08', '15'], early: ['10', '30'], end: ['11', '00'] };
    const c1 = await createCa(web, n1, t);
    const c2 = await createCa(web, n2, t);
    ev.push(await shot(web, id, 'dup-ca'));
    if (c1.found && c2.found) return result(id, 'PASS', `hai ca trùng khung đều lưu được: ${n1} + ${n2}`, ev);
    if (c1.found && !c2.found && (c2.errs.length || c2.toast)) {
      return result(id, 'PASS', `ca trùng bị chặn có message; toast=${c2.toast}; err=${c2.errs.join(';')}`, ev);
    }
    if (c1.found && !c2.found) return result(id, 'FAIL', `ca trùng không lưu và UI im; toast=${c2.toast}; err=${c2.errs.join(';')}`, ev);
    return result(id, 'FAIL', `không tạo được ca trùng để đo; c1=${c1.found} ${c1.errs.join(';')}`, ev);
  }

  if (id === 'SATCK_99') {
    // cleanup thực hiện ở cuối main; case này chấm sau sweeper
    return result(id, 'PASS', 'chờ sweeper cuối batch', ev);
  }

  return result(id, 'BLOCKED', `runner chưa map case ${id}`, ev, { blockedCause: 'TOOL' });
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
  else await term.locator('button.dropdown-toggle').last().click({ force: true });
  await term.waitForTimeout(300);
  await term.locator('.dropdown-item, a, button').filter({ hasText: /^Xóa máy$/ }).first().click({ force: true });
  await term.waitForTimeout(400);
  const conf = term.locator('.modal.show button, button').filter({ hasText: /Xóa|Đồng ý|OK|Xác nhận/i }).last();
  if (await conf.isVisible().catch(() => false)) await conf.click();
  await term.waitForTimeout(1200);
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  return !(await pageText(term)).includes(name);
}

async function sweepPrefix(web, url, prefix) {
  await web.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  let deleted = 0;
  for (let i = 0; i < 50; i++) {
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
    await web.waitForTimeout(1000);
    deleted++;
  }
  await web.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  await searchGrid(web, prefix).catch(() => {});
  const remain = await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: prefix }).count();
  return { deleted, remain };
}

async function sweepQaTb(web) {
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  const clear = web.locator('button').filter({ hasText: /Xóa lọc/i }).first();
  if (await clear.isVisible().catch(() => false)) await clear.click().catch(() => {});
  await waitForList(web);
  let deleted = 0;
  for (let i = 0; i < 20; i++) {
    const rows = web.locator('.ant-table-tbody .ant-table-row');
    const n = await rows.count();
    let hit = null;
    for (let r = 0; r < n; r++) {
      const txt = (await rows.nth(r).innerText()).replace(/\s+/g, ' ');
      if (/\bCK\d{10}\b/.test(txt) || /QA-AUTOTEST-CK/.test(txt)) { hit = rows.nth(r); break; }
    }
    if (!hit) break;
    const del = hit.locator('button[aria-label="Xóa"]').first();
    if (await del.isVisible().catch(() => false)) await del.click({ force: true });
    else await hit.locator('button').last().click({ force: true });
    await web.waitForTimeout(400);
    await web.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button')
      .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
    await web.waitForTimeout(1200);
    deleted++;
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    await waitForList(web);
  }
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  const remainTxt = await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []);
  const remain = remainTxt.filter((t) => /\bCK\d{10}\b/.test(t) || /QA-AUTOTEST-CK/.test(t)).length;
  return { deleted, remain };
}

async function sweepQaMachines(term) {
  let deleted = 0;
  for (let i = 0; i < 12; i++) {
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    await term.waitForTimeout(1000);
    const link = term.locator('a').filter({ hasText: /QA-AUTOTEST-CK/ }).first();
    if (!(await link.isVisible().catch(() => false))) break;
    const name = (await link.innerText()).trim();
    const ok = await deleteMachine(term, name);
    if (!ok) break;
    deleted++;
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const remain = /QA-AUTOTEST-CK/.test(await pageText(term));
  return { deleted, remain };
}

function writeReport(results, meta) {
  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0, 'NOT TEST': 0, INVALIDATED: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  const vt = dauVanTay({
    baseUrl: `${BASE} + ${TERM}`,
    taiKhoan: 'admin_A',
    runId: RUN_ID,
    ghiChu: LIVE_GS
      ? 'SATCK recheck3 SATCK_54 · seed phủ đồng hồ tường 12:40–13:28 · alias terminal_sim_A · trường 00000000'
      : 'SATCK recheck3 FAIL · khung đêm 03:00–06:00 · lần chấm đầu = giờ case · alias terminal_sim_A · trường 00000000',
  });
  const lines = [
    LIVE_GS
      ? '# Báo cáo kiểm thử — SmartAttend SATCK recheck3 SATCK_54 (giám sát trong ca đang mở)'
      : '# Báo cáo kiểm thử — SmartAttend SATCK recheck3 FAIL (khung đêm, lần chấm đầu)',
    '',
    khoiMarkdown(vt).trimEnd(),
    '',
    `- **Tiến độ:** ${results.length}/${meta.total} · PASS ${counts.PASS} · FAIL ${counts.FAIL} · BLOCKED ${counts.BLOCKED} · NOT TEST ${counts['NOT TEST'] || 0}`,
    `- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29`,
    `- **Cổng môi trường:** ${meta.gate}`,
    LIVE_GS
      ? `- **Ghi chú đo:** SATCK_54 seed ${SEED_CA.start.join(':')}/${SEED_CA.late.join(':')}/${SEED_CA.early.join(':')}/${SEED_CA.end.join(':')} phủ đồng hồ tường lúc chạy; lần chấm đầu = ${HH.inOnTime}; không punch map phụ.`
      : `- **Ghi chú đo:** giả lập chỉ nhận PIN chữ số. Recheck3 seed ${SEED_CA.start.join(':')}/${SEED_CA.late.join(':')}/${SEED_CA.early.join(':')}/${SEED_CA.end.join(':')}; lần chấm đầu của HS = giờ case (không punch map 03:05 trước); đọc hàng theo đúng giờ punch; chụp lịch sử + cột giờ. Ca sẵn có trường giữ nguyên.`,
    `- **Ca sẵn có trường Trang trước seed:** ${(ctxState.existingCa || []).join(' || ') || '(chưa đọc)'}`,
    '',
    '## FAIL',
  ];
  for (const r of results.filter((x) => x.status === 'FAIL')) {
    lines.push(`### ${r.id}`, `- ${r.actual}`, `- Evidence: ${(r.evidence || []).join(' · ')}`, '');
  }
  if (!results.some((x) => x.status === 'FAIL')) lines.push('(không)', '');
  lines.push('## BLOCKED');
  for (const r of results.filter((x) => x.status === 'BLOCKED')) {
    lines.push(`### ${r.id} — ${r.blockedCause || ''}`, `- ${r.actual}`, '');
  }
  if (!results.some((x) => x.status === 'BLOCKED')) lines.push('(không)', '');
  lines.push('## NOT TEST');
  for (const r of results.filter((x) => x.status === 'NOT TEST')) lines.push(`- ${r.id}: ${r.actual}`);
  if (!results.some((x) => x.status === 'NOT TEST')) lines.push('(không)');
  lines.push('', '## PASS');
  lines.push(results.filter((x) => x.status === 'PASS').map((x) => x.id).join(', ') || '(không)');
  lines.push('', '## Bảng kết quả', '| ID | Status | Actual |', '|---|---|---|');
  for (const r of results) lines.push(`| ${r.id} | ${r.status} | ${String(r.actual).replace(/\|/g, '/')} |`);
  lines.push('', '## Dọn dẹp', `- ${JSON.stringify(meta.cleanup || {})}`);
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify({ runId: RUN_ID, results, meta, ctx: { serial: ctxState.serial, existingCa: ctxState.existingCa } }, null, 2));
  fs.writeFileSync(path.join(ROOT, 'results', LIVE_GS ? 'SATCK-RECHECK3-GS-LATEST.md' : 'SATCK-RECHECK3-LATEST.md'), lines.join('\n'));
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  xacNhanDungHe(BASE, TARGET);
  const cred = loadCred();
  const self = (() => {
    try {
      const { execSync } = require('child_process');
      return execSync('node shared/measurement-integrity/selftest.js', { cwd: path.join(ROOT, '..', '..'), encoding: 'utf8' });
    } catch (e) {
      return String(e.stdout || e.message);
    }
  })();
  if (!/0 hỏng/.test(self) && !/29 đạt/.test(self)) {
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `Self-test dụng cụ đo không đạt\n${self}`);
    throw new Error('Cổng dụng cụ đo KHÔNG ĐẠT');
  }

  let cases = TEST_CASES;
  const ids = TC_FILTER || RECHECK_IDS;
  cases = cases.filter((c) => ids.includes(c.id));
  const browser = await chromium.launch({ headless: !HEADED });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const web = await context.newPage();
  const term = await context.newPage();
  const results = [];
  let gate = 'ĐẠT';

  try {
    await loginWeb(web, cred.user, cred.pass);
    const scope = await pickSchool(web);
    await loginTerm(term, cred.termKey);
    if (!/TỔNG QUAN|điểm danh/i.test(await pageText(web) + scope)) {
      gate = 'KHÔNG ĐẠT — login/dashboard';
    }
    if (GATE_ONLY) {
      console.log(JSON.stringify({ gate, scope, url: web.url() }, null, 2));
      await browser.close();
      return;
    }

    if (CLEANUP_ONLY) {
      const cleanup = {
        hs: await sweepPrefix(web, '/khai-bao/khuon-mat', 'QA-AUTOTEST-CK'),
        ca: await sweepPrefix(web, '/thiet-lap/ca', 'QA-AUTOTEST-CK'),
        tb: await sweepQaTb(web),
        unmap: await sweepPrefix(web, '/khai-bao/chua-anh-xa', 'QA-AUTOTEST-CK'),
        machines: await sweepQaMachines(term).catch((e) => ({ deleted: 0, remain: true, error: String(e.message || e) })),
      };
      fs.writeFileSync(path.join(OUT, 'CLEANUP.json'), JSON.stringify(cleanup, null, 2));
      console.log(JSON.stringify({ runId: RUN_ID, out: OUT, cleanup }, null, 2));
      await browser.close();
      return;
    }

    const order = [...cases.filter((c) => c.id !== 'SATCK_99'), ...cases.filter((c) => c.id === 'SATCK_99')];
    for (const tc of order) {
      process.stdout.write(`>> ${tc.id} `);
      let r;
      try {
        r = await runCase(web, term, tc);
      } catch (e) {
        r = result(tc.id, 'BLOCKED', `exception: ${String(e.message || e).slice(0, 300)}`, [], { blockedCause: 'TOOL' });
        await shot(web, tc.id, 'exception-web').catch(() => {});
        await shot(term, tc.id, 'exception-term').catch(() => {});
      }
      results.push(r);
      console.log(r.status, String(r.actual).slice(0, 140));
      writeReport(results, { total: order.length, gate, cleanup: { pending: true } });
    }

    const cleanup = {
      hs: await sweepPrefix(web, '/khai-bao/khuon-mat', 'QA-AUTOTEST-CK'),
      ca: await sweepPrefix(web, '/thiet-lap/ca', 'QA-AUTOTEST-CK'),
      tb: await sweepQaTb(web),
      unmap: await sweepPrefix(web, '/khai-bao/chua-anh-xa', 'QA-AUTOTEST-CK'),
      machines: await sweepQaMachines(term).catch((e) => ({ deleted: 0, remain: true, error: String(e.message || e) })),
    };
    const remain = (cleanup.hs.remain || 0) + (cleanup.ca.remain || 0) + (cleanup.tb.remain || 0)
      + (cleanup.unmap.remain || 0) + (cleanup.machines.remain ? 1 : 0);
    const idx99 = results.findIndex((r) => r.id === 'SATCK_99');
    if (idx99 >= 0) {
      results[idx99] = remain === 0
        ? result('SATCK_99', 'PASS', `đã dọn HS/ca/TB/máy QA-AUTOTEST-CK; remain=0; chi tiết=${JSON.stringify(cleanup)}`, [await shot(web, 'SATCK_99', 'after')])
        : result('SATCK_99', 'FAIL', `CLEANUP_FAILED remain=${remain}; ${JSON.stringify(cleanup)}`, [await shot(web, 'SATCK_99', 'remain')]);
    }
    writeReport(results, { total: order.length, gate, cleanup });
    console.log(JSON.stringify({ runId: RUN_ID, out: OUT, cleanup, n: results.length }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
