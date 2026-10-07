// Chạy bộ case Cấu hình quy trình (QT01–QT170) trên UAT — phạm vi CHỈ XEM (QA chọn 2026-10-05).
//   - Case cần sửa bản nháp (Q-MTTQ-121) / xuất bản (Q-MTTQ-122): Blocked, không thao tác.
//   - Case cần lane security: Not test.
//   - Mọi request không phải GET (trừ đăng nhập và signalr) bị chặn ở trình duyệt → không thể lưu nhầm.
//   - Chụp bản nháp QT trước và sau batch qua API GET để chứng minh cấu hình không đổi (R-28, D-02).
// Chạy:   $env:MTTQ_ADMIN_PASS='...'; $env:MTTQ_QA_PASS='...'; node projects/MTTQ/testcases/quy-trinh/chay-wfcfg.mjs [--tc QT01,QT05]
// Ghi sheet sau khi QA xem kết quả: node projects/MTTQ/testcases/quy-trinh/chay-wfcfg.mjs --ghi-sheet projects/MTTQ/results/quy-trinh/<runId>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import ds from './tc-data/index.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(DIR, '../../../..');
const BASE = 'https://ubmattran-caobang.ddns.net';
const SHEET = 'Quy trình';
const API = BASE + '/admin/api/app/process-definition';
const QT_CODES = ['QT_TINH', 'QT_XA'];

const ALIAS = {
  admin: 'admin_A',
  'QA-AT-admin-hdnd': 'admin_hdnd',
  'QA-AT-admin-ubnd': 'admin_ubnd',
  'QA-AT-viewer-tinh': 'viewer_tinh',
  'QA-AT-mttq-xa-a': 'mttq_xa_a',
  'QA-AT-ubnd-xa-a': 'ubnd_xa_a',
  'QA-AT-mttq-tinh': 'mttq_tinh',
  guest: 'chưa đăng nhập',
};

// ---------- tiện ích thuần (có self-test) ----------
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const hasStack = (s) => /stack trace|System\.\w+Exception|NullReference|SqlException|\bat [A-Z][\w.]+\(/.test(String(s));
const isDeniedUrl = (u) => /AccessDenied|\/Account\/Login|httpStatusCode=40[13]/i.test(String(u));
const nfcLower = (s) => norm(s).normalize('NFC').toLocaleLowerCase('vi');
const dupes = (arr) => arr.filter((x, i) => arr.indexOf(x) !== i);
const stripVolatile = (o) => JSON.parse(JSON.stringify(o, (k, v) => (/^(lastModificationTime|concurrencyStamp|extraProperties)$/i.test(k) ? undefined : v)));
const hash = (o) => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16);
// Nội dung cấu hình của bản nháp — bỏ version/revision/status vì mỗi lần Lưu nháp server tự tăng, khôi phục không đưa về được.
// stepActions: server trả thứ tự ngẫu nhiên (mọi dòng sortOrder 0, đo 05/10 bằng lưu không đổi) → so như tập hợp.
const TESTED_CODES = ['QT_TINH', 'QT_XA'];
const DRAFT_KEYS = ['code', 'name', 'description', 'isEntryProcess', 'unitLevelCode', 'isActive', 'steps', 'transitions', 'stepActions', 'handoffsFrom'];
const draftContent = (d) => {
  const o = stripVolatile(Object.fromEntries(DRAFT_KEYS.map((k) => [k, d?.[k] ?? null])));
  if (Array.isArray(o.stepActions)) o.stepActions = o.stepActions.map((x) => JSON.stringify(x)).sort();
  return o;
};
const isDraftPut = (method, url) => method === 'PUT' && /\/api\/app\/process-definition\/draft(\?|$)/.test(url);
// D-16 mục 3: phiên xuất bản chỉ mở thêm đúng hai POST này; discard-draft / restore-seed vẫn chặn.
const isXbPost = (method, url) => method === 'POST' && /\/api\/app\/process-definition\/(publish|compare-with-published)$/.test(url);
const diffCount = (c) => (c?.addedCount ?? NaN) + (c?.removedCount ?? NaN) + (c?.modifiedCount ?? NaN);
// Neo đầu chuỗi: ghi chú được phép trích chuỗi mẫu như một quan sát (vd «còn «Đang tải bước…»=false»).
const SENTINEL = [/^$/, /^Đang tải/i, /^Loading/i, /^\.\.\.$/, /^Đã có lỗi/i, /^Vui lòng thử lại/i];

// Blocked không do quan sát (ACCOUNT/DATA/SCOPE…) là câu cố định của runner — trùng nhau, ngắn là bình thường.
const isMeasured = (r) => r.status === 'Passed' || r.status === 'Failed' || /Đã quan sát/.test(r.ghiChu);

function selfTest() {
  const t = [];
  const eq = (name, got, want) => t.push({ name, ok: JSON.stringify(got) === JSON.stringify(want) });
  eq('norm', norm('  a \n b  '), 'a b');
  eq('hasStack có', hasStack('at Volo.Abp.Foo(Bar x)'), true);
  eq('hasStack không', hasStack('Không tìm thấy quy trình'), false);
  eq('isDeniedUrl login', isDeniedUrl(BASE + '/admin/Account/Login?ReturnUrl=x'), true);
  eq('isDeniedUrl ok', isDeniedUrl(BASE + '/admin/WorkflowConfig'), false);
  eq('dupes', dupes(['a', 'b', 'a']), ['a']);
  eq('stripVolatile', stripVolatile({ a: 1, concurrencyStamp: 'x', b: { lastModificationTime: 2, c: 3 } }), { a: 1, b: { c: 3 } });
  eq('hash ổn định', hash({ a: 1 }) === hash({ a: 1 }), true);
  eq('sentinel', SENTINEL.some((r) => r.test('Đang tải bước…')), true);
  eq('sentinel trích dẫn', SENTINEL.some((r) => r.test('Sau 10s: còn «Đang tải bước…»=false, 11 bước.')), false);
  eq('đo được', isMeasured({ status: 'Blocked', cause: 'ACCOUNT', ghiChu: 'Không đăng nhập được x.' }), false);
  eq('đo được pending', isMeasured({ status: 'Blocked', ghiChu: '[PENDING Q-1] Đã quan sát: a' }), true);
  eq('nội dung nháp bỏ revision', hash(draftContent({ code: 'X', revision: 1, concurrencyStamp: 'a', steps: [1] })) === hash(draftContent({ code: 'X', revision: 9, concurrencyStamp: 'b', steps: [1] })), true);
  eq('nội dung nháp bắt thay đổi', hash(draftContent({ code: 'X', steps: [1] })) === hash(draftContent({ code: 'X', steps: [2] })), false);
  eq('stepActions không phụ thuộc thứ tự', hash(draftContent({ stepActions: [{ a: 1 }, { a: 2 }] })) === hash(draftContent({ stepActions: [{ a: 2 }, { a: 1 }] })), true);
  eq('stepActions bắt mất dòng', hash(draftContent({ stepActions: [{ a: 1 }, { a: 2 }] })) === hash(draftContent({ stepActions: [{ a: 1 }] })), false);
  eq('chỉ cho PUT draft', [isDraftPut('PUT', API + '/draft'), isDraftPut('POST', API + '/publish'), isDraftPut('POST', API + '/discard-draft'), isDraftPut('POST', API + '/restore-seed'), isDraftPut('PUT', API + '/draft/x')], [true, false, false, false, false]);
  eq('phiên XB chỉ cho publish + compare', [isXbPost('POST', API + '/publish'), isXbPost('POST', API + '/compare-with-published'), isXbPost('POST', API + '/discard-draft'), isXbPost('POST', API + '/restore-seed'), isXbPost('GET', API + '/publish'), isXbPost('POST', API + '/publish/x')], [true, true, false, false, false, false]);
  eq('đếm khác biệt', [diffCount({ addedCount: 0, removedCount: 0, modifiedCount: 0 }), Number.isNaN(diffCount(null))], [0, true]);
  return { pass: t.filter((x) => x.ok).length, total: t.length, fail: t.filter((x) => !x.ok).map((x) => x.name) };
}

// ---------- ghi sheet ----------
async function ghiSheetMode(runDir) {
  const { ghiSheet } = await import('../../../../shared/workbook-mau/ghi-sheet.mjs');
  const abs = path.resolve(REPO, runDir);
  const data = JSON.parse(fs.readFileSync(path.join(abs, 'results.json'), 'utf8'));
  if (data.invalidated) throw new Error('Lượt chạy INVALIDATED — không được ghi sheet (E-04).');
  const ti = process.argv.indexOf('--tc');
  if (ti >= 0) { const chon = new Set(process.argv[ti + 1].split(',').map((x) => x.trim())); data.results = data.results.filter((r) => chon.has(r.id)); }
  if (!data.results.length) throw new Error('Không có case nào để ghi sau khi lọc --tc.');
  const moiTruong = `${data.fingerprint.url} · run ${data.runId}`;
  const send = (r) => ghiSheet('ghiKetQua', {
    chucNang: SHEET, id: r.id, trangThai: r.status, moiTruong, taiKhoan: r.taiKhoan || '',
    ghiChu: r.ghiChu, bangChung: r.bangChung || '',
  });
  try {
    await send(data.results[0]);
  } catch (e) {
    if (!/Không có sheet|Không thấy ID/.test(e.message)) throw e;
    throw new Error(`Tab «${SHEET}» chưa có case (${e.message}). Không tự chạy day-sheet.mjs vì định dạng sheet do QA chỉnh tay — hỏi QA trước.`);
  }
  let n = 1;
  const loi = [];
  for (const r of data.results.slice(1)) {
    try { await send(r); n += 1; } catch (e) { loi.push(`${r.id}: ${e.message}`); }
    if (n % 20 === 0) console.log(`  đã ghi ${n}/${data.results.length}`);
  }
  console.log(`✓ Ghi sheet «${SHEET}»: ${n}/${data.results.length}${loi.length ? ' · lỗi ' + loi.length : ''}`);
  if (loi.length) { console.log(loi.join('\n')); process.exitCode = 1; }
}

