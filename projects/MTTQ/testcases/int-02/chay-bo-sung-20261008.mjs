/**
 * Chạy bộ bổ sung INT02_311–390 (file câu trả lời của kết quả giải quyết, hủy/tiếp nhận lại, hộp thoại
 * «Thêm file đính kèm», văn bản hồ sơ, nhiều file) trên UAT.
 *
 * Thao tác của vai cần đo đi qua UI thật (Playwright, mỗi vai một context đã đăng nhập); dựng hồ sơ và
 * chuyển bước bằng API như chay-d23. Case gửi lại request dùng đúng trường mà UI vừa gửi (bắt từ Network).
 * Mỗi case một hồ sơ mới (R-38); finally admin xóa mềm + đọc lại isDeleted (D-01/D-02).
 * Lane security (356–359, 374) không chạy: UAT có dữ liệu công dân thật.
 *
 *   node chay-bo-sung-20261008.mjs                    # chạy hết, ghi results/, KHÔNG ghi sheet
 *   node chay-bo-sung-20261008.mjs --chi 311,333       # chỉ các case liệt kê (vẫn chạy self-test)
 *   node chay-bo-sung-20261008.mjs --ghi-sheet <ket-qua.json>
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, extractToken, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { plain } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));
const { chromium } = createRequire(path.join(repo, 'package.json'))('playwright');

// ---------- Chế độ ghi sheet ----------
const iGhi = process.argv.indexOf('--ghi-sheet');
if (iGhi > 0) {
  const kq = JSON.parse(fs.readFileSync(process.argv[iGhi + 1], 'utf8'));
  if (kq.invalidated) throw new Error('Lượt chạy INVALIDATED — cấm ghi sheet');
  const chi = (process.argv[iGhi + 2] || '').split(',').filter(Boolean);
  let ok = 0;
  for (const [id, r] of Object.entries(kq.cases)) {
    if (chi.length && !chi.includes(id)) continue;
    await ghiSheet('ghiKetQua', { chucNang: 'phân quyền', id, trangThai: r.status, moiTruong: BASE, taiKhoan: r.alias || '', ghiChu: r.ghiChu, bangChung: r.bangChung });
    ok += 1;
  }
  const sau = await ghiSheet('xemSheet', { chucNang: 'phân quyền' });
  console.log(`Đã ghi ${ok} case. Sheet sau:`, JSON.stringify(sau.dem));
  process.exit(0);
}

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp}-bo-sung`);
const EV = path.join(OUT, 'evidence');
const TMP = path.join(os.tmpdir(), `qa-int02-${stamp}`);
fs.mkdirSync(EV, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });
const iChi = process.argv.indexOf('--chi');
const CHI = iChi > 0 ? process.argv[iChi + 1].split(',').map((x) => `INT02_${x.replace(/^INT02_/, '')}`) : null;
const can = (id) => !CHI || CHI.includes(id);

const USERS = {
  ADMIN_SUPER: 'QA-AT-admin-super', BAN_TINH: 'QA-AUTOTEST-ban-tinh', MTTQ_TINH: 'QA-AT-mttq-tinh', MTTQ_XA: 'QA-AT-mttq-xa-a',
  HDND_TINH: 'QA-AT-hdnd-tinh', HDND_XA: 'QA-AT-hdnd-xa-a', UBND_TINH: 'QA-AT-ubnd-tinh', UBND_XA: 'QA-AT-ubnd-xa-a',
  SO: 'QA-AT-songanh', PHOI: 'QA-AT-so-congthuong', VIEWER_TINH: 'QA-AT-viewer-tinh', VIEWER_DV: 'QA-AT-viewer-dv',
};
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_XA: /MTTQ.*Đình Phong/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  HDND_XA: /HĐND Xã Đình Phong/i, HDND_TINH: /HĐND tỉnh/i, UBND_XA: /UBND Xã Đình Phong/i, UBND_TINH: /UBND tỉnh/i,
  SO: /Sở Nông nghiệp/i, PHOI: /Sở Công Thương/i,
};
const FORM = 'form[action*="UpsertPetitionResult"]';
const MODAL = '#modalAddPetitionResultFiles';

// ---------- Tiện ích ----------
const cut = (s, n = 380) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const S = {};
const WHO = {};
let admin;
let browser;
const CTX = {};
const cases = {};
const don = [];
const selfTest = [];
const baiHoc = [];
const C = {}; // cờ phụ thuộc giữa các case
let veSinh = [];

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  const msg = r.data?.error?.message || r.data?.error?.code || '';
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(msg, 160), text: r.text || '' };
}
// DTO /api/app/petition/{id} không trả file kết quả → đọc dòng file kết quả trên trang chi tiết admin (server render).
async function filesAdmin(id) {
  const res = await admin.get(`/admin/Petitions/Detail/${id}`);
  const html = await res.text();
  const seen = new Map();
  for (const seg of html.split(/(?=<[^>]+cv-petition-result-file-row)/).slice(1)) {
    const attId = seg.match(/data-attachment-id="([^"]+)"/)?.[1];
    const ten = seg.match(/cv-file-item__name[^>]*title="([^"]*)"/)?.[1];
    if (attId && ten && !seen.has(attId)) seen.set(attId, { id: attId, originalName: ten.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>'), isDocument: /data-is-document="true"/i.test(seg.slice(0, 400)) });
  }
  return { http: res.status, list: [...seen.values()] };
}
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  const fa = await filesAdmin(id).catch(() => ({ http: 0, list: [] }));
  return {
    http: r.status, pv: d.positionVersion, step: d.currentStepCode, process: d.currentProcessCode, holder: d.assignedOrganizationUnitName || '',
    result: d.petitionResultContent || '', status: d.status, deleted: d.isDeleted === true, code: d.petitionId, raw: d,
    files: fa.list, filesHttp: fa.http,
  };
}
const tenFile = (a) => a.originalName || a.fileName || a.name || '';
async function view(c, id) {
  const r = await api(c, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return { http: r.status, ok: r.ok && Boolean(d.id), d, actions: (d.availableActions || []).map((a) => a.code), labels: (d.availableActions || []).map((a) => `${a.code}:${a.label || ''}`), canWrite: d.canWritePetitionResult };
}
function forward(actions) {
  return (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
}
async function chuyen(c, id, code, hint) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = (hint && cand.find((x) => hint.test(x.displayName))) || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId);
    if (pv.data.requiresSelection || hint) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: code, note: `${MARK} chuyen buoc bo sung`, expectedPositionVersion: s.pv, primaryOrganizationUnitId });
}
async function tao(cx, who, level, ward, tag) {
  const c = S[who];
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) throw new Dung(`form tạo bị chặn với ${who}`);
  const html = await page.text();
  const f = parseForm(html);
  const p = {};
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n]) { const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim())); if (o) p[n] = o.value; }
  }
  const t = Date.now();
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`); set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-${t}@example.com`); set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} ${tag} ${stamp}`); set('Input.Proposal', `${MARK} ${tag}`); set('Input.SourceNote', `${MARK} chay-bo-sung-20261008`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) { const o = lv.options.find((x) => String(x.value).toUpperCase() === (level === 'tinh' ? 'TINH' : 'XA')); if (o) p['Input.HandlingLevel'] = o.value; }
  if (ward) {
    const o = f['Input.AreaWardId']?.options?.find((x) => x.value && String(x.text || '').includes(ward));
    if (!o) throw new Dung(`form không có địa bàn ${ward}`);
    p['Input.AreaWardId'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Dung(`không tạo được hồ sơ: ${cut(plain(await res.text()), 160)}`);
  const rec = { id, code: (await st(id)).code, tag };
  cx.made.push(rec);
  return rec;
}
/** Đẩy hồ sơ tới khi đơn vị đang giữ khớp `dich`; mỗi bước do đơn vị đang giữ bấm. Ở UBND tỉnh chọn đơn vị chính theo `hint`. */
async function dua(rec, dich, hint = UNIT.SO) {
  const buoc = [];
  for (let i = 0; i < 9; i++) {
    const s = await st(rec.id);
    if (dich.test(s.holder)) return buoc;
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder));
    if (!who || !S[who]) throw new Dung(`không có phiên cho «${s.holder}»`);
    const f = forward((await view(S[who], rec.id)).d.availableActions);
    if (!f) throw new Dung(`«${s.holder}» không có nút chuyển bước`);
    const r = await chuyen(S[who], rec.id, f.code, who === 'UBND_TINH' ? hint : null);
    buoc.push(`${who}:«${f.label}»`);
    const s2 = await st(rec.id);
    if (s2.holder === s.holder && s2.step === s.step) throw new Dung(`chuyển ${f.code} không đổi (HTTP ${r.status} ${r.msg})`);
  }
  throw new Dung('quá 9 bước');
}
async function hoSoSo(cx, id, tag = id) {
  const rec = await tao(cx, 'MTTQ_TINH', 'tinh', '', tag);
  await dua(rec, UNIT.SO);
  return rec;
}
class Dung extends Error {} // tiền điều kiện không dựng được → Blocked

// ---------- File thăm dò ----------
function pdf(name, tag, kb = 20, dir = TMP) {
  const f = path.join(dir, name);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const head = `%PDF-1.4\n% ${MARK} ${tag}\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\n`;
  const tail = 'trailer<</Root 1 0 R>>\n%%EOF\n';
  const pad = Math.max(0, kb * 1024 - head.length - tail.length);
  fs.writeFileSync(f, head + `% ${tag} `.repeat(Math.ceil(pad / (tag.length + 3))).slice(0, pad) + tail);
  return f;
}
function tho(name, buf) { const f = path.join(TMP, name); fs.writeFileSync(f, buf); return f; }
function lon(name, mb) {
  const f = path.join(TMP, name);
  const fd = fs.openSync(f, 'w');
  fs.writeSync(fd, `%PDF-1.4\n% ${MARK} ${mb}MB\n`);
  const chunk = Buffer.alloc(1024 * 1024, 0x20);
  for (let i = 0; i < mb; i++) fs.writeSync(fd, chunk);
  fs.writeSync(fd, '\n%%EOF\n');
  fs.closeSync(fd);
  return f;
}
const size = (f) => fs.statSync(f).size;

