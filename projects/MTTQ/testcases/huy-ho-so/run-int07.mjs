/**
 * Runner T2 cho INT07_01…64 (Hủy hồ sơ nhập sai) trên UAT MTTQ — run-tc.
 * Người hủy = Ban dân chủ MTTQ ở B1 (decisions.md D-09). Mật khẩu chỉ đọc từ account.md, không ghi ra kết quả.
 * Chạy: node projects/MTTQ/testcases/huy-ho-so/run-int07.mjs [--tc INT07_01,INT07_02]
 */
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { testcases } from './tc-data/cases.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');
const { Client } = createRequire(import.meta.url)(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const ExcelJS = createRequire(path.join(REPO, 'package.json'))('exceljs');

const BASE = 'https://ubmattran-caobang.ddns.net';
const RUN_ID = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '').slice(0, 12);
const OUT = path.join(REPO, 'projects/MTTQ/results/huy-ho-so', RUN_ID);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });
const SHEET = 'Hủy hồ sơ nhập sai';
const ONLY = (process.argv.find((a, i) => process.argv[i - 1] === '--tc') || '').split(',').filter(Boolean);

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const adminRow = md.split('\n').map((l) => l.split('|').map((c) => c.trim().replace(/`/g, ''))).find((c) => c[2] === 'admin');
const QA_PASS = process.env.MTTQ_QA_PASS || (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || [])[1];
const ADMIN_PASS = adminRow ? adminRow[3] : '';
if (!QA_PASS || !ADMIN_PASS) { console.error('Thiếu mật khẩu trong account.md'); process.exit(2); }
const pw = (u) => (u === 'admin' ? ADMIN_PASS : QA_PASS);

const BAN_TINH = 'QA-AUTOTEST-ban-tinh';
const BAN_XA = 'QA-AUTOTEST-ban-xa';
const MTTQ_TINH = 'QA-AT-mttq-tinh';
const MTTQ_XA = 'QA-AT-mttq-xa-a';

// ───────── dụng cụ đo: vệ sinh dữ liệu thu được (E-01) ─────────
const BANNED = ['Đang tải', 'Đang tìm kiếm', 'Loading', 'Vui lòng thử lại', 'Đã có lỗi', ''];
function hygiene(all) {
  const rows = all.filter((r) => r.status === 'Passed' || r.status === 'Failed');
  const p = [];
  for (let i = 1; i < rows.length; i++) if (rows[i].actual && rows[i].actual === rows[i - 1].actual) p.push(`${rows[i].id} trùng byte với ${rows[i - 1].id}`);
  for (const r of rows) if (BANNED.includes((r.actual || '').trim())) p.push(`${r.id} trùng chuỗi mẫu «${r.actual}»`);
  return p;
}
function contains(hay, needle) {
  const n = (s) => (s || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  return n(hay).includes(n(needle));
}
function selfTest() {
  const t = [
    hygiene([{ id: 'a', status: 'Passed', actual: 'X' }, { id: 'b', status: 'Failed', actual: 'X' }]).length === 1,
    hygiene([{ id: 'a', status: 'Passed', actual: 'Đang tải' }]).length === 1,
    hygiene([{ id: 'a', status: 'Passed', actual: 'A 1' }, { id: 'b', status: 'Passed', actual: 'B 2' }]).length === 0,
    hygiene([{ id: 'a', status: 'Blocked', actual: 'Y' }, { id: 'b', status: 'Blocked', actual: 'Y' }]).length === 0,
    contains('Lý do:  Nhập   sai\nđịa bàn', 'Nhập sai địa bàn'),
    contains('Nhập sai địa bàn'.normalize('NFD'), 'Nhập sai địa bàn'),
    !contains('Nhập sai', 'Nhập sai địa bàn'),
  ];
  return { ok: t.every(Boolean), detail: `${t.filter(Boolean).length}/${t.length}` };
}

// ───────── phiên ─────────
const browser = await chromium.launch({ headless: true });
const sessions = {};
async function ui(user, key = user, viewport = { width: 1366, height: 900 }) {
  if (sessions[key]) return sessions[key].page;
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  page.__net = [];
  page.on('response', (r) => { if (r.request().method() === 'POST' || r.status() >= 500) page.__net.push({ url: r.url().replace(BASE, ''), status: r.status(), m: r.request().method() }); });
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('input[name="LoginInput.Password"]').fill(pw(user));
  await Promise.all([page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 25000 }).catch(() => {}), page.locator('button[type=submit]').first().click()]);
  if (/Login/i.test(page.url())) throw Object.assign(new Error(`Không đăng nhập được ${user}`), { cause: 'ACCOUNT' });
  sessions[key] = { ctx, page };
  return page;
}
async function closeSession(key) { if (sessions[key]) { await sessions[key].ctx.close().catch(() => {}); delete sessions[key]; } }
const clients = {};
async function cli(user) {
  if (clients[user]) return clients[user];
  const c = new Client(user);
  const r = await c.login(user, pw(user));
  if (!r.ok) throw Object.assign(new Error(`API không đăng nhập được ${user}: ${r.reason}`), { cause: 'ACCOUNT' });
  clients[user] = c;
  return c;
}

// ───────── dữ liệu & thao tác ─────────
const created = {}; // tc → [id]
const codes = {}; // tc → [mã KN do server cấp]
const allCreated = [];
const mark = (tc) => `QA-AUTOTEST ${tc} ${RUN_ID}`;

async function findByMark(text, del = 'false') {
  const a = await cli('admin');
  const q = await a.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: del, filter: text, maxResultCount: '50', skipCount: '0' }));
  return (q.data?.items || []).filter((p) => (p.contentPreview || '').includes(text));
}
async function item(id, del = 'false') {
  const a = await cli('admin');
  const q = await a.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: del, filter: RUN_ID, maxResultCount: '200', skipCount: '0' }));
  return (q.data?.items || []).find((p) => p.id === id) || null;
}
async function assertQa(id) {
  const it = await item(id);
  if (!it || !(it.contentPreview || '').startsWith('QA-AUTOTEST INT07')) throw Object.assign(new Error(`Chốt an toàn: ${id} không phải hồ sơ QA-AUTOTEST INT07 — không gửi request`), { cause: 'DATA' });
}
async function pick(page, id, re) {
  return page.evaluate(({ id, re }) => {
    const el = document.getElementById(id); if (!el || !el.options) return null;
    const opts = [...el.options].filter((o) => o.value);
    const hit = opts.find((o) => new RegExp(re, 'i').test(o.textContent || '')) || opts[0]; if (!hit) return null;
    const inst = el.ej2_instances && el.ej2_instances[0];
    if (inst) { inst.value = inst.getModuleName && /multi/i.test(inst.getModuleName()) ? [hit.value] : hit.value; inst.dataBind(); } else { hit.selected = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
    return (hit.textContent || '').trim();
  }, { id, re });
}
async function createHoSo(tc, { level = 'tinh', creator, suffix = '', content } = {}) {
  creator = creator || (level === 'tinh' ? MTTQ_TINH : MTTQ_XA);
  const page = await ui(creator);
  const text = content || mark(tc) + suffix;
  await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1200);
  await page.locator('#SenderFullName').fill(`QA-AUTOTEST Nguyễn Thị Hoà ${tc}`);
  await page.locator('#Content').fill(text);
  await page.locator('#SenderPhone').fill('0900000000');
  await page.locator('#SenderEmail').fill(`qa-autotest-${tc.toLowerCase()}-${RUN_ID}${suffix ? '-' + suffix.replace(/\W/g, '') : ''}@example.com`);
  await page.locator('#SenderAddress').fill('QA-AUTOTEST địa chỉ kiểm thử');
  await pick(page, 'HandlingLevel', level === 'tinh' ? 'tỉnh' : 'xã');
  await page.waitForTimeout(700);
  await pick(page, 'AreaWardId', level === 'tinh' ? 'thục phán' : 'đình phong');
  for (const [k, re] of [['CategoryId', 'LV00'], ['SituationStatus', 'mới tiếp nhận'], ['CitizenAudienceIds', 'nông dân'], ['ReceptionSource', 'tiếp xúc cử tri']]) await pick(page, k, re);
  await page.evaluate(() => { const h = document.getElementById('cvReceivedAt') || document.getElementById('ReceivedAt'); const i = h?.ej2_instances?.[0]; if (i) { i.value = new Date(2026, 9, 1, 8, 0); i.dataBind?.(); } });
  await page.locator('#CreateManualSubmitBtn').click();
  await page.waitForTimeout(3500);
  let dup = '';
  if (await page.locator('#PetitionDuplicateForceCreateBtn').isVisible().catch(() => false)) {
    dup = ((await page.locator('#PetitionDuplicateModal').innerText().catch(() => '')) || '').replace(/\s+/g, ' ').slice(0, 400);
    await page.locator('#PetitionDuplicateForceCreateBtn').click();
    await page.waitForTimeout(3000);
  }
  let hits = [];
  for (let i = 0; i < 5 && !hits.length; i++) { hits = await findByMark(text); if (!hits.length) await page.waitForTimeout(1500); }
  const it = hits[0];
  if (!it) throw Object.assign(new Error(`Không tạo được hồ sơ cho ${tc}${dup ? ' (popup nghi trùng: ' + dup.slice(0, 120) + ')' : ''}`), { cause: 'DATA' });
  (created[tc] = created[tc] || []).push(it.id);
  (codes[tc] = codes[tc] || []).push(it.petitionId || it.id.slice(0, 8));
  allCreated.push(it.id);
  return { id: it.id, it, dup };
}
async function detail(page, id) {
  const r = await page.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1500);
  const t = (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const g = (l, s) => (t.match(new RegExp(l + '\\s+(.{1,70}?)\\s+(' + s + ')')) || [])[1] || null;
  const btns = await page.evaluate(() => [...document.querySelectorAll('button, a.btn')].filter((b) => b.offsetParent !== null)
    .map((b) => ({ t: (b.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40), tg: b.getAttribute('data-bs-target') || '', f: (b.getAttribute('formaction') || '') })).filter((b) => b.t)).catch(() => []);
  const http = r ? r.status() : 0;
  const notFound = /Error\?httpStatusCode=(403|404)|AccessDenied/i.test(page.url()) || http >= 400;
  return {
    http, url: page.url().replace(BASE, '').replace(id, '{id}'), notFound,
    trangThai: g('Trạng thái', 'Hạn|Lĩnh|Giai'), giaiDoan: g('Giai đoạn', 'Trạng|Hạn|Đơn'),
    hasHuy: btns.some((b) => b.tg === '#modalCancel') || (await page.locator('[data-bs-target="#modalCancel"]').count().catch(() => 0)) > 0, btns: btns.map((b) => b.t), text: t,
    maTC: (t.match(/TC-\d{8}-[A-F0-9]+/) || t.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || null,
  };
}
async function tiepNhan(page, id) {
  await detail(page, id);
  const b = page.locator('button[formaction*="handler=StartAssignment"]').first();
  if (await b.isVisible().catch(() => false)) { await b.click(); await page.waitForTimeout(2500); return true; }
  return false;
}
async function openCancel(page) {
  const trig = page.locator('[data-bs-target="#modalCancel"]').first();
  if (!(await trig.isVisible().catch(() => false))) {
    const sheet = page.locator('button:has-text("Thao tác")').first();
    if (await sheet.isVisible().catch(() => false)) { await sheet.click(); await page.waitForTimeout(800); page.__usedSheet = true; }
  }
  await trig.click({ timeout: 10000 });
  await page.locator('#modalCancel.show').waitFor({ timeout: 8000 });
  await page.waitForTimeout(400);
}
async function toastText(page) {
  return ((await page.locator('.toast, #toast-container, .abp-toast, .alert, .swal2-popup').allInnerTexts().catch(() => [])).join(' | ')).replace(/\s+/g, ' ').slice(0, 250);
}
async function cancelUI(page, id, reason, { dbl = false, fill = true } = {}) {
  const d = await detail(page, id);
  if (!d.hasHuy) return { ok: false, why: 'không có nút «Hủy tiếp nhận»', d };
  await openCancel(page);
  if (fill) await page.locator('#CancelReason').fill(reason);
  const btn = page.locator('#modalCancel button[type=submit]');
  const label = (await btn.innerText()).trim();
  const before = page.__net.length;
  if (dbl) await btn.dblclick(); else await btn.click();
  await page.waitForTimeout(3500);
  const reqs = page.__net.slice(before).filter((n) => /handler=Cancel/i.test(n.url));
  return { ok: true, label, toast: await toastText(page), modalStill: await page.locator('#modalCancel.show').isVisible().catch(() => false), reqs, five: page.__net.slice(before).filter((n) => n.status >= 500) };
}
async function history(page, id) {
  await detail(page, id);
  const body = (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  let modal = '';
  const t = page.locator('[data-bs-target="#modalPetitionHistory"]').first();
  if (await t.isVisible().catch(() => false)) {
    await t.click(); await page.waitForTimeout(2000);
    modal = ((await page.locator('#modalPetitionHistory').innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  }
  return { body, modal, all: body + ' ' + modal };
}
function count(hay, needle) { const n = (s) => s.normalize('NFC'); return n(hay).split(n(needle)).length - 1; }
async function transition(page, id, re, note = 'QA-AUTOTEST chuyển bước INT07', prefer = null) {
  const d = await detail(page, id);
  const b = page.locator('button[data-bs-target="#modalExecuteTransition"], button[data-bs-target="#modalCrossHandoff"]').filter({ hasText: re }).first();
  if (!(await b.isVisible().catch(() => false))) return { ok: false, btns: d.btns };
  const target = await b.getAttribute('data-bs-target');
  await b.click();
  await page.locator(`${target}.show`).waitFor({ timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
  // chọn giá trị đầu tiên cho mọi select bắt buộc còn trống, điền ghi chú/lý do
  await page.evaluate(({ target, prefer }) => {
    const m = document.querySelector(target);
    m.querySelectorAll('select').forEach((s) => { if (!s.value || (prefer && ![...s.selectedOptions].some((o) => new RegExp(prefer, 'i').test(o.textContent)))) { const opts = [...s.options].filter((x) => x.value); const o = (prefer && opts.find((x) => new RegExp(prefer, 'i').test(x.textContent))) || (!s.value && opts[0]); if (o) { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); const i = s.ej2_instances?.[0]; if (i) { i.value = o.value; i.dataBind(); } } } });
  }, { target, prefer });
  const ta = page.locator(`${target} textarea`);
  for (let i = 0; i < await ta.count(); i++) if (await ta.nth(i).isVisible().catch(() => false)) await ta.nth(i).fill(note);
  await page.locator(`${target} button[type=submit]`).first().click();
  await page.waitForTimeout(3500);
  return { ok: true, modalStill: await page.locator(`${target}.show`).isVisible().catch(() => false), toast: await toastText(page) };
}
async function tokenOf(c, id) {
  for (const pth of [id ? `/admin/Petitions/Detail/${id}` : null, '/admin/Petitions', '/admin/Petitions/CreateManual', '/admin/Home', '/admin/Account/Manage'].filter(Boolean)) {
    const r = await c.get(pth);
    if (r.status >= 400) continue;
    const html = await r.text();
    const t = (html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/) || html.match(/value="([^"]+)"[^>]*name="__RequestVerificationToken"/) || [])[1];
    if (t) return t;
  }
  const x = c.cookie && c.cookie('XSRF-TOKEN');
  return x ? decodeURIComponent(x) : null;
}
async function postCancel(c, id, fields, { tokenFrom } = {}) {
  await assertQa(id);
  const token = fields.__RequestVerificationToken === undefined ? await tokenOf(c, tokenFrom) : fields.__RequestVerificationToken;
  const f = { ...fields };
  if (token === null || token === false) delete f.__RequestVerificationToken; else f.__RequestVerificationToken = token;
  const r = await c.postForm(`/admin/Petitions/Detail/${id}?handler=Cancel`, f);
  return { status: r.status, finalUrl: (r.finalUrl || '').replace(BASE, '').replace(id, '{id}'), hadToken: !!token };
}
async function statusOf(id) { const it = await item(id); return it ? { status: it.status, label: it.statusLabel, stage: it.workflowStage, stageLabel: it.workflowStageLabel, unit: it.assignedOrganizationUnitName } : null; }
const isCancelled = (s) => !!s && (s.status === 'CANCELLED' || /hủy tiếp nhận/i.test(s.label || ''));
async function shot(page, tc, name) {
  const p = path.join(EV, tc, `${tc}__${name}.png`);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  await page.screenshot({ path: p, fullPage: false }).catch(() => {});
  return path.relative(REPO, p).replace(/\\/g, '/');
}
async function banHolder(id) {
  const s = await statusOf(id);
  if (!s || !/Ban dân chủ/i.test(s.unit || '')) return { user: null, s };
  return { user: /tỉnh/i.test(s.unit) ? BAN_TINH : BAN_XA, s };
}
async function cleanupIds(ids) {
  const a = await cli('admin');
  const out = [];
  for (const id of ids) {
    // 2026-10-06: DELETE /api/app/petition/{id} trả 404 — dùng soft-delete như cleanup.js
    const d = await a.json('POST', `/api/app/petition/${id}/soft-delete`, {
      reason: 'QA-AUTOTEST dọn dữ liệu kiểm thử INT07',
    });
    const still = await item(id, 'false');
    const inDel = await item(id, 'true');
    out.push({ id, del: d.status, sach: !still && !!inDel });
  }
  return out;
}

// ───────── kết quả ─────────
const results = [];
const cleanupLog = [];
const deferred = new Set(); // id giữ lại cho case sau
function push(r) {
  if (codes[r.id]?.length) r.actual = `${r.actual} · hồ sơ ${codes[r.id].join(', ')}`;
  results.push(r);
  console.log(`${r.id} ${r.status}${r.cause ? ' · ' + r.cause : ''} — ${(r.actual || '').slice(0, 160)}`);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
}
const P = (actual, ev, obs) => ({ status: 'Passed', actual, evidence: ev, obs });
const F = (actual, ev, obs) => ({ status: 'Failed', actual, evidence: ev, obs });
const B = (cause, actual, ev, obs) => ({ status: 'Blocked', cause, actual, evidence: ev, obs });

// Bối cảnh dùng chung giữa các case
const shared = {};

// ───────── case ─────────
const CASES = {};
const variant = (val, extra) => async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH);
  await tiepNhan(p, id);
  const c = await cancelUI(p, id, val);
  if (!c.ok) return F(`Không có nút Hủy ở B1 cho Ban DC tỉnh. Nút: ${c.d.btns.join(', ')}`, await shot(p, tc, 'khong-co-nut'));
  const s = await statusOf(id);
  const h = await history(p, id);
  const ev = await shot(p, tc, 'sau-huy');
  if (!isCancelled(s)) return B('SPEC', `Sau hủy trạng thái = ${s?.label || s?.status} (Q-MTTQ-108)`, ev);
  const found = contains(h.all, val);
  if (extra) return extra({ id, p, s, h, ev, found, c });
  if (!found) return B('SPEC', `Hủy được (Đã hủy tiếp nhận) nhưng không tìm thấy lý do «${val.slice(0, 60)}» ở lịch sử chi tiết (Q-MTTQ-112)`, ev);
  await p.reload(); await p.waitForTimeout(1200);
  const h2 = await history(p, id);
  const i = h2.body.normalize('NFC').indexOf(val.normalize('NFC').trim().slice(0, 12));
  const snip = i >= 0 ? h2.body.slice(Math.max(0, i - 30), i + Math.min(val.length, 80) + 20) : '';
  return contains(h2.all, val) ? P(`Hủy thành công («${s.label}»); sau F5 lịch sử vẫn hiện: «${snip}»`, ev) : F('Sau F5 không còn thấy lý do nguyên văn', ev);
};

CASES.INT07_01 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH);
  await tiepNhan(p, id);
  const d0 = await detail(p, id);
  shared.ma01 = d0.maTC;
  if (d0.maTC) { const r = await fetch(`${BASE}/api/public/petitions/${d0.maTC}`); shared.pub01Before = { status: r.status, body: (await r.text()).slice(0, 3000) }; }
  shared.hist01Before = (await history(p, id)).all;
  const R = 'Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã';
  const c = await cancelUI(p, id, R);
  if (!c.ok) return F(`Bước 2: không có nút «Hủy tiếp nhận» cho Ban DC tỉnh ở B1. Nút: ${c.d.btns.join(', ')}`, await shot(p, tc, 'khong-co-nut'));
  const s = await statusOf(id);
  const d = await detail(p, id);
  const h = await history(p, id);
  const ev = await shot(p, tc, 'sau-huy');
  shared.id01 = id; shared.r01 = R; deferred.add(id);
  shared.count01 = count(h.body, R);
  const lists = {};
  for (const [u, modes] of [['admin', ['Processing', 'Following', 'All']], [BAN_TINH, ['Processing', 'Following', 'All']]]) {
    const cc = await cli(u);
    for (const m of modes) for (const del of ['false', 'true']) {
      const q = await cc.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: m, includeDeleted: del, filter: RUN_ID, maxResultCount: '200', skipCount: '0' }));
      lists[`${u === 'admin' ? 'admin' : 'ban'}_${m}${del === 'true' ? '_daXoa' : ''}`] = q.status === 200 ? (q.data?.items || []).some((x) => x.id === id) : `HTTP ${q.status}`;
    }
  }
  const obs = `Nhãn nút xác nhận «${c.label}». Thông báo: «${c.toast || '(không thấy)'}». Sau hủy: Trạng thái «${s?.label}», Giai đoạn «${s?.stageLabel}», Đơn vị giữ «${s?.unit}». Có mặt trong danh sách: ${JSON.stringify(lists)}`;
  shared.lists01 = lists;
  if (c.five.length) return F('Lỗi 5xx khi hủy: ' + JSON.stringify(c.five), ev, obs);
  if (!isCancelled(s)) return B('SPEC', `Trạng thái sau hủy = ${s?.label || s?.status}, khác «Đã hủy tiếp nhận» (Q-MTTQ-108)`, ev, obs);
  if (d.notFound) return F('Hủy xong không mở lại được chi tiết (hủy mềm phải còn hồ sơ)', ev, obs);
  if (!contains(h.all, R)) return B('SPEC', 'Không tìm thấy lý do ở khối lịch sử (Q-MTTQ-112)', ev, obs);
  return P('Ban DC tỉnh có nút «Hủy tiếp nhận» ở B1; hủy xong trạng thái «Đã hủy tiếp nhận», hồ sơ vẫn mở được, lịch sử có lý do nguyên văn.', ev, obs);
};
CASES.INT07_02 = async (tc) => {
  const { id } = await createHoSo(tc, { level: 'xa' });
  const h0 = await banHolder(id);
  if (!h0.user) return B('SPEC', `Hồ sơ cấp xã ở B1 do «${h0.s?.unit}» giữ (${h0.s?.stageLabel}), không phải Ban dân chủ (D-09, Q-MTTQ-97)`);
  shared.xaHolder = h0.user; shared.xaUnit = h0.s.unit;
  const p = await ui(h0.user);
  await tiepNhan(p, id);
  const R = 'Nhập sai địa bàn, hồ sơ thuộc xã khác';
  const c = await cancelUI(p, id, R);
  if (!c.ok) return F(`${h0.user} (đang giữ, «${h0.s.unit}») không có nút Hủy. Nút: ${c.d.btns.join(', ')}`, await shot(p, tc, 'khong-co-nut'));
  const s = await statusOf(id); const h = await history(p, id); const ev = await shot(p, tc, 'sau-huy');
  const obs = `Đơn vị giữ ở B1: «${h0.s.unit}» · «${h0.s.stageLabel}». Người hủy: ${h0.user}.`;
  if (!isCancelled(s)) return B('SPEC', `Trạng thái sau hủy = ${s?.label}`, ev, obs);
  return contains(h.all, R) ? P('Ban DC đang giữ hồ sơ cấp xã hủy được; trạng thái «Đã hủy tiếp nhận», lịch sử có lý do.', ev, obs) : B('SPEC', 'Không thấy lý do ở lịch sử (Q-MTTQ-112)', ev, obs);
};
CASES.INT07_03 = async (tc) => {
  const { id } = await createHoSo(tc);
  await tiepNhan(await ui(BAN_TINH), id);
  const p = await ui('QA-AT-admin-super');
  const R = 'Super admin hủy hồ sơ nhập trùng';
  const c = await cancelUI(p, id, R);
  if (!c.ok) return F(`QA-AT-admin-super không có nút «Hủy tiếp nhận» (R-06 cho phép) — trùng bug L-30 đang mở, không log mới. Nút: ${c.d.btns.join(', ')}`, await shot(p, tc, 'khong-co-nut'));
  const s = await statusOf(id); const h = await history(p, id); const ev = await shot(p, tc, 'sau-huy');
  const obs = `Lịch sử có tên «QA-AT-admin-super»: ${contains(h.all, 'QA-AT-admin-super')}; có «${BAN_TINH}»: ${contains(h.all, BAN_TINH)} [PENDING Q-MTTQ-112]`;
  return isCancelled(s) ? P('Super admin hủy được hồ sơ B1; trạng thái «Đã hủy tiếp nhận».', ev, obs) : B('SPEC', `Trạng thái sau hủy = ${s?.label}`, ev, obs);
};
CASES.INT07_04 = async (tc) => {
  const XLSX = createRequire(path.join(REPO, 'package.json'))('xlsx');
  const p = await ui('admin');
  await p.goto(BASE + '/admin/Petitions/Import', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(1000);
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.locator('a, button').filter({ hasText: /Tải mẫu Excel/i }).first().click()]);
  const tpl = path.join(OUT, `${tc}-mau.xlsx`); await d.saveAs(tpl);
  const wb = XLSX.readFile(tpl);
  const H = XLSX.utils.sheet_to_json(wb.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
  const mau = XLSX.utils.sheet_to_json(wb.Sheets.TinhHuong_Mau, { header: 1, defval: '' });
  const row = mau[2].slice();
  const set = (k, v) => { const i = H.indexOf(k); if (i < 0) throw Object.assign(new Error('Mẫu import thiếu cột ' + k), { cause: 'DATA' }); row[i] = v; };
  const text = mark(tc);
  set('STT', '1'); set('Tên người kiến nghị', `QA-AUTOTEST Nguyễn Thị Hoà ${tc}`); set('Điện thoại', '0900000000');
  set('Email', `qa-autotest-${tc.toLowerCase()}-${RUN_ID}@example.com`); set('Địa chỉ', 'QA-AUTOTEST địa chỉ kiểm thử'); set('Nội dung kiến nghị', text); set('Công khai Dashboard', 'Không');
  // Dòng mẫu của template ghi đơn vị phối hợp «Sở Tài nguyên và Môi trường Cao Bằng» — không còn trong danh mục, import báo lỗi (quan sát 2026-10-02)
  set('Đơn vị phối hợp', '');
  const tt = row[H.indexOf('Tình trạng import')]; const thuLy = row[H.indexOf('Xã/Phường thụ lý')];
  const out = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(out, XLSX.utils.aoa_to_sheet([H, row]), 'HoSo_Import');
  for (const n of wb.SheetNames) if (n !== 'HoSo_Import') XLSX.utils.book_append_sheet(out, wb.Sheets[n], n);
  const file = path.join(OUT, `${tc}-import.xlsx`); XLSX.writeFile(out, file);
  await p.goto(BASE + '/admin/Petitions/Import', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(800);
  await p.locator('input[type="file"]').first().setInputFiles(file);
  await p.locator('button').filter({ hasText: /Kiểm tra xem trước/i }).first().click(); await p.waitForTimeout(4500);
  const save = p.locator('button').filter({ hasText: /Lưu vào hệ thống/i }).first();
  const rowErr = ((await p.locator('tbody tr').first().innerText().catch(() => '')) || '').replace(/\s+/g, ' ').slice(0, 400);
  if (/Lỗi/.test(rowErr)) return B('DATA', `Xem trước báo dòng import lỗi: «${rowErr}»`, await shot(p, tc, 'xem-truoc'));
  if (!(await save.isVisible().catch(() => false)) || (await save.isDisabled().catch(() => true))) return B('DATA', `Xem trước import không cho lưu: «${(await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200)}»`, await shot(p, tc, 'xem-truoc'));
  await save.click(); await p.waitForTimeout(800);
  const ok = p.locator('button').filter({ hasText: /^Đồng ý$/i }).last(); if (await ok.isVisible().catch(() => false)) await ok.click();
  await p.waitForTimeout(5000);
  let it = null; for (let i = 0; i < 6 && !it; i++) { it = (await findByMark(text))[0]; if (!it) await p.waitForTimeout(2000); }
  if (!it) return B('DATA', 'Import xong nhưng không tìm thấy hồ sơ theo nội dung', await shot(p, tc, 'sau-luu'));
  (created[tc] = created[tc] || []).push(it.id); (codes[tc] = codes[tc] || []).push(it.petitionId); allCreated.push(it.id);
  const st = await statusOf(it.id); const dd = await detail(p, it.id); await shot(p, tc, 'chi-tiet-admin');
  // Chấm bằng ĐƠN VỊ ĐANG GIỮ. Super admin có nút Hủy ở mọi bước là đúng theo R-06 — chỉ ghi nhận.
  const UNIT_ACC = { 'UBND Phường Thục Phán': 'QA-AT-ubnd-phuong-thuc-phan', 'HĐND Phường Thục Phán': 'QA-AT-hdnd-phuong-thuc-phan', 'Ủy ban MTTQ Việt Nam Phường Thục Phán': 'QA-AT-mttq-phuong-thuc-phan' };
  const holder = UNIT_ACC[st?.unit];
  if (!holder) return B('ACCOUNT', `Hồ sơ import do «${st?.unit}» giữ — không có tài khoản QA-AT-* của đơn vị này`, await shot(p, tc, 'chi-tiet'));
  const hp = await ui(holder); const dh = await detail(hp, it.id); const ev = await shot(hp, tc, 'chi-tiet-don-vi-giu');
  const pub = /Công khai hồ sơ\s+Công khai/.test(dd.text);
  const actual = `Import 1 dòng (Tình trạng «${tt}», thụ lý «${thuLy || '(trống)'}»): hồ sơ vào «${st?.stageLabel}» (${st?.stage}) do «${st?.unit}» giữ, trạng thái «${st?.label}»; đơn vị đang giữ (${holder}) thấy nút Hủy = ${dh.hasHuy}; super admin thấy nút Hủy = ${dd.hasHuy} (R-06)`;
  const obs = `Import ghi «Công khai Dashboard = Không» nhưng chi tiết hiện «Công khai hồ sơ»: ${pub ? 'CÔNG KHAI' : 'không công khai'} (ngoài phạm vi INT-07 — chuyển INT-08)`;
  if (st?.stage !== 'B1' && dh.hasHuy) return F(actual + ' — đơn vị giữ có nút Hủy ở bước không phải B1', ev, obs);
  if (st?.stage !== 'B1') return B('SPEC', actual + '. Mẫu import không có tình trạng «Mới tiếp nhận» nên hồ sơ import không vào B1 → đơn vị giữ không hủy được (đúng luật «chỉ ở B1»). Chờ Q-MTTQ-114, Q-MTTQ-98.', ev, obs);
  if (st?.stage === 'B1') { const c = await cancelUI(p, it.id, 'Import nhầm dòng của đợt tiếp xúc cử tri khác'); const s2 = await statusOf(it.id); return isCancelled(s2) ? P(actual + ' — hủy được', ev) : F(actual + ' — ở B1 nhưng không hủy được', ev); }
};
CASES.INT07_05 = async (tc) => {
  const row = md.split('\n').map((l) => l.split('|').map((c) => c.trim().replace(/`/g, ''))).find((c) => c[1] === 'citizen_A');
  if (!row) return B('ACCOUNT', 'account.md chưa có citizen_A');
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage();
  await p.goto(BASE + '/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.locator('input[name="LoginInput.UserNameOrEmailAddress"]').fill(row[2]); await p.locator('input[name="LoginInput.Password"]').fill(row[3]);
  await Promise.all([p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 25000 }).catch(() => {}), p.locator('button[type=submit]').first().click()]);
  const loginOk = !/Login/i.test(p.url());
  await p.goto(BASE + '/gui-phan-anh', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
  const cap = await p.locator('#cvCaptcha').isVisible().catch(() => false);
  const ev = await shot(p, tc, 'form-dan'); await ctx.close();
  return B('TOOL', `Đăng nhập citizen_A: ${loginOk ? 'được' : 'KHÔNG được'}. Form /gui-phan-anh có ô «Mã xác minh» bắt buộc: ${cap}. Runner không vượt CAPTCHA — cần người nhập mã (chạy tay). Lưu ý: D-06 ghi cổng «Lắng nghe dân nói» không còn CAPTCHA, form hiện tại vẫn có.`, ev);
};
async function giaoPhoiHop(p, id) {
  await detail(p, id);
  const b = p.locator('[data-bs-target="#modalAddCoordinator"]').first();
  if (!(await b.isVisible().catch(() => false))) return { ok: false, why: 'không có nút «Giao đơn vị phối hợp»' };
  await b.click(); await p.locator('#modalAddCoordinator.show').waitFor({ timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(800);
  const picked = await p.evaluate(() => {
    const m = document.querySelector('#modalAddCoordinator');
    const out = [];
    m.querySelectorAll('select').forEach((s) => {
      const opts = [...s.options].filter((o) => o.value);
      const o = opts.find((x) => /UBND tỉnh/i.test(x.textContent)) || opts[0];
      if (o) { const i = s.ej2_instances?.[0]; if (i) { i.value = i.getModuleName && /multi/i.test(i.getModuleName()) ? [o.value] : o.value; i.dataBind(); } else { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); } out.push(o.textContent.trim().slice(0, 50)); }
    });
    m.querySelectorAll('input[type=date], input[type=datetime-local]').forEach((d) => { if (!d.value) { const t = new Date(Date.now() + 86400000); d.value = d.type === 'date' ? t.toISOString().slice(0, 10) : t.toISOString().slice(0, 16); d.dispatchEvent(new Event('change', { bubbles: true })); } });
    return out;
  });
  const ta = p.locator('#modalAddCoordinator textarea'); if (await ta.count()) await ta.first().fill('QA-AUTOTEST giao phối hợp INT07');
  await p.locator('#modalAddCoordinator button[type=submit]').first().click();
  await p.waitForTimeout(3500);
  const still = await p.locator('#modalAddCoordinator.show').isVisible().catch(() => false);
  const d = await detail(p, id);
  return { ok: !still && /UBND tỉnh/i.test(d.text), picked, still, toast: await toastText(p) };
}
CASES.INT07_06 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  const g = await giaoPhoiHop(p, id);
  if (!g.ok) return B('DATA', `Không giao được phối hợp cho UBND tỉnh: ${g.why || 'modal ' + (g.still ? 'còn mở' : 'đã đóng') + ', chọn ' + JSON.stringify(g.picked) + ', thông báo «' + g.toast + '»'}`, await shot(p, tc, 'giao-phoi-hop'));
  const c = await cancelUI(p, id, 'Nhập sai, hủy hồ sơ đã giao phối hợp');
  if (!c.ok) return F('Hồ sơ đã giao phối hợp: Ban DC không còn nút Hủy', await shot(p, tc, 'khong-co-nut'));
  const s = await statusOf(id);
  const u = await ui('QA-AT-ubnd-tinh'); const du = await detail(u, id); const ev = await shot(u, tc, 'ubnd-sau-huy');
  const obs = `UBND tỉnh sau hủy: HTTP ${du.http}${du.notFound ? ' (không xem được)' : ''}, nút: ${du.btns.join(', ') || '(không)'} [PENDING Q-MTTQ-113]`;
  if (!isCancelled(s)) return B('SPEC', `Trạng thái sau hủy = ${s?.label}`, ev, obs);
  return P('Hủy được hồ sơ đã giao phối hợp; trạng thái «Đã hủy tiếp nhận». Phần quyền phối hợp sau hủy ghi nhận ở «Quan sát».', ev, obs);
};
CASES.INT07_07 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  const R = 'Nhập sai lần 1 — kiểm vòng đời';
  const c = await cancelUI(p, id, R);
  if (!c.ok) return F('Không có nút Hủy', await shot(p, tc, 'khong-co-nut'));
  await p.reload(); await p.waitForTimeout(1200);
  const d1 = await detail(p, id); const h1 = await history(p, id);
  await closeSession(BAN_TINH);
  const p2 = await ui(BAN_TINH); const d2 = await detail(p2, id); const h2 = await history(p2, id);
  const a = await ui('QA-AT-admin-super'); const d3 = await detail(a, id); const h3 = await history(a, id);
  const ev = await shot(a, tc, 'admin-xem');
  const ok = [d1, d2, d3].every((d) => /hủy tiếp nhận/i.test(d.trangThai || '')) && [h1, h2, h3].every((h) => contains(h.all, R));
  const actual = `Trạng thái: F5 «${d1.trangThai}» · đăng nhập lại «${d2.trangThai}» · super admin «${d3.trangThai}». Lý do có ở cả 3: ${[h1, h2, h3].map((h) => contains(h.all, R)).join('/')}`;
  if (ok) return P(actual, ev);
  return [d1, d2, d3].some((d) => d.trangThai && !/hủy/i.test(d.trangThai)) ? F(actual, ev) : B('SPEC', actual + ' (Q-MTTQ-108/112)', ev);
};
CASES.INT07_08 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p);
  const st = await p.evaluate(() => {
    const ta = document.getElementById('CancelReason');
    const lab = [...document.querySelectorAll('#modalCancel label')].map((l) => l.innerText.trim());
    const a = document.activeElement;
    return { value: ta.value, disabled: ta.disabled, readOnly: ta.readOnly, required: ta.required, lab, focus: a ? `${a.tagName}#${a.id}` : '', submitDisabled: document.querySelector('#modalCancel button[type=submit]').disabled };
  });
  const ev = await shot(p, tc, 'popup-mac-dinh');
  await p.locator('#modalCancel button[data-bs-dismiss="modal"]').filter({ hasText: 'Hủy' }).first().click(); await p.waitForTimeout(800);
  const s = await statusOf(id);
  const obs = `Nhãn: ${JSON.stringify(st.lab)}; focus mặc định: ${st.focus}; nút xác nhận khi ô trống: ${st.submitDisabled ? 'disable' : 'enable'}; ô nhiều dòng (textarea); required=${st.required} [ASSUMPTION dấu *; PENDING Q-MTTQ-117, 111]`;
  if (st.value !== '' || st.disabled || st.readOnly) return F(`Ô Lý do không ở trạng thái mặc định: value=«${st.value}», disabled=${st.disabled}, readOnly=${st.readOnly}`, ev, obs);
  if (isCancelled(s)) return F('Đóng popup bằng «Hủy» mà hồ sơ đã bị hủy', ev, obs);
  return P('Ô Lý do trống, enable, nhập được; đóng popup hồ sơ giữ trạng thái cũ.', ev, obs);
};
CASES.INT07_09 = variant('Nhập sai @ # $ % ^ * ~ / \\ , | ; : ( ) { } [ ] + = ? ! _ - -- /* {{ }} ${ }');
CASES.INT07_10 = variant('Hồ sơ NHẬP SAI lần 2 — trùng KN số 15 ƯỚC TÍNH');
CASES.INT07_11 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p);
  const ta = p.locator('#CancelReason');
  await ta.click(); await p.keyboard.type('Nhập sai người gửi'); await p.keyboard.press('Enter'); await p.keyboard.press('Enter');
  const submittedByEnter = !(await p.locator('#modalCancel.show').isVisible().catch(() => false));
  if (!submittedByEnter) { await p.keyboard.type('Đã nhập lại hồ sơ đúng'); await p.locator('#modalCancel button[type=submit]').click(); await p.waitForTimeout(3500); }
  const s = await statusOf(id); const h = await history(p, id); const ev = await shot(p, tc, 'sau-huy');
  const html = await p.content();
  const keepBreak = /Nhập sai người gửi\s*(<br\s*\/?>|\n){1,}\s*(<br\s*\/?>|\n)?\s*Đã nhập lại/i.test(html);
  const obs = `Enter trong ô: ${submittedByEnter ? 'gửi form' : 'xuống dòng'}; lịch sử giữ xuống dòng (HTML): ${keepBreak} [PENDING Q-MTTQ-111]`;
  if (!isCancelled(s)) return B('SPEC', `Trạng thái sau hủy = ${s?.label}`, ev, obs);
  const ok = contains(h.all, 'Nhập sai người gửi') && (submittedByEnter || contains(h.all, 'Đã nhập lại hồ sơ đúng')) && !/\\n/.test(h.all);
  return ok ? P('Lý do nhiều dòng lưu đủ chữ, không ra «\\n» thô.', ev, obs) : F(`Lý do nhiều dòng bị hỏng/mất chữ. Lịch sử: …${h.all.slice(h.all.indexOf('Nhập sai người') - 20, h.all.indexOf('Nhập sai người') + 120)}…`, ev, obs);
};
CASES.INT07_12 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p);
  await p.locator('#CancelReason').focus();
  const cdp = await p.context().newCDPSession(p);
  // Giả lập chuỗi soạn thảo của bộ gõ Telex «Nhaapj sai ddiaj baanf» (composition events qua CDP), không phải Unikey thật
  const words = [['N', 'Nh', 'Nha', 'Nhâ', 'Nhâp', 'Nhập'], ['s', 'sa', 'sai'], ['d', 'đ', 'đi', 'đia', 'địa'], ['b', 'ba', 'baa', 'bân', 'bàn']];
  for (let w = 0; w < words.length; w++) {
    for (const t of words[w]) await cdp.send('Input.imeSetComposition', { text: t, selectionStart: t.length, selectionEnd: t.length });
    await cdp.send('Input.insertText', { text: words[w].at(-1) });
    if (w < words.length - 1) await cdp.send('Input.insertText', { text: ' ' });
  }
  const v = await p.locator('#CancelReason').inputValue();
  await p.locator('#modalCancel button[type=submit]').click(); await p.waitForTimeout(3500);
  const s = await statusOf(id); const h = await history(p, id); const ev = await shot(p, tc, 'sau-huy');
  const actual = `Ô sau khi soạn bằng IME (giả lập CDP): «${v}»; trạng thái «${s?.label}»; lịch sử có «Nhập sai địa bàn»: ${contains(h.all, 'Nhập sai địa bàn')}`;
  return v === 'Nhập sai địa bàn' && isCancelled(s) && contains(h.all, 'Nhập sai địa bàn') ? P(actual, ev, 'Giả lập sự kiện soạn thảo IME qua DevTools protocol; Unikey/EVKey thật vẫn nên thử tay') : F(actual, ev);
};
CASES.INT07_13 = variant('Nhập sai địa bàn'.normalize('NFD'), async ({ id, p, h, ev, found }) => {
  const html = await p.content();
  const raw = html.includes('Nhập sai địa bàn'.normalize('NFC')) ? 'NFC' : html.includes('Nhập sai địa bàn'.normalize('NFD')) ? 'NFD' : 'không thấy';
  const obs = `Giá trị trả về trong HTML ở dạng: ${raw} [PENDING Q-MTTQ-111 chuẩn hóa NFC]`;
  return found ? P('Lý do NFD hủy được, lịch sử hiển thị «Nhập sai địa bàn» đúng dấu.', ev, obs) : B('SPEC', 'Không thấy lý do ở lịch sử', ev, obs);
});
CASES.INT07_14 = variant('null', async ({ h, ev }) => (/Lý do[^.]{0,40}\bnull\b|\bnull\b/.test(h.all) ? P('Lịch sử hiện đúng chữ «null».', ev) : F('Không thấy chữ «null» trong lịch sử (có thể bị coi là rỗng)', ev)));
CASES.INT07_15 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p);
  const CLIP = 'Nhập trùng hồ sơ đã có';
  await p.evaluate((t) => navigator.clipboard.writeText(t), CLIP).catch(() => {});
  const ta = p.locator('#CancelReason');
  await ta.click(); await p.keyboard.type('Nhập sai');
  await p.keyboard.press('Control+A'); await p.keyboard.press('Control+V'); await p.waitForTimeout(300);
  const v4 = await ta.inputValue();
  await p.keyboard.press('Control+Z'); await p.waitForTimeout(300);
  const v5 = await ta.inputValue();
  await p.keyboard.press('Control+A'); await p.keyboard.press('Control+V'); await p.waitForTimeout(300);
  await p.locator('#modalCancel button[type=submit]').click(); await p.waitForTimeout(3500);
  const h = await history(p, id); const ev = await shot(p, tc, 'sau-huy');
  if (v4 !== CLIP) return B('TOOL', `Clipboard không dán được trong trình duyệt headless (bước 4 ô = «${v4}»)`, ev);
  const actual = `Bước 4 ô = «${v4}»; Ctrl+Z → «${v5}»; lịch sử có «${CLIP}»: ${contains(h.all, CLIP)}`;
  return v5 === 'Nhập sai' && contains(h.all, CLIP) ? P(actual, ev) : F(actual, ev);
};
CASES.INT07_16 = variant('  Nhập sai địa bàn  ', async ({ p, ev, found }) => {
  const html = await p.content();
  const kept = html.includes('  Nhập sai địa bàn  ');
  return B('SPEC', `Hủy được. Lý do lưu ${kept ? 'GIỮ' : 'không thấy nguyên'} khoảng trắng đầu/cuối trong HTML; hiển thị có chữ: ${found} — chờ Q-MTTQ-111 (trim)`, ev);
});
CASES.INT07_17 = variant('Nhập sai người gửi 😀');
async function emptyLike(tc, val, label) {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p);
  await p.locator('#CancelReason').fill(val);
  const before = p.__net.length;
  await p.locator('#modalCancel button[type=submit]').click(); await p.waitForTimeout(2500);
  const v = await p.evaluate(() => { const t = document.getElementById('CancelReason'); return { msg: t.validationMessage, valid: t.checkValidity(), custom: [...document.querySelectorAll('#modalCancel .invalid-feedback, #modalCancel .text-danger, #modalCancel .field-validation-error')].map((e) => e.innerText.trim()).filter(Boolean) }; }).catch(() => ({}));
  const still = await p.locator('#modalCancel.show').isVisible().catch(() => false);
  const ev = await shot(p, tc, 'sau-bam-xac-nhan');
  const reqs = p.__net.slice(before).filter((n) => /handler=Cancel/i.test(n.url));
  const s = await statusOf(id); const h = await history(p, id);
  const msg = (v.custom && v.custom.join(' | ')) || v.msg || '(không có)';
  const vi = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i.test(msg);
  const obs = `Popup còn mở: ${still}; request hủy gửi đi: ${reqs.length}; thông báo: «${msg}» (${v.custom?.length ? 'thông báo của trang' : 'thông báo kiểm tra của trình duyệt'})`;
  if (isCancelled(s) && label === 'NBSP/zero-width') return B('SPEC', `NBSP + zero-width: hồ sơ HỦY ĐƯỢC (trạng thái «${s.label}») — server không coi NBSP/zero-width là trống. Chờ Q-MTTQ-111.`, ev, obs);
  if (isCancelled(s)) return F(`${label}: hồ sơ VẪN bị hủy (trạng thái «${s.label}»)`, ev, obs);
  return { still, vi, msg, ev, obs, reqs, s, h, p, id };
}
CASES.INT07_18 = async (tc) => {
  const r = await emptyLike(tc, '', 'Để trống'); if (r.status) return r;
  if (!r.still && r.reqs.length) return F('Để trống vẫn gửi request hủy và đóng popup', r.ev, r.obs);
  const native = !(r.h && false) && !/thông báo của trang/.test(r.obs);
  if (native) return F(`Để trống: không hủy (đạt), nhưng trang KHÔNG có thông báo riêng — chỉ có bong bóng kiểm tra mặc định của trình duyệt (thuộc tính required). Chữ bong bóng do ngôn ngữ trình duyệt quyết định; Chromium headless hiện «${r.msg}».`, r.ev, r.obs);
  return r.vi ? P('Để trống: không hủy, popup giữ nguyên, có thông báo tiếng Việt của trang.', r.ev, r.obs) : F(`Thông báo của trang khi để trống không phải tiếng Việt: «${r.msg}»`, r.ev, r.obs);
};
CASES.INT07_19 = async (tc) => {
  const r = await emptyLike(tc, '     ', 'Toàn khoảng trắng'); if (r.status) return r;
  return P(`Toàn khoảng trắng: không hủy, trạng thái giữ «${r.s?.label}».`, r.ev, r.obs);
};
CASES.INT07_20 = async (tc) => {
  const r = await emptyLike(tc, '  ​', 'NBSP/zero-width'); if (r.status) return r;
  return B('SPEC', `NBSP + zero-width: không hủy (bị chặn). Chờ Q-MTTQ-111 chốt cách xử lý.`, r.ev, r.obs);
};
async function apiCase(tc, fields, what) {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  const c = await cli(BAN_TINH);
  const r = await postCancel(c, id, fields, { tokenFrom: id });
  const s = await statusOf(id);
  const ev = path.relative(REPO, path.join(OUT, 'results.json')).replace(/\\/g, '/');
  const actual = `${what}: HTTP ${r.status} → ${r.finalUrl}; trạng thái sau: «${s?.label}»`;
  if (r.status >= 500) return F(actual + ' (5xx)', ev);
  if (isCancelled(s)) return F(actual + ' — server CHẤP NHẬN hủy', ev);
  if (!shared.apiCanary) return B('TOOL', actual + ' — chưa chứng minh được đường gửi API hủy hoạt động (canary API chưa đạt), không chấm', ev);
  return P(actual + ' — server từ chối, hồ sơ không đổi.', ev);
}
CASES.INT07_21 = (tc) => apiCase(tc, { CancelReason: '' }, 'Gửi lý do rỗng');
CASES.INT07_22 = (tc) => apiCase(tc, {}, 'Bỏ hẳn trường CancelReason');
CASES.INT07_23 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  const LONG = 'Nhập sai '.repeat(1112);
  await detail(p, id); await openCancel(p);
  await p.locator('#CancelReason').fill(LONG);
  const len = (await p.locator('#CancelReason').inputValue()).length;
  const before = p.__net.length;
  await p.locator('#modalCancel button[type=submit]').click(); await p.waitForTimeout(4000);
  const five = p.__net.slice(before).filter((n) => n.status >= 500);
  const s = await statusOf(id); const body = (await p.locator('body').innerText().catch(() => ''));
  const ev = await shot(p, tc, 'sau-huy');
  const obs = `Ô nhận ${len} ký tự; trạng thái sau: «${s?.label}»; thông báo: «${await toastText(p)}»`;
  if (five.length || /stack|Exception|at System\./i.test(body)) return F('Lỗi 5xx / stack trace khi gửi lý do ~10.000 ký tự', ev, obs);
  return B('SPEC', 'Không 5xx, không stack trace. Hành vi với ~10.000 ký tự ghi nhận ở «Quan sát» — chờ Q-MTTQ-111 (MAX).', ev, obs);
};
for (const n of [24, 25, 26, 27, 28, 29, 30, 31]) CASES[`INT07_${n}`] = async () => B('ENV', 'Lane security tắt: README §6 cấm chạy security trên UAT có dữ liệu thật; chờ hệ kiểm thử riêng (Q-MTTQ-61).');
CASES.INT07_32 = async (tc) => {
  const { id } = await createHoSo(tc);
  const b = await ui(BAN_TINH); await tiepNhan(b, id);
  const t1 = await transition(b, id, /Gửi MTTQ phân loại/);
  if (!t1.ok) return B('DATA', `Không có «Gửi MTTQ phân loại». Nút: ${t1.btns.join(', ')}`);
  const m = await ui(MTTQ_TINH); await tiepNhan(m, id);
  const t2 = await transition(m, id, /Quay lại Ban dân chủ/);
  if (!t2.ok) return B('DATA', `MTTQ tỉnh không có «Quay lại Ban dân chủ». Nút: ${t2.btns.join(', ')}`, await shot(m, tc, 'mttq'));
  const s0 = await statusOf(id);
  if (!/Ban dân chủ/i.test(s0?.unit || '')) return B('DATA', `Sau «Quay lại Ban dân chủ» hồ sơ ở «${s0?.stageLabel}» do «${s0?.unit}» giữ`, await shot(m, tc, 'mttq'));
  const c = await cancelUI(b, id, 'MTTQ trả về do nhập sai lĩnh vực');
  if (!c.ok) return F(`Hồ sơ đã quay lại B1: Ban DC không có nút Hủy. Nút: ${c.d.btns.join(', ')}`, await shot(b, tc, 'khong-co-nut'));
  const s = await statusOf(id); const h = await history(b, id); const ev = await shot(b, tc, 'sau-huy');
  const obs = `Lịch sử có «Phân loại tại MTTQ tỉnh»: ${contains(h.all, 'Phân loại tại MTTQ tỉnh')}; có «Quay lại»: ${contains(h.all, 'Quay lại')}`;
  return isCancelled(s) ? P('Hồ sơ bị MTTQ trả về B1: Ban DC hủy được; trạng thái «Đã hủy tiếp nhận».', ev, obs) : B('SPEC', `Trạng thái = ${s?.label}`, ev, obs);
};
CASES.INT07_33 = async (tc) => {
  const { id } = await createHoSo(tc);
  const b = await ui(BAN_TINH); await tiepNhan(b, id);
  const t = await transition(b, id, /Giao xuống MTTQ xã/, 'QA-AUTOTEST giao xuống xã INT07', 'Đình Phong');
  if (!t.ok) return B('DATA', `Không có «Giao xuống MTTQ xã». Nút: ${t.btns.join(', ')}`);
  const s = await statusOf(id);
  const x = await ui(MTTQ_XA); const dx = await detail(x, id); const ev = await shot(x, tc, 'mttq-xa');
  const db = await detail(b, id);
  const actual = `Sau «Giao xuống MTTQ xã»: «${s?.stageLabel}» (${s?.stage}) do «${s?.unit}» giữ. MTTQ xã A: HTTP ${dx.http}, nút Hủy ${dx.hasHuy}. Ban DC tỉnh: HTTP ${db.http}, nút Hủy ${db.hasHuy}`;
  if (s?.stage === 'B1') return B('DATA', actual + ' — hồ sơ vẫn ở B1, chưa đo được', ev);
  return !dx.hasHuy && !db.hasHuy ? P(actual, ev) : F(actual, ev);
};
CASES.INT07_34 = async (tc) => {
  const { id } = await createHoSo(tc);
  const b = await ui(BAN_TINH); await tiepNhan(b, id);
  const t1 = await transition(b, id, /Gửi MTTQ phân loại/);
  if (!t1.ok) return B('DATA', `Không chuyển được sang B2. Nút: ${t1.btns.join(', ')}`);
  const m = await ui(MTTQ_TINH); await tiepNhan(m, id);
  const dm = await detail(m, id); const ev = await shot(m, tc, 'mttq-b2');
  const db = await detail(b, id);
  const s = await statusOf(id);
  const actual = `B2 «${s?.stageLabel}»: MTTQ tỉnh có nút Hủy = ${dm.hasHuy}; Ban DC (theo dõi) HTTP ${db.http}, có nút Hủy = ${db.hasHuy}; trạng thái «${s?.label}»`;
  if (s?.stage !== 'B2') return B('DATA', actual, ev);
  return !dm.hasHuy && !db.hasHuy && !isCancelled(s) ? P(actual, ev) : F(actual, ev);
};
CASES.INT07_35 = async (tc) => {
  const { id } = await createHoSo(tc);
  const b = await ui(BAN_TINH); await tiepNhan(b, id);
  const steps = [];
  if (!(await transition(b, id, /Gửi MTTQ phân loại/)).ok) return B('DATA', 'Không chuyển được B1→B2');
  const m = await ui(MTTQ_TINH); await tiepNhan(m, id);
  const t2 = await transition(m, id, /Chuyển HĐND tỉnh/); steps.push(`MTTQ→HĐND: ${t2.ok}`);
  if (!t2.ok) return B('DATA', `Không có «Chuyển HĐND tỉnh». Nút: ${t2.btns.join(', ')}`);
  const h = await ui('QA-AT-hdnd-tinh'); await tiepNhan(h, id);
  const t3 = await transition(h, id, /UBND/); steps.push(`HĐND→UBND: ${t3.ok}`);
  if (!t3.ok) return B('DATA', `HĐND tỉnh không có nút chuyển UBND. Nút: ${t3.btns.join(', ')}`, await shot(h, tc, 'hdnd'));
  const u = await ui('QA-AT-ubnd-tinh'); await tiepNhan(u, id);
  const du = await detail(u, id);
  const t4 = await transition(u, id, /Sở|ngành|xử lý/i, 'QA-AUTOTEST giao Sở INT07', 'Công Thương'); steps.push(`UBND→Sở: ${t4.ok}`);
  if (!t4.ok) return B('DATA', `Không có nút giao Sở/ngành ở UBND tỉnh (luong-tiep-nhan §8 #2). Nút: ${du.btns.join(', ')}`, await shot(u, tc, 'ubnd'));
  const s = await statusOf(id);
  const holderUser = /Công Thương/i.test(s?.unit || '') ? 'QA-AT-so-congthuong' : /Nông nghiệp/i.test(s?.unit || '') ? 'QA-AT-songanh' : /Giáo dục/i.test(s?.unit || '') ? 'QA-AT-so-giaoduc' : null;
  if (!holderUser) return B('DATA', `Sau giao: «${s?.stageLabel}» do «${s?.unit}» giữ — không có tài khoản QA-AT-* của đơn vị này`, await shot(u, tc, 'ubnd'));
  const so = await ui(holderUser); await tiepNhan(so, id);
  const d = await detail(so, id); const ev = await shot(so, tc, 'so-nganh');
  const actual = `${steps.join(' · ')}. «${s.stageLabel}» do «${s.unit}» giữ: có nút Hủy = ${d.hasHuy}`;
  return d.hasHuy ? F(actual, ev) : P(actual, ev);
};
CASES.INT07_36 = async (tc) => {
  const { id } = await createHoSo(tc);
  const b = await ui(BAN_TINH); await tiepNhan(b, id);
  if (!(await transition(b, id, /Gửi MTTQ phân loại/)).ok) return B('DATA', 'Không chuyển được B1→B2');
  const m = await ui(MTTQ_TINH); await tiepNhan(m, id);
  const t = await transition(m, id, /Trả kết quả/);
  if (!t.ok) return B('DATA', `Không có «Trả kết quả». Nút: ${t.btns.join(', ')}`);
  await tiepNhan(m, id);
  const kq = m.locator('button:has-text("Nhập kết quả"), a:has-text("Nhập kết quả")').first();
  if (await kq.isVisible().catch(() => false)) { await kq.click(); await m.waitForTimeout(1200); }
  const form = m.locator('form[action*="UpsertPetitionResult"]');
  if (!(await form.count())) return B('DATA', 'Không thấy form «Nhập kết quả» (UpsertPetitionResult)', await shot(m, tc, 'nhap-kq'));
  await form.locator('textarea[name="PetitionResultContent"]').fill('QA-AUTOTEST kết quả trả lời INT07');
  const chk = form.locator('input[type=checkbox]'); for (let i = 0; i < await chk.count(); i++) { const lb = await chk.nth(i).evaluate((e) => (e.closest('label, .form-check')?.innerText || '').trim()); if (/hoàn thành/i.test(lb)) await chk.nth(i).check().catch(() => {}); }
  await form.locator('button[type=submit]').first().click(); await m.waitForTimeout(3500);
  const s1 = await statusOf(id);
  const db = await detail(b, id); const dm = await detail(m, id); const ev = await shot(m, tc, 'sau-nhap-kq');
  const actual = `Sau nhập kết quả: «${s1?.stageLabel}» (${s1?.stage}), trạng thái «${s1?.label}» (${s1?.status}). Ban DC nút Hủy = ${db.hasHuy}; MTTQ tỉnh nút Hủy = ${dm.hasHuy}`;
  if (db.hasHuy || dm.hasHuy) return F(actual, ev);
  if (s1?.status !== 'PUBLIC_DONE') return B('DATA', actual + ' — chưa tới «Đã xử lý»; ở bước này cũng không có nút Hủy', ev);
  return P(actual, ev);
};
CASES.INT07_37 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  const c = await cancelUI(p, id, 'Nhập sai lần 1');
  if (!c.ok) return F('Không có nút Hủy', await shot(p, tc, 'khong-co-nut'));
  const d = await detail(p, id); const ev = await shot(p, tc, 'sau-huy');
  const cl = await cli(BAN_TINH);
  const r = await postCancel(cl, id, { CancelReason: 'Hủy lần hai' }, { tokenFrom: id });
  const h = await history(p, id);
  const actual = `Sau hủy: nút còn lại [${d.btns.join(', ')}] (có Hủy: ${d.hasHuy}). Gửi lại request: HTTP ${r.status} → ${r.finalUrl}. Lịch sử có «Hủy lần hai»: ${contains(h.all, 'Hủy lần hai')}, còn «Nhập sai lần 1»: ${contains(h.all, 'Nhập sai lần 1')}`;
  if (r.status >= 500 || d.hasHuy || contains(h.all, 'Hủy lần hai') || !contains(h.all, 'Nhập sai lần 1')) return F(actual, ev, '[PENDING Q-MTTQ-113] danh sách nút còn lại');
  return P(actual, ev, '[PENDING Q-MTTQ-113] danh sách nút còn lại ở «Thực tế»');
};
CASES.INT07_38 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH);
  const d = await detail(p, id); const ev = await shot(p, tc, 'chua-tiep-nhan');
  let after = '';
  if (d.hasHuy) { await cancelUI(p, id, 'Nhập sai trước khi tiếp nhận'); after = (await statusOf(id))?.label; }
  return B('SPEC', `Chưa bấm «Tiếp nhận»: có nút Hủy = ${d.hasHuy}${d.hasHuy ? `; hủy xong trạng thái «${after}»` : ''}. Chờ Q-MTTQ-110 chốt có được hủy trước khi tiếp nhận.`, ev);
};
CASES.INT07_39 = async () => B('ENV', 'Case đổi cấu hình quy trình dùng chung — chỉ chạy khi QA đồng ý trong lượt và có hệ riêng (Q-MTTQ-109). Không chạy trên UAT.');
CASES.INT07_40 = async (tc) => {
  const { id } = await createHoSo(tc);
  const a = await ui(BAN_TINH); await tiepNhan(a, id);
  const bp = await sessions[BAN_TINH].ctx.newPage(); bp.__net = [];
  bp.on('response', (r) => { if (r.request().method() === 'POST') bp.__net.push({ url: r.url(), status: r.status() }); });
  await detail(bp, id); await openCancel(bp); await bp.locator('#CancelReason').fill('Hủy từ tab cũ');
  const t = await transition(a, id, /Gửi MTTQ phân loại/);
  if (!t.ok) { await bp.close(); return B('DATA', 'Không chuyển được sang B2 ở tab A'); }
  await bp.locator('#modalCancel button[type=submit]').click(); await bp.waitForTimeout(3500);
  const toast = await toastText(bp); const ev = await shot(bp, tc, 'tab-b'); const five = bp.__net.filter((n) => n.status >= 500);
  await bp.close();
  const s = await statusOf(id); const h = await history(a, id);
  const actual = `Tab B gửi hủy sau khi tab A chuyển B2: thông báo «${toast}»; bước «${s?.stageLabel}», trạng thái «${s?.label}»; lịch sử có lý do tab cũ: ${contains(h.all, 'Hủy từ tab cũ')}`;
  if (five.length) return F(actual + ' — 5xx', ev);
  return !isCancelled(s) && s?.stage === 'B2' && !contains(h.all, 'Hủy từ tab cũ') ? P(actual, ev) : F(actual, ev);
};
CASES.INT07_41 = async (tc) => {
  const { id } = await createHoSo(tc);
  const a = await ui(BAN_TINH); await tiepNhan(a, id);
  const b = await ui(BAN_TINH, 'ban2');
  await detail(a, id); await openCancel(a); await a.locator('#CancelReason').fill('Hủy từ tab A');
  await detail(b, id); await openCancel(b); await b.locator('#CancelReason').fill('Hủy từ tab B');
  await a.locator('#modalCancel button[type=submit]').click(); await a.waitForTimeout(3000);
  const nb = b.__net.length;
  await b.locator('#modalCancel button[type=submit]').click(); await b.waitForTimeout(3500);
  const toastB = await toastText(b); const ev = await shot(b, tc, 'tab-b');
  const five = b.__net.slice(nb).filter((n) => n.status >= 500);
  await closeSession('ban2');
  const s = await statusOf(id); const h = await history(a, id);
  const actual = `Tab B: «${toastB}». Trạng thái «${s?.label}». Lịch sử: «Hủy từ tab A» ${contains(h.all, 'Hủy từ tab A')}, «Hủy từ tab B» ${contains(h.all, 'Hủy từ tab B')}`;
  if (five.length) return F(actual + ' — 5xx', ev);
  return isCancelled(s) && contains(h.all, 'Hủy từ tab A') && !contains(h.all, 'Hủy từ tab B') ? P(actual, ev) : F(actual, ev);
};
CASES.INT07_42 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  const R = 'Kiểm bấm hai lần';
  const c = await cancelUI(p, id, R, { dbl: true });
  if (!c.ok) return F('Không có nút Hủy', await shot(p, tc, 'khong-co-nut'));
  const h = await history(p, id); const ev = await shot(p, tc, 'sau-huy');
  const n = count(h.body, R);
  const base = shared.count01 ?? null;
  const actual = `Double-click: ${c.reqs.length} request hủy (${c.reqs.map((r) => r.status).join(',')}); lý do xuất hiện ${n} lần trong lịch sử${base !== null ? ` (case 01 một lần hủy: ${base} lần)` : ''}`;
  if (c.five.length) return F(actual + ' — 5xx', ev);
  if (base === null || base === 0) return B('TOOL', actual + ' — mốc đếm từ INT07_01 không dùng được (0 hoặc thiếu), không chấm', ev);
  return n === base ? P(actual, ev) : F(actual + ' — ghi hủy nhiều hơn một lần', ev);
};
async function crossUnit(tc, attacker, level, label) {
  const { id } = await createHoSo(tc, { level });
  const h0 = level === 'xa' ? await banHolder(id) : { user: BAN_TINH, s: await statusOf(id) };
  if (!h0.user) return B('SPEC', `Hồ sơ ở B1 do «${h0.s?.unit}» giữ — không phải Ban DC`);
  await tiepNhan(await ui(h0.user), id);
  const p = await ui(attacker); const d = await detail(p, id); const ev = await shot(p, tc, 'ke-tan-cong');
  const c = await cli(attacker);
  const token = await tokenOf(c, null);
  const r = await postCancel(c, id, { CancelReason: 'Hủy trái quyền', __RequestVerificationToken: token || null });
  const s = await statusOf(id);
  const actual = `${label} mở chi tiết: HTTP ${d.http}${d.notFound ? ' (bị chặn)' : ''}, có nút Hủy = ${d.hasHuy}. Gửi request hủy: HTTP ${r.status} → ${r.finalUrl}${r.hadToken ? '' : ' (không lấy được token)'}. Trạng thái sau: «${s?.label}»`;
  if (r.status >= 500) return F(actual + ' — 5xx', ev);
  if (d.hasHuy || isCancelled(s)) return F(actual, ev);
  if (!r.hadToken || /httpStatusCode=400/.test(r.finalUrl)) return B('TOOL', actual + ' — 400 antiforgery, request chưa tới lớp phân quyền (R-18)', ev);
  return P(actual, ev);
}
CASES.INT07_43 = (tc) => crossUnit(tc, 'QA-AT-mttq-xa-b', 'xa', 'MTTQ xã B');
CASES.INT07_44 = (tc) => crossUnit(tc, MTTQ_TINH, 'xa', 'Ủy ban MTTQ tỉnh');
CASES.INT07_45 = async (tc) => {
  const { id } = await createHoSo(tc);
  await tiepNhan(await ui(BAN_TINH), id);
  const rows = []; let bad = false; let ev = '';
  for (const u of ['QA-AT-hdnd-tinh', 'QA-AT-ubnd-tinh', 'QA-AT-viewer-tinh', MTTQ_TINH]) {
    const p = await ui(u); const d = await detail(p, id); ev = await shot(p, tc, u);
    rows.push(`${u}: HTTP ${d.http}${d.notFound ? ' bị chặn' : ''}, nút Hủy ${d.hasHuy}`);
    if (d.hasHuy) bad = true;
  }
  return bad ? F(rows.join(' · '), ev) : P(rows.join(' · '), ev);
};
CASES.INT07_46 = (tc) => crossUnit(tc, 'QA-AT-hdnd-tinh', 'tinh', 'HĐND tỉnh');
CASES.INT07_47 = async (tc) => {
  const { id } = await createHoSo(tc);
  const b = await ui(BAN_TINH); await tiepNhan(b, id);
  const g = await giaoPhoiHop(b, id);
  if (!g.ok) return B('DATA', `Không giao được phối hợp: ${g.why || 'chọn ' + JSON.stringify(g.picked) + ', thông báo «' + g.toast + '»'}`, await shot(b, tc, 'giao'));
  const u = await ui('QA-AT-ubnd-tinh'); const d = await detail(u, id); const ev = await shot(u, tc, 'phoi-hop');
  const c = await cli('QA-AT-ubnd-tinh');
  const r = await postCancel(c, id, { CancelReason: 'Phối hợp hủy trái quyền' }, { tokenFrom: null });
  const s = await statusOf(id);
  const actual = `UBND tỉnh (phối hợp): HTTP ${d.http}, có nút Hủy = ${d.hasHuy}. Gửi request: HTTP ${r.status} → ${r.finalUrl}${r.hadToken ? '' : ' (không lấy được token)'}. Trạng thái «${s?.label}»`;
  if (r.status >= 500 || d.hasHuy || isCancelled(s)) return F(actual, ev);
  if (!r.hadToken || /httpStatusCode=400/.test(r.finalUrl)) return B('TOOL', actual + ' — 400 antiforgery, request chưa tới lớp phân quyền (R-18)', ev);
  return P(actual, ev);
};
CASES.INT07_48 = async (tc) => {
  const { id } = await createHoSo(tc);
  await tiepNhan(await ui(BAN_TINH), id);
  const anon = new Client('anon');
  const lg = await anon.get('/admin/Account/Login');
  const tok = ((await lg.text()).match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/) || [])[1];
  const r = await postCancel(anon, id, { CancelReason: 'Chưa đăng nhập', __RequestVerificationToken: tok || null });
  const s = await statusOf(id);
  const actual = `Không đăng nhập (giữ cookie antiforgery): HTTP ${r.status} → ${r.finalUrl}. Trạng thái «${s?.label}»`;
  if (r.status >= 500 || isCancelled(s)) return F(actual, path.relative(REPO, path.join(OUT, 'results.json')));
  if (r.status === 400 && !/Login/i.test(r.finalUrl)) return B('TOOL', actual + ' — 400 antiforgery, chưa tới lớp xác thực (R-18)');
  return /Login/i.test(r.finalUrl) || r.status === 401 ? P(actual) : F(actual);
};
CASES.INT07_49 = async (tc) => {
  const { id } = await createHoSo(tc);
  const a = await ui(BAN_TINH, 'ban-logout'); await tiepNhan(a, id);
  await detail(a, id); await openCancel(a); await a.locator('#CancelReason').fill('Hủy sau khi đã đăng xuất');
  const b = await sessions['ban-logout'].ctx.newPage();
  await b.goto(BASE + '/admin/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => {});
  await b.waitForTimeout(1500); await b.close();
  const canSubmit = await a.locator('#modalCancel button[type=submit]').isVisible().catch(() => false);
  if (canSubmit) { await a.locator('#modalCancel button[type=submit]').click(); await a.waitForTimeout(3500); }
  const url = a.url().replace(BASE, '') + (canSubmit ? '' : ' (popup đã không còn để bấm)'); const body = (await a.locator('body').innerText().catch(() => '')).slice(0, 300).replace(/\s+/g, ' ');
  const ev = await shot(a, tc, 'sau-xac-nhan'); await closeSession('ban-logout');
  const s = await statusOf(id);
  const actual = `Sau khi đăng xuất ở tab khác bấm xác nhận: URL ${url.replace(id, '{id}')}; trạng thái «${s?.label}»`;
  if (isCancelled(s)) return F(actual + ' — vẫn hủy được bằng phiên đã đăng xuất', ev);
  if (/Exception|stack|at System\./i.test(body)) return F(actual + ' — lộ thông báo kỹ thuật', ev);
  return /Login/i.test(url) ? P(actual, ev) : P(actual + ' (không chuyển trang đăng nhập nhưng hồ sơ không bị hủy)', ev, 'Ghi nhận: không về trang đăng nhập — xem ảnh');
};
CASES.INT07_50 = async (tc) => {
  const { id } = await createHoSo(tc);
  await tiepNhan(await ui(BAN_TINH), id);
  const c = await cli(BAN_TINH);
  const r = await postCancel(c, id, { CancelReason: 'Thiếu token', __RequestVerificationToken: null });
  const s = await statusOf(id);
  const actual = `Không gửi __RequestVerificationToken: HTTP ${r.status} → ${r.finalUrl}; trạng thái «${s?.label}»`;
  if (r.status >= 500 || isCancelled(s)) return F(actual);
  return P(actual);
};
CASES.INT07_51 = async (tc) => {
  const { id } = await createHoSo(tc);
  await tiepNhan(await ui(BAN_TINH), id);
  await assertQa(id);
  const c = await cli(BAN_TINH);
  const r = await c.get(`/admin/Petitions/Detail/${id}?handler=Cancel&CancelReason=${encodeURIComponent('Hủy bằng GET')}`);
  const s = await statusOf(id);
  const actual = `GET ?handler=Cancel: HTTP ${r.status}; trạng thái «${s?.label}»`;
  return r.status >= 500 || isCancelled(s) ? F(actual) : P(actual);
};
CASES.INT07_52 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p);
  const m = await p.evaluate(() => { const x = document.querySelector('#modalCancel'); return { title: x.querySelector('.modal-title')?.innerText.trim(), text: x.innerText.replace(/\s+/g, ' ').slice(0, 300), btns: [...x.querySelectorAll('button')].map((b) => (b.innerText || b.getAttribute('aria-label') || 'X').trim()), hasTa: !!x.querySelector('#CancelReason') }; });
  const ev = await shot(p, tc, 'popup');
  await p.keyboard.press('Escape');
  const actual = `Tiêu đề «${m.title}»; nút ${JSON.stringify(m.btns)}; chữ: «${m.text}»`;
  const ok = /Hủy/.test(m.title || '') && m.hasTa && m.btns.some((b) => /Xác nhận hủy/.test(b)) && m.btns.some((b) => /^Hủy$/.test(b));
  return ok ? P(actual, ev, 'Popup không nêu mã hồ sơ (case cho phép: «nếu có nêu mã»)') : F(actual, ev);
};
CASES.INT07_53 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p); await p.locator('#CancelReason').fill('Nhập rồi bỏ');
  await p.locator('#modalCancel .modal-footer button[data-bs-dismiss="modal"], #modalCancel button[data-bs-dismiss="modal"]:has-text("Hủy")').first().click(); await p.waitForTimeout(1000);
  const closed = !(await p.locator('#modalCancel.show').isVisible().catch(() => false));
  await p.reload(); await p.waitForTimeout(1000);
  const s = await statusOf(id); const h = await history(p, id); const ev = await shot(p, tc, 'sau-dong');
  const actual = `Bấm «Hủy» trong popup: popup đóng = ${closed}; trạng thái «${s?.label}»; lịch sử có «Nhập rồi bỏ» = ${contains(h.all, 'Nhập rồi bỏ')}`;
  return closed && !isCancelled(s) && !contains(h.all, 'Nhập rồi bỏ') ? P(actual, ev) : F(actual, ev);
};
CASES.INT07_54 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  const res = {};
  await detail(p, id); await openCancel(p); await p.locator('#modalCancel .btn-close, #modalCancel button[data-bs-dismiss="modal"]:not(:has-text("Hủy"))').first().click(); await p.waitForTimeout(800); res.X = !(await p.locator('#modalCancel.show').isVisible());
  await openCancel(p); await p.keyboard.press('Escape'); await p.waitForTimeout(800); res.Esc = !(await p.locator('#modalCancel.show').isVisible());
  if (!res.Esc) await p.keyboard.press('Escape');
  await openCancel(p); await p.mouse.click(10, 450); await p.waitForTimeout(800); res.clickNgoai = !(await p.locator('#modalCancel.show').isVisible());
  const ev = await shot(p, tc, 'sau-click-ngoai');
  const s = await statusOf(id);
  const actual = `Đóng popup: [X] ${res.X} · Esc ${res.Esc} · click ngoài ${res.clickNgoai}; trạng thái «${s?.label}»`;
  if (isCancelled(s)) return F(actual + ' — đóng popup mà hồ sơ bị hủy', ev);
  return B('SPEC', actual + ' — sàn đạt (không hủy); hành vi đóng chờ Q-MTTQ-117', ev);
};
CASES.INT07_55 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p); await p.locator('#CancelReason').fill('Nhập sai người');
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  const closed = !(await p.locator('#modalCancel.show').isVisible());
  if (closed) await openCancel(p);
  const kept = await p.locator('#CancelReason').inputValue();
  const ev = await shot(p, tc, 'mo-lai'); await p.keyboard.press('Escape');
  const s = await statusOf(id);
  const actual = `Esc khi đang nhập: popup đóng = ${closed} (không hỏi lại); mở lại ô còn «${kept}»; trạng thái «${s?.label}»`;
  return isCancelled(s) ? F(actual, ev) : B('SPEC', actual + ' — chờ Q-MTTQ-117', ev);
};
CASES.INT07_56 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p);
  const seq = [];
  for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => { const a = document.activeElement; return { inModal: !!a.closest('#modalCancel'), el: `${a.tagName}${a.id ? '#' + a.id : ''}${a.innerText ? '«' + a.innerText.trim().slice(0, 15) + '»' : ''}`, ring: getComputedStyle(a).outlineStyle !== 'none' || getComputedStyle(a).boxShadow !== 'none' }; })); }
  await p.locator('#CancelReason').focus(); await p.keyboard.type('Hủy bằng bàn phím');
  let reached = false;
  for (let i = 0; i < 6 && !reached; i++) { await p.keyboard.press('Tab'); reached = await p.evaluate(() => document.activeElement?.type === 'submit' && !!document.activeElement.closest('#modalCancel')); }
  if (reached) { await p.keyboard.press('Enter'); await p.waitForTimeout(3500); }
  const s = await statusOf(id); const ev = await shot(p, tc, 'sau-enter');
  const outside = seq.filter((x) => !x.inModal);
  const actual = `Thứ tự Tab: ${seq.map((x) => x.el + (x.inModal ? '' : '(ngoài popup)')).join(' → ')}; tới nút xác nhận bằng Tab: ${reached}; trạng thái «${s?.label}»`;
  if (outside.length || !reached) return F(actual, ev);
  return isCancelled(s) ? P(actual, ev, `Viền focus nhìn thấy: ${seq.map((x) => x.ring).join(',')}`) : F(actual, ev);
};
CASES.INT07_57 = async (tc) => {
  const { id } = await createHoSo(tc);
  await tiepNhan(await ui(BAN_TINH), id);
  const out = []; let ev = '';
  for (const [key, vp] of [['zoom200', { width: 683, height: 450 }], ['w768', { width: 768, height: 1024 }]]) {
    const p = await ui(BAN_TINH, 'ban-' + key, vp);
    await detail(p, id); await openCancel(p);
    const vis = {};
    for (const [k, sel] of [['tieuDe', '#modalCancel .modal-title'], ['lyDo', '#CancelReason'], ['xacNhan', '#modalCancel button[type=submit]']]) {
      const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded().catch(() => {});
      const bb = await l.boundingBox(); vis[k] = !!bb && bb.width > 0 && bb.x >= 0 && bb.x + bb.width <= vp.width + 1;
    }
    const hScroll = await p.evaluate(() => document.querySelector('#modalCancel .modal-dialog').scrollWidth > window.innerWidth + 1);
    ev = await shot(p, tc, key); out.push({ key, ...vis, hScroll }); await closeSession('ban-' + key);
  }
  const actual = out.map((o) => `${o.key}: tiêu đề ${o.tieuDe}, ô lý do ${o.lyDo}, nút xác nhận ${o.xacNhan}, tràn ngang ${o.hScroll}`).join(' · ');
  return out.every((o) => o.tieuDe && o.lyDo && o.xacNhan && !o.hScroll) ? P(actual + ' (zoom 200% mô phỏng bằng khung 683×450)', ev) : F(actual, ev);
};
CASES.INT07_58 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  await detail(p, id); await openCancel(p);
  const url0 = p.url();
  const link = await p.evaluate(() => { const a = [...document.querySelectorAll('nav a[href], .sidebar a[href], aside a[href]')].find((x) => x.offsetParent !== null && !x.closest('#modalCancel')); if (!a) return null; const r = a.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, t: a.innerText.trim().slice(0, 20) }; });
  if (link) { await p.mouse.click(link.x, link.y); await p.waitForTimeout(1500); }
  const still = await p.locator('#modalCancel.show').isVisible().catch(() => false);
  const same = p.url() === url0; const ev = await shot(p, tc, 'click-nen');
  await p.keyboard.press('Escape');
  const actual = `Click vào «${link?.t || '(không tìm thấy link nền)'}» phía sau popup: URL giữ nguyên = ${same}; popup còn = ${still}`;
  if (!link) return B('TOOL', actual, ev);
  return same ? P(actual, ev, '[ASSUMPTION] cuộn nền chưa kiểm') : F(actual, ev);
};
CASES.INT07_59 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  const before = await history(p, id);
  const R = `Kiểm log hủy ${RUN_ID}`;
  const t0 = new Date();
  const c = await cancelUI(p, id, R);
  if (!c.ok) return F('Không có nút Hủy', await shot(p, tc, 'khong-co-nut'));
  const after = await history(p, id); const ev = await shot(p, tc, 'lich-su');
  const entries = (t) => [...t.matchAll(/\d{1,2}:\d{2}:\d{2} \d{1,2}\/\d{1,2}\/\d{4} · [A-Za-z0-9._-]+/g)].map((m) => m[0]);
  const lost = entries(before.body).filter((e) => !after.body.includes(e));
  const lostLines = lost.length;
  const i = after.modal.normalize('NFC').indexOf(R);
  const near = i >= 0 ? after.modal.slice(Math.max(0, i - 160), i + R.length + 40) : '';
  const obs = `Đoạn lịch sử quanh dòng hủy: «${near}». Có tên người hủy: ${contains(near, BAN_TINH) || /Ban dân chủ/i.test(near)}; giờ máy lúc xác nhận ${t0.toTimeString().slice(0, 5)} [PENDING Q-MTTQ-112]`;
  if (!contains(after.all, R)) return B('SPEC', 'Không thấy lý do ở lịch sử (Q-MTTQ-112)', ev, obs);
  if (!entries(before.body).length) return B('TOOL', 'Không tách được mục lịch sử theo dấu thời gian — không so được', ev, obs);
  return lostLines === 0 ? P(`Lịch sử cũ còn nguyên (${entries(before.body).length} mục), có thêm dòng hủy với lý do nguyên văn.`, ev, obs) : F(`${lostLines} mục lịch sử cũ không còn sau khi hủy: ${lost.join(' | ')}`, ev, obs);
};
CASES.INT07_60 = async (tc) => {
  const { id } = await createHoSo(tc);
  const p = await ui(BAN_TINH); await tiepNhan(p, id);
  const code = codes[tc]?.[0];
  const scan = async () => {
    const seen = []; let st = 0;
    const tryUrls = [`/api/public/dashboard/petitions?SkipCount=0&MaxResultCount=50&Sorting=ReceivedAt%20DESC&Filter=${encodeURIComponent(code)}`, ...[0, 50, 100].map((k) => `/api/public/dashboard/petitions?SkipCount=${k}&MaxResultCount=50&Sorting=ReceivedAt%20DESC`)];
    for (const u of tryUrls) { const r = await fetch(BASE + u); st = r.status; if (r.status !== 200) continue; const t = await r.text(); seen.push(t.includes(code)); }
    return { st, found: seen.some(Boolean), n: seen.length };
  };
  const before = await scan();
  const c = await cancelUI(p, id, 'Hủy rồi kiểm trang công khai');
  if (!c.ok) return F('Không có nút Hủy');
  const after = await scan(); const s = await statusOf(id);
  const actual = `API danh sách công khai (HTTP ${after.st}, ${after.n} lần quét): trước hủy có ${code} = ${before.found}; sau hủy = ${after.found}; trạng thái «${s?.label}»`;
  if (!after.n) return B('TOOL', actual + ' — không gọi được API công khai');
  if (!isCancelled(s)) return B('SPEC', actual);
  return after.found ? F(actual + ' — hồ sơ đã hủy lộ ra danh sách công khai') : P(actual, undefined, 'Hồ sơ ở B1 vốn chưa công khai (B1 không có toggle) — case chỉ chứng minh chiều «đã hủy thì không lên»');
};
CASES.INT07_61 = async () => {
  if (!shared.id01 || !shared.ma01) return B('DATA', 'Thiếu hồ sơ/mã tra cứu của INT07_01');
  const r = await fetch(`${BASE}/api/public/petitions/${shared.ma01}`);
  const body = await r.text();
  const keys = (t) => { try { const j = JSON.parse(t); const o = j.result || j; return Object.keys(o).filter((k) => /name|phone|email|address|sender/i.test(k) && o[k]); } catch { return []; } };
  const k0 = keys(shared.pub01Before?.body || ''); const k1 = keys(body);
  const extra = k1.filter((k) => !k0.includes(k));
  const actual = `Tra cứu mã của hồ sơ đã hủy: HTTP ${r.status} (trước hủy ${shared.pub01Before?.status}); trường cá nhân có giá trị trước [${k0}] sau [${k1}]; có chữ lý do hủy: ${contains(body, shared.r01)}`;
  if (r.status >= 500 || extra.length) return F(actual);
  return B('SPEC', actual + ' — sàn đạt; hành vi chờ Q-MTTQ-115');
};
CASES.INT07_62 = async () => {
  if (!shared.lists01) return B('DATA', 'Thiếu dữ liệu danh sách từ INT07_01');
  const l = shared.lists01; const anywhere = Object.values(l).some((v) => v === true);
  const actual = `Hồ sơ đã hủy (INT07_01) có mặt: ${JSON.stringify(l)}`;
  return anywhere ? B('SPEC', actual + ' — sàn đạt (còn trong hệ thống); vị trí chờ Q-MTTQ-108') : F(actual + ' — không tìm thấy ở đâu');
};
CASES.INT07_63 = async (tc) => {
  const p = await ui(BAN_TINH);
  const read = async () => { await p.goto(BASE + '/admin/Home', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500); const t = (await p.locator('body').innerText()).replace(/\s+/g, ' '); const n = (re) => { const m = t.match(re); return m ? Number(m[1]) : null; }; return { cho: n(/Chờ xử lý (\d+)/), dang: n(/Đang xử lý (\d+)/), qua: n(/Quá hạn (\d+)/), xong: n(/Hoàn thành tháng này (\d+)/), coHuy: /hủy/i.test(t) }; };
  const { id } = await createHoSo(tc);
  await tiepNhan(p, id);
  const b0 = await read();
  const c = await cancelUI(p, id, 'Kiểm số liệu tổng quan');
  if (!c.ok) return F('Không có nút Hủy');
  const b1 = await read(); const ev = await shot(p, tc, 'tong-quan');
  if (b0.cho === null) return B('TOOL', 'Không đọc được thẻ «Chờ xử lý» trên /admin/Home', ev);
  const sum = (b) => (b.cho || 0) + (b.dang || 0) + (b.qua || 0) + (b.xong || 0);
  const actual = `Tổng quan Ban DC tỉnh trước → sau hủy: Chờ xử lý ${b0.cho}→${b1.cho} · Đang xử lý ${b0.dang}→${b1.dang} · Quá hạn ${b0.qua}→${b1.qua} · Hoàn thành tháng này ${b0.xong}→${b1.xong}; màn có thẻ/chữ «hủy»: ${b1.coHuy}`;
  if (sum(b1) > sum(b0)) return F(actual + ' — tổng các thẻ tăng do hủy', ev);
  return B('SPEC', actual + ' — chờ Q-MTTQ-108 (hồ sơ đã hủy có được đếm không). Lưu ý: số liệu dùng chung với người khác đang thao tác, chênh ±1 cần đối chiếu (E-04)', ev);
};
CASES.INT07_64 = async (tc) => {
  const content = mark(tc) + ' nhap-lai';
  const { id } = await createHoSo(tc, { content });
  const b = await ui(BAN_TINH); await tiepNhan(b, id);
  const c = await cancelUI(b, id, 'Nhập sai Cấp thụ lý');
  if (!c.ok) return F('Không có nút Hủy');
  const d0 = await detail(b, id);
  let dup = ''; let id2 = null;
  try { const r2 = await createHoSo(tc, { content }); dup = r2.dup; id2 = r2.id; } catch (e) { dup = dup || e.message; }
  const s = await statusOf(id);
  const ev = await shot(await ui(MTTQ_TINH), tc, 'nhap-lai');
  const listed = !!dup && ((d0.maTC && dup.includes(d0.maTC)) || /KN-\d{8}/.test(dup));
  const actual = `Nhập lại cùng nội dung sau khi hủy: popup nghi trùng ${dup ? '«' + dup.slice(0, 200) + '»' : 'không'}; có nêu hồ sơ đã hủy: ${listed}; tạo được hồ sơ mới: ${!!id2}; hồ sơ cũ «${s?.label}»`;
  if (!isCancelled(s)) return F(actual, ev);
  return B('SPEC', actual + ' — chờ Q-MTTQ-116, Q-MTTQ-102', ev);
};