// ---------- chạy batch ----------
async function runMode(only, { SUA = false, SEC = false, XB = false } = {}) {
  const st = selfTest();
  console.log(`[Casey] Cổng dụng cụ đo: self-test ${st.pass}/${st.total}`);
  if (st.fail.length) throw new Error('Self-test hỏng: ' + st.fail.join(', ') + ' — không chạy batch (E-01a).');
  const PASS = { admin: process.env.MTTQ_ADMIN_PASS, qa: process.env.MTTQ_QA_PASS };
  const TMP_PASS = {}; // mật khẩu tài khoản QA-AUTOTEST sinh trong lượt — chỉ nằm trong bộ nhớ, không in, không ghi file
  const idCleanup = [];
  if (!PASS.admin || !PASS.qa) throw new Error('Thiếu MTTQ_ADMIN_PASS / MTTQ_QA_PASS trong biến môi trường (lấy từ account.md, không ghi vào repo).');

  const { chromium } = process.env.PLAYWRIGHT_DIR ? createRequire(import.meta.url)(process.env.PLAYWRIGHT_DIR) : await import('playwright');
  const now = new Date();
  const pad = (x) => String(x).padStart(2, '0');
  const runId = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}`;
  const OUT = path.join(REPO, 'projects/MTTQ/results/quy-trinh', runId);
  fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
  const rel = (p) => path.relative(path.join(REPO, 'projects/MTTQ'), p).replace(/\\/g, '/');
  const srcFiles = ['uc01-03.mjs', 'uc05.mjs', 'uc06-07.mjs', 'uc08-12.mjs', 'index.mjs', 'chung.mjs'].map((f) => fs.readFileSync(path.join(DIR, 'tc-data', f), 'utf8'));
  const checklistVersion = crypto.createHash('sha256').update(srcFiles.join('\n')).digest('hex').slice(0, 12);
  const sha = execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim();

  const browser = await chromium.launch();
  const sessions = new Map();
  // edit=true: phiên riêng chỉ được thêm PUT …/process-definition/draft (Q-MTTQ-121); xuất bản/xoá nháp/khôi phục seed vẫn bị chặn.
  async function session(user, { edit = false, xb = false } = {}) {
    const key = xb ? `${user}#xb` : edit ? `${user}#sua` : user;
    if (sessions.has(key)) return sessions.get(key);
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'vi-VN' });
    const s = { ctx, user, edit: edit || xb, xb, blocked: [], consoleErr: [], dialogs: [], puts: [], pubReqs: [], ownStamps: new Set() };
    if (xb) edit = true;
    await ctx.route('**/*', (r) => {
      const q = r.request();
      const u = q.url();
      if (edit && isDraftPut(q.method(), u)) return r.continue();
      if (xb && isXbPost(q.method(), u)) { if (/\/publish$/.test(u)) s.pubReqs.push(Date.now()); return r.continue(); }
      if (q.method() !== 'GET' && !/\/Account\/Login|\/signalr-hubs\//i.test(u)) {
        s.blocked.push(`${q.method()} ${u.replace(BASE, '')}`);
        return r.abort();
      }
      return r.continue();
    });
    s.page = await ctx.newPage();
    s.page.on('console', (m) => { if (m.type() === 'error') s.consoleErr.push(norm(m.text()).slice(0, 200)); });
    s.page.on('pageerror', (e) => s.consoleErr.push('pageerror: ' + norm(e.message).slice(0, 200)));
    s.page.on('dialog', async (d) => {
      s.dialogs.push(`${d.type()}: ${norm(d.message())}`);
      if (d.type() === 'beforeunload') await d.accept(); else await d.dismiss();
    });
    if (edit) {
      ctx.on('response', async (res) => {
        if (!isDraftPut(res.request().method(), res.url())) return;
        let j = null; try { j = await res.json(); } catch { /* lỗi không phải JSON */ }
        let code = null; try { code = JSON.parse(res.request().postData() || '{}').code || null; } catch { /* body không phải JSON */ }
        s.puts.push({ status: res.status(), code, at: new Date().toISOString() });
        if (res.ok() && j?.concurrencyStamp) s.ownStamps.add(j.concurrencyStamp);
      });
    }
    if (user !== 'guest') s.loggedIn = await login(s.page, user);
    sessions.set(key, s);
    return s;
  }
  async function login(p, user) {
    await p.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
    await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
    await p.fill('input[name="LoginInput.Password"]', TMP_PASS[user] || (user === 'admin' ? PASS.admin : PASS.qa));
    await Promise.all([
      p.waitForURL((u) => !/\/Account\/Login/i.test(u.toString()), { timeout: 40000 }).catch(() => {}),
      p.click('button[type=submit]'),
    ]);
    return !/\/Account\/Login/i.test(p.url());
  }

  // ---- thao tác màn ----
  async function openList(p) {
    const res = await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('#process-tbody tr', { timeout: 25000 }).catch(() => {});
    await p.waitForTimeout(500);
    return res;
  }
  async function listRows(p) {
    return p.evaluate(() => [...document.querySelectorAll('#process-tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map((td) => td.innerText.replace(/\s+/g, ' ').trim())));
  }
  async function waitSteps(p) {
    await p.waitForSelector('.cfg-step', { timeout: 25000 });
    await p.waitForFunction(() => ![...document.querySelectorAll('body *')].some((e) => e.childElementCount === 0 && /Đang tải bước/.test(e.textContent) && e.offsetParent && !e.closest('.modal')), null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(400);
  }
  async function openEdit(p, code) {
    await openList(p);
    await p.locator('#process-tbody tr', { hasText: code }).getByRole('link', { name: 'Sửa' }).click();
    await waitSteps(p);
  }
  async function steps(p) {
    return p.evaluate(() => [...document.querySelectorAll('.cfg-step')].map((b) => ({
      num: (b.querySelector('.cfg-step-num')?.innerText || '').trim(),
      name: (b.querySelector('.cfg-step-name')?.innerText || b.innerText).replace(/\s+/g, ' ').trim(),
    })));
  }
  async function pickStep(p, n) {
    await p.locator('.cfg-step').nth(n - 1).click();
    await p.waitForTimeout(450);
  }
  async function form(p) {
    return p.evaluate(() => {
      const g = (id) => document.getElementById(id);
      const sel = (id) => (g(id) ? (g(id).selectedOptions[0]?.text || '').replace(/\s+/g, ' ').trim() : null);
      const lab = (e) => ((e.closest('.form-check') || e.parentElement)?.innerText || '').replace(/\s+/g, ' ').trim();
      const flags = {};
      for (const e of document.querySelectorAll('input[type=checkbox][id^="f-action-"]')) flags[e.id] = { on: e.checked, dis: e.disabled, label: lab(e) };
      const cs = g('f-classify-status');
      return {
        name: g('f-name')?.value, nameLocked: !!(g('f-name')?.readOnly || g('f-name')?.disabled),
        status: sel('f-status'), primary: sel('f-primary-handler'), level: sel('f-handler-level'),
        classify: sel('f-classify-status'), classifyHint: cs ? (cs.closest('.col, .mb-2, .mb-3, div')?.parentElement?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300) : null,
        classifyVisible: !!cs?.offsetParent,
        write: sel('f-write-status'), writeVisible: !!g('f-write-status')?.offsetParent,
        writeLabel: g('f-write-status') ? (g('f-write-status').closest('div')?.parentElement?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200) : null,
        cross: g('f-cross')?.checked, flags,
      };
    });
  }
  async function sla(p) {
    await p.locator('.cfg-view-tab', { hasText: 'SLA' }).click();
    await p.waitForTimeout(400);
    const v = await p.evaluate(() => {
      const g = (id) => document.getElementById(id);
      return {
        on: g('f-sla')?.checked, days: g('f-sla-days')?.value, warn: g('f-sla-warn')?.value,
        daysDis: g('f-sla-days')?.disabled, daysShown: !!g('f-sla-days')?.offsetParent, warnShown: !!g('f-sla-warn')?.offsetParent,
      };
    });
    return v;
  }
  async function designTab(p) {
    await p.locator('.cfg-view-tab', { hasText: 'Bước' }).click();
    await p.waitForTimeout(300);
  }
  async function trRows(p) {
    return p.evaluate(() => ({
      rows: [...document.querySelectorAll('#transition-list .cfg-action-row')].map((li) => li.innerText.replace(/\s+/g, ' ').trim()),
      empty: (document.querySelector('#transition-list .cfg-action-empty')?.innerText || '').trim(),
    }));
  }
  async function openAdd(p) {
    await p.click('#btn-add-transition');
    await p.waitForSelector('#modal-add-transition.show', { timeout: 6000 });
    await p.waitForTimeout(450);
  }
  async function modal(p) {
    return p.evaluate(() => {
      const g = (id) => document.getElementById(id);
      const to = g('tr-to');
      return {
        name: g('tr-name')?.value, ph: g('tr-name')?.placeholder, nameEditable: !!g('tr-name') && !g('tr-name').readOnly && !g('tr-name').disabled,
        to: to ? (to.selectedOptions[0]?.text || '').trim() : null,
        toOptions: to ? [...to.options].map((o) => ({ v: o.value, t: o.text.replace(/\s+/g, ' ').trim() })) : [],
        color: g('tr-color')?.value, note: g('tr-requires-note')?.checked,
        active: document.activeElement ? `${document.activeElement.tagName}#${document.activeElement.id}` : '',
      };
    });
  }
  async function dismissSwal(p) {
    const btn = p.locator('.swal2-container .swal2-confirm');
    if (await btn.count() && await btn.first().isVisible()) { await btn.first().click().catch(() => {}); await p.waitForTimeout(400); }
  }
  async function closeModal(p) {
    await dismissSwal(p);
    if (await p.locator('#modal-add-transition.show').count()) {
      await p.locator('#modal-add-transition').getByRole('button', { name: 'Hủy' }).click().catch(() => p.keyboard.press('Escape'));
      await p.waitForSelector('#modal-add-transition.show', { state: 'detached', timeout: 4000 }).catch(() => {});
      await p.waitForTimeout(300);
    }
  }
  async function addTransition(p, name, toIdx = 1) {
    await openAdd(p);
    await p.fill('#tr-name', name);
    const opts = await p.locator('#tr-to option').count();
    if (opts > toIdx) await p.selectOption('#tr-to', { index: toIdx });
    await p.click('#btn-transition-confirm');
    await p.waitForTimeout(500);
    const still = await p.locator('#modal-add-transition.show').count();
    if (still) { const m = await popupText(p); await closeModal(p); return { ok: false, msg: m }; }
    return { ok: true };
  }
  async function rowAction(p, text, action) {
    const row = typeof text === 'number'
      ? p.locator('#transition-list .cfg-action-row').nth(text)
      : p.locator('#transition-list .cfg-action-row', { hasText: text }).first();
    const toggle = row.locator('.cfg-row-menu-toggle');
    if (await toggle.count()) { await toggle.click(); await p.waitForTimeout(250); }
    const inMenu = p.locator('.dropdown-menu.show').getByText(action, { exact: false }).first();
    if (await inMenu.count()) await inMenu.click();
    else await row.locator('.cfg-action-actions').getByText(action, { exact: false }).first().click();
    await p.waitForTimeout(450);
  }
  async function popupText(p) {
    return p.evaluate(() => {
      const els = [...document.querySelectorAll('.swal2-popup, .swal-modal, .abp-message, .toast, [class*="toast"]:not([class*="container"]), [role="alert"], .alert-danger, .invalid-feedback')]
        .filter((e) => e.offsetParent || getComputedStyle(e).position === 'fixed');
      const leaf = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
      return [...new Set(leaf.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean))].join(' | ');
    });
  }
  async function dismissPopup(p) {
    const b = p.locator('.swal2-popup button, .swal-modal button').filter({ hasText: /OK|Đóng|Hủy|Cancel/ }).first();
    if (await b.count()) await b.click().catch(() => {});
  }
  async function shot(p, id, name) {
    const dir = path.join(OUT, 'evidence', id);
    fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, `${id}__${name}.png`);
    await p.addStyleTag({ content: '.cfg-history-meta span:nth-child(2){filter:blur(6px)!important}' }).catch(() => {});
    await p.screenshot({ path: f });
    return rel(f);
  }
  async function apiGet(p, url) {
    const r = await p.request.get(url);
    let j = null;
    try { j = await r.json(); } catch { /* không phải JSON */ }
    return { status: r.status(), j };
  }
  async function snapshotDrafts(p) {
    const list = await apiGet(p, API);
    const out = { list: (list.j?.items || []).map((x) => `${x.code}|d${x.draftVersion}.${x.draftRevision}|p${x.publishedVersion}.${x.publishedRevision}|act${x.isActive}|entry${x.isEntryProcess}`), drafts: {} };
    for (const x of list.j?.items || []) {
      const d = await apiGet(p, `${API}/draft?code=${encodeURIComponent(x.code)}`);
      out.drafts[x.code] = { status: d.status, hash: d.j ? hash(draftContent(d.j)) : null };
    }
    return out;
  }

  // ---- sửa bản nháp: chụp → chạy → khôi phục bằng API → đọc lại (Q-MTTQ-121, D-01/D-02) ----
  const sua = { cases: [], failed: null };
  async function draftGet(p, code) {
    const r = await apiGet(p, `${API}/draft?code=${encodeURIComponent(code)}`);
    if (r.status !== 200 || !r.j) throw new Error(`GET draft ${code} HTTP ${r.status}`);
    return r.j;
  }
  async function draftPut(p, body) {
    return p.evaluate(async ({ url, body }) => {
      const tok = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');
      const r = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json', RequestVerificationToken: tok, 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify(body) });
      let j = null; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    }, { url: `${API}/draft`, body });
  }
  async function withDraft(id, code, fn) {
    if (sua.failed) return R('Blocked', `Không chạy: khôi phục bản nháp ở case trước thất bại (${sua.failed}).`, '', { cause: 'CLEANUP_FAILED' });
    const s = await session('admin', { edit: true }); const p = s.page;
    if (!s.loggedIn) return R('Blocked', 'Phiên sửa: admin không đăng nhập được.', '', { cause: 'ACCOUNT' });
    await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
    const snap = await draftGet(p, code);
    const dDir = path.join(OUT, 'drafts'); fs.mkdirSync(dDir, { recursive: true });
    fs.writeFileSync(path.join(dDir, `${id}__${code}__truoc.json`), JSON.stringify(snap, null, 1));
    s.ownStamps = new Set([snap.concurrencyStamp]);
    const put0 = s.puts.length;
    let r;
    try { r = await fn(s, snap); } catch (e) {
      r = R('Blocked', `Lỗi khi chạy: ${norm(e.message).slice(0, 220)}`, '', { cause: 'TOOL' });
      const eDir = path.join(OUT, 'evidence', id); fs.mkdirSync(eDir, { recursive: true });
      const html = await p.evaluate(() => [...document.querySelectorAll('.modal.show, .swal2-container, .modal-backdrop, .blockUI, .abp-block-area')].map((x) => `${x.tagName}#${x.id}.${x.className}: ${x.innerText?.slice(0, 300)}`).join('\n')).catch((x) => `evaluate lỗi: ${x.message}`);
      fs.writeFileSync(path.join(eDir, `${id}__loi.txt`), `${e.stack}\n\n--- lớp phủ đang mở ---\n${html}\n\n--- dialog ---\n${s.dialogs.join('\n')}`);
      try { r.bangChung = await shot(p, id, 'loi'); } catch (x) { fs.appendFileSync(path.join(eDir, `${id}__loi.txt`), `\n\nchụp ảnh lỗi: ${x.message}`); }
    }
    const rec = { id, code, revBefore: `${snap.version}.${snap.revision}`, saves: s.puts.length - put0, restored: false };
    try {
      for (const x of s.ctx.pages()) if (x !== p) await x.close().catch(() => {});
      await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
      if (/\/Account\/Login/i.test(p.url()) && !(await login(p, 'admin'))) throw new Error('không đăng nhập lại được để khôi phục');
      if (!/\/admin\/WorkflowConfig/i.test(p.url())) await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
      let cur = await draftGet(p, code);
      if (hash(draftContent(cur)) !== hash(draftContent(snap))) {
        if (!s.ownStamps.has(cur.concurrencyStamp)) throw new Error(`bản nháp ${code} có thay đổi không phải của lượt chạy (concurrencyStamp lạ) — không ghi đè`);
        const body = { ...Object.fromEntries(DRAFT_KEYS.map((k) => [k, snap[k]])), concurrencyStamp: cur.concurrencyStamp, version: cur.version };
        const put = await draftPut(p, body);
        if (put.status !== 200) throw new Error(`PUT khôi phục HTTP ${put.status} ${norm(put.j?.error?.message || '')}`);
        cur = await draftGet(p, code);
        if (hash(draftContent(cur)) !== hash(draftContent(snap))) throw new Error('đọc lại sau khôi phục vẫn khác bản gốc');
        rec.restored = true;
      }
      rec.revAfter = `${cur.version}.${cur.revision}`;
      fs.writeFileSync(path.join(dDir, `${id}__${code}__sau.json`), JSON.stringify(cur, null, 1));
      rec.ok = true;
    } catch (e) {
      rec.ok = false; rec.err = e.message; sua.failed = `${id}: ${e.message}`;
      r = { ...r, ghiChu: `${r.ghiChu} · CLEANUP_FAILED: ${e.message}`, cleanupFailed: true };
    }
    sua.cases.push(rec);
    return r;
  }

  // ---- xuất bản: tiền kiểm nháp = bản XB → chụp → chạy → trả nháp về ảnh chụp + xuất bản lại → đọc lại (D-16 mục 3) ----
  const xb = { cases: [], failed: null };
  async function apiSend(p, method, url, body) {
    return p.evaluate(async ({ method, url, body }) => {
      const tok = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json', RequestVerificationToken: tok, 'X-Requested-With': 'XMLHttpRequest' }, body: body ? JSON.stringify(body) : undefined });
      const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* không phải JSON */ }
      return { status: r.status, j, t: t.slice(0, 300) };
    }, { method, url, body });
  }
  async function compareNow(p, code) {
    const d = await draftGet(p, code);
    const r = await apiSend(p, 'POST', `${API}/compare-with-published`, { code: d.code, name: d.name, description: d.description, isEntryProcess: d.isEntryProcess, unitLevelCode: d.unitLevelCode, isActive: d.isActive, version: d.version, steps: d.steps, transitions: d.transitions, stepActions: d.stepActions });
    if (r.status !== 200) throw new Error(`compare-with-published ${code} HTTP ${r.status}`);
    return { n: diffCount(r.j), headline: r.j.headline, from: `v${r.j.fromVersion}.${r.j.fromRevision}` };
  }
  async function history(p, code) {
    const r = await apiGet(p, `${API}/version-history?code=${encodeURIComponent(code)}`);
    if (r.status !== 200) throw new Error(`version-history ${code} HTTP ${r.status}`);
    return (r.j.items || []).map((x) => ({ v: `${x.version}.${x.revision}`, label: x.versionLabel, status: x.status, at: x.publishedAt, by: x.publishedByName, note: x.changeNote }));
  }
  async function withPublish(id, code, fn) {
    if (xb.failed) return R('Blocked', `Không chạy: hoàn nguyên xuất bản ở case trước thất bại (${xb.failed}).`, '', { cause: 'CLEANUP_FAILED' });
    const s = await session('admin', { xb: true }); const p = s.page;
    if (!s.loggedIn) return R('Blocked', 'Phiên xuất bản: admin không đăng nhập được.', '', { cause: 'ACCOUNT' });
    await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
    const snap = await draftGet(p, code);
    const c0 = await compareNow(p, code);
    if (c0.n !== 0) return R('Blocked', `Bản nháp ${code} đang khác bản đã xuất bản (${c0.n} khác biệt, ${c0.headline}) — không xuất bản để khỏi đẩy thay đổi chưa duyệt của người khác lên.`, '', { cause: 'DATA' });
    const h0 = await history(p, code);
    const dDir = path.join(OUT, 'drafts'); fs.mkdirSync(dDir, { recursive: true });
    fs.writeFileSync(path.join(dDir, `${id}__${code}__truoc.json`), JSON.stringify({ draft: snap, history: h0 }, null, 1));
    const rec = { id, code, pubBefore: h0[0]?.v, hBefore: h0.length, restored: false, versions: [] };
    let r;
    try { r = await fn(s, snap, h0); } catch (e) {
      r = R('Blocked', `Lỗi khi chạy: ${norm(e.message).slice(0, 220)}`, '', { cause: 'TOOL' });
      try { r.bangChung = await shot(p, id, 'loi'); } catch { /* bỏ qua */ }
    }
    try {
      for (const x of s.ctx.pages()) if (x !== p) await x.close().catch(() => {});
      await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
      if (/\/Account\/Login/i.test(p.url()) && !(await login(p, 'admin'))) throw new Error('không đăng nhập lại được để hoàn nguyên');
      if (!/\/admin\/WorkflowConfig/i.test(p.url())) await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
      let cur = await draftGet(p, code);
      if (hash(draftContent(cur)) !== hash(draftContent(snap))) {
        const put = await draftPut(p, { ...Object.fromEntries(DRAFT_KEYS.map((k) => [k, snap[k]])), concurrencyStamp: cur.concurrencyStamp, version: cur.version });
        if (put.status !== 200) throw new Error(`PUT trả nháp HTTP ${put.status} ${norm(put.j?.error?.message || '')}`);
        cur = await draftGet(p, code);
        if (hash(draftContent(cur)) !== hash(draftContent(snap))) throw new Error('đọc lại nháp sau khi trả vẫn khác ảnh chụp');
        rec.restored = true;
      }
      const h1 = await history(p, code);
      rec.testPublished = h1.length - h0.length;
      if ((await compareNow(p, code)).n !== 0) {
        const note = `QA-AUTOTEST hoàn nguyên sau ${id} — nội dung về v${h0[0]?.v}`;
        let pub = await apiSend(p, 'POST', `${API}/publish`, { code, changeNote: note, bump: 'None', concurrencyStamp: cur.concurrencyStamp });
        rec.bump = 'None';
        if (pub.status !== 200) { cur = await draftGet(p, code); pub = await apiSend(p, 'POST', `${API}/publish`, { code, changeNote: note, bump: 'Minor', concurrencyStamp: cur.concurrencyStamp }); rec.bump = `Minor (None: lỗi)`; }
        if (pub.status !== 200) throw new Error(`xuất bản lại bản cũ HTTP ${pub.status} ${norm(pub.j?.error?.message || pub.t)}`);
        rec.republished = true;
      }
      cur = await draftGet(p, code);
      const c2 = await compareNow(p, code);
      const h2 = await history(p, code);
      rec.versions = h2.slice(0, h2.length - h0.length).map((x) => `${x.label || x.v} (${x.note || '—'})`);
      rec.pubAfter = h2[0]?.v;
      if (c2.n !== 0) throw new Error(`sau hoàn nguyên bản XB mới nhất vẫn khác ảnh chụp ${c2.n} chỗ`);
      if (hash(draftContent(cur)) !== hash(draftContent(snap))) throw new Error('sau xuất bản lại, nội dung nháp khác ảnh chụp');
      fs.writeFileSync(path.join(dDir, `${id}__${code}__sau.json`), JSON.stringify({ draft: cur, history: h2 }, null, 1));
      rec.ok = true;
    } catch (e) {
      rec.ok = false; rec.err = e.message; xb.failed = `${id}: ${e.message}`;
      r = { ...r, ghiChu: `${r.ghiChu} · CLEANUP_FAILED: ${e.message}`, cleanupFailed: true };
    }
    xb.cases.push(rec);
    return r;
  }
  async function publishUI(p, s, mode = 'click') {
    await dismissSwal(p);
    const n0 = s.pubReqs.length;
    const res = []; const all = [];
    const onRes = async (x) => {
      if (!/\/process-definition/.test(x.url())) return;
      if (x.request().method() === 'POST' && /\/process-definition\/publish$/.test(x.url())) res.push(x.status());
      if (x.request().method() === 'GET') return;
      let err = ''; try { err = norm((await x.json())?.error?.message || ''); } catch { /* không phải JSON */ }
      all.push(`${x.request().method()} ${x.url().replace(API, '')} → ${x.status()}${err ? ` «${err.slice(0, 120)}»` : ''}`);
    };
    p.on('response', onRes);
    await p.click('#btn-publish');
    await p.waitForSelector('#modal-publish.show', { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const modal = await p.evaluate(() => {
      const m = document.querySelector('#modal-publish.show');
      const g = (x) => document.getElementById(x)?.innerText.trim() || '';
      return { shown: !!m, title: m?.querySelector('.modal-title')?.innerText.trim() || '', warn: g('publish-warn'), bump: document.querySelector('input[name="publish-bump"]:checked')?.value || '', prev: { none: g('publish-preview-none'), minor: g('publish-preview-minor'), major: g('publish-preview-major') }, hint: g('publish-bump-hint') };
    });
    let fModal = '';
    // Mức «Bản lớn» (UI tự chọn khi đổi tên bước) bắt buộc ghi chú (lượt 202610061610).
    if (modal.shown && mode !== 'cancel') await p.fill('#publish-note', `QA-AUTOTEST ${s.curId} ${runId}`).catch(() => {});
    if (modal.shown) fModal = await shot(p, s.curId, 'hop-xac-nhan');
    if (mode === 'cancel') await p.click('#modal-publish .modal-footer .btn-secondary').catch(() => {});
    else if (mode === 'dblclick') await p.dblclick('#btn-publish-confirm').catch(() => {});
    else await p.click('#btn-publish-confirm').catch(() => {});
    await p.waitForTimeout(mode === 'cancel' ? 1200 : 5000);
    const msg = await popupText(p);
    const closed = !(await p.locator('#modal-publish.show').count());
    p.off('response', onRes);
    return { modal, fModal, sent: s.pubReqs.length - n0, res, all, s5: all.some((a) => / → 5\d\d/.test(a)), loiNoiBo: /lỗi nội bộ/i.test(msg), msg, closed };
  }
  const pubTxt = (x) => `Hộp «${x.modal.title}» hiện=${x.modal.shown}, dòng nhắc «${x.modal.warn}», mức mặc định ${x.modal.bump} (Giữ ${x.modal.prev.none} · Tăng nhỏ ${x.modal.prev.minor} · Bản lớn ${x.modal.prev.major}). Request xuất bản gửi ${x.sent} lần, HTTP ${x.res.join(',') || '—'}; mọi request ghi tới API quy trình lúc thao tác: ${x.all.join(' · ') || 'không'}; thông báo «${x.msg || 'không'}»; hộp đã đóng=${x.closed}`;
  async function saveDraft(p) {
    await dismissSwal(p);
    const wait = p.waitForResponse((res) => isDraftPut(res.request().method(), res.url()), { timeout: 15000 }).catch(() => null);
    await p.click('#btn-save');
    const res = await wait;
    await p.waitForTimeout(900);
    const msg = await popupText(p);
    let body = ''; try { body = res ? await res.text() : ''; } catch { /* bỏ qua */ }
    let err = ''; try { err = JSON.parse(body)?.error?.message || ''; } catch { /* bỏ qua */ }
    return { sent: !!res, status: res?.status() ?? null, ok: !!res && res.ok(), msg, err: norm(err), stack: hasStack(body), s5: (res?.status() ?? 0) >= 500 };
  }
  const saveTxt = (v) => `Lưu nháp: ${v.sent ? `HTTP ${v.status}` : 'không gửi request'}${v.msg ? `, thông báo «${v.msg.slice(0, 160)}»` : ''}${v.err ? `, lỗi server «${v.err.slice(0, 160)}»` : ''}`;
  async function menuHasItem(p) {
    return p.evaluate(() => [...document.querySelectorAll('a[href*="WorkflowConfig"]')].some((a) => a.offsetParent && !a.closest('#process-tbody')));
  }
  async function accessCheck(p, url) {
    const res = await p.goto(url, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await p.waitForTimeout(2500);
    const body = await p.locator('body').innerText().catch(() => '');
    const rows = await p.locator('#process-tbody tr').count();
    const stepsN = await p.locator('.cfg-step').count();
    return { status: res?.status(), url: p.url().replace(BASE, ''), denied: res?.status() === 403 || isDeniedUrl(p.url()) || /không có quyền|AccessDenied|bị từ chối|Forbidden/i.test(body), rows, stepsN, body: norm(body).slice(0, 160) };
  }

  // ---- chấm ----
  const R = (status, ghiChu, bangChung = '', extra = {}) => ({ status, ghiChu: norm(ghiChu), bangChung, ...extra });
  const P = (cond, ghiChu, bangChung, extra) => R(cond ? 'Passed' : 'Failed', ghiChu, bangChung, extra);
  const PEND = (q, ghiChu, bangChung, floorOk = true) => (floorOk
    ? R('Blocked', `[PENDING ${q}] Đã quan sát: ${ghiChu}. Chờ đáp án, không chấm.`, bangChung, { cause: 'SPEC' })
    : R('Failed', `[PENDING ${q}] Vi phạm sàn R-28 (5xx/stack/đổi cấu hình). ${ghiChu}`, bangChung));
  const DRIFT = (ghiChu, bangChung) => R('Blocked', `Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). ${ghiChu}`, bangChung, { cause: 'SPEC', drift: true });

  const ctxShared = {};
  const C = {};

  C.QT01 = async () => {
    const s = await session('admin'); const p = s.page;
    const res = await openList(p);
    const rows = await listRows(p);
    const f = await shot(p, 'QT01', 'luoi');
    const codes = rows.map((r) => r[0]);
    const t = rows.find((r) => r[0] === 'QT_TINH'); const x = rows.find((r) => r[0] === 'QT_XA');
    const core = res?.status() === 200 && !isDeniedUrl(p.url()) && t && x && t[2] === 'TINH' && x[2] === 'XA' && t[1] === 'Quy trình cấp tỉnh' && x[1] === 'Quy trình cấp xã / phường';
    const nhan = rows.map((r) => `${r[0]} nháp ${r[3]} / XB ${r[4]}`).join('; ');
    if (!core) return R('Failed', `Lưới: ${rows.map((r) => r.slice(0, 5).join(' | ')).join(' ; ')}`, f);
    const coNhan = [t, x].every((r) => r[3] && r[4]);
    const khac = codes.filter((c) => c !== 'QT_TINH' && c !== 'QT_XA');
    return P(coNhan, `QT_TINH, QT_XA đúng tên, cấp. ${rows.length} dòng. Nhãn: ${nhan}. Dòng khác QT_TINH/QT_XA: ${khac.join(', ') || 'không'} (ghi nhận, Q-MTTQ-120)`, f);
  };
  C.QT02 = async () => {
    const s = await session('admin'); const p = s.page;
    await openList(p);
    const v = await p.evaluate(() => ({
      tab: document.title, h: document.querySelector('.card-header h2, h1, h2')?.innerText.trim(),
      bc: [...document.querySelectorAll('.breadcrumb, nav[aria-label*="breadcrumb" i]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' / '),
      menu: [...document.querySelectorAll('a[href$="/WorkflowConfig"]')].filter((a) => a.offsetParent).map((a) => ({ t: a.innerText.trim(), act: a.classList.contains('active') || !!a.closest('.active, .selected, .mm-active') || a.getAttribute('aria-current') === 'page' })),
    }));
    const f = await shot(p, 'QT02', 'tieu-de');
    const menuAct = v.menu.some((m) => m.act);
    const ok = /quy trình/i.test(v.tab) && /quy trình/i.test(v.h || '') && menuAct;
    return P(ok, `Tab «${v.tab}». Tiêu đề màn «${v.h}». Breadcrumb «${v.bc || '(không có)'}». Menu ${JSON.stringify(v.menu)}`, f);
  };
  C.QT03 = async () => {
    const s = await session('admin'); const p = s.page;
    await openList(p);
    await p.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => {});
    const seq = [];
    const desc = () => p.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null;
      const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
      const vis = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none');
      return { k: `${e.tagName}#${e.id}|${(e.innerText || e.value || e.getAttribute('aria-label') || '').trim().slice(0, 20)}`, x: Math.round(r.left), y: Math.round(r.top + window.scrollY), vis };
    });
    for (let i = 0; i < 25; i++) { await p.keyboard.press('Tab'); seq.push(await desc()); }
    const back = [];
    for (let i = 0; i < 24; i++) { await p.keyboard.press('Shift+Tab'); back.push(await desc()); }
    const fwd = seq.filter(Boolean);
    const revOk = JSON.stringify(back.filter(Boolean).map((d) => d.k)) === JSON.stringify(fwd.slice(0, -1).reverse().map((d) => d.k));
    const noFocus = fwd.filter((d) => !d.vis).map((d) => d.k);
    const inv = [];
    for (let i = 1; i < fwd.length; i++) if (fwd[i].y < fwd[i - 1].y - 10 && Math.abs(fwd[i].x - fwd[i - 1].x) < 300) inv.push(`${fwd[i - 1].k} → ${fwd[i].k}`);
    const f1 = await shot(p, 'QT03', 'tab-danh-sach');
    await openEdit(p, 'QT_TINH'); await pickStep(p, 1);
    const before = await p.$eval('#f-primary-handler', (e) => e.value);
    await p.focus('#f-primary-handler');
    await p.keyboard.press('ArrowDown');
    const after = await p.$eval('#f-primary-handler', (e) => e.value);
    await p.keyboard.press('Escape');
    const afterEsc = await p.$eval('#f-primary-handler', (e) => e.value);
    const f2 = await shot(p, 'QT03', 'ban-phim-droplist');
    const kb = before !== after && after === afterEsc;
    const ok = revOk && !noFocus.length && !inv.length && kb;
    return P(ok, `Tab ${fwd.length} điểm dừng; Shift+Tab ngược đúng=${revOk}; không thấy viền focus: ${noFocus.join(', ') || 'không'}; lùi thứ tự trên-dưới: ${inv.join('; ') || 'không'}. Droplist Loại xử lý chính: focus + ↓ đổi «${before}»→«${after}», Esc giữ «${afterEsc}». Không đo được popup native (headless). Không lưu.`, `${f1} · ${f2}`);
  };
  C.QT04 = async () => {
    const s = await session('admin'); const p = s.page;
    const out = []; const shots = [];
    for (const [z, w, h] of [[50, 3200, 2000], [200, 800, 500], [100, 1600, 1000]]) {
      await p.setViewportSize({ width: w, height: h });
      await openList(p);
      const m = await p.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const btn = document.getElementById('btn-new-process')?.getBoundingClientRect();
        const wrap = document.querySelector('.table-responsive');
        const clipped = [...document.querySelectorAll('#process-tbody td, thead th')].filter((td) => td.scrollWidth > td.clientWidth + 1 && getComputedStyle(td).overflow !== 'visible').length;
        const edits = [...document.querySelectorAll('#process-tbody a')].map((a) => a.getBoundingClientRect());
        const wr = wrap?.getBoundingClientRect();
        const editsReach = edits.every((r) => r.width > 0 && (r.right <= vw + 1 || (wrap && wrap.scrollWidth > wrap.clientWidth)));
        const h2 = document.querySelector('.card-header h2')?.getBoundingClientRect();
        const overlap = h2 && btn && !(h2.right <= btn.left || btn.right <= h2.left || h2.bottom <= btn.top || btn.bottom <= h2.top);
        return { btnIn: !!btn && btn.width > 0 && btn.right <= vw + 1, clipped, editsReach, scrollX: wrap ? wrap.scrollWidth > wrap.clientWidth : false, overlap: !!overlap, wrapRight: wr ? Math.round(wr.right) : null, vw };
      });
      shots.push(await shot(p, 'QT04', `zoom-${z}`));
      out.push({ z, ...m });
    }
    await p.setViewportSize({ width: 1600, height: 1000 });
    const ok = out.every((m) => m.btnIn && m.clipped === 0 && m.editsReach && !m.overlap);
    return P(ok, `Giả lập zoom bằng kích thước viewport CSS (50%=3200px, 200%=800px). ${out.map((m) => `${m.z}%: nút Thêm trong khung=${m.btnIn}, ô bị cắt chữ=${m.clipped}, nút Sửa với tới được=${m.editsReach}, cuộn ngang=${m.scrollX}, tiêu đề đè nút=${m.overlap}`).join(' · ')}`, shots.join(' · '));
  };
  C.QT05 = async () => {
    const s = await session('admin'); const p = s.page;
    const res = await p.goto(BASE + '/admin/WorkflowConfig/Edit/KHONG_TON_TAI', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(4000);
    const body = await p.locator('body').innerText();
    const v = await p.evaluate(() => ({
      back: [...document.querySelectorAll('main a, .lpx-content a, .card a, .swal2-popup a, .swal2-popup button')].filter((a) => a.offsetParent && /Danh sách|Quay lại|Về danh sách/i.test(a.innerText)).map((a) => a.innerText.trim()),
      saveOn: !!document.getElementById('btn-save') && !!document.getElementById('btn-save').offsetParent && !document.getElementById('btn-save').disabled,
      steps: document.querySelectorAll('.cfg-step').length,
    }));
    const pop = await popupText(p);
    const f = await shot(p, 'QT05', 'khong-ton-tai');
    const vi = /không tìm thấy|không tồn tại/i.test(body + pop);
    const ok = vi && v.back.length > 0 && !hasStack(body) && !v.saveOn;
    return P(ok, `HTTP ${res?.status()}, URL ${p.url().replace(BASE, '')}. Câu tiếng Việt «không tìm thấy/không tồn tại»=${vi}. Popup: «${pop || 'không'}». Đường về danh sách: ${v.back.join(', ') || 'không'}. Stack=${hasStack(body)}. Nút Lưu nháp bấm được=${v.saveOn}. Số bước hiện=${v.steps}.`, f);
  };
  C.QT06 = async () => {
    const s = await session('admin'); const p = s.page;
    await openList(p);
    const a = await listRows(p);
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector('#process-tbody tr', { timeout: 25000 }); await p.waitForTimeout(600);
    const b = await listRows(p);
    const pop = await popupText(p);
    const f = await shot(p, 'QT06', 'sau-f5');
    const same = JSON.stringify(a) === JSON.stringify(b);
    return P(same && !pop, `Trước: ${a.map((r) => r.slice(0, 5).join('|')).join(' ; ')}. Sau F5 giống=${same}. Thông báo: «${pop || 'không'}».`, f);
  };
  C.QT07 = async () => {
    const s = await session('admin'); const p = s.page;
    await openList(p);
    const head = await p.evaluate(() => [...document.querySelectorAll('table thead th')].map((th) => th.innerText.trim()));
    const f = await shot(p, 'QT07', 'cot');
    const chuan = ['MÃ QUY TRÌNH', 'TÊN QUY TRÌNH', 'CẤP ĐƠN VỊ', 'BẢN NHÁP', 'ĐÃ XB', 'ĐẦU VÀO', 'ĐANG HOẠT ĐỘNG', 'HỆ THỐNG', 'THAO TÁC'];
    const thuc = head.map((h) => h.toUpperCase());
    return P(JSON.stringify(thuc) === JSON.stringify(chuan), `Cột: ${head.join(' | ')} (chuẩn D-15: ${chuan.join(' | ')})`, f);
  };
  C.QT08 = async () => {
    const s = await session('admin'); const p = s.page;
    await openList(p);
    const rows = await listRows(p);
    const head = await p.evaluate(() => [...document.querySelectorAll('table thead th')].map((th) => th.innerText.trim()));
    const f = await shot(p, 'QT08', 'nhan-phien-ban');
    const pick = QT_CODES.map((c) => rows.find((r) => r[0] === c));
    const ok = pick.every((r) => r && /^v\d/.test(r[4]) && /^v\d/.test(r[3]));
    ctxShared.N0 = Object.fromEntries(rows.map((r) => [r[0], r[3]]));
    return P(ok, `Nhãn hiện ở 2 cột «${head[3]}» và «${head[4]}» (không còn dạng chữ «BẢN NHÁP v…»/«ĐÃ XUẤT BẢN v…»). ${pick.map((r) => r ? `${r[0]}: nháp ${r[3]}, XB ${r[4]}` : 'thiếu').join('; ')}. N0 = ${JSON.stringify(ctxShared.N0)}.`, f);
  };
  async function stepTable(code, id) {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, code);
    const st = await steps(p);
    const tbl = [];
    for (let i = 1; i <= st.length; i++) { await pickStep(p, i); const fm = await form(p); tbl.push({ n: i, ten: st[i - 1].name, xuLy: fm.primary, trangThai: fm.status }); }
    await pickStep(p, 1);
    const f = await shot(p, id, 'danh-sach-buoc');
    return { st, tbl, f };
  }
  C.QT09 = async () => {
    const { st, tbl, f } = await stepTable('QT_TINH', 'QT09');
    ctxShared.TINH = tbl;
    const ok = st.length > 0 && st.every((x) => x.name);
    return P(ok, `QT_TINH ${st.length} bước (baseline 6, lệch do D-09 — ghi nhận): ${tbl.map((r) => `B${r.n} ${r.ten} → ${r.xuLy}`).join(' · ')}`, f);
  };
  C.QT10 = async () => {
    const { st, tbl, f } = await stepTable('QT_XA', 'QT10');
    ctxShared.XA = tbl;
    const ok = st.length > 0 && st.every((x) => x.name);
    return P(ok, `QT_XA ${st.length} bước (baseline 4): ${tbl.map((r) => `B${r.n} ${r.ten} → ${r.xuLy}`).join(' · ')}`, f);
  };
  C.QT11 = async () => {
    const s = await session('admin'); const p = s.page;
    s.consoleErr.length = 0;
    await openEdit(p, 'QT_TINH');
    await p.waitForTimeout(10000);
    const loading = () => p.evaluate(() => [...document.querySelectorAll('body *')].some((e) => e.childElementCount === 0 && /Đang tải bước/.test(e.textContent) && e.offsetParent && !e.closest('.modal')));
    const l1 = await loading(); const n1 = await p.locator('.cfg-step').count();
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(10000);
    const l2 = await loading(); const n2 = await p.locator('.cfg-step').count();
    const errs = s.consoleErr.filter((e) => !/signalr|negotiat|WebSocket/i.test(e));
    const f = await shot(p, 'QT11', 'sau-f5');
    return P(!l1 && !l2 && n1 > 0 && n2 === n1 && !errs.length, `Sau 10s: còn «Đang tải bước…»=${l1}, ${n1} bước. Sau F5 10s: còn chữ=${l2}, ${n2} bước. Lỗi Console: ${errs.join(' | ') || 'không'}.`, f);
  };
  C.QT12 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 1);
    const fm = await form(p);
    const has = (id) => p.locator('#' + id).count().then((n) => n > 0);
    const labels = await p.evaluate(() => [...document.querySelectorAll('#view-design label, #view-design .form-label, #view-design h3, #view-design h4, #view-design h5, #view-design .cfg-section-title')].filter((e) => e.offsetParent).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
    const tr = await trRows(p);
    const drag = await p.locator('#transition-list .cfg-drag-handle').count();
    const g = {
      'Tên bước': await has('f-name'), 'Loại xử lý chính': await has('f-primary-handler'), 'Trạng thái hồ sơ': await has('f-status'),
      'Trạng thái sau khi lưu phân loại': await has('f-classify-status'), 'Trạng thái sau khi hoàn thành (f-write-status)': await has('f-write-status'),
      'Thêm nút chuyển bước': await has('btn-add-transition'), 'Kéo-thả nút': drag > 0 || tr.rows.length === 0, 'Nhãn nút (tr-name)': await has('tr-name'), 'Bước đích (tr-to)': await has('tr-to'), 'Màu (tr-color)': await has('tr-color'), 'Yêu cầu nhập lý do (tr-requires-note)': await has('tr-requires-note'),
      'Hủy tiếp nhận': await has('f-action-cancel'), 'Công khai hồ sơ': await has('f-action-public'), 'Phân loại hồ sơ': await has('f-action-classify'), 'Kết quả/hoàn thành (f-action-result)': await has('f-action-result'),
      'Áp dụng SLA': await has('f-sla'), 'Số ngày SLA': await has('f-sla-days'), 'Cảnh báo trước': await has('f-sla-warn'),
      'Cho phép chuyển quy trình': await has('f-cross'), 'Đích chuyển QT': await has('cross-to-step'), 'Có lý do (chuyển QT)': await has('cross-requires-note'),
    };
    const f = await shot(p, 'QT12', 'b1-qt-xa');
    await sla(p); const f2 = await shot(p, 'QT12', 'b1-sla'); await designTab(p);
    const thieu = Object.entries(g).filter(([, v]) => !v).map(([k]) => k);
    const flagNames = Object.values(fm.flags).map((x) => x.label.split(' ').slice(0, 5).join(' '));
    const note = `Cờ hiện có (${flagNames.length}): ${flagNames.join(' | ')}. Nút chuyển bước nhập qua popup «Thêm chuyển bước», không phải dòng inline. Xoá nút qua menu dòng. SLA ở tab riêng. Có nút «+ Bước» (thêm bước). KH-05: đơn vị tiếp nhận ≈ «Loại xử lý chính / Cấp xử lý»; «điều kiện chuyển bước», «vai trò được thao tác»: không thấy control riêng. Nhãn trên màn: ${labels.slice(0, 25).join(' | ')}`;
    if (thieu.length) return DRIFT(`Thiếu: ${thieu.join(', ')}. ${note}`, `${f} · ${f2}`);
    return R('Passed', `Đủ 5 nhóm control. ${note}`, `${f} · ${f2}`);
  };
  C.QT13 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH');
    const meta = await p.evaluate(() => [...document.querySelectorAll('[id^="meta-"]')].map((e) => `${(e.previousElementSibling?.innerText || e.parentElement?.firstElementChild?.innerText || '').trim()}=${e.innerText.trim()}`));
    const f = await shot(p, 'QT13', 'meta');
    return PEND('Q-MTTQ-123', `Khung đầu màn: ${meta.join(' · ')}`, f);
  };
  C.QT15 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH'); await pickStep(p, 1);
    const st = await steps(p); const fm = await form(p);
    await p.click('#f-name'); await p.keyboard.press('End'); await p.keyboard.type('x');
    const typed = await p.$eval('#f-name', (e) => e.value);
    await p.keyboard.press('Backspace');
    const back = await p.$eval('#f-name', (e) => e.value);
    const f = await shot(p, 'QT15', 'ten-buoc');
    const ok = fm.name === st[0].name && typed === fm.name + 'x' && back === fm.name && !fm.nameLocked;
    return P(ok, `Rail «${st[0].name}», ô Tên «${fm.name}». Gõ thêm → «${typed}», xoá → «${back}». Không lưu.`, f);
  };
  C.QT33 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH');
    const st = await steps(p); const vals = [];
    for (let i = 1; i <= 4; i++) { await pickStep(p, i); vals.push(`B${i} ${st[i - 1].name}: ${(await form(p)).primary}`); }
    const f = await shot(p, 'QT33', 'b4');
    return P(vals.every((v) => !/: (null|)$/.test(v)), `${vals.join(' · ')} (baseline 12/08 trước D-09: MTTQ·HĐND·UBND·Sở/ngành — lệch do D-09, ghi nhận).`, f);
  };
  async function handlerOptions(id) {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH'); await pickStep(p, 1);
    const opts = await p.$$eval('#f-primary-handler option', (o) => o.map((x) => x.text.replace(/\s+/g, ' ').trim()));
    const f = await shot(p, id, 'loai-xu-ly');
    return { opts, f };
  }
  C.QT34 = async () => {
    const { opts, f } = await handlerOptions('QT34');
    const want = { MTTQ: /^MTTQ\b/, HĐND: /^HĐND\b/, UBND: /^UBND\b/, 'Sở/ngành': /^Sở\s*\/\s*ngành/i, 'Xử lý chính của bước trước': /^Xử lý chính của bước trước/, 'Ban dân chủ giám sát và phản biện xã hội MTTQ': /^Ban dân chủ giám sát và phản biện xã hội MTTQ/ };
    const miss = Object.entries(want).filter(([, r]) => !opts.some((o) => r.test(o))).map(([k]) => k);
    const extra = opts.filter((o) => !Object.values(want).some((r) => r.test(o)));
    const d = dupes(opts);
    const msg = `${opts.length} giá trị: ${opts.join(' | ')}`;
    return P(!miss.length && !d.length && !extra.length, `${msg}. Thiếu: ${miss.join(', ') || 'không'}. Trùng: ${d.join(', ') || 'không'}. Thừa: ${extra.join(', ') || 'không'}.`, f);
  };
  C.QT35 = async () => {
    const { opts, f } = await handlerOptions('QT35');
    return PEND('Q-MTTQ-127', `Thứ tự: ${opts.join(' → ')}`, f);
  };
  C.QT36 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH'); await pickStep(p, 1);
    const v0 = await p.$eval('#f-primary-handler', (e) => e.value);
    const native = await p.$eval('#f-primary-handler', (e) => e.tagName === 'SELECT' && !e.classList.contains('e-control'));
    await p.click('#f-primary-handler'); await p.click('#f-primary-handler');
    await p.click('#f-primary-handler'); await p.mouse.click(1300, 150);
    const v1 = await p.$eval('#f-primary-handler', (e) => e.value);
    const f = await shot(p, 'QT36', 'sau-click');
    return R('Blocked', `Ô là <select> native=${native}: danh sách xổ ra do hệ điều hành vẽ, trình duyệt headless không chụp/đo được trạng thái mở-đóng. Phần đo được: giá trị trước «${v0}», sau 2 lượt click/click ra ngoài «${v1}» (không đổi=${v0 === v1}).`, f, { cause: 'TOOL' });
  };
  C.QT41 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH'); await pickStep(p, 3);
    const st = await steps(p);
    const multiple = await p.$eval('#f-primary-handler', (e) => e.multiple);
    const lab = async (re) => (await p.$$eval('#f-primary-handler option', (o) => o.map((x) => x.text))).find((t) => re.test(t));
    const res = [];
    for (const re of [/^HĐND/, /^UBND/, /^MTTQ/]) {
      await p.selectOption('#f-primary-handler', { label: await lab(re) });
      res.push(await p.$eval('#f-primary-handler', (e) => [...e.selectedOptions].map((o) => o.text.trim())));
    }
    const f = await shot(p, 'QT41', 'chi-mot-gia-tri');
    const ok = !multiple && res.every((r) => r.length === 1) && /^UBND/.test(res[1][0]) && /^MTTQ/.test(res[2][0]);
    return P(ok, `Bước 3 «${st[2]?.name}». Thuộc tính multiple=${multiple}. Sau HĐND/UBND/MTTQ ô giữ: ${res.map((r) => r.join('+')).join(' → ')}. Popup native không nhận Ctrl/Shift+click khi không có multiple; đo bằng thuộc tính và selectedOptions. Không lưu.`, f);
  };
  C.QT45 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); const st = await steps(p); const vals = [];
    for (let i = 1; i <= Math.min(4, st.length); i++) { await pickStep(p, i); vals.push(`B${i} ${st[i - 1].name}: ${(await form(p)).status}`); }
    const f = await shot(p, 'QT45', 'trang-thai');
    return P(vals.length === 4 && vals.every((v) => !/: (null|)$/.test(v)), `${vals.join(' · ')} (baseline 12/08: Mới tiếp nhận · MTTQ đã phân loại · UBND tiếp nhận/giao xử lý · Đang xử lý — ghi nhận).`, f);
  };
  C.QT46 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 1);
    const opts = await p.$$eval('#f-status option', (o) => o.map((x) => x.text.replace(/\s+/g, ' ').trim()));
    const f = await shot(p, 'QT46', 'ds-trang-thai');
    const need = ['NEW', 'CLASSIFIED_MTTQ', 'CLASSIFIED_HDND', 'ASSIGNED_UBND', 'IN_PROGRESS', 'PUBLIC_DONE', 'CANCELLED', 'CENTRAL_FOLLOWING'];
    const codes = opts.map((o) => (o.match(/^([A-Z_]+)\s+—/) || [])[1]).filter(Boolean);
    const miss = need.filter((c) => !codes.includes(c));
    const khongGan = opts.some((o) => /Không gán/.test(o));
    const extra = codes.filter((c) => !need.includes(c));
    const d = dupes(opts);
    const so = await apiGet(p, `${API}/status-options`);
    const cat = JSON.stringify(so.j || '');
    const catPage = await p.request.get(BASE + '/admin/Catalog/StatusConfigs').then((r) => r.text()).catch(() => '');
    const extraInCat = extra.map((c) => `${c}:${catPage.includes(c) ? 'có ở Danh mục' : cat.includes(c) ? 'chỉ thấy ở API status-options' : 'không thấy'}`);
    const msg = `${opts.length} dòng: ${opts.join(' | ')}. Thiếu: ${miss.join(', ') || 'không'}. Không gán=${khongGan}. Trùng: ${d.join(', ') || 'không'}. Thêm: ${extraInCat.join(', ') || 'không'}.`;
    if (miss.length || !khongGan || d.length) return R('Failed', msg, f);
    if (extraInCat.some((x) => /không thấy|chỉ thấy/.test(x))) return R('Blocked', msg + ' Chưa đối chiếu được trạng thái thêm với màn Danh mục › Trạng thái.', f, { cause: 'TOOL' });
    return R('Passed', msg, f);
  };
  C.QT48 = async () => R('Blocked', 'Case phải thêm trạng thái QA_AUTOTEST_TT vào Danh mục › Trạng thái dùng chung. Ngoài phạm vi «chỉ xem» QA chọn 05/10 — không thao tác.', '', { cause: 'SCOPE' });
  C.QT51 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); const st = await steps(p); const hit = [];
    for (let i = 1; i <= st.length; i++) { await pickStep(p, i); const fm = await form(p); if (fm.flags['f-action-result']?.on) hit.push({ i, ten: st[i - 1].name, write: fm.write, label: fm.writeLabel }); }
    if (hit.length) await pickStep(p, hit[0].i);
    const f = await shot(p, 'QT51', 'trang-thai-hoan-thanh');
    if (!hit.length) return R('Failed', `QT_XA không có bước nào bật «${'Xử lý kết quả hồ sơ'}» (f-action-result).`, f);
    const ok = hit.every((h) => /^PUBLIC_DONE\s+—\s+Đã xử lý/.test(h.write || ''));
    return P(ok, hit.map((h) => `B${h.i} ${h.ten}: ô «${norm(h.label).slice(0, 60)}» = «${h.write}»`).join(' · '), f);
  };
  C.QT53 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 1);
    const fm = await form(p);
    const f = await shot(p, 'QT53', 'sau-phan-loai');
    const hintOk = /Mới tiếp nhận/i.test(fm.classifyHint || '');
    return P(!!fm.classify && fm.classifyVisible, `Ô = «${fm.classify}» (hiện=${fm.classifyVisible}). Chú thích quanh ô: «${(fm.classifyHint || '').slice(0, 200)}». Có cụm «Mới tiếp nhận» như baseline 12/08=${hintOk}.`, f);
  };
  C.QT55 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 1);
    const b = p.locator('#btn-add-transition');
    const css = () => b.evaluate((e) => { const c = getComputedStyle(e); return `${c.backgroundColor}|${c.color}|${c.borderColor}`; });
    const info = await b.evaluate((e) => ({ t: e.innerText.trim(), icon: !!e.querySelector('i, svg, .fa'), dis: e.disabled, vis: !!e.offsetParent }));
    const c0 = await css(); await b.hover(); await p.waitForTimeout(300); const c1 = await css();
    const f = await shot(p, 'QT55', 'hover');
    await p.mouse.move(5, 5);
    return P(info.vis && !info.dis && c0 !== c1, `Nhãn «${info.t}». Biểu tượng là ${info.icon ? 'thẻ icon' : 'ký tự «+» trong chữ'}. Bấm được=${!info.dis}. Màu trước/sau rê chuột: ${c0} → ${c1}.`, f);
  };
  async function openXaB(n = 1) {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, n);
    return p;
  }
  C.QT56 = async () => {
    const p = await openXaB(1);
    const before = await trRows(p);
    await openAdd(p); const m = await modal(p);
    const f = await shot(p, 'QT56', 'popup-them');
    await closeModal(p);
    const after = await trRows(p);
    ctxShared.modalDefault = m;
    const ok = m.name === '' && m.ph === 'Nhãn nút trên hồ sơ' && !!m.to && !!m.color && m.note === false && after.rows.length === before.rows.length;
    return P(ok, `Popup có: Tên hiển thị «${m.name}» (placeholder «${m.ph}»), Đến bước «${m.to}», Màu «${m.color}», Yêu cầu nhập lý do=${m.note}. Hủy: số dòng ${before.rows.length} → ${after.rows.length}.`, f);
  };
  C.QT57 = async () => {
    const p = await openXaB(1);
    const n0 = (await trRows(p)).rows.length; const fails = [];
    for (let k = 1; k <= 5; k++) { const r = await addTransition(p, `QA-AUTOTEST n${k}`); if (!r.ok) fails.push(`n${k}: ${r.msg}`); }
    const mid = await trRows(p);
    let edited = 'chưa sửa';
    if (!fails.length) {
      await rowAction(p, 'QA-AUTOTEST n3', 'Sửa');
      if (await p.locator('#modal-add-transition.show').count()) { await p.fill('#tr-name', 'QA-AUTOTEST n3 sửa'); await p.click('#btn-transition-confirm'); await p.waitForTimeout(500); edited = 'đã sửa qua popup'; } else edited = 'không mở được popup sửa';
    }
    const end = await trRows(p);
    const f = await shot(p, 'QT57', 'nam-dong');
    const others = [1, 2, 4, 5].every((k) => end.rows.some((r) => r.includes(`QA-AUTOTEST n${k}`) && !r.includes('sửa')));
    const ok = !fails.length && mid.rows.length === n0 + 5 && end.rows.some((r) => r.includes('QA-AUTOTEST n3 sửa')) && others && end.rows.length === n0 + 5;
    return P(ok, `Thêm qua popup (UI mới). Ban đầu ${n0} dòng, sau 5 lần ${mid.rows.length}. Lỗi thêm: ${fails.join('; ') || 'không'}. Dòng 3: ${edited}. Cuối: ${end.rows.filter((r) => r.includes('QA-AUTOTEST')).join(' | ')}. Không lưu, rời trang bỏ thay đổi.`, f);
  };
  C.QT60 = async () => {
    const p = await openXaB(1);
    await openAdd(p); const def = await modal(p);
    await p.fill('#tr-name', 'QA-AUTOTEST tạm');
    const opts = await p.locator('#tr-to option').count(); if (opts > 1) await p.selectOption('#tr-to', { index: 1 });
    if (!(await p.isChecked('#tr-requires-note'))) await p.check('#tr-requires-note');
    await p.click('#btn-transition-confirm'); await p.waitForTimeout(500);
    const added = (await trRows(p)).rows.some((r) => r.includes('QA-AUTOTEST tạm'));
    if (added) await rowAction(p, 'QA-AUTOTEST tạm', 'Xóa');
    const gone = !(await trRows(p)).rows.some((r) => r.includes('QA-AUTOTEST tạm'));
    const pop = await popupText(p);
    await openAdd(p); const m = await modal(p);
    const f = await shot(p, 'QT60', 'them-lai');
    await closeModal(p);
    const ok = added && gone && m.name === '' && m.note === def.note;
    return P(ok, `Thêm «QA-AUTOTEST tạm» + tích lý do: ${added}. Xoá dòng: ${gone}${pop ? ` (popup «${pop}»)` : ''}. Mở thêm lại: tên «${m.name}», lý do=${m.note} (mặc định=${def.note}). Không lưu.`, f);
  };
  C.QT61 = async () => {
    const p = await openXaB(1);
    const n0 = (await trRows(p)).rows.length;
    await openAdd(p); await p.fill('#tr-name', 'QA-AUTOTEST đang gõ');
    const clickable = await p.locator('#btn-add-transition').click({ timeout: 2000, trial: true }).then(() => true).catch(() => false);
    const f1 = await shot(p, 'QT61', 'popup-dang-go');
    await closeModal(p);
    const n1 = (await trRows(p)).rows.length;
    await openAdd(p); const m = await modal(p);
    const f2 = await shot(p, 'QT61', 'mo-lai');
    await closeModal(p);
    return P(!clickable && n1 === n0 && m.name === '', `Nút «+ Thêm chuyển bước» phía sau bấm được khi popup mở=${clickable}. Hủy: số dòng ${n0} → ${n1}. Mở lại: Tên hiển thị «${m.name}».`, `${f1} · ${f2}`);
  };
  C.QT62 = async () => {
    const p = await openXaB(1);
    const n0 = (await trRows(p)).rows.length;
    await openAdd(p);
    const opts = await p.locator('#tr-to option').count(); if (opts > 1) await p.selectOption('#tr-to', { index: 1 });
    await p.click('#btn-transition-confirm'); await p.waitForTimeout(600);
    const open = await p.locator('#modal-add-transition.show').count() > 0;
    const pop = await popupText(p);
    const f = await shot(p, 'QT62', 'nhan-trong');
    await dismissPopup(p); await closeModal(p);
    const n1 = (await trRows(p)).rows.length;
    return PEND('Q-MTTQ-130', `Lưu popup khi Tên hiển thị trống: popup còn mở=${open}, thông báo «${pop || 'không'}», số dòng ${n0} → ${n1}`, f);
  };
  C.QT63 = async () => {
    const p = await openXaB(1);
    await p.click('#btn-add-transition'); await p.waitForSelector('#modal-add-transition.show', { timeout: 6000 }); await p.waitForTimeout(600);
    const act = await p.evaluate(() => `${document.activeElement.tagName}#${document.activeElement.id}`);
    await p.keyboard.type('abc');
    const m = await modal(p);
    const f = await shot(p, 'QT63', 'go-ngay');
    await closeModal(p);
    return P(m.name === 'abc', `UI mới: popup. Focus sau khi mở: ${act}. Gõ ngay «abc» → ô Tên hiển thị «${m.name}».`, f);
  };
  C.QT64 = async () => {
    const p = await openXaB(1);
    const n0 = (await trRows(p)).rows.length;
    for (let k = 0; k < 5; k++) await p.locator('#btn-add-transition').click({ timeout: 1500, force: true }).catch(() => {});
    await p.waitForTimeout(700);
    const modals = await p.locator('.modal.show').count();
    const f = await shot(p, 'QT64', 'click-nhanh');
    await closeModal(p);
    const n1 = (await trRows(p)).rows.length;
    return P(modals === 1 && n1 === n0, `Click nhanh 5 lần: ${modals} popup đang mở, số dòng ${n0} → ${n1} (sau Hủy).`, f);
  };
  C.QT65 = async () => {
    const p = await openXaB(1);
    await p.focus('#btn-add-transition'); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
    const e1 = await p.locator('#modal-add-transition.show').count() > 0;
    const f1 = await shot(p, 'QT65', 'enter');
    await closeModal(p);
    await p.focus('#btn-add-transition'); await p.keyboard.press('Space'); await p.waitForTimeout(700);
    const e2 = await p.locator('#modal-add-transition.show').count() > 0;
    const f2 = await shot(p, 'QT65', 'space');
    await closeModal(p);
    return P(e1 && e2, `Enter trên nút mở popup=${e1}; Space mở popup=${e2}.`, `${f1} · ${f2}`);
  };
  C.QT69 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); const st = await steps(p); const last = st.length;
    await pickStep(p, last);
    const orig = (await trRows(p)).rows;
    const r = await addTransition(p, 'QA-AUTOTEST a', 0);
    let guard = 0;
    while ((await trRows(p)).rows.length && guard++ < 10) await rowAction(p, 0, 'Xóa');
    const mid = await trRows(p);
    const pop = await popupText(p);
    const f1 = await shot(p, 'QT69', 'rong');
    await p.reload({ waitUntil: 'domcontentloaded' }); await waitSteps(p); await pickStep(p, last);
    const after = (await trRows(p)).rows;
    const f2 = await shot(p, 'QT69', 'mo-lai');
    const ok = r.ok && mid.rows.length === 0 && !!mid.empty && !pop && JSON.stringify(after) === JSON.stringify(orig);
    return P(ok, `Bước cuối QT_XA là B${last} «${st[last - 1].name}» (case ghi B4). Nút gốc: ${orig.join(' | ') || '(không có)'}. Thêm «QA-AUTOTEST a»: ${r.ok ? 'được' : r.msg}. Xoá hết → ${mid.rows.length} dòng, chữ trạng thái rỗng «${mid.empty}», thông báo «${pop || 'không'}». Tải lại không lưu: ${after.join(' | ') || '(không có)'} — giống gốc=${JSON.stringify(after) === JSON.stringify(orig)}.`, `${f1} · ${f2}`);
  };
  C.QT70 = async () => {
    const p = await openXaB(1);
    await addTransition(p, 'QA-AUTOTEST xoá thử');
    const n1 = (await trRows(p)).rows.length;
    const row = p.locator('#transition-list .cfg-action-row', { hasText: 'QA-AUTOTEST xoá thử' }).first();
    const toggle = row.locator('.cfg-row-menu-toggle'); if (await toggle.count()) { await toggle.click(); await p.waitForTimeout(250); }
    const item = p.locator('.dropdown-menu.show').getByText('Xóa').first();
    if (await item.count()) await item.click(); else await row.getByText('Xóa').first().click();
    await p.waitForTimeout(500);
    const pop = await popupText(p);
    const f = await shot(p, 'QT70', 'sau-bam-xoa');
    await dismissPopup(p);
    const n2 = (await trRows(p)).rows.length;
    return PEND('Q-MTTQ-130', `Xoá qua menu dòng: popup xác nhận «${pop || 'không có'}», số dòng ${n1} → ${n2}`, f);
  };
  C.QT72 = async () => {
    const p = await openXaB(1);
    await openAdd(p); const m = await modal(p);
    await p.fill('#tr-name', 'QA-AUTOTEST'); const v = await p.$eval('#tr-name', (e) => e.value);
    const f = await shot(p, 'QT72', 'o-nhan');
    await closeModal(p);
    return P(m.name === '' && m.nameEditable && v === 'QA-AUTOTEST', `UI mới: ô «Tên hiển thị» trong popup. Ban đầu «${m.name}», placeholder «${m.ph}», sửa được=${v === 'QA-AUTOTEST'}.`, f);
  };
  C.QT80 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH'); const tinh = (await steps(p)).map((x) => x.name);
    await openEdit(p, 'QT_XA'); const xa = (await steps(p)).map((x) => x.name);
    await pickStep(p, 2);
    await openAdd(p); const m = await modal(p);
    const f = await shot(p, 'QT80', 'buoc-dich');
    await closeModal(p);
    const names = m.toOptions.filter((o) => o.v).map((o) => o.t);
    const foreign = names.filter((t) => !xa.some((x) => t.includes(x)) && tinh.some((x) => t.includes(x)));
    const missing = xa.filter((x, i) => i !== 1 && !names.some((t) => t.includes(x)));
    const self = names.some((t) => t.includes(xa[1]));
    const msg = `Đến bước (${names.length}): ${names.join(' | ')}. Bước của QT_TINH lọt vào: ${foreign.join(', ') || 'không'}. Thiếu bước QT_XA: ${missing.join(', ') || 'không'}. Có chính B2 «${xa[1]}»=${self}`;
    if (foreign.length || missing.length) return R('Failed', msg, f);
    return PEND('Q-MTTQ-131', msg, f);
  };
  C.QT84 = async () => {
    const p = await openXaB(1);
    await openAdd(p); const m = await modal(p);
    const f = await shot(p, 'QT84', 'mac-dinh');
    await closeModal(p);
    return PEND('Q-MTTQ-130', `Popup mới: «Yêu cầu nhập lý do» mặc định ${m.note ? 'đã tích' : 'chưa tích'}`, f);
  };
  async function noteToggle(id, how) {
    const p = await openXaB(1);
    await openAdd(p);
    const c0 = await p.isChecked('#tr-requires-note');
    let c1; let c2; let extra = '';
    if (how === 'click') { await p.click('#tr-requires-note'); c1 = await p.isChecked('#tr-requires-note'); await p.click('#tr-requires-note'); c2 = await p.isChecked('#tr-requires-note'); }
    if (how === 'label') { await p.locator('#modal-add-transition').getByText('Yêu cầu nhập lý do', { exact: true }).first().click(); c1 = await p.isChecked('#tr-requires-note'); }
    if (how === 'space') {
      await p.focus('#tr-name'); let k = 0;
      // giữa ô Tên và ô lý do có ô Đến bước + 12 nút màu + ô mã màu
      while (k++ < 40 && (await p.evaluate(() => document.activeElement.id)) !== 'tr-requires-note') await p.keyboard.press('Tab');
      extra = `Tab ${k - 1} lần tới ô (${await p.evaluate(() => document.activeElement.id)}). `;
      await p.keyboard.press('Space'); c1 = await p.isChecked('#tr-requires-note');
    }
    const f = await shot(p, id, how);
    await closeModal(p);
    return { c0, c1, c2, f, extra };
  }
  C.QT85 = async () => { const r = await noteToggle('QT85', 'click'); return P(r.c1 === !r.c0 && r.c2 === r.c0, `Popup mới. Mặc định ${r.c0} → click ${r.c1} → click lần nữa ${r.c2}.`, r.f); };
  C.QT86 = async () => { const r = await noteToggle('QT86', 'label'); return P(r.c1 === !r.c0, `Popup mới. Click chữ nhãn: ${r.c0} → ${r.c1}.`, r.f); };
  C.QT87 = async () => { const r = await noteToggle('QT87', 'space'); return P(r.c1 === !r.c0, `Popup mới. ${r.extra}Space: ${r.c0} → ${r.c1}.`, r.f); };
  async function flagsTable(code) {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, code); const st = await steps(p); const rows = [];
    let labels = null;
    for (let i = 1; i <= st.length; i++) {
      await pickStep(p, i); const fm = await form(p);
      labels = labels || Object.fromEntries(Object.entries(fm.flags).map(([k, v]) => [k, v.label]));
      rows.push({ i, ten: st[i - 1].name, on: Object.fromEntries(Object.entries(fm.flags).map(([k, v]) => [k, v.on])), cross: fm.cross });
    }
    return { st, rows, labels, p };
  }
  C.QT90 = async () => {
    const a = await flagsTable('QT_TINH'); const fa = await shot(a.p, 'QT90', 'qt-tinh');
    const b = await flagsTable('QT_XA'); const fb = await shot(b.p, 'QT90', 'qt-xa');
    const short = { 'f-action-cancel': 'Hủy', 'f-action-public': 'CK hồ sơ', 'f-action-result-public': 'CK kết quả', 'f-action-classify': 'Phân loại', 'f-action-edit-petition': 'Sửa HS', 'f-action-transfer-primary': 'Chuyển XL chính', 'f-action-result': 'XL kết quả' };
    const tbl = (t) => t.rows.map((r) => `B${r.i}[${Object.entries(r.on).filter(([, v]) => v).map(([k]) => short[k] || k).join(',') || '—'}]`).join(' ');
    const cntA = a.rows.filter((r) => r.on['f-action-result']).length; const cntB = b.rows.filter((r) => r.on['f-action-result']).length;
    const hints = Object.entries(a.labels).map(([k, v]) => `${short[k] || k}: «${v}»`).join(' · ');
    const chuan = ['Hủy tiếp nhận', 'Công khai hồ sơ', 'Công khai kết quả trả lời', 'Phân loại hồ sơ', 'Chỉnh sửa hồ sơ', 'Chuyển xử lý chính', 'Xử lý kết quả hồ sơ'];
    const nhan = (t) => Object.values(t.labels);
    const du = (t) => nhan(t).length === 7 && chuan.every((c) => nhan(t).some((l) => l.startsWith(c)));
    const thieu = chuan.filter((c) => !nhan(a).some((l) => l.startsWith(c)) || !nhan(b).some((l) => l.startsWith(c)));
    const msg = `Mỗi cờ là checkbox. QT_TINH ${nhan(a).length} cờ, QT_XA ${nhan(b).length} cờ. Thiếu so với D-15: ${thieu.join(', ') || 'không'}. Chú thích: ${hints}. QT_TINH ${tbl(a)}. QT_XA ${tbl(b)}. Bước bật «Xử lý kết quả hồ sơ»: QT_TINH ${cntA}, QT_XA ${cntB} (D-12: được nhiều bước).`;
    return P(du(a) && du(b), msg, `${fa} · ${fb}`);
  };
  C.QT92 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH'); await pickStep(p, 1);
    const c0 = await p.isChecked('#f-action-cancel');
    await p.locator('label[for="f-action-cancel"]').first().click().catch(async () => p.locator('#view-design').getByText('Hủy tiếp nhận', { exact: true }).first().click());
    const c1 = await p.isChecked('#f-action-cancel');
    await p.focus('#f-action-cancel'); await p.keyboard.press('Space');
    const c2 = await p.isChecked('#f-action-cancel');
    const f = await shot(p, 'QT92', 'co-huy');
    return P(c1 === !c0 && c2 === c0, `Ban đầu ${c0} → click chữ «Hủy tiếp nhận» ${c1} → focus + Space ${c2}. Không lưu.`, f);
  };
  C.QT93 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH'); await pickStep(p, 1);
    const c0 = await p.isChecked('#f-action-cancel');
    await p.click('#f-action-cancel'); const c1 = await p.isChecked('#f-action-cancel');
    await p.reload({ waitUntil: 'domcontentloaded' }); await waitSteps(p); await pickStep(p, 1);
    const c2 = await p.isChecked('#f-action-cancel');
    const url = p.url();
    await p.goto('about:blank'); await p.goto(url, { waitUntil: 'domcontentloaded' }); await waitSteps(p); await pickStep(p, 1);
    const c3 = await p.isChecked('#f-action-cancel');
    const f = await shot(p, 'QT93', 'sau-tai-lai');
    return P(c1 === !c0 && c3 === c0, `Đã lưu ${c0} → đổi ${c1} (không lưu) → F5 ${c2} → tải mới hoàn toàn ${c3} (headless không có Ctrl+F5; dùng tải lại từ about:blank).`, f);
  };
  async function readOnlyView(user, id, code, extra = {}) {
    const s = await session(user); const p = s.page;
    if (!s.loggedIn) return { login: false };
    await p.goto(BASE + '/admin/Home', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
    const menu = await menuHasItem(p);
    const list = await accessCheck(p, BASE + '/admin/WorkflowConfig');
    const fList = await shot(p, id, 'danh-sach');
    const edit = await accessCheck(p, BASE + '/admin/WorkflowConfig/Edit/' + code);
    let ui = null;
    if (edit.stepsN > 0) {
      await waitSteps(p); await pickStep(p, 1);
      ui = await p.evaluate(() => {
        const g = (x) => document.getElementById(x);
        const shown = (x) => !!g(x) && !!g(x).offsetParent;
        return { save: shown('btn-save') && !g('btn-save').disabled, publish: shown('btn-publish') && !g('btn-publish').disabled, saveShown: shown('btn-save'), publishShown: shown('btn-publish'), nameDis: !!(g('f-name')?.disabled || g('f-name')?.readOnly), cancelDis: !!g('f-action-cancel')?.disabled, addStep: shown('btn-add-step') && !g('btn-add-step').disabled };
      });
      if (extra.clickCancel) { const c0 = await p.isChecked('#f-action-cancel'); await p.click('#f-action-cancel', { force: true, timeout: 3000 }).catch(() => {}); ui.cancelChanged = (await p.isChecked('#f-action-cancel')) !== c0; }
      if (extra.sla) { await sla(p); ui.sla = await p.evaluate(() => ({ dis: !!document.getElementById('f-sla-days')?.disabled, ro: !!document.getElementById('f-sla-days')?.readOnly })); await p.fill('#f-sla-days', '7', { timeout: 2000 }).then(() => { ui.slaTyped = true; }).catch(() => { ui.slaTyped = false; }); }
    }
    const fEdit = await shot(p, id, 'cau-hinh');
    return { login: true, menu, list, edit, ui, f: `${fList} · ${fEdit}`, blocked: s.blocked.length };
  }
  // D-17 mục 4: ADMIN_HDND trên UAT không có quyền 38 → tạo vai trò + tài khoản QA-AUTOTEST chỉ có CitizenVoice.Workflow, dọn ngay sau case.
  async function identityApi() {
    const ctx = await browser.newContext({ locale: 'vi-VN' });
    await ctx.route('**/*', (r) => {
      const q = r.request();
      if (q.method() === 'GET' || /\/Account\/Login|\/signalr-hubs\/|\/api\/identity\/(roles|users)|\/api\/permission-management\/permissions/i.test(q.url())) return r.continue();
      return r.abort();
    });
    const p = await ctx.newPage();
    if (!(await login(p, 'admin'))) throw new Error('admin không đăng nhập được để tạo tài khoản tạm');
    await p.goto(BASE + '/admin/Identity/Roles', { waitUntil: 'domcontentloaded' });
    const call = (method, url, body) => p.evaluate(async ({ method, url, body }) => {
      const tok = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json', RequestVerificationToken: tok, 'X-Requested-With': 'XMLHttpRequest' }, body: body ? JSON.stringify(body) : undefined });
      const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* không phải JSON */ }
      return { status: r.status, j, t: t.slice(0, 200) };
    }, { method, url, body });
    return { call, close: () => ctx.close() };
  }
  C.QT94 = async () => {
    const ROLE = 'QA-AUTOTEST-WF-XEM'; const USER = 'QA-AUTOTEST-wfxem';
    const api = await identityApi();
    const don = async (roleId, userId) => {
      const kq = [];
      if (userId) kq.push(`xoá tài khoản HTTP ${(await api.call('DELETE', `/api/identity/users/${userId}`)).status}`);
      if (roleId) kq.push(`xoá vai trò HTTP ${(await api.call('DELETE', `/api/identity/roles/${roleId}`)).status}`);
      const u = ((await api.call('GET', `/api/identity/users?Filter=${USER}&MaxResultCount=50`)).j?.items || []).filter((x) => x.userName === USER).length;
      const r = ((await api.call('GET', '/api/identity/roles?MaxResultCount=200')).j?.items || []).filter((x) => x.name === ROLE).length;
      idCleanup.push({ id: 'QT94', muc: `vai trò ${ROLE} + tài khoản ${USER}`, ketQua: `${kq.join(', ')}; đọc lại: tài khoản còn ${u}, vai trò còn ${r} → ${u || r ? 'CLEANUP_FAILED' : 'SẠCH'}` });
      await api.close();
    };
    const cu = ((await api.call('GET', `/api/identity/users?Filter=${USER}&MaxResultCount=50`)).j?.items || []).some((x) => x.userName === USER) || ((await api.call('GET', '/api/identity/roles?MaxResultCount=200')).j?.items || []).some((x) => x.name === ROLE);
    if (cu) { await api.close(); return R('Blocked', `Vai trò ${ROLE} hoặc tài khoản ${USER} đã có sẵn trước khi chạy — không tạo trùng, cần QA xem ai tạo.`, '', { cause: 'DATA' }); }
    let roleId = null; let userId = null;
    try {
      const role = await api.call('POST', '/api/identity/roles', { name: ROLE, isDefault: false, isPublic: false });
      if (role.status !== 200) return R('Blocked', `Không tạo được vai trò ${ROLE}: HTTP ${role.status} ${role.t}`, '', { cause: 'DATA' });
      roleId = role.j.id;
      // Thiếu Layouts.Admin thì mọi trang /admin trả «Từ chối truy cập» (lượt 202610061541) — đây là quyền vào khu quản trị, không phải quyền sửa.
      const QUYEN = ['CitizenVoice.Layouts', 'CitizenVoice.Layouts.Admin', 'CitizenVoice.Workflow', ...(argv.includes('--qt94-kem29') ? ['CitizenVoice.Petitions'] : [])];
      const perm = await api.call('PUT', `/api/permission-management/permissions?providerName=R&providerKey=${encodeURIComponent(ROLE)}`, { permissions: QUYEN.map((name) => ({ name, isGranted: true })) });
      const granted = ((await api.call('GET', `/api/permission-management/permissions?providerName=R&providerKey=${encodeURIComponent(ROLE)}`)).j?.groups || []).flatMap((g) => g.permissions).filter((x) => x.isGranted).map((x) => x.name);
      if (granted.sort().join(',') !== [...QUYEN].sort().join(',')) return R('Blocked', `Gán quyền vai trò ${ROLE} không đúng: PUT HTTP ${perm.status}, quyền đang có ${granted.join(', ') || 'không'}.`, '', { cause: 'DATA' });
      TMP_PASS[USER] = 'Qa#' + crypto.randomBytes(9).toString('base64url') + '7x';
      const user = await api.call('POST', '/api/identity/users', { userName: USER, name: 'QA-AUTOTEST', surname: 'wfxem', email: 'qa-autotest-wfxem@example.invalid', isActive: true, lockoutEnabled: false, roleNames: [ROLE], password: TMP_PASS[USER], shouldChangePasswordOnNextLogin: false, extraProperties: { MustChangePassword: false } });
      if (user.status !== 200) return R('Blocked', `Không tạo được tài khoản ${USER}: HTTP ${user.status} ${user.t}`, '', { cause: 'DATA' });
      userId = user.j.id;
      ALIAS[USER] = 'wf_xem (tạm)';
      const v = await readOnlyView(USER, 'QT94', 'QT_TINH', { clickCancel: true });
      if (!v.login) return R('Blocked', `Tài khoản tạm ${ALIAS[USER]} không đăng nhập được.`, '', { cause: 'ACCOUNT' });
      const sp = (await session(USER)).page;
      const cfg = await sp.evaluate(async () => { const r = await fetch('/api/abp/application-configuration'); const j = await r.json(); return { auth: !!j.currentUser?.isAuthenticated, user: j.currentUser?.userName, roles: j.currentUser?.roles, pol: Object.keys(j.auth?.grantedPolicies || {}).filter((k) => /^CitizenVoice\./.test(k)) }; });
      const nen = `Vai trò ${ROLE} chỉ có ${granted.join(', ')} («Vào layout quản trị» + «Cấu hình quy trình» quyền 38), không có ManageDefinitions/Publish (39/40). Server cấp cho phiên (application-configuration): đăng nhập=${cfg.auth}, vai trò=${(cfg.roles || []).join(',')}, quyền CitizenVoice=${cfg.pol.join(', ') || 'không'}. URL danh sách sau điều hướng=${v.list.url}, cấu hình=${v.edit.url}. Menu có mục=${v.menu}. Danh sách: ${v.list.denied ? 'bị chặn' : `${v.list.rows} dòng`}.`;
      // D-18: quyền chỉ xem không cần vào màn cấu hình; kỳ vọng là không thao tác được gì làm đổi trạng thái.
      if (!v.ui) return P(v.list.denied && v.edit.denied && !v.menu && cfg.pol.includes('CitizenVoice.Workflow'), `D-18 — quyền chỉ xem không vào màn cấu hình, nên không đổi được cờ. ${nen} Màn cấu hình QT_TINH: ${v.edit.denied ? 'bị chặn' : `${v.edit.stepsN} bước`}.`, v.f, { taiKhoan: ALIAS[USER] });
      const ok = v.ui.cancelDis || !v.ui.cancelChanged || !v.ui.save;
      return P(ok, `${nen} B1: cờ «Hủy tiếp nhận» disabled=${v.ui.cancelDis}, click đổi được=${v.ui.cancelChanged}. Nút Lưu nháp hiện=${v.ui.saveShown}, bấm được=${v.ui.save}; Xuất bản hiện=${v.ui.publishShown}, bấm được=${v.ui.publish}; ô Tên khoá=${v.ui.nameDis}; «+ Bước» bấm được=${v.ui.addStep}. Request ghi bị chặn ở trình duyệt: ${v.blocked}.`, v.f, { taiKhoan: ALIAS[USER] });
    } finally {
      delete TMP_PASS[USER];
      await don(roleId, userId);
    }
  };
  C.QT100 = async () => {
    const b = await flagsTable('QT_XA'); const f = await shot(b.p, 'QT100', 'chuyen-qt');
    return P(b.rows.length > 0, `Cờ «Cho phép chuyển quy trình (Move)»: ${b.rows.map((r) => `B${r.i} ${r.ten}: ${r.cross ? 'bật' : 'tắt'}`).join(' · ')} (baseline 12/08: B1–B3 bật, B4 tắt — ghi nhận).`, f);
  };
  C.QT103 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH'); await pickStep(p, 4);
    const fm = await form(p); const st = await steps(p);
    const f = await shot(p, 'QT103', 'b4');
    const all = Object.values(fm.flags).map((x) => x.label.split(' ').slice(0, 6).join(' '));
    const phoiHop = all.some((t) => /phối hợp/i.test(t));
    return P(all.length === 7 && !phoiHop, `B4 «${st[3].name}» có ${all.length} cờ: ${all.join(' | ')}. Cờ «Giao đơn vị phối hợp»: ${phoiHop ? 'có' : 'không có'} (D-15: 7 cờ, không có cờ phối hợp)`, f);
  };
  async function slaTable(id) {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); const st = await steps(p); const rows = [];
    for (let i = 1; i <= st.length; i++) { await pickStep(p, i); const v = await sla(p); rows.push({ i, ten: st[i - 1].name, ...v }); await designTab(p); }
    const on = rows.find((r) => r.on);
    if (on) { await pickStep(p, on.i); await sla(p); }
    const f = await shot(p, id, 'sla');
    ctxShared.SLA = rows;
    return { rows, f, p, on };
  }
  const slaTxt = (rows) => rows.map((r) => `B${r.i}: ${r.on ? `SLA ${r.days} ngày, cảnh báo ${r.warn}` : 'không áp dụng'}`).join(' · ');
  C.QT105 = async () => {
    const { rows, f } = await slaTable('QT105');
    const bad = rows.filter((r) => r.on && (r.days === '' || r.warn === ''));
    return P(rows.length > 0 && !bad.length, `QT_XA: ${slaTxt(rows)}.`, f);
  };
  // QT_XA không có bước tích SLA: với --sua đặt SLA mẫu 5/2 cho B2 trong bản nháp, khôi phục sau case (D-11, D-16).
  const slaMau = (id, body) => async () => {
    if (!SUA) return body();
    return withDraft(id, 'QT_XA', async (s) => {
      const r = await editSave(s, id, 'QT_XA', 2, async (p) => {
        await sla(p);
        if (!(await p.isChecked('#f-sla'))) await p.check('#f-sla');
        await p.fill('#f-sla-days', '5'); await p.dispatchEvent('#f-sla-days', 'change');
        await p.fill('#f-sla-warn', '2'); await p.dispatchEvent('#f-sla-warn', 'change');
      }, 'dat-sla-mau');
      if (!okSaved(r.v)) return R('Blocked', `Không đặt được SLA mẫu cho B2 QT_XA. ${saveTxt(r.v)}`, r.f, { cause: 'DATA' });
      const out = await body();
      return { ...out, ghiChu: norm(`SLA mẫu trong bản nháp: B2 «${r.stepName}» 5 ngày, cảnh báo 2 (khôi phục sau case). ${out.ghiChu}`), bangChung: [r.f, out.bangChung].filter(Boolean).join(' · ') };
    });
  };
  C.QT106 = slaMau('QT106', async () => {
    const { p, on, f: f0 } = await slaTable('QT106');
    if (!on) return R('Blocked', 'QT_XA không có bước nào đang tích Áp dụng SLA.', f0, { cause: 'DATA' });
    await p.uncheck('#f-sla'); await p.waitForTimeout(300);
    const v = await p.evaluate(() => ({ dis: document.getElementById('f-sla-days').disabled, shown: !!document.getElementById('f-sla-days').offsetParent, d: document.getElementById('f-sla-days').value, w: document.getElementById('f-sla-warn').value }));
    const typed = await p.fill('#f-sla-days', '9', { timeout: 2000 }).then(() => true).catch(() => false);
    const f = await shot(p, 'QT106', 'bo-tich');
    return P((v.dis || !v.shown) && !typed && v.d !== on.days && v.w !== on.warn, `B${on.i}: trước ${on.days}/${on.warn}. Bỏ tích → ô Số ngày disabled=${v.dis}, còn hiện=${v.shown}, giá trị ${show(v.d)}/${show(v.w)}, gõ được=${typed} (D-12 mục 7). Không lưu`, f);
  });
  C.QT107 = slaMau('QT107', async () => {
    const { p, on, f: f0 } = await slaTable('QT107');
    if (!on) return R('Blocked', 'QT_XA không có bước nào đang tích Áp dụng SLA.', f0, { cause: 'DATA' });
    await p.uncheck('#f-sla'); await p.waitForTimeout(200); await p.check('#f-sla'); await p.waitForTimeout(300);
    const v = await p.evaluate(() => ({ d: document.getElementById('f-sla-days').value, w: document.getElementById('f-sla-warn').value }));
    const f = await shot(p, 'QT107', 'tich-lai');
    return P(v.d !== on.days && v.w !== on.warn, `B${on.i}: trước ${on.days}/${on.warn} → bỏ tích rồi tích lại ${show(v.d)}/${show(v.w)} (D-12 mục 7: giá trị cũ bị xoá). Không lưu`, f);
  });
  C.QT109 = slaMau('QT109', async () => {
    const { rows, f } = await slaTable('QT109');
    const on = rows.filter((r) => r.on);
    if (!on.length) return R('Blocked', 'Không có bước tích SLA.', f, { cause: 'DATA' });
    return P(on.every((r) => /^\d+$/.test(r.days)), `Số ngày SLA: ${on.map((r) => `B${r.i}=${r.days}`).join(', ')}.`, f);
  });
  C.QT122 = slaMau('QT122', async () => {
    const { rows, f } = await slaTable('QT122');
    const on = rows.filter((r) => r.on);
    if (!on.length) return R('Blocked', 'Không có bước tích SLA.', f, { cause: 'DATA' });
    return P(on.every((r) => /^\d+$/.test(r.warn)), `Cảnh báo trước: ${on.map((r) => `B${r.i}=${r.warn}`).join(', ')}.`, f);
  });
  C.QT137 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 4);
    const orig = (await form(p)).name;
    await p.fill('#f-name', 'QA-AUTOTEST chưa lưu');
    const d0 = s.dialogs.length; const b0 = s.blocked.length;
    await p.locator('a[href*="/admin/Petitions"]').first().click();
    await p.waitForTimeout(2500);
    const left = !/WorkflowConfig/.test(p.url());
    const pop = await popupText(p);
    const f1 = await shot(p, 'QT137', 'roi-man');
    const dlg = s.dialogs.slice(d0); const blk = s.blocked.slice(b0);
    if (!left) { await dismissPopup(p); }
    await openEdit(p, 'QT_XA'); await pickStep(p, 4);
    const now = (await form(p)).name;
    const f2 = await shot(p, 'QT137', 'quay-lai');
    return PEND('Q-MTTQ-136', `Đổi tên B4 «${orig}» → «QA-AUTOTEST chưa lưu», bấm menu «Hồ sơ kiến nghị»: hộp thoại trình duyệt ${dlg.join(' | ') || 'không'}; popup «${pop || 'không'}»; đã rời màn=${left}; request ghi bị chặn khi rời màn: ${blk.join(', ') || 'không'}. Quay lại: tên B4 «${now}» (giữ tên cũ=${now === orig})`, `${f1} · ${f2}`, now === orig);
  };
  C.QT141 = async () => {
    const s = await session('admin'); const p = s.page;
    const l = await apiGet(p, API);
    const noDraft = (l.j?.items || []).filter((x) => !x.draftVersion);
    return R('Blocked', `Tiên quyết: cần quy trình không có bản nháp. API danh sách: ${(l.j?.items || []).map((x) => `${x.code} nháp v${x.draftVersion}.${x.draftRevision}`).join(', ')} → ${noDraft.length ? 'có' : 'không có'} quy trình không nháp.`, '', { cause: 'DATA' });
  };
  // Nhóm xuất bản (D-16 mục 3) — chỉ chạy khi có --xb.
  const XB_CASES = new Set(['QT140', 'QT142', 'QT143', 'QT144']);
  async function editPublish(s, id, tenMoi, mode) {
    const p = s.page; s.curId = id;
    const l0 = await listLabel(p, 'QT_XA');
    await openEdit(p, 'QT_XA');
    const ten0 = await nameAt(p, 4);
    await setName(p, 4, tenMoi);
    const v = await saveDraft(p);
    const x = await publishUI(p, s, mode);
    const f1 = await shot(p, id, 'sau-xuat-ban');
    const l1 = await listLabel(p, 'QT_XA');
    const f2 = await shot(p, id, 'danh-sach');
    return { p, l0, l1, ten0, v, x, f: [x.fModal, f1, f2].filter(Boolean).join(' · ') };
  }
  const verNum = (t) => { const m = /v(\d+)(?:\.(\d+))?/.exec(t || ''); return m ? Number(m[1]) * 1000 + Number(m[2] || 0) : null; };
  C.QT140 = () => withPublish('QT140', 'QT_XA', async (s, snap, h0) => {
    const r = await editPublish(s, 'QT140', 'QA-AUTOTEST xuất bản', 'click');
    if (!r.v.ok) return R('Blocked', `Lưu nháp trước khi xuất bản không thành công: ${saveTxt(r.v)}`, r.f, { cause: 'TOOL' });
    const h1 = await history(r.p, 'QT_XA');
    await openEdit(r.p, 'QT_XA');
    const meta = await r.p.evaluate(() => ({ pub: document.getElementById('meta-published')?.innerText.trim(), draft: document.getElementById('meta-draft')?.innerText.trim() }));
    const tenB4 = await nameAt(r.p, 4);
    const f3 = await shot(r.p, 'QT140', 'man-sua-sau-xb');
    ctxShared.qt144 = { published: h1.length > h0.length, l1: r.l1, meta, tenB4, h1: h1.slice(0, 2), f: f3 };
    const ok = r.x.sent === 1 && r.x.res[0] === 200 && /[À-ỹ]/.test(r.x.msg) && verNum(r.l1?.pub) > verNum(r.l0?.pub) && h1.length === h0.length + 1;
    return P(ok, `B4 «${r.ten0}» → «QA-AUTOTEST xuất bản». ${saveTxt(r.v)}. ${pubTxt(r.x)}. Danh sách: XB ${r.l0?.pub} → ${r.l1?.pub}, nháp ${r.l0?.draft} → ${r.l1?.draft}. Lịch sử: ${h0.length} → ${h1.length} phiên bản (mới nhất ${h1[0]?.label} lúc ${h1[0]?.at}). Hoàn nguyên: xem mục Dọn dẹp.`, `${r.f} · ${f3}`);
  });
  C.QT144 = async () => {
    const q = ctxShared.qt144;
    if (!q?.published) return R('Blocked', 'Tiên quyết: chạy ngay sau QT140 trong cùng lượt — QT140 chưa chạy hoặc không xuất bản được.', '', { cause: 'DATA' });
    return PEND('Q-MTTQ-123', `Ngay sau xuất bản QT140 (trước hoàn nguyên): danh sách nháp «${q.l1?.draft}», XB «${q.l1?.pub}»; màn sửa «Đã XB ${q.meta.pub} · Nháp ${q.meta.draft}»; màn sửa đang hiện tên B4 «${q.tenB4}» (= nội dung vừa xuất bản). Lịch sử 2 dòng đầu: ${q.h1.map((x) => `${x.label} ${x.status}`).join(', ')}`, q.f);
  };
  C.QT142 = () => withPublish('QT142', 'QT_XA', async (s, snap, h0) => {
    const r = await editPublish(s, 'QT142', 'QA-AUTOTEST hủy xuất bản', 'cancel');
    if (!r.v.ok) return R('Blocked', `Lưu nháp trước khi xuất bản không thành công: ${saveTxt(r.v)}`, r.f, { cause: 'TOOL' });
    const h1 = await history(r.p, 'QT_XA');
    const nhacTen = /QT_XA|cấp xã/i.test(`${r.x.modal.title} ${r.x.modal.warn}`);
    const ok = r.x.modal.shown && nhacTen && r.x.closed && r.x.sent === 0 && h1.length === h0.length && r.l1?.pub === r.l0?.pub;
    return P(ok, `${pubTxt(r.x)}. Hộp nhắc tên quy trình=${nhacTen}. Danh sách: XB ${r.l0?.pub} → ${r.l1?.pub}. Lịch sử: ${h0.length} → ${h1.length} phiên bản.`, r.f);
  });
  C.QT143 = () => withPublish('QT143', 'QT_XA', async (s, snap, h0) => {
    const r = await editPublish(s, 'QT143', 'QA-AUTOTEST double xuất bản', 'dblclick');
    if (!r.v.ok) return R('Blocked', `Lưu nháp trước khi xuất bản không thành công: ${saveTxt(r.v)}`, r.f, { cause: 'TOOL' });
    const h1 = await history(r.p, 'QT_XA');
    const ok = h1.length === h0.length + 1 && !r.x.s5 && !r.x.loiNoiBo && r.x.res.includes(200);
    return P(ok, `Double-click «Xuất bản QT» trong hộp xác nhận. ${pubTxt(r.x)}. Lịch sử: ${h0.length} → ${h1.length} phiên bản (V+1 nếu tăng đúng 1). Danh sách: XB ${r.l0?.pub} → ${r.l1?.pub}.`, r.f);
  });
  C.QT146 = async () => {
    const s = await session('admin'); const p = s.page;
    await openList(p);
    await p.locator('#process-tbody tr', { hasText: 'QT_TINH' }).getByRole('link', { name: /Lịch sử/ }).click();
    await p.waitForTimeout(4000);
    const items = await p.evaluate(() => [...document.querySelectorAll('.cfg-history-version-item')].map((b) => {
      const top = b.querySelector('.cfg-history-version-top')?.innerText.replace(/\s+/g, ' ').trim();
      const meta = [...b.querySelectorAll('.cfg-history-meta span')].map((x) => x.innerText.trim());
      return `${top} · ${meta[0] || ''} · người XB ${meta[1] ? '[có tên]' : '[trống]'}`;
    }));
    const head = await p.evaluate(() => document.querySelector('.cfg-history-summary-bar, .cfg-history-detail-head')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 200));
    const f = await shot(p, 'QT146', 'lich-su');
    return PEND('Q-MTTQ-123', `Link «Lịch sử thay đổi» ở dòng QT_TINH mở popup lịch sử: ${items.length} phiên bản — ${items.join(' | ')}. Chi tiết: «${head || ''}»`, f);
  };
  C.QT147 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH');
    const exact = await p.getByText(/Khôi phục bản nháp mặc định/).count();
    await p.click('#btn-more-actions'); await p.waitForTimeout(300);
    const menu = await p.evaluate(() => [...document.querySelectorAll('.dropdown-menu.show button, .dropdown-menu.show a')].map((e) => `${e.innerText.trim()}${e.disabled || e.classList.contains('disabled') ? ' [disabled]' : ''}`));
    const f1 = await shot(p, 'QT147', 'menu-them');
    await p.keyboard.press('Escape');
    await openList(p);
    const restore = await p.evaluate(() => { const b = document.getElementById('btn-restore'); return b ? { t: b.innerText.trim(), dis: b.disabled, shown: !!b.offsetParent } : null; });
    const f2 = await shot(p, 'QT147', 'danh-sach');
    const msg = `Nút «Khôi phục bản nháp mặc định»: ${exact ? 'có' : 'không có'}. Menu «Thêm…» màn sửa: ${menu.join(' | ')}. Màn danh sách: «${restore?.t}» hiện=${restore?.shown}, disabled=${restore?.dis} (gọi restore-seed: ghi đè QT_TINH/QT_XA theo seed rồi xuất bản ngay). KHÔNG bấm nút nào.`;
    if (exact) return R('Failed', msg, `${f1} · ${f2}`);
    const enabled = (restore && restore.shown && !restore.dis) || menu.some((m) => /Xóa bản nháp/.test(m) && !/disabled/.test(m));
    if (enabled) return R('Blocked', `${msg} Nút cùng chức năng hiện và bấm được → báo QA (lệch A2: không vai trò nào có quyền 57).`, `${f1} · ${f2}`, { cause: 'SPEC' });
    return R('Passed', msg, `${f1} · ${f2}`);
  };
  C.QT158 = async () => R('Blocked', '[PENDING Q-MTTQ-123] Case phải tạo hồ sơ mới; kỳ vọng còn chờ Q-MTTQ-123 nên không chấm được. Không tạo dữ liệu trong lượt chỉ xem.', '', { cause: 'SPEC' });
  C.QT159 = async () => {
    const s = await session('admin'); const p = s.page;
    await openEdit(p, 'QT_TINH');
    const v = await p.evaluate(() => ['btn-save', 'btn-publish'].map((x) => { const e = document.getElementById(x); return `${e?.innerText.trim()}: hiện=${!!e?.offsetParent}, khoá=${!!e?.disabled}`; }));
    const ok = await p.evaluate(() => ['btn-save', 'btn-publish'].every((x) => { const e = document.getElementById(x); return e && e.offsetParent && !e.disabled; }));
    const f = await shot(p, 'QT159', 'nut');
    return P(ok, `${v.join(' · ')}. Không bấm.`, f);
  };
  C.QT160 = async () => {
    const s = await session('guest'); const p = s.page;
    const a = await accessCheck(p, BASE + '/admin/WorkflowConfig'); const f1 = await shot(p, 'QT160', 'danh-sach');
    const urlA = p.url();
    const b = await accessCheck(p, BASE + '/admin/WorkflowConfig/Edit/QT_TINH'); const f2 = await shot(p, 'QT160', 'cau-hinh');
    const urlB = p.url();
    const ok = /\/Account\/Login/i.test(urlA) && /ReturnUrl=[^&]*WorkflowConfig/i.test(decodeURIComponent(urlA)) && /\/Account\/Login/i.test(urlB) && /WorkflowConfig/i.test(decodeURIComponent(urlB)) && !a.rows && !b.stepsN;
    return P(ok, `Danh sách → ${urlA.replace(BASE, '')}. Cấu hình → ${urlB.replace(BASE, '')}. Thấy dòng QT=${a.rows}, thấy bước=${b.stepsN}.`, `${f1} · ${f2}`, { taiKhoan: ALIAS.guest });
  };
  C.QT161 = async () => {
    const v = await readOnlyView('QA-AT-admin-hdnd', 'QT161', 'QT_TINH');
    if (!v.login) return R('Blocked', 'Không đăng nhập được QA-AT-admin-hdnd.', '', { cause: 'ACCOUNT' });
    const msg = `Menu có mục=${v.menu}. Danh sách: HTTP ${v.list.status}, ${v.list.rows} dòng, chặn=${v.list.denied}. Cấu hình: ${v.edit.stepsN} bước, chặn=${v.edit.denied}. ${v.ui ? `Lưu nháp hiện=${v.ui.saveShown}/bấm được=${v.ui.save}; Xuất bản hiện=${v.ui.publishShown}/bấm được=${v.ui.publish}; ô Tên khoá=${v.ui.nameDis}; cờ Hủy khoá=${v.ui.cancelDis}` : ''}`;
    const ok = !v.list.denied && v.ui && !v.ui.save && !v.ui.publish && v.ui.nameDis;
    return P(ok, msg, v.f, { taiKhoan: ALIAS['QA-AT-admin-hdnd'] });
  };
  async function pendRole(user, id, code, q, opt) {
    const v = await readOnlyView(user, id, code, opt);
    if (!v.login) return R('Blocked', `Không đăng nhập được ${user}.`, '', { cause: 'ACCOUNT' });
    const msg = `Menu có mục=${v.menu}. Danh sách: HTTP ${v.list.status}, ${v.list.rows} dòng, chặn=${v.list.denied}. Cấu hình ${code}: ${v.edit.stepsN} bước, chặn=${v.edit.denied}. ${v.ui ? `Lưu nháp bấm được=${v.ui.save}; Xuất bản bấm được=${v.ui.publish}; ô Tên khoá=${v.ui.nameDis}${v.ui.sla ? `; SLA số ngày disabled=${v.ui.sla.dis}, readonly=${v.ui.sla.ro}, gõ được=${v.ui.slaTyped}` : ''}` : ''}`;
    const floor = !hasStack(v.list.body) && !hasStack(v.edit.body);
    return { ...PEND(q, msg, v.f, floor), taiKhoan: ALIAS[user] };
  }
  C.QT162 = () => pendRole('QA-AT-mttq-xa-a', 'QT162', 'QT_TINH', 'Q-MTTQ-45');
  C.QT163 = () => pendRole('QA-AT-ubnd-xa-a', 'QT163', 'QT_XA', 'Q-MTTQ-45');
  C.QT164 = () => pendRole('QA-AT-mttq-tinh', 'QT164', 'QT_TINH', 'Q-MTTQ-141', { sla: true });
  async function denyRole(user, id) {
    const s = await session(user); const p = s.page;
    if (!s.loggedIn) return R('Blocked', `Không đăng nhập được ${user}.`, '', { cause: 'ACCOUNT' });
    await p.goto(BASE + '/admin/Home', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
    const menu = await menuHasItem(p);
    const a = await accessCheck(p, BASE + '/admin/WorkflowConfig'); const f1 = await shot(p, id, 'danh-sach');
    const b = id === 'QT165' ? await accessCheck(p, BASE + '/admin/WorkflowConfig/Edit/QT_TINH') : null;
    const f2 = b ? await shot(p, id, 'cau-hinh') : '';
    const api = await apiGet(p, API);
    const ok = !menu && a.denied && !a.rows && (!b || (b.denied && !b.stepsN));
    return P(ok, `Menu có mục=${menu}. Danh sách: HTTP ${a.status} → ${a.url}, chặn=${a.denied}, ${a.rows} dòng, trang «${a.body.slice(0, 80)}». ${b ? `Cấu hình: HTTP ${b.status} → ${b.url}, chặn=${b.denied}, ${b.stepsN} bước, trang «${b.body.slice(0, 80)}». ` : ''}API danh sách QT trả HTTP ${api.status}.`, [f1, f2].filter(Boolean).join(' · '), { taiKhoan: ALIAS[user] });
  }
  C.QT165 = () => denyRole('QA-AT-admin-ubnd', 'QT165');
  C.QT166 = () => denyRole('QA-AT-viewer-tinh', 'QT166');

  // ===== Q-MTTQ-121: case sửa bản nháp (chỉ chạy với --sua) =====
  // Số bước trong case là baseline 10/08; runner dùng bước thứ n trên rail và ghi tên bước thật vào kết quả.
  async function nameAt(p, n) { await pickStep(p, n); return p.$eval('#f-name', (e) => e.value); }
  async function setName(p, n, v) { await pickStep(p, n); await p.fill('#f-name', v); await p.dispatchEvent('#f-name', 'change'); }
  async function reopen(p, code, n) { await openEdit(p, code); if (n) await pickStep(p, n); }
  async function listLabel(p, code) { await openList(p); const r = (await listRows(p)).find((x) => x[0] === code); return r ? { draft: r[3], pub: r[4] } : null; }

  C.QT132 = () => withDraft('QT132', 'QT_XA', async (s) => {
    const p = s.page;
    const l0 = await listLabel(p, 'QT_XA');
    await openEdit(p, 'QT_XA');
    const ten0 = await nameAt(p, 4);
    await setName(p, 4, 'QA-AUTOTEST lưu nháp');
    const v = await saveDraft(p);
    const f1 = await shot(p, 'QT132', 'sau-luu');
    const urlAfter = p.url().replace(BASE, '');
    const l1 = await listLabel(p, 'QT_XA');
    const f2 = await shot(p, 'QT132', 'danh-sach');
    await reopen(p, 'QT_XA', 4);
    const ten1 = await p.$eval('#f-name', (e) => e.value);
    const f3 = await shot(p, 'QT132', 'mo-lai');
    const vn = /[À-ỹ]/.test(v.msg);
    const ok = v.ok && vn && !!l1 && l1.draft !== '—' && l1.pub === l0?.pub && ten1 === 'QA-AUTOTEST lưu nháp';
    return P(ok, `Bước 4 «${ten0}». ${saveTxt(v)}; sau khi lưu ở ${urlAfter}. Danh sách: nháp ${l0?.draft} → ${l1?.draft}, XB ${l0?.pub} → ${l1?.pub}. Mở lại bước 4: «${ten1}».`, [f1, f2, f3].join(' · '));
  });

  // ---- tiện ích cho case sửa ----
  async function codeAt(p, n) { return p.locator('.cfg-step-row').nth(n - 1).getAttribute('data-step-code'); }
  const okSaved = (v) => v.ok && /lưu/i.test(v.msg);
  const vnMsg = (s) => /[À-ỹ]/.test(s || '');
  const show = (s) => JSON.stringify(s);
  const stepOf = (d, code) => d.steps.find((x) => x.code === code);
  const othersSame = (snap, d, code) => JSON.stringify(snap.steps.filter((x) => x.code !== code)) === JSON.stringify(d.steps.filter((x) => x.code !== code));
  const floorOk = (v, snap, d, code) => !v.s5 && !v.stack && othersSame(snap, d, code);
  const floorTxt = (v, snap, d, code) => `Sàn: 5xx=${v.s5}, stack=${v.stack}, bước khác giữ nguyên=${othersSame(snap, d, code)}`;
  async function fieldState(p, sel) {
    return p.$eval(sel, (e) => ({ v: e.value, msg: e.validationMessage, invalid: e.classList.contains('is-invalid') || e.getAttribute('aria-invalid') === 'true', focus: document.activeElement === e, border: getComputedStyle(e).borderColor }));
  }
  async function pasteInto(p, sel, text) {
    await p.focus(sel);
    await p.keyboard.press('Control+A'); await p.keyboard.press('Delete');
    await p.keyboard.insertText(text);
    await p.dispatchEvent(sel, 'change');
  }
  async function typeInto(p, sel, text) {
    await p.focus(sel);
    await p.keyboard.press('Control+A'); await p.keyboard.press('Delete');
    if (text) await p.keyboard.type(text);
    await p.dispatchEvent(sel, 'change');
    return p.$eval(sel, (e) => e.value);
  }
  async function selectBy(p, sel, re) {
    const opts = await p.$$eval(`${sel} option`, (os) => os.map((o) => ({ v: o.value, t: o.text.replace(/\s+/g, ' ').trim() })));
    const o = opts.find((x) => re.test(x.t) || re.test(x.v));
    if (!o) return { found: false, opts };
    await p.selectOption(sel, o.v); await p.dispatchEvent(sel, 'change');
    return { found: true, t: o.t, v: o.v, opts };
  }
  async function setFlag(p, id, on) {
    const was = await p.isChecked(`#${id}`);
    if (was !== on) await p.click(`#${id}`, { force: true });
    await p.waitForTimeout(250);
    return { was, now: await p.isChecked(`#${id}`) };
  }
  // Mở cấu hình, chọn bước thứ n, chạy mutate, Lưu nháp, đọc lại bản nháp qua API.
  async function editSave(s, id, code, n, mutate, tag = 'luu') {
    const p = s.page;
    await openEdit(p, code); await pickStep(p, n);
    const stepCode = await codeAt(p, n);
    const stepName = await p.$eval('#f-name', (e) => e.value);
    const m = mutate ? await mutate(p) : null;
    const v = await saveDraft(p);
    const f = await shot(p, id, tag);
    const d = await draftGet(p, code);
    return { p, stepCode, stepName, m, v, f, d, st: stepOf(d, stepCode) };
  }
  async function reopenForm(p, code, n) { await reopen(p, code, n); return form(p); }

  // ---- UC-02 Tên bước ----
  async function nameSave(s, id, code, n, value, how = 'fill') {
    const r = await editSave(s, id, code, n, async (p) => {
      if (how === 'paste') await pasteInto(p, '#f-name', value);
      else { await p.fill('#f-name', value); await p.dispatchEvent('#f-name', 'change'); }
      return fieldState(p, '#f-name');
    });
    r.field = await fieldState(r.p, '#f-name');
    return r;
  }
  const nameObs = (r, snap) => `Bước ${r.stepCode} «${r.stepName}». ${saveTxt(r.v)}. Ô Tên sau khi bấm lưu: ${show(r.field.v)}${r.field.msg ? `, thông báo trình duyệt «${r.field.msg}»` : ''}, viền lỗi=${r.field.invalid}, focus=${r.field.focus}. Bản nháp lưu tên ${show(r.st?.name)}. ${floorTxt(r.v, snap, r.d, r.stepCode)}`;

  C.QT14 = () => withDraft('QT14', 'QT_TINH', async (s) => {
    const val = 'QA-AUTOTEST Phân loại MTTQ tỉnh';
    const r = await nameSave(s, 'QT14', 'QT_TINH', 1, val);
    const f1 = await reopenForm(r.p, 'QT_TINH', 1);
    await r.p.reload({ waitUntil: 'domcontentloaded' }); await waitSteps(r.p); await pickStep(r.p, 1);
    const f5 = await r.p.$eval('#f-name', (e) => e.value);
    const f2 = await shot(r.p, 'QT14', 'sau-f5');
    return P(okSaved(r.v) && f1.name === val && f5 === val, `Bước ${r.stepCode} «${r.stepName}». ${saveTxt(r.v)}. Mở lại: «${f1.name}». Sau F5: «${f5}».`, `${r.f} · ${f2}`);
  });
  C.QT16 = () => withDraft('QT16', 'QT_TINH', async (s, snap) => {
    const r = await nameSave(s, 'QT16', 'QT_TINH', 1, '');
    return PEND('Q-MTTQ-124', nameObs(r, snap), r.f, floorOk(r.v, snap, r.d, r.stepCode));
  });
  C.QT17 = () => withDraft('QT17', 'QT_TINH', async (s, snap) => {
    const r = await nameSave(s, 'QT17', 'QT_TINH', 1, '     ');
    return PEND('Q-MTTQ-125', nameObs(r, snap), r.f, floorOk(r.v, snap, r.d, r.stepCode));
  });
  C.QT18 = () => withDraft('QT18', 'QT_TINH', async (s, snap) => {
    const r = await nameSave(s, 'QT18', 'QT_TINH', 1, '  QA-AUTOTEST trim  ');
    const f1 = await reopenForm(r.p, 'QT_TINH', 1);
    const f2 = await shot(r.p, 'QT18', 'mo-lai');
    if (!okSaved(r.v)) return R('Failed', `Bước 3 kỳ vọng lưu thành công. ${nameObs(r, snap)}`, r.f);
    return PEND('Q-MTTQ-125', `${saveTxt(r.v)}. Lưu trên server: ${show(r.st?.name)}; mở lại ô hiện ${show(f1.name)} (cắt khoảng trắng=${f1.name === 'QA-AUTOTEST trim'})`, `${r.f} · ${f2}`, floorOk(r.v, snap, r.d, r.stepCode));
  });
  function nameRoundTrip(id, code, n, val, how, grade) {
    return withDraft(id, code, async (s) => {
      const r = await nameSave(s, id, code, n, val, how);
      const f1 = await reopenForm(r.p, code, n);
      const rail = (await steps(r.p))[n - 1]?.name;
      const f2 = await shot(r.p, id, 'mo-lai');
      return grade({ r, f1, rail, shots: `${r.f} · ${f2}` });
    });
  }
  C.QT19 = () => {
    const val = 'QA-AUTOTEST Bước Thẩm Định 2026';
    return nameRoundTrip('QT19', 'QT_TINH', 4, val, 'fill', (x) => P(okSaved(x.r.v) && x.f1.name === val, `Bước ${x.r.stepCode} «${x.r.stepName}». ${saveTxt(x.r.v)}. Mở lại ô Tên ${show(x.f1.name)}, rail ${show(x.rail)}.`, x.shots));
  };
  C.QT20 = async () => R('Blocked', 'Cần bật bộ gõ Unikey/EVKey kiểu Telex trên hệ điều hành; trình duyệt headless không có bộ gõ tiếng Việt. Chạy tay.', '', { cause: 'TOOL' });
  C.QT21 = () => {
    const val = 'QA-AUTOTEST @#$%^*~/\\,|;:(){}[]+=?!_- -- /* {{ }} ${ }';
    return nameRoundTrip('QT21', 'QT_TINH', 4, val, 'paste', (x) => P(okSaved(x.r.v) && !x.r.v.s5 && x.f1.name === val, `Bước ${x.r.stepCode}. ${saveTxt(x.r.v)}. Mở lại ô Tên ${show(x.f1.name)} (giống hệt=${x.f1.name === val}).`, x.shots));
  };
  C.QT22 = () => {
    const val = 'QA-AUTOTEST 😀';
    return nameRoundTrip('QT22', 'QT_TINH', 4, val, 'fill', (x) => {
      const saved = okSaved(x.r.v);
      return P(!x.r.v.s5 && (saved ? x.f1.name === val : vnMsg(x.r.v.msg)), `Bước ${x.r.stepCode}. ${saveTxt(x.r.v)}. Mở lại ô Tên ${show(x.f1.name)}, rail ${show(x.rail)}.`, x.shots);
    });
  };
  C.QT23 = () => withDraft('QT23', 'QT_TINH', async (s) => {
    const nfc = 'QA-AUTOTEST Thẩm định'.normalize('NFC'); const nfd = nfc.normalize('NFD');
    const a = await nameSave(s, 'QT23', 'QT_TINH', 4, nfd, 'paste');
    const fa = await reopenForm(a.p, 'QT_TINH', 4); const sa = await shot(a.p, 'QT23', 'nfd-mo-lai');
    const b = await nameSave(s, 'QT23', 'QT_TINH', 4, nfc, 'paste');
    const fb = await reopenForm(b.p, 'QT_TINH', 4); const sb = await shot(b.p, 'QT23', 'nfc-mo-lai');
    const form = (x) => (x === x.normalize('NFC') ? 'NFC' : 'NFD');
    const ok = okSaved(a.v) && okSaved(b.v) && fa.name.normalize('NFC') === nfc && fb.name.normalize('NFC') === nfc;
    return P(ok, `NFD: ${saveTxt(a.v)}, server lưu dạng ${form(a.st?.name || '')}, mở lại «${fa.name}». NFC: ${saveTxt(b.v)}, server lưu dạng ${form(b.st?.name || '')}, mở lại «${fb.name}». Hai lần hiển thị giống nhau sau chuẩn hoá=${fa.name.normalize('NFC') === fb.name.normalize('NFC')}. Tách dấu nhìn bằng mắt: xem ảnh.`, `${a.f} · ${sa} · ${b.f} · ${sb}`);
  });
  C.QT24 = () => nameRoundTrip('QT24', 'QT_TINH', 4, 'QA-AUTOTEST dòng 1\ndòng 2\tcột', 'paste', (x) => P(!x.r.v.s5 && !x.r.v.stack, `Bước ${x.r.stepCode}. ${saveTxt(x.r.v)}. Ô sau khi dán ${show(x.r.field.v)}; server lưu ${show(x.r.st?.name)}; mở lại ${show(x.f1.name)}; rail ${show(x.rail)}. Phần hiển thị một dòng là ASSUMPTION, không chấm.`, x.shots));
  C.QT25 = () => withDraft('QT25', 'QT_TINH', async (s, snap) => {
    const r = await nameSave(s, 'QT25', 'QT_TINH', 4, '\u00A0\u00A0\u200B', 'paste');
    return PEND('Q-MTTQ-125', nameObs(r, snap), r.f, floorOk(r.v, snap, r.d, r.stepCode));
  });
  C.QT26 = () => withDraft('QT26', 'QT_TINH', async (s) => {
    const out = []; const shots = []; let ok = true;
    for (const val of ['null', 'undefined', '0', "O'Brien", 'Anh-Tuấn']) {
      const r = await nameSave(s, 'QT26', 'QT_TINH', 4, val);
      const f1 = await reopenForm(r.p, 'QT_TINH', 4);
      shots.push(await shot(r.p, 'QT26', `gia-tri-${out.length + 1}`));
      const good = okSaved(r.v) && f1.name === val;
      ok = ok && good;
      out.push(`«${val}»: ${r.v.sent ? `HTTP ${r.v.status}` : 'không gửi'}, mở lại ${show(f1.name)}`);
    }
    return P(ok, out.join(' · '), shots.join(' · '));
  });
  C.QT27 = () => {
    const val = 'QA-AUTOTEST ' + 'a'.repeat(9988);
    return nameRoundTrip('QT27', 'QT_TINH', 4, val, 'paste', (x) => P(!x.r.v.s5 && !x.r.v.stack, `Gửi ${val.length} ký tự. ${saveTxt(x.r.v)}. Ô nhận ${x.r.field.v.length} ký tự (maxlength ô cắt=${x.r.field.v.length < val.length}); server lưu ${x.r.st?.name?.length ?? '?'} ký tự; mở lại ${x.f1.name.length} ký tự. Chỉ chấm sàn, độ dài tối đa chờ Q-MTTQ-126.`, x.shots));
  };
  C.QT30 = async () => R('Blocked', 'Cần kéo-thả chữ từ Notepad của hệ điều hành vào ô; headless không có Notepad. Chạy tay.', '', { cause: 'TOOL' });
  C.QT31 = () => withDraft('QT31', 'QT_TINH', async (s, snap) => {
    const r = await nameSave(s, 'QT31', 'QT_TINH', 1, '');
    if (okSaved(r.v) && !r.field.msg) return R('Not test', `QT16 không ra lỗi: tên rỗng vẫn lưu được (${saveTxt(r.v)}). Case này chỉ chạy khi có lỗi.`, r.f);
    const bubble = r.field.msg && !vnMsg(r.field.msg);
    const msg = r.v.msg || r.v.err || r.field.msg;
    return P(!bubble && vnMsg(msg), `${nameObs(r, snap)}. Câu thông báo: «${msg}».`, r.f);
  });

  // ---- UC-03 Loại xử lý chính / Trạng thái ----
  async function selectSave(id, code, n, sel, re, { f5 = false } = {}) {
    return withDraft(id, code, async (s, snap) => {
      let pick;
      const r = await editSave(s, id, code, n, async (p) => {
        const before = await p.$eval(sel, (e) => e.selectedOptions[0]?.text.trim());
        pick = await selectBy(p, sel, re);
        return before;
      });
      if (!pick.found) return R('Not test', `Ô ${sel} không có lựa chọn khớp ${re}. Lựa chọn: ${pick.opts.map((o) => o.t).join(' | ')}`, r.f);
      await reopen(r.p, code, n);
      let after = await r.p.$eval(sel, (e) => e.selectedOptions[0]?.text.trim());
      let afterF5 = null;
      if (f5) { await r.p.reload({ waitUntil: 'domcontentloaded' }); await waitSteps(r.p); await pickStep(r.p, n); afterF5 = await r.p.$eval(sel, (e) => e.selectedOptions[0]?.text.trim()); }
      const f2 = await shot(r.p, id, 'mo-lai');
      const ok = okSaved(r.v) && after === pick.t && (!f5 || afterF5 === pick.t);
      return P(ok, `Bước ${r.stepCode} «${r.stepName}»: «${r.m}» → chọn «${pick.t}»${r.m === pick.t ? ' (giá trị gốc đã là giá trị này)' : ''}. ${saveTxt(r.v)}. Mở lại: «${after}»${f5 ? `; sau F5: «${afterF5}»` : ''}.`, `${r.f} · ${f2}`);
    });
  }
  C.QT32 = async () => {
    const s = await session('admin', { edit: true });
    await s.page.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
    const d = await draftGet(s.page, 'QT_TINH');
    let idx = d.steps.findIndex((x) => x.handlerUnitType === 'SO_NGANH');
    if (idx < 0) idx = d.steps.findIndex((x) => x.handlerUnitType && x.handlerUnitType !== 'UBND');
    if (idx < 0) return R('Blocked', 'Không có bước nào của QT_TINH có Loại xử lý chính khác UBND.', '', { cause: 'DATA' });
    return selectSave('QT32', 'QT_TINH', idx + 1, '#f-primary-handler', /^UBND/, { f5: true });
  };
  C.QT37 = () => selectSave('QT37', 'QT_TINH', 3, '#f-primary-handler', /^MTTQ \(MTTQ\)/);
  C.QT38 = () => selectSave('QT38', 'QT_TINH', 3, '#f-primary-handler', /^HĐND/);
  C.QT39 = () => selectSave('QT39', 'QT_TINH', 3, '#f-primary-handler', /^Sở/);
  C.QT40 = () => selectSave('QT40', 'QT_TINH', 3, '#f-primary-handler', /bước trước/);
  C.QT42 = () => withDraft('QT42', 'QT_TINH', async (s, snap) => {
    const p = s.page; await openEdit(p, 'QT_TINH'); await pickStep(p, 3);
    const opts = await p.$$eval('#f-primary-handler option', (os) => os.map((o) => ({ v: o.value, t: o.text.trim() })));
    const blank = opts.find((o) => !o.t || /^-+\s*Chọn|^—\s*$/.test(o.t));
    const f = await shot(p, 'QT42', 'lua-chon');
    if (!blank) return R('Not test', `Danh sách Loại xử lý chính không có dòng rỗng. Lựa chọn: ${opts.map((o) => `${o.t || '(rỗng)'}=${show(o.v)}`).join(' | ')}. «Xử lý chính của bước trước» là lựa chọn có nghĩa, không phải dòng rỗng.`, f);
    await p.selectOption('#f-primary-handler', blank.v); await p.dispatchEvent('#f-primary-handler', 'change');
    const v = await saveDraft(p); const d = await draftGet(p, 'QT_TINH'); const code = await codeAt(p, 3);
    return PEND('Q-MTTQ-124', `Chọn dòng «${blank.t}». ${saveTxt(v)}. Server lưu ${show(stepOf(d, code)?.handlerUnitType)}. ${floorTxt(v, snap, d, code)}`, `${f} · ${await shot(p, 'QT42', 'luu')}`, floorOk(v, snap, d, code));
  });
  C.QT43 = () => withDraft('QT43', 'QT_XA', async (s, snap) => {
    let pick;
    const r = await editSave(s, 'QT43', 'QT_XA', 1, async (p) => { pick = await selectBy(p, '#f-primary-handler', /bước trước/); });
    return PEND('Q-MTTQ-128', `Bước ${r.stepCode} «${r.stepName}» (bước đầu, không có bước trước) chọn «${pick.t}». ${saveTxt(r.v)}. Server lưu loại xử lý ${show(r.st?.handlerUnitType)}. ${floorTxt(r.v, snap, r.d, r.stepCode)}`, r.f, floorOk(r.v, snap, r.d, r.stepCode));
  });
  C.QT44 = () => selectSave('QT44', 'QT_XA', 2, '#f-status', /CLASSIFIED_HDND/);
  C.QT47 = () => selectSave('QT47', 'QT_XA', 3, '#f-status', /Không gán/);
  C.QT49 = async () => R('Blocked', 'Case phải thêm rồi ngưng/xoá trạng thái QA_AUTOTEST_TT ở Danh mục › Trạng thái dùng chung (chạy cùng QT48). D-11 chỉ cho sửa bản nháp quy trình, không cho sửa Danh mục.', '', { cause: 'SCOPE' });
  C.QT50 = async () => {
    const s = await session('admin', { edit: true });
    await s.page.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
    const d = await draftGet(s.page, 'QT_XA');
    const codes = new Set(d.stepActions.filter((a) => a.actionCode === 'WRITE_PETITION_RESULT' && a.isActive).map((a) => a.stepCode));
    const idx = d.steps.findIndex((x) => codes.has(x.code));
    if (idx < 0) return R('Blocked', 'QT_XA không có bước nào bật «Xử lý kết quả hồ sơ».', '', { cause: 'DATA' });
    return selectSave('QT50', 'QT_XA', idx + 1, '#f-write-status', /IN_PROGRESS/);
  };
  C.QT52 = async () => {
    const s = await session('admin', { edit: true });
    await s.page.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
    const d = await draftGet(s.page, 'QT_XA');
    const cur = d.stepActions.find((a) => a.stepCode === d.steps[0].code && a.actionCode === 'CLASSIFY_PETITION');
    if (!cur) return R('Blocked', 'B1 QT_XA không bật «Phân loại hồ sơ» nên không có ô Trạng thái sau khi lưu phân loại.', '', { cause: 'DATA' });
    return selectSave('QT52', 'QT_XA', 1, '#f-classify-status', cur.resultStatusCode === 'CLASSIFIED_MTTQ' ? /Không đổi/ : /CLASSIFIED_MTTQ/);
  };

  // ---- UC-05 Nút chuyển bước (popup) ----
  async function addTr(p, name, toCode, { note = false } = {}) {
    await openAdd(p);
    await p.fill('#tr-name', name);
    const opts = await p.$$eval('#tr-to option', (os) => os.map((o) => ({ v: o.value, t: o.text.replace(/\s+/g, ' ').trim(), title: o.title || '' })));
    const o = toCode ? (opts.find((x) => x.v === toCode) || opts.find((x) => x.title.includes(toCode))) : null;
    if (o) { await p.selectOption('#tr-to', o.v); await p.dispatchEvent('#tr-to', 'change'); }
    if (note) await setFlag(p, 'tr-requires-note', true);
    await p.click('#btn-transition-confirm');
    await p.waitForTimeout(500);
    if (await p.locator('#modal-add-transition.show').count()) { const msg = await popupText(p); await closeModal(p); return { ok: false, msg, opts }; }
    return { ok: true, to: o?.t, opts };
  }
  const trFrom = (d, from) => d.transitions.filter((t) => t.fromStepCode === from && t.isActive !== false).sort((a, b) => a.sortOrder - b.sortOrder);
  const trTxt = (arr) => arr.map((t) => `${t.displayName}→${t.toStepCode}${t.requiresNote ? ' (lý do)' : ''}`).join(' | ') || '(không có)';
  async function uiRows(p) { return (await trRows(p)).rows.map((x) => x.replace(/^⋮⋮\s*/, '')); }
  // n: bước thứ n trên rail; adds: [[nhãn, bước đích thứ m, {note}]]; after: thao tác thêm trước khi lưu.
  function trCase(id, code, n, adds, grade, after) {
    return withDraft(id, code, async (s, snap) => {
      const p = s.page;
      await openEdit(p, code); await pickStep(p, n);
      const from = await codeAt(p, n); const stepName = await p.$eval('#f-name', (e) => e.value);
      const rows0 = await uiRows(p);
      const res = [];
      for (const [label, m, opt] of adds) res.push({ label, ...(await addTr(p, label, m ? await codeAt(p, m) : null, opt)) });
      const ex = after ? await after(p) : null;
      const rowsBefore = await uiRows(p);
      const v = await saveDraft(p);
      const f1 = await shot(p, id, 'luu');
      const d = await draftGet(p, code);
      await reopen(p, code, n);
      const rows1 = await uiRows(p);
      const f2 = await shot(p, id, 'mo-lai');
      const old = trFrom(snap, from); const now = trFrom(d, from);
      const obs = `Bước ${from} «${stepName}». Trước: ${trTxt(old)}. Thêm: ${res.map((x) => `«${x.label}» ${x.ok ? `→ ${x.to || '(không chọn đích)'}` : `popup không nhận: «${x.msg}»`}`).join('; ')}. ${saveTxt(v)}. Server: ${trTxt(now)}. Mở lại: ${rows1.join(' | ')}`;
      return grade({ p, v, d, snap, from, old, now, res, ex, rows0, rowsBefore, rows1, obs, shots: `${f1} · ${f2}`, floor: !v.s5 && !v.stack });
    });
  }
  const keepsOld = (old, now) => old.every((o) => now.some((x) => x.actionCode === o.actionCode && x.displayName === o.displayName && x.toStepCode === o.toStepCode));
  const hasTr = (now, label, to) => now.some((x) => x.displayName === label && (!to || x.toStepCode === to));
  C.QT54 = () => trCase('QT54', 'QT_XA', 1, [['QA-AUTOTEST Chuyển thử', 3]], (x) => P(okSaved(x.v) && hasTr(x.now, 'QA-AUTOTEST Chuyển thử', x.snap.steps[2].code) && keepsOld(x.old, x.now), x.obs, x.shots));
  C.QT58 = () => trCase('QT58', 'QT_XA', 4, [['QA-AUTOTEST từ B4', 3]], (x) => P(okSaved(x.v) && hasTr(x.now, 'QA-AUTOTEST từ B4') && keepsOld(x.old, x.now), x.obs, x.shots));
  C.QT59 = () => trCase('QT59', 'QT_TINH', 2, [['QA-AUTOTEST B2 thêm', 4]], (x) => {
    const order = (arr) => arr.filter((t) => !/^QA-AUTOTEST/.test(t.displayName)).map((t) => t.displayName);
    const pos = x.now.findIndex((t) => t.displayName === 'QA-AUTOTEST B2 thêm');
    return P(okSaved(x.v) && pos >= 0 && JSON.stringify(order(x.old)) === JSON.stringify(order(x.now)), `${x.obs}. Nút mới ở vị trí ${pos + 1}/${x.now.length}.`, x.shots);
  });
  C.QT66 = () => trCase('QT66', 'QT_XA', 1, [['QA-AUTOTEST a', 2], ['QA-AUTOTEST b', 3]], async (x) => {
    await x.p.reload({ waitUntil: 'domcontentloaded' }); await waitSteps(x.p); await pickStep(x.p, 1);
    const rows = await uiRows(x.p); const f = await shot(x.p, 'QT66', 'sau-f5');
    const empties = rows.filter((r) => !norm(r) || /^→/.test(norm(r))).length;
    return P(okSaved(x.v) && hasTr(x.now, 'QA-AUTOTEST a', x.snap.steps[1].code) && hasTr(x.now, 'QA-AUTOTEST b', x.snap.steps[2].code) && empties === 0, `${x.obs}. Sau F5: ${rows.join(' | ')} (dòng trống ${empties}).`, `${x.shots} · ${f}`);
  });
  C.QT67 = () => trCase('QT67', 'QT_XA', 1, [['QA-AUTOTEST a', 2], ['QA-AUTOTEST b', 3], ['QA-AUTOTEST c', 4]], (x) => {
    const q = x.now.filter((t) => /^QA-AUTOTEST [abc]$/.test(t.displayName)).map((t) => t.displayName.slice(-1)).join('');
    return P(okSaved(x.v) && q === 'ac', `${x.obs}. Còn lại theo thứ tự: «${q}».`, x.shots);
  }, (p) => rowAction(p, 'QA-AUTOTEST b', 'Xóa'));
  C.QT68 = () => trCase('QT68', 'QT_XA', 1, [['QA-AUTOTEST a', 2], ['QA-AUTOTEST b', 3], ['QA-AUTOTEST c', 4]], (x) => {
    const q = x.now.filter((t) => /^QA-AUTOTEST [abc]$/.test(t.displayName)).map((t) => t.displayName.slice(-1)).join('');
    return P(okSaved(x.v) && q === 'ab', `${x.obs}. Còn lại theo thứ tự: «${q}».`, x.shots);
  }, (p) => rowAction(p, 'QA-AUTOTEST c', 'Xóa'));
  C.QT71 = () => trCase('QT71', 'QT_XA', 1, [['QA-AUTOTEST trùng', 2], ['QA-AUTOTEST trùng', 2]], (x) => PEND('Q-MTTQ-131', `${x.obs}. Số nút «QA-AUTOTEST trùng» trên server: ${x.now.filter((t) => t.displayName === 'QA-AUTOTEST trùng').length}, mã: ${x.now.filter((t) => t.displayName === 'QA-AUTOTEST trùng').map((t) => t.actionCode).join(', ')}`, x.shots, x.floor));
  C.QT73 = () => trCase('QT73', 'QT_XA', 1, [['QA-AUTOTEST Chuyển HĐND xã', 2]], (x) => P(okSaved(x.v) && hasTr(x.now, 'QA-AUTOTEST Chuyển HĐND xã') && x.rows1.some((r) => r.includes('QA-AUTOTEST Chuyển HĐND xã')), x.obs, x.shots));
  C.QT74 = () => trCase('QT74', 'QT_XA', 1, [['', 2]], (x) => PEND('Q-MTTQ-124', x.obs, x.shots, x.floor));
  C.QT75 = () => trCase('QT75', 'QT_XA', 1, [['     ', 2]], (x) => PEND('Q-MTTQ-125', `${x.obs}. Nhãn lưu trên server: ${x.now.filter((t) => !x.old.some((o) => o.actionCode === t.actionCode)).map((t) => show(t.displayName)).join(', ') || '(không có nút mới)'}`, x.shots, x.floor));
  C.QT76 = () => {
    const label = 'QA-AUTOTEST @#$%&\'" <b>đậm</b>';
    return trCase('QT76', 'QT_XA', 1, [[label, 2]], async (x) => {
      const html = await x.p.evaluate((l) => {
        const row = [...document.querySelectorAll('#transition-list .cfg-action-row')].find((r) => r.innerText.includes('QA-AUTOTEST @#$%'));
        const lab = row?.querySelector('.cfg-action-label strong');
        return row ? { text: lab?.textContent, bTag: !!lab?.querySelector('b'), weightDam: lab?.querySelector('b') ? getComputedStyle(lab.querySelector('b')).fontWeight : null } : null;
      }, label);
      return P(okSaved(x.v) && hasTr(x.now, label) && html && html.text === label && !html.bTag, `${x.obs}. Dòng trên màn: chữ ${show(html?.text)}, có thẻ <b> thật=${html?.bTag}.`, x.shots);
    });
  };
  C.QT77 = () => trCase('QT77', 'QT_XA', 1, [['QA-AUTOTEST Duyệt 😀', 2]], (x) => {
    const saved = okSaved(x.v) && x.res[0].ok;
    return P(!x.v.s5 && (saved ? hasTr(x.now, 'QA-AUTOTEST Duyệt 😀') && x.rows1.some((r) => r.includes('😀')) : vnMsg(x.res[0].msg || x.v.msg)), x.obs, x.shots);
  });
  C.QT79 = () => withDraft('QT79', 'QT_XA', async (s) => {
    const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 1);
    const from = await codeAt(p, 1); const to3 = await codeAt(p, 3); const to4 = await codeAt(p, 4);
    const a = await addTr(p, 'QA-AUTOTEST đích', to3);
    const v1 = await saveDraft(p);
    await rowAction(p, 'QA-AUTOTEST đích', 'Sửa');
    const modalOpen = await p.locator('#modal-add-transition.show').count();
    if (modalOpen) { await p.selectOption('#tr-to', to4).catch(() => {}); await p.dispatchEvent('#tr-to', 'change'); await p.click('#btn-transition-confirm'); await p.waitForTimeout(500); }
    const v2 = await saveDraft(p);
    const d = await draftGet(p, 'QT_XA');
    await reopen(p, 'QT_XA', 1); const rows = await uiRows(p); const f = await shot(p, 'QT79', 'mo-lai');
    const t = trFrom(d, from).find((x) => x.displayName === 'QA-AUTOTEST đích');
    return P(a.ok && okSaved(v1) && okSaved(v2) && t?.toStepCode === to4, `Thêm «QA-AUTOTEST đích» → ${to3}: ${a.ok}. Lần 1 ${saveTxt(v1)}. Menu «Sửa» mở popup=${!!modalOpen}, đổi đích → ${to4}. Lần 2 ${saveTxt(v2)}. Server: đích ${t?.toStepCode}. Mở lại: ${rows.join(' | ')}`, f);
  });
  C.QT81 = () => withDraft('QT81', 'QT_XA', async (s) => {
    const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 1); await openAdd(p);
    const opts = await p.$$eval('#tr-to option', (os) => os.map((o) => ({ v: o.value, t: o.text.trim() })));
    const blank = opts.find((o) => !o.v);
    const f = await shot(p, 'QT81', 'o-dich');
    if (!blank) { await closeModal(p); return PEND('Q-MTTQ-124', `Ô «Đến bước» không có lựa chọn trống (${opts.length} bước, mặc định «${opts[0]?.t}») — không bỏ trống được đích qua giao diện. Không lưu`, f); }
    await p.fill('#tr-name', 'QA-AUTOTEST không đích'); await p.selectOption('#tr-to', ''); await p.click('#btn-transition-confirm'); await p.waitForTimeout(500);
    const still = await p.locator('#modal-add-transition.show').count(); const msg = await popupText(p);
    if (still) await closeModal(p);
    const v = still ? { sent: false, msg: '' } : await saveDraft(p);
    return PEND('Q-MTTQ-124', `Chọn đích trống: popup còn mở=${!!still}, thông báo «${msg}». ${still ? 'Không lưu' : saveTxt(v)}`, f, !v.s5);
  });
  C.QT83 = () => withDraft('QT83', 'QT_XA', async (s) => {
    const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 1);
    const from = await codeAt(p, 1);
    const a = await addTr(p, 'QA-AUTOTEST lý do', await codeAt(p, 2), { note: true });
    const v1 = await saveDraft(p); const d1 = await draftGet(p, 'QT_XA');
    await reopen(p, 'QT_XA', 1); const f1 = await shot(p, 'QT83', 'da-tich');
    await rowAction(p, 'QA-AUTOTEST lý do', 'Sửa');
    const uiNote1 = await p.isChecked('#tr-requires-note').catch(() => null);
    await setFlag(p, 'tr-requires-note', false); await p.click('#btn-transition-confirm'); await p.waitForTimeout(500);
    const v2 = await saveDraft(p); const d2 = await draftGet(p, 'QT_XA');
    await reopen(p, 'QT_XA', 1); const f2 = await shot(p, 'QT83', 'bo-tich');
    const n1 = trFrom(d1, from).find((x) => x.displayName === 'QA-AUTOTEST lý do')?.requiresNote;
    const n2 = trFrom(d2, from).find((x) => x.displayName === 'QA-AUTOTEST lý do')?.requiresNote;
    return P(a.ok && okSaved(v1) && okSaved(v2) && n1 === true && uiNote1 === true && n2 === false, `Thêm có tích lý do: ${a.ok}. Lần 1 ${saveTxt(v1)}; server requiresNote=${n1}; mở lại popup Sửa thấy tích=${uiNote1}. Bỏ tích, lần 2 ${saveTxt(v2)}; server requiresNote=${n2}.`, `${f1} · ${f2}`);
  });
  C.QT88 = () => withDraft('QT88', 'QT_XA', async (s) => {
    const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 1);
    const from = await codeAt(p, 1);
    await addTr(p, 'QA-AUTOTEST thứ 1', await codeAt(p, 2)); await addTr(p, 'QA-AUTOTEST thứ 2', await codeAt(p, 3));
    const v1 = await saveDraft(p);
    const r2 = p.locator('#transition-list .cfg-action-row', { hasText: 'QA-AUTOTEST thứ 2' }).first();
    const r1 = p.locator('#transition-list .cfg-action-row', { hasText: 'QA-AUTOTEST thứ 1' }).first();
    await r2.locator('.cfg-drag-handle').dragTo(r1, { targetPosition: { x: 20, y: 3 } }).catch(() => {});
    await p.waitForTimeout(500);
    const ui = (await uiRows(p)).filter((r) => r.includes('QA-AUTOTEST thứ'));
    const f1 = await shot(p, 'QT88', 'sau-keo');
    const moved = ui[0]?.includes('thứ 2');
    if (!moved) return R('Blocked', `Kéo-thả bằng Playwright (HTML5 drag) không đổi được thứ tự: ${ui.join(' | ')}. Lưu lần 1 ${saveTxt(v1)}. Chạy tay phần kéo-thả.`, f1, { cause: 'TOOL' });
    const v2 = await saveDraft(p); const d = await draftGet(p, 'QT_XA');
    await reopen(p, 'QT_XA', 1); const ui2 = (await uiRows(p)).filter((r) => r.includes('QA-AUTOTEST thứ'));
    await p.reload({ waitUntil: 'domcontentloaded' }); await waitSteps(p); await pickStep(p, 1);
    const ui3 = (await uiRows(p)).filter((r) => r.includes('QA-AUTOTEST thứ')); const f2 = await shot(p, 'QT88', 'sau-f5');
    const srv = trFrom(d, from).filter((t) => /QA-AUTOTEST thứ/.test(t.displayName)).map((t) => t.displayName.slice(-1)).join('');
    return P(okSaved(v2) && srv === '21' && ui2[0]?.includes('thứ 2') && ui3[0]?.includes('thứ 2'), `Sau kéo trên màn: ${ui.join(' | ')}. ${saveTxt(v2)}. Server thứ tự «${srv}». Mở lại: ${ui2.join(' | ')}. Sau F5: ${ui3.join(' | ')}.`, `${f1} · ${f2}`);
  });

  // ---- UC-06 Cờ hành động / chuyển quy trình ----
  function flagSave(id, code, n, flagId, target, { f5 = false } = {}) {
    return withDraft(id, code, async (s) => {
      let t;
      const r = await editSave(s, id, code, n, async (p) => { t = await setFlag(p, flagId, target); });
      const fr = await reopenForm(r.p, code, n);
      let f5v = null;
      if (f5) { await r.p.reload({ waitUntil: 'domcontentloaded' }); await waitSteps(r.p); await pickStep(r.p, n); f5v = await r.p.isChecked(`#${flagId}`); }
      const f2 = await shot(r.p, id, 'mo-lai');
      const now = fr.flags[flagId]?.on;
      return P(okSaved(r.v) && now === target && (!f5 || f5v === target), `Bước ${r.stepCode} «${r.stepName}»: cờ ${fr.flags[flagId]?.label?.slice(0, 40) || flagId} ${t.was} → ${t.now}${t.was === target ? ' (giá trị gốc đã là giá trị này)' : ''}. ${saveTxt(r.v)}. Mở lại: ${now}${f5 ? `; sau F5: ${f5v}` : ''}.`, `${r.f} · ${f2}`);
    });
  }
  function flagRoundTrip(id, code, n, flagId) {
    return withDraft(id, code, async (s) => {
      const p = s.page;
      await openEdit(p, code); await pickStep(p, n);
      const A = await p.isChecked(`#${flagId}`);
      await setFlag(p, flagId, !A); const v1 = await saveDraft(p);
      const b = (await reopenForm(p, code, n)).flags[flagId]?.on; const f1 = await shot(p, id, 'trang-thai-b');
      await setFlag(p, flagId, A); const v2 = await saveDraft(p);
      const a = (await reopenForm(p, code, n)).flags[flagId]?.on; const f2 = await shot(p, id, 'trang-thai-a');
      return P(okSaved(v1) && okSaved(v2) && b === !A && a === A, `Bước ${await codeAt(p, n)}: cờ ${flagId} A=${A}. Đổi sang B: ${saveTxt(v1)}, mở lại ${b}. Đổi về A: ${saveTxt(v2)}, mở lại ${a}.`, `${f1} · ${f2}`);
    });
  }
  C.QT89 = () => flagSave('QT89', 'QT_TINH', 1, 'f-action-cancel', false, { f5: true });
  C.QT91 = () => flagSave('QT91', 'QT_TINH', 2, 'f-action-cancel', true);
  C.QT95 = () => flagRoundTrip('QT95', 'QT_XA', 4, 'f-action-public');
  C.QT96 = () => flagRoundTrip('QT96', 'QT_XA', 1, 'f-action-classify');
  C.QT97 = () => withDraft('QT97', 'QT_XA', async (s, snap) => {
    const p = s.page;
    const resultOn = (d) => [...new Set(d.stepActions.filter((a) => a.actionCode === 'WRITE_PETITION_RESULT' && a.isActive).map((a) => a.stepCode))];
    const on0 = resultOn(snap);
    await openEdit(p, 'QT_XA');
    const codes = await p.$$eval('.cfg-step-row', (els) => els.map((e) => e.getAttribute('data-step-code')));
    const from = on0.includes('B4') ? 'B4' : on0[0];
    const to = codes.find((c) => c === 'B3' && !on0.includes(c)) || codes.find((c) => !on0.includes(c) && c !== codes[0]);
    if (!from || !to) return R('Blocked', `Không chọn được bước nguồn/đích. Đang bật: ${on0.join(', ')}. Bước: ${codes.join(', ')}`, '', { cause: 'DATA' });
    await pickStep(p, codes.indexOf(from) + 1); const t1 = await setFlag(p, 'f-action-result', false);
    await pickStep(p, codes.indexOf(to) + 1); const t2 = await setFlag(p, 'f-action-result', true);
    const v = await saveDraft(p);
    const f1 = await shot(p, 'QT97', 'luu');
    await reopen(p, 'QT_XA', codes.indexOf(to) + 1); const fTo = await form(p);
    await pickStep(p, codes.indexOf(from) + 1); const fFrom = await form(p);
    const f2 = await shot(p, 'QT97', 'mo-lai');
    const on1 = resultOn(await draftGet(p, 'QT_XA'));
    const ok = okSaved(v) && on1.includes(to) && !on1.includes(from) && fTo.flags['f-action-result']?.on && !fFrom.flags['f-action-result']?.on;
    return P(ok, `Đang bật: ${on0.join(', ')}. ${from}: ${t1.was}→${t1.now}; ${to}: ${t2.was}→${t2.now}. ${saveTxt(v)}. Mở lại: ${to} bật=${fTo.flags['f-action-result']?.on}, ${from} bật=${fFrom.flags['f-action-result']?.on}. Server sau lưu: ${on1.join(', ')}`, `${f1} · ${f2}`);
  });
  C.QT98 = () => withDraft('QT98', 'QT_XA', async (s, snap) => {
    const on0 = new Set(snap.stepActions.filter((a) => a.actionCode === 'WRITE_PETITION_RESULT' && a.isActive).map((a) => a.stepCode));
    const idx = snap.steps.findIndex((x) => !on0.has(x.code) && x.code !== snap.steps[0].code);
    let t;
    const r = await editSave(s, 'QT98', 'QT_XA', idx + 1, async (p) => { t = await setFlag(p, 'f-action-result', true); });
    const on1 = [...new Set(r.d.stepActions.filter((a) => a.actionCode === 'WRITE_PETITION_RESULT' && a.isActive).map((a) => a.stepCode))];
    const ok = r.v.ok && /Đã lưu bản nháp/.test(r.v.msg || '') && [...on0, r.stepCode].every((c) => on1.includes(c));
    return P(ok, `Đang bật: ${[...on0].join(', ')}. Bật thêm ở ${r.stepCode} «${r.stepName}» (${t.was}→${t.now}). ${saveTxt(r.v)}. Sau lưu ${on1.length} bước bật: ${on1.join(', ')} (D-12: được nhiều bước)`, r.f);
  });
  async function crossModal(p) {
    await p.click('#btn-add-cross', { force: true });
    await p.waitForSelector('#modal-add-cross.show', { timeout: 6000 });
    await p.waitForTimeout(500);
    return p.$$eval('#cross-to-process option', (os) => os.map((o) => ({ v: o.value, t: o.text.trim() })));
  }
  async function crossConfirm(p) {
    const b = p.locator('#modal-add-cross .modal-footer button.btn-primary, #modal-add-cross .modal-footer button:has-text("Lưu"), #modal-add-cross .modal-footer button:has-text("Thêm")').first();
    await b.click(); await p.waitForTimeout(600);
    const still = await p.locator('#modal-add-cross.show').count();
    const msg = await popupText(p);
    if (still) { await p.locator('#modal-add-cross .btn-close').click().catch(() => p.keyboard.press('Escape')); await p.waitForTimeout(300); }
    return { ok: !still, msg };
  }
  C.QT99 = () => withDraft('QT99', 'QT_XA', async (s, snap) => {
    const idx = !snap.steps[3].allowsCrossHandoff ? 3 : snap.steps.findIndex((x) => !x.allowsCrossHandoff);
    if (idx < 0) return R('Blocked', 'Mọi bước QT_XA đang bật chuyển quy trình.', '', { cause: 'DATA' });
    let c;
    const r = await editSave(s, 'QT99', 'QT_XA', idx + 1, async (p) => {
      const on = await setFlag(p, 'f-cross', true);
      const procs = await crossModal(p);
      await p.selectOption('#cross-to-process', 'QT_TINH'); await p.dispatchEvent('#cross-to-process', 'change');
      await p.waitForFunction(() => document.getElementById('cross-step-loading')?.hidden !== false, null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(500);
      await p.selectOption('#cross-to-step', 'B1').catch(() => {});
      await p.fill('#cross-name', 'QA-AUTOTEST Chuyển lên tỉnh');
      const note = p.locator('#modal-add-cross input[type=checkbox]').first();
      const hasNote = await note.count();
      if (hasNote && !(await note.isChecked())) await note.check({ force: true });
      c = { on, procs: procs.map((o) => o.v), hasNote, ...(await crossConfirm(p)) };
    });
    const h = r.d.handoffsFrom.find((x) => x.fromStepCode === r.stepCode && x.name === 'QA-AUTOTEST Chuyển lên tỉnh');
    const ok = okSaved(r.v) && c.ok && r.st?.allowsCrossHandoff === true && h?.toProcessCode === 'QT_TINH' && h?.toStepCode === 'B1' && h?.requiresNote === true;
    return P(ok, `Bước ${r.stepCode} «${r.stepName}» (B4 đang ${snap.steps[3].allowsCrossHandoff ? 'bật nên dùng bước khác' : 'tắt'}). Bật cờ ${c.on.was}→${c.on.now}; popup quy trình đích: ${c.procs.join(', ')}; ô «Có lý do» ${c.hasNote ? 'có' : 'không thấy'}; popup ${c.ok ? 'đóng' : `không nhận: «${c.msg}»`}. ${saveTxt(r.v)}. Server: allowsCrossHandoff=${r.st?.allowsCrossHandoff}, chuyển ${h ? `${h.toProcessCode}/${h.toStepCode} «${h.name}» lý do=${h.requiresNote}` : 'không thấy'}.`, r.f);
  });
  C.QT101 = () => withDraft('QT101', 'QT_XA', async (s, snap) => {
    const idx = !snap.steps[3].allowsCrossHandoff ? 3 : snap.steps.findIndex((x) => !x.allowsCrossHandoff);
    if (idx < 0) return R('Blocked', 'Mọi bước QT_XA đang bật chuyển quy trình.', '', { cause: 'DATA' });
    let t;
    const r = await editSave(s, 'QT101', 'QT_XA', idx + 1, async (p) => { t = await setFlag(p, 'f-cross', true); });
    const hs = r.d.handoffsFrom.filter((x) => x.fromStepCode === r.stepCode);
    return PEND('Q-MTTQ-124', `Bước ${r.stepCode} «${r.stepName}»: bật «Cho phép chuyển quy trình» ${t.was}→${t.now}, không thêm đích. ${saveTxt(r.v)}. Server: allowsCrossHandoff=${r.st?.allowsCrossHandoff}, số chuyển quy trình của bước ${hs.length}. ${floorTxt(r.v, snap, r.d, r.stepCode)}`, r.f, !r.v.s5 && !r.v.stack);
  });
  C.QT102 = () => withDraft('QT102', 'QT_XA', async (s) => {
    const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 2);
    await setFlag(p, 'f-cross', true);
    const procs = await crossModal(p);
    const f = await shot(p, 'QT102', 'quy-trinh-dich');
    await p.locator('#modal-add-cross .btn-close').click().catch(() => p.keyboard.press('Escape'));
    return PEND('Q-MTTQ-131', `Danh sách quy trình đích ở bước 2: ${procs.map((o) => o.t).join(' | ')}. Có QT_XA (chính nó)=${procs.some((o) => o.v === 'QT_XA')} → bước 4 của case (chọn QT_XA/B1, Lưu nháp) không thực hiện được. Không lưu`, f);
  });

  // ---- UC-07 SLA ----
  async function slaSet(p, { on, days, warn }) {
    await sla(p);
    if (on !== undefined) await setFlag(p, 'f-sla', on);
    const out = {};
    if (days !== undefined) out.days = await typeInto(p, '#f-sla-days', days);
    if (warn !== undefined) out.warn = await typeInto(p, '#f-sla-warn', warn);
    return out;
  }
  async function slaRead(p, code, n) { await reopen(p, code, n); return sla(p); }
  function slaCase(id, n, set, grade) {
    return withDraft(id, 'QT_XA', async (s, snap) => {
      let typed;
      const r = await editSave(s, id, 'QT_XA', n, async (p) => { typed = await slaSet(p, set); return typed; });
      const after = await slaRead(r.p, 'QT_XA', n);
      const f2 = await shot(r.p, id, 'mo-lai');
      const obs = `Bước ${r.stepCode} «${r.stepName}». Nhập ${show(set)} → ô nhận ${show(typed)}. ${saveTxt(r.v)}. Server: allowsSla=${r.st?.allowsSla}, số ngày=${show(r.st?.slaDaysLimit)}, cảnh báo=${show(r.st?.slaWarningBeforeDays)}. Mở lại: tích=${after.on}, số ngày ${show(after.days)}, cảnh báo ${show(after.warn)}. ${floorTxt(r.v, snap, r.d, r.stepCode)}`;
      return grade({ r, typed, after, obs, shots: `${r.f} · ${f2}`, floor: floorOk(r.v, snap, r.d, r.stepCode) });
    });
  }
  const SLA_ON = 'Tiên quyết «B2 đang tích Áp dụng SLA» chưa có trên UAT (QT105) nên tích trong cùng lần sửa. ';
  C.QT108 = () => slaCase('QT108', 2, { on: true, days: '5' }, (x) => P(okSaved(x.r.v) && x.after.days === '5', SLA_ON + x.obs, x.shots));
  C.QT110 = () => slaCase('QT110', 2, { on: true, days: '0' }, (x) => PEND('Q-MTTQ-134', x.obs, x.shots, x.floor));
  C.QT111 = () => slaCase('QT111', 2, { on: true, days: '-1' }, (x) => P(!x.r.v.s5 && x.r.st?.slaDaysLimit !== -1 && x.after.days !== '-1', x.obs, x.shots));
  C.QT112 = () => slaCase('QT112', 2, { on: true, days: 'abc' }, (x) => P(!/abc/.test(x.typed.days || '') && !/abc/.test(x.after.days || '') && !x.r.v.s5, x.obs, x.shots));
  C.QT113 = () => slaCase('QT113', 2, { on: true, days: '@#$%' }, (x) => P(!/[@#$%]/.test(x.typed.days || '') && !/[@#$%]/.test(x.after.days || '') && !x.r.v.s5, x.obs, x.shots));
  C.QT114 = () => slaCase('QT114', 2, { on: true, days: '2.5' }, (x) => PEND('Q-MTTQ-134', x.obs, x.shots, x.floor));
  C.QT115 = () => slaCase('QT115', 2, { on: true, days: '   ' }, (x) => P(!x.r.v.s5 && !x.r.v.stack && ['', '0'].includes(x.after.days ?? ''), `${x.obs}. So với QT116: xem kết quả QT116 cùng lượt.`, x.shots));
  C.QT116 = () => slaCase('QT116', 2, { on: true, days: '' }, (x) => PEND('Q-MTTQ-124', x.obs, x.shots, x.floor));
  C.QT117 = () => withDraft('QT117', 'QT_XA', async (s, snap) => {
    const out = []; const shots = []; let floor = true;
    for (const val of ['1e5', '+5', '007']) {
      let typed;
      const r = await editSave(s, 'QT117', 'QT_XA', 2, async (p) => { typed = await slaSet(p, { on: true, days: val }); }, `luu-${out.length + 1}`);
      const after = await slaRead(r.p, 'QT_XA', 2);
      shots.push(r.f);
      floor = floor && floorOk(r.v, snap, r.d, r.stepCode);
      out.push(`«${val}»: ô nhận ${show(typed.days)}, ${r.v.sent ? `HTTP ${r.v.status}` : 'không gửi'}${r.v.msg ? ` «${r.v.msg.slice(0, 80)}»` : ''}, server ${show(r.st?.slaDaysLimit)}, mở lại ${show(after.days)}`);
    }
    return PEND('Q-MTTQ-134', out.join(' · '), shots.join(' · '), floor);
  });
  const bigSla = (id, val) => slaCase(id, 2, { on: true, days: val }, (x) => {
    const saved = okSaved(x.r.v);
    const silent = saved && String(x.r.st?.slaDaysLimit) !== val;
    return P(!x.r.v.s5 && !x.r.v.stack && !silent, `${x.obs}. ${saved ? (silent ? 'Lưu thành số khác mà không báo.' : 'Lưu đúng giá trị.') : 'Không lưu.'} Ngưỡng hợp lệ chờ Q-MTTQ-134.`, x.shots);
  });
  C.QT118 = () => bigSla('QT118', '2147483648');
  C.QT119 = () => bigSla('QT119', '999999999999');
  const SLA5 = 'Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. ';
  C.QT121 = () => slaCase('QT121', 2, { on: true, days: '5', warn: '2' }, (x) => P(okSaved(x.r.v) && x.after.days === '5' && x.after.warn === '2', SLA5 + x.obs, x.shots));
  C.QT123 = () => slaCase('QT123', 2, { on: true, days: '5', warn: '0' }, (x) => PEND('Q-MTTQ-134', SLA5 + x.obs, x.shots, x.floor));
  C.QT124 = () => slaCase('QT124', 2, { on: true, days: '5', warn: '-1' }, (x) => P(!x.r.v.s5 && x.r.st?.slaWarningBeforeDays !== -1 && x.after.warn !== '-1', SLA5 + x.obs, x.shots));
  C.QT125 = () => slaCase('QT125', 2, { on: true, days: '5', warn: 'abc' }, (x) => P(!/abc/.test(x.typed.warn || '') && !x.r.v.s5, SLA5 + x.obs, x.shots));
  C.QT126 = () => slaCase('QT126', 2, { on: true, days: '5', warn: '1.5' }, (x) => PEND('Q-MTTQ-134', SLA5 + x.obs, x.shots, x.floor));
  C.QT127 = () => slaCase('QT127', 2, { on: true, days: '5', warn: '' }, (x) => PEND('Q-MTTQ-124', SLA5 + x.obs, x.shots, x.floor));
  C.QT128 = () => slaCase('QT128', 2, { on: true, days: '5', warn: '5' }, (x) => PEND('Q-MTTQ-135', SLA5 + x.obs, x.shots, x.floor));
  C.QT129 = () => slaCase('QT129', 2, { on: true, days: '5', warn: '6' }, (x) => PEND('Q-MTTQ-135', SLA5 + x.obs, x.shots, x.floor));
  C.QT104 = () => withDraft('QT104', 'QT_XA', async (s) => {
    const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 3);
    await slaSet(p, { on: true, days: '5', warn: '2' }); const v1 = await saveDraft(p);
    const a = await slaRead(p, 'QT_XA', 3); const f1 = await shot(p, 'QT104', 'da-tich');
    await setFlag(p, 'f-sla', false); const v2 = await saveDraft(p);
    const b = await slaRead(p, 'QT_XA', 3); const f2 = await shot(p, 'QT104', 'bo-tich');
    return P(okSaved(v1) && a.on && a.days === '5' && a.warn === '2' && okSaved(v2) && b.on === false, `Bước ${await codeAt(p, 3)}. Tích 5/2: ${saveTxt(v1)}; mở lại tích=${a.on}, ${a.days}/${a.warn}. Bỏ tích: ${saveTxt(v2)}; mở lại tích=${b.on}.`, `${f1} · ${f2}`);
  });
  C.QT130 = () => withDraft('QT130', 'QT_XA', async (s) => {
    const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 3);
    await slaSet(p, { on: true, days: '5', warn: '2' }); const v1 = await saveDraft(p);
    await setFlag(p, 'f-sla', false); const v2 = await saveDraft(p); const d = await draftGet(p, 'QT_XA'); const code = await codeAt(p, 3);
    await slaRead(p, 'QT_XA', 3); await setFlag(p, 'f-sla', true);
    const v = await sla(p); const f = await shot(p, 'QT130', 'tich-lai');
    return PEND('Q-MTTQ-133', `Tích 5/2 ${saveTxt(v1)}; bỏ tích ${saveTxt(v2)}; server sau bỏ tích: số ngày ${show(stepOf(d, code)?.slaDaysLimit)}, cảnh báo ${show(stepOf(d, code)?.slaWarningBeforeDays)}. Mở lại, tích lại (không lưu): hai ô ${show(v.days)} / ${show(v.warn)}`, f, !v1.s5 && !v2.s5);
  });
  C.QT131 = () => withDraft('QT131', 'QT_XA', async (s) => {
    const p = s.page;
    await openEdit(p, 'QT_XA'); await pickStep(p, 2);
    await slaSet(p, { on: true, days: '5' }); const v1 = await saveDraft(p);
    await slaSet(p, { days: '6' });
    const reason = await p.locator('textarea:visible, input[id*="note" i]:visible, input[id*="reason" i]:visible').count();
    const v2 = await saveDraft(p); const t2 = new Date().toISOString();
    await p.click('#btn-more-actions'); await p.waitForTimeout(300);
    await p.locator('.dropdown-menu.show').getByText('Lịch sử thay đổi').first().click().catch(() => {});
    await p.waitForTimeout(1500);
    const hist = norm(await p.evaluate(() => [...document.querySelectorAll('.modal.show')].map((m) => m.innerText).join(' | '))).slice(0, 400);
    const f1 = await shot(p, 'QT131', 'lich-su');
    await p.keyboard.press('Escape');
    const au = await accessCheck(p, BASE + '/admin/AuditLogs');
    const f2 = await shot(p, 'QT131', 'audit-logs');
    return PEND('Q-MTTQ-140', `Đổi số ngày SLA bước 2: 5 (${saveTxt(v1)}) → 6 (${saveTxt(v2)}, lúc ${t2}). Ô lý do trên màn: ${reason ? 'có' : 'không thấy'}. Popup «Lịch sử thay đổi»: «${hist || '(trống)'}». /admin/AuditLogs: HTTP ${au.status}, chặn=${au.denied}, trang «${au.body.slice(0, 120)}»`, `${f1} · ${f2}`, !v1.s5 && !v2.s5);
  });

  // ---- UC-08 Vòng đời bản nháp ----
  C.QT133 = () => withDraft('QT133', 'QT_XA', async (s) => {
    const r = await nameSave(s, 'QT133', 'QT_XA', 4, 'QA-AUTOTEST vòng đời');
    await r.p.goto(BASE + '/admin/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => {});
    const out = /\/Account\/Login|\/admin\/?$|Logout/i.test(r.p.url()) || !(await apiGet(r.p, API)).j;
    const relog = await login(r.p, 'admin');
    const l = await listLabel(r.p, 'QT_XA');
    const f1 = await reopenForm(r.p, 'QT_XA', 4); const f = await shot(r.p, 'QT133', 'dang-nhap-lai');
    return P(okSaved(r.v) && relog && f1.name === 'QA-AUTOTEST vòng đời' && l?.draft !== '—', `${saveTxt(r.v)}. Đăng xuất (đã ra=${out}), đăng nhập lại=${relog}. Bước 4 «${f1.name}»; nhãn nháp ${l?.draft}.`, `${r.f} · ${f}`);
  });
  C.QT134 = () => withDraft('QT134', 'QT_XA', async (s) => {
    const p = s.page;
    const P0 = await listLabel(p, 'QT_XA');
    await openEdit(p, 'QT_XA'); await setName(p, 4, 'QA-AUTOTEST double');
    const st0 = s.puts.length;
    await p.dblclick('#btn-save'); await p.waitForTimeout(3500);
    const reqs = s.puts.slice(st0);
    const msg = await popupText(p); const f1 = await shot(p, 'QT134', 'double');
    const P1 = await listLabel(p, 'QT_XA');
    const ok2 = reqs.filter((x) => x.status < 300).length;
    const s5 = reqs.some((x) => x.status >= 500);
    return P(!s5 && ok2 <= 1 && P1?.draft === P0?.draft, `Double-click Lưu nháp: ${reqs.length} request (${reqs.map((x) => x.status).join(', ') || 'không'}), ${ok2} thành công. Thông báo «${msg.slice(0, 120)}». Nhãn nháp ${P0?.draft} → ${P1?.draft} (lưu nháp không tăng số nháp — D-11).`, f1);
  });
  C.QT135 = () => withDraft('QT135', 'QT_XA', async (s) => {
    const p = s.page;
    const L0 = await listLabel(p, 'QT_XA');
    await openEdit(p, 'QT_XA'); await setName(p, 4, 'QA-AUTOTEST back');
    const v = await saveDraft(p);
    const n1 = s.puts.length; const dlg0 = s.dialogs.length;
    await p.goBack({ waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(1500);
    await p.goForward({ waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(2500);
    const f = await shot(p, 'QT135', 'back-forward');
    const L1 = await listLabel(p, 'QT_XA');
    const extra = s.puts.length - n1; const dlg = s.dialogs.slice(dlg0);
    return P(okSaved(v) && extra === 0 && !dlg.some((x) => /resubmit|gửi lại/i.test(x)) && L1?.draft === L0?.draft, `${saveTxt(v)}. Back rồi Forward: request lưu mới ${extra}, hộp thoại ${dlg.join(' | ') || 'không'}. Nhãn nháp ${L0?.draft} → ${L1?.draft}.`, f);
  });
  C.QT136 = () => withDraft('QT136', 'QT_XA', async (s) => {
    const p = s.page;
    const L0 = await listLabel(p, 'QT_XA');
    await openEdit(p, 'QT_XA');
    const v = await saveDraft(p); const f = await shot(p, 'QT136', 'luu-khong-doi');
    const L1 = await listLabel(p, 'QT_XA');
    return P(!v.s5 && !v.stack, `Không sửa gì. ${saveTxt(v)}. Nhãn nháp ${L0?.draft} → ${L1?.draft} (tăng số=${L0?.draft !== L1?.draft}).`, f);
  });
  C.QT138 = () => withDraft('QT138', 'QT_XA', async (s, snap) => {
    const A = s.page; const B = await s.ctx.newPage();
    await openEdit(A, 'QT_XA'); await openEdit(B, 'QT_XA');
    const c4 = await codeAt(A, 4);
    await setName(A, 4, 'QA-AUTOTEST tab A'); const vA = await saveDraft(A);
    await setName(B, 3, 'QA-AUTOTEST tab B'); const vB = await saveDraft(B);
    const fB = await shot(B, 'QT138', 'tab-b');
    const d = await draftGet(A, 'QT_XA');
    const C3 = await s.ctx.newPage(); await openEdit(C3, 'QT_XA');
    const n3 = await nameAt(C3, 3); const n4 = await nameAt(C3, 4); const fC = await shot(C3, 'QT138', 'tab-moi');
    await B.close(); await C3.close();
    return PEND('Q-MTTQ-137', `Tab A đổi bước 4 (${c4}): ${saveTxt(vA)}. Tab B (chưa tải lại) đổi bước 3: ${saveTxt(vB)}. Tab mới: bước 3 «${n3}», bước 4 «${n4}» (thay đổi tab A còn=${n4 === 'QA-AUTOTEST tab A'})`, `${fB} · ${fC}`, !vA.s5 && !vB.s5 && !vB.stack && d.steps.length === snap.steps.length);
  });
  C.QT139 = () => withDraft('QT139', 'QT_XA', async (s) => {
    const p = s.page;
    await openEdit(p, 'QT_XA'); await setName(p, 2, 'QA-AUTOTEST giữ form');
    const typed = await slaSet(p, { on: true, days: '-1' });
    const v = await saveDraft(p); const f = await shot(p, 'QT139', 'loi-sla');
    const slaField = await fieldState(p, '#f-sla-days');
    await designTab(p);
    const nameKept = await p.$eval('#f-name', (e) => e.value);
    const d = await draftGet(p, 'QT_XA'); const st = stepOf(d, await codeAt(p, 2));
    const rejected = !okSaved(v) || st?.slaDaysLimit !== -1;
    const errShown = !!(v.msg && !/Đã lưu/.test(v.msg)) || !!slaField.msg || slaField.invalid;
    return P(rejected && errShown && nameKept === 'QA-AUTOTEST giữ form', `Ô số ngày nhận ${show(typed.days)}. ${saveTxt(v)}. Ô SLA: thông báo «${slaField.msg}», viền lỗi=${slaField.invalid}. Server số ngày ${show(st?.slaDaysLimit)}, tên ${show(st?.name)}. Ô Tên trên form sau lỗi: «${nameKept}».`, f);
  });
  C.QT148 = async () => {
    const u = await session('QA-AT-mttq-xa-a');
    if (!u.loggedIn) return R('Blocked', 'Không đăng nhập được QA-AT-mttq-xa-a (tài khoản QA-AT báo sai mật khẩu sau đợt deploy 05/10) — không tạo được hồ sơ để đọc «Giai đoạn».', '', { cause: 'ACCOUNT', taiKhoan: ALIAS['QA-AT-mttq-xa-a'] });
    return R('Blocked', 'Luồng tạo hồ sơ của case chưa gắn trong runner (cần fillRequired của run-int06.mjs và dọn hồ sơ). Chạy tay.', '', { cause: 'TOOL' });
  };
  C.QT169 = () => withDraft('QT169', 'QT_XA', async (s, snap) => {
    const A = s.page;
    await openEdit(A, 'QT_XA'); const c4 = await codeAt(A, 4);
    await setName(A, 4, 'QA-AUTOTEST hết phiên');
    const B = await s.ctx.newPage();
    await B.goto(BASE + '/admin/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => {}); await B.close();
    await A.waitForTimeout(1500);
    const selfRedirect = /Account\/Login/i.test(A.url());
    const v = selfRedirect ? { sent: false, status: null, ok: false, msg: '', err: '', stack: false, s5: false } : await saveDraft(A);
    await A.waitForTimeout(1500);
    const url = A.url().replace(BASE, ''); const f = await shot(A, 'QT169', 'luu-het-phien');
    await login(A, 'admin');
    const d = await draftGet(A, 'QT_XA');
    const notSaved = stepOf(d, c4)?.name !== 'QA-AUTOTEST hết phiên';
    const toLogin = /Account\/Login/i.test(url) || v.status === 401 || v.status === 302;
    return P(!v.s5 && !v.stack && (toLogin || vnMsg(v.msg)) && notSaved, `Tab B đăng xuất, ${selfRedirect ? 'tab A tự chuyển về trang đăng nhập trước khi bấm được Lưu nháp (thay đổi chưa lưu bị bỏ)' : `tab A bấm Lưu nháp: ${saveTxt(v)}`}, URL sau đó ${url}. Đăng nhập lại: tên bước 4 trên server ${show(stepOf(d, c4)?.name)} (không lưu=${notSaved}). Tên gốc «${stepOf(snap, c4)?.name}».`, f);
  });

  // ===== Lane security (chỉ chạy với --sec, D-16) =====
  const XSS_TITLE = 'XSS';
  async function pageXss(p, sel) {
    return p.evaluate(({ sel, t }) => ({ title: document.title, hit: document.title === t, el: document.querySelectorAll(sel).length }), { sel, t: XSS_TITLE });
  }
  C.QT28 = () => withDraft('QT28', 'QT_TINH', async (s) => {
    const PL = 'QA-AUTOTEST <img src=x onerror="document.title=\'XSS\'">';
    const e0 = s.consoleErr.length;
    const r = await editSave(s, 'QT28', 'QT_TINH', 4, async (p) => { await p.fill('#f-name', PL); await p.dispatchEvent('#f-name', 'change'); });
    const p = s.page;
    await reopen(p, 'QT_TINH', 4); await p.waitForTimeout(1000);
    const x = await pageXss(p, 'img[src="x"]');
    const shown = await p.evaluate(() => ({ rail: [...document.querySelectorAll('.cfg-step-name')].map((e) => e.innerText).find((t) => t.includes('QA-AUTOTEST')) || '', name: document.getElementById('f-name').value }));
    const errs = s.consoleErr.slice(e0).filter((m) => /\/x(\b|\?)|ERR_|404/.test(m));
    const f = await shot(p, 'QT28', 'mo-lai');
    const saved = r.st?.name === PL;
    const ok = !r.v.s5 && !r.v.stack && !x.hit && x.el === 0 && !errs.length && (!saved || (shown.rail.includes('<img') && shown.name === PL));
    return P(ok, `${saveTxt(r.v)}. Server lưu tên ${show(r.st?.name)}. Mở lại: tiêu đề tab «${x.title}», phần tử img[src=x] ${x.el}, tên trên danh sách bước «${shown.rail}», ô Tên «${shown.name}». Lỗi console liên quan: ${errs.join(' | ') || 'không'}.`, `${r.f} · ${f}`);
  });
  C.QT29 = () => withDraft('QT29', 'QT_TINH', async (s, snap) => {
    let attrs;
    const r = await editSave(s, 'QT29', 'QT_TINH', 4, async (p) => {
      attrs = await p.$eval('#f-name', (e) => { const a = { required: e.required, maxlength: e.getAttribute('maxlength') }; e.removeAttribute('required'); e.removeAttribute('maxlength'); return a; });
      await p.fill('#f-name', ''); await p.dispatchEvent('#f-name', 'change');
    });
    const goc = stepOf(snap, r.stepCode)?.name;
    const giu = r.st?.name === goc;
    if (!attrs.required) return R('Not test', `Ô Tên bước vốn không có required (như QT16) — theo kết quả mong đợi của case thì ghi Not test. Quan sát thêm: gỡ maxlength=${show(attrs.maxlength)}, xoá hết tên, Lưu nháp: ${saveTxt(r.v)}. Server: tên ${show(r.st?.name)} (giữ nguyên=${giu}). Lỗi 5xx đã ghi ở QT16 / Q-MTTQ-124.`, r.f);
    return P(!r.v.s5 && !r.v.stack && giu, `Ô Tên trước khi gỡ: required=${attrs.required}, maxlength=${show(attrs.maxlength)}. Gỡ cả hai, xoá hết tên, Lưu nháp: ${saveTxt(r.v)}. Server: tên ${show(r.st?.name)} (gốc «${goc}», giữ nguyên=${giu}).`, r.f);
  });
  C.QT78 = () => withDraft('QT78', 'QT_XA', async (s) => {
    const PL = 'QA-AUTOTEST <svg onload="document.title=\'XSS\'">';
    const p = s.page; const e0 = s.consoleErr.length;
    await openEdit(p, 'QT_XA'); await pickStep(p, 1);
    const add = await addTransition(p, PL, 1);
    const v = await saveDraft(p);
    await reopen(p, 'QT_XA', 1); await p.waitForTimeout(1000);
    const x = await pageXss(p, '#transition-list svg[onload]');
    const nhan = (await trRows(p)).rows.find((t) => t.includes('QA-AUTOTEST')) || '';
    const errs = s.consoleErr.slice(e0).filter((m) => /onload|XSS/.test(m));
    const f = await shot(p, 'QT78', 'mo-lai');
    const d = await draftGet(p, 'QT_XA'); const tr = d.transitions.find((t) => (t.displayName || '').startsWith('QA-AUTOTEST'));
    const ok = add.ok && !v.s5 && !x.hit && x.el === 0 && !errs.length && (!tr || nhan.includes('<svg'));
    return P(ok, `Thêm nút: ${add.ok ? 'được' : add.msg}. ${saveTxt(v)}. Server lưu nhãn ${show(tr?.displayName)}. Mở lại: tiêu đề tab «${x.title}», svg[onload] ${x.el}, nhãn trên danh sách «${nhan}». Lỗi console liên quan: ${errs.join(' | ') || 'không'}.`, f);
  });
  C.QT82 = () => withDraft('QT82', 'QT_XA', async (s) => {
    const p = s.page;
    const tinh = await draftGet(p, 'QT_TINH'); const xa = await draftGet(p, 'QT_XA');
    const xaCodes = new Set(xa.steps.map((x) => x.code));
    const sai = tinh.steps.map((x) => x.code).find((c) => !xaCodes.has(c));
    if (!sai) return R('Blocked', 'Mọi mã bước QT_TINH đều trùng mã bước QT_XA — không phân biệt được đích sai.', '', { cause: 'DATA' });
    await openEdit(p, 'QT_XA'); await pickStep(p, 1);
    await openAdd(p); await p.fill('#tr-name', 'QA-AUTOTEST sai đích');
    await p.$eval('#tr-to', (e, v) => { const o = e.options[e.options.length - 1]; o.value = v; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, sai);
    await p.click('#btn-transition-confirm'); await p.waitForTimeout(500);
    const popupCon = await p.locator('#modal-add-transition.show').count() > 0; const thongBao = await popupText(p);
    await closeModal(p);
    const v = await saveDraft(p);
    const f = await shot(p, 'QT82', 'luu');
    const d = await draftGet(p, 'QT_XA');
    const tro = d.transitions.filter((t) => t.toStepCode === sai);
    return P(!v.s5 && !v.stack && !tro.length, `Mã bước QT_TINH không có ở QT_XA: ${sai}. Sửa value option đích thành ${sai}: popup còn mở=${popupCon}, thông báo «${thongBao || 'không'}». ${saveTxt(v)}. Server: số nút trỏ tới ${sai} = ${tro.length}.`, f);
  });
  C.QT120 = () => withDraft('QT120', 'QT_XA', async (s) => {
    let ui;
    const r = await editSave(s, 'QT120', 'QT_XA', 2, async (p) => {
      await sla(p); if (!(await p.isChecked('#f-sla'))) await p.check('#f-sla');
      ui = await p.$eval('#f-sla-days', (e) => { const a = { min: e.getAttribute('min'), type: e.type, pattern: e.getAttribute('pattern') }; e.removeAttribute('min'); e.removeAttribute('pattern'); e.type = 'text'; return a; });
      await p.fill('#f-sla-days', '-1'); await p.dispatchEvent('#f-sla-days', 'change');
    });
    const p = s.page;
    const cur = await draftGet(p, 'QT_XA');
    const body = { ...Object.fromEntries(DRAFT_KEYS.map((k) => [k, cur[k]])), concurrencyStamp: cur.concurrencyStamp, version: cur.version };
    body.steps = cur.steps.map((x) => (x.code === r.stepCode ? { ...x, allowsSla: true, slaDaysLimit: -1, slaWarningBeforeDays: 0 } : x));
    const api = await draftPut(p, body);
    const sau = stepOf(await draftGet(p, 'QT_XA'), r.stepCode);
    const ok = !r.v.s5 && api.status < 500 && r.st?.slaDaysLimit !== -1 && sau?.slaDaysLimit !== -1;
    return P(ok, `Ô Số ngày trước khi gỡ: min=${show(ui.min)}, type=${ui.type}, pattern=${show(ui.pattern)}. Qua giao diện nhập −1: ${saveTxt(r.v)}, server lưu ${show(r.st?.slaDaysLimit)}. Gửi thẳng API slaDaysLimit=−1: HTTP ${api.status}${api.j?.error?.message ? ` «${norm(api.j.error.message).slice(0, 120)}»` : ''}, server lưu ${show(sau?.slaDaysLimit)} (D-12 mục 3: tối thiểu 1).`, r.f);
  });
  C.QT167 = () => withDraft('QT167', 'QT_XA', async (s) => {
    const r = await editSave(s, 'QT167', 'QT_XA', 4, async (p) => { await p.fill('#f-name', 'QA-AUTOTEST quyền'); await p.dispatchEvent('#f-name', 'change'); });
    if (!okSaved(r.v)) return R('Blocked', `Admin không lưu được tên mẫu. ${saveTxt(r.v)}`, r.f, { cause: 'DATA' });
    const vs = await session('QA-AT-viewer-tinh', { edit: true });
    if (!vs.loggedIn) return R('Blocked', 'Không đăng nhập được QA-AT-viewer-tinh.', r.f, { cause: 'ACCOUNT' });
    await vs.page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' });
    const cur = await draftGet(s.page, 'QT_XA');
    const body = { ...Object.fromEntries(DRAFT_KEYS.map((k) => [k, cur[k]])), concurrencyStamp: cur.concurrencyStamp, version: cur.version };
    body.steps = cur.steps.map((x) => (x.code === r.stepCode ? { ...x, name: 'QA-AUTOTEST trái quyền' } : x));
    const put = await draftPut(vs.page, body);
    if (put.status === 200 && put.j?.concurrencyStamp) s.ownStamps.add(put.j.concurrencyStamp);
    const ten = stepOf(await draftGet(s.page, 'QT_XA'), r.stepCode)?.name;
    if (put.status === 400 && /token|antiforgery/i.test(JSON.stringify(put.j || ''))) return R('Blocked', `Phản hồi 400 lỗi token — chưa đo được quyền (R-18). Tên server ${show(ten)}.`, r.f, { cause: 'TOOL' });
    return P([401, 403].includes(put.status) && ten === 'QA-AUTOTEST quyền', `Admin đổi tên B4 «QA-AUTOTEST quyền» (${saveTxt(r.v)}). viewer_tinh gửi cùng yêu cầu Lưu nháp với tên «QA-AUTOTEST trái quyền»: HTTP ${put.status}${put.j?.error?.message ? ` «${norm(put.j.error.message).slice(0, 120)}»` : ''}. Tên B4 trên server sau đó: ${show(ten)}.`, r.f, { taiKhoan: `${ALIAS.admin} + ${ALIAS['QA-AT-viewer-tinh']}` });
  });
  C.QT168 = () => withDraft('QT168', 'QT_XA', async (s) => {
    const r = await editSave(s, 'QT168', 'QT_XA', 4, async (p) => { await p.fill('#f-name', 'QA-AUTOTEST csrf mẫu'); await p.dispatchEvent('#f-name', 'change'); });
    if (!okSaved(r.v)) return R('Blocked', `Không lưu được tên mẫu. ${saveTxt(r.v)}`, r.f, { cause: 'DATA' });
    const p = s.page;
    const cur = await draftGet(p, 'QT_XA');
    const body = { ...Object.fromEntries(DRAFT_KEYS.map((k) => [k, cur[k]])), concurrencyStamp: cur.concurrencyStamp, version: cur.version };
    body.steps = cur.steps.map((x) => (x.code === r.stepCode ? { ...x, name: 'QA-AUTOTEST csrf' } : x));
    const cookies = (await p.context().cookies(BASE)).map((c) => c.name);
    const rr = await p.context().request.put(`${API}/draft`, { headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, data: JSON.stringify(body), failOnStatusCode: false });
    const full = await rr.text();
    const res = { status: rr.status(), text: full.slice(0, 300) };
    if (res.status === 200) { try { s.ownStamps?.add?.(JSON.parse(full).concurrencyStamp); } catch {} }
    res.text = `cookie gửi kèm: ${cookies.join(',')}; header token: không gửi; ${res.text}`;
    const ten = stepOf(await draftGet(p, 'QT_XA'), r.stepCode)?.name;
    return P([400, 403].includes(res.status) && ten === 'QA-AUTOTEST csrf mẫu', `Tên mẫu «QA-AUTOTEST csrf mẫu» (${saveTxt(r.v)}). Gửi Lưu nháp giữ cookie, bỏ header RequestVerificationToken, tên «QA-AUTOTEST csrf»: HTTP ${res.status} «${norm(res.text).slice(0, 140)}». Tên B4 trên server: ${show(ten)}.`, r.f);
  });
  C.QT170 = async () => {
    const s = await session('admin'); const p = s.page; const out = []; const shots = [];
    for (const [k, u] of [['or', "/admin/WorkflowConfig/Edit/QT_TINH'%20or%20'1'='1"], ['nhay', "/admin/WorkflowConfig/Edit/QT_TINH'"]]) {
      const res = await p.goto(BASE + u, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500);
      const body = await p.locator('body').innerText();
      const pop = await popupText(p);
      const steps = await p.locator('.cfg-step').count();
      const sql = /SqlException|syntax error|SELECT\s|FROM\s+\w+|ORA-\d|Npgsql|PostgreSQL|MySQL|SQL Server/i.test(body + pop);
      shots.push(await shot(p, 'QT170', k));
      out.push({ u, status: res?.status(), steps, sql, stack: hasStack(body), msg: norm(pop || body).slice(0, 120) });
    }
    const ok = out.every((o) => o.steps === 0 && !o.sql && !o.stack && (o.status ?? 0) < 500);
    return P(ok, out.map((o) => `${o.u}: HTTP ${o.status}, số bước hiện ${o.steps}, lộ SQL=${o.sql}, stack=${o.stack}, thông báo «${o.msg}»`).join(' · '), shots.join(' · '));
  };

  // ---- phân loại toàn bộ 170 case ----
  const plan = ds.map((t) => {
    const pre = t.prerequisites;
    if (!SEC && /Lane security/.test(pre + t.steps + t.expectedResult)) return { t, pre: R('Not test', 'Case lane security — chưa được gọi tên lane security trong lượt chạy (AGENTS.md).', '', { gate: 'SEC' }) };
    if (!SUA && /Q-MTTQ-121/.test(pre)) return { t, pre: R('Blocked', 'Chặn bởi Q-MTTQ-121 (chưa có đáp án «được sửa bản nháp trên UAT»). QA chọn phạm vi chỉ xem 05/10 — không thao tác.', '', { cause: 'SPEC', gate: 'Q-121' }) };
    if (/Q-MTTQ-122/.test(pre) && !(XB && XB_CASES.has(t.id))) return { t, pre: R('Blocked', 'Chặn bởi Q-MTTQ-122 (chưa có đáp án «được xuất bản trên UAT»). Không thao tác xuất bản.', '', { cause: 'SPEC', gate: 'Q-122' }) };
    return { t, pend: /\[PENDING/.test(t.expectedResult) };
  });
  const order = [...plan.filter((x) => !x.pre && !x.pend), ...plan.filter((x) => !x.pre && x.pend)];
  const onlySet = new Set(only);

  // ---- cổng môi trường (E-02) ----
  const t0 = new Date();
  const adm = await session('admin');
  if (!adm.loggedIn) throw new Error('Cổng môi trường: admin không đăng nhập được — dừng.');
  const gate = await openList(adm.page);
  const gateRows = await listRows(adm.page);
  const actualUrl = new URL(adm.page.url()).origin;
  if (actualUrl !== BASE) throw new Error(`Sai hệ: ${actualUrl} ≠ ${BASE}`);
  if (gate?.status() !== 200 || !gateRows.length) throw new Error(`Cổng môi trường: danh sách QT HTTP ${gate?.status()}, ${gateRows.length} dòng — dừng.`);
  const bundle = await adm.page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /workflow-config-list/.test(s)) || '');
  const appVer = (bundle.match(/_v=(\d+)/) || [])[1] || '?';
  console.log(`[Casey] Cổng môi trường: ĐẠT. ${actualUrl} · ${gateRows.length} quy trình · bundle _v=${appVer}`);
  const before = await snapshotDrafts(adm.page);

  const results = new Map();
  const runList = order.filter((x) => !onlySet.size || onlySet.has(x.t.id));
  let ran = 0; let breaker = null;
  for (const { t } of runList) {
    const fn = C[t.id];
    let r;
    if (breaker) r = R('Blocked', `Không chạy: ngắt mạch BLOCKED (${breaker}). Xem CIRCUIT-BREAK.md.`, '', { cause: breaker });
    else if (!fn) r = R('Blocked', 'Chưa gắn phép thử trong runner.', '', { cause: 'TOOL' });
    else {
      try { r = await fn(); } catch (e) {
        r = R('Blocked', `Lỗi khi chạy: ${norm(e.message).slice(0, 220)}`, '', { cause: 'TOOL' });
        try { r.bangChung = await shot(adm.page, t.id, 'loi'); } catch { /* bỏ qua */ }
      }
      ran += 1;
    }
    r.taiKhoan = r.taiKhoan || ALIAS.admin;
    results.set(t.id, { id: t.id, idCu: t.idCu, ten: t.caseName, ...r });
    console.log(`${r.status.padEnd(8)} ${t.id} ${t.caseName.slice(0, 70)}`);
    if (ran && ran % 10 === 0 && !breaker) {
      const done = [...results.values()].filter((x) => runList.some((y) => y.t.id === x.id));
      const by = {};
      for (const x of done) if (x.status === 'Blocked' && x.cause && !x.drift) by[x.cause] = (by[x.cause] || 0) + 1;
      const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] / done.length > 0.3 && top[0] !== 'SPEC') breaker = top[0];
      if (breaker) fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch BLOCKED — ${breaker}\n\n${top[1]}/${done.length} case đã chạy bị chặn bởi ${breaker}.\n\n${done.filter((x) => x.cause === breaker).map((x) => `- ${x.id}: ${x.ghiChu}`).join('\n')}\n`);
    }
  }
  for (const x of plan) if (x.pre && (!onlySet.size || onlySet.has(x.t.id))) results.set(x.t.id, { id: x.t.id, idCu: x.t.idCu, ten: x.t.caseName, taiKhoan: ALIAS.admin, ...x.pre });

  const after = await snapshotDrafts(adm.page);
  const ourPuts = [...sessions.values()].flatMap((s) => s.puts);
  const touched = new Set(ourPuts.map((x) => x.code || '?'));
  const listOf = (snap, c) => snap.list.find((l) => l.startsWith(`${c}|`)) || null;
  const codesAll = [...new Set([...Object.keys(before.drafts), ...Object.keys(after.drafts)])];
  // Quy trình đã xuất bản thử: số phiên bản tăng là tất yếu, nội dung đã kiểm ở withPublish → chỉ so nội dung nháp.
  const xbCodes = new Set(xb.cases.map((c) => c.code));
  const diffCodes = codesAll.filter((c) => JSON.stringify(before.drafts[c]) !== JSON.stringify(after.drafts[c]) || (!SUA && !xbCodes.has(c) && listOf(before, c) !== listOf(after, c)));
  const isOurs = (c) => TESTED_CODES.includes(c) || touched.has(c) || touched.has('?');
  const foreignChanged = diffCodes.filter((c) => !isOurs(c)).map((c) => `${c}: ${listOf(before, c)} → ${listOf(after, c)}`);
  const unchanged = diffCodes.every((c) => !isOurs(c));
  const allBlocked = [...sessions.values()].flatMap((s) => s.blocked.map((b) => `${ALIAS[s.user] || s.user}: ${b}`));
  await browser.close();

  // ---- vệ sinh dữ liệu thu được (E-01b) ----
  const measured = [...results.values()].filter((r) => runList.some((y) => y.t.id === r.id) && !r.gate && C[r.id] && isMeasured(r));
  const hyg = [];
  for (let i = 1; i < measured.length; i++) if (measured[i].ghiChu === measured[i - 1].ghiChu) hyg.push(`trùng từng byte: ${measured[i - 1].id} & ${measured[i].id}`);
  for (const r of measured) if (SENTINEL.some((re) => re.test(r.ghiChu))) hyg.push(`chuỗi mẫu trong ${r.id}: «${r.ghiChu.slice(0, 40)}»`);
  const lens = measured.map((r) => r.ghiChu.length).sort((a, b) => a - b);
  const med = lens[Math.floor(lens.length / 2)] || 0;
  for (const r of measured) if (r.ghiChu.length < Math.min(40, med / 4)) hyg.push(`ngắn bất thường ${r.id} (${r.ghiChu.length} ký tự)`);
  for (const r of measured) if (r.status === 'Passed' && !r.bangChung) hyg.push(`Passed thiếu bằng chứng ${r.id}`);
  const invalidated = hyg.length > 0 || !unchanged;

  // ---- ghi kết quả ----
  const all = ds.map((t) => results.get(t.id)).filter(Boolean);
  const count = (s) => all.filter((r) => r.status === s).length;
  const fingerprint = { url: actualUrl, commit: sha, appBundle: appVer, from: t0.toISOString(), to: new Date().toISOString(), accounts: [...new Set([...sessions.keys()].map((u) => ALIAS[u.replace(/#sua$/, '')] || u))] };
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ runId, checklistVersion, fingerprint, mode: SUA ? 'sua-nhap' : 'chi-xem', invalidated, hygiene: hyg, draftsBefore: before, draftsAfter: after, unchanged, foreignChanged, ourPuts, draftRestores: sua.cases, blockedRequests: allBlocked, results: all }, null, 2));
  const suaRows = sua.cases.map((c) => `| ${c.id} | ${c.code} | ${c.saves} | v${c.revBefore} → v${c.revAfter || '?'} | ${c.restored ? 'đã khôi phục' : 'không đổi nội dung'} | ${c.ok ? 'SẠCH' : `**CLEANUP_FAILED** ${c.err}`} |`).join('\n');

  const line = (r) => `### ${r.id} — ${r.ten}\n- ${r.status}${r.cause ? ` (${r.cause})` : ''}: ${r.ghiChu}\n${r.bangChung ? `- Bằng chứng: \`${r.bangChung.split(' · ').join('` · `')}\`\n` : ''}`;
  const sec = (title, arr) => `\n## ${title} (${arr.length})\n\n${arr.map(line).join('\n') || '_không có_\n'}`;
  const run = all.filter((r) => !r.gate);
  const md = `# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)
${invalidated ? `\n> ⚠ **INVALIDATED** — ${!unchanged ? 'cấu hình quy trình thay đổi trong lúc chạy; ' : ''}${hyg.join('; ')}. CẤM trích số liệu từ lượt này (E-04).\n` : ''}
## Dấu vân tay môi trường
- URL đã bắn vào: ${actualUrl}
- Commit kho test: ${sha} · bundle ứng dụng \`_v=${appVer}\` · checklistVersion ${checklistVersion}
- Thời điểm: ${fingerprint.from} → ${fingerprint.to}
- Tài khoản (alias): ${fingerprint.accounts.join(', ')}

- Run ID: ${runId} · Môi trường: UAT (stag) · Nguồn: \`tc-data/*.mjs\` (170 case, sheet «Quy trình»)
- Kết quả: PASS ${count('Passed')} · FAIL ${count('Failed')} · BLOCKED ${count('Blocked')} · NOT TEST ${count('Not test')} · INVALIDATED ${invalidated ? all.length : 0}
- Cổng dụng cụ đo: ĐẠT — self-test ${st.pass}/${st.total} · Vệ sinh dữ liệu: ${hyg.length ? 'KHÔNG SẠCH — ' + hyg.join('; ') : 'SẠCH'}
- Phân tầng: T2 (node + Playwright headless) ${run.length} case · Lane: ui
- Phạm vi QA chọn 05/10: ${SUA ? '**được sửa bản nháp** (Q-MTTQ-121), khôi phục sau từng case; không xuất bản' : '**chỉ xem**'}. ${all.filter((r) => r.gate === 'Q-121').length} case chặn bởi Q-MTTQ-121, ${all.filter((r) => r.gate === 'Q-122').length} case chặn bởi Q-MTTQ-122, ${all.filter((r) => r.gate === 'SEC').length} case lane security Not test.

## Giới hạn của phép đo này
- ${SUA ? 'Phiên sửa chỉ được gửi PUT …/process-definition/draft; mọi POST/PUT/DELETE khác (xuất bản, xoá nháp, khôi phục seed) bị chặn ở trình duyệt. Phiên chỉ xem chặn mọi request ghi.' : 'Trình duyệt chặn mọi POST/PUT/DELETE (trừ đăng nhập, signalr). Nếu màn có tự lưu ngầm thì lượt này không thấy được — request bị chặn được liệt kê ở mục Dọn dẹp.'}
${SUA ? '- Lưu nháp không tăng số nháp (đo 05/10: giữ v1.1). Khôi phục đưa **nội dung** về y hệt bản gốc, chỉ đổi concurrencyStamp — xem bảng khôi phục ở mục Dọn dẹp.\n' : ''}
- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.
${sec('FAIL', run.filter((r) => r.status === 'Failed'))}${sec('BLOCKED — lệch thiết kế (case cần cập nhật)', run.filter((r) => r.status === 'Blocked' && r.drift))}${sec('BLOCKED — PENDING / khác', run.filter((r) => r.status === 'Blocked' && !r.drift))}
## PASS (${run.filter((r) => r.status === 'Passed').length})

${run.filter((r) => r.status === 'Passed').map((r) => `- **${r.id}** ${r.ten} — ${r.ghiChu.slice(0, 220)}${r.ghiChu.length > 220 ? '…' : ''} · \`${r.bangChung.split(' · ')[0]}\``).join('\n')}

## Không chạy theo phạm vi (${all.filter((r) => r.gate).length})

- Q-MTTQ-121 (sửa bản nháp): ${all.filter((r) => r.gate === 'Q-121').map((r) => r.id).join(', ')}
- Q-MTTQ-122 (xuất bản): ${all.filter((r) => r.gate === 'Q-122').map((r) => r.id).join(', ')}
- Lane security (Not test): ${all.filter((r) => r.gate === 'SEC').map((r) => r.id).join(', ')}

## Dọn dẹp
${xb.cases.length ? `- **Xuất bản (D-16 mục 3):** ${xb.cases.length} case. Mỗi case: tiền kiểm bản nháp trùng bản XB (compare-with-published = 0), chụp nháp + lịch sử, chạy, trả nháp về ảnh chụp, xuất bản lại, đọc lại (compare = 0 và nội dung nháp trùng ảnh chụp)${xb.failed ? ` — **CLEANUP_FAILED: ${xb.failed}**` : ''}.\n\n| Case | Quy trình | XB trước | XB thử | Xuất bản lại | XB sau | Phiên bản mới trong lịch sử | Kết quả |\n|---|---|---|---|---|---|---|---|\n${xb.cases.map((c) => `| ${c.id} | ${c.code} | v${c.pubBefore} | ${c.testPublished ?? '?'} | ${c.republished ? `có (bump ${c.bump})` : 'không cần'} | v${c.pubAfter ?? '?'} | ${c.versions.join('; ') || '—'} | ${c.ok ? 'ĐÃ VỀ NỘI DUNG CŨ' : `CLEANUP_FAILED: ${c.err}`} |`).join('\n')}\n\n` : ''}- Dữ liệu tạo trong lượt: ${SUA ? `sửa bản nháp trong ${sua.cases.length} case, mỗi case chụp bản nháp trước, khôi phục bằng PUT rồi đọc lại so nội dung${sua.failed ? ` — **CLEANUP_FAILED: ${sua.failed}**` : ''}` : XB ? 'chỉ phần xuất bản thử ở dòng trên; ngoài ra không lưu gì' : '**không** (mọi thêm/sửa chỉ nằm trong bộ nhớ trang, không lưu; request ghi bị chặn)'}.
${SUA ? `\n| Case | Quy trình | Số lần lưu | Số nháp | Khôi phục | Kết quả |\n|---|---|---|---|---|---|\n${suaRows || '| — | | | | | |'}\n\n` : ''}- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): ${unchanged ? 'GIỐNG HỆT' : '**KHÁC — CLEANUP_FAILED, báo QA ngay**'}
  - Trước: ${before.list.join(' · ')} · hash ${Object.entries(before.drafts).map(([k, v]) => `${k}=${v.hash}`).join(', ')}
  - Sau: ${after.list.join(' · ')} · hash ${Object.entries(after.drafts).map(([k, v]) => `${k}=${v.hash}`).join(', ')}
  - Phạm vi so bắt buộc giống hệt: quy trình đang test (${TESTED_CODES.join(', ')}) và mọi quy trình phiên này đã gửi PUT (${[...touched].join(', ') || 'không có'}; ${ourPuts.length} lần PUT).
${foreignChanged.length ? `  - ⚠ **Cảnh báo môi trường:** quy trình ngoài phạm vi bị thay đổi trong lúc chạy, phiên test không gửi request nào tới nó (có người khác đang thao tác trên UAT): ${foreignChanged.join(' · ')}\n` : ''}- Request ghi bị chặn ở trình duyệt (${allBlocked.length}): ${allBlocked.slice(0, 15).join(' · ') || 'không'}
- Sweeper QA-AUTOTEST: ${idCleanup.length ? idCleanup.map((c) => `${c.id} · ${c.muc}: ${c.ketQua}`).join(' · ') : 'không cần (không tạo bản ghi).'}

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | «+ Thêm chuyển bước» mở popup (Tên hiển thị, Đến bước, Màu, Yêu cầu nhập lý do, Lưu/Hủy); sửa/xoá qua menu dòng, xoá không hỏi xác nhận | viết lại nhóm QT55–QT88 theo popup | chưa |
| L2 | Có nút «+ Bước» và kéo-thả bước — UC-04 thêm/xoá/sắp xếp bước giờ test được | UC-04 (≈18 case, blueprint §13.6) | chưa |
| L3 | 7 cờ hành động: Hủy tiếp nhận, Công khai hồ sơ, Công khai kết quả trả lời, Phân loại hồ sơ, Chỉnh sửa hồ sơ, Chuyển xử lý chính, Xử lý kết quả hồ sơ | mở rộng QT89–QT98 | chưa |
| L4 | Danh sách có «Thêm quy trình», «Xóa» (quy trình không phải hệ thống), bộ lọc mã/tên + Xuất bản + Đầu vào + Đang hoạt động, phân trang 10 | nhóm UC-01 mới | chưa |
| L5 | «Khôi phục QT tỉnh·xã» (list) ghi đè seed và xuất bản ngay; «Xóa bản nháp» trong menu «Thêm…» | QT147 + case quyền | chưa |
| L6 | Popup «Lịch sử thay đổi»: phiên bản, thời điểm, người xuất bản, diff thêm/xoá/sửa; «So sánh với bản XB» | UC-10 | chưa |
| L7 | Quy trình QT_HUY («Quy trình Huy», nháp v1, chưa XB) đang tồn tại trên UAT — không thuộc bộ dữ liệu QA | hỏi QA ai tạo, có dọn không | chưa |
`;
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  console.log(`\n[Casey] PASS ${count('Passed')} · FAIL ${count('Failed')} · BLOCKED ${count('Blocked')} · NOT TEST ${count('Not test')} · cấu hình không đổi=${unchanged}${foreignChanged.length ? ` (ngoài phạm vi đổi: ${foreignChanged.join('; ')})` : ''} · vệ sinh=${hyg.length ? 'KHÔNG SẠCH' : 'SẠCH'}`);
  console.log(`Báo cáo: ${rel(path.join(OUT, 'BATCH-REPORT.md'))}`);
}

const argv = process.argv.slice(2);
const gi = argv.indexOf('--ghi-sheet');
const ti = argv.indexOf('--tc');
const main = gi >= 0 ? ghiSheetMode(argv[gi + 1]) : runMode(ti >= 0 ? argv[ti + 1].split(',').map((s) => s.trim()) : [], { SUA: argv.includes('--sua'), SEC: argv.includes('--sec'), XB: argv.includes('--xb') });
main.catch((e) => { console.error('LỖI:', e.message); process.exit(1); });
