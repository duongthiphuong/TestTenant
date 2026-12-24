/**
 * GV/NV chấm Vào đồng thời với học sinh — trường hthvietteltest.
 * Máy sẵn có 8465561899. HS sẵn có PIN 1000. Tạo NV QA-AUTOTEST rồi dọn.
 * node --use-system-ca projects/SmartAttend/automation/run-nv-dongthoi-hth.mjs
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
const HS_PIN = '1000';
const HS_CODE = 'hthvietteltest-00-70';
const PREFIX = 'QA-AUTOTEST-NVHTH';
const FACE_CANDIDATES = [
  path.join(ROOT, 'results', 'fn-enroll-2026-12-21T05-42-13', 'FN2HS31553648.jpg'),
  path.join(ROOT, 'results', 'checklai-20261223', 'data', 'face-synth-1.jpg'),
];
const RUN_ID = `nv-dongthoi-hth-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

const HS_SHIFT = { start: '06:30:00', late: '07:15:00', early: '10:45:00', end: '11:30:00', name: 'Buổi sáng' };
const NV_SHIFT = { start: '06:30:00', late: '07:15:00', early: '11:00:00', end: '11:45:00', name: 'Hành chính sáng' };

const CASES = [
  { id: 'CANARY-NV', date: '2027-04-22', time: '08:00:00', nvOnly: true, expectNv: 'Muộn', expectHs: null, note: 'Canary NV một mình 08:00 — muộn theo ca Hành chính sáng' },
  { id: 'C01', date: '2027-04-23', time: '07:00:00', nvOnly: false, order: 'hs-nv', expectNv: 'Đúng giờ', expectHs: 'Đúng giờ', note: 'HS rồi NV, cùng 07:00 — trong ca, trước muộn' },
  { id: 'C02', date: '2027-04-26', time: '07:20:00', nvOnly: false, order: 'nv-hs', expectNv: 'Muộn', expectHs: 'Muộn', note: 'NV rồi HS, cùng 07:20 (mốc S05) — sau muộn' },
  { id: 'C03', date: '2027-04-27', time: '11:35:00', nvOnly: false, order: 'hs-nv', expectNv: 'Muộn', expectHs: 'Ngoài ca', note: 'HS rồi NV, cùng 11:35 — hết ca HS 11:30, NV còn trong ca đến 11:45' },
  { id: 'C04', date: '2027-04-28', time: '06:20:00', nvOnly: false, order: 'hs-nv', expectNv: 'Ngoài ca', expectHs: 'Ngoài ca', note: 'HS rồi NV, cùng 06:20 — trước 06:30 cả hai ca' },
];

const ctx = {
  staffCode: '',
  staffName: '',
  staffPin: '',
  staffMode: 'Khuôn mặt',
  addedDeviceUser: false,
  lastActual: '',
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
function mask(s) {
  return String(s || '')
    .replace(/Bùi Hữu Hải/g, 'HS-00-70')
    .replace(/Mai Ngọc Hiếu/g, 'PIN-1002')
    .replace(/admin@gmail\.com/gi, 'adm***')
    .replace(new RegExp(ctx.staffName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), 'NV-HTH');
}
function result(id, status, actual, evidence = [], extra = {}) {
  return { id, status, actual: mask(actual), evidence, at: new Date().toISOString(), ...extra };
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
  const hhmmss = time.length === 8 ? time : `${time}:00`;
  const hhmm = time.slice(0, 5);
  return row.includes(hhmmss) || row.includes(` ${hhmm}:`) || row.includes(` ${hhmm} `);
}
async function shot(page, id, name) {
  const dir = path.join(EVID, id);
  ensureDir(dir);
  const fp = path.join(dir, `${id}__${name}.png`);
  await page.addStyleTag({
    content: `
      .ant-table-tbody td:nth-child(2),
      .ant-drawer-body, .ant-modal-body { filter: blur(6px); }
      .ant-layout-header { filter: none !important; }
    `,
  }).catch(() => {});
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function toastText(page) {
  return (await page.locator('.ant-message, .ant-notification, .toast, .alert, .swal2-popup, [class*="toast"], .jq-toast-single').allTextContents().catch(() => []))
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
  const f = page.locator('input[placeholder*="Mã"], input[placeholder*="Tìm"], input[placeholder="Mã hoặc họ tên"]').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1100);
  }
}
async function openMachine(term) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(600);
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(800);
}
async function deviceUsers(term) {
  await openMachine(term);
  await term.locator('button, a, .nav-link').filter({ hasText: /Người dùng/ }).first().click();
  await term.waitForTimeout(800);
  const rows = (await term.locator('table tbody tr').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()))
    .filter((t) => /^\d{3,}/.test(t));
  return { rows, text: mask((await pageText(term)).slice(0, 900)) };
}

async function createNv(web) {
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
    await pickSchool(web);
    await waitForList(web);
    await shot(web, 'SETUP', 'nv-grid-truoc');
    await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
    const modal = web.locator('.ant-modal:visible').last();
    await modal.waitFor({ timeout: 10000 });
    await shot(web, 'SETUP', 'form-trong');
    await modal.locator('#code').fill(ctx.staffCode).catch(async () => {
      await modal.locator('input').nth(0).fill(ctx.staffCode);
    });
    await modal.locator('#fullName').fill(ctx.staffName).catch(async () => {
      await modal.locator('input').nth(1).fill(ctx.staffName);
    });
    if (await modal.locator('#email').isVisible().catch(() => false)) {
      await modal.locator('#email').fill(`qa.nvhth.${Date.now()}@example.test`);
    }
    await shot(web, 'SETUP', 'form-dien');
    const saveWait = web.waitForResponse(
      (res) => /\/api\//.test(res.url()) && ['POST', 'PUT', 'PATCH'].includes(res.request().method()),
      { timeout: 30000 },
    ).catch((e) => ({ _err: String(e.message || e) }));
    await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
    const saveRes = await saveWait;
    const startSave = Date.now();
    while (Date.now() - startSave < 25000 && await modal.isVisible().catch(() => false)) await web.waitForTimeout(400);
    const toast = await toastText(web);
    const errs = await formErrors(web);
    const stillOpen = await modal.isVisible().catch(() => false);
    if (stillOpen) await shot(web, 'SETUP', 'form-loi');
    else await shot(web, 'SETUP', 'form-sau-luu');
    const saveNet = saveRes && saveRes._err ? { err: saveRes._err } : {
      status: saveRes.status?.(),
      method: saveRes.request?.().method?.(),
      url: String(saveRes.url?.() || '').replace(/^https?:\/\/[^/]+/i, ''),
    };
    await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
    await pickSchool(web);
    await searchGrid(web, ctx.staffCode);
    await waitForList(web);
    const found = (await pageText(web)).includes(ctx.staffCode);
    await shot(web, 'SETUP', 'nv-grid');
    return { found, toast, errs, stillOpen, saveNet, nets: nets.slice(-12), grid: mask((await pageText(web)).slice(0, 500)) };
  } finally {
    web.off('response', onResp);
  }
}

async function enrollFace(web) {
  const nets = [];
  const onResp = async (res) => {
    const method = res.request().method();
    if (method === 'GET' && res.status() < 400) return;
    if (!/\/api\//i.test(res.url())) return;
    let body = '';
    try { body = (await res.text()).slice(0, 300); } catch { /* ignore */ }
    nets.push({ method, status: res.status(), url: res.url().replace(/^https?:\/\/[^/]+/i, ''), body: body.replace(/\s+/g, ' ').slice(0, 200) });
  };
  web.on('response', onResp);
  try {
    await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
    await pickSchool(web);
    await searchGrid(web, ctx.staffCode);
    await waitForList(web);
    const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: ctx.staffCode }).first();
    if (!(await row.isVisible().catch(() => false))) return { ok: false, detail: 'không thấy hàng NV để khai báo mặt', nets };
    const btn = row.locator('button[aria-label="Khai báo khuôn mặt"]').first();
    if (await btn.isVisible().catch(() => false)) await btn.click();
    else {
      const more = row.locator('button').last();
      await more.click({ force: true }).catch(() => {});
      await web.waitForTimeout(300);
      const item = web.locator('.ant-dropdown:visible, .ant-popover:visible, [role=menu]').getByText(/Khai báo khuôn mặt|khuôn mặt/i).first();
      if (await item.isVisible().catch(() => false)) await item.click();
      else return { ok: false, detail: 'không thấy nút Khai báo khuôn mặt', grid: mask(await row.innerText().catch(() => '')), nets };
    }
    const fm = web.locator('.ant-modal:visible').last();
    await fm.waitFor({ timeout: 10000 });
    await shot(web, 'SETUP', 'enroll-modal');
    const file = fm.locator('input[type=file]').first();
    if (!(await file.count())) return { ok: false, detail: 'modal mặt không có ô file', form: mask((await fm.innerText()).slice(0, 400)), nets };
    const attempts = [];
    for (const face of FACE_CANDIDATES) {
      if (!fs.existsSync(face)) { attempts.push({ face, missing: true }); continue; }
      await file.setInputFiles(face);
      await web.waitForTimeout(1000);
      const use = web.locator('.ant-modal:visible button').filter({ hasText: /Dùng ảnh này/i }).last();
      if (await use.isVisible().catch(() => false)) await use.click({ timeout: 20000 }).catch(() => {});
      await web.waitForTimeout(800);
      await shot(web, 'SETUP', `enroll-anh-${path.basename(face, path.extname(face))}`);
      const respP = web.waitForResponse((x) => /student-face\/enroll/i.test(x.url()) && x.request().method() !== 'GET', { timeout: 120000 }).catch((e) => ({ _err: String(e.message || e) }));
      await fm.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
      const resp = await respP;
      await web.waitForTimeout(2000);
      const toast = await toastText(web);
      const still = await fm.isVisible().catch(() => false);
      const enrollNet = resp && resp._err ? { err: resp._err } : { status: resp.status?.(), url: String(resp.url?.() || '').replace(/^https?:\/\/[^/]+/i, '') };
      const ok = !still && enrollNet.status && enrollNet.status < 400;
      attempts.push({ face: path.basename(face), ok, toast, still, enrollNet });
      await shot(web, 'SETUP', ok ? 'enroll-sau' : `enroll-loi-${path.basename(face, path.extname(face))}`);
      if (ok) return { ok: true, toast, still, enrollNet, attempts, nets: nets.slice(-12) };
      if (still) {
        await fm.locator('button').filter({ hasText: /^Hủy$/ }).first().click().catch(() => {});
        await web.keyboard.press('Escape').catch(() => {});
        await web.waitForTimeout(400);
        const reopen = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: ctx.staffCode }).locator('button[aria-label="Khai báo khuôn mặt"]').first();
        if (await reopen.isVisible().catch(() => false)) await reopen.click();
        await fm.waitFor({ timeout: 8000 }).catch(() => {});
      }
    }
    return { ok: false, attempts, nets: nets.slice(-12) };
  } finally {
    web.off('response', onResp);
  }
}

