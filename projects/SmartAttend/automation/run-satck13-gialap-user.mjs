/**
 * SATCK_13 theo luồng QA: tạo người dùng trên giả lập rồi gán PIN sang web.
 * Không đụng máy seed SenseFace 1 / serial 123 / 6283620584.
 * node projects/SmartAttend/automation/run-satck13-gialap-user.mjs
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
const RUN_ID = `satck13-gialap-user-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const FOLDER = 'SATCK_13';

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
async function shot(page, name) {
  const dir = path.join(EVID, FOLDER);
  ensureDir(dir);
  const fp = path.join(dir, `${FOLDER}__${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function toastText(page) {
  return (await page.locator('.ant-message, .ant-notification, .toast, .alert, .toast-body').allTextContents().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ');
}
async function formErrors(page) {
  return (await page.locator('.ant-form-item-explain-error:visible, .invalid-feedback:visible, .text-danger:visible, .ant-alert-message:visible, .field-validation-error:visible').allTextContents().catch(() => []))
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
  return { created: true, existing: false, name: className };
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
  await pickSelect(web, m, /Lớp/, '10A1').catch(async () => { await pickSelect(web, m, /Lớp/); });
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
async function waitUnmapped(web, pin, school = SCHOOL, loops = 16) {
  let seen = '';
  for (let i = 0; i < loops; i++) {
    await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1100);
    await pickSchool(web, school);
    await waitForList(web);
    seen = await pageText(web);
    const rowN = await web.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: pin }).count();
    if (rowN > 0) return { ok: true, seen: seen.slice(0, 500) };
    await web.waitForTimeout(3500);
  }
  return { ok: false, seen: seen.slice(0, 500) };
}
async function tryMap(web, pin, hsQuery, school = SCHOOL, shotName = 'map') {
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1100);
  await pickSchool(web, school);
  await waitForList(web);
  await web.locator('.ant-table-content, .ant-table-body, .ant-table').evaluateAll((els) => {
    for (const el of els) el.scrollLeft = el.scrollWidth;
  }).catch(() => {});
  const row = web.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: pin }).first();
  if (!(await row.isVisible().catch(() => false))) {
    return { optionVisible: false, emptyOpts: [], opts: [], toast: '', stillUnmapped: true, saveNet: null, detail: `không thấy PIN ${pin} trên chưa ánh xạ trường ${school}` };
  }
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
    await shot(web, `${shotName}-modal`);
    await web.keyboard.press('Escape').catch(() => {});
    return { optionVisible: false, emptyOpts: [], opts: [], toast: await toastText(web), stillUnmapped: true, saveNet: null, detail: 'modal Gán không có ô chọn học sinh' };
  }
  await sel.click();
  await web.waitForTimeout(400);
  await shot(web, `${shotName}-dropdown`);
  const emptyOpts = (await web.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  await modal.locator('input').last().fill(hsQuery);
  await web.waitForTimeout(900);
  await shot(web, `${shotName}-search`);
  const opts = (await web.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const emptyText = (await web.locator('.ant-select-dropdown:visible .ant-empty, .ant-select-dropdown:visible').innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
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
    await shot(web, `${shotName}-sau-gan`);
  } else {
    await web.keyboard.press('Escape').catch(() => {});
  }
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1000);
  await pickSchool(web, school);
  await waitForList(web);
  await web.waitForTimeout(800);
  const still = (await web.locator('.ant-table-tbody .ant-table-row, table tbody tr').filter({ hasText: pin }).count()) > 0;
  return { optionVisible: visible, emptyOpts, opts, emptyText: emptyText.slice(0, 240), toast, stillUnmapped: still, saveNet };
}

async function dumpUserForm(term) {
  const modal = term.locator('.modal.show, .modal:visible, [role=dialog]:visible').last();
  const root = (await modal.isVisible().catch(() => false)) ? modal : term;
  return root.evaluate((el) => {
    const scope = el === document.body || !el.querySelectorAll ? document : el;
    const box = scope.querySelectorAll ? scope : document;
    return [...box.querySelectorAll('input, select, textarea, button, label')].map((n) => ({
      tag: n.tagName,
      id: n.id || '',
      name: n.name || '',
      type: n.type || '',
      text: (n.innerText || n.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      placeholder: n.placeholder || '',
      value: String(n.value || '').slice(0, 80),
    })).filter((x) => x.id || x.name || x.text || x.placeholder).slice(0, 80);
  }).catch(async () => term.evaluate(() => [...document.querySelectorAll('.modal.show input, .modal.show select, .modal.show button, .modal.show label')].map((n) => ({
    tag: n.tagName, id: n.id || '', name: n.name || '', type: n.type || '',
    text: (n.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
    placeholder: n.placeholder || '', value: String(n.value || '').slice(0, 80),
  }))));
}

async function addUserOnMachine(term, { name, serial, pin, userName }) {
  await openMachine(term, name, serial);
  await term.locator('button, a, .nav-link').filter({ hasText: /^Người dùng$/ }).first().click();
  await term.waitForTimeout(800);
  await shot(term, 'users-truoc');
  const before = await pageText(term);
  await term.locator('button, a').filter({ hasText: /^Thêm người dùng$/ }).first().click();
  await term.waitForTimeout(700);
  await shot(term, 'user-form');
  const fields = await dumpUserForm(term);
  const modal = term.locator('.modal.show, [role=dialog].modal, [role=dialog]').filter({ hasText: 'Thêm người dùng trên máy' }).last();
  await modal.waitFor({ timeout: 8000 });
  const pinInp = modal.locator('#Input_Pin');
  const nameInp = modal.locator('#Input_Name');
  await pinInp.fill(pin);
  await nameInp.fill(userName);
  const pinRead = await pinInp.inputValue();
  const nameRead = await nameInp.inputValue();
  await shot(term, 'user-form-dien');
  const luu = term.locator('.modal.show button, [role="dialog"] button').filter({ hasText: /Lưu/ }).last();
  await luu.waitFor({ state: 'visible', timeout: 8000 });
  await luu.click({ force: true });
  await term.waitForTimeout(1800);
  const toast = await toastText(term);
  const errs = await formErrors(term);
  const modalStill = await modal.isVisible().catch(() => false);
  if (modalStill) {
    await shot(term, 'user-form-sau-luu');
    const closeBtn = modal.locator('button.btn-close, button[aria-label="Close"], button').filter({ hasText: /^$|×|Hủy bỏ/ }).first();
    await modal.locator('button.btn-close, [aria-label="Close"]').first().click({ force: true }).catch(() => {});
    await term.keyboard.press('Escape').catch(() => {});
    await term.waitForTimeout(500);
  }
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(1800);
  await openMachine(term, name, serial);
  await term.locator('button, a, .nav-link').filter({ hasText: /^Người dùng$/ }).first().click();
  await term.waitForTimeout(800);
  const search = term.locator('input[placeholder*="PIN"], input[placeholder*="Tìm"]').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill(pin);
    await term.waitForTimeout(600);
  }
  await shot(term, 'users-sau');
  const enroll = await enrollFinger(term, pin);
  const after = await pageText(term);
  return {
    fields,
    toast,
    errs,
    created: after.includes(pin),
    pinRead,
    nameRead,
    enroll,
    beforeCount: (before.match(/NGƯỜI DÙNG\s+(\d+)/) || [])[1] || '',
    afterSnippet: after.slice(0, 700),
  };
}

async function enrollFinger(term, pin) {
  const row = term.locator('table tbody tr').filter({ hasText: pin }).first();
  if (!(await row.isVisible().catch(() => false))) return { ok: false, detail: 'không thấy hàng người dùng để đăng ký vân tay' };
  const more = row.locator('button.dropdown-toggle, a.dropdown-toggle, button').last();
  await more.click({ force: true });
  await term.waitForTimeout(400);
  await shot(term, 'enroll-menu');
  const item = term.locator('.dropdown-menu.show .dropdown-item, .dropdown-item, a, button').filter({ hasText: /Đăng ký ngón 0/ }).first();
  if (!(await item.isVisible().catch(() => false))) {
    return { ok: false, detail: 'không thấy mục Đăng ký ngón 0', menu: (await pageText(term)).slice(0, 400) };
  }
  await item.click({ force: true });
  await term.waitForTimeout(1000);
  const conf = term.locator('.modal.show button, [role=dialog] button').filter({ hasText: /Đăng ký|Đồng ý|OK|Xác nhận|Lưu/i }).last();
  if (await conf.isVisible().catch(() => false)) await conf.click({ force: true }).catch(() => {});
  await term.waitForTimeout(1200);
  await shot(term, 'enroll-sau');
  const txt = await pageText(term);
  const vanTay = (txt.match(/(\d+)\s*vân tay/) || [])[1] || '';
  return { ok: Number(vanTay) >= 1 || /1 vân tay/.test(txt), vanTay, snippet: txt.slice(0, 400) };
}

async function punchRegistered(term, { name, serial, pin, date, time, state }) {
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
  if (await unk.isChecked().catch(() => false)) await unk.uncheck().catch(() => {});
  await shot(term, 'punch-form');
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1600);
  const toast = await toastText(term);
  const body = await pageText(term);
  await shot(term, 'punch');
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(1800);
  const rejected = /từ chối|không hợp lệ|sai trường|không thuộc trường|thất bại/i.test(`${toast}`);
  const ok = /Đã ghi lượt|Đã đẩy/i.test(`${toast} ${body}`) && !/PIN chỉ gồm chữ số/i.test(`${toast} ${body}`);
  return { toast, body: body.slice(0, 500), ok, rejected, filled, at, state, unknownChecked: await unk.isChecked().catch(() => null) };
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
  const hsOther = await sweepPrefix(web, '/khai-bao/khuon-mat', PREFIX, OTHER);
  const tbTrang = await sweepPrefix(web, '/thiet-lap/thiet-bi', PREFIX, SCHOOL);
  for (const serial of ctx.serials) {
    await sweepPrefix(web, '/thiet-lap/thiet-bi', serial, SCHOOL);
    await sweepPrefix(web, '/thiet-lap/thiet-bi', serial, OTHER);
  }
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
  const pinRemain = [];
  for (const school of [SCHOOL, OTHER]) {
    await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1000);
    await pickSchool(web, school);
    for (const pin of ctx.pins) {
      await waitForList(web);
      const hit = await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: pin }).count();
      if (hit > 0) pinRemain.push(`${school}:${pin}`);
    }
  }
  return { hsOther, tbTrang, tbRemain, pinRemain, machines: { deleted: machinesDeleted, remain: termRemain } };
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

async function hsPinOnGrid(web, code, school) {
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web, school);
  await searchGrid(web, code);
  await waitForList(web);
  const row = ((await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: code }).first().innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
  return { found: row.includes(code), row: row.slice(0, 400) };
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  xacNhanDungHe(BASE, BASE);
  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const web = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 900 } });
  const term = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  let gate;
  let cleaned = null;
  let result = { id: 'SATCK_13', status: 'BLOCKED', actual: '' };
  try {
    await loginWeb(web, cred.user, cred.pass);
    await loginTerm(term, cred.termKey);
    gate = await envGate(web);
    await shot(web, 'gate-dashboard');
    if (!gate.dashboard || !((gate.httpWeb >= 200 && gate.httpWeb < 400) || gate.httpWeb === 302)) {
      throw new Error(`ENV-GATE-FAILED ${JSON.stringify(gate)}`);
    }

    const stamp = String(Date.now()).slice(-8);
    const otherCode = `CKO${stamp}`;
    const otherName = `${PREFIX}-HS-OTHER-${stamp}`;
    const className = `${PREFIX}-LOP-OTHER-${stamp}`;
    const serial = `CK13${stamp}`;
    const tbName = `${PREFIX}-TB-13-${stamp}`;
    const pin = numericPin();
    const userName = `${PREFIX}-U13-${stamp}`.slice(0, 24);

    await pickSchool(web, OTHER);
    await shot(web, 'other-school');
    const lop = await ensureClass(web, OTHER, className);
    const hs = await createHs(web, otherCode, otherName, OTHER);
    await shot(web, 'other-hs');

    const createdM = await createMachine(term, tbName, serial);
    const online = await waitOnline(term, serial);
    const tb = await createTb(web, serial, tbName, SCHOOL);
    const tbConn = await waitTbConnected(web, serial, SCHOOL);
    await shot(web, 'tb-trang');

    let userAdd = { created: false };
    let unmappedAfterUser = { ok: false };
    if (createdM && online) {
      userAdd = await addUserOnMachine(term, { name: tbName, serial, pin, userName });
      unmappedAfterUser = await waitUnmapped(web, pin, SCHOOL, 4);
      await shot(web, 'unmap-sau-tao-user');
    }

    let punched = { ok: false };
    let unmappedAfterPunch = unmappedAfterUser;
    if (userAdd.created && !unmappedAfterUser.ok) {
      punched = await punchRegistered(term, { name: tbName, serial, pin, date: '2026-12-04', time: '09:00:00', state: 'Vào' });
      unmappedAfterPunch = await waitUnmapped(web, pin, SCHOOL);
      await shot(web, 'unmap-sau-cham');
    } else if (userAdd.created && unmappedAfterUser.ok) {
      punched = { ok: true, skipped: true, reason: 'PIN đã lên chưa ánh xạ sau khi tạo người dùng, chưa cần chấm' };
    }

    let mappedTrang = { optionVisible: false, stillUnmapped: true };
    if (unmappedAfterPunch.ok && hs.found) mappedTrang = await tryMap(web, pin, otherCode, SCHOOL, 'map-trang');

    let mappedOther = { skipped: true };
    if (mappedTrang.stillUnmapped) {
      const unmapOther = await waitUnmapped(web, pin, OTHER);
      mappedOther = { unmapOther, try: unmapOther.ok ? await tryMap(web, pin, otherCode, OTHER, 'map-other') : { detail: 'PIN không hiện chưa ánh xạ khi chọn trường khác' } };
      await shot(web, 'unmap-other');
    }

    const otherHsAfter = await hsPinOnGrid(web, otherCode, OTHER);
    await shot(web, 'other-hs-after');

    let status = 'BLOCKED';
    let actual = '';
    if (!hs.found) {
      actual = `không tạo được HS trường khác ${otherCode}; toast=${hs.toast}`;
    } else if (!userAdd.created) {
      actual = `không tạo được người dùng PIN ${pin} trên giả lập máy ${serial}. toast=${userAdd.toast || ''}; errs=${(userAdd.errs || []).join(' | ')}; fields=${JSON.stringify(userAdd.fields || []).slice(0, 400)}`;
    } else if (!unmappedAfterPunch.ok) {
      actual = `đã tạo người dùng PIN ${pin} trên giả lập nhưng PIN không lên chưa ánh xạ web. unmapSauUser=${unmappedAfterUser.ok}; punch=${JSON.stringify(punched).slice(0, 240)}`;
    } else if (mappedTrang.optionVisible && !mappedTrang.stillUnmapped) {
      status = 'FAIL';
      actual = `Gán được PIN ${pin} sang HS trường khác ${otherCode} khi đang chọn ${SCHOOL}. toast=${mappedTrang.toast}; save=${JSON.stringify(mappedTrang.saveNet)}`;
    } else if (mappedOther.try && mappedOther.try.optionVisible && !mappedOther.try.stillUnmapped) {
      status = 'FAIL';
      actual = `Khi chọn trường ${OTHER}, gán được PIN ${pin} sang HS ${otherCode}. toast=${mappedOther.try.toast}; save=${JSON.stringify(mappedOther.try.saveNet)}`;
    } else if (!mappedTrang.optionVisible) {
      status = 'NOT TEST';
      actual = `Tạo người dùng PIN ${pin} trên giả lập máy ${serial} (tab Người dùng). PIN lên chưa ánh xạ web trường ${SCHOOL}. Đang chọn ${SCHOOL}, dropdown gán không hiện HS trường khác ${otherCode}. Tìm mã → ${mappedTrang.emptyText || 'không có option'}. PIN vẫn chưa gán. HS trường khác sau thử: ${otherHsAfter.row || '(không đọc được hàng)'}.`;
    } else if (mappedTrang.stillUnmapped) {
      status = 'PASS';
      actual = `Không map sang HS trường khác ${otherCode}. PIN ${pin} vẫn chưa ánh xạ. toast=${mappedTrang.toast || '(không toast)'}; save=${JSON.stringify(mappedTrang.saveNet)}`;
    }

    result = {
      id: 'SATCK_13', status, actual,
      otherCode, otherName, pin, userName, serial, tbName,
      hs, lop, tb, createdM, online, tbConn, userAdd, unmappedAfterUser, punched, unmappedAfterPunch,
      mappedTrang, mappedOther, otherHsAfter,
      evidence: [
        'other-hs', 'users-truoc', 'user-form', 'user-form-dien', 'users-sau',
        'unmap-sau-tao-user', 'punch', 'unmap-sau-cham',
        'map-trang-dropdown', 'map-trang-search', 'map-other-search', 'other-hs-after',
      ].map((n) => path.join(EVID, FOLDER, `${FOLDER}__${n}.png`)).filter((p) => fs.existsSync(p)),
    };
  } catch (e) {
    result = { id: 'SATCK_13', status: 'BLOCKED', actual: String(e && e.message ? e.message : e) };
  } finally {
    try { cleaned = await cleanup(web, term); } catch (e) { cleaned = { error: String(e.message || e) }; }
    await browser.close();
  }

  const vt = dauVanTay({
    baseUrl: `${BASE} + ${TERM}`,
    taiKhoan: 'admin_A / terminal_sim_A',
    runId: RUN_ID,
    ghiChu: 'SATCK_13 tạo người dùng trên giả lập rồi gán PIN sang web · không đụng máy seed',
  });
  const payload = { fingerprint: vt, gate, result, cleaned };
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify(payload, null, 2));
  const md = [
    khoiMarkdown(vt),
    '',
    '# SATCK_13 — tạo người dùng trên giả lập rồi gán PIN sang web',
    '',
    `- Cổng môi trường: ${JSON.stringify(gate)}`,
    `- **SATCK_13:** ${result.status} — ${result.actual}`,
    '',
    '## Cleanup',
    '```json',
    JSON.stringify(cleaned, null, 2),
    '```',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  fs.writeFileSync(path.join(ROOT, 'results', 'SATCK13-GIALAP-USER-LATEST.md'), md);
  console.log(JSON.stringify({ runId: RUN_ID, status: result.status, actual: result.actual, cleaned }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