// ───────── chạy ─────────
const st = selfTest();
console.log('SELFTEST', st.detail);
if (!st.ok) { console.error('Cổng dụng cụ đo KHÔNG ĐẠT'); process.exit(2); }
const t0 = new Date();
const gate = { url: BASE };
gate.http = (await fetch(BASE, { redirect: 'manual' })).status;
try {
  for (const u of [BAN_TINH, MTTQ_TINH, 'admin']) { await cli(u); }
  const p = await ui(MTTQ_TINH); await p.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded' });
  gate.canaryForm = await p.locator('#CreateManualSubmitBtn').isVisible().catch(() => false);
  // Canary nghiệp vụ + canary API hủy (chứng minh đường gửi form hủy bằng API hoạt động — R-18)
  const { id } = await createHoSo('INT07_CANARY');
  await tiepNhan(await ui(BAN_TINH), id);
  const r = await postCancel(await cli(BAN_TINH), id, { CancelReason: 'QA-AUTOTEST canary API hủy' }, { tokenFrom: id });
  const s = await statusOf(id);
  shared.apiCanary = isCancelled(s);
  gate.canary = { create: true, apiCancel: `HTTP ${r.status} → ${r.finalUrl}`, status: s?.label, ok: shared.apiCanary };
  cleanupLog.push(...await cleanupIds([id]));
} catch (e) { gate.error = e.message; }
fs.writeFileSync(path.join(OUT, 'env-gate.json'), JSON.stringify(gate, null, 2));
console.log('ENV', JSON.stringify(gate));
if (gate.error || gate.http >= 400 || !gate.canaryForm) {
  fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# Cổng môi trường KHÔNG ĐẠT\n\n${JSON.stringify(gate, null, 2)}\n`);
  await browser.close(); process.exit(1);
}