async function staffRowActions(web) {
  await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await searchGrid(web, ctx.staffCode);
  await waitForList(web);
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: ctx.staffCode }).first();
  const actions = await row.locator('button').evaluateAll((els) => els.map((e) => ({
    aria: e.getAttribute('aria-label') || '',
    title: e.getAttribute('title') || '',
    text: (e.innerText || '').replace(/\s+/g, ' ').trim(),
  }))).catch(() => []);
  await shot(web, 'SETUP', 'nv-actions');
  return actions;
}

async function tryPushStaffToDevice(web) {
  const actions = await staffRowActions(web);
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: ctx.staffCode }).first();
  const sync = row.locator('button[aria-label*="đồng bộ" i], button[aria-label*="Đồng bộ"], button[title*="đồng bộ" i], button[aria-label*="đẩy" i], button[title*="máy" i]').first();
  let clicked = '';
  if (await sync.isVisible().catch(() => false)) {
    clicked = (await sync.getAttribute('aria-label')) || (await sync.getAttribute('title')) || 'sync';
    await sync.click({ force: true });
    await web.waitForTimeout(1500);
    const conf = web.locator('.ant-modal:visible button, .ant-popconfirm button').filter({ hasText: /Đồng ý|Xác nhận|Đẩy|Đồng bộ|OK/i }).last();
    if (await conf.isVisible().catch(() => false)) await conf.click().catch(() => {});
    await web.waitForTimeout(1500);
    await shot(web, 'SETUP', 'nv-sau-day');
  }
  return { actions, clicked };
}