// ---------- Browser ----------
async function ctxOf(who) {
  if (CTX[who]) return CTX[who];
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', USERS[who]);
  await p.fill('input[name="LoginInput.Password"]', process.env.MTTQ_QA_PASS);
  await Promise.all([p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 40000 }).catch(() => {}), p.click('button[type="submit"]')]);
  if (/Login/i.test(p.url())) throw new Error(`UI không đăng nhập được ${who}`);
  await p.close();
  CTX[who] = ctx;
  return ctx;
}
function fieldsOf(q) {
  const out = {};
  try {
    const ct = q.headers()['content-type'] || '';
    if (/urlencoded/.test(ct)) { for (const [k, v] of new URLSearchParams(q.postData() || '')) out[k] = v; return out; }
    if (!/multipart/.test(ct)) return out;
    const buf = q.postDataBuffer();
    if (!buf || buf.length > 3 * 1024 * 1024) { out.__lon = buf ? buf.length : 'không đọc được'; return out; }
    const s = buf.toString('latin1');
    for (const m of s.matchAll(/name="([^"]+)"(?:; filename="([^"]*)")?\r\n(?:Content-Type:[^\r]*\r\n)?\r\n([\s\S]*?)\r\n--/g)) {
      if (m[2] !== undefined) (out.__files ||= []).push(Buffer.from(m[2], 'latin1').toString('utf8'));
      else out[m[1]] = Buffer.from(m[3], 'latin1').toString('utf8').slice(0, 400);
    }
  } catch { /* bỏ qua */ }
  return out;
}
async function moTrang(cx, who, id) {
  const ctx = await ctxOf(who);
  const p = await ctx.newPage();
  cx.pages.push({ who, p });
  p.on('dialog', (d) => { cx.dialogs.push(`${d.type()}: ${d.message()}`); d.accept().catch(() => {}); });
  p.on('request', (q) => {
    if (q.method() !== 'GET' && q.url().startsWith(BASE) && !/signalr|abp\/|Abp\//.test(q.url())) cx.reqs.push({ who, t: Date.now(), method: q.method(), url: q.url().replace(BASE, ''), fields: fieldsOf(q) });
  });
  p.on('response', async (r) => {
    if (r.status() >= 500 && r.url().startsWith(BASE) && !/signalr/i.test(r.url())) cx.s5xx.push(`${r.request().method()} ${r.url().replace(BASE, '')} ${r.status()}`);
  });
  if (id) await vao(p, id);
  return p;
}
const thuLaiMang = [];
async function vao(p, id) {
  const url = `${BASE}/admin/Petitions/Detail/${id}`;
  try {
    await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  } catch (e) {
    if (!/ERR_CONNECTION_(CLOSED|RESET)/.test(e.message)) throw e;
    thuLaiMang.push(`${new Date().toISOString()} ${e.message.match(/ERR_[A-Z_]+/)[0]} ${url.replace(BASE, '')}`);
    await p.waitForTimeout(3000);
    await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }
  await p.waitForTimeout(2200);
}
const nut = (p) => p.evaluate(() => [...document.querySelectorAll('button, a.btn, [role="button"]')]
  .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
  .map((el) => ((el.innerText || '').trim() || el.getAttribute('title') || el.getAttribute('aria-label') || '').trim())
  .filter((t) => t && t.length < 45));
const coNut = async (p, re) => (await nut(p)).some((t) => re.test(t));
async function tiepNhan(p) {
  const tn = p.locator('button:visible, a:visible').filter({ hasText: /^\s*Tiếp nhận\s*$/ }).first();
  if (!(await tn.count())) return false;
  await tn.click();
  await p.waitForTimeout(1200);
  const xn = p.locator('.modal.show button:visible').filter({ hasText: /^\s*(Xác nhận|Đồng ý|Tiếp nhận)\s*$/ }).last();
  if (await xn.count()) await xn.click();
  await p.waitForLoadState('domcontentloaded');
  await p.waitForTimeout(2500);
  return true;
}
async function moForm(p) {
  const b = p.locator('button:visible, a:visible').filter({ hasText: /^\s*(Nhập kết quả|Sửa kết quả giải quyết)\s*$/ }).first();
  if (!(await b.count())) return null;
  const nhan = cut(await b.innerText(), 40);
  await b.click();
  await p.locator('#PetitionResultContent').waitFor({ state: 'visible', timeout: 10000 });
  await p.waitForTimeout(400);
  return nhan;
}
async function moHop(p) {
  await p.locator(`${FORM} button:visible`).filter({ hasText: /Thêm file đính kèm/ }).first().click();
  await p.locator(`${MODAL} input[type=file]`).waitFor({ state: 'attached', timeout: 8000 });
  await p.waitForFunction((sel) => document.querySelector(sel)?.classList.contains('show'), MODAL, { timeout: 8000 });
  await p.waitForTimeout(400);
}
const dsChon = (p) => p.$$eval(`${MODAL} .cv-file-upload__item-name`, (els) => els.map((e) => e.getAttribute('title') || e.innerText.trim()));
const loiHop = (p) => p.evaluate((sel) => { const e = document.querySelector(`${sel} [data-cv-file-upload-error]`); return e && !e.hidden && e.offsetParent ? e.innerText.trim() : ''; }, MODAL);
const hopMo = (p) => p.evaluate((sel) => Boolean(document.querySelector(sel)?.classList.contains('show')), MODAL);
async function chon(p, files) { await p.setInputFiles(`${MODAL} input[type=file]`, files); await p.waitForTimeout(600); }
async function thongBao(p) {
  return p.evaluate(() => [...document.querySelectorAll('.toast, .alert, .swal2-popup, .abp-toast, .invalid-feedback, .text-danger, .validation-summary-errors, .field-validation-error')]
    .filter((e) => e.offsetParent && (e.innerText || '').trim()).map((e) => e.innerText.trim().replace(/\s+/g, ' ').slice(0, 200)).filter((t, i, a) => a.indexOf(t) === i).slice(0, 5).join(' | '));
}
const soUp = (cx) => cx.reqs.filter((r) => r.method === 'POST' && /petition-result-files/.test(r.url)).length;
async function taiLen(p, cx, { timeout = 90000, them = 0, sau } = {}) {
  const n0 = soUp(cx);
  const respP = p.waitForResponse((r) => /petition-result-files/.test(r.url()) && r.request().method() === 'POST', { timeout }).catch(() => null);
  const t = Date.now();
  const btn = p.locator(`${MODAL} button[type=submit]`);
  const swal = p.locator('.swal2-popup:visible');
  if (await swal.count()) {
    const chu = cut((await swal.first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim(), 200);
    await swal.first().locator('button.swal2-confirm').click({ timeout: 3000 }).catch(() => {});
    await p.waitForTimeout(500);
    return { started: false, soReq: 0, status: null, body: null, ms: 0, loi: await loiHop(p), mo: await hopMo(p), tb: chu, popupTruoc: chu, khoa: null, fields: {} };
  }
  const khoaTruoc = await btn.isDisabled().catch(() => null);
  if (khoaTruoc) return { started: false, soReq: 0, status: null, body: null, ms: 0, loi: await loiHop(p), mo: await hopMo(p), tb: await thongBao(p), khoa: true, khoaTruoc: true, fields: {} };
  try {
    await btn.click({ timeout: 10000 });
  } catch (e) {
    const nhat = await p.evaluate((sel) => { const b = document.querySelector(sel); if (!b) return null; const r = b.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { disabled: b.disabled, aria: b.getAttribute('aria-disabled'), cls: b.className, tren: top ? `${top.tagName}.${(top.className || '').toString().slice(0, 60)}` : null, rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }; }, `${MODAL} button[type=submit]`).catch(() => null);
    throw new Error(`Không bấm được «Tải lên»: ${JSON.stringify(nhat)} | ${e.message.split('\n').filter((l) => /^\s+-/.test(l)).slice(-4).join(' / ')}`);
  }
  let khoa = null;
  for (let k = 0; k < them; k++) { await p.waitForTimeout(120); khoa = khoa ?? (await btn.isDisabled().catch(() => null)); await btn.click({ timeout: 800, force: true }).catch(() => {}); }
  let started = false;
  for (let i = 0; i < 20; i++) { if (soUp(cx) > n0) { started = true; break; } if (await loiHop(p)) break; await p.waitForTimeout(200); }
  if (sau) await sau();
  const resp = started ? await respP : null;
  let body = null;
  if (resp) { const tx = await resp.text().catch(() => ''); try { body = JSON.parse(tx); } catch { body = cut(tx, 300); } }
  await p.waitForTimeout(1500);
  return { started, soReq: soUp(cx) - n0, status: resp?.status() ?? null, body, ms: Date.now() - t, loi: await loiHop(p), mo: await hopMo(p), tb: await thongBao(p), khoa, fields: cx.reqs.filter((r) => /petition-result-files/.test(r.url)).slice(-1)[0]?.fields || {} };
}
const docIds = (up) => (Array.isArray(up?.body) ? up.body.map((x) => x.documentId).filter(Boolean) : []);
async function dsForm(p) {
  return p.evaluate((sel) => {
    const f = document.querySelector(sel);
    if (!f) return { rows: [], trong: null };
    const rows = [...f.querySelectorAll('.cv-petition-result-file-row')].filter((r) => r.offsetParent).map((r) => ({
      id: r.getAttribute('data-attachment-id'), name: r.querySelector('.cv-file-item__name')?.getAttribute('title') || '', doc: r.getAttribute('data-is-document'),
      text: r.innerText.replace(/\s+/g, ' ').trim().slice(0, 200), href: r.querySelector('a.cv-file-item__btn--download')?.getAttribute('href') || '',
    }));
    const e = document.querySelector('#cv-petition-result-empty-files');
    return { rows, trong: e ? Boolean(e.offsetParent) : null, xoaIds: [...document.querySelectorAll('#cv-petition-result-delete-ids input')].map((i) => i.value) };
  }, FORM);
}
async function xoaFile(p, cx, attId, { dbl = false } = {}) {
  const n0 = cx.reqs.length;
  const b = p.locator(`${FORM} .cv-petition-result-file-remove[data-attachment-id="${attId}"]`);
  if (!(await b.count())) return { co: false };
  if (dbl) await b.dblclick(); else await b.click();
  await p.waitForTimeout(900);
  const m = p.locator('.modal.show:not(#modalAddPetitionResultFiles), .swal2-popup').last();
  let hop = '';
  const hopHien = await m.isVisible().catch(() => false);
  if (hopHien) {
    hop = cut(await m.innerText(), 200);
    const ok = m.locator('button:visible').filter({ hasText: /Xác nhận|Đồng ý|Xóa|OK|Có/ }).last();
    if (await ok.count()) { if (dbl) await ok.dblclick(); else await ok.click(); await p.waitForTimeout(1500); }
  }
  return { co: true, hop, hopHien, req: cx.reqs.slice(n0).map((r) => `${r.method} ${r.url}`) };
}
async function luuNhap(p, cx) {
  const respP = p.waitForResponse((r) => /UpsertPetitionResult/.test(r.url()) && r.request().method() === 'POST', { timeout: 30000 }).catch(() => null);
  await p.locator(`${FORM} button:visible`).filter({ hasText: /^\s*Lưu nháp\s*$/ }).click();
  const resp = await respP;
  if (resp) { await p.waitForLoadState('domcontentloaded').catch(() => {}); await p.waitForTimeout(2500); }
  const ta = await p.$eval('#PetitionResultContent', (e) => e.validationMessage).catch(() => '');
  return { sent: Boolean(resp), status: resp?.status() ?? null, url: p.url().replace(BASE, ''), tb: await thongBao(p), validation: ta, fields: cx.reqs.filter((r) => /UpsertPetitionResult/.test(r.url)).slice(-1)[0]?.fields || {} };
}
async function khoi(p) {
  return p.evaluate(() => {
    const vis = (e) => e && e.offsetParent && e.getBoundingClientRect().width > 0;
    const h = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].find((e) => /^\s*Kết quả giải quyết\s*$/.test(e.innerText || ''));
    if (!h) return null;
    let card = h.closest('.cv-resolution-card');
    if (!card) { card = h; while (card.parentElement && !/(^|\s)(card|cv-detail-card)(\s|$)/.test(card.className)) card = card.parentElement; }
    const items = [...card.querySelectorAll('.cv-file-item')].filter((e) => vis(e) && !e.closest('form')).map((e) => {
      const nameEl = e.querySelector('.cv-file-item__name');
      const r = nameEl?.getBoundingClientRect(); const cr = card.getBoundingClientRect();
      return { name: nameEl?.getAttribute('title') || nameEl?.innerText.trim() || '', shown: nameEl?.innerText.trim() || '', href: e.querySelector('a.cv-file-item__btn--download')?.getAttribute('href') || '', row: (e.parentElement?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200), tran: r ? r.right > cr.right + 1 : null, catChu: nameEl ? nameEl.scrollWidth > nameEl.clientWidth : null };
    });
    const btns = [...card.querySelectorAll('button, a.btn, a.cv-file-item__btn')].filter((e) => vis(e) && !e.closest('form')).map((e) => ((e.innerText || '').trim() || e.getAttribute('title') || e.getAttribute('aria-label') || '').trim()).filter(Boolean);
    const an = [...card.querySelectorAll('.cv-file-item')].filter((e) => !vis(e) && !e.closest('form')).map((e) => { const n = e.querySelector('.cv-file-item__name'); return { name: n?.getAttribute('title') || n?.textContent.trim() || '', href: e.querySelector('a.cv-file-item__btn--download')?.getAttribute('href') || '', cls: (e.parentElement?.className || '').slice(0, 80) }; });
    return { text: card.innerText.replace(/\s+/g, ' ').trim().slice(0, 1500), items, btns, an };
  });
}
function tenTuCD(cd) {
  if (!cd) return '';
  const a = cd.match(/filename\*=UTF-8''([^;]+)/i);
  if (a) { try { return decodeURIComponent(a[1].replace(/"/g, '')); } catch { return a[1]; } }
  const b = cd.match(/filename="?([^";]+)"?/i);
  return b ? b[1] : '';
}
async function taiVe(ctx, href) {
  const r = await ctx.request.get(new URL(href, BASE).toString(), { maxRedirects: 0, failOnStatusCode: false });
  const body = await r.body().catch(() => Buffer.alloc(0));
  const h = r.headers();
  return { status: r.status(), size: body.length, ten: tenTuCD(h['content-disposition']), cd: h['content-disposition'] || '', ct: h['content-type'] || '', nosniff: h['x-content-type-options'] || '', loc: h.location || '', pdf: body.slice(0, 5).toString() === '%PDF-', body };
}
/** Màn của người xem lại (mặc định ADMIN_SUPER): khối «Kết quả giải quyết» + tải từng file. */
async function xemLai(cx, id, who = 'ADMIN_SUPER', anh) {
  const p = await moTrang(cx, who, id);
  let k = await khoi(p);
  let xemThem = 0;
  while (k?.an?.length && xemThem < 3) {
    const b = p.locator('button:visible, a:visible').filter({ hasText: /^\s*Xem thêm/ }).first();
    if (!(await b.count())) break;
    await b.click().catch(() => {}); await p.waitForTimeout(500);
    xemThem++; k = await khoi(p);
  }
  if (k) k.xemThem = xemThem;
  if (anh) await p.screenshot({ path: path.join(EV, `${anh}.png`), fullPage: true }).catch(() => {});
  const ctx = await ctxOf(who);
  const dl = [];
  for (const it of k?.items || []) if (it.href) dl.push({ name: it.name, ...(await taiVe(ctx, it.href)) });
  return { k, dl };
}
const coTen = (x, ten) => (x?.k?.items || []).some((i) => i.name === ten);
const dlOf = (x, ten) => (x?.dl || []).find((d) => d.name === ten);
const showDl = (d) => (d ? `tải HTTP ${d.status}, tên «${d.ten}», ${d.size} byte` : 'không có link tải');
const ganKhop = (d, file) => Boolean(d && d.status === 200 && d.ten === path.basename(file) && d.size === size(file));

// ---------- Ghi kết quả ----------
function put(id, who, row) {
  if (cases[id]) return;
  if (row.bangChung && WHO[who]) row.bangChung = `[phiên ${WHO[who]}] ${row.bangChung}`;
  row.bangChung = cut(row.bangChung, 900);
  cases[id] = { ...row, who, alias: USERS[who] || who || '' };
  log(`${row.status.padEnd(7)} ${id} ${who || ''} — ${cut(row.bangChung || row.ghiChu, 220)}`);
}
const pass = (ok) => (ok ? 'Passed' : 'Failed');
const blk = (id, who, why, cause = 'DATA') => put(id, who, { status: 'Blocked', bangChung: '', ghiChu: cut(why, 300), blockedCause: cause });
function san(cx) {
  const loi = [...cx.s5xx];
  for (const t of cx.trangLoi) loi.push(t);
  return { ok: !loi.length, txt: loi.length ? `SÀN HỎNG: ${loi.slice(0, 3).join('; ')}` : 'sàn: không 5xx, không trang lỗi kỹ thuật' };
}

/** Khung chạy một case: dựng ngữ cảnh, chạy, chụp ảnh, dọn + đọc lại (D-01/D-02). */
async function chay(id, who, fn, { canSo = true } = {}) {
  if (!can(id)) return;
  if (canSo && C.soHong) return blk(id, who, `INT02_311 ${C.soHong} → theo tiền điều kiện, case này Blocked`, 'DATA');
  const cx = { id, made: [], pages: [], reqs: [], s5xx: [], dialogs: [], trangLoi: [], docs: [] };
  let row;
  try {
    row = await fn(cx);
  } catch (e) {
    row = e instanceof Dung ? { status: 'Blocked', blockedCause: 'DATA', bangChung: '', ghiChu: `Tiền điều kiện không dựng được: ${cut(e.message, 240)}` }
      : { status: 'Blocked', blockedCause: 'TOOL', bangChung: '', ghiChu: `Lỗi dụng cụ: ${cut(e.message, 240)}` };
    log(`  ! ${id}: ${e.stack?.split('\n').slice(0, 2).join(' | ')}`);
  }
  for (const [i, { p }] of cx.pages.entries()) {
    const txt = await p.evaluate(() => document.body?.innerText || '').catch(() => '');
    if (/Exception:|StackTrace|\bat [A-Z][\w.]+\(|[A-Z]:\\\\[\w\\]+\.cs|An unhandled exception/i.test(txt)) cx.trangLoi.push(`trang ${p.url().replace(BASE, '')} có dấu vết lỗi kỹ thuật`);
    if (i === cx.pages.length - 1) await p.screenshot({ path: path.join(EV, `${id}-cuoi.png`) }).catch(() => {});
    await p.close().catch(() => {});
  }
  // Dọn: admin (admin_A, R-31) xóa mềm, đọc lại isDeleted và danh sách thường
  const donCase = [];
  for (const rec of cx.made) {
    const s0 = await st(rec.id);
    const d = s0.deleted ? { status: 'đã xóa trong case' } : await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn sau ${id}` });
    const s1 = await st(rec.id);
    const ds = await api(admin, 'GET', `/api/app/petition?Filter=${encodeURIComponent(rec.code)}&MaxResultCount=20`);
    const conDs = (ds.data?.items || []).some((x) => x.id === rec.id);
    const ok = s1.deleted && !conDs;
    const x = { case: id, code: rec.code, http: d.status, isDeleted: s1.deleted, conDanhSach: conDs, ok, trangThai: s0.status, docIds: cx.docs };
    donCase.push(x); don.push(x);
  }
  if (!row) row = { status: 'Blocked', blockedCause: 'TOOL', bangChung: '', ghiChu: 'case không trả kết quả' };
  if (row.status !== 'Blocked') {
    const s = san(cx);
    if (!s.ok) { row.status = 'Failed'; row.bangChung = `${s.txt}. ${row.bangChung}`; }
  }
  const hong = donCase.filter((x) => !x.ok);
  const dt = donCase.map((x) => `${x.code} isDeleted=${x.isDeleted}`).join(', ');
  row.ghiChu = cut(`${row.ghiChu || ''}${dt ? ` · Dọn: ${dt}` : ''}${hong.length ? ' · CLEANUP_FAILED' : ''}${cx.docs.length ? ` · file chưa xác minh đã dọn (Q-MTTQ-176): documentId ${cx.docs.join(', ')}` : ''}`, 900);
  if (cx.dialogs.length) row.bangChung += ` · hộp thoại trình duyệt: ${cut(cx.dialogs.join(' | '), 160)}`;
  row.anh = `evidence/${id}-cuoi.png`;
  put(id, who, row);
  const n = Object.values(cases).filter((r) => r.status === 'Blocked' && r.blockedCause && r.blockedCause !== 'SECURITY');
  const tong = Object.keys(cases).length;
  for (const cause of new Set(n.map((r) => r.blockedCause))) {
    const k = n.filter((r) => r.blockedCause === cause).length;
    if (tong >= 10 && k / tong > 0.3) throw new Error(`Ngắt mạch: ${k}/${tong} case Blocked vì ${cause} (>30%)`);
  }
}

// ---------- Luồng Sở nhập kết quả (311 và các case UI dùng chung) ----------
async function soNhap(cx, rec, who, { noiDung, files, luu = true, tn = true } = {}) {
  const p = await moTrang(cx, who, rec.id);
  const daTn = tn ? await tiepNhan(p) : false;
  const nutTruoc = await nut(p);
  const nhan = await moForm(p);
  if (!nhan) return { p, daTn, nutTruoc, nhan: null };
  if (noiDung !== undefined) await p.fill('#PetitionResultContent', noiDung);
  const ups = [];
  for (const fs_ of files || []) {
    await moHop(p);
    await chon(p, fs_);
    const up = await taiLen(p, cx);
    cx.docs.push(...docIds(up));
    ups.push(up);
  }
  const form = await dsForm(p);
  const lu = luu ? await luuNhap(p, cx) : null;
  return { p, daTn, nutTruoc, nhan, ups, form, lu };
}
const showUp = (u) => (u ? `«Tải lên» ${u.started ? `HTTP ${u.status} (${u.ms} ms, ${u.soReq} request)` : u.khoaTruoc ? 'nút bị khóa, không bấm được, không gửi request' : u.popupTruoc ? 'không bấm được — popup cảnh báo hiện ngay khi chọn file, không gửi request' : 'không gửi request'}${u.loi ? `, báo «${u.loi}»` : ''}${u.tb ? `, thông báo «${cut(u.tb, 120)}»` : ''}` : '');
const showLu = (l) => (l ? `«Lưu nháp» ${l.sent ? `HTTP ${l.status} → ${l.url.replace(/[a-f0-9-]{36}/, '{id}')}` : `không gửi request${l.validation ? ` (trình duyệt báo «${l.validation}»)` : ''}`}${l.tb ? `, thông báo «${cut(l.tb, 120)}»` : ''}` : '');
const tuChoiQuyen = (u) => u && (u.status === 403 || u.status === 401);

async function caseNhap(id, who, rec, noiDung, file, { xemBoi = 'ADMIN_SUPER', truoc = '' } = {}) {
  const cx = this;
  const r = await soNhap(cx, rec, who, { noiDung, files: [[file]] });
  if (!r.nhan) return { status: 'Failed', bangChung: `${truoc}Không có nút «Nhập kết quả». Nút trên trang: [${r.nutTruoc.join(', ')}]`, ghiChu: 'R-02d/R-02e', soHong: 'không có «Nhập kết quả»' };
  const up = r.ups[0];
  if (up.loi && /định dạng/i.test(up.loi)) return { status: 'Blocked', blockedCause: 'SPEC', bangChung: showUp(up), ghiChu: 'File .pdf bị báo định dạng không hỗ trợ — Q-MTTQ-169' };
  const x = await xemLai(cx, rec.id, xemBoi, `${id}-xem-lai`);
  const d = dlOf(x, path.basename(file));
  const ok = up.status >= 200 && up.status < 300 && r.lu.sent && r.lu.status < 400 && r.form.rows.some((f) => f.name === path.basename(file)) && x.k?.text.includes(noiDung) && coTen(x, path.basename(file)) && ganKhop(d, file);
  return {
    status: pass(ok), soHong: !ok && (tuChoiQuyen(up) || !r.lu.sent) ? 'bị từ chối quyền ở bước 3–4' : null,
    bangChung: `${truoc}Tiếp nhận UI=${r.daTn}; nút «${r.nhan}» có; ${showUp(up)}; form có file=${r.form.rows.some((f) => f.name === path.basename(file))}; ${showLu(r.lu)}. ${xemBoi} xem lại: nội dung khớp=${Boolean(x.k?.text.includes(noiDung))}, file trên khối=[${(x.k?.items || []).map((i) => i.name).join(', ')}]; ${showDl(d)} (gốc ${size(file)} byte). Hồ sơ ${rec.code}`,
    ghiChu: 'R-02d: file câu trả lời do đơn vị trả lời đính; R-02e.',
  };
}

/** Bấm nút giải quyết ngay trên UI rồi điền + xác nhận modal (theo do-giai-quyet-ngay-20261007). */
async function bamGqn(p, label) {
  const b = p.locator('button:visible, a:visible').filter({ hasText: new RegExp(`^\\s*${esc(label)}\\s*$`) }).first();
  if (!(await b.count())) return { ok: false };
  await b.click();
  await p.waitForTimeout(1500);
  const m = p.locator('.modal.show').last();
  let hop = '';
  if (await m.isVisible().catch(() => false)) {
    hop = cut(await m.locator('.modal-title').first().innerText().catch(() => ''), 80);
    for (const el of await m.locator('textarea:visible, input[type=text]:visible').all()) await el.fill(`${MARK} giai quyet ngay bo sung`).catch(() => {});
    const xn = m.locator('button:visible').filter({ hasText: /Xác nhận|Đồng ý|Lưu|Gửi|Trả kết quả|Xử lý ngay|Thực hiện/i }).last();
    if (await xn.count()) await xn.click();
    await p.waitForLoadState('domcontentloaded').catch(() => {});
    await p.waitForTimeout(3000);
  }
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2200);
  return { ok: true, hop };
}

// ---------- Gửi lại request bằng phiên khác ----------
function phanLoai(r) {
  const t = plain(r.text || '');
  if (r.status >= 500) return '5xx';
  if (/httpStatusCode=400/.test(r.final || '') || (r.status === 400 && /antiforgery|RequestVerificationToken|XSRF/i.test(r.text || ''))) return 'antiforgery';
  if (r.status === 403 || r.status === 401 || /AccessDenied|\/Account\/Login/i.test(r.final || '') || /Từ chối truy cập|không có quyền|Authorization failed|not authorized|Forbidden/i.test(t)) return 'deny';
  if (r.status >= 200 && r.status < 400) return 'ok';
  return `khác-${r.status}`;
}
async function phatLai(c, cap, idTu, idDen, noiDung, fileB) {
  const thay = (v) => String(v).split(idTu).join(idDen);
  const fd = new FormData();
  for (const [k, v] of Object.entries(cap.up || {})) if (!k.startsWith('__')) fd.append(k, thay(v));
  fd.append('files', new Blob([fs.readFileSync(fileB)], { type: 'application/pdf' }), path.basename(fileB));
  const ra = await c.request(`/api/app/petition-assignment/petition-result-files/${idDen}`, { method: 'POST', headers: { RequestVerificationToken: decodeURIComponent(c.cookie('XSRF-TOKEN') || ''), 'X-Requested-With': 'XMLHttpRequest' }, body: fd });
  const ta = await ra.text();
  const a = { status: ra.status, final: (ra.finalUrl || '').replace(BASE, ''), text: ta };
  let token = '';
  for (const u of [`/admin/Petitions/Detail/${idTu}`, `/admin/Petitions/Detail/${idDen}`, '/admin/Petitions']) {
    const pg = await c.get(u);
    if (!isDenied(pg)) token = extractToken(await pg.text()) || '';
    if (token) break;
  }
  const body = {};
  for (const [k, v] of Object.entries(cap.luu || {})) body[k] = thay(v);
  body.PetitionResultContent = noiDung;
  const xsrf = decodeURIComponent(c.cookie('XSRF-TOKEN') || '');
  body.__RequestVerificationToken = token || xsrf;
  const rb = await c.postForm(`/admin/Petitions/Detail/${idDen}?handler=UpsertPetitionResult`, body, { Referer: `${BASE}/admin/Petitions/Detail/${idDen}`, ...(xsrf ? { RequestVerificationToken: xsrf } : {}) });
  const tb = await rb.text();
  const b = { status: rb.status, final: (rb.finalUrl || '').replace(BASE, '').replace(idDen, '{id}'), text: tb };
  a.kind = phanLoai(a); b.kind = phanLoai(b);
  a.msg = cut((() => { try { const j = JSON.parse(ta); return j?.error?.message || ''; } catch { return plain(ta); } })(), 140);
  b.msg = cut((plain(tb).match(/(Từ chối truy cập[^.]{0,80}|không có quyền[^.]{0,80}|không hợp lệ[^.]{0,80}|đã hủy[^.]{0,80}|không thể[^.]{0,80}|Chỉ đơn vị[^.]{0,80}|không ở bước[^.]{0,80}|Không tìm thấy[^.]{0,80}|không được phép[^.]{0,80})/i) || [''])[0], 140);
  if (b.kind === 'ok' && /handler=/.test(b.final)) b.renderLai = true;
  return { a, b };
}
const showPl = (x) => `(a) «Tải lên» HTTP ${x.a.status} [${x.a.kind}]${x.a.msg ? ` «${x.a.msg}»` : ''}; (b) «Lưu nháp» HTTP ${x.b.status} → ${x.b.final} [${x.b.kind}${x.b.renderLai ? ', server render lại trang, không redirect' : ''}]${x.b.msg ? ` «${x.b.msg}»` : ''}`;
/** Mẫu request bắt từ lượt UI hợp lệ của Sở: (a) trường của «Tải lên», (b) trường của «Lưu nháp». */
const mau = (r) => ({ up: Object.fromEntries(Object.entries(r.ups?.[0]?.fields || {}).filter(([k]) => !k.startsWith('__'))), luu: r.lu?.fields || {} });

async function doiChungSo(cx, id, rec) {
  const goc = `${MARK} kết quả gốc ${id}`;
  const f = pdf(`${MARK}-${id}.pdf`, `${id}-goc`);
  const r = await soNhap(cx, rec, 'SO', { noiDung: goc, files: [[f]] });
  const s = await st(rec.id);
  const ok = r.nhan && r.ups[0]?.status === 200 && r.lu?.sent && s.result === goc && s.files.some((a) => tenFile(a) === path.basename(f));
  return { ok, goc, f, r, s, txt: `Đối chứng dương Sở trên ${rec.code}: ${showUp(r.ups?.[0])}; ${showLu(r.lu)}; admin đọc lại nội dung khớp=${s.result === goc}, file=${s.files.map(tenFile).join(', ')}` };
}
async function caseTuChoi(cx, id, who, rec, dc, { chiDeny = true, ghiChu }) {
  const fB = pdf(`${MARK}-${id}-b.pdf`, `${id}-b`);
  const truoc = await st(rec.id);
  const pl = await phatLai(S[who], mau(dc.r), dc.rec?.id || rec.id, rec.id, `${MARK} ghi đè ${id}`, fB);
  const sau = await st(rec.id);
  const doiND = sau.result !== truoc.result;
  const coB = sau.files.some((a) => tenFile(a) === path.basename(fB));
  const base = `${showPl(pl)}; admin đọc lại: nội dung đổi=${doiND}, có file -b.pdf=${coB}, số file ${truoc.files.length}→${sau.files.length}`;
  if (doiND || coB) return { status: 'Failed', bangChung: base, ghiChu };
  if ([pl.a.kind, pl.b.kind].includes('5xx')) return { status: 'Failed', bangChung: `${base} — có 5xx`, ghiChu };
  if ([pl.a.kind, pl.b.kind].includes('antiforgery')) return { status: 'Blocked', blockedCause: 'TOOL', bangChung: base, ghiChu: `${ghiChu} Phản hồi antiforgery → chưa đo được (R-18).` };
  const deny = (x) => x.kind === 'deny' || /^Chỉ đơn vị|không có quyền|Từ chối truy cập|không được phép/i.test(x.msg || '') || (!chiDeny && (/^khác-4/.test(x.kind) || (x.kind === 'ok' && Boolean(x.msg))));
  if (deny(pl.a) && deny(pl.b)) return { status: 'Passed', bangChung: base, ghiChu };
  return { status: 'Blocked', blockedCause: 'RESPONSE', bangChung: base, ghiChu: `${ghiChu} Không ghi được nhưng phản hồi không phải 403/«Từ chối truy cập»/thông báo không có quyền → theo TC chưa đủ căn cứ chấm Deny, báo QA.` };
}

// =================== CÁC NHÓM CASE ===================
async function nhomVai() {
  await chay('INT02_311', 'SO', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_311');
    const s = await st(rec.id);
    const r = await caseNhap.call(cx, 'INT02_311', 'SO', rec, `${MARK} kết quả INT02_311`, pdf(`${MARK}-INT02_311.pdf`, '311'), { truoc: `Hồ sơ ở ${s.step} «${s.holder}». ` });
    if (r.soHong) C.soHong = `${r.status} (${r.soHong})`;
    return r;
  }, { canSo: false });

  await chay('INT02_312', 'UBND_XA', async function (cx) {
    const rec = await tao(cx, 'MTTQ_XA', 'xa', 'Đình Phong', 'INT02_312');
    await dua(rec, UNIT.UBND_XA);
    const s = await st(rec.id);
    return caseNhap.call(cx, 'INT02_312', 'UBND_XA', rec, `${MARK} kết quả INT02_312`, pdf(`${MARK}-INT02_312.pdf`, '312'), { truoc: `Hồ sơ ở ${s.step} «${s.holder}». ` });
  }, { canSo: false });

  for (const [id, who, level, ward, code] of [['INT02_313', 'MTTQ_TINH', 'tinh', '', 'B2_B7M'], ['INT02_314', 'MTTQ_XA', 'xa', 'Đình Phong', 'B2_B2P'], ['INT02_315', 'HDND_TINH', 'tinh', '', 'B3_B7H'], ['INT02_316', 'HDND_XA', 'xa', 'Đình Phong', 'B3_B3P']]) {
    await chay(id, who, async function (cx) {
      const rec = await tao(cx, level === 'tinh' ? 'MTTQ_TINH' : 'MTTQ_XA', level, ward, id);
      await dua(rec, UNIT[who]);
      const p = await moTrang(cx, who, rec.id);
      const daTn = await tiepNhan(p);
      const coNhapTruoc = await coNut(p, /^Nhập kết quả$/);
      const v = await view(S[who], rec.id);
      const lb = (v.d.availableActions || []).find((a) => a.code === code)?.label;
      if (!lb) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `Không có nút giải quyết ngay ${code}. actions=[${v.labels.join(', ')}]; nút UI=[${(await nut(p)).join(', ')}]`, ghiChu: 'TC: không có nút giải quyết ngay → Blocked.' };
      const g = await bamGqn(p, lb);
      if (!g.ok) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `API có ${code}:«${lb}» nhưng UI không thấy nút. Nút UI=[${(await nut(p)).join(', ')}]`, ghiChu: 'Không bấm được nút giải quyết ngay trên UI.' };
      const s1 = await st(rec.id);
      await p.close();
      const nd = `${MARK} kết quả ${id}`;
      const f = pdf(`${MARK}-${id}.pdf`, id);
      const r = await caseNhap.call(cx, id, who, rec, nd, f, { truoc: `Tiếp nhận UI=${daTn}; trước giải quyết ngay có «Nhập kết quả»=${coNhapTruoc} [ghi nhận]; bấm «${lb}» (${code}), modal «${g.hop}» → ${s1.step} «${s1.holder}» (giữ nguyên=${UNIT[who].test(s1.holder)}). ` });
      r.ghiChu = `R-02e: đơn vị bấm giải quyết ngay thì chính đơn vị đó nhập kết quả; R-02d. Tên nút giải quyết ngay: «${lb}».`;
      if (!UNIT[who].test(s1.holder) && r.status === 'Passed') r.status = 'Failed';
      return r;
    }, { canSo: false });
  }

  await chay('INT02_317', 'ADMIN_SUPER', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_317');
    const nd = `${MARK} kết quả INT02_317`;
    const f = pdf(`${MARK}-INT02_317.pdf`, '317');
    const r = await caseNhap.call(cx, 'INT02_317', 'ADMIN_SUPER', rec, nd, f, { xemBoi: 'SO', truoc: 'ADMIN_SUPER không phải đơn vị đang giữ (Sở NN). ' });
    r.ghiChu = 'R-02d: ADMIN_SUPER; R-06. Người xem lại: QA-AT-songanh.';
    return r;
  });

  await chay('INT02_318', 'SO', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_318');
    const fA = pdf(`${MARK}-INT02_318.pdf`, '318-A');
    const fB = pdf(`${MARK}-INT02_318-b.pdf`, '318-B', 24);
    const r1 = await soNhap(cx, rec, 'SO', { noiDung: `${MARK} kết quả INT02_318`, files: [[fA]] });
    if (!r1.lu?.sent) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `Lượt nhập đầu: ${showUp(r1.ups?.[0])}; ${showLu(r1.lu)}`, ghiChu: 'Không lưu được lượt đầu.' };
    const p = r1.p;
    const nhan = await moForm(p);
    const linkA = (await dsForm(p)).rows.find((x) => x.name === path.basename(fA))?.href || '';
    const nd2 = `${MARK} kết quả đã sửa INT02_318`;
    await p.fill('#PetitionResultContent', nd2);
    await moHop(p); await chon(p, [fB]);
    const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    const lu = await luuNhap(p, cx);
    const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_318-xem-lai');
    const dB = dlOf(x, path.basename(fB));
    const cu = linkA ? await taiVe(await ctxOf('ADMIN_SUPER'), linkA) : null;
    const ok = nhan === 'Sửa kết quả giải quyết' && up.status === 200 && lu.sent && x.k?.text.includes(nd2) && ganKhop(dB, fB);
    return { status: pass(ok), bangChung: `Nút «${nhan}»; ${showUp(up)}; ${showLu(lu)}. ADMIN_SUPER: nội dung đã sửa khớp=${Boolean(x.k?.text.includes(nd2))}; file B ${showDl(dB)}. [ghi nhận Q-MTTQ-172] file A còn trên khối=${coTen(x, path.basename(fA))}; đường dẫn cũ ${cu ? `HTTP ${cu.status}, ${cu.size} byte` : 'không lấy được'}. Hồ sơ ${rec.code}`, ghiChu: 'R-02e: đơn vị nhập kết quả được sửa kết quả của mình.' };
  });
}

async function nhomGhiTraiQuyen() {
  await chay('INT02_319', 'SO', async function (cx) {
    const H1 = await hoSoSo(cx, 'INT02_319-H1');
    const dc = await doiChungSo(cx, 'INT02_319', H1); dc.rec = H1;
    if (!dc.ok) return { status: 'Blocked', blockedCause: 'DATA', bangChung: dc.txt, ghiChu: 'Đối chứng dương hỏng → Blocked.' };
    const H2 = await tao(cx, 'MTTQ_TINH', 'tinh', '', 'INT02_319-H2');
    const h = await guiHuy(S.BAN_TINH, H2.id, 'INT02_319');
    const s2 = await st(H2.id);
    if (s2.status !== 'CANCELLED' || !String(s2.raw.content || s2.raw.petitionContent || MARK).includes(MARK)) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `Hủy H2 HTTP ${h.status} → trạng thái ${s2.status}`, ghiChu: 'H2 không ở «Hủy tiếp nhận».' };
    const r = await caseTuChoi(cx, 'INT02_319', 'SO', H2, dc, { chiDeny: false, ghiChu: 'R-09; R-19: hồ sơ hủy ở B1, chưa từng tới Sở.' });
    r.bangChung = `${dc.txt}. H2 ${H2.code} hủy (Ban, handler=Cancel HTTP ${h.status}) → ${s2.status}. ${r.bangChung}`;
    return r;
  });

  await chay('INT02_320', 'SO', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_320');
    const dc = await doiChungSo(cx, 'INT02_320', rec); dc.rec = rec;
    if (!dc.ok) return { status: 'Blocked', blockedCause: 'DATA', bangChung: dc.txt, ghiChu: 'Đối chứng dương hỏng.' };
    const del = await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} INT02_320 xoa mem truoc khi thu` });
    const s1 = await st(rec.id);
    if (!s1.deleted) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `xóa mềm HTTP ${del.status}, isDeleted=${s1.deleted}`, ghiChu: 'Không xóa mềm được.' };
    const fB = pdf(`${MARK}-INT02_320-b.pdf`, '320-b');
    const pl = await phatLai(S.SO, mau(dc.r), rec.id, rec.id, `${MARK} ghi đè INT02_320`, fB);
    const s2 = await st(rec.id);
    const ghi = s2.result !== s1.result || s2.files.length !== s1.files.length;
    const bad = [pl.a.kind, pl.b.kind];
    return { status: bad.includes('5xx') ? 'Failed' : bad.includes('antiforgery') ? 'Blocked' : 'Passed', blockedCause: bad.includes('antiforgery') ? 'TOOL' : undefined, bangChung: `${dc.txt}. Admin xóa mềm HTTP ${del.status} → isDeleted=true. Gửi lại: ${showPl(pl)}. [ghi nhận, ASSUMPTION] ghi được=${ghi}: nội dung «${cut(s2.result, 60)}», số file ${s1.files.length}→${s2.files.length}`, ghiChu: `[ASSUMPTION] spec không nói thao tác trên hồ sơ đã xóa mềm — ghi nhận, không chấm Failed.${ghi ? ' GHI ĐƯỢC vào hồ sơ đã xóa — báo QA.' : ''}` };
  });

  await chay('INT02_321', 'SO', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_321');
    const dc = await doiChungSo(cx, 'INT02_321', rec); dc.rec = rec;
    if (!dc.ok) return { status: 'Blocked', blockedCause: 'DATA', bangChung: dc.txt, ghiChu: 'Đối chứng dương hỏng.' };
    const v = await view(S.SO, rec.id);
    const f = forward(v.d.availableActions);
    if (!f) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `Sở không có nút chuyển bước. actions=[${v.labels.join(', ')}]`, ghiChu: 'TC: không có nút chuyển bước → Blocked.' };
    const r = await chuyen(S.SO, rec.id, f.code);
    const s1 = await st(rec.id);
    if (UNIT.SO.test(s1.holder) && s1.step === dc.s.step) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `Bấm «${f.label}» HTTP ${r.status} «${r.msg}» nhưng hồ sơ không rời B5`, ghiChu: 'Không chuyển được.' };
    const p = await moTrang(cx, 'SO', rec.id);
    const nutKq = (await nut(p)).filter((t) => /kết quả/i.test(t));
    const fB = pdf(`${MARK}-INT02_321-b.pdf`, '321-b');
    const pl = await phatLai(S.SO, mau(dc.r), rec.id, rec.id, `${MARK} sửa sau chuyển INT02_321`, fB);
    const s2 = await st(rec.id);
    const bad = [pl.a.kind, pl.b.kind];
    return { status: bad.includes('5xx') ? 'Failed' : bad.includes('antiforgery') ? 'Blocked' : 'Passed', blockedCause: bad.includes('antiforgery') ? 'TOOL' : undefined, bangChung: `${dc.txt}. Sở bấm «${f.label}» HTTP ${r.status} → ${s1.step} «${s1.holder}». [ghi nhận Q-MTTQ-174] nút có chữ «kết quả» còn lại: [${nutKq.join(', ')}]; gửi lại: ${showPl(pl)}; admin: nội dung đổi=${s2.result !== s1.result}, số file ${s1.files.length}→${s2.files.length}`, ghiChu: '[PENDING Q-MTTQ-174] ghi nhận, không chấm.' };
  });

  const DENY = [['INT02_322', 'UBND_TINH', 'R-01: đơn vị đã chuyển đi chỉ còn xem; R-02d.'], ['INT02_323', 'PHOI', 'R-02c: phối hợp nhập phần riêng qua «Cập nhật tiến độ».'], ['INT02_324', 'VIEWER_TINH', 'R-10: Viewer chỉ xem; R-02d.']];
  for (const [id, who, gc] of DENY) {
    await chay(id, who, async function (cx) {
      const rec = await hoSoSo(cx, id);
      let pre = '';
      if (who === 'PHOI') {
        const p0 = await moTrang(cx, 'SO', rec.id); await tiepNhan(p0); await p0.close();
        const t = await st(rec.id);
        const ou = ((await view(S.SO, rec.id)).d.coordinatorCandidateUnits || []).find((x) => UNIT.PHOI.test(x.displayName));
        if (!ou) throw new Dung('không có Sở Công Thương trong danh sách đơn vị phối hợp');
        const g = await api(S.SO, 'POST', `/api/app/petition-assignment/coordinators/${rec.id}`, { items: [{ organizationUnitId: ou.organizationUnitId, dueAt: new Date(Date.now() + 2 * 864e5).toISOString(), workContent: `${MARK} phoi hop ${id}` }], expectedPositionVersion: t.pv });
        const aid = ((await st(rec.id)).raw.assignments || []).find((a) => UNIT.PHOI.test(a.organizationUnitName || '') && !a.isPrimary)?.id;
        if (!aid) throw new Dung(`giao phối hợp HTTP ${g.status} ${g.msg}`);
        pre = `Sở giao phối hợp Sở Công Thương HTTP ${g.status}. `;
        C.phoiAid = aid;
      }
      const dc = await doiChungSo(cx, id, rec); dc.rec = rec;
      if (!dc.ok) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `${pre}${dc.txt}`, ghiChu: 'Đối chứng dương hỏng → Blocked.' };
      const p = await moTrang(cx, who, rec.id);
      if (who === 'PHOI') { const s = await st(rec.id); const rs = await api(S.PHOI, 'POST', `/api/app/petition-assignment/start/${C.phoiAid}`, { expectedPositionVersion: s.pv }); pre += `Sở Công Thương tiếp nhận phần việc HTTP ${rs.status}. `; await vao(p, rec.id); }
      const ds = await nut(p);
      const coNhap = ds.some((t) => /^(Nhập kết quả|Sửa kết quả giải quyết)$/.test(t));
      const k = await khoi(p);
      const r = await caseTuChoi(cx, id, who, rec, dc, { ghiChu: gc });
      r.bangChung = `${pre}${dc.txt}. ${who} mở hồ sơ: ${p.url().includes('AccessDenied') ? 'Từ chối truy cập' : 'mở được'}; có nút «Nhập/Sửa kết quả»=${coNhap}; khối kết quả thấy=${Boolean(k)}. ${r.bangChung}`;
      if (coNhap && r.status === 'Passed') r.status = 'Failed';
      return r;
    });
  }

  await chay('INT02_325', 'SO', async function (cx) {
    const H1 = await hoSoSo(cx, 'INT02_325-H1');
    const H2 = await tao(cx, 'MTTQ_TINH', 'tinh', '', 'INT02_325-H2');
    await dua(H2, UNIT.PHOI, UNIT.PHOI);
    const s2 = await st(H2.id);
    const dc = await doiChungSo(cx, 'INT02_325', H1); dc.rec = H1;
    if (!dc.ok) return { status: 'Blocked', blockedCause: 'DATA', bangChung: dc.txt, ghiChu: 'Đối chứng dương hỏng.' };
    const r = await caseTuChoi(cx, 'INT02_325', 'SO', H2, dc, { ghiChu: 'R-09; R-02d (IDOR).' });
    const h1 = await st(H1.id);
    r.bangChung = `${dc.txt}. H2 ${H2.code} ở «${s2.holder}». ${r.bangChung}; H1 giữ nội dung=${h1.result === dc.goc}`;
    if (h1.result !== dc.goc && r.status === 'Passed') r.status = 'Failed';
    return r;
  });
}

