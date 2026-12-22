/**
 * Recheck SATCK_54 + chữ thật trên Giám sát sĩ số + số bản ghi từng case FAIL.
 * Ca sẵn có trường giữ nguyên. Không seed ca mới.
 * node projects/SmartAttend/automation/recheck-satck54-gs-records.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { execSync } from 'child_process';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const PREFIX = 'QA-AUTOTEST-CK';
const RUN_ID = `recheck-satck54-gs-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

const FAIL_CODES = [
  { id: 'R01', code: 'MS41385090', date: '2026-11-27' },
  { id: 'M02', code: 'MS41780814', date: '2026-11-17' },
  { id: 'M03', code: 'MS41816593', date: '2026-11-16' },
  { id: 'M04', code: 'MS41851665', date: '2026-11-13' },
  { id: 'Q06', code: 'MS42593836', date: '2026-10-21' },
  { id: 'Q07', code: 'MS42649490', date: '2026-12-22' },
  { id: 'Q08', code: 'MS42678078', date: '2026-12-23' },
  { id: 'Q09', code: 'MS42707083', date: '2027-01-01' },
  { id: 'Q10', code: 'MS42735668', date: '2027-01-04' },
];

const ctx = { ts: Date.now(), serial: '', tbName: '', pins: [] };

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
function dmy(ymd) {
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}
function todayYmd() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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
  return { toast, body: body.slice(0, 500), ok, filled, at };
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
  return { found, toast };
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
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await searchGrid(web, code);
  await waitForList(web);
  const found = (await pageText(web)).includes(code) || (await pageText(web)).includes(name);
  return { found, toast };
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

async function setHistoryRange(web, startYmd, endYmd) {
  const start = web.locator('input[placeholder="Ngày bắt đầu"]').first();
  const end = web.locator('input[placeholder="Ngày kết thúc"]').first();
  await start.click({ force: true });
  await start.fill('');
  await start.fill(dmy(startYmd));
  await start.press('Enter').catch(() => {});
  await web.waitForTimeout(250);
  await end.click({ force: true });
  await end.fill('');
  await end.fill(dmy(endYmd));
  await end.press('Enter').catch(() => {});
  await web.waitForTimeout(250);
  await web.keyboard.press('Escape').catch(() => {});
}
async function scrollHistoryTimes(web) {
  await web.evaluate(() => {
    const body = document.querySelector('.ant-table-body, .ant-table-content, .ant-table-container');
    if (body) body.scrollLeft = 800;
  }).catch(() => {});
  await web.waitForTimeout(400);
}
async function readHistory(web, query, startYmd, endYmd) {
  for (let i = 0; i < 8; i++) {
    await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    await setHistoryRange(web, startYmd, endYmd);
    await searchGrid(web, query);
    await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await waitForList(web, 12000);
    const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => t.replace(/\s+/g, ' ').trim())
      .filter((t) => t.includes(query) || /MS\d{8}|CK\d{8}/.test(t));
    if (rows.length) {
      await scrollHistoryTimes(web);
      return { rows, text: await pageText(web) };
    }
    const empty = /Không tìm thấy|Không có dữ liệu|Chưa có điểm danh/i.test(await pageText(web));
    if (empty && i >= 3) return { rows: [], text: await pageText(web) };
    await web.waitForTimeout(3500);
  }
  const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim());
  await scrollHistoryTimes(web);
  return { rows: rows.filter((t) => t.includes(query)), text: await pageText(web) };
}

async function readGs(web) {
  await web.goto(`${BASE}/giam-sat/truc-tiep`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1800);
  await pickSchool(web);
  await web.waitForTimeout(1200);
  const text = await pageText(web);
  const h1 = await web.locator('h1, .ant-page-header-heading-title, [class*="title"]').first().innerText().catch(() => '');
  const subtitle = await web.evaluate(() => {
    const main = document.querySelector('main, .ant-layout-content, body');
    const t = (main?.innerText || '').split('\n').map((s) => s.trim()).filter(Boolean);
    return t.slice(0, 12);
  });
  return { text, h1, subtitle, url: web.url() };
}

async function clickClassIfAny(web) {
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /Lớp/ }).first();
  if (!(await row.isVisible().catch(() => false))) return { clicked: false, text: await pageText(web) };
  await row.click();
  await web.waitForTimeout(1500);
  return { clicked: true, text: await pageText(web), url: web.url() };
}

async function deleteMachine(term, name) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  let link = term.locator('a').filter({ hasText: name }).first();
  if (!(await link.isVisible().catch(() => false))) {
    link = term.locator('a').filter({ hasText: /QA-AUTOTEST-CK/ }).first();
  }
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
async function sweepPrefix(web, url, prefix) {
  await web.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  let deleted = 0;
  for (let i = 0; i < 40; i++) {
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
async function sweepTb(web) {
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
      if (/QA-AUTOTEST-CK|\bCK\d{8,}\b/.test(txt)) { hit = rows.nth(r); break; }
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
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1000);
    await pickSchool(web);
    await waitForList(web);
  }
  const remainTxt = await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []);
  return { deleted, remain: remainTxt.filter((t) => /QA-AUTOTEST-CK/.test(t)).length };
}
async function cleanup(web, term) {
  const hs = await sweepPrefix(web, '/khai-bao/khuon-mat', PREFIX);
  const tb = await sweepTb(web);
  const unmap = await sweepPrefix(web, '/khai-bao/chua-anh-xa', PREFIX).catch(() => ({ deleted: 0, remain: -1 }));
  let machinesDeleted = 0;
  for (let i = 0; i < 8; i++) {
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    await term.waitForTimeout(900);
    const link = term.locator('a').filter({ hasText: /QA-AUTOTEST-CK/ }).first();
    if (!(await link.isVisible().catch(() => false))) break;
    const name = (await link.innerText()).trim();
    const gone = await deleteMachine(term, name);
    if (!gone) break;
    machinesDeleted++;
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  return {
    hs, tb, unmap,
    machines: { deleted: machinesDeleted, remain: /QA-AUTOTEST-CK/.test(await pageText(term)) },
  };
}

async function runCasePunch(web, term, { id, date, punches, gsAfter }) {
  const ev = [];
  const code = `CK${String(Date.now()).slice(-8)}`;
  const name = `${PREFIX}-HS-${id}-${Date.now()}`;
  const pin = numericPin();
  const hs = await createHs(web, code, name);
  ev.push(await shot(web, id, 'hs'));
  if (!hs.found) return { id, status: 'BLOCKED', actual: `không tạo HS ${code}; toast=${hs.toast}`, evidence: ev, code, pin };

  const punchLogs = [];
  for (let i = 0; i < punches.length; i++) {
    const p = punches[i];
    const punched = await punch(term, { pin, date, time: p.time, state: p.state });
    punchLogs.push({ ...p, filled: punched.filled, toast: punched.toast, ok: punched.ok, at: punched.at });
    ev.push(await shot(term, id, `punch-${i + 1}`));
    if (!punched.ok) {
      return { id, status: 'FAIL', actual: `punch ${p.state} ${date} ${p.time} lỗi toast=${punched.toast}; filled=${punched.filled}`, evidence: ev, code, pin, punchLogs };
    }
    if (punched.filled && !String(punched.filled).startsWith(date)) {
      return { id, status: 'BLOCKED', actual: `ô giờ không nhận ngày ${date}: filled=${punched.filled}`, evidence: ev, code, pin, punchLogs };
    }
  }
  const mp = await mapPin(web, pin, name);
  ev.push(await shot(web, id, 'map'));
  if (!mp.ok) return { id, status: 'BLOCKED', actual: `map PIN thất bại: ${mp.detail || mp.toast}`, evidence: ev, code, pin, punchLogs };

  await web.waitForTimeout(4000);
  const hist = await readHistory(web, code, date, date);
  ev.push(await shot(web, id, 'history'));
  await scrollHistoryTimes(web);
  ev.push(await shot(web, id, 'history-times'));

  let gs = null;
  let classClick = null;
  if (gsAfter) {
    gs = await readGs(web);
    ev.push(await shot(web, id, 'gs'));
    classClick = await clickClassIfAny(web);
    if (classClick.clicked) ev.push(await shot(web, id, 'gs-class'));
  }
  const wide = await readHistory(web, code, '2026-10-01', '2027-01-31');
  ev.push(await shot(web, id, 'history-wide'));

  return {
    id, status: 'OBSERVED',
    actual: `HS=${code}; pin=${pin}; hàng ngày=${hist.rows.join(' || ') || '(trống)'}; hàng rộng=${wide.rows.join(' || ') || '(trống)'}`,
    evidence: ev, code, pin, name, punchLogs, hist, wide, gs, classClick,
  };
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  const self = execSync('node shared/measurement-integrity/selftest.js', {
    cwd: path.join(ROOT, '..', '..'), encoding: 'utf8',
  }).trim();
  if (!/0 hỏng/.test(self)) throw new Error('Cổng dụng cụ đo KHÔNG ĐẠT');

  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const web = await context.newPage();
  const term = await context.newPage();
  const out = { runId: RUN_ID, wall: new Date().toISOString(), leftover: [], satck54: null, r01: null, q06: null, cleanup: null };

  try {
    await loginWeb(web, cred.user, cred.pass);
    await pickSchool(web);
    await loginTerm(term, cred.termKey);

    const gsBefore = await readGs(web);
    await shot(web, 'GS', 'before');
    const classBefore = await clickClassIfAny(web);
    if (classBefore.clicked) await shot(web, 'GS', 'before-class');
    out.gsBefore = { ...gsBefore, classBefore };

    for (const item of FAIL_CODES) {
      const day = await readHistory(web, item.code, item.date, item.date);
      await shot(web, item.id, 'leftover-day');
      const wide = await readHistory(web, item.code, '2026-10-01', '2027-01-31');
      await shot(web, item.id, 'leftover-wide');
      out.leftover.push({ ...item, dayRows: day.rows, wideRows: wide.rows, dayText: day.text.slice(0, 280), wideText: wide.text.slice(0, 280) });
      console.log('leftover', item.id, 'day', day.rows.length, 'wide', wide.rows.length);
    }

    ctx.serial = `CK${String(ctx.ts).slice(-10)}`;
    ctx.tbName = `${PREFIX}-TB-${ctx.ts}`;
    const created = await createMachine(term, ctx.tbName, ctx.serial);
    if (!created) throw new Error('không tạo máy giả lập');
    const online = await waitOnline(term, ctx.serial);
    if (!online) throw new Error('máy giả lập không Online');
    const tb = await createTb(web, ctx.serial, ctx.tbName);
    await shot(web, 'SEED', 'tb');
    if (!tb.found) throw new Error(`TB không lên lưới toast=${tb.toast}`);

    const today = todayYmd();
    out.satck54 = await runCasePunch(web, term, {
      id: 'SATCK_54',
      date: today,
      punches: [{ time: '13:35:00', state: 'Vào' }],
      gsAfter: true,
    });
    console.log('SATCK_54', out.satck54.status, String(out.satck54.actual).slice(0, 220));

    out.r01 = await runCasePunch(web, term, {
      id: 'R01',
      date: '2026-11-27',
      punches: [{ time: '07:00:00', state: 'Vào' }, { time: '07:05:00', state: 'Ra' }],
      gsAfter: false,
    });
    console.log('R01', out.r01.status, String(out.r01.actual).slice(0, 220));

    out.q06 = await runCasePunch(web, term, {
      id: 'Q06',
      date: '2026-10-21',
      punches: [{ time: '06:50:00', state: 'Ra' }],
      gsAfter: false,
    });
    console.log('Q06', out.q06.status, String(out.q06.actual).slice(0, 220));

    out.cleanup = await cleanup(web, term);
  } catch (e) {
    out.error = String(e.message || e);
    try { out.cleanup = await cleanup(web, term); } catch { /* giữ lỗi gốc */ }
    throw e;
  } finally {
    const vt = dauVanTay({
      baseUrl: `${BASE} + ${TERM}`,
      taiKhoan: 'admin_A',
      runId: RUN_ID,
      ghiChu: 'Recheck SATCK_54 + chữ Giám sát sĩ số lúc ca chiều đang mở · alias terminal_sim_A · trường 00000000 · không seed ca mới',
    });
    const lines = [
      '# Recheck SATCK_54 và số bản ghi chấm công',
      '',
      khoiMarkdown(vt).trimEnd(),
      '',
      `- Self-test: ${self}`,
      `- Lỗi: ${out.error || '(không)'}`,
      `- GS trước: ${(out.gsBefore?.text || '').slice(0, 400)}`,
      `- SATCK_54: ${out.satck54 ? out.satck54.actual : '(chưa chạy)'}`,
      `- R01: ${out.r01 ? out.r01.actual : '(chưa chạy)'}`,
      `- Q06: ${out.q06 ? out.q06.actual : '(chưa chạy)'}`,
      `- Cleanup: ${JSON.stringify(out.cleanup || {})}`,
      '',
      '## Leftover FAIL',
    ];
    for (const x of out.leftover || []) {
      lines.push(`- ${x.id} ${x.code} ngày=${x.date} day=${(x.dayRows || []).join(' || ') || '(trống)'} wide=${(x.wideRows || []).join(' || ') || '(trống)'}`);
    }
    fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify(out, null, 2));
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
    fs.writeFileSync(path.join(ROOT, 'results', 'SATCK54-GS-RECHECK-LATEST.md'), lines.join('\n'));
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