async function waitStaffOnDevice(web, term, ms = 240000) {
  const start = Date.now();
  let last = { pinInfo: null, users: [] };
  while (Date.now() - start < ms) {
    const pinInfo = await readStaffPin(web);
    const users = await deviceUsers(term);
    last = { pinInfo, users: users.rows };
    const pin = (pinInfo.pins || [])[0];
    const byName = (users.rows || []).find((r) => r.includes(ctx.staffCode) || r.includes('NV-HTH') || r.includes(PREFIX));
    const byPin = pin && (users.rows || []).some((r) => new RegExp(`^${pin}\\b`).test(r));
    if (pin || byName || byPin) return { ok: true, ...last, pin: pin || ((byName || '').match(/^(\d{3,12})/) || [])[1] || '' };
    await web.waitForTimeout(10000);
  }
  await shot(term, 'SETUP', 'device-cho-pin');
  return { ok: false, ...last, pin: '' };
}

async function readStaffPin(web) {
  await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await searchGrid(web, ctx.staffCode);
  await waitForList(web);
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: ctx.staffCode }).first();
  const txt = mask((await row.innerText().catch(() => '')).replace(/\s+/g, ' ').trim());
  await shot(web, 'SETUP', 'nv-pin');
  const cells = (await row.locator('td').allInnerTexts().catch(() => [])).map((t) => t.replace(/\s+/g, ' ').trim());
  const pinCell = cells.find((t) => /^\d{3,12}$/.test(t) && t !== ctx.staffCode.replace(/\D/g, '') && !/^20\d{2}$/.test(t)) || '';
  return { txt, cells: cells.map(mask), pins: pinCell ? [pinCell] : [] };
}

async function enrollFinger(term, pin) {
  await openMachine(term);
  await term.locator('button, a, .nav-link').filter({ hasText: /Người dùng/ }).first().click();
  await term.waitForTimeout(700);
  const search = term.locator('input[placeholder*="PIN"], input[placeholder*="Tìm PIN"]').first();
  if (await search.isVisible().catch(() => false)) { await search.fill(pin); await term.waitForTimeout(400); }
  const row = term.locator(`tr#u-${pin}`).first();
  if (!(await row.count())) return { ok: false, detail: `không thấy PIN ${pin} để đăng ký vân tay` };
  await row.locator('button.dropdown-toggle').first().click({ force: true });
  await term.waitForTimeout(400);
  await shot(term, 'SETUP', 'enroll-finger-menu');
  await row.locator('.dropdown-item').filter({ hasText: /Đăng ký ngón 0/ }).first().click({ force: true });
  await term.waitForTimeout(800);
  const conf = term.getByRole('button', { name: /Đồng ý|Đăng ký|OK|Xác nhận/i }).last();
  if (await conf.isVisible().catch(() => false)) await conf.click().catch(() => {});
  await term.waitForTimeout(1500);
  if (await search.isVisible().catch(() => false)) await search.fill('').catch(() => {});
  const users = await deviceUsers(term);
  await shot(term, 'SETUP', 'enroll-finger-sau');
  const txt = (users.rows || []).find((r) => new RegExp(`^${pin}\\b`).test(r)) || '';
  return { ok: /\b0\b/.test(txt) || /vân tay/.test(users.text || ''), row: txt, users: users.rows };
}

async function addDeviceUser(term, pin, name) {
  await openMachine(term);
  await term.locator('button, a, .nav-link').filter({ hasText: /Người dùng/ }).first().click();
  await term.waitForTimeout(600);
  await term.locator('button').filter({ hasText: /Thêm người dùng/ }).first().click();
  await term.waitForTimeout(500);
  await shot(term, 'SETUP', 'them-user-form');
  const modal = term.locator('.modal.show, [role=dialog]').filter({ hasText: /Thêm người dùng/ }).last();
  await modal.waitFor({ timeout: 8000 }).catch(() => {});
  await modal.locator('#Input_Pin').fill(pin);
  await modal.locator('#Input_Name').fill(name.slice(0, 24));
  const faceFile = FACE_CANDIDATES.find((f) => fs.existsSync(f));
  const fileInp = modal.locator('input[type=file]').first();
  if (faceFile && await fileInp.count()) await fileInp.setInputFiles(faceFile).catch(() => {});
  await shot(term, 'SETUP', 'them-user-dien');
  await modal.locator('button').filter({ hasText: /Lưu/ }).last().click();
  await term.waitForTimeout(2500);
  ctx.addedDeviceUser = true;
  const users = await deviceUsers(term);
  await shot(term, 'SETUP', 'device-after-add');
  return { ok: users.rows.some((r) => r.startsWith(pin) || r.includes(` ${pin} `) || r.includes(pin)), users };
}

