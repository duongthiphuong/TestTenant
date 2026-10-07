// D-24 g6: chạy nhóm case xuất bản + hồ sơ của tab «Quy trình» (QT148–QT157) trên UAT.
//   - Sửa QT_XA qua đúng API màn cấu hình gọi (PUT draft, POST publish), hồ sơ tạo bằng QA-AT-mttq-xa-a,
//     nút ở chi tiết hồ sơ bấm trên giao diện bằng tài khoản đơn vị đang giữ.
//   - Sau từng case (chạy bất kể kết quả): xoá mềm hồ sơ QA-AUTOTEST của case, trả nháp về ảnh chụp, xuất bản lại
//     nội dung cũ, đọc lại (compare-with-published = 0, nội dung nháp = ảnh chụp). Lệch → CLEANUP_FAILED, dừng (D-16 mục 3).
//   - Kết quả ghi results.json cùng định dạng chay-wfcfg.mjs → đẩy sheet bằng
//     node chay-wfcfg.mjs --ghi-sheet projects/MTTQ/results/quy-trinh/<runId>
// Chạy: node projects/MTTQ/testcases/quy-trinh/chay-xb-d24.mjs [--tc QT149,QT150]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(DIR, '../../../..');
for (const line of fs.readFileSync(path.join(REPO, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, extractToken, parseForm } = require(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const { chromium } = process.env.PLAYWRIGHT_DIR ? require(process.env.PLAYWRIGHT_DIR) : await import('playwright');

const API = '/admin/api/app/process-definition';
const CODE = 'QT_XA';
const MARK = 'QA-AUTOTEST';
const TK = { admin: (process.env.MTTQ_ADMIN_USER || 'admin').trim(), tao: 'QA-AT-mttq-xa-a', B1: 'QA-AUTOTEST-ban-tinh', B2: 'QA-AT-mttq-xa-a', B3: 'QA-AT-hdnd-xa-a', B4: 'QA-AT-ubnd-xa-a' };
const ALIAS = { [TK.admin]: 'admin_A', 'QA-AT-mttq-xa-a': 'mttq_xa_a', 'QA-AUTOTEST-ban-tinh': 'ban_tinh', 'QA-AT-hdnd-xa-a': 'hdnd_xa_a', 'QA-AT-ubnd-xa-a': 'ubnd_xa_a' };
const pw = (u) => (u === TK.admin ? process.env.MTTQ_ADMIN_PASS : process.env.MTTQ_QA_PASS);

// ---------- tiện ích thuần (self-test) ----------
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const DRAFT_KEYS = ['code', 'name', 'description', 'isEntryProcess', 'unitLevelCode', 'isActive', 'steps', 'transitions', 'stepActions', 'handoffsFrom'];
const stripVolatile = (o) => JSON.parse(JSON.stringify(o, (k, v) => (/^(lastModificationTime|concurrencyStamp|extraProperties)$/i.test(k) ? undefined : v)));
const draftContent = (d) => {
  const o = stripVolatile(Object.fromEntries(DRAFT_KEYS.map((k) => [k, d?.[k] ?? null])));
  if (Array.isArray(o.stepActions)) o.stepActions = o.stepActions.map((x) => JSON.stringify(x)).sort();
  return o;
};
const hash = (o) => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16);
const diffCount = (c) => (c?.addedCount ?? NaN) + (c?.removedCount ?? NaN) + (c?.modifiedCount ?? NaN);
const nextCode = (trs, from, to) => { const base = `${from}_${to}`; const used = new Set(trs.map((t) => t.actionCode)); if (!used.has(base)) return base; for (let i = 2; ; i++) if (!used.has(`${base}_${i}`)) return `${base}_${i}`; };
function selfTest() {
  const t = [];
  const eq = (n, a, b) => t.push({ n, ok: JSON.stringify(a) === JSON.stringify(b) });
  eq('norm', norm(' a \n b '), 'a b');
  eq('hash bỏ stamp', hash(draftContent({ code: 'X', concurrencyStamp: 'a', steps: [1] })) === hash(draftContent({ code: 'X', concurrencyStamp: 'b', steps: [1] })), true);
  eq('hash bắt đổi', hash(draftContent({ steps: [1] })) === hash(draftContent({ steps: [2] })), false);
  eq('stepActions không phụ thuộc thứ tự', hash(draftContent({ stepActions: [{ a: 1 }, { a: 2 }] })) === hash(draftContent({ stepActions: [{ a: 2 }, { a: 1 }] })), true);
  eq('đếm khác biệt', [diffCount({ addedCount: 0, removedCount: 0, modifiedCount: 0 }), Number.isNaN(diffCount(null))], [0, true]);
  eq('mã nút mới', [nextCode([{ actionCode: 'B1_B2' }], 'B1', 'B3'), nextCode([{ actionCode: 'B1_B2' }], 'B1', 'B2')], ['B1_B3', 'B1_B2_2']);
  return { pass: t.filter((x) => x.ok).length, total: t.length, fail: t.filter((x) => !x.ok).map((x) => x.n) };
}

const st = selfTest();
console.log(`Self-test ${st.pass}/${st.total}`);
if (st.fail.length) throw new Error('Self-test hỏng: ' + st.fail.join(', '));
const pad = (x) => String(x).padStart(2, '0');
const now = new Date();
const runId = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}-xb`;
const OUT = path.join(REPO, 'projects/MTTQ/results/quy-trinh', runId);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'drafts'), { recursive: true });
const rel = (p) => path.relative(path.join(REPO, 'projects/MTTQ'), p).replace(/\\/g, '/');
const sha = execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim();
const t0 = new Date();

// ---------- phiên API ----------
const cli = {};
async function C(u) {
  if (cli[u]) return cli[u];
  const c = new Client(u);
  if (!(await c.login(u, pw(u))).ok) throw Object.assign(new Error(`API không đăng nhập được ${ALIAS[u] || u}`), { cause: 'ACCOUNT' });
  return (cli[u] = c);
}
const api = async (u, m, url, body) => { const r = await (await C(u)).json(m, url, body); return { status: r.status, j: r.data, msg: norm(r.data?.error?.message || '') }; };
async function draftGet() { const r = await api(TK.admin, 'GET', `${API}/draft?code=${CODE}`); if (r.status !== 200) throw new Error(`GET draft HTTP ${r.status}`); return r.j; }
async function draftPut(content, cur) { return api(TK.admin, 'PUT', `${API}/draft`, { ...Object.fromEntries(DRAFT_KEYS.map((k) => [k, content[k]])), concurrencyStamp: cur.concurrencyStamp, version: cur.version }); }
async function compareNow() {
  const d = await draftGet();
  const r = await api(TK.admin, 'POST', `${API}/compare-with-published`, { code: d.code, name: d.name, description: d.description, isEntryProcess: d.isEntryProcess, unitLevelCode: d.unitLevelCode, isActive: d.isActive, version: d.version, steps: d.steps, transitions: d.transitions, stepActions: d.stepActions });
  if (r.status !== 200) throw new Error(`compare HTTP ${r.status}`);
  return { n: diffCount(r.j), headline: r.j.headline };
}
async function history() { const r = await api(TK.admin, 'GET', `${API}/version-history?code=${CODE}`); if (r.status !== 200) throw new Error(`version-history HTTP ${r.status}`); return (r.j.items || []).map((x) => ({ v: `${x.version}.${x.revision}`, label: x.versionLabel, note: x.changeNote, at: x.publishedAt })).sort((a, b) => String(b.at).localeCompare(String(a.at))); }
async function publish(note, want = 'None') {
  let cur = await draftGet();
  let r = await api(TK.admin, 'POST', `${API}/publish`, { code: CODE, changeNote: note, bump: want, concurrencyStamp: cur.concurrencyStamp });
  let bump = want;
  if (want !== 'None') return { ...r, bump };
  if (r.status !== 200) { cur = await draftGet(); r = await api(TK.admin, 'POST', `${API}/publish`, { code: CODE, changeNote: note, bump: 'Minor', concurrencyStamp: cur.concurrencyStamp }); bump = `Minor (None: ${r.status})`; }
  return { ...r, bump };
}
async function pet(id, u = TK.admin) {
  const r = await api(u, 'GET', `/api/app/petition/${id}`);
  const d = r.j || {};
  return { http: r.status, code: d.petitionId, step: d.currentStepCode, stage: d.workflowStageLabel, status: d.statusLabel, statusCode: d.status, holder: d.assignedOrganizationUnitName, ver: `${d.currentProcessVersion}.${d.currentProcessRevision}`, sla: d.slaDueAt, warn: d.slaWarningBeforeDays, pv: d.positionVersion, actions: (d.availableActions || []).map((a) => `${a.code}:${a.label}`), canPublic: d.canManagePublicVisibility, deleted: d.isDeleted, asg: (d.assignments || []).map((a) => ({ ou: a.organizationUnitName, step: a.stepCode, at: a.assignedAt, due: a.dueAt })), raw: d };
}

// ---------- hồ sơ ----------
let made = [];
async function taoHoSo(id, suffix = '') {
  const c = await C(TK.tao);
  const content = `${MARK} ${id}${suffix} ${runId}`;
  for (const force of [false, true]) {
    const page = await c.get('/admin/Petitions/CreateManual'); const html = await page.text();
    const f = parseForm(html); const p = {};
    for (const [n, x] of Object.entries(f)) {
      if (['submit', 'button', 'file'].includes(x.type)) continue;
      p[n] = x.value ?? '';
      if (x.type === 'select' && !p[n]) { const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim())); if (o) p[n] = o.value; }
    }
    const set = (n, v) => { if (n in p) p[n] = v; };
    set('Input.SenderFullName', `${MARK} Nguyen Van Test`); set('Input.SenderPhone', '0900000000'); set('Input.SenderEmail', `qa-autotest-${Date.now()}@example.com`);
    set('Input.SenderAddress', `${MARK} dia chi`); set('Input.Content', content); set('Input.Proposal', `${MARK} kien nghi ${id}`); set('Input.SourceNote', `${MARK} chay-xb-d24`);
    if (f['Input.HandlingLevel']?.options?.some((o) => o.value === 'XA')) p['Input.HandlingLevel'] = 'XA';
    if (force) set('forceCreate', 'true');
    p.__RequestVerificationToken = extractToken(html);
    const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
    const pid = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
    if (pid) { const s = await pet(pid); const rec = { case: id, id: pid, code: s.code, content }; made.push(rec); return { ...rec, s }; }
  }
  throw Object.assign(new Error(`Không tạo được hồ sơ cho ${id}`), { cause: 'DATA' });
}
async function chuyenApi(u, id, code, note = `${MARK} chuyen buoc`) {
  const s = await pet(id);
  const pv = await api(u, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  const prim = pv.j?.requiresSelection ? pv.j.defaultOrganizationUnitId || pv.j.candidates?.[0]?.organizationUnitId : undefined;
  return api(u, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: code, note, expectedPositionVersion: s.pv, primaryOrganizationUnitId: prim });
}
async function donHoSo(list) {
  const out = [];
  for (const rec of list) {
    const d = await api(TK.admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn sau ${rec.case} ${runId}` });
    const g = await pet(rec.id);
    out.push({ code: rec.code, http: d.status, isDeleted: g.deleted === true });
  }
  return out;
}