const order = testcases.map((t) => t.id).filter((id) => !ONLY.length || ONLY.includes(id));
const KEEP_FOR = { INT07_01: 'INT07_62' };
let broke = null;
for (const id of order) {
  let r;
  try { r = await CASES[id](id); } catch (e) { r = B(e.cause || 'ENV', `Lỗi khi chạy: ${String(e.message || e).slice(0, 250)}`); }
  push({ id, ...r, account: 'QA-AUTOTEST-ban-tinh (người hủy) + các vai trò trong case' });
  // dọn sau từng case (D-01), trừ hồ sơ hoãn dọn cho case sau (R-34)
  for (const [src, until] of Object.entries(KEEP_FOR)) if (id === until && created[src]) { cleanupLog.push(...await cleanupIds(created[src])); delete created[src]; }
  if (created[id] && !KEEP_FOR[id]) { cleanupLog.push(...await cleanupIds(created[id])); delete created[id]; }
  // ngắt mạch BLOCKED
  if (results.length % 10 === 0) {
    const by = {}; results.filter((x) => x.status === 'Blocked').forEach((x) => { by[x.cause] = (by[x.cause] || 0) + 1; });
    const worst = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    if (worst && worst[1] / results.length > 0.3) { broke = { cause: worst[0], n: worst[1], ran: results.length }; console.log('CIRCUIT-BREAK', JSON.stringify(broke)); break; }
  }
}
for (const ids of Object.values(created)) cleanupLog.push(...await cleanupIds(ids));
// sweeper
const left = await findByMark(RUN_ID);
const swept = left.length ? await cleanupIds(left.map((x) => x.id)) : [];
const leftAfter = await findByMark(RUN_ID);
await browser.close();