async function waitUnmapped(web, pin) {
  for (let i = 0; i < 15; i++) {
    await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
    await pickSchool(web);
    await waitForList(web);
    if ((await pageText(web)).includes(pin)) {
      await shot(web, 'SETUP', 'unmap');
      return { ok: true, i };
    }
    await web.waitForTimeout(3000);
  }
  await shot(web, 'SETUP', 'unmap-miss');
  return { ok: false };
}

async function mapPinToStaff(web, pin) {
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitForList(web);
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: pin }).first();
  if (!(await row.isVisible().catch(() => false))) return { ok: false, detail: `không thấy PIN ${pin} trên chưa ánh xạ` };
  const btns = await row.locator('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.innerText));
  const gan = row.locator('button[aria-label*="nhân viên" i], button[aria-label*="Gán"]').first();
  if (await gan.isVisible().catch(() => false)) await gan.click();
  else await row.locator('button').first().click({ force: true });
  await web.waitForTimeout(800);
  const modal = web.locator('.ant-modal:visible').last();
  await shot(web, 'SETUP', 'map-modal');
  const kind = modal.locator('.ant-select, .ant-radio-wrapper, label').filter({ hasText: /Nhân viên|Giáo viên/i }).first();
  if (await kind.isVisible().catch(() => false)) await kind.click().catch(() => {});
  const sel = modal.locator('.ant-select').first();
  if (await sel.isVisible().catch(() => false)) {
    await sel.click();
    await web.waitForTimeout(300);
    await modal.locator('input').last().fill(ctx.staffCode);
    await web.waitForTimeout(800);
    const opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: ctx.staffCode }).first();
    if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
    else {
      const opt2 = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: PREFIX }).first();
      if (await opt2.isVisible().catch(() => false)) await opt2.click({ force: true });
    }
  }
  await shot(web, 'SETUP', 'map-chon');
  await modal.locator('button').filter({ hasText: /^(Gán|Lưu|Xác nhận)$/ }).first().click();
  await web.waitForTimeout(1800);
  const toast = await toastText(web);
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  const still = (await pageText(web)).includes(pin);
  return { ok: !still, toast, buttons: btns, still };
}

async function punch(term, { pin, mode, date, time, state }) {
  await openMachine(term);
  await term.locator('button, a, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(500);
  await term.locator('input[name="pin"][list="pinList"]').fill(pin);
  await term.locator('select[name="verifyMode"]').selectOption({ label: mode }).catch(async () => {
    await term.locator('select[name="verifyMode"]').selectOption({ label: 'Khuôn mặt' }).catch(() => {});
  });
  await term.locator('select[name="state"]').selectOption({ label: state });
  const at = `${date}T${time}`;
  const atInp = term.locator('input[name="at"]');
  await atInp.evaluate((el, v) => {
    el.step = '1';
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, at);
  const filled = await atInp.inputValue();
  const unk = term.locator('#pfUnknown');
  if (await unk.isChecked().catch(() => false)) await unk.uncheck().catch(() => {});
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1400);
  const toast = await toastText(term);
  const body = await pageText(term);
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(1200);
  await term.getByText('Đẩy log ngay').first().click().catch(() => {});
  await term.waitForTimeout(1800);
  const blob = `${toast} ${body}`;
  const rejected = /chưa đăng ký|PIN chỉ gồm|không hợp lệ|thất bại/i.test(blob);
  const ok = /Đã ghi lượt/i.test(blob) && !rejected;
  return { toast: mask(toast || body.slice(0, 180)), body: mask(body.slice(0, 280)), ok, rejected, filled, at, pin, mode };
}

async function setHistoryDate(web, ymd) {
  const want = dmy(ymd);
  for (let attempt = 0; attempt < 4; attempt++) {
    for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
      const inp = web.locator(`input[placeholder="${ph}"]`).first();
      await inp.click({ force: true });
      await web.waitForTimeout(150);
      await inp.fill('');
      await inp.fill(want);
      await inp.press('Enter').catch(() => {});
      await web.waitForTimeout(200);
    }
    await web.keyboard.press('Escape').catch(() => {});
    const a = await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
    const b = await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
    if (a.includes(want) && b.includes(want)) return { ok: true, a, b };
  }
  const a = await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
  const b = await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
  return { ok: false, a, b };
}

async function openHistoryGvTab(web) {
  const tab = web.locator('.ant-layout-content .ant-tabs-tab, .ant-layout-content [role=tab], .ant-layout-content').getByText('Giáo viên/ nhân viên', { exact: true }).last();
  if (await tab.isVisible().catch(() => false)) {
    await tab.click();
    await web.waitForTimeout(1000);
    await waitForList(web);
  }
  const txt = await pageText(web);
  const ok = /bao-cao\/diem-danh/.test(web.url())
    && /Lịch sử điểm danh/.test(txt)
    && /MÃ NHÂN VIÊN|Tổng nhân viên/.test(txt)
    && !/MÃ HỌC SINH/.test(txt);
  return { ok, slice: mask(txt.slice(0, 400)) };
}
async function openHistoryHsTab(web) {
  const tab = web.locator('.ant-layout-content .ant-tabs-tab, .ant-layout-content [role=tab], .ant-layout-content').getByText('Học sinh', { exact: true }).last();
  if (await tab.isVisible().catch(() => false)) {
    await tab.click();
    await web.waitForTimeout(1000);
    await waitForList(web);
  }
  const txt = await pageText(web);
  const ok = /bao-cao\/diem-danh/.test(web.url())
    && /Lịch sử điểm danh/.test(txt)
    && /MÃ HỌC SINH|Tổng học sinh/.test(txt)
    && !/MÃ NHÂN VIÊN/.test(txt);
  return { ok, slice: mask(txt.slice(0, 400)) };
}

