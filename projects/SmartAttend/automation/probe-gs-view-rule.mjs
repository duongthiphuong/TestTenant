/**
 * Quan sát nút xem chi tiết trên Giám sát sĩ số + kiểm rule:
 * lần đầu ngoài khoảng ca thì lần ghi nhận đầu tiên là lần đầu trong ca.
 * node projects/SmartAttend/automation/probe-gs-view-rule.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const PREFIX = 'QA-AUTOTEST-CK';
const RUN_ID = `probe-gs-view-rule-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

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
  const fp = path.join(EVID, `${name}.png`);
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

async function dumpClickables(page, tag) {
  return page.evaluate((t) => {
    const vis = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
    };
    const els = [...document.querySelectorAll('button, a, [role="button"], .anticon-eye, [aria-label]')];
    return {
      tag: t,
      url: location.href,
      items: els.filter(vis).map((el) => ({
        tag: el.tagName,
        aria: el.getAttribute('aria-label'),
        title: el.getAttribute('title'),
        text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        cls: String(el.className || '').slice(0, 80),
      })),
    };
  }, tag);
}

async function dumpOverlay(page) {
  return page.evaluate(() => {
    const box = document.querySelector('.ant-drawer-open, .ant-drawer-content-wrapper, .ant-modal-wrap, [class*="drawer"]');
    const root = document.querySelector('.ant-drawer-open .ant-drawer-content, .ant-drawer-content-wrapper, .ant-modal-content') || box;
    const text = ((root && root.innerText) || '').replace(/\s+/g, ' ').trim();
    const tabs = [...document.querySelectorAll('.ant-drawer-open .ant-tabs-tab, .ant-tabs-tab')].map((e) => e.innerText.replace(/\s+/g, ' ').trim());
    const headers = [...document.querySelectorAll('.ant-drawer-open th, .ant-drawer-open .ant-table-thead th')].map((e) => e.innerText.replace(/\s+/g, ' ').trim());
    const rows = [...document.querySelectorAll('.ant-drawer-open .ant-table-tbody .ant-table-row, .ant-drawer-open tbody tr')].map((e) => e.innerText.replace(/\s+/g, ' ').trim());
    const btns = [...document.querySelectorAll('.ant-drawer-open button, .ant-drawer-open [aria-label]')].map((e) => ({
      aria: e.getAttribute('aria-label'),
      text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60),
    }));
    return { text: text.slice(0, 1500), tabs, headers, rows, btns };
  });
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
    await modal.locator('#secret').fill(`qa-ck-${serial}`);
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
  await pickSelect(web, m, /^Lớp/, 'Lớp 12D2').catch(async () => {
    await pickSelect(web, m, /Lớp/);
  });
  await clickLuuModal(web);
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await searchGrid(web, code);
  await waitForList(web);
  const found = (await pageText(web)).includes(code) || (await pageText(web)).includes(name);
  return { found };
}
async function mapPin(web, pin, hsQuery) {
  for (let i = 0; i < 12; i++) {
    await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1100);
    await pickSchool(web);
    await waitForList(web);
    if ((await pageText(web)).includes(pin)) break;
    await web.waitForTimeout(3500);
    if (i === 11) return { ok: false, detail: `không thấy PIN ${pin}` };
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

async function setHistoryRange(web, ymd) {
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
  return {
    start: await start.inputValue(),
    end: await end.inputValue(),
  };
}

async function readHistory(web, code, ymd, tag) {
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  const dates = await setHistoryRange(web, ymd);
  await searchGrid(web, code);
  await waitForList(web);
  await shot(web, tag);
  const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim());
  const first = web.locator('.ant-table-tbody .ant-table-row').first();
  let histDetail = null;
  if (await first.isVisible().catch(() => false)) {
    const eye = first.locator('button, a, .anticon-eye, [aria-label]').last();
    await eye.click({ force: true }).catch(() => {});
    await web.waitForTimeout(1200);
    await shot(web, `${tag}-detail`);
    histDetail = await dumpOverlay(web);
    await web.keyboard.press('Escape').catch(() => {});
  }
  return { dates, rows, histDetail };
}

async function openGs(web) {
  await web.goto(`${BASE}/giam-sat/truc-tiep`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1800);
  await pickSchool(web);
  await web.waitForTimeout(800);
}

async function inspectGs(web, tag) {
  await openGs(web);
  await shot(web, `${tag}-list`);
  const listText = (await pageText(web)).slice(0, 900);
  const clickables = await dumpClickables(web, `${tag}-list`);
  const rows = web.locator('.ant-table-tbody .ant-table-row');
  const n = await rows.count();
  const classRows = [];
  for (let i = 0; i < n; i++) {
    classRows.push((await rows.nth(i).innerText()).replace(/\s+/g, ' ').trim());
  }
  const views = [];
  for (let i = 0; i < n; i++) {
    const row = rows.nth(i);
    const rowTxt = (await row.innerText()).replace(/\s+/g, ' ').trim();
    const btns = await row.locator('button, a, [aria-label], .anticon').evaluateAll((els) => els.map((e) => ({
      aria: e.getAttribute('aria-label'),
      title: e.getAttribute('title'),
      text: (e.innerText || '').replace(/\s+/g, ' ').trim(),
      cls: String(e.className || '').slice(0, 60),
    })));
    const eye = row.locator('button, [aria-label*="xem" i], [aria-label*="view" i], [title*="xem" i], .anticon-eye').last();
    if (await eye.isVisible().catch(() => false)) await eye.click({ force: true });
    else await row.locator('button').last().click({ force: true }).catch(() => {});
    await web.waitForTimeout(1400);
    await shot(web, `${tag}-eye-row${i}`);
    const overlay = await dumpOverlay(web);
    views.push({ i, rowTxt, btns, overlay });
    const tabs = web.locator('.ant-drawer-open .ant-tabs-tab, .ant-drawer .ant-tabs-tab');
    const tabN = await tabs.count().catch(() => 0);
    const tabViews = [];
    for (let t = 0; t < tabN; t++) {
      const label = (await tabs.nth(t).innerText()).replace(/\s+/g, ' ').trim();
      await tabs.nth(t).click({ force: true }).catch(() => {});
      await web.waitForTimeout(800);
      await shot(web, `${tag}-eye-row${i}-tab${t}`);
      tabViews.push({ label, overlay: await dumpOverlay(web) });
    }
    views[views.length - 1].tabViews = tabViews;
    await web.keyboard.press('Escape').catch(() => {});
    await web.locator('.ant-drawer-close, button[aria-label="Close"]').first().click({ force: true }).catch(() => {});
    await web.waitForTimeout(400);
  }
  return { listText, clickables, classRows, views };
}

async function deleteMachine(term, name) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const row = term.locator('tr').filter({ hasText: name }).first();
  if (!(await row.isVisible().catch(() => false))) return true;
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
  return { hs, tb, unmap, machinesDeleted };
}

async function main() {
  ensureDir(OUT);
  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const web = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const term = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });

  await loginWeb(web, cred.user, cred.pass);
  const school = await pickSchool(web);
  await loginTerm(term, cred.termKey);

  const gsBefore = await inspectGs(web, '01-before');

  const stamp = String(Date.now()).slice(-8);
  ctx.serial = `CK${stamp}`;
  ctx.tbName = `${PREFIX}-GS-${stamp}`;
  const createdM = await createMachine(term, ctx.tbName, ctx.serial);
  const online = await waitOnline(term, ctx.serial);
  const createdTb = await createTb(web, ctx.serial, ctx.tbName);

  const hsA = { code: `CK${stamp}A`, name: `${PREFIX}-A-${stamp}`, pin: numericPin() };
  const hsB = { code: `CK${stamp}B`, name: `${PREFIX}-B-${stamp}`, pin: numericPin() };
  const createdA = await createHs(web, hsA.code, hsA.name);

  const unkA = await punch(term, { pin: hsA.pin, date: '2026-12-21', time: '13:20:00', state: 'Vào' });
  const mapA = await mapPin(web, hsA.pin, hsA.code);
  const punchA1 = await punch(term, { pin: hsA.pin, date: '2026-12-21', time: '13:20:00', state: 'Vào' });
  await web.waitForTimeout(4000);
  const histAAfterOut = await readHistory(web, hsA.code, '2026-12-21', '02-hist-A-1320');
  const gsAfterOut = await inspectGs(web, '03-after-out');

  const punchA2 = await punch(term, { pin: hsA.pin, date: '2026-12-21', time: '13:35:00', state: 'Ra' });
  await web.waitForTimeout(4000);
  const histAAfterIn = await readHistory(web, hsA.code, '2026-12-21', '04-hist-A-1335');
  const gsAfterIn = await inspectGs(web, '05-after-in');

  const createdB = await createHs(web, hsB.code, hsB.name);
  const unkB = await punch(term, { pin: hsB.pin, date: '2026-12-21', time: '16:40:00', state: 'Ra' });
  const mapB = await mapPin(web, hsB.pin, hsB.code);
  const punchB = await punch(term, { pin: hsB.pin, date: '2026-12-21', time: '16:40:00', state: 'Ra' });
  await web.waitForTimeout(4000);
  const histB = await readHistory(web, hsB.code, '2026-12-21', '06-hist-B-1640');
  const gsAfterB = await inspectGs(web, '07-after-B');

  let cleaned;
  try {
    cleaned = await cleanup(web, term);
  } catch (e) {
    cleaned = { error: String(e) };
  }

  const report = {
    fingerprint: dauVanTay({
      baseUrl: BASE,
      taiKhoan: 'admin_A',
      runId: RUN_ID,
      ghiChu: `TERM=${TERM}; school=${SCHOOL}; ${school}`,
    }),
    school, createdM, online, createdTb, createdA, createdB,
    hsA, hsB,
    unkA, mapA, punchA1, punchA2, unkB, mapB, punchB,
    gsBefore, histAAfterOut, gsAfterOut, histAAfterIn, gsAfterIn, histB, gsAfterB,
    cleaned,
  };
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(report, null, 2));

  const md = [
    khoiMarkdown(report.fingerprint),
    '',
    '# Probe Giám sát sĩ số — nút xem chi tiết + rule lần đầu trong ca',
    '',
    `- Thời điểm máy: ${new Date().toString()}`,
    `- Trường: ${school}`,
    `- Serial: ${ctx.serial}`,
    `- HS A: ${hsA.code} · PIN ${hsA.pin} · Vào 13:20 rồi Ra 13:35`,
    `- HS B: ${hsB.code} · PIN ${hsB.pin} · chỉ Ra 16:40`,
    '',
    '## Lịch sử A sau 13:20',
    ...(histAAfterOut.rows.map((r) => `- ${r}`)),
    '',
    '## Lịch sử A sau 13:35',
    ...(histAAfterIn.rows.map((r) => `- ${r}`)),
    '',
    '## Lịch sử B sau 16:40',
    ...(histB.rows.map((r) => `- ${r}`)),
    '',
    '## Cleanup',
    '```json',
    JSON.stringify(cleaned, null, 2),
    '```',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'results', 'GS-VIEW-RULE-LATEST.md'), md, 'utf8');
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