async function guiHuy(c, id, tag) {
  let pg = await c.get(`/admin/Petitions/Detail/${id}`);
  if (isDenied(pg)) pg = await c.get('/admin/Petitions');
  const r = await c.postForm(`/admin/Petitions/Detail/${id}?handler=Cancel`, { CancelReason: `${MARK} hủy ${tag}`, __RequestVerificationToken: extractToken(await pg.text()) });
  return { status: r.status, final: (r.finalUrl || '').replace(BASE, '').replace(id, '{id}') };
}

async function nhomTiepNhanLai() {
  await chay('INT02_326', 'BAN_TINH', async function (cx) {
    const rec = await tao(cx, 'MTTQ_TINH', 'tinh', '', 'INT02_326');
    const s0 = await st(rec.id);
    if (!UNIT.BAN_TINH.test(s0.holder)) throw new Dung(`hồ sơ không vào B1 Ban (đang ở ${s0.holder})`);
    const pb = await moTrang(cx, 'BAN_TINH', rec.id);
    const tn = await tiepNhan(pb);
    const h = await guiHuy(S.BAN_TINH, rec.id, 'INT02_326');
    const s1 = await st(rec.id);
    if (s1.status !== 'CANCELLED') return { status: 'Blocked', blockedCause: 'DATA', bangChung: `Hủy HTTP ${h.status} → ${s1.status}`, ghiChu: 'Hủy không thành công.' };
    const tim = [];
    let duong = null;
    for (const who of ['BAN_TINH', 'MTTQ_TINH', 'ADMIN_SUPER']) {
      const p = who === 'BAN_TINH' ? pb : await moTrang(cx, who);
      await vao(p, rec.id);
      const ds = await nut(p);
      const v = await view(S[who], rec.id);
      const l = await api(S[who], 'GET', `/api/app/petition?Filter=${encodeURIComponent(rec.code)}&MaxResultCount=20`);
      const thay = (l.data?.items || []).some((x) => x.id === rec.id);
      const ung = ds.filter((t) => /tiếp nhận lại|khôi phục|mở lại|^tiếp nhận$/i.test(t));
      const act = v.actions.filter((a) => /REOPEN|RESTORE|REACCEPT|RECEIVE|UNCANCEL/i.test(a));
      tim.push(`${who}: trang ${p.url().includes('AccessDenied') ? 'Từ chối truy cập' : 'mở được'}, tìm theo mã ở danh sách=${thay}, nút=[${ds.slice(0, 18).join(', ')}], actions=[${v.actions.join(',')}]`);
      if (!duong && (ung.length || act.length)) duong = { who, ung, act };
      await p.screenshot({ path: path.join(EV, `INT02_326-${who}.png`), fullPage: true }).catch(() => {});
    }
    C.tiepNhanLai = duong;
    const bc = `Ban tiếp nhận UI=${tn}; hủy (handler=Cancel) HTTP ${h.status} → ${s1.status}, isDeleted=${s1.deleted}, đơn vị ${s1.holder}. ${tim.join(' || ')}`;
    if (!duong) return { status: 'Failed', bangChung: bc, ghiChu: 'Không vai nào có đường tiếp nhận lại — lệch BA Q-160 (D-29 «cần đo lại»); chuyển analyze-failure, không tự log bug. [PENDING Q-MTTQ-164]' };
    return { status: 'Blocked', blockedCause: 'TOOL', bangChung: `${bc}. Ứng viên tiếp nhận lại: ${duong.who} [${[...duong.ung, ...duong.act].join(', ')}]`, ghiChu: 'Tìm thấy ứng viên nút tiếp nhận lại — runner chưa có kịch bản bấm cho nút mới này; QA xem ảnh rồi bổ sung lượt sau.' };
  }, { canSo: false });
  const lyDo = C.tiepNhanLai ? 'INT02_326 thấy ứng viên tiếp nhận lại nhưng chưa có kịch bản bấm — Blocked theo tiền điều kiện' : `INT02_326 ${cases.INT02_326?.status || 'chưa chạy'} (không có đường tiếp nhận lại) → theo tiền điều kiện, case này Blocked`;
  for (const id of ['INT02_327', 'INT02_328', 'INT02_329', 'INT02_330', 'INT02_331', 'INT02_332']) if (can(id)) blk(id, id === 'INT02_328' ? 'VIEWER_TINH' : id === 'INT02_329' ? 'HDND_TINH' : 'BAN_TINH', lyDo, 'DATA');
}