async function readHistory(web, { ymd, tabGv, query, needHint }) {
  let last = { rows: [], text: '', filter: null, datesOk: false, tabOk: !tabGv };
  for (let i = 0; i < 12; i++) {
    await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(800);
    await pickSchool(web);
    if (tabGv) {
      const tab = await openHistoryGvTab(web);
      last.tabOk = tab.ok;
      last.tabSlice = tab.slice;
      if (!tab.ok) {
        await web.waitForTimeout(600);
        continue;
      }
    } else {
      const tab = await openHistoryHsTab(web);
      last.tabOk = tab.ok;
      last.tabSlice = tab.slice;
      if (!tab.ok) {
        await web.waitForTimeout(600);
        continue;
      }
    }
    const filter = await setHistoryDate(web, ymd);
    const search = web.locator('input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
    if (await search.isVisible().catch(() => false) && query) await search.fill(query);
    await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await waitForList(web, 12000);
    const a = await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
    const b = await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
    const datesOk = a.includes(dmy(ymd)) && b.includes(dmy(ymd));
    const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => mask(t.replace(/\s+/g, ' ').trim()));
    last = { ...last, rows, text: mask(await pageText(web)), filter: { ...filter, a, b }, datesOk };
    if (!datesOk) {
      await web.waitForTimeout(800);
      continue;
    }
    if (!needHint) return last;
    if (rows.some((r) => r.includes(needHint) || timeInRow(r, needHint))) return last;
    if (i >= 8) return last;
    await web.waitForTimeout(4000);
  }
  return last;
}

function pickByTime(rows, time, hint) {
  return rows.find((r) => timeInRow(r, time) && (!hint || r.includes(hint))) || rows.find((r) => timeInRow(r, time)) || '';
}

async function runCase(web, term, c) {
  const ev = [];
  const punches = [];
  const seq = c.nvOnly
    ? [{ who: 'nv', pin: ctx.staffPin, mode: ctx.staffMode }]
    : (c.order === 'nv-hs'
      ? [{ who: 'nv', pin: ctx.staffPin, mode: ctx.staffMode }, { who: 'hs', pin: HS_PIN, mode: 'Khuôn mặt' }]
      : [{ who: 'hs', pin: HS_PIN, mode: 'Khuôn mặt' }, { who: 'nv', pin: ctx.staffPin, mode: ctx.staffMode }]);

  for (let i = 0; i < seq.length; i++) {
    const p = seq[i];
    const punched = await punch(term, { pin: p.pin, mode: p.mode, date: c.date, time: c.time, state: 'Vào' });
    ev.push(await shot(term, c.id, `punch-${p.who}`));
    punches.push({ ...p, ...punched });
    if (!punched.ok) {
      return result(c.id, 'FAIL', `punch ${p.who} PIN ${p.pin} ${c.date} ${c.time} lỗi toast=${punched.toast}; filled=${punched.filled}`, ev, { punches });
    }
    if (punched.filled && !String(punched.filled).startsWith(c.date)) {
      return result(c.id, 'BLOCKED', `ô giờ không nhận ngày ${c.date}: filled=${punched.filled}`, ev, { blockedCause: 'TOOL', punches });
    }
  }

  const histNv = await readHistory(web, { ymd: c.date, tabGv: true, query: ctx.staffCode, needHint: ctx.staffCode });
  ev.push(await shot(web, c.id, 'history-nv'));
  const histHsNv = await readHistory(web, { ymd: c.date, tabGv: false, query: ctx.staffCode, needHint: '' });
  ev.push(await shot(web, c.id, 'history-hs-tim-nv'));
  let histHs = { rows: [], datesOk: true, tabOk: true };
  if (!c.nvOnly) {
    histHs = await readHistory(web, { ymd: c.date, tabGv: false, query: HS_CODE, needHint: HS_CODE });
    ev.push(await shot(web, c.id, 'history-hs'));
  }
  const histNvHs = c.nvOnly ? { rows: [] } : await readHistory(web, { ymd: c.date, tabGv: true, query: HS_CODE, needHint: '' });
  if (!c.nvOnly) ev.push(await shot(web, c.id, 'history-nv-tim-hs'));

  if (!histNv.tabOk) {
    return result(c.id, 'INVALIDATED', `không mở được tab Giáo viên/nhân viên trên lịch sử: ${histNv.tabSlice || ''}`, ev, { blockedCause: 'TOOL' });
  }
  if (!histHsNv.tabOk) {
    return result(c.id, 'INVALIDATED', `không mở được tab Học sinh khi tìm NV: ${histHsNv.tabSlice || ''}`, ev, { blockedCause: 'TOOL' });
  }
  if (!c.nvOnly && !histHs.tabOk) {
    return result(c.id, 'INVALIDATED', `không mở được tab Học sinh: ${histHs.tabSlice || ''}`, ev, { blockedCause: 'TOOL' });
  }
  if (!c.nvOnly && histNvHs.tabOk === false) {
    return result(c.id, 'INVALIDATED', `không mở được tab Giáo viên/nhân viên khi tìm HS: ${histNvHs.tabSlice || ''}`, ev, { blockedCause: 'TOOL' });
  }
  if (!histNv.datesOk || (!c.nvOnly && !histHs.datesOk)) {
    return result(c.id, 'INVALIDATED', `bộ lọc ngày không khớp ${c.date}: nv=${JSON.stringify(histNv.filter)} hs=${JSON.stringify(histHs.filter)}`, ev, { blockedCause: 'TOOL' });
  }

  const nvRow = pickByTime(histNv.rows, c.time, ctx.staffCode) || histNv.rows.find((r) => r.includes(ctx.staffCode)) || '';
  const hsRow = c.nvOnly ? '' : (pickByTime(histHs.rows, c.time, HS_CODE) || histHs.rows.find((r) => r.includes(HS_CODE)) || '');
  const nvOnHsTab = (histHsNv.rows || []).some((r) => r.includes(ctx.staffCode) || r.includes(PREFIX) || r.includes('NV-HTH'));
  const hsOnNvTab = !c.nvOnly && (histNvHs.rows || []).some((r) => r.includes(HS_CODE) || r.includes('HS-00-70'));

  const nvLab = normLabel(nvRow);
  const hsLab = normLabel(hsRow);
  const nvShiftOk = c.expectNv === 'Ngoài ca'
    ? (/Ngoài ca/.test(nvRow) && !/Buổi sáng/.test(nvRow))
    : /Hành chính sáng/.test(nvRow);
  const hsShiftOk = c.nvOnly ? true : (c.expectHs === 'Ngoài ca' ? /Ngoài ca/.test(hsRow) : /Buổi sáng/.test(hsRow));
  const nvTimeOk = timeInRow(nvRow, c.time);
  const hsTimeOk = c.nvOnly ? true : timeInRow(hsRow, c.time);

  const parts = [
    `ngày=${c.date}`,
    `giờ=${c.time}`,
    `NV hàng=${nvRow || '(trống)'}`,
    `NV nhãn=${nvLab || '(không đọc)'} caOK=${nvShiftOk}`,
    c.nvOnly ? 'HS=không chấm' : `HS hàng=${hsRow || '(trống)'}`,
    c.nvOnly ? '' : `HS nhãn=${hsLab || '(không đọc)'} caOK=${hsShiftOk}`,
    `NV trên tab HS=${nvOnHsTab}`,
    c.nvOnly ? '' : `HS trên tab NV=${hsOnNvTab}`,
    `punch=${punches.map((p) => `${p.who}:${p.ok}`).join(',')}`,
  ].filter(Boolean);
  const actual = parts.join('; ');

  if (!nvRow || !nvTimeOk) {
    return result(c.id, 'FAIL', `không thấy hàng NV trên tab Giáo viên/nhân viên; ${actual}`, ev);
  }
  if (!c.nvOnly && (!hsRow || !hsTimeOk)) {
    return result(c.id, 'FAIL', `không thấy hàng HS trên tab Học sinh; ${actual}`, ev);
  }

  let ok = nvShiftOk && nvLab === c.expectNv && !nvOnHsTab;
  if (!c.nvOnly) ok = ok && hsShiftOk && hsLab === c.expectHs && !hsOnNvTab;
  if (c.nvOnly && /Buổi sáng/.test(nvRow)) ok = false;

  if (ctx.lastActual && ctx.lastActual === actual) {
    return result(c.id, 'INVALIDATED', `E-01b kết quả trùng case trước từng byte: ${actual}`, ev);
  }
  ctx.lastActual = actual;
  if (!ev.length) return result(c.id, 'BLOCKED', 'thiếu ảnh bằng chứng', ev, { blockedCause: 'TOOL' });
  return result(c.id, ok ? 'PASS' : 'FAIL', actual, ev);
}