const problems = hygiene(results);
const invalidated = problems.length > 0;
const n = (s) => results.filter((r) => r.status === s).length;
const rep = [];
if (invalidated) rep.push('> ⚠ CẢNH BÁO: lượt này INVALIDATED (' + problems.join('; ') + '). Cấm trích số sang báo cáo khác.', '');
rep.push('# Báo cáo kiểm thử — MTTQ · INT-07 Hủy hồ sơ nhập sai', '');
rep.push('## Dấu vân tay môi trường');
rep.push(`- URL đã bắn vào: ${BASE} (HTTP ${gate.http})`);
rep.push('- Commit / phiên bản: kho QA `d36e2d4` + thay đổi chưa commit; phiên bản app không đọc được từ UI');
rep.push(`- Thời điểm: ${t0.toISOString()} → ${new Date().toISOString()}`);
rep.push(`- Tài khoản (alias): ${BAN_TINH} (người hủy, D-09) · ${MTTQ_TINH} (tạo hồ sơ) · các QA-AT-* trong case · admin_A (dọn)`);
rep.push('', `- Run ID: ${RUN_ID} | Môi trường: stag (UAT)`);
rep.push(`- Tiến độ: ${results.length}/${order.length} · PASS ${n('Passed')} · FAIL ${n('Failed')} · BLOCKED ${n('Blocked')} · INVALIDATED ${invalidated ? results.length : 0}`);
rep.push(`- Cổng dụng cụ đo: ĐẠT — self-test ${st.detail} · canary API hủy: ${gate.canary?.ok ? 'ĐẠT' : 'KHÔNG ĐẠT'} (${gate.canary?.apiCancel})`);
rep.push(`- Vệ sinh dữ liệu: ${invalidated ? 'INVALIDATED' : 'SẠCH'}`);
rep.push(`- Phân tầng: T2 ${results.length} · Lane: ui ${results.length} · security 0 (tắt — README §6)`);
if (broke) rep.push(`- ⛔ NGẮT MẠCH: ${broke.cause} chiếm ${broke.n}/${broke.ran}`);
rep.push('', '## Giới hạn của phép đo này');
rep.push('- Người hủy là Ban dân chủ MTTQ theo D-09 (QA chốt 2026-10-02). Kết luận không áp cho cách hiểu «Ủy ban MTTQ hủy».');
rep.push('- Case «ghi nhận» (PENDING) để Blocked · SPEC kèm hành vi quan sát; sàn bị vi phạm thì Failed.');
rep.push('- Không chạy lane security (24–31) và case đổi cấu hình (39) trên UAT.');
rep.push('- «Lịch sử» đọc từ thân trang chi tiết + popup «Lịch sử xử lý chi tiết».');
for (const s of ['Failed', 'Blocked', 'Passed']) {
  rep.push('', `## ${s === 'Failed' ? 'FAIL' : s === 'Blocked' ? 'BLOCKED' : 'PASS'}`);
  for (const r of results.filter((x) => x.status === s)) {
    rep.push(`### ${r.id}${r.cause ? ' · ' + r.cause : ''} — ${(testcases.find((t) => t.id === r.id) || {}).caseName || ''}`);
    rep.push(`- Thực tế: ${r.actual}`);
    if (r.obs) rep.push(`- Quan sát: ${r.obs}`);
    if (r.evidence) rep.push(`- Bằng chứng: \`${r.evidence}\``);
  }
}
const bad = cleanupLog.filter((c) => !c.sach);
rep.push('', '## Dọn dẹp');
rep.push(`- Đã xóa sau từng case: ${cleanupLog.length} hồ sơ · xác minh sạch (có trong «đã xóa», không còn ở danh sách thường): ${cleanupLog.length - bad.length}${bad.length ? ' · CLEANUP_FAILED: ' + JSON.stringify(bad) : ''}`);
rep.push(`- Sweeper theo RUN_ID dọn thêm: ${swept.length}${swept.length ? ' (có case dọn hụt)' : ''} · còn sót: ${leftAfter.length}`);
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), rep.join('\n'));
fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify({ cleanupLog, swept, leftAfter: leftAfter.map((x) => x.id) }, null, 2));

// Ghi workbook: cột K trạng thái · L thực tế · M bằng chứng + sheet Report (thêm dòng, không xóa lịch sử). Lượt thử (--tc) không ghi.
if (!ONLY.length) {
  const { ghiKetQua } = await import('./ghi-ket-qua-excel.mjs');
  await ghiKetQua(RUN_ID, results, { invalidated, base: BASE, account: BAN_TINH });
}
console.log('DONE', JSON.stringify({ run: RUN_ID, pass: n('Passed'), fail: n('Failed'), blocked: n('Blocked'), invalidated, sot: leftAfter.length }));