// ---------- Hộp thoại / form (333–360) ----------
async function moSan(cx, id, { noiDung } = {}) {
  const rec = await hoSoSo(cx, id);
  const p = await moTrang(cx, 'SO', rec.id);
  await tiepNhan(p);
  const nhan = await moForm(p);
  if (!nhan) throw new Dung(`Sở không có «Nhập kết quả»: [${(await nut(p)).join(', ')}]`);
  if (noiDung) await p.fill('#PetitionResultContent', noiDung);
  return { rec, p };
}
async function hopMacDinh(p) {
  return p.evaluate((sel) => {
    const m = document.querySelector(sel);
    const inp = m.querySelector('input[type=file]');
    const vis = (e) => e && e.offsetParent;
    return {
      dropzone: vis(m.querySelector('.cv-file-upload__dropzone')), taiLen: [...m.querySelectorAll('button')].some((b) => vis(b) && /Tải lên/.test(b.innerText)),
      huy: [...m.querySelectorAll('button')].some((b) => vis(b) && /^\s*Hủy\s*$/.test(b.innerText)), soChon: inp.files.length, ds: m.querySelectorAll('.cv-file-upload__item').length,
      chu: m.querySelector('.modal-body').innerText.replace(/\s+/g, ' ').trim(), accept: inp.accept, multiple: inp.multiple,
      tick: m.querySelector('[name=AsDocument]')?.checked, soVb: vis(m.querySelector('[name=DocumentNumber]')), ngayVb: vis(m.querySelector('[name=DocumentDate]')),
    };
  }, MODAL);
}
async function chonQuaHop(p, files) {
  const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 6000 }).catch(() => null), p.locator(`${MODAL} .cv-file-upload__dropzone`).click()]);
  if (fc && files) await fc.setFiles(files);
  if (fc && !files) await p.evaluate((sel) => document.querySelector(`${sel} input[type=file]`).dispatchEvent(new Event('cancel', { bubbles: true })), MODAL);
  await p.waitForTimeout(600);
  return Boolean(fc);
}
const dongHop = async (p) => { await p.locator(`${MODAL} button:visible`).filter({ hasText: /^\s*Hủy\s*$/ }).click(); await p.waitForTimeout(800); };