async function deleteDeviceUser(term, pin) {
  if (!pin) return { skipped: true };
  await openMachine(term);
  await term.locator('button, a, .nav-link').filter({ hasText: /Người dùng/ }).first().click();
  await term.waitForTimeout(800);
  const search = term.locator('input[placeholder*="PIN"], input[placeholder*="Tìm PIN"]').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill(pin);
    await term.waitForTimeout(500);
  }
  const row = term.locator(`tr#u-${pin}, table tbody tr`).filter({ hasText: pin }).filter({ hasText: /Người dùng|Đăng ký trên máy|Server đẩy/ }).first();
  if (!(await row.count())) return { gone: true, already: true };
  await row.scrollIntoViewIfNeeded().catch(() => {});
  await row.locator('button.dropdown-toggle').first().click({ force: true });
  await term.waitForTimeout(400);
  await row.locator('.dropdown-item').filter({ hasText: /Xóa người dùng/i }).first().click({ force: true });
  await term.waitForTimeout(500);
  const conf = term.getByRole('button', { name: /^Đồng ý$/ }).last();
  if (await conf.isVisible().catch(() => false)) await conf.click();
  await term.waitForTimeout(1800);
  if (await search.isVisible().catch(() => false)) await search.fill('').catch(() => {});
  const users = await deviceUsers(term);
  return { gone: !users.rows.some((r) => new RegExp(`^${pin}\\b`).test(r)), users: users.rows };
}

async function sweepStaff(web) {
  await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitForList(web);
  let deleted = 0;
  for (let i = 0; i < 20; i++) {
    await searchGrid(web, PREFIX).catch(() => {});
    await waitForList(web);
    const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: PREFIX }).first();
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
  await searchGrid(web, PREFIX).catch(() => {});
  await waitForList(web);
  const remain = await web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: PREFIX }).count();
  await shot(web, 'CLEANUP', 'nv-sau-don');
  return { deleted, remain };
}

