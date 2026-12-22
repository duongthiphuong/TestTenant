/**
 * Đo lại V10: tạo HS mới, chấm Vào 12:00:00 ngày 2026-12-02, đọc lịch sử.
 * node projects/SmartAttend/automation/remeasure-v10.mjs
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
const PREFIX = 'QA-AUTOTEST-MS';
const DATE = '2026-12-02';
const TIME = '12:00:00';
const RUN_ID = `remeasure-v10-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence', 'V10');

const ctx = { serial: '', tbName: '', pins: [] };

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

async function shot(page, name) {
  ensureDir(EVID);
  const fp = path.join(EVID, `V10__${name}.png`);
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
  const ok = /Đã ghi lượt|Đã đẩy/i.test(`${toast} ${body}`) && !/PIN chỉ gồm chữ số/i.test(`${toast} ${body}`);
  return { toast, body: body.slice(0, 400), ok, filled, at, state };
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
  let found = false;
  for (let i = 0; i < 12 && !found; i++) {
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    await searchGrid(web, serial).catch(() => {});
    await waitForList(web);
    found = (await pageText(web)).includes(serial);
    if (!found) await web.waitForTimeout(1500);
  }
  return { found };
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
  let found = false;
  let seen = '';
  for (let i = 0; i < 10 && !found; i++) {
    await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1400);
    await pickSchool(web);
    await searchGrid(web, code);
    await waitForList(web);
    seen = await pageText(web);
    found = seen.includes(code) || seen.includes(name);
    if (!found) {
      await searchGrid(web, name);
      await waitForList(web);
      seen = await pageText(web);
      found = seen.includes(code) || seen.includes(name);
    }
    if (!found) await web.waitForTimeout(1500);
  }
  return { found, toast, seen: seen.slice(0, 300) };
}
async function mapPin(web, pin, hsQuery) {
  let seen = '';
  for (let i = 0; i < 16; i++) {
    await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1100);
    await pickSchool(web);
    await waitForList(web);
    seen = await pageText(web);
    const rowN = await web.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: pin }).count();
    if (rowN > 0) break;
    await web.waitForTimeout(3500);
    if (i === 15) {
      await shot(web, 'unmap-miss');
      return { ok: false, detail: `không thấy PIN ${pin} trên chưa ánh xạ; seen=${seen.slice(0, 240)}` };
    }
  }
  await shot(web, 'unmap');
  const dump = await web.evaluate((p) => {
    const rows = [...document.querySelectorAll('.ant-table-tbody .ant-table-row, table tbody tr')].map((r) => ({
      text: (r.innerText || '').replace(/\s+/g, ' ').trim(),
      btns: [...r.querySelectorAll('button, a, [aria-label], [role="button"]')].map((b) => ({
        tag: b.tagName,
        aria: b.getAttribute('aria-label'),
        title: b.getAttribute('title'),
        text: (b.innerText || '').replace(/\s+/g, ' ').trim(),
      })),
    }));
    return { pin: p, rows, body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 600) };
  }, pin);
  fs.writeFileSync(path.join(OUT, 'unmap-dump.json'), JSON.stringify(dump, null, 2));
  await web.locator('.ant-table-content, .ant-table-body, .ant-table').evaluateAll((els) => {
    for (const el of els) el.scrollLeft = el.scrollWidth;
  }).catch(() => {});
  const row = web.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: pin }).first();
  const gan = row.locator('button[aria-label="Gán học sinh"], button[aria-label*="Gán"], button').filter({ hasText: /Gán|^$/ }).first();
  const ganAria = row.locator('button[aria-label="Gán học sinh"]').first();
  if (await ganAria.count()) {
    await ganAria.scrollIntoViewIfNeeded().catch(() => {});
    await ganAria.click({ force: true, timeout: 10000 });
  } else if (await gan.count()) {
    await gan.click({ force: true, timeout: 10000 });
  } else {
    return { ok: false, detail: `không thấy nút Gán cho PIN ${pin}`, dump };
  }
  await web.waitForTimeout(800);
  const modal = web.locator('.ant-modal:visible').last();
  await modal.locator('.ant-select').first().click();
  await web.waitForTimeout(300);
  await modal.locator('input').last().fill(hsQuery);
  await web.waitForTimeout(700);
  const opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: hsQuery }).first();
  if (!(await opt.isVisible().catch(() => false))) {
    await web.keyboard.press('Escape');
    return { ok: false, detail: `không thấy HS ${hsQuery}` };
  }
  await opt.click({ force: true });
  await web.waitForTimeout(300);
  await modal.locator('button').filter({ hasText: /^Gán$/ }).click();
  await web.waitForTimeout(1500);
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1000);
  await pickSchool(web);
  const still = (await pageText(web)).includes(pin);
  return { ok: !still };
}

async function setHistoryDate(web, ymd) {
  const start = web.locator('input[placeholder="Ngày bắt đầu"]').first();
  const end = web.locator('input[placeholder="Ngày kết thúc"]').first();
  const want = dmy(ymd);
  await start.click({ force: true });
  await start.fill('');
  await start.fill(want);
  await start.press('Enter').catch(() => {});
  await web.waitForTimeout(250);
  await end.click({ force: true });
  await end.fill('');
  await end.fill(want);
  await end.press('Enter').catch(() => {});
  await web.keyboard.press('Escape').catch(() => {});
  await web.waitForTimeout(300);
  const startVal = await start.inputValue();
  const endVal = await end.inputValue();
  return { want, start: startVal, end: endVal, ok: startVal.includes(want) && endVal.includes(want) };
}

async function readHistory(web, code, ymd) {
  for (let i = 0; i < 10; i++) {
    await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    const dates = await setHistoryDate(web, ymd);
    if (!dates.ok) {
      await setHistoryDate(web, ymd);
    }
    const dates2 = {
      start: await web.locator('input[placeholder="Ngày bắt đầu"]').inputValue(),
      end: await web.locator('input[placeholder="Ngày kết thúc"]').inputValue(),
    };
    await searchGrid(web, code);
    await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await waitForList(web, 12000);
    const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => t.replace(/\s+/g, ' ').trim())
      .filter((t) => t.includes(code));
    if (rows.length) return { rows, dates: dates2, text: await pageText(web) };
    if (i >= 3) return { rows: [], dates: dates2, text: await pageText(web) };
    await web.waitForTimeout(4000);
  }
  return { rows: [], dates: {}, text: await pageText(web) };
}

async function readCa(web) {
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  return (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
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
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1000);
    await pickSchool(web);
    await waitForList(web);
  }
  const remainTxt = await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []);
  return { deleted, remain: remainTxt.filter((t) => /QA-AUTOTEST-MS|\bMS\d{10}\b/.test(t)).length };
}
async function cleanup(web, term) {
  const hs = await sweepPrefix(web, '/khai-bao/khuon-mat', PREFIX);
  const tb = await sweepTb(web);
  const unmap = await sweepPrefix(web, '/khai-bao/chua-anh-xa', PREFIX).catch(() => ({ deleted: 0, remain: -1 }));
  for (const pin of ctx.pins) {
    await sweepPrefix(web, '/khai-bao/chua-anh-xa', pin).catch(() => {});
  }
  let machinesDeleted = 0;
  for (let i = 0; i < 8; i++) {
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    await term.waitForTimeout(900);
    const link = term.locator('a').filter({ hasText: /QA-AUTOTEST-MS/ }).first();
    if (!(await link.isVisible().catch(() => false))) break;
    const name = (await link.innerText()).trim();
    const gone = await deleteMachine(term, name);
    if (!gone) break;
    machinesDeleted++;
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  return { hs, tb, unmap, machines: { deleted: machinesDeleted, remain: /QA-AUTOTEST-MS/.test(await pageText(term)) } };
}

function labelOf(row) {
  const t = String(row || '');
  if (/Về sớm/i.test(t)) return 'Về sớm';
  if (/Ngoài ca/i.test(t)) return 'Ngoài ca';
  if (/Muộn/i.test(t)) return 'Muộn';
  if (/Đúng giờ/i.test(t)) return 'Đúng giờ';
  return '';
}

async function main() {
  ensureDir(OUT);
  xacNhanDungHe(BASE, BASE);

  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const web = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const term = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });

  await loginWeb(web, cred.user, cred.pass);
  const school = await pickSchool(web);
  await loginTerm(term, cred.termKey);
  await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await web.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });

  const leftoverHist = await readHistory(web, 'MS41316116', DATE);
  await shot(web, 'leftover-old-code');

  const caRows = await readCa(web);
  await shot(web, 'ca');
  const sang = caRows.find((r) => /Buổi sáng/.test(r)) || '';
  if (!/07:00:00/.test(sang) || !/12:00:00/.test(sang)) {
    throw new Error(`Ca Buổi sáng lệch: ${sang}`);
  }

  const stamp = String(Date.now()).slice(-8);
  ctx.serial = `MS${stamp}10`;
  ctx.tbName = `${PREFIX}-TB-V10-${stamp}`;
  const createdM = await createMachine(term, ctx.tbName, ctx.serial);
  const online = await waitOnline(term, ctx.serial);
  if (!online) throw new Error('máy giả lập không Online');
  const createdTb = await createTb(web, ctx.serial, ctx.tbName);
  if (!createdTb.found) throw new Error(`TB không lên lưới serial=${ctx.serial}`);
  await shot(web, 'tb');
  for (let i = 0; i < 12; i++) {
    const head = await pageText(web);
    if (/đang kết nối/.test(head) && !/ngoại tuyến/.test(head)) break;
    await web.waitForTimeout(2500);
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await pickSchool(web);
  }
  await shot(web, 'tb-online');

  const code = `MS${stamp}`;
  const name = `${PREFIX}-HS-V10-${stamp}`;
  const pin = numericPin();
  const hs = await createHs(web, code, name);
  await shot(web, 'hs');
  if (!hs.found) {
    const cleaned = await cleanup(web, term);
    const fail = { status: 'BLOCKED', actual: `không tạo HS ${code}; toast=${hs.toast}; seen=${hs.seen}`, cleaned };
    fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify(fail, null, 2));
    console.log(JSON.stringify(fail, null, 2));
    await browser.close();
    process.exit(2);
  }

  const unk = await punch(term, { pin, date: DATE, time: TIME, state: 'Vào' });
  await shot(term, 'punch-unmap');
  const mapped = await mapPin(web, pin, name);
  await shot(web, 'map');
  if (!mapped.ok) {
    const cleaned = await cleanup(web, term);
    throw new Error(`map PIN thất bại: ${mapped.detail || ''} cleanup=${JSON.stringify(cleaned)}`);
  }
  const punched = await punch(term, { pin, date: DATE, time: TIME, state: 'Vào' });
  await shot(term, 'punch-1');
  if (!punched.filled || !String(punched.filled).startsWith(DATE)) {
    const cleaned = await cleanup(web, term);
    throw new Error(`ô giờ không nhận ngày ${DATE}: filled=${punched.filled} cleanup=${JSON.stringify(cleaned)}`);
  }

  await web.waitForTimeout(4000);
  const hist = await readHistory(web, code, DATE);
  await shot(web, 'history');
  const histWide = path.join(EVID, 'V10__history-wide.png');
  await web.screenshot({ path: histWide, fullPage: true });

  const row = hist.rows.find((r) => r.includes('12:00:00')) || hist.rows[0] || '';
  const lab = labelOf(row);
  const status = hist.rows.length && lab === 'Muộn' ? 'PASS' : (hist.rows.length ? 'FAIL' : 'FAIL');
  const actual = hist.rows.length
    ? `Vào 12:00:00 → ${dmy(DATE)} 12:00:00 · ${lab || '(không đọc nhãn)'} · hàng=${row}`
    : `không thấy hàng lịch sử ngày ${DATE} mã ${code}`;

  let cleaned;
  try {
    cleaned = await cleanup(web, term);
  } catch (e) {
    cleaned = { error: String(e) };
  }

  const fingerprint = dauVanTay({
    baseUrl: BASE,
    taiKhoan: 'admin_A',
    runId: RUN_ID,
    ghiChu: `TERM=${TERM}; school=${SCHOOL}; ${school}; V10 ${DATE} ${TIME}`,
  });

  const report = {
    fingerprint, school, sang, leftoverHist, createdM, online, createdTb,
    code, name, pin, hs, unk, mapped, punched, hist, lab, status, actual, cleaned,
    evidence: [
      path.join(EVID, 'V10__hs.png'),
      path.join(EVID, 'V10__punch-1.png'),
      path.join(EVID, 'V10__map.png'),
      path.join(EVID, 'V10__history.png'),
      histWide,
    ],
  };
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify(report, null, 2));

  const md = [
    khoiMarkdown(fingerprint),
    '',
    '# Đo lại V10 — chấm vào 12:00:00',
    '',
    `- Ngày case: ${DATE}`,
    `- Ca: ${sang}`,
    `- HS: ${code} · PIN ${pin}`,
    `- Serial: ${ctx.serial}`,
    `- Ô giờ giả lập: ${punched.filled}`,
    `- Lọc ngày: ${JSON.stringify(hist.dates)}`,
    `- Hàng lịch sử: ${hist.rows.join(' || ') || '(trống)'}`,
    `- Nhãn: ${lab || '(không đọc)'}`,
    `- Kết quả: ${status}`,
    `- Thực tế: ${actual}`,
    '',
    '## Cleanup',
    '```json',
    JSON.stringify(cleaned, null, 2),
    '```',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'results', 'V10-REMEASURE-LATEST.md'), md, 'utf8');
  console.log(md);
  await browser.close();
}

main().catch(async (e) => {
  console.error(e);
  try {
    const cred = loadCred();
    const browser = await chromium.launch({ headless: true });
    const web = await browser.newPage({ ignoreHTTPSErrors: true });
    const term = await browser.newPage({ ignoreHTTPSErrors: true });
    await loginWeb(web, cred.user, cred.pass);
    await loginTerm(term, cred.termKey);
    const cleaned = await cleanup(web, term);
    console.error('cleanup-after-error', JSON.stringify(cleaned));
    await browser.close();
  } catch (ce) {
    console.error('cleanup-after-error-failed', ce);
  }
  process.exit(1);
});