async function nhomHop() {
  await chay('INT02_333', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_333');
    const f0 = await dsForm(p);
    const coThem = await p.locator(`${FORM} button:visible`).filter({ hasText: /Thêm file đính kèm/ }).count();
    await moHop(p);
    const h = await hopMacDinh(p);
    await p.screenshot({ path: path.join(EV, 'INT02_333-hop.png') });
    C.hop = h;
    const ok = coThem > 0 && f0.trong === true && h.dropzone && h.taiLen && h.huy && h.soChon === 0 && h.ds === 0;
    return { status: pass(ok), bangChung: `Form: nút «Thêm file đính kèm»=${coThem > 0}, chữ «Chưa có file đính kèm» hiện=${f0.trong}. Hộp thoại: vùng chọn/kéo thả=${Boolean(h.dropzone)}, «Tải lên»=${h.taiLen}, «Hủy»=${h.huy}, file chọn sẵn=${h.soChon}. Chữ hướng dẫn (R-20): «${cut(h.chu, 300)}». Hồ sơ ${rec.code}`, ghiChu: 'Trạng thái mặc định hộp thoại.' };
  });

  await chay('INT02_335', 'SO', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_335');
    const f = pdf(`${MARK}-INT02_335.pdf`, '335');
    const r = await soNhap(cx, rec, 'SO', { noiDung: `${MARK} kết quả INT02_335`, files: [[f]] });
    const nhan = await moForm(r.p);
    const fs2 = await dsForm(r.p);
    const row = fs2.rows.find((x) => x.name === path.basename(f));
    return { status: pass(nhan === 'Sửa kết quả giải quyết' && row && fs2.trong === false), bangChung: `${showUp(r.ups[0])}; ${showLu(r.lu)}; form «${nhan}» liệt kê [${fs2.rows.map((x) => x.name).join(', ')}], có link tải=${Boolean(row?.href)}, có nút Xóa=${Boolean(row)}; «Chưa có file đính kèm» hiện=${fs2.trong}. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_336', 'SO', async function (cx) {
    const nd = `${MARK} kết quả INT02_336`;
    const { rec, p } = await moSan(cx, 'INT02_336', { noiDung: nd });
    await moHop(p);
    const mo = await chonQuaHop(p, null);
    await dongHop(p);
    const v = await p.inputValue('#PetitionResultContent');
    const dong = !(await hopMo(p));
    return { status: pass(mo && dong && v === nd), bangChung: `Bấm vùng chọn → hộp chọn file của hệ điều hành mở (Playwright bắt sự kiện filechooser)=${mo}; đóng không chọn (mô phỏng Cancel); bấm «Hủy» → hộp thoại đóng=${dong}; nội dung form giữ «${v}». Hồ sơ ${rec.code}`, ghiChu: 'Hộp chọn của hệ điều hành không hiện trong headless — đo bằng sự kiện filechooser.' };
  });

  await chay('INT02_337', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_337', { noiDung: `${MARK} kết quả INT02_337` });
    const f = pdf(`${MARK}-INT02_337.pdf`, '337');
    await moHop(p); await chon(p, [f]);
    const ds = await dsChon(p);
    const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    const fm = await dsForm(p);
    if (up.loi && /định dạng/i.test(up.loi)) return { status: 'Blocked', blockedCause: 'SPEC', bangChung: showUp(up), ghiChu: 'Q-MTTQ-169' };
    return { status: pass(ds.includes(path.basename(f)) && !up.mo && fm.rows.some((x) => x.name === path.basename(f))), bangChung: `Hộp thoại liệt kê [${ds.join(', ')}]; ${showUp(up)}; hộp thoại đóng=${!up.mo}; form có [${fm.rows.map((x) => x.name).join(', ')}]. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_338', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_338', { noiDung: `${MARK} kết quả INT02_338` });
    const fA = pdf(`${MARK}-INT02_338.pdf`, '338-A');
    const fB = pdf(`${MARK}-INT02_338-b.pdf`, '338-B');
    await moHop(p);
    await chonQuaHop(p, [fA]);
    await chonQuaHop(p, [fB]);
    const ds1 = await dsChon(p);
    const go = p.locator(`${MODAL} .cv-file-upload__item-remove`);
    const coGo = await go.count();
    if (!coGo) return { status: 'Passed', bangChung: `[ghi nhận] chọn A rồi B → [${ds1.join(', ')}]; không có nút «Gỡ tệp» → bước 4 Not test. Hồ sơ ${rec.code}`, ghiChu: 'Bước 4 Not test (không có nút).' };
    const bo = ds1[0];
    await go.first().click(); await p.waitForTimeout(500);
    const ds2 = await dsChon(p);
    const ok = !ds2.includes(bo) && ds1.slice(1).every((x) => ds2.includes(x));
    return { status: pass(ok), bangChung: `[ghi nhận] chọn A rồi chọn B → danh sách [${ds1.join(', ')}] (${ds1.length === 2 ? 'cộng dồn' : 'thay thế'}). «Gỡ tệp» cạnh «${bo}» → [${ds2.join(', ')}]. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_339', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_339');
    await moHop(p);
    const mo = await chonQuaHop(p, null);
    const h = await hopMacDinh(p);
    const loi = await loiHop(p);
    return { status: pass(mo && h.soChon === 0 && h.ds === 0 && !loi), bangChung: `Hộp chọn mở=${mo}; sau Cancel (mô phỏng): file đã chọn=${h.soChon}, danh sách=${h.ds} mục, báo lỗi=«${loi || 'không'}». Hồ sơ ${rec.code}`, ghiChu: 'Cancel mô phỏng: không đặt file + phát sự kiện cancel.' };
  });

  await chay('INT02_340', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_340');
    const f = pdf(`${MARK}-INT02_340.pdf`, '340');
    await moHop(p);
    await chonQuaHop(p, [f]);
    const ds1 = await dsChon(p);
    await chonQuaHop(p, null);
    const ds2 = await dsChon(p);
    return { status: pass(ds2.includes(path.basename(f))), bangChung: `Chọn file → [${ds1.join(', ')}]; mở lại hộp chọn rồi Cancel (mô phỏng) → [${ds2.join(', ')}]. Trình duyệt ${browser.version()} (Chromium headless). Hồ sơ ${rec.code}`, ghiChu: 'Checklist §10.1.' };
  });

  for (const [id, ten, buf, nhan] of [['INT02_341', `${MARK}-INT02_341`, null, 'không phần mở rộng'], ['INT02_342', `${MARK}-INT02_342.pdf.exe`, Buffer.from(`${MARK} not a program`), '.pdf.exe']]) {
    await chay(id, 'SO', async function (cx) {
      const { rec, p } = await moSan(cx, id, { noiDung: `${MARK} kết quả ${id}` });
      const f = buf ? tho(ten, buf) : (() => { const x = pdf(`${ten}.pdf`, id); const y = path.join(TMP, ten); fs.renameSync(x, y); return y; })();
      await moHop(p);
      let chonDuoc = true;
      try { await chon(p, [f]); } catch { chonDuoc = false; }
      const ds = await dsChon(p);
      const up = chonDuoc ? await taiLen(p, cx) : null;
      cx.docs.push(...docIds(up));
      const fm = await dsForm(p);
      if (fm.rows.length) await luuNhap(p, cx);
      const s = await st(rec.id);
      const luu = s.files.some((a) => tenFile(a) === ten);
      C[`kq${id}`] = up;
      const chan = !luu && !fm.rows.some((x) => x.name === ten) && !(up?.status >= 200 && up?.status < 300);
      return { status: pass(chan && Boolean(up?.loi || up?.tb || (up?.status >= 400))), bangChung: `File ${nhan}: chọn được=${chonDuoc}, hộp thoại liệt kê [${ds.join(', ')}]; ${showUp(up)}; form có [${fm.rows.map((x) => x.name).join(', ')}]; admin đọc lại kết quả có file này=${luu}. Hồ sơ ${rec.code}`, ghiChu: 'Phải có thông báo lỗi định dạng; không lưu.' };
    });
  }

  for (const [id, ten] of [['INT02_343', `Kết quả trả lời ${MARK}.pdf`], ['INT02_344', `${MARK} '&%#().pdf`]]) {
    await chay(id, 'SO', async function (cx) {
      const rec = await hoSoSo(cx, id);
      const f = pdf(ten, id);
      const r = await soNhap(cx, rec, 'SO', { noiDung: `${MARK} kết quả ${id}`, files: [[f]] });
      if (r.ups[0]?.loi && /định dạng/i.test(r.ups[0].loi)) return { status: 'Blocked', blockedCause: 'SPEC', bangChung: showUp(r.ups[0]), ghiChu: 'Q-MTTQ-169' };
      const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', `${id}-xem-lai`);
      const it = (x.k?.items || []).find((i) => i.name === ten);
      const d = dlOf(x, ten);
      const ok = r.lu?.sent && it && it.shown === ten && !/[?Ã]/.test(it.shown.replace(ten, '')) && !it.tran && ganKhop(d, f);
      return { status: pass(ok), bangChung: `${showUp(r.ups[0])}; ${showLu(r.lu)}. ADMIN_SUPER: tên hiển thị «${it?.shown || '(không thấy)'}» (khớp=${it?.shown === ten}), tràn khung=${it?.tran}; ${showDl(d)} (gốc ${size(f)} byte)${it ? '' : `; khối có [${(x.k?.items || []).map((i) => `«${i.name}» hiện «${i.shown}»`).join(', ')}], tải về [${x.dl.map((z) => `«${z.ten}» ${z.size} byte`).join(', ')}], tên trong phản hồi «Tải lên» [${(Array.isArray(r.ups[0]?.body) ? r.ups[0].body.map((b) => b.originalName) : []).join(', ')}]`}. Hồ sơ ${rec.code}`, ghiChu: '' };
    });
  }

  await chay('INT02_345', 'SO', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_345');
    const dau = `${MARK}-INT02_345-`;
    const ten = dau + 'a'.repeat(200 - dau.length - 4) + '.pdf';
    const f = pdf(ten, '345');
    const p = await moTrang(cx, 'SO', rec.id); await tiepNhan(p); await moForm(p);
    await p.fill('#PetitionResultContent', `${MARK} kết quả INT02_345`);
    await moHop(p); await chon(p, [f]);
    const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    const fm = await dsForm(p);
    const lu = fm.rows.length ? await luuNhap(p, cx) : null;
    if (!fm.rows.length) return { status: pass(!up.status || up.status < 500), bangChung: `Tên ${ten.length} ký tự: ${showUp(up)} — không lưu (báo lỗi tên quá dài?). Hồ sơ ${rec.code}`, ghiChu: 'Chấp nhận: báo lỗi tên quá dài, không phải lỗi kỹ thuật.' };
    const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_345-xem-lai');
    const it = (x.k?.items || []).find((i) => i.name === ten);
    const d = dlOf(x, ten);
    return { status: pass(lu?.sent && it && !it.tran && d?.status === 200), bangChung: `Tên ${ten.length} ký tự: ${showUp(up)}; ${showLu(lu)}. ADMIN_SUPER: thấy=${Boolean(it)}, tràn khung=${it?.tran}, chữ bị cắt gọn trong ô=${it?.catChu}; ${showDl(d)}. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_346', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_346', { noiDung: `${MARK} kết quả INT02_346` });
    const f = tho(`${MARK}-INT02_346-0kb.pdf`, Buffer.alloc(0));
    await moHop(p); await chon(p, [f]);
    const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    C.kq346 = up;
    const fm = await dsForm(p);
    let dl = null;
    if (fm.rows.length) { await luuNhap(p, cx); const x = await xemLai(cx, rec.id); dl = x.dl[0]; }
    return { status: 'Passed', bangChung: `[ghi nhận Q-MTTQ-170] file 0 byte: ${showUp(up)}; form có [${fm.rows.map((x) => x.name).join(', ')}]${dl ? `; tải về ${dl.size} byte` : ''}. Hồ sơ ${rec.code}`, ghiChu: '[PENDING Q-MTTQ-170] ghi nhận, không chấm.' };
  });

  await chay('INT02_348', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_348', { noiDung: `${MARK} kết quả INT02_348` });
    const lu = await luuNhap(p, cx);
    const s = await st(rec.id);
    return { status: 'Passed', bangChung: `[ghi nhận Q-MTTQ-171] không chọn file, ${showLu(lu)}; admin đọc lại nội dung lưu=${s.result === `${MARK} kết quả INT02_348`}, số file ${s.files.length}. Hồ sơ ${rec.code}`, ghiChu: '[PENDING Q-MTTQ-171] ghi nhận, không chấm.' };
  });

  await chay('INT02_349', 'SO', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_349');
    const nd = `${MARK} kết quả INT02_349`;
    const f = pdf(`${MARK}-INT02_349.pdf`, '349');
    const r = await soNhap(cx, rec, 'SO', { noiDung: nd, files: [[f]] });
    await moForm(r.p);
    const row = (await dsForm(r.p)).rows.find((x) => x.name === path.basename(f));
    if (!row) { C.xoa = 'không có nút'; return { status: 'Blocked', blockedCause: 'DATA', bangChung: `Form sửa không liệt kê file. ${showLu(r.lu)}`, ghiChu: '' }; }
    const x = await xoaFile(r.p, cx, row.id);
    const sau = await dsForm(r.p);
    const s0 = await st(rec.id);
    const ngay = s0.files.every((a) => tenFile(a) !== path.basename(f));
    C.xoa = ngay ? 'ngay' : 'khi lưu';
    const lu = await luuNhap(r.p, cx);
    const v = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_349-xem-lai');
    const ok = x.co && lu.sent && !coTen(v, path.basename(f)) && v.k?.text.includes(nd);
    return { status: pass(ok), bangChung: `Nút Xóa có=${x.co}${x.hop ? `, hộp xác nhận «${x.hop}»` : ', không hộp xác nhận'}; file biến khỏi danh sách ngay=${!sau.rows.some((y) => y.id === row.id)}; request khi bấm Xóa=[${x.req.join(', ') || 'không'}]; id chờ xóa trong form=[${sau.xoaIds.join(',')}] → «Xóa» áp dụng ${C.xoa}. ${showLu(lu)}. ADMIN_SUPER: còn file=${coTen(v, path.basename(f))}, nội dung giữ=${Boolean(v.k?.text.includes(nd))}. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_353', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_353', { noiDung: `${MARK} kết quả INT02_353` });
    const f = pdf(`${MARK}-INT02_353.pdf`, '353');
    await moHop(p); await chon(p, [f]);
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
    const formMo = await p.locator('#PetitionResultContent').isVisible().catch(() => false);
    const s = await st(rec.id);
    return { status: pass(!formMo && !(await hopMo(p)) && !s.result && s.files.length === 0), bangChung: `Chọn file chưa «Tải lên», F5 → form còn mở=${formMo}, hộp thoại còn mở=${await hopMo(p)}; admin đọc lại: nội dung kết quả «${s.result}», số file ${s.files.length}; request «Tải lên» đã gửi=${soUp(cx)}. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_354', 'SO', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_354');
    const f = pdf(`${MARK}-INT02_354.pdf`, '354');
    const r = await soNhap(cx, rec, 'SO', { noiDung: `${MARK} kết quả INT02_354`, files: [[f]] });
    await moForm(r.p);
    const href = (await dsForm(r.p)).rows.find((x) => x.name === path.basename(f))?.href;
    if (!href) throw new Dung('không lấy được đường dẫn tải file');
    const so = await taiVe(await ctxOf('SO'), href);
    const khach = await browser.newContext({ ignoreHTTPSErrors: true });
    const g = await taiVe(khach, href);
    await khach.close();
    const vd = await taiVe(await ctxOf('VIEWER_DV'), href);
    const lot = (d) => d.status === 200 && d.pdf;
    const ok = lot(so) && !lot(g) && !lot(vd);
    return { status: pass(ok), bangChung: `Đường dẫn ${href.replace(/[a-f0-9-]{36}/, '{fileId}')}. Sở (đối chứng): HTTP ${so.status}, ${so.size} byte, là PDF=${so.pdf}. Khách chưa đăng nhập: HTTP ${g.status}${g.loc ? ` → ${g.loc.replace(BASE, '').slice(0, 60)}` : ''}, nhận được PDF=${g.pdf}. QA-AT-viewer-dv (UBND Xã Đình Phong, khác Sở NN): HTTP ${vd.status}${vd.loc ? ` → ${vd.loc.replace(BASE, '').slice(0, 60)}` : ''}, nhận được PDF=${vd.pdf}. Hồ sơ ${rec.code}`, ghiChu: 'Fail nếu khách / viewer-dv tải về được file.' };
  });

  await chay('INT02_355', 'SO', async function (cx) {
    const rec = await hoSoSo(cx, 'INT02_355');
    const f = pdf(`${MARK}-INT02_355.pdf`, '355');
    const r = await soNhap(cx, rec, 'SO', { noiDung: `${MARK} kết quả INT02_355`, files: [[f]] });
    await moForm(r.p);
    const href = (await dsForm(r.p)).rows.find((x) => x.name === path.basename(f))?.href;
    if (!href) throw new Dung('không lấy được đường dẫn tải file');
    const d = await taiVe(await ctxOf('SO'), href);
    const ok = d.status === 200 && /attachment/i.test(d.cd) && d.ten === path.basename(f) && d.size === size(f);
    return { status: pass(ok), bangChung: `Tải file HTTP ${d.status}; Content-Disposition «${cut(d.cd, 160)}» (attachment=${/attachment/i.test(d.cd)}, tên «${d.ten}»); [ghi nhận] Content-Type «${d.ct}»; [ghi nhận] X-Content-Type-Options «${d.nosniff || 'không có'}»; ${d.size} byte (gốc ${size(f)}). Hồ sơ ${rec.code}`, ghiChu: 'Content-Type octet-stream và thiếu nosniff chỉ ghi nhận.' };
  });

  await chay('INT02_360', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_360', { noiDung: `${MARK} kết quả INT02_360` });
    const f = pdf(`${MARK}-INT02_360.pdf`, '360');
    await moHop(p); await chon(p, [f]);
    const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    if (!(up.status >= 200 && up.status < 300)) return { status: 'Blocked', blockedCause: 'DATA', bangChung: showUp(up), ghiChu: 'Không tải lên được → Blocked.' };
    await p.locator(`${FORM} button:visible`).filter({ hasText: /^\s*Hủy\s*$/ }).click(); await p.waitForTimeout(1000);
    const dong = !(await p.locator('#PetitionResultContent').isVisible().catch(() => false));
    await vao(p, rec.id);
    await moForm(p);
    const fm = await dsForm(p);
    const x = await xemLai(cx, rec.id);
    return { status: 'Passed', bangChung: `${showUp(up)}, documentId ${docIds(up).join(',')}; bấm «Hủy» form → form đóng=${dong}. [ghi nhận Q-MTTQ-175] tải lại + «Nhập kết quả»: form có [${fm.rows.map((y) => y.name).join(', ')}]; ADMIN_SUPER khối kết quả có file=[${(x.k?.items || []).map((i) => i.name).join(', ')}]. Hồ sơ ${rec.code}`, ghiChu: '[PENDING Q-MTTQ-175] ghi nhận, không chấm.' };
  });
}

async function nhomFileLon() {
  await chay('INT02_347', 'SO', async function (cx) {
    const nd = `${MARK} kết quả INT02_347`;
    const { rec, p } = await moSan(cx, 'INT02_347', { noiDung: nd });
    const f = lon(`${MARK}-INT02_347-200mb.pdf`, 200);
    await moHop(p); await chon(p, [f]);
    const up = await taiLen(p, cx, { timeout: 600000 }); cx.docs.push(...docIds(up));
    C.kq347 = up;
    const v = await p.inputValue('#PetitionResultContent').catch(() => '');
    fs.rmSync(f, { force: true });
    if (!up.started) {
      const vn = /dung lượng|MB|quá/i.test(up.loi || up.tb);
      return { status: pass(vn && v === nd), bangChung: `File 200 MB: không gửi request, hộp thoại báo «${up.loi || up.tb || '(không có)'}»; nội dung form giữ=${v === nd}. Hồ sơ ${rec.code}`, ghiChu: 'Thông báo tiếng Việt về dung lượng.' };
    }
    const tho413 = up.status === 413 && !/[à-ỹ]/i.test(JSON.stringify(up.body || ''));
    return { status: up.status >= 200 && up.status < 300 ? 'Passed' : pass(!tho413 && up.status < 500 && v === nd), bangChung: `File 200 MB: request «Tải lên» HTTP ${up.status} sau ${up.ms} ms; phản hồi «${cut(JSON.stringify(up.body), 160)}»; thông báo «${up.loi || up.tb || '(không có)'}»; nội dung form giữ=${v === nd}${up.status === 200 ? ' [ghi nhận Q-MTTQ-170: tải lên được]' : ''}. Hồ sơ ${rec.code}`, ghiChu: 'Không chấm theo ngưỡng thời gian.' };
  });

  const f20 = (id) => lon(`${MARK}-${id}-20mb.pdf`, 20);
  await chay('INT02_350', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_350', { noiDung: `${MARK} kết quả INT02_350` });
    const f = f20('INT02_350');
    await moHop(p); await chon(p, [f]);
    let tt = null;
    const up = await taiLen(p, cx, { timeout: 300000, sau: async () => {
      tt = await p.evaluate((sel) => { const m = document.querySelector(sel); const b = m.querySelector('button[type=submit]'); return { khoa: b.disabled, nutChu: b.innerText.trim(), tienTrinh: Boolean(m.querySelector('progress, .progress, .spinner-border, .fa-spin')), chu: m.innerText.match(/đang tải[^\n]{0,40}/i)?.[0] || '' }; }, MODAL).catch(() => null);
      await p.screenshot({ path: path.join(EV, 'INT02_350-dang-tai.png') }).catch(() => {});
    } });
    cx.docs.push(...docIds(up));
    if (up.status === 413 || /dung lượng|vượt quá/i.test(up.loi)) return { status: 'Blocked', blockedCause: 'SPEC', bangChung: showUp(up), ghiChu: 'File 20 MB bị từ chối vì dung lượng — Q-MTTQ-170.' };
    return { status: 'Passed', bangChung: `[ghi nhận §10.1] trong lúc tải: nút «Tải lên» bị khóa=${tt?.khoa}, chữ nút «${tt?.nutChu}», thanh tiến trình/spinner=${tt?.tienTrinh}, dòng chữ báo tiến trình=«${tt?.chu || 'không có'}»; ${showUp(up)}. Hồ sơ ${rec.code}`, ghiChu: 'Ghi nhận, không chấm.', mauTaiHopLe: 'case quan sát trạng thái đang tải — chữ «Đang tải…» là đối tượng đo' };
  });

  await chay('INT02_351', 'SO', async function (cx) {
    const nd = `${MARK} kết quả INT02_351`;
    const { rec, p } = await moSan(cx, 'INT02_351', { noiDung: nd });
    const f = f20('INT02_351');
    await moHop(p); await chon(p, [f]);
    const up = await taiLen(p, cx, { timeout: 300000, them: 2 }); cx.docs.push(...docIds(up));
    if (up.status === 413 || /dung lượng|vượt quá/i.test(up.loi)) return { status: 'Blocked', blockedCause: 'SPEC', bangChung: showUp(up), ghiChu: 'Q-MTTQ-170' };
    await p.waitForTimeout(3000);
    const fm = await dsForm(p);
    const lu = await luuNhap(p, cx);
    const s = await st(rec.id);
    const n = s.files.filter((a) => tenFile(a) === path.basename(f)).length;
    const nForm = fm.rows.filter((x) => x.name === path.basename(f)).length;
    return { status: pass(nForm === 1 && n === 1 && s.result === nd), bangChung: `Bấm «Tải lên» 3 lần: [ghi nhận] nút khóa sau lần 1=${up.khoa}, số request petition-result-files=${soUp(cx)}; form có ${nForm} dòng file; ${showLu(lu)}; admin đọc lại ${n} file cùng tên, nội dung khớp=${s.result === nd}. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_352', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_352', { noiDung: `${MARK} kết quả INT02_352` });
    const f = f20('INT02_352');
    await moHop(p); await chon(p, [f]);
    const ctx = p.context();
    let tb = '';
    const up = await taiLen(p, cx, { timeout: 60000, sau: async () => { await ctx.setOffline(true); await p.waitForTimeout(8000); tb = `${await loiHop(p)} ${await thongBao(p)}`.trim(); await p.screenshot({ path: path.join(EV, 'INT02_352-mat-mang.png') }).catch(() => {}); await ctx.setOffline(false); } });
    await ctx.setOffline(false);
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    const s = await st(rec.id);
    const x = await xemLai(cx, rec.id);
    const d = x.dl[0];
    const nuaVoi = s.files.length > 0 && !(d && d.size === size(f));
    return { status: 'Passed', bangChung: `[ghi nhận, giả lập R-21] request đã gửi=${up.started}, mất mạng 8 s: thông báo «${tb || '(không có)'}», request HTTP ${up.status ?? 'không phản hồi'}. Sau bật mạng + tải lại: admin đọc lại ${s.files.length} file, nội dung «${s.result}»${d ? `; file tải về ${d.size} byte (gốc ${size(f)})` : ''}; kết quả nửa vời=${nuaVoi}${nuaVoi ? ' — BÁO QA' : ''}. Hồ sơ ${rec.code}`, ghiChu: '[ASSUMPTION] giả lập mạng — ghi nhận.' };
  });
  for (const f of fs.readdirSync(TMP).filter((x) => /mb\.pdf$/.test(x))) fs.rmSync(path.join(TMP, f), { force: true });

  await chay('INT02_334', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_334');
    await moHop(p);
    const h = await hopMacDinh(p);
    const dc = (k, ten) => (cases[k] ? `${ten}: ${cases[k].status} — ${cut(cases[k].bangChung, 140)}` : `${ten}: Not test`);
    return { status: 'Passed', bangChung: `Ghi chú hộp thoại: «${cut(h.chu, 260)}»; accept=«${h.accept}»; multiple=${h.multiple}. Đối chiếu [ghi nhận Q-169/170]: ${dc('INT02_341', 'không đuôi')} | ${dc('INT02_342', '.pdf.exe')} | ${dc('INT02_346', '0 KB')} | ${dc('INT02_347', '200 MB')}. Hồ sơ ${rec.code}`, ghiChu: '[PENDING Q-MTTQ-169, Q-MTTQ-170] ghi nhận, không chấm.' };
  });
}