async function envGate(web, term) {
  const httpWeb = await fetch(BASE, { redirect: 'manual' }).then((r) => r.status).catch((e) => String(e));
  const httpTerm = await fetch(TERM, { redirect: 'manual' }).then((r) => r.status).catch((e) => String(e));
  await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await web.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
  const school = await pickSchool(web);
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitForList(web);
  const ca = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
  await shot(web, 'GATE', 'ca');
  await web.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await pickSchool(web);
  await web.waitForTimeout(800);
  const lich = mask((await pageText(web)).slice(0, 600));
  await openMachine(term);
  const machine = mask((await pageText(term)).slice(0, 400));
  const online = /Online/i.test(machine) && machine.includes(SERIAL);
  await shot(term, 'GATE', 'may');
  const users = await deviceUsers(term);
  await shot(term, 'GATE', 'users');
  return { httpWeb, httpTerm, school, ca, lich, online, users: users.rows, machineHasSerial: machine.includes(SERIAL) };
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  xacNhanDungHe(BASE, BASE);
  const cred = loadCred();
  const self = require('child_process').execSync('node shared/measurement-integrity/selftest.js', {
    cwd: path.join(ROOT, '..', '..'), encoding: 'utf8',
  }).trim();
  if (!/0 hỏng/.test(self)) throw new Error('Self-test không đạt');

  const stamp = String(Date.now()).slice(-8);
  ctx.staffCode = `NVHTH${stamp}`;
  ctx.staffName = `${PREFIX}-${stamp}`;
  ctx.staffPin = '2027';

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 1100 } });
  const web = await context.newPage();
  const term = await context.newPage();
  const results = [];
  let setup = {};
  let cleanupInfo = {};
  let gate = {};

  try {
    await loginWeb(web, cred.user, cred.pass);
    await loginTerm(term, cred.termKey);
    gate = await envGate(web, term);
    fs.writeFileSync(path.join(OUT, 'GATE.json'), JSON.stringify(gate, null, 2));
    if (!String(gate.school).includes(SCHOOL) || !gate.online || !gate.machineHasSerial) {
      throw new Error(`Cổng môi trường hỏng: ${JSON.stringify({ school: gate.school, online: gate.online, serial: gate.machineHasSerial })}`);
    }
    const nvCa = (gate.ca || []).find((r) => /Hành chính sáng/.test(r)) || '';
    const hsCa = (gate.ca || []).find((r) => /Buổi sáng/.test(r) && /Học sinh/.test(r)) || '';
    if (!/06:30:00/.test(nvCa) || !/07:15:00/.test(nvCa) || !/11:00:00/.test(nvCa) || !/11:45:00/.test(nvCa)) {
      throw new Error(`Ca Hành chính sáng lệch probe: ${nvCa}`);
    }
    if (!/06:30:00/.test(hsCa) || !/11:30:00/.test(hsCa)) {
      throw new Error(`Ca Buổi sáng lệch probe: ${hsCa}`);
    }

    const created = await createNv(web);
    setup.created = created;
    if (!created.found) {
      results.push(result('SETUP', 'BLOCKED', `Không tạo được NV ${ctx.staffCode}. toast=${created.toast}; err=${(created.errs || []).join(';')}; save=${JSON.stringify(created.saveNet)}; net=${JSON.stringify(created.nets).slice(0, 800)}`, [], { blockedCause: 'DATA' }));
    } else {
      const enrolled = await enrollFace(web);
      setup.enrolled = enrolled;
      setup.push = await tryPushStaffToDevice(web);
      const waited = await waitStaffOnDevice(web, term, enrolled.ok ? 240000 : 30000);
      setup.waitSync = waited;
      let pinInfo = waited.pinInfo || await readStaffPin(web);
      setup.pinAfterEnroll = pinInfo;
      setup.pinWait = pinInfo;

      let users = await deviceUsers(term);
      setup.usersAfterEnroll = users.rows;
      const pinOnDevice = (users.rows || []).map((r) => (r.match(/^(\d{3,12})/) || [])[1]).filter(Boolean);
      const pushedPin = (pinInfo.pins || []).find((p) => p !== HS_PIN && p !== '1002')
        || pinOnDevice.find((p) => p !== HS_PIN && p !== '1002' && p !== '2026');
      if (pushedPin) ctx.staffPin = pushedPin;

      let hasPin = (users.rows || []).some((r) => new RegExp(`^${ctx.staffPin}\\b`).test(r));
      if (!hasPin) {
        const added = await addDeviceUser(term, ctx.staffPin, ctx.staffName);
        setup.added = { ok: added.ok, users: added.users.rows };
        hasPin = added.ok;
      }
      if (hasPin && !(users.rows || []).some((r) => new RegExp(`^${ctx.staffPin}\\b`).test(r) && /mặt|face/i.test(r))) {
        setup.enrollFinger = await enrollFinger(term, ctx.staffPin);
      }
      users = await deviceUsers(term);
      const nvUser = (users.rows || []).find((r) => new RegExp(`^${ctx.staffPin}\\b`).test(r)) || '';
      ctx.staffMode = /Khuôn mặt|mặt/i.test(nvUser) || enrolled.ok ? 'Khuôn mặt' : 'Vân tay';
      const probePunch = await punch(term, { pin: ctx.staffPin, mode: ctx.staffMode, date: '2027-04-07', time: '07:55:00', state: 'Vào' });
      setup.probePunch = { ok: probePunch.ok, toast: probePunch.toast, mode: ctx.staffMode };
      if (!probePunch.ok && ctx.staffMode !== 'Vân tay') {
        setup.enrollFinger = setup.enrollFinger || await enrollFinger(term, ctx.staffPin);
        const probeFp = await punch(term, { pin: ctx.staffPin, mode: 'Vân tay', date: '2027-04-07', time: '07:57:00', state: 'Vào' });
        setup.probeFp = { ok: probeFp.ok, toast: probeFp.toast };
        if (probeFp.ok) ctx.staffMode = 'Vân tay';
      }
      if (!(pinInfo.pins || []).includes(ctx.staffPin)) {
        const unmapped = await waitUnmapped(web, ctx.staffPin);
        setup.unmapped = unmapped;
        if (unmapped.ok) setup.mapped = await mapPinToStaff(web, ctx.staffPin);
        pinInfo = await readStaffPin(web);
        setup.pinAfterMap = pinInfo;
      }

      users = await deviceUsers(term);
      setup.usersReady = users.rows;
      setup.staffPin = ctx.staffPin;
      setup.staffMode = ctx.staffMode;
      fs.writeFileSync(path.join(OUT, 'SETUP.json'), JSON.stringify(setup, null, 2));

      const ready = (users.rows || []).some((r) => r.includes(ctx.staffPin));
      if (!ready) {
        results.push(result('SETUP', 'BLOCKED', `NV đã tạo nhưng PIN ${ctx.staffPin} chưa có trên máy. users=${users.rows.join(' || ')} setup=${JSON.stringify(setup).slice(0, 900)}`, [], { blockedCause: 'DATA' }));
      } else {
        for (const c of CASES) {
          const r = await runCase(web, term, c);
          results.push(r);
          fs.writeFileSync(path.join(OUT, 'RESULTS.partial.json'), JSON.stringify({ results, setup: { staffPin: ctx.staffPin, staffMode: ctx.staffMode, staffCode: ctx.staffCode } }, null, 2));
          if (c.id === 'CANARY-NV' && r.status !== 'PASS') {
            for (const rest of CASES.filter((x) => x.id !== 'CANARY-NV')) {
              results.push(result(rest.id, 'BLOCKED', `Canary NV không đạt — dừng case đồng thời. canary=${r.actual}`, [], { blockedCause: 'DATA' }));
            }
            break;
          }
        }
      }
    }
  } catch (e) {
    results.push(result('RUN', 'BLOCKED', `exception: ${String(e && e.stack ? e.stack : e).slice(0, 500)}`, [], { blockedCause: 'ENV' }));
    await shot(web, 'RUN', 'exception-web').catch(() => {});
  } finally {
    try {
      const nv = await sweepStaff(web);
      await web.waitForTimeout(3000);
      const pinGone = await deleteDeviceUser(term, ctx.staffPin);
      const users = await deviceUsers(term).catch(() => ({ rows: [] }));
      await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' }).catch(() => {});
      await pickSchool(web).catch(() => {});
      const nvLeft = (await pageText(web).catch(() => '')).includes(PREFIX);
      const pinLeft = (users.rows || []).some((r) => new RegExp(`^${ctx.staffPin}\\b`).test(r));
      cleanupInfo = { nv, pinGone, usersAfter: users.rows, nvLeft, pinLeft, staffPin: ctx.staffPin };
      if (nv.remain > 0 || nvLeft || pinLeft) cleanupInfo.status = 'CLEANUP_FAILED';
      else cleanupInfo.status = 'CLEAN';
    } catch (e) {
      cleanupInfo = { status: 'CLEANUP_FAILED', err: String(e.message || e) };
    }
    await browser.close();
  }

  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const inv = results.filter((r) => r.status === 'INVALIDATED').length;
  const vt = dauVanTay({
    baseUrl: `${BASE} + ${TERM}`,
    taiKhoan: cred.user,
    runId: RUN_ID,
    ghiChu: 'GV/NV vào đồng thời với HS · máy 8465561899 · HS PIN 1000 · NV QA-AUTOTEST',
  });
  const lines = [
    khoiMarkdown(vt),
    '# Báo cáo — GV/NV vào đồng thời với học sinh (hthvietteltest)',
    '',
    `- **Tiến độ:** ${results.length} mục · PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · INVALIDATED ${inv}`,
    `- **Cổng dụng cụ đo:** ${self}`,
    `- **Ca HS Buổi sáng:** ${(gate.ca || []).find((r) => /Buổi sáng/.test(r)) || ''}`,
    `- **Ca NV Hành chính sáng:** ${(gate.ca || []).find((r) => /Hành chính sáng/.test(r)) || ''}`,
    `- **NV:** mã \`${ctx.staffCode}\` · PIN máy \`${ctx.staffPin}\` · phương thức \`${ctx.staffMode}\``,
    `- **HS:** \`${HS_CODE}\` · PIN \`${HS_PIN}\` · Khuôn mặt`,
    `- **Dọn:** ${JSON.stringify(cleanupInfo)}`,
    '',
    '## Expected (D-09 · D-10 · ca live trên /thiet-lap/ca)',
    '- NV gắn ca **Hành chính sáng**, không dùng ca học sinh.',
    '- Tab Học sinh không có hàng NV; tab Giáo viên/nhân viên không có hàng HS.',
    '- Nhãn NV theo mốc ca Hành chính sáng: 06:30 / muộn 07:15 / kết thúc 11:45.',
    '- Nhãn HS theo mốc ca Buổi sáng: 06:30 / muộn 07:15 / kết thúc 11:30.',
    '- Giả lập không bấm hai PIN trong cùng một mili-giây; mỗi case gửi hai lượt **cùng ngày giờ** (ô `at`).',
    '',
    '| ID | Kết quả | Thực tế |',
    '|---|---|---|',
    ...results.map((r) => `| ${r.id} | ${r.status} | ${String(r.actual).replace(/\|/g, '/').slice(0, 400)} |`),
    '',
    '## SETUP',
    '```json',
    JSON.stringify({ created: setup.created && { found: setup.created.found, toast: setup.created.toast, save: setup.created.saveNet }, staffPin: ctx.staffPin, staffMode: ctx.staffMode, usersReady: setup.usersReady }, null, 2),
    '```',
    '',
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify({ runId: RUN_ID, results, setup, gate, cleanup: cleanupInfo, self }, null, 2));
  console.log(JSON.stringify({ runId: RUN_ID, pass, fail, blocked, inv, staffPin: ctx.staffPin, staffMode: ctx.staffMode, cleanup: cleanupInfo, results: results.map((r) => ({ id: r.id, status: r.status, actual: r.actual.slice(0, 240) })) }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