// ---------- giao diện ----------
const browser = await chromium.launch();
const ui = {};
async function U(u) {
  if (ui[u]) return ui[u];
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 1000 }, locale: 'vi-VN' });
  const page = await ctx.newPage();
  page.__net = [];
  page.on('response', (r) => { if (r.request().method() !== 'GET' || r.status() >= 500) page.__net.push({ m: r.request().method(), url: r.url().replace(BASE, ''), status: r.status() }); });
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', u);
  await page.fill('input[name="LoginInput.Password"]', pw(u));
  await Promise.all([page.waitForURL((x) => !/\/Account\/Login/i.test(x.toString()), { timeout: 40000 }).catch(() => {}), page.click('button[type=submit]')]);
  if (/\/Account\/Login/i.test(page.url())) throw Object.assign(new Error(`UI không đăng nhập được ${ALIAS[u] || u}`), { cause: 'ACCOUNT' });
  return (ui[u] = page);
}
async function detail(u, id) {
  const p = await U(u);
  const r = await p.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1800);
  const info = await p.evaluate(() => {
    const t = document.body.innerText.replace(/\s+/g, ' ');
    const g = (l, s) => (t.match(new RegExp(l + '\\s+(.{1,140}?)\\s+(' + s + ')')) || [])[1] || null;
    return {
      giaiDoan: g('Giai đoạn', 'Trạng thái'), trangThai: g('Trạng thái', 'Hạn xử lý|Lĩnh vực'), han: g('Hạn xử lý', 'Lĩnh vực|Đơn vị'),
      nut: [...document.querySelectorAll('[data-action-code]')].map((b) => `${b.getAttribute('data-action-code')}:${(b.getAttribute('data-action-label') || b.innerText || '').trim()}`),
      huy: document.querySelectorAll('[data-bs-target="#modalCancel"]').length > 0,
      congKhai: [...document.querySelectorAll('button, a.btn, input[type=checkbox], label')].filter((e) => /công khai hồ sơ|bật công khai|tắt công khai|visibility/i.test((e.innerText || e.getAttribute('aria-label') || e.id || '') + ' ' + (e.getAttribute('formaction') || ''))).map((e) => (e.innerText || e.id).trim().slice(0, 40)),
      text: t,
    };
  });
  return { p, http: r?.status(), ...info, nut: [...new Set(info.nut)] };
}
async function shot(p, id, name) {
  const f = path.join(OUT, 'evidence', id, `${id}__${name}.png`);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  await p.screenshot({ path: f, fullPage: false });
  return rel(f);
}
async function toast(p) { return norm((await p.locator('.toast, #toast-container, .abp-toast, .swal2-popup, .alert-danger').allInnerTexts().catch(() => [])).join(' | ')).slice(0, 220); }
// Bấm nút chuyển bước trên chi tiết hồ sơ: mở popup, chọn mặc định các ô chọn, điền/bỏ trống lý do, xác nhận.
async function bamNut(p, label, note) {
  const b = p.locator('button[data-bs-target="#modalExecuteTransition"]').filter({ hasText: label }).first();
  if (!(await b.count())) {
    const sheet = p.locator('button:has-text("Thao tác")').first();
    if (await sheet.isVisible().catch(() => false)) { await sheet.click(); await p.waitForTimeout(700); }
  }
  if (!(await b.isVisible().catch(() => false))) return { ok: false, why: `không thấy nút «${label}»` };
  await b.click();
  await p.locator('#modalExecuteTransition.show').waitFor({ timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(600);
  const m = await p.evaluate(() => {
    const md = document.querySelector('#modalExecuteTransition');
    const ta = [...md.querySelectorAll('textarea')].filter((x) => x.offsetParent);
    return { title: md.querySelector('.modal-title')?.innerText.trim() || '', note: ta.length > 0, required: ta.some((x) => x.required), labels: [...md.querySelectorAll('label')].map((l) => l.innerText.trim()).filter(Boolean).join(' | ') };
  });
  const ta = p.locator('#modalExecuteTransition textarea');
  for (let i = 0; i < await ta.count(); i++) if (await ta.nth(i).isVisible().catch(() => false)) await ta.nth(i).fill(note ?? '');
  const n0 = p.__net.length;
  await p.locator('#modalExecuteTransition button[type=submit]').first().click();
  await p.waitForTimeout(3500);
  const valid = await p.evaluate(() => [...document.querySelectorAll('#modalExecuteTransition textarea')].map((x) => x.validationMessage).filter(Boolean).join(' | ')).catch(() => '');
  const feedback = await p.evaluate(() => [...document.querySelectorAll('#modalExecuteTransition .invalid-feedback, #modalExecuteTransition .text-danger, #modalExecuteTransition .field-validation-error')].map((e) => e.innerText.trim()).filter(Boolean).join(' | ')).catch(() => '');
  const still = await p.locator('#modalExecuteTransition.show').isVisible().catch(() => false);
  return { ok: true, modal: m, still, valid, feedback, toast: await toast(p), req: p.__net.slice(n0).map((x) => `${x.m} ${x.url.replace(/[a-f0-9-]{36}/g, '{id}')} → ${x.status}`), s5: p.__net.slice(n0).some((x) => x.status >= 500) };
}

// ---------- khung xuất bản + hoàn nguyên ----------
const xb = { cases: [], failed: null };
const R = (status, ghiChu, bangChung = '', extra = {}) => ({ status, ghiChu: norm(ghiChu), bangChung, ...extra });
const P = (cond, ghiChu, bangChung, extra) => R(cond ? 'Passed' : 'Failed', ghiChu, bangChung, extra);
const PEND = (q, ghiChu, bangChung, floorOk = true) => (floorOk ? R('Blocked', `[PENDING ${q}] Đã quan sát: ${ghiChu}. Chờ đáp án, không chấm.`, bangChung, { cause: 'SPEC' }) : R('Failed', `[PENDING ${q}] Vi phạm sàn R-28 (5xx/stack). ${ghiChu}`, bangChung));

async function withXb(id, { mutate, publishIt = true, before, bump = 'None' }, fn) {
  if (xb.failed) return R('Blocked', `Không chạy: hoàn nguyên ở case trước thất bại (${xb.failed}).`, '', { cause: 'CLEANUP_FAILED' });
  const snap = await draftGet();
  const c0 = await compareNow();
  if (c0.n !== 0) return R('Blocked', `Bản nháp ${CODE} đang khác bản đã xuất bản (${c0.n} khác biệt, ${c0.headline}) — không xuất bản để khỏi đẩy thay đổi của người khác.`, '', { cause: 'DATA' });
  const h0 = await history();
  fs.writeFileSync(path.join(OUT, 'drafts', `${id}__${CODE}__truoc.json`), JSON.stringify({ draft: snap, history: h0 }, null, 1));
  const rec = { id, code: CODE, pubBefore: h0[0]?.v, versions: [], restored: false, republished: false };
  const mine = () => made.filter((m) => m.case === id);
  let r; const ctx = { snap, h0 };
  try {
    if (before) ctx.pre = await before(ctx);
    const want = JSON.parse(JSON.stringify(snap));
    mutate(want, snap);
    const put = await draftPut(want, snap);
    if (put.status !== 200) throw Object.assign(new Error(`Lưu nháp thay đổi của case HTTP ${put.status} ${put.msg}`), { cause: 'TOOL' });
    ctx.put = put.status;
    if (publishIt) {
      const pub = await publish(`${MARK} ${id} ${runId}`, bump);
      if (pub.status !== 200) throw Object.assign(new Error(`Xuất bản thử HTTP ${pub.status} ${pub.msg}`), { cause: 'TOOL' });
      ctx.pub = pub; ctx.h1 = await history();
      rec.testPublished = ctx.h1[0]?.v;
    }
    r = await fn(ctx);
  } catch (e) {
    r = R('Blocked', `Lỗi khi chạy: ${norm(e.message).slice(0, 220)}`, '', { cause: e.cause || 'TOOL' });
  }
  try {
    rec.hoSo = await donHoSo(mine());
    const sot = rec.hoSo.filter((x) => !x.isDeleted);
    if (sot.length) throw new Error(`hồ sơ chưa xoá được: ${sot.map((x) => x.code).join(', ')}`);
    let cur = await draftGet();
    if (hash(draftContent(cur)) !== hash(draftContent(snap))) {
      const put = await draftPut(snap, cur);
      if (put.status !== 200) throw new Error(`PUT trả nháp HTTP ${put.status} ${put.msg}`);
      rec.restored = true;
    }
    if ((await compareNow()).n !== 0) {
      const pub = await publish(`${MARK} hoàn nguyên sau ${id} — nội dung về v${h0[0]?.v}`);
      if (pub.status !== 200) throw new Error(`xuất bản lại nội dung cũ HTTP ${pub.status} ${pub.msg}`);
      rec.republished = true; rec.bump = pub.bump;
    }
    cur = await draftGet();
    const c2 = await compareNow();
    const h2 = await history();
    rec.versions = h2.slice(0, h2.length - h0.length).map((x) => `${x.label || x.v} (${x.note || '—'})`);
    rec.pubAfter = h2[0]?.v;
    if (c2.n !== 0) throw new Error(`sau hoàn nguyên bản XB vẫn khác ảnh chụp ${c2.n} chỗ`);
    if (hash(draftContent(cur)) !== hash(draftContent(snap))) throw new Error('nội dung nháp sau hoàn nguyên khác ảnh chụp');
    fs.writeFileSync(path.join(OUT, 'drafts', `${id}__${CODE}__sau.json`), JSON.stringify({ draft: cur, history: h2 }, null, 1));
    rec.ok = true;
  } catch (e) {
    rec.ok = false; rec.err = e.message; xb.failed = `${id}: ${e.message}`;
    r = { ...r, ghiChu: `${r.ghiChu} · CLEANUP_FAILED: ${e.message}`, cleanupFailed: true };
  }
  xb.cases.push(rec);
  console.log(`  dọn ${id}: hồ sơ ${rec.hoSo?.map((x) => `${x.code}${x.isDeleted ? '' : ' CÒN'}`).join(', ') || '—'} · nháp ${rec.restored ? 'đã trả' : 'không đổi'} · XB lại ${rec.republished ? 'có' : 'không'} · ${rec.ok ? 'SẠCH' : 'CLEANUP_FAILED ' + rec.err}`);
  return r;
}
const stepOf = (d, c) => d.steps.find((s) => s.code === c);
const setStep = (d, c, patch) => { d.steps = d.steps.map((s) => (s.code === c ? { ...s, ...patch } : s)); };
const addTr = (d, from, to, displayName, requiresNote = false) => {
  const code = nextCode(d.transitions, from, to);
  d.transitions.push({ fromStepCode: from, toStepCode: to, actionCode: code, displayName, requiresNote, buttonColor: '#0d6efd', isActive: true, sortOrder: d.transitions.filter((t) => t.fromStepCode === from).length });
  return code;
};
const offAction = (d, step, action) => { d.stepActions = d.stepActions.filter((a) => !(a.stepCode === step && a.actionCode === action)); };
const show = (v) => (v === null || v === undefined || v === '' ? '(trống)' : `«${v}»`);
const pubTxt = (ctx) => (ctx.pub ? `Xuất bản thử HTTP ${ctx.pub.status} (mức ${ctx.pub.bump}), lịch sử ${ctx.h0.length} → ${ctx.h1.length}, bản XB mới ${ctx.h1[0]?.label || ctx.h1[0]?.v}` : 'Không xuất bản');

// ---------- case (ID theo sheet) ----------
const CASES = {};
CASES.QT148 = () => withXb('QT148', { publishIt: false, mutate: (d) => setStep(d, 'B1', { name: `${MARK} tên nháp` }) }, async (ctx) => {
  const goc = stepOf(ctx.snap, 'B1').name;
  const h = await taoHoSo('QT148');
  const v = await detail(TK.admin, h.id); const f = await shot(v.p, 'QT148', 'chi-tiet-admin');
  const ok = h.s.stage !== `${MARK} tên nháp` && h.s.stage === goc && norm(v.giaiDoan) === norm(goc);
  return P(ok, `B1 đổi tên «${MARK} tên nháp», Lưu nháp HTTP ${ctx.put}, KHÔNG xuất bản. Hồ sơ ${h.code} (QA-AT-mttq-xa-a tạo): «Giai đoạn» trên chi tiết ${show(v.giaiDoan)}, API workflowStageLabel ${show(h.s.stage)}, bước ${h.s.step}, phiên bản QT ${h.s.ver}. Tên B1 bản đã xuất bản «${goc}».`, f, { taiKhoan: `${ALIAS[TK.tao]} + ${ALIAS[TK.admin]}` });
});
CASES.QT149 = () => withXb('QT149', { mutate: (d) => setStep(d, 'B1', { name: `${MARK} tên mới` }) }, async (ctx) => {
  const h = await taoHoSo('QT149');
  const v = await detail(TK.admin, h.id); const f = await shot(v.p, 'QT149', 'chi-tiet-admin');
  const ok = h.s.stage === `${MARK} tên mới` && norm(v.giaiDoan) === `${MARK} tên mới`;
  return P(ok, `B1 đổi tên «${MARK} tên mới», Lưu nháp HTTP ${ctx.put}. ${pubTxt(ctx)}. Hồ sơ ${h.code} tạo sau xuất bản: «Giai đoạn» trên chi tiết ${show(v.giaiDoan)}, API ${show(h.s.stage)}, phiên bản QT ${h.s.ver}. Hoàn nguyên: xem Dọn dẹp.`, f, { taiKhoan: `${ALIAS[TK.tao]} + ${ALIAS[TK.admin]}` });
});
CASES.QT150 = () => withXb('QT150', { mutate: (d) => addTr(d, 'B1', 'B3', `${MARK} nhảy B3`) }, async (ctx) => {
  const h = await taoHoSo('QT150');
  const g = await detail(TK.B1, h.id);
  const co = g.nut.find((x) => x.endsWith(`:${MARK} nhảy B3`));
  const f1 = await shot(g.p, 'QT150', 'nut-don-vi-giu');
  const b = co ? await bamNut(g.p, `${MARK} nhảy B3`, `${MARK} QT150`) : { ok: false, why: 'không có nút' };
  const f2 = await shot(g.p, 'QT150', 'sau-bam');
  const s = await pet(h.id);
  const v = await detail(TK.admin, h.id); const f3 = await shot(v.p, 'QT150', 'chi-tiet-admin');
  const ok = !!co && b.ok && !b.s5 && s.step === 'B3';
  return P(ok, `B1 thêm nút «${MARK} nhảy B3» đích B3. ${pubTxt(ctx)}. Hồ sơ ${h.code}: ban_tinh (đơn vị giữ B1) thấy nút: ${co ? `có (${co})` : 'không'} · các nút ${g.nut.join(', ') || 'không'}. Bấm nút: ${b.ok ? `popup «${b.modal.title}», request ${b.req.join(' · ') || 'không'}, thông báo «${b.toast || 'không'}»` : b.why}. Sau đó admin đọc: «Giai đoạn» ${show(v.giaiDoan)}, bước ${s.step}, đơn vị giữ ${show(s.holder)}.`, `${f1} · ${f2} · ${f3}`, { taiKhoan: `${ALIAS[TK.tao]} + ${ALIAS[TK.B1]} + ${ALIAS[TK.admin]}` });
});
CASES.QT151 = () => withXb('QT151', { mutate: (d) => addTr(d, 'B1', 'B2', `${MARK} cần lý do`, true) }, async (ctx) => {
  const h = await taoHoSo('QT151');
  const g = await detail(TK.B1, h.id);
  const co = g.nut.find((x) => x.endsWith(`:${MARK} cần lý do`));
  const b1 = co ? await bamNut(g.p, `${MARK} cần lý do`, '') : { ok: false, why: 'không có nút' };
  const f1 = await shot(g.p, 'QT151', 'ly-do-trong');
  const s1 = await pet(h.id);
  if (b1.still) await g.p.keyboard.press('Escape').catch(() => {});
  const g2 = await detail(TK.B1, h.id);
  const b2 = s1.step === 'B1' ? await bamNut(g2.p, `${MARK} cần lý do`, `${MARK} lý do`) : { ok: false, why: 'đã chuyển ở lần để trống' };
  const f2 = await shot(g2.p, 'QT151', 'co-ly-do');
  const s2 = await pet(h.id);
  const v = await detail(TK.admin, h.id);
  let lichSu = v.text.includes(`${MARK} lý do`);
  const ht = v.p.locator('[data-bs-target="#modalPetitionHistory"]').first();
  if (!lichSu && await ht.isVisible().catch(() => false)) { await ht.click(); await v.p.waitForTimeout(2000); lichSu = norm(await v.p.locator('#modalPetitionHistory').innerText().catch(() => '')).includes(`${MARK} lý do`); }
  const f3 = await shot(v.p, 'QT151', 'lich-su-admin');
  const chan = s1.step === 'B1' && !b1.s5 && (b1.still || !!b1.valid || !!b1.feedback || /lý do|bắt buộc|nhập/i.test(b1.toast));
  const ok = !!co && b1.modal?.note && chan && b2.ok && s2.step === 'B2' && lichSu;
  return P(ok, `B1 thêm nút «${MARK} cần lý do» đích B2, tích «Yêu cầu nhập lý do». ${pubTxt(ctx)}. Hồ sơ ${h.code}, ban_tinh: nút ${co ? 'có' : 'không'}. Lần 1 để trống lý do: ${b1.ok ? `popup «${b1.modal.title}» có ô lý do=${b1.modal.note} (required=${b1.modal.required}), popup còn mở=${b1.still}, thông báo ô «${b1.valid || b1.feedback || 'không'}», toast «${b1.toast || 'không'}», request ${b1.req.join(' · ') || 'không'}` : b1.why}; bước sau đó ${s1.step}. Lần 2 nhập «${MARK} lý do»: ${b2.ok ? `request ${b2.req.join(' · ') || 'không'}, toast «${b2.toast || 'không'}»` : b2.why}; bước ${s2.step}, «Giai đoạn» ${show(v.giaiDoan)}. Lịch sử có «${MARK} lý do»: ${lichSu}.`, `${f1} · ${f2} · ${f3}`, { taiKhoan: `${ALIAS[TK.tao]} + ${ALIAS[TK.B1]} + ${ALIAS[TK.admin]}` });
});
CASES.QT152 = () => withXb('QT152', { mutate: (d) => setStep(d, 'B2', { statusCode: 'CLASSIFIED_HDND' }) }, async (ctx) => {
  const h = await taoHoSo('QT152');
  const g = await detail(TK.B1, h.id);
  const b = await bamNut(g.p, 'Gửi MTTQ phân loại', `${MARK} QT152`);
  const s = await pet(h.id);
  const v = await detail(TK.admin, h.id); const f = await shot(v.p, 'QT152', 'chi-tiet-admin');
  const ok = b.ok && s.step === 'B2' && s.status === 'HĐND đã phân loại' && /HĐND đã phân loại/.test(v.trangThai || '');
  return P(ok, `B2 «${stepOf(ctx.snap, 'B2').name}»: Trạng thái hồ sơ ${stepOf(ctx.snap, 'B2').statusCode} → CLASSIFIED_HDND. ${pubTxt(ctx)}. Hồ sơ ${h.code}: ban_tinh bấm «Gửi MTTQ phân loại» (B1_B2): ${b.ok ? `request ${b.req.join(' · ') || 'không'}` : b.why}. Admin đọc: bước ${s.step}, «Trạng thái» trên chi tiết ${show(v.trangThai)}, API ${show(s.status)} (${s.statusCode}).`, f, { taiKhoan: `${ALIAS[TK.tao]} + ${ALIAS[TK.B1]} + ${ALIAS[TK.admin]}` });
});
CASES.QT153 = () => withXb('QT153', { mutate: (d) => offAction(d, 'B1', 'CANCEL') }, async (ctx) => {
  const h = await taoHoSo('QT153');
  const g = await detail(TK.B1, h.id); const f = await shot(g.p, 'QT153', 'chi-tiet-don-vi-giu');
  const s = await pet(h.id, TK.B1);
  const coApi = s.actions.some((a) => a.startsWith('CANCEL:'));
  return P(!g.huy && !coApi && s.step === 'B1', `B1: tắt cờ «Hủy tiếp nhận». ${pubTxt(ctx)}. Hồ sơ ${h.code} ở ${s.step}, ban_tinh mở chi tiết: nút mở popup Hủy tiếp nhận ${g.huy ? 'CÓ' : 'không có'}; các nút ${g.nut.join(', ') || 'không'}; API availableActions của ban_tinh: ${s.actions.join(', ') || 'không'}.`, f, { taiKhoan: `${ALIAS[TK.tao]} + ${ALIAS[TK.B1]}` });
});
CASES.QT154 = () => withXb('QT154', { mutate: (d) => offAction(d, 'B4', 'MANAGE_PUBLIC') }, async (ctx) => {
  const h = await taoHoSo('QT154');
  const di = [];
  for (const [u, code] of [[TK.B1, 'B1_B2'], [TK.B2, 'B2_B3'], [TK.B3, 'B3_B4']]) { const r = await chuyenApi(u, h.id, code); di.push(`${code} ${ALIAS[u]} HTTP ${r.status}${r.msg ? ` «${r.msg}»` : ''}`); }
  const s0 = await pet(h.id);
  const g = await detail(TK.B4, h.id); const f = await shot(g.p, 'QT154', 'chi-tiet-ubnd-xa');
  const s = await pet(h.id, TK.B4);
  const s5 = di.some((x) => / HTTP 5\d\d/.test(x));
  return PEND('Q-MTTQ-139', `B4 «${stepOf(ctx.snap, 'B4').name}»: tắt cờ «Công khai hồ sơ». ${pubTxt(ctx)}. Hồ sơ ${h.code} đưa tới B4 bằng tài khoản từng đơn vị giữ: ${di.join(' · ')}. Admin đọc: bước ${s0.step}, đơn vị giữ ${show(s0.holder)}. ubnd_xa_a mở chi tiết: điều khiển công khai thấy được ${g.congKhai.length ? g.congKhai.join(' | ') : 'không có'}; API canManagePublicVisibility=${s.canPublic}; các nút ${g.nut.join(', ') || 'không'}`, f, !s5);
});
CASES.QT155 = () => withXb('QT155', { mutate: (d) => setStep(d, 'B1', { allowsSla: true, slaDaysLimit: 3, slaWarningBeforeDays: 1 }) }, async (ctx) => {
  const h = await taoHoSo('QT155');
  const s = await pet(h.id);
  const v = await detail(TK.admin, h.id); const f = await shot(v.p, 'QT155', 'chi-tiet-admin');
  const a = s.asg.find((x) => x.step === 'B1') || s.asg[0] || {};
  const gio = a.at && s.sla ? ((new Date(s.sla) - new Date(a.at)) / 36e5).toFixed(1) : '?';
  return PEND('Q-MTTQ-138', `B1: tích Áp dụng SLA, Số ngày 3, Cảnh báo trước 1. ${pubTxt(ctx)}. Hồ sơ ${h.code} ở ${s.step}: «Hạn xử lý» trên chi tiết ${show(v.han)}; API slaDueAt ${show(s.sla)}, slaWarningBeforeDays ${show(s.warn)}; đơn vị ${show(a.ou)} nhận lúc ${show(a.at)}, hạn của phân công ${show(a.due)}; chênh hạn − lúc nhận = ${gio} giờ`, f, true);
});
CASES.QT156 = () => withXb('QT156', {
  mutate: (d) => offAction(d, 'B1', 'CANCEL'),
  before: async () => {
    const B = await taoHoSo('QT156', '-B');
    const g = await detail(TK.B1, B.id);
    let huyB = { ok: false, why: 'không có nút Hủy' };
    if (g.huy) {
      const trig = g.p.locator('[data-bs-target="#modalCancel"]').first();
      if (!(await trig.isVisible().catch(() => false))) { const sh = g.p.locator('button:has-text("Thao tác")').first(); if (await sh.isVisible().catch(() => false)) { await sh.click(); await g.p.waitForTimeout(700); } }
      await trig.click(); await g.p.locator('#modalCancel.show').waitFor({ timeout: 8000 }).catch(() => {}); await g.p.waitForTimeout(400);
      await g.p.locator('#CancelReason').fill(MARK);
      const n0 = g.p.__net.length;
      await g.p.locator('#modalCancel button[type=submit]').click(); await g.p.waitForTimeout(3500);
      huyB = { ok: true, req: g.p.__net.slice(n0).filter((x) => /handler=Cancel/i.test(x.url)).map((x) => `${x.m} ${x.url.replace(/[a-f0-9-]{36}/g, '{id}')} → ${x.status}`) };
    }
    const f = await shot(g.p, 'QT156', 'huy-B-truoc-xb');
    return { B, huyB, sB: await pet(B.id), f };
  },
}, async (ctx) => {
  const { B, huyB, sB, f: f0 } = ctx.pre;
  const A = await taoHoSo('QT156', '-A');
  const a0 = await pet(A.id);
  if (!a0.raw.content?.startsWith(MARK)) return R('Blocked', `Chốt an toàn: hồ sơ ${A.code} không mang tiền tố ${MARK} — không gửi lệnh hủy.`, f0, { cause: 'DATA' });
  // Gửi đúng yêu cầu form Hủy (CancelReason + token của trang) từ trình duyệt ban_tinh, đọc trang phản hồi.
  const g = await detail(TK.B1, A.id);
  const n0 = g.p.__net.length;
  await Promise.all([
    g.p.waitForLoadState('domcontentloaded').catch(() => {}),
    g.p.evaluate(({ id, reason }) => {
      const tok = document.querySelector('input[name="__RequestVerificationToken"]')?.value || '';
      const f = document.createElement('form'); f.method = 'post'; f.action = `/admin/Petitions/Detail/${id}?handler=Cancel`;
      for (const [k, v] of [['CancelReason', reason], ['__RequestVerificationToken', tok]]) { const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.appendChild(i); }
      document.body.appendChild(f); f.submit();
    }, { id: A.id, reason: MARK }),
  ]);
  await g.p.waitForTimeout(3500);
  const req = g.p.__net.slice(n0).filter((x) => /handler=Cancel/i.test(x.url)).map((x) => `${x.m} ${x.url.replace(/[a-f0-9-]{36}/g, '{id}')} → ${x.status}`);
  const msg = await g.p.evaluate(() => [...document.querySelectorAll('.toast, #toast-container, .abp-toast, .swal2-popup, .alert, .validation-summary-errors, .text-danger')].filter((e) => e.offsetParent || getComputedStyle(e).position === 'fixed').map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ').slice(0, 220));
  const url = g.p.url().replace(BASE, '').replace(A.id, '{id}');
  const f1 = await shot(g.p, 'QT156', 'gui-thang-huy-A');
  const a1 = await pet(A.id);
  const v = await detail(TK.admin, A.id); const f2 = await shot(v.p, 'QT156', 'chi-tiet-A-admin');
  if (req.some((x) => / → 400$/.test(x)) && /token|antiforgery/i.test(msg)) return R('Blocked', `Phản hồi 400 lỗi token — chưa đo được (R-18). Hồ sơ A ${A.code} trạng thái ${show(a1.status)}.`, `${f0} · ${f1} · ${f2}`, { cause: 'TOOL' });
  const huyA = a1.statusCode === 'CANCELLED' || /hủy tiếp nhận/i.test(a1.status || '');
  const s5 = req.some((x) => / → 5\d\d$/.test(x));
  const tuChoi = req.some((x) => / → 40[03]$/.test(x)) || /AccessDenied|httpStatusCode=40[03]/i.test(url) || /không được phép|không có quyền|không cho phép|không thể hủy|không hợp lệ/i.test(msg);
  return P(huyB.ok && sB.statusCode === 'CANCELLED' && !huyA && !s5 && tuChoi, `Trước xuất bản: ban_tinh hủy hồ sơ B ${B.code} lý do «${MARK}» trên giao diện: ${huyB.ok ? `request ${huyB.req.join(' · ') || 'không bắt được'}` : huyB.why}; B sau đó ${show(sB.status)}. B1 tắt «Hủy tiếp nhận». ${pubTxt(ctx)}. Hồ sơ A ${A.code} (bước ${a0.step}, nút của ban_tinh: ${(await pet(A.id, TK.B1)).actions.join(', ') || 'không'}). Từ trình duyệt ban_tinh gửi thẳng form Hủy (CancelReason «${MARK}» + token của trang) tới /admin/Petitions/Detail/{A}?handler=Cancel: ${req.join(' · ') || 'không bắt được request'}, trang sau đó ${url}, thông báo «${msg || 'không có'}»; từ chối rõ=${tuChoi}. Admin đọc A: «Trạng thái» ${show(v.trangThai)} (${a1.statusCode}).`, `${f0} · ${f1} · ${f2}`, { taiKhoan: `${ALIAS[TK.tao]} + ${ALIAS[TK.B1]} + ${ALIAS[TK.admin]}` });
});
// Mức «Tăng nhỏ» để hồ sơ cũ và bản mới khác số phiên bản (mức Giữ phiên bản không phân biệt được).
CASES.QT157 = () => withXb('QT157', {
  bump: 'Minor',
  mutate: (d) => setStep(d, 'B2', { name: `${MARK} B2 mới` }),
  before: async () => {
    const h = await taoHoSo('QT157');
    const v = await detail(TK.admin, h.id); const f = await shot(v.p, 'QT157', 'truoc-xb');
    return { h, s: await pet(h.id), nutB1: (await pet(h.id, TK.B1)).actions, giaiDoan: v.giaiDoan, f };
  },
}, async (ctx) => {
  const { h, s: s0, nutB1, giaiDoan, f: f0 } = ctx.pre;
  const g = await detail(TK.B1, h.id);
  const b = await bamNut(g.p, 'Gửi MTTQ phân loại', `${MARK} QT157`);
  const s = await pet(h.id);
  const v = await detail(TK.admin, h.id); const f1 = await shot(v.p, 'QT157', 'sau-chuyen-b2');
  return P(b.ok && !b.s5 && s.step === 'B2' && s.stage === `${MARK} B2 mới` && norm(v.giaiDoan) === `${MARK} B2 mới`, `Hồ sơ ${h.code} tạo TRƯỚC xuất bản: «Giai đoạn» ${show(giaiDoan)}, bước ${s0.step}, phiên bản QT ${s0.ver}, nút của ban_tinh ${nutB1.join(', ')}. Sau đó B2 đổi tên «${MARK} B2 mới». ${pubTxt(ctx)}. ban_tinh bấm «Gửi MTTQ phân loại»: ${b.ok ? `request ${b.req.join(' · ') || 'không'}` : b.why}. Admin đọc: bước ${s.step}, «Giai đoạn» trên chi tiết ${show(v.giaiDoan)}, API ${show(s.stage)}, phiên bản QT hồ sơ ${s.ver} (tên B2 bản cũ «${stepOf(ctx.snap, 'B2').name}»). Kỳ vọng D-24: hồ sơ cũ đi theo bản mới nhất.`, `${f0} · ${f1}`, { taiKhoan: `${ALIAS[TK.tao]} + ${ALIAS[TK.B1]} + ${ALIAS[TK.admin]}` });
});

// ---------- chạy ----------
const argv = process.argv.slice(2);
const ti = argv.indexOf('--tc');
const ORDER = ['QT148', 'QT149', 'QT150', 'QT151', 'QT152', 'QT153', 'QT154', 'QT155', 'QT156', 'QT157'];
const only = ti >= 0 ? argv[ti + 1].split(',').map((s) => s.trim()) : ORDER;
const ds = (await import('./tc-data/index.mjs')).default;
const ten = Object.fromEntries(ds.map((t) => [t.id, t.caseName]));

const admin = await C(TK.admin);
const gate = await api(TK.admin, 'GET', API);
if (!BASE.includes('ubmattran-caobang.ddns.net') || gate.status !== 200) throw new Error(`Cổng môi trường: ${BASE} danh sách QT HTTP ${gate.status}`);
const appPage = await U(TK.admin);
await appPage.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
const bundle = await appPage.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /workflow-config-list/.test(s)) || '');
const appVer = (bundle.match(/_v=(\d+)/) || [])[1] || '?';
console.log(`Cổng môi trường ĐẠT: ${BASE} · bundle _v=${appVer} · run ${runId}`);
for (const u of [TK.tao, TK.B1, TK.B3, TK.B4]) await C(u);

const results = [];
for (const id of only) {
  let r;
  try { r = await CASES[id](); } catch (e) { r = R('Blocked', `Lỗi khi chạy: ${norm(e.message).slice(0, 220)}`, '', { cause: e.cause || 'TOOL' }); }
  r.taiKhoan = r.taiKhoan || ALIAS[TK.admin];
  results.push({ id, ten: ten[id], ...r });
  console.log(`${r.status.padEnd(8)} ${id} ${norm(r.ghiChu).slice(0, 200)}`);
  if (xb.failed) { console.log(`DỪNG: CLEANUP_FAILED ${xb.failed} — báo QA.`); break; }
}
await browser.close();

// ---------- dọn bổ sung + vệ sinh ----------
const sot = made.filter((m) => !xb.cases.some((c) => c.hoSo?.some((x) => x.code === m.code && x.isDeleted)));
const donThem = sot.length ? await donHoSo(sot) : [];
const measured = results.filter((r) => r.status === 'Passed' || r.status === 'Failed' || /Đã quan sát/.test(r.ghiChu));
const hyg = [];
for (let i = 1; i < measured.length; i++) if (measured[i].ghiChu === measured[i - 1].ghiChu) hyg.push(`trùng ${measured[i - 1].id} & ${measured[i].id}`);
for (const r of results) if (r.status === 'Passed' && !r.bangChung) hyg.push(`Passed thiếu bằng chứng ${r.id}`);
const invalidated = hyg.length > 0 || !!xb.failed || donThem.some((x) => !x.isDeleted);
const fingerprint = { url: BASE.replace(/\/$/, ''), commit: sha, appBundle: appVer, from: t0.toISOString(), to: new Date().toISOString(), accounts: Object.values(ALIAS) };
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ runId, fingerprint, mode: 'xuat-ban-ho-so', invalidated, hygiene: hyg, xb: xb.cases, made, donThem, results }, null, 2));
const cnt = (s) => results.filter((r) => r.status === s).length;
const md = `# Báo cáo — MTTQ · Quy trình · nhóm xuất bản + hồ sơ (D-24 g6)
${invalidated ? `\n> ⚠ **INVALIDATED** — ${[xb.failed && `CLEANUP_FAILED ${xb.failed}`, ...hyg].filter(Boolean).join('; ')}. Không đẩy sheet.\n` : ''}
## Dấu vân tay môi trường
- URL: ${fingerprint.url} · commit ${sha} · bundle \`_v=${appVer}\` · ${fingerprint.from} → ${fingerprint.to}
- Tài khoản (alias): ${fingerprint.accounts.join(', ')} · Self-test ${st.pass}/${st.total}
- Kết quả: PASS ${cnt('Passed')} · FAIL ${cnt('Failed')} · BLOCKED ${cnt('Blocked')}

## Giới hạn
- Sửa nháp và xuất bản gửi đúng API màn cấu hình gọi (PUT draft, POST publish), không thao tác trên màn cấu hình — giao diện màn cấu hình đã đo ở QT140–QT143.
- Hồ sơ tạo bằng form Tạo hồ sơ (POST CreateManual) của QA-AT-mttq-xa-a; nút ở chi tiết hồ sơ bấm trên giao diện bằng tài khoản đơn vị đang giữ (B1 ban_tinh · B2 mttq_xa_a · B3 hdnd_xa_a · B4 ubnd_xa_a). QT154 đưa hồ sơ tới B4 bằng API execute-transition của từng đơn vị giữ.

${results.map((r) => `### ${r.id} — ${r.ten}\n- ${r.status}${r.cause ? ` (${r.cause})` : ''}: ${r.ghiChu}\n${r.bangChung ? `- Bằng chứng: \`${r.bangChung.split(' · ').join('` · `')}\`\n` : ''}`).join('\n')}
## Dọn dẹp (D-16 mục 3, D-01/D-02)
| Case | XB trước | XB thử | Trả nháp | Xuất bản lại | XB sau | Phiên bản mới trong lịch sử | Hồ sơ xoá mềm | Kết quả |
|---|---|---|---|---|---|---|---|---|
${xb.cases.map((c) => `| ${c.id} | v${c.pubBefore} | ${c.testPublished ? `v${c.testPublished}` : '—'} | ${c.restored ? 'có' : 'không cần'} | ${c.republished ? `có (${c.bump})` : 'không cần'} | v${c.pubAfter ?? '?'} | ${c.versions.join('; ') || '—'} | ${(c.hoSo || []).map((x) => `${x.code} ${x.isDeleted ? '✓' : '✗'}`).join(', ') || '—'} | ${c.ok ? 'SẠCH' : `CLEANUP_FAILED: ${c.err}`} |`).join('\n')}
${donThem.length ? `\n- Dọn bổ sung: ${donThem.map((x) => `${x.code} ${x.isDeleted ? '✓' : '✗'}`).join(', ')}\n` : ''}`;
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
console.log(`\nPASS ${cnt('Passed')} · FAIL ${cnt('Failed')} · BLOCKED ${cnt('Blocked')} · ${invalidated ? 'INVALIDATED' : 'sạch'} · ${rel(path.join(OUT, 'BATCH-REPORT.md'))}`);