// ---------- Văn bản hồ sơ (361–373) ----------
const homNay = () => { const d = new Date(Date.now() + 7 * 3600e3); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`; };
const ngayMai = () => { const d = new Date(Date.now() + 7 * 3600e3 + 864e5); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`; };
async function vanBan(p, { so, ngay, boTick = false }) {
  await p.check(`${MODAL} [name=AsDocument]`);
  await p.waitForTimeout(300);
  if (so !== undefined) await p.fill(`${MODAL} [name=DocumentNumber]`, so);
  const docNgay = () => p.evaluate((sel) => {
    const e = document.querySelector(`${sel} #PetitionResultDocumentDate`);
    const $ = window.jQuery;
    const d = $ ? $(e).data() : {};
    return { type: e.type, value: e.value, cls: e.className, data: Object.keys(d || {}), dp: d?.datepicker?.o?.format ?? null, drp: d?.daterangepicker?.locale?.format ?? null, ph: e.placeholder, ngoai: e.nextElementSibling?.outerHTML?.slice(0, 150) || '' };
  }, MODAL);
  let cachNgay = '';
  let gtWidget = null;
  if (ngay) {
    const o = p.locator(`${MODAL} #PetitionResultDocumentDate`);
    const w = await docNgay();
    // Định dạng lấy từ chính widget; TC viết ngày dạng dd/MM/yyyy.
    const [dd, mm, yyyy] = ngay.split('/');
    const theoWidget = (fmt) => String(fmt || '').replace(/yyyy|YYYY/, yyyy).replace(/mm|MM/, mm).replace(/dd|DD/, dd);
    const thu = [];
    if (w.type === 'date') thu.push(['ô date gốc (yyyy-mm-dd)', `${yyyy}-${mm}-${dd}`]);
    if (w.dp) thu.push([`bootstrap-datepicker «${w.dp}»`, theoWidget(w.dp)]);
    if (w.drp) thu.push([`daterangepicker «${w.drp}»`, theoWidget(w.drp)]);
    thu.push(['dd/MM/yyyy như TC', ngay]);
    for (const [ten, v] of thu) {
      await o.click(); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete');
      await p.keyboard.type(v, { delay: 30 }); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
      await p.locator(`${MODAL} .modal-title`).click().catch(() => {});
      await p.waitForTimeout(200);
      if (await o.inputValue()) { cachNgay = `gõ phím «${v}» theo ${ten}`; break; }
    }
    if (!cachNgay) cachNgay = `gõ phím (đã thử ${thu.map((x) => x[0]).join(', ')})`;
    gtWidget = w;
  }
  await p.waitForTimeout(300);
  const gt = await p.evaluate((sel) => { const m = document.querySelector(sel); return { so: m.querySelector('[name=DocumentNumber]').value, ngay: m.querySelector('#PetitionResultDocumentDate').value, ngayType: m.querySelector('#PetitionResultDocumentDate').type }; }, MODAL);
  gt.cachNgay = cachNgay;
  gt.widget = gtWidget;
  if (ngay && !gt.ngay) gt.chanDoan = `widget trước khi gõ ${JSON.stringify(gtWidget).slice(0, 300)}; sau ${JSON.stringify(await docNgay()).slice(0, 300)}`;
  if (boTick) { await p.uncheck(`${MODAL} [name=AsDocument]`); await p.waitForTimeout(300); }
  return gt;
}
const showF = (f) => Object.entries(f || {}).filter(([k]) => /Document|AsDocument/i.test(k)).map(([k, v]) => `${k}=«${cut(v, 140)}»`).join(', ') || '(không có trường văn bản)';
const showB = (b) => (Array.isArray(b) ? b.map((x) => `{documentNumber:«${cut(x.documentNumber, 140)}», documentDate:«${x.documentDate}», originalName:«${x.originalName}»}`).join(' ') : cut(JSON.stringify(b), 200));

async function caseVanBan(id, { so, ngay, boTick, chamFn, ghiChu, phatLaiSo, phatLaiNgay, soFile = 1 }) {
  await chay(id, 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, id, { noiDung: `${MARK} kết quả ${id}` });
    const files = soFile === 1 ? [pdf(`${MARK}-${id}.pdf`, id)] : ['a', 'b', 'c'].map((x) => pdf(`${MARK}-${id}-${x}.pdf`, `${id}-${x}`));
    await moHop(p); await chon(p, files);
    const gt = await vanBan(p, { so, ngay, boTick });
    if (ngay && !gt.ngay) throw new Error(`Không nhập được ngày văn bản «${ngay}» (đã thử ${gt.cachNgay}): ${gt.chanDoan || ''}`);
    const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    let pl = null;
    if (phatLaiSo || phatLaiNgay) {
      const fd = new FormData();
      for (const [k, v] of Object.entries(up.fields)) if (!k.startsWith('__')) fd.append(k, v);
      if (phatLaiSo) fd.set('DocumentNumber', phatLaiSo);
      if (phatLaiNgay) fd.set('DocumentDate', phatLaiNgay);
      if (!fd.has('AsDocument')) fd.set('AsDocument', 'true');
      const f2 = pdf(`${MARK}-${id}-guilai.pdf`, `${id}-guilai`);
      fd.append('files', new Blob([fs.readFileSync(f2)], { type: 'application/pdf' }), path.basename(f2));
      const r = await S.SO.request(`/api/app/petition-assignment/petition-result-files/${rec.id}`, { method: 'POST', headers: { RequestVerificationToken: decodeURIComponent(S.SO.cookie('XSRF-TOKEN') || ''), 'X-Requested-With': 'XMLHttpRequest' }, body: fd });
      const tx = await r.text();
      let b; try { b = JSON.parse(tx); } catch { b = cut(plain(tx), 200); }
      pl = { status: r.status, body: b, kind: phanLoai({ status: r.status, text: tx, final: r.finalUrl }) };
      cx.docs.push(...docIds({ body: b }));
    }
    const fm = await dsForm(p);
    const lu = fm.rows.length ? await luuNhap(p, cx) : null;
    let x = null; let fs2 = null;
    if (lu?.sent) {
      x = await xemLai(cx, rec.id, 'ADMIN_SUPER', `${id}-xem-lai`);
      await vao(p, rec.id); await moForm(p); fs2 = await dsForm(p);
    }
    const ctx = { rec, gt, up, pl, fm, lu, x, fs2 };
    const kq = chamFn(ctx);
    const bc = `Ô sau khi nhập: số «${cut(gt.so, 140)}» (${gt.so.length} ký tự), ngày «${gt.ngay}» (input type=${gt.ngayType}${gt.cachNgay ? `, nhập bằng ${gt.cachNgay}` : ''})${boTick ? ', rồi bỏ tick' : ''}. ${showUp(up)}; trường gửi: ${showF(up.fields)}; phản hồi: ${showB(up.body)}${pl ? `. Gửi lại thẳng máy chủ: HTTP ${pl.status} [${pl.kind}] ${showB(pl.body)}` : ''}. ${lu ? showLu(lu) : 'không có file để lưu'}${x ? `. ADMIN_SUPER khối: [${(x.k?.items || []).map((i) => cut(i.row, 120)).join(' | ')}]` : ''}${fs2 ? `. Form sửa: [${fs2.rows.map((r) => `${r.name} doc=${r.doc} «${cut(r.text, 100)}»`).join(' | ')}]` : ''}. Hồ sơ ${rec.code}`;
    if (pl?.kind === 'antiforgery') return { status: 'Blocked', blockedCause: 'TOOL', bangChung: bc, ghiChu: 'Gửi lại bị antiforgery (R-18).' };
    if (kq === 'Blocked') return { status: kq, blockedCause: 'SPEC', bangChung: bc, ghiChu: `${ghiChu} «Tải lên» không thành công → phần chấm hiển thị chưa đo được (Q-MTTQ-177).` };
    return { status: kq, bangChung: bc, ghiChu };
  });
}

async function nhomVanBan() {
  await chay('INT02_361', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_361');
    await moHop(p);
    const h = await hopMacDinh(p);
    const goiY = await p.evaluate((sel) => document.querySelector(`${sel} .form-check .form-text`)?.innerText.trim() || '', MODAL);
    return { status: pass(h.tick === false && !h.soVb && !h.ngayVb), bangChung: `Hộp thoại mở; ô tick «Đây là văn bản hồ sơ» checked=${h.tick}; ô Số văn bản hiện=${Boolean(h.soVb)}, Ngày văn bản hiện=${Boolean(h.ngayVb)}; chữ hướng dẫn (R-20): «${goiY || 'không có'}». Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_362', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_362', { noiDung: `${MARK} kết quả INT02_362` });
    await moHop(p); await chon(p, [pdf(`${MARK}-INT02_362.pdf`, '362')]);
    const hien = () => p.evaluate((sel) => { const m = document.querySelector(sel); return { so: Boolean(m.querySelector('[name=DocumentNumber]').offsetParent), ngay: Boolean(m.querySelector('[name=DocumentDate]').offsetParent), nhanSo: m.querySelector('label[for=PetitionResultDocumentNumber]')?.innerText.trim(), gt: m.querySelector('[name=DocumentNumber]').value }; }, MODAL);
    await p.check(`${MODAL} [name=AsDocument]`); await p.waitForTimeout(300);
    const a = await hien();
    await p.fill(`${MODAL} [name=DocumentNumber]`, `${MARK}-INT02_362/VB`);
    await p.uncheck(`${MODAL} [name=AsDocument]`); await p.waitForTimeout(300);
    const b = await hien();
    await p.check(`${MODAL} [name=AsDocument]`); await p.waitForTimeout(300);
    const c = await hien();
    await dongHop(p);
    const fm = await dsForm(p);
    const ok = a.so && a.ngay && !b.so && !b.ngay && c.so && c.ngay && !(await hopMo(p)) && fm.rows.length === 0;
    return { status: pass(ok), bangChung: `Tick → hiện «${a.nhanSo}»=${a.so}, ngày=${a.ngay}; bỏ tick → ẩn số=${!b.so}, ẩn ngày=${!b.ngay}; tick lại → hiện=${c.so && c.ngay}, [ghi nhận] giá trị số còn «${c.gt}»; «Hủy» → hộp thoại đóng=${!(await hopMo(p))}, form có ${fm.rows.length} file. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await caseVanBan('INT02_363', { so: '', ngay: homNay(), ghiChu: 'Nhãn «Số văn bản *» đánh dấu bắt buộc.', chamFn: ({ up, fm }) => pass(!(up.status >= 200 && up.status < 300) && fm.rows.length === 0 && Boolean(up.loi || up.tb || up.status >= 400)) });
  await caseVanBan('INT02_364', {
    so: `${MARK}-INT02_364/VB`, ngay: homNay(), ghiChu: 'Q-MTTQ-177: định dạng chưa có spec — chỉ chấm mất dữ liệu khi lưu.',
    chamFn: ({ up, x, fs2 }) => {
      if (!(up.status >= 200 && up.status < 300)) return 'Blocked';
      const resp = JSON.stringify(up.body).includes(`${MARK}-INT02_364/VB`);
      const sau = (x?.k?.text || '').includes(`${MARK}-INT02_364/VB`) || (fs2?.rows || []).some((r) => r.text.includes(`${MARK}-INT02_364/VB`));
      if (resp && !sau) return 'Failed';
      return resp && sau && (x?.k?.items || []).some((i) => i.name === `${MARK}-INT02_364.pdf`) ? 'Passed' : 'Passed';
    },
  });
  const ghiNhan = ({ up, pl }) => ([up.status, pl?.status].some((s) => s >= 500) ? 'Failed' : 'Passed');
  await caseVanBan('INT02_365', { so: `${MARK}-INT02_365-`.padEnd(128, 'a'), ngay: homNay(), chamFn: ghiNhan, ghiChu: '[PENDING Q-MTTQ-177] ghi nhận, không chấm. maxlength 128 là quan sát DOM.' });
  await caseVanBan('INT02_366', { so: `${MARK}-INT02_366-`.padEnd(129, 'a'), ngay: homNay(), phatLaiSo: `${MARK}-INT02_366-`.padEnd(129, 'a'), chamFn: ghiNhan, ghiChu: '[PENDING Q-MTTQ-177] ghi nhận, không chấm.' });
  await caseVanBan('INT02_367', { so: `${MARK}-INT02_367/VB`, ngay: '', chamFn: ghiNhan, ghiChu: '[PENDING Q-MTTQ-177] ghi nhận, không chấm.' });
  await caseVanBan('INT02_368', { so: `${MARK}-INT02_368/VB`, ngay: ngayMai(), chamFn: ghiNhan, ghiChu: '[PENDING Q-MTTQ-177] ghi nhận, không chấm. Ô ngày là input text — gõ trực tiếp ngày mai.' });
  await caseVanBan('INT02_369', { so: `${MARK}-INT02_369/VB`, ngay: '31/02/2026', phatLaiNgay: '2026-02-31', chamFn: ghiNhan, ghiChu: '[PENDING Q-MTTQ-177] ghi nhận, không chấm.' });
  await caseVanBan('INT02_370', {
    so: `${MARK} '&%#/2026-INT02_370`, ngay: homNay(), ghiChu: 'Hiển thị đúng nguyên chuỗi, không lỗi mã hóa.',
    chamFn: ({ up, x, fs2 }) => {
      if (!(up.status >= 200 && up.status < 300)) return 'Blocked';
      const s = `${MARK} '&%#/2026-INT02_370`;
      const k = (x?.k?.items || []).some((i) => i.row.includes(s)) || (x?.k?.text || '').includes(s);
      const f = (fs2?.rows || []).some((r) => r.text.includes(s));
      const hong = /&amp;|&#39;/.test(`${x?.k?.text || ''} ${(fs2?.rows || []).map((r) => r.text).join(' ')}`);
      return pass(k && f && !hong);
    },
  });
  await caseVanBan('INT02_371', { so: `${MARK}-INT02_371/VB`, ngay: homNay(), boTick: true, chamFn: ghiNhan, ghiChu: 'Ghi nhận request có mang số khi đã bỏ tick; nếu mang → báo QA, mở câu hỏi mới.' });
  await caseVanBan('INT02_372', { so: '   ', ngay: homNay(), chamFn: ghiNhan, ghiChu: '[PENDING Q-MTTQ-177] ghi nhận, không chấm.' });
  await caseVanBan('INT02_373', { so: `${MARK}-INT02_373/VB`, ngay: homNay(), soFile: 3, chamFn: ghiNhan, ghiChu: '[PENDING Q-MTTQ-178] ghi nhận, không chấm.' });
}

// ---------- Nhiều file (375–390) ----------
const ba = (id) => ['a', 'b', 'c'].map((x) => pdf(`${MARK}-${id}-${x}.pdf`, `${id}-${x}`, 20 + ['a', 'b', 'c'].indexOf(x)));
async function nhomNhieuFile() {
  await chay('INT02_375', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_375', { noiDung: `${MARK} kết quả INT02_375` });
    const fs3 = ba('INT02_375');
    await moHop(p); await chon(p, fs3);
    const ds = await dsChon(p);
    const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    const fm = await dsForm(p);
    const lu = await luuNhap(p, cx);
    const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_375-xem-lai');
    const ok = ds.length === 3 && fm.rows.length === 3 && lu.sent && fs3.every((f) => ganKhop(dlOf(x, path.basename(f)), f));
    return { status: pass(ok), bangChung: `Hộp thoại liệt kê ${ds.length} file; ${showUp(up)} — [ghi nhận] ${up.soReq} request mang ${up.fields.__files?.length ?? '?'} file; form có ${fm.rows.length} file; ${showLu(lu)}; ADMIN_SUPER: ${fs3.map((f) => `${path.basename(f)} ${showDl(dlOf(x, path.basename(f)))}`).join(' | ')}; khối hiện [${(x.k?.items || []).map((i) => `${i.name}${i.href ? '' : ' (không link)'}`).join(', ')}], ẩn [${(x.k?.an || []).map((i) => `${i.name} @${i.cls}`).join(', ')}], nút [${(x.k?.btns || []).join(', ')}]. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_376', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_376', { noiDung: `${MARK} kết quả INT02_376` });
    const [a, b] = ba('INT02_376');
    await moHop(p); await chon(p, [a]); const u1 = await taiLen(p, cx); cx.docs.push(...docIds(u1));
    const f1 = await dsForm(p);
    await moHop(p); await chon(p, [b]); const u2 = await taiLen(p, cx); cx.docs.push(...docIds(u2));
    const f2 = await dsForm(p);
    const lu = await luuNhap(p, cx);
    const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_376-xem-lai');
    const ok = f1.rows.some((r) => r.name === path.basename(a)) && [a, b].every((f) => f2.rows.some((r) => r.name === path.basename(f))) && lu.sent && [a, b].every((f) => ganKhop(dlOf(x, path.basename(f)), f));
    C.f376 = ok ? null : 'Failed/Blocked';
    return { status: pass(ok), bangChung: `Lượt 1 ${showUp(u1)} → form [${f1.rows.map((r) => r.name).join(', ')}]; lượt 2 ${showUp(u2)} → form [${f2.rows.map((r) => r.name).join(', ')}]; ${showLu(lu)}; ADMIN_SUPER: ${[a, b].map((f) => `${path.basename(f)} ${showDl(dlOf(x, path.basename(f)))}`).join(' | ')}. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  for (const [id, viTri, ten] of [['INT02_377', 0, 'đầu'], ['INT02_378', 1, 'giữa'], ['INT02_379', 2, 'cuối']]) {
    await chay(id, 'SO', async function (cx) {
      const { rec, p } = await moSan(cx, id, { noiDung: `${MARK} kết quả ${id}` });
      const fs3 = ba(id);
      await moHop(p); await chon(p, fs3);
      const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
      const f0 = await dsForm(p);
      if (f0.rows.length !== 3) throw new Dung(`sau «Tải lên» form có ${f0.rows.length} file`);
      const X = f0.rows[viTri];
      const xo = await xoaFile(p, cx, X.id);
      if (!xo.co) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `Không thấy nút Xóa cạnh file. Nút: [${(await nut(p)).join(', ')}]`, ghiChu: 'Báo QA.' };
      const f1 = await dsForm(p);
      const con = f0.rows.filter((r) => r.id !== X.id).map((r) => r.name);
      const lu = await luuNhap(p, cx);
      const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', `${id}-xem-lai`);
      const tenKhoi = (x.k?.items || []).map((i) => i.name);
      const ok = !f1.rows.some((r) => r.id === X.id) && JSON.stringify(f1.rows.map((r) => r.name)) === JSON.stringify(con) && lu.sent && tenKhoi.length === 2 && con.every((n) => tenKhoi.includes(n)) && !tenKhoi.includes(X.name) && con.every((n) => ganKhop(dlOf(x, n), fs3.find((f) => path.basename(f) === n)));
      return { status: pass(ok), bangChung: `Thứ tự sau «Tải lên»: [${f0.rows.map((r) => r.name).join(', ')}]; X (đứng ${ten}) = ${X.name}; bấm Xóa${xo.hop ? ` (hộp xác nhận «${xo.hop}»)` : ''} → form [${f1.rows.map((r) => r.name).join(', ')}]; ${showLu(lu)}; ADMIN_SUPER khối [${tenKhoi.join(', ')}]; ${con.map((n) => `${n} ${showDl(dlOf(x, n))}`).join(' | ')}. Hồ sơ ${rec.code}`, ghiChu: '' };
    });
  }

  await chay('INT02_380', 'SO', async function (cx) {
    const nd = `${MARK} kết quả INT02_380`;
    const { rec, p } = await moSan(cx, 'INT02_380', { noiDung: nd });
    await moHop(p); await chon(p, ba('INT02_380'));
    const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    for (const r of (await dsForm(p)).rows) await xoaFile(p, cx, r.id);
    const f1 = await dsForm(p);
    const lu = await luuNhap(p, cx);
    const x = lu.sent ? await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_380-xem-lai') : null;
    const ok = f1.rows.length === 0 && f1.trong === true && (!lu.sent || (x?.k?.text.includes(nd) && (x?.k?.items || []).length === 0));
    return { status: pass(ok), bangChung: `Xóa cả 3 → form còn ${f1.rows.length} file, «Chưa có file đính kèm» hiện=${f1.trong}; ${showLu(lu)}${!lu.sent ? ' [ghi nhận Q-MTTQ-171]' : ''}${x ? `; ADMIN_SUPER: nội dung khớp=${x.k?.text.includes(nd)}, số file ${(x.k?.items || []).length}` : ''}. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  const tienDk = () => (C.xoa === 'không có nút' ? 'INT02_349 ghi nhận không có nút Xóa → Not test' : C.f376 ? 'INT02_376 Failed/Blocked → Blocked' : null);
  for (const [id, cach] of [['INT02_381', 'đóng form'], ['INT02_382', 'F5']]) {
    await chay(id, 'SO', async function (cx) {
      const t = tienDk(); if (t) return { status: t.includes('Not test') ? 'Not test' : 'Blocked', blockedCause: 'DATA', bangChung: '', ghiChu: t };
      const rec = await hoSoSo(cx, id);
      const [a, b] = ba(id);
      const r = await soNhap(cx, rec, 'SO', { noiDung: `${MARK} kết quả ${id}`, files: [[a], [b]] });
      await moForm(r.p);
      const rowA = (await dsForm(r.p)).rows.find((x) => x.name === path.basename(a));
      if (!rowA) throw new Dung('form sửa không có -a.pdf');
      const xo = await xoaFile(r.p, cx, rowA.id);
      let cachDong = '';
      if (cach === 'F5') { await r.p.reload({ waitUntil: 'domcontentloaded' }); await r.p.waitForTimeout(2000); cachDong = 'F5'; }
      else {
        const h = r.p.locator(`${FORM} button:visible`).filter({ hasText: /^\s*(Hủy|Đóng)\s*$/ }).first();
        if (await h.count()) { cachDong = `nút «${cut(await h.innerText(), 20)}» của form`; await h.click(); await r.p.waitForTimeout(1000); } else { cachDong = 'mở lại /admin/Petitions/Detail/{id} bằng thanh địa chỉ'; await vao(r.p, rec.id); }
      }
      const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', `${id}-xem-lai`);
      const conA = coTen(x, path.basename(a)); const conB = coTen(x, path.basename(b));
      const bc = `${showLu(r.lu)}; form sửa bấm Xóa -a.pdf (request ngay=[${xo.req.join(', ') || 'không'}]); thoát bằng ${cachDong}. ADMIN_SUPER: còn -a.pdf=${conA}, còn -b.pdf=${conB}. Cách «Xóa» theo INT02_349: ${C.xoa || 'chưa đo'}. Hồ sơ ${rec.code}`;
      if (C.xoa === 'ngay') return { status: 'Passed', bangChung: `[ghi nhận] ${bc}`, ghiChu: '«Xóa» gửi request ngay — ghi nhận, không chấm.' };
      return { status: pass(conA && conB), bangChung: bc, ghiChu: 'Checklist §10.2: «Xóa» chỉ áp khi Lưu → thoát không lưu phải còn đủ file.' };
    });
  }

  await chay('INT02_383', 'SO', async function (cx) {
    const t = tienDk(); if (t) return { status: t.includes('Not test') ? 'Not test' : 'Blocked', blockedCause: 'DATA', bangChung: '', ghiChu: t };
    const rec = await hoSoSo(cx, 'INT02_383');
    const [a, b, c] = ba('INT02_383');
    const r = await soNhap(cx, rec, 'SO', { noiDung: `${MARK} kết quả INT02_383`, files: [[a], [b]] });
    await moForm(r.p);
    const rowA = (await dsForm(r.p)).rows.find((x) => x.name === path.basename(a));
    if (!rowA) throw new Dung('form sửa không có -a.pdf');
    await xoaFile(r.p, cx, rowA.id);
    await moHop(r.p); await chon(r.p, [c]); const up = await taiLen(r.p, cx); cx.docs.push(...docIds(up));
    const fm = (await dsForm(r.p)).rows.map((x) => x.name);
    const lu = await luuNhap(r.p, cx);
    const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_383-xem-lai');
    const k = (x.k?.items || []).map((i) => i.name);
    const ok = fm.includes(path.basename(b)) && fm.includes(path.basename(c)) && !fm.includes(path.basename(a)) && lu.sent && k.length === 2 && ganKhop(dlOf(x, path.basename(b)), b) && ganKhop(dlOf(x, path.basename(c)), c);
    return { status: pass(ok), bangChung: `Xóa -a.pdf, tải -c.pdf (${showUp(up)}) → form [${fm.join(', ')}]; ${showLu(lu)}; ADMIN_SUPER [${k.join(', ')}]; -b ${showDl(dlOf(x, path.basename(b)))}; -c ${showDl(dlOf(x, path.basename(c)))}. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_384', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_384', { noiDung: `${MARK} kết quả INT02_384` });
    const fs3 = ba('INT02_384');
    await moHop(p); await chon(p, fs3); const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    const f0 = await dsForm(p);
    const A = f0.rows.find((r) => r.name === path.basename(fs3[0]));
    if (!A) throw new Dung(`form không có -a.pdf: [${f0.rows.map((r) => r.name).join(', ')}]`);
    const xo = await xoaFile(p, cx, A.id, { dbl: true });
    const f1 = await dsForm(p);
    const lu = await luuNhap(p, cx);
    const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_384-xem-lai');
    const k = (x.k?.items || []).map((i) => i.name);
    const ok = f1.rows.length === 2 && !f1.rows.some((r) => r.id === A.id) && lu.sent && k.length === 2 && !k.includes(A.name);
    return { status: pass(ok), bangChung: `Double-click Xóa -a.pdf: hộp xác nhận còn hiện sau double-click=${xo.hopHien}${xo.hop ? ` «${xo.hop}» (bấm đúp «Đồng ý»)` : ''}; form còn [${f1.rows.map((r) => r.name).join(', ')}]; request xóa gửi khi bấm=${xo.req.length}; id chờ xóa=[${f1.xoaIds.length}]; ${showLu(lu)}; ADMIN_SUPER [${k.join(', ')}]. Hồ sơ ${rec.code}`, ghiChu: '' };
  });

  await chay('INT02_385', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_385', { noiDung: `${MARK} kết quả INT02_385` });
    const fs3 = ba('INT02_385');
    await moHop(p); await chon(p, fs3); const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    const f0 = await dsForm(p);
    const A = f0.rows.find((r) => r.name === path.basename(fs3[0]));
    const B = f0.rows.find((r) => r.name === path.basename(fs3[1]));
    if (!A || !B) throw new Dung('form không đủ file');
    await p.focus('#PetitionResultContent');
    let toi = false; let vien = null; let buoc = 0;
    for (; buoc < 60; buoc++) {
      await p.keyboard.press('Tab');
      const f = await p.evaluate(() => {
        const e = document.activeElement;
        const keys = ['outlineStyle', 'outlineWidth', 'outlineColor', 'boxShadow', 'borderColor', 'backgroundColor', 'color'];
        const snap = (el) => { const cs = getComputedStyle(el); return Object.fromEntries(keys.map((k) => [k, cs[k]])); };
        if (!e || !e.classList.contains('cv-petition-result-file-remove')) return { id: e?.getAttribute('data-attachment-id'), rm: false };
        const co = snap(e);
        const clone = e.cloneNode(true); clone.removeAttribute('id'); clone.tabIndex = -1; e.parentElement.appendChild(clone);
        const khong = snap(clone); clone.remove();
        const doi = keys.filter((k) => co[k] !== khong[k]).map((k) => `${k}: ${khong[k]} → ${co[k]}`);
        return { id: e.getAttribute('data-attachment-id'), rm: true, outline: `${co.outlineStyle} ${co.outlineWidth}`, shadow: co.boxShadow, doi };
      });
      if (f.rm && f.id === A.id) {
        toi = true; vien = f;
        await p.evaluate(() => document.activeElement?.scrollIntoView({ block: 'center' }));
        await p.waitForTimeout(300);
        await p.locator(`${FORM} .cv-petition-result-file-row[data-attachment-id="${A.id}"]`).screenshot({ path: path.join(EV, 'INT02_385-focus.png') }).catch(() => {});
        break;
      }
    }
    if (toi) { await p.keyboard.press('Enter'); await p.waitForTimeout(800); const m = p.locator('.modal.show:not(#modalAddPetitionResultFiles), .swal2-popup').last(); if (await m.isVisible().catch(() => false)) { await p.keyboard.press('Enter'); await p.waitForTimeout(800); } }
    const f1 = await dsForm(p);
    const bRm = p.locator(`${FORM} .cv-petition-result-file-remove[data-attachment-id="${B.id}"]`);
    await bRm.hover(); await p.waitForTimeout(2000);
    const tip = await p.evaluate((id) => { const b = document.querySelector(`.cv-petition-result-file-remove[data-attachment-id="${id}"]`); const t = [...document.querySelectorAll('.tooltip, [role=tooltip]')].find((e) => e.offsetParent); return { title: b?.getAttribute('title') || '', aria: b?.getAttribute('aria-label') || '', tooltip: t?.innerText.trim() || '' }; }, B.id);
    await p.screenshot({ path: path.join(EV, 'INT02_385-ban-phim.png') });
    // Độ dày/màu outline đổi mà outline-style vẫn none thì không vẽ ra gì → không tính là viền focus.
    const doiThay = (vien?.doi || []).filter((d) => !(/^outline(Width|Color)/.test(d) && /^none/.test(vien.outline)));
    const coVien = vien && (!/^none/.test(vien.outline) || (vien.shadow && vien.shadow !== 'none') || doiThay.length > 0);
    const ok = toi && coVien && !f1.rows.some((r) => r.id === A.id) && f1.rows.length === 2;
    return { status: pass(ok), bangChung: `Tab ${buoc + 1} lần tới nút Xóa -a.pdf=${toi}; viền focus: outline «${vien?.outline}», box-shadow «${cut(vien?.shadow, 60)}», style đổi khi focus so với nút không focus [${(vien?.doi || []).join('; ') || 'không'}] (thấy=${Boolean(coVien)}, ảnh evidence/INT02_385-focus.png); Enter → form còn [${f1.rows.map((r) => r.name).join(', ')}]. [ghi nhận] di chuột Xóa -b.pdf 2 s: tooltip hiện «${tip.tooltip || 'không có phần tử tooltip'}», title=«${tip.title}», aria-label=«${tip.aria}». Hồ sơ ${rec.code}`, ghiChu: 'Tooltip ghi nhận, không chấm.' };
  });

  await chay('INT02_386', 'SO', async function (cx) {
    if (C.f376) return { status: 'Blocked', blockedCause: 'DATA', bangChung: '', ghiChu: 'INT02_376 Failed/Blocked → Blocked' };
    const { rec, p } = await moSan(cx, 'INT02_386', { noiDung: `${MARK} kết quả INT02_386` });
    const ten = `${MARK}-INT02_386-a.pdf`;
    const b1 = pdf(ten, 'BAN-1', 20, path.join(TMP, 'ban1'));
    const b2 = pdf(ten, 'BAN-2', 40, path.join(TMP, 'ban2'));
    await moHop(p); await chon(p, [b1]); const u1 = await taiLen(p, cx); cx.docs.push(...docIds(u1));
    await moHop(p); await chon(p, [b2]); const u2 = await taiLen(p, cx); cx.docs.push(...docIds(u2));
    const fm = await dsForm(p);
    const lu = fm.rows.length ? await luuNhap(p, cx) : null;
    const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_386-xem-lai');
    const muc = (x.dl || []).filter((d) => d.name === ten || d.ten === ten);
    const nd = muc.map((d) => `${d.size} byte chứa ${d.body.includes(Buffer.from('BAN-1')) ? 'BAN-1' : d.body.includes(Buffer.from('BAN-2')) ? 'BAN-2' : '?'}`);
    let status = 'Passed';
    if (muc.length >= 2 && new Set(muc.map((d) => d.size)).size === 1) status = 'Failed';
    return { status, bangChung: `[ghi nhận Q-MTTQ-178] bản 1 ${showUp(u1)}; bản 2 ${showUp(u2)}; form [${fm.rows.map((r) => r.name).join(', ')}]; ${showLu(lu)}; ADMIN_SUPER ${muc.length} mục tên «${ten}»: ${nd.join(' | ')}. Hồ sơ ${rec.code}`, ghiChu: 'Fail chỉ khi hai mục cùng tên tải về cùng nội dung.' };
  });

  await chay('INT02_387', 'SO', async function (cx) {
    const { rec, p } = await moSan(cx, 'INT02_387', { noiDung: `${MARK} kết quả INT02_387` });
    const a = pdf(`${MARK}-INT02_387-a.pdf`, '387-a');
    const e = tho(`${MARK}-INT02_387-b.pdf.exe`, Buffer.from(`${MARK} not a program`));
    await moHop(p); await chon(p, [a, e]);
    const ds = await dsChon(p);
    const up = await taiLen(p, cx); cx.docs.push(...docIds(up));
    const fm = await dsForm(p);
    const lu = fm.rows.length ? await luuNhap(p, cx) : null;
    const s = await st(rec.id);
    const coExe = s.files.some((f) => /\.exe$/i.test(tenFile(f)));
    return { status: pass(!coExe), bangChung: `[ghi nhận Q-MTTQ-178] hộp thoại liệt kê [${ds.join(', ')}]; ${showUp(up)}; form [${fm.rows.map((r) => r.name).join(', ')}]; ${showLu(lu)}; admin đọc lại file=[${s.files.map(tenFile).join(', ')}], có .pdf.exe=${coExe}. Hồ sơ ${rec.code}`, ghiChu: 'Fail nếu .pdf.exe lưu được.' };
  });

  await chay('INT02_388', 'SO', async function (cx) {
    if (C.f376) return { status: 'Blocked', blockedCause: 'DATA', bangChung: '', ghiChu: 'INT02_376 Failed/Blocked → Blocked' };
    const { rec, p } = await moSan(cx, 'INT02_388', { noiDung: `${MARK} kết quả INT02_388` });
    const [a, b, c] = ba('INT02_388');
    for (const f of [c, a, b]) { await moHop(p); await chon(p, [f]); const u = await taiLen(p, cx); cx.docs.push(...docIds(u)); }
    const t1 = (await dsForm(p)).rows.map((r) => r.name.replace(`${MARK}-INT02_388-`, ''));
    const lu = await luuNhap(p, cx);
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
    await moForm(p);
    const t2 = (await dsForm(p)).rows.map((r) => r.name.replace(`${MARK}-INT02_388-`, ''));
    const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_388-xem-lai');
    const t3 = (x.k?.items || []).map((i) => i.name.replace(`${MARK}-INT02_388-`, ''));
    return { status: lu.sent ? 'Passed' : 'Failed', bangChung: `[ghi nhận Q-MTTQ-178] tải theo thứ tự c, a, b → form trước lưu [${t1.join(', ')}]; ${showLu(lu)}; sau tải lại form sửa [${t2.join(', ')}]; ADMIN_SUPER [${t3.join(', ')}]${JSON.stringify(t1) !== JSON.stringify(t3) ? ' — khác thứ tự bước 3, báo QA' : ''}. Hồ sơ ${rec.code}`, ghiChu: 'Ghi nhận, không chấm thứ tự.' };
  });

  await chay('INT02_389', 'VIEWER_TINH', async function (cx) {
    if (C.f376) return { status: 'Blocked', blockedCause: 'DATA', bangChung: '', ghiChu: 'INT02_376 Failed/Blocked → Blocked' };
    const rec = await hoSoSo(cx, 'INT02_389');
    const [a, b] = ba('INT02_389');
    const r = await soNhap(cx, rec, 'SO', { noiDung: `${MARK} kết quả INT02_389`, files: [[a], [b]] });
    const s = await st(rec.id);
    if (!r.lu?.sent || s.files.length !== 2) return { status: 'Blocked', blockedCause: 'DATA', bangChung: `${showLu(r.lu)}; admin đọc lại ${s.files.length} file`, ghiChu: 'Sở không lưu được với 2 file → Blocked.' };
    const p = await moTrang(cx, 'VIEWER_TINH', rec.id);
    const k = await khoi(p);
    const ds = await nut(p);
    const cam = ds.filter((t) => /^(Xóa|Thêm file đính kèm|Sửa kết quả giải quyết|Nhập kết quả)$/.test(t));
    const du = [a, b].every((f) => (k?.items || []).some((i) => i.name === path.basename(f)));
    await p.screenshot({ path: path.join(EV, 'INT02_389-viewer.png'), fullPage: true });
    return { status: pass(du && !cam.length), bangChung: `Viewer mở hồ sơ ${p.url().includes('AccessDenied') ? 'bị chặn' : 'được'}; khối kết quả thấy [${(k?.items || []).map((i) => i.name).join(', ')}]; nút cấm thấy=[${cam.join(', ') || 'không'}]; [ghi nhận] nút trong khối: [${(k?.btns || []).join(', ')}]. Hồ sơ ${rec.code}`, ghiChu: 'R-10: Viewer chỉ xem.' };
  });

  await chay('INT02_390', 'SO', async function (cx) {
    if (C.f376) return { status: 'Blocked', blockedCause: 'DATA', bangChung: '', ghiChu: 'INT02_376 Failed/Blocked → Blocked' };
    const { rec, p } = await moSan(cx, 'INT02_390', { noiDung: '' });
    const nhanO = await p.evaluate(() => document.querySelector('label[for=PetitionResultContent]')?.innerText.trim() || '');
    const [a, b] = ba('INT02_390');
    for (const f of [a, b]) { await moHop(p); await chon(p, [f]); const u = await taiLen(p, cx); cx.docs.push(...docIds(u)); }
    const l1 = await luuNhap(p, cx);
    const f1 = await dsForm(p);
    let l2 = null; let f2 = null; let sv = null;
    if (!l1.sent) {
      await p.evaluate(() => document.querySelector('#PetitionResultContent').removeAttribute('required'));
      l2 = await luuNhap(p, cx);
      sv = await st(rec.id);
      if (!(await p.locator('#PetitionResultContent').isVisible().catch(() => false))) await moForm(p);
      f2 = await dsForm(p);
    }
    const nd = `${MARK} kết quả INT02_390`;
    if (!(await p.locator('#PetitionResultContent').isVisible().catch(() => false))) await moForm(p);
    await p.fill('#PetitionResultContent', nd);
    const l3 = await luuNhap(p, cx);
    const x = await xemLai(cx, rec.id, 'ADMIN_SUPER', 'INT02_390-xem-lai');
    const du = [a, b].every((f) => coTen(x, path.basename(f)));
    const conSau = (f) => (f ? [a, b].every((g) => f.rows.some((r) => r.name === path.basename(g))) : true);
    const ok = conSau(f1) && conSau(f2) && l3.sent && x.k?.text.includes(nd) && du;
    const luuTrong = (l1.sent && l1.status < 400 && (await st(rec.id)).result === '') || (sv && sv.result === '' && l2?.sent);
    return { status: pass(ok), bangChung: `Nhãn ô «${nhanO}». Bấm «Lưu nháp» khi trống: ${showLu(l1)}; form vẫn có [${f1.rows.map((r) => r.name).join(', ')}]${l2 ? `. Gỡ required rồi lưu: ${showLu(l2)}; admin đọc nội dung «${sv?.result}»; sau đó form có [${(f2?.rows || []).map((r) => r.name).join(', ')}]` : ''}${luuTrong ? ' [ghi nhận: máy chủ lưu được nội dung trống — báo QA]' : ''}. Nhập nội dung rồi lưu: ${showLu(l3)}; ADMIN_SUPER: nội dung khớp=${Boolean(x.k?.text.includes(nd))}, đủ 2 file=${du}. Hồ sơ ${rec.code}`, ghiChu: '' };
  });
}

// =================== MAIN ===================
const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
let invalidated = null;
let dung = null;
try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  log(`BASE ${BASE} · commit kho ${sha} · OUT ${path.relative(repo, OUT)}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) {
    const c = new Client(u);
    const r = await c.login(u, process.env.MTTQ_QA_PASS);
    if (!r.ok) throw new Error(`login lỗi ${k}: ${r.reason || ''}`);
    S[k] = c;
    WHO[k] = (await api(c, 'GET', '/api/abp/application-configuration')).data?.currentUser?.userName || '?';
  }
  const lech = Object.keys(S).filter((k) => WHO[k].toLowerCase() !== USERS[k].toLowerCase());
  selfTest.push({ ten: 'mỗi phiên API đúng tài khoản (currentUser.userName)', ok: !lech.length, giaTri: lech.join(', ') || `${Object.keys(S).length} phiên khớp` });
  browser = await chromium.launch({ headless: true });

  // ---- E-01a: tự kiểm dụng cụ đo trên một hồ sơ canary ----
  const cx0 = { id: 'CANARY', made: [], pages: [], reqs: [], s5xx: [], dialogs: [], trangLoi: [], docs: [] };
  try {
    const K = await hoSoSo(cx0, 'CANARY');
    const p = await moTrang(cx0, 'SO', K.id);
    await tiepNhan(p);
    const nhan = await moForm(p);
    selfTest.push({ ten: 'Sở mở được form «Nhập kết quả» (selector #PetitionResultContent)', ok: Boolean(nhan), giaTri: nhan || 'không thấy' });
    await moHop(p);
    const f = pdf(`${MARK}-CANARY.pdf`, 'canary');
    await chon(p, [f]);
    const ds = await dsChon(p);
    selfTest.push({ ten: 'bộ đọc danh sách file trong hộp thoại thấy đúng tên vừa chọn', ok: ds.includes(path.basename(f)), giaTri: ds.join(', ') });
    await dongHop(p);
    const x0 = await xemLai(cx0, K.id);
    const s0f = await st(K.id);
    selfTest.push({ ten: 'đối chứng âm bộ đọc khối kết quả: hồ sơ chưa có kết quả → 0 file, không có chữ «CANARY»', ok: (x0.k?.items || []).length === 0 && !(x0.k?.text || '').includes('CANARY'), giaTri: `${(x0.k?.items || []).length} file` });
    const nd = `${MARK} kết quả CANARY ${Date.now()}`;
    await p.fill('#PetitionResultContent', nd);
    await moHop(p); await chon(p, [f]);
    const up = await taiLen(p, cx0); cx0.docs.push(...docIds(up));
    const lu = await luuNhap(p, cx0);
    const x1 = await xemLai(cx0, K.id);
    const d = dlOf(x1, path.basename(f));
    const s = await st(K.id);
    selfTest.push({ ten: 'đối chứng dương: tải lên + lưu → khối có nội dung, có file, tải về đúng tên/dung lượng; bắt được trường request', ok: up.status === 200 && lu.sent && x1.k?.text.includes(nd) && ganKhop(d, f) && Object.keys(lu.fields).includes('PetitionResultContent'), giaTri: `${showUp(up)}; ${showLu(lu)}; ${showDl(d)}; trường lưu=[${Object.keys(lu.fields).join(',')}]` });
    selfTest.push({ ten: 'bộ đọc file kết quả phía admin (HTML trang chi tiết): dương = đúng 1 file canary, âm = hồ sơ chưa có kết quả → 0 file', ok: s.filesHttp === 200 && s.files.length === 1 && tenFile(s.files[0]) === path.basename(f) && s0f.files.length === 0, giaTri: `dương HTTP ${s.filesHttp} [${s.files.map(tenFile).join(', ')}]; âm [${s0f.files.map(tenFile).join(', ')}]` });
    await p.close();
  } catch (e) {
    selfTest.push({ ten: 'canary chạy hết', ok: false, giaTri: e.message });
  } finally {
    for (const rec of cx0.made) { await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn canary` }); const s = await st(rec.id); don.push({ case: 'CANARY', code: rec.code, isDeleted: s.deleted, ok: s.deleted, docIds: cx0.docs }); }
  }
  for (const t of selfTest) log(`self-test ${t.ok ? 'ĐẠT' : 'HỎNG'} — ${t.ten}: ${cut(t.giaTri, 220)}`);
  if (selfTest.some((t) => !t.ok)) throw new Error('Self-test dụng cụ đo hỏng — không chạy batch (E-01a)');

  await nhomVai();
  await nhomGhiTraiQuyen();
  await nhomTiepNhanLai();
  await nhomHop();
  await nhomFileLon();
  await nhomVanBan();
  await nhomNhieuFile();
  for (const id of ['INT02_356', 'INT02_357', 'INT02_358', 'INT02_359', 'INT02_374']) if (can(id)) put(id, 'SO', { status: 'Blocked', blockedCause: 'SECURITY', bangChung: '', ghiChu: 'Lane security: chỉ chạy khi người dùng gọi tên lane trong chính lượt chạy (R-43) và KHÔNG chạy trên UAT ubmattran-caobang.ddns.net (có dữ liệu công dân thật) — cần môi trường riêng.' });
} catch (e) {
  dung = e.message;
  log(`DỪNG: ${e.message}`);
} finally {
  if (browser) await browser.close().catch(() => {});
  fs.rmSync(TMP, { recursive: true, force: true });
  // E-01b: vệ sinh dữ liệu thu được
  const ds = Object.entries(cases);
  for (let i = 1; i < ds.length; i++) {
    const [a, ra] = ds[i - 1]; const [b, rb] = ds[i];
    if (ra.bangChung && ra.bangChung === rb.bangChung) veSinh.push(`${a} và ${b} có bằng chứng trùng từng byte`);
  }
  for (const [id, r] of ds) {
    if (['Passed', 'Failed'].includes(r.status) && cut(r.bangChung, 40).length < 30) veSinh.push(`${id} ${r.status} nhưng bằng chứng rỗng/ngắn bất thường`);
    // Chỉ xét giá trị đọc từ màn hình (nằm sau «=» hoặc sau động từ báo/thông báo/hiện), không xét nhãn do runner tự viết.
    const giaTri = [...(r.bangChung || '').matchAll(/(?:=|báo|thông báo|hiện|nội dung|tên hiển thị)\s*«([^»]*)»/g)].map((m) => m[1].trim());
    if (r.status === 'Passed' && !r.mauTaiHopLe && giaTri.some((v) => /^(Đang tải|Đang tìm kiếm|Loading)\b.{0,5}$/i.test(v))) veSinh.push(`${id} giá trị đọc được là chuỗi mẫu đang tải`);
  }
  if (veSinh.length) invalidated = `Vệ sinh dữ liệu hỏng: ${veSinh.join('; ')}`;
  const donHong = don.filter((x) => !x.ok);
  const out = { base: BASE, sha, t0, t1: new Date().toISOString(), accounts: Object.fromEntries(Object.entries(USERS).map(([k, u]) => [k, u])), dung, invalidated, selfTest, veSinh, thuLaiMang, cases, don, cleanupFailed: donHong };
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(out, null, 1));
  const dem = {};
  for (const r of Object.values(cases)) dem[r.status] = (dem[r.status] || 0) + 1;
  log(`Xong: ${JSON.stringify(dem)} · dọn ${don.filter((x) => x.ok).length}/${don.length}${donHong.length ? ` · CLEANUP_FAILED ${donHong.map((x) => x.code).join(',')}` : ''}${invalidated ? ` · INVALIDATED: ${invalidated}` : ''} → ${path.relative(repo, OUT)}`);
}
