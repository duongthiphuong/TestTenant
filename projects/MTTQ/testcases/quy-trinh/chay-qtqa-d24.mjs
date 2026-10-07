// D-24 (07/10 17:17): đo lại QT49, QT80, QT144, QT164 trên quy trình QA tự tạo QT_QAAT — KHÔNG ghi vào quy trình hệ thống.
//   - Ghi chỉ được tới process-definition có code QT_QAAT và status-config QA_AUTOTEST_TT; mọi ghi khác bị chặn ở trình duyệt và ở API.
//   - QT_QAAT: cấp XA, không phải quy trình chính (isEntryProcess=false), không kích hoạt → không nhận hồ sơ.
//   - Dọn: QA_AUTOTEST_TT về INACTIVE như trước lượt; xoá QT_QAAT (DELETE /{id}), đọc lại danh sách.
// Chạy: node projects/MTTQ/testcases/quy-trinh/chay-qtqa-d24.mjs [--tc QT80,QT144] [--giu-qt]
// Ghi sheet: node projects/MTTQ/testcases/quy-trinh/chay-wfcfg.mjs --ghi-sheet projects/MTTQ/results/quy-trinh/<runId>
import fs from 'node:fs';
import path from 'node:path';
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
const { Client, BASE } = require(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const { chromium } = process.env.PLAYWRIGHT_DIR ? require(process.env.PLAYWRIGHT_DIR) : await import('playwright');

const API = '/admin/api/app/process-definition';
const QA = 'QT_QAAT';
const TT = 'QA_AUTOTEST_TT';
const MARK = 'QA-AUTOTEST';
const ADMIN = (process.env.MTTQ_ADMIN_USER || 'admin').trim();
const TINH = 'QA-AT-mttq-tinh';
const ALIAS = { [ADMIN]: 'admin_A', [TINH]: 'mttq_tinh' };
const pw = (u) => (u === ADMIN ? process.env.MTTQ_ADMIN_PASS : process.env.MTTQ_QA_PASS);
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const isDeniedUrl = (u) => /AccessDenied|\/Account\/Login|httpStatusCode=40[13]/i.test(String(u));

// ---------- chốt ghi ----------
let ttId = null; let qaId = null;
function writeAllowed(method, url, body) {
  if (method === 'GET' || /\/Account\/Login|\/signalr-hubs\//i.test(url)) return true;
  if (/\/process-definition\/(draft|publish|compare-with-published)(\?|$)/.test(url) || /\/process-definition$/.test(url)) {
    try { return JSON.parse(body || '{}').code === QA; } catch { return false; }
  }
  if (/\/process-definition\/[0-9a-f-]{36}$/.test(url)) return !!qaId && url.endsWith(qaId);
  if (/\/process-definition\/[A-Z_]+$/.test(url)) return url.endsWith(`/${QA}`);
  if (/\/status-config\/[0-9a-f-]{36}/.test(url) || /\/Catalog\/StatusConfigs/.test(url)) return !!ttId && (url.includes(ttId) || (body || '').includes(ttId));
  return false;
}
function selfTest() {
  qaId = '11111111-1111-1111-1111-111111111111'; ttId = '22222222-2222-2222-2222-222222222222';
  const t = [
    writeAllowed('PUT', BASE + API + '/draft', JSON.stringify({ code: QA })) === true,
    writeAllowed('PUT', BASE + API + '/draft', JSON.stringify({ code: 'QT_XA' })) === false,
    writeAllowed('POST', BASE + API + '/publish', JSON.stringify({ code: 'QT_TINH' })) === false,
    writeAllowed('POST', BASE + API + '/discard-draft', JSON.stringify({ code: QA })) === false,
    writeAllowed('DELETE', BASE + API + '/' + qaId) === true,
    writeAllowed('DELETE', BASE + API + '/33333333-3333-3333-3333-333333333333') === false,
    writeAllowed('DELETE', BASE + API + '/' + QA) === true,
    writeAllowed('DELETE', BASE + API + '/QT_XA') === false,
    writeAllowed('DELETE', BASE + '/api/app/status-config/' + ttId) === true,
    writeAllowed('DELETE', BASE + '/api/app/status-config/33333333-3333-3333-3333-333333333333') === false,
    writeAllowed('POST', BASE + '/api/app/petition/x/soft-delete', '{}') === false,
  ];
  qaId = null; ttId = null;
  return t;
}
const st = selfTest();
console.log(`Self-test ${st.filter(Boolean).length}/${st.length}`);
if (!st.every(Boolean)) throw new Error('Self-test chốt ghi hỏng');

const argv = process.argv.slice(2);
const ti = argv.indexOf('--tc');
const ORDER = ['QT80', 'QT144', 'QT49', 'QT164'];
const only = ti >= 0 ? argv[ti + 1].split(',').map((s) => s.trim()) : ORDER;
const pad = (x) => String(x).padStart(2, '0');
const now = new Date();
const runId = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}-qtqa`;
const OUT = path.join(REPO, 'projects/MTTQ/results/quy-trinh', runId);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const rel = (p) => path.relative(path.join(REPO, 'projects/MTTQ'), p).replace(/\\/g, '/');
const sha = execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim();
const t0 = new Date();

// ---------- API (admin) ----------
const admin = new Client(ADMIN);
if (!(await admin.login(ADMIN, pw(ADMIN))).ok) throw new Error('admin không đăng nhập được');
const blockedApi = [];
async function api(m, url, body) {
  if (!writeAllowed(m, BASE + url, body ? JSON.stringify(body) : '')) { blockedApi.push(`${m} ${url}`); throw new Error(`Chốt ghi chặn ${m} ${url}`); }
  const r = await admin.json(m, url, body);
  return { status: r.status, j: r.data, msg: norm(r.data?.error?.message || '') };
}
const gate = await api('GET', API);
if (!BASE.includes('ubmattran-caobang.ddns.net') || gate.status !== 200) throw new Error(`Cổng môi trường: ${BASE} HTTP ${gate.status}`);
const sysBefore = Object.fromEntries(gate.j.items.filter((x) => x.code !== QA).map((x) => [x.code, `d${x.draftVersion}.${x.draftRevision}|p${x.publishedVersion}.${x.publishedRevision}`]));

// ---------- dựng QT_QAAT ----------
const xa = (await api('GET', `${API}/draft?code=QT_XA`)).j;
const NAMES = ['QA-AUTOTEST bước 1', 'QA-AUTOTEST bước 2', 'QA-AUTOTEST bước 3', 'QA-AUTOTEST bước 4'];
async function ensureQa() {
  const l = await api('GET', API);
  let it = l.j.items.find((x) => x.code === QA);
  if (!it) {
    const r = await api('POST', API, { code: QA, name: `${MARK} quy trình thử`, description: `${MARK} — quy trình riêng cho test, xoá sau lượt`, isEntryProcess: false, unitLevelCode: 'XA', isActive: false });
    if (r.status !== 200) throw new Error(`Tạo ${QA} HTTP ${r.status} ${r.msg}`);
    it = (await api('GET', API)).j.items.find((x) => x.code === QA);
  }
  qaId = it.id;
  const d = (await api('GET', `${API}/draft?code=${QA}`)).j;
  const steps = ['B1', 'B2', 'B3', 'B4'].map((c, i) => ({ ...xa.steps.find((s) => s.code === c), name: NAMES[i], description: null, sortOrder: i, isSystem: false, allowsSla: false, slaDaysLimit: null, slaWarningBeforeDays: null, allowsCrossHandoff: false }));
  const transitions = [['B1', 'B2'], ['B2', 'B3'], ['B3', 'B4']].map(([f, t], i) => ({ fromStepCode: f, toStepCode: t, actionCode: `${f}_${t}`, displayName: `${MARK} ${f}→${t}`, requiresNote: false, buttonColor: '#0d6efd', isActive: true, sortOrder: i }));
  const body = { code: QA, name: d.name, description: d.description, isEntryProcess: false, unitLevelCode: 'XA', isActive: false, steps, transitions, stepActions: [], handoffsFrom: [], concurrencyStamp: d.concurrencyStamp, version: d.version };
  const r = await api('PUT', `${API}/draft`, body);
  if (r.status !== 200) throw new Error(`PUT nháp ${QA} HTTP ${r.status} ${r.msg}`);
  return (await api('GET', `${API}/draft?code=${QA}`)).j;
}
const qa0 = await ensureQa();
console.log(`Cổng ĐẠT · ${BASE} · run ${runId} · ${QA} id ${qaId} · ${qa0.steps.length} bước`);

// ---------- trình duyệt ----------
const browser = await chromium.launch();
const blockedUi = [];
async function U(user) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'vi-VN' });
  await ctx.route('**/*', (r) => {
    const q = r.request();
    if (writeAllowed(q.method(), q.url(), q.postData())) return r.continue();
    blockedUi.push(`${q.method()} ${q.url().replace(BASE, '')}`);
    return r.abort();
  });
  const p = await ctx.newPage();
  p.__net = [];
  p.on('response', (x) => { if (x.request().method() !== 'GET') p.__net.push({ m: x.request().method(), url: x.url().replace(BASE, ''), status: x.status() }); });
  p.on('dialog', (d) => d.accept().catch(() => {}));
  await p.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await p.fill('input[name="LoginInput.Password"]', pw(user));
  await Promise.all([p.waitForURL((u) => !/\/Account\/Login/i.test(u.toString()), { timeout: 40000 }).catch(() => {}), p.click('button[type=submit]')]);
  p.loggedIn = !/\/Account\/Login/i.test(p.url());
  return p;
}
async function shot(p, id, name) {
  const dir = path.join(OUT, 'evidence', id); fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${id}__${name}.png`);
  await p.addStyleTag({ content: '.cfg-history-meta span:nth-child(2){filter:blur(6px)!important}' }).catch(() => {});
  await p.screenshot({ path: f }); return rel(f);
}
async function popupText(p) {
  return p.evaluate(() => {
    const els = [...document.querySelectorAll('.swal2-popup, .abp-message, .toast, [role="alert"], .alert-danger, .invalid-feedback')].filter((e) => e.offsetParent || getComputedStyle(e).position === 'fixed');
    const leaf = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
    return [...new Set(leaf.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean))].join(' | ');
  });
}
async function dismissSwal(p) { const b = p.locator('.swal2-container .swal2-confirm'); if (await b.count() && await b.first().isVisible()) { await b.first().click().catch(() => {}); await p.waitForTimeout(400); } }
async function openList(p) { await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#process-tbody tr', { timeout: 25000 }).catch(() => {}); await p.waitForTimeout(500); }
async function listRow(p, code) { await openList(p); return p.evaluate((c) => { const tr = [...document.querySelectorAll('#process-tbody tr')].find((t) => t.querySelector('td')?.innerText.trim() === c); return tr ? [...tr.querySelectorAll('td')].map((td) => td.innerText.replace(/\s+/g, ' ').trim()) : null; }, code); }
async function openEdit(p, code) {
  await openList(p);
  await p.locator('#process-tbody tr', { hasText: code }).getByRole('link', { name: 'Sửa' }).click();
  await p.waitForSelector('.cfg-step', { timeout: 25000 });
  await p.waitForFunction(() => ![...document.querySelectorAll('body *')].some((e) => e.childElementCount === 0 && /Đang tải bước/.test(e.textContent) && e.offsetParent && !e.closest('.modal')), null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(500);
}
async function pickStep(p, n) { await p.locator('.cfg-step').nth(n - 1).click(); await p.waitForTimeout(500); }
async function saveDraft(p) {
  await dismissSwal(p);
  const wait = p.waitForResponse((res) => res.request().method() === 'PUT' && /\/process-definition\/draft/.test(res.url()), { timeout: 15000 }).catch(() => null);
  await p.click('#btn-save');
  const res = await wait; await p.waitForTimeout(900);
  return { status: res?.status() ?? null, ok: !!res && res.ok(), msg: await popupText(p) };
}
const meta = (p) => p.evaluate(() => ({ pub: document.getElementById('meta-published')?.innerText.trim() || '', draft: document.getElementById('meta-draft')?.innerText.trim() || '' }));
const qaItem = async () => (await api('GET', API)).j.items.find((x) => x.code === QA);

const R = (status, ghiChu, bangChung = '', extra = {}) => ({ status, ghiChu: norm(ghiChu), bangChung, ...extra });
const P = (ok, ghiChu, bangChung, extra) => R(ok ? 'Passed' : 'Failed', ghiChu, bangChung, extra);
const QAX = `quy trình QA tự tạo ${QA} (cấp xã, không phải quy trình chính, không kích hoạt — không đụng QT_XA/QT_TINH)`;

const CASES = {};
let pa;
// sheet QT80 = tc QT79
CASES.QT80 = async () => {
  await openEdit(pa, QA); await pickStep(pa, 2);
  await pa.click('#btn-add-transition'); await pa.waitForSelector('#modal-add-transition.show', { timeout: 6000 }); await pa.waitForTimeout(450);
  const opts = await pa.$$eval('#tr-to option', (o) => o.map((x) => ({ v: x.value, t: x.text.replace(/\s+/g, ' ').trim() })));
  const f = await shot(pa, 'QT80', 'den-buoc');
  await pa.locator('#modal-add-transition').getByRole('button', { name: 'Hủy' }).click().catch(() => pa.keyboard.press('Escape'));
  const real = opts.filter((o) => o.v);
  const coDu = NAMES.every((n) => real.some((o) => o.t.includes(n)));
  const coB2 = real.some((o) => o.t.includes(NAMES[1]));
  const la = real.filter((o) => !NAMES.some((n) => o.t.includes(n)));
  return P(coDu && coB2 && !la.length, `Trên ${QAX}: mở cấu hình, chọn bước 2 «${NAMES[1]}», bấm «+ Thêm», danh sách «Đến bước» có ${real.length} mục: ${real.map((o) => `«${o.t}»`).join(', ')}${opts.length > real.length ? ` (+ dòng chọn «${opts.find((o) => !o.v)?.t}»)` : ''}. Đủ 4 bước của quy trình=${coDu}, có chính bước 2=${coB2}, mục không thuộc quy trình: ${la.map((o) => o.t).join(', ') || 'không'}. Đóng popup, không lưu.`, f);
};
// sheet QT144 = tc QT143
CASES.QT144 = async () => {
  let d = (await api('GET', `${API}/draft?code=${QA}`)).j;
  const p1 = await api('POST', `${API}/publish`, { code: QA, changeNote: `${MARK} xuất bản lần đầu ${runId}`, bump: 'None', concurrencyStamp: d.concurrencyStamp });
  if (p1.status !== 200) return R('Blocked', `Xuất bản lần đầu ${QA} HTTP ${p1.status} ${p1.msg}`, '', { cause: 'TOOL' });
  const i1 = await qaItem();
  await openEdit(pa, QA); await pickStep(pa, 4);
  await pa.fill('#f-name', `${NAMES[3]} sửa`); await pa.dispatchEvent('#f-name', 'change');
  const v = await saveDraft(pa);
  if (!v.ok) return R('Blocked', `Lưu nháp trước khi xuất bản: HTTP ${v.status} ${v.msg}`, await shot(pa, 'QT144', 'loi-luu'), { cause: 'TOOL' });
  const m0 = await meta(pa);
  await pa.click('#btn-publish'); await pa.waitForSelector('#modal-publish.show', { timeout: 8000 }).catch(() => {}); await pa.waitForTimeout(1200);
  await pa.fill('#publish-note', `${MARK} QT144 ${runId}`).catch(() => {});
  const fModal = await shot(pa, 'QT144', 'hop-xac-nhan');
  const n0 = pa.__net.length;
  await pa.click('#btn-publish-confirm'); await pa.waitForTimeout(5000);
  const pubReq = pa.__net.slice(n0).filter((x) => /process-definition\/publish/.test(x.url)).map((x) => `POST …/publish → ${x.status}`);
  const msg = await popupText(pa);
  const fSau = await shot(pa, 'QT144', 'ngay-sau-xuat-ban');
  const row = await listRow(pa, QA);
  const fDs = await shot(pa, 'QT144', 'danh-sach');
  await openEdit(pa, QA);
  const m1 = await meta(pa); await pickStep(pa, 4); const ten4 = await pa.$eval('#f-name', (e) => e.value);
  const fSua = await shot(pa, 'QT144', 'man-sua-sau-xuat-ban');
  const i2 = await qaItem();
  const conNhap = i2.draftStatus === 'DRAFT' || /Nháp/i.test(m1.draft) && !/không|—|^$/i.test(m1.draft);
  return P(pubReq.some((x) => /→ 200$/.test(x)) && !conNhap, `Trên ${QAX}: xuất bản lần đầu qua API (HTTP ${p1.status}) → danh sách nháp ${i1.draftVersion}.${i1.draftRevision}/${i1.draftStatus}, XB ${i1.publishedVersion}.${i1.publishedRevision}. Màn sửa: bước 4 đổi tên «${NAMES[3]} sửa», Lưu nháp HTTP ${v.status}; trước xuất bản «Đã XB ${m0.pub} · Nháp ${m0.draft}». Bấm «Xuất bản QT», ghi chú, xác nhận: ${pubReq.join(' · ') || 'không bắt được request'}, thông báo «${msg || 'không'}». Ngay sau: dòng danh sách «${(row || []).join(' | ')}»; mở lại màn sửa «Đã XB ${m1.pub} · Nháp ${m1.draft}», bước 4 «${ten4}»; API danh sách nháp ${i2.draftVersion}.${i2.draftRevision}/${i2.draftStatus}, XB ${i2.publishedVersion}.${i2.publishedRevision}. Còn bản nháp riêng=${conNhap} (D-24: còn nháp là bug).`, [fModal, fSau, fDs, fSua].join(' · '));
};
// Danh mục chia trang 10 dòng — lọc theo mã cho dòng QA hiện ở trang 1.
async function locTT() {
  await pa.goto(BASE + '/admin/Catalog/StatusConfigs', { waitUntil: 'domcontentloaded' }); await pa.waitForTimeout(1200);
  await pa.locator('input[placeholder^="Mã hoặc tên"]').first().fill(TT);
  await pa.getByRole('button', { name: 'Lọc' }).first().click(); await pa.waitForTimeout(1800);
}
CASES.QT49 = async () => {
  const all = (await api('GET', '/api/app/status-config?MaxResultCount=1000')).j.items;
  const tt = all.find((x) => x.statusCode === TT);
  if (!tt) return R('Blocked', `Danh mục không có ${TT} — case cần trạng thái QA có sẵn.`, '', { cause: 'DATA' });
  ttId = tt.id;
  const st0 = tt.status;
  const ref = all.find((x) => x.isSystem && x.status !== 'INACTIVE')?.status || 'ACTIVE';
  const dto = (s) => ({ statusCode: tt.statusCode, publicLabel: tt.publicLabel, internalLabel: tt.internalLabel, color: tt.color, sortOrder: tt.sortOrder, isPublicVisible: tt.isPublicVisible, status: s });
  let bat = null;
  if (st0 !== ref) { bat = await api('PUT', `/api/app/status-config/${ttId}`, dto(ref)); if (bat.status !== 200) return R('Blocked', `Bật lại ${TT} HTTP ${bat.status} ${bat.msg}`, '', { cause: 'TOOL' }); }
  try {
    await openEdit(pa, QA); await pickStep(pa, 3);
    const optVal = await pa.$$eval('#f-status option', (o, c) => (o.find((x) => x.value === c || x.text.includes(c)) || {}).value || '', TT);
    if (!optVal) return R('Blocked', `Ô Trạng thái hồ sơ bước 3 không có ${TT} sau khi bật lại.`, await shot(pa, 'QT49', 'khong-co-tt'), { cause: 'DATA' });
    await pa.selectOption('#f-status', optVal); await pa.dispatchEvent('#f-status', 'change');
    const v = await saveDraft(pa);
    const gan = (await api('GET', `${API}/draft?code=${QA}`)).j.steps.find((s) => s.code === 'B3')?.statusCode;
    const f1 = await shot(pa, 'QT49', 'gan-b3');
    await locTT();
    const row = pa.locator('tbody tr', { hasText: TT }).first();
    const n0 = pa.__net.length;
    await row.getByRole('button', { name: 'Xóa' }).click(); await pa.waitForTimeout(600);
    const hoi = await popupText(pa);
    const pop = pa.locator('.swal2-popup:visible, .modal.show').last();
    if (await pop.count()) { const b = pop.locator('button').filter({ hasText: /^(Đồng ý|Có|Yes|Xóa)$/ }).last(); if (await b.count()) await b.click(); }
    await pa.waitForTimeout(2000);
    const req = pa.__net.slice(n0).map((x) => `${x.m} ${x.url.replace(/[0-9a-f-]{36}/g, '{id}')} → ${x.status}`);
    const msg = await popupText(pa);
    await locTT();
    const dong = await pa.evaluate((c) => { const tr = [...document.querySelectorAll('tbody tr')].find((t) => t.innerText.includes(c)); return tr ? tr.innerText.replace(/\s+/g, ' ').trim() : ''; }, TT);
    const f2 = await shot(pa, 'QT49', 'danh-muc-sau-xoa');
    const apiTT = (await api('GET', '/api/app/status-config?MaxResultCount=1000')).j.items.find((x) => x.statusCode === TT);
    await openEdit(pa, QA); await pickStep(pa, 3);
    const o3 = await pa.evaluate(() => { const s = document.getElementById('f-status'); return { sel: (s?.selectedOptions[0]?.text || '').replace(/\s+/g, ' ').trim(), val: s?.value || '' }; });
    const loiO = await popupText(pa);
    const f3 = await shot(pa, 'QT49', 'mo-lai-b3');
    const gan2 = (await api('GET', `${API}/draft?code=${QA}`)).j.steps.find((s) => s.code === 'B3')?.statusCode;
    const s5 = req.some((x) => / → 5\d\d$/.test(x));
    const ngung = !!apiTT && apiTT.status === 'INACTIVE' && /Ngưng/i.test(dong);
    const giu = gan2 === TT && (o3.val === TT || o3.sel.includes(TT) || o3.sel.includes(tt.internalLabel));
    return P(v.ok && gan === TT && ngung && !s5 && giu, `Trên ${QAX}: ${TT} «${tt.internalLabel}» trước lượt ${st0}${bat ? `, bật lại ${ref} (HTTP ${bat.status})` : ''}. Bước 3 chọn «${TT}», Lưu nháp HTTP ${v.status} → API bước 3 statusCode=${gan}. Danh mục › Trạng thái bấm «Xóa»: hộp hỏi «${hoi || 'không'}»; request ${req.join(' · ') || 'không'}; thông báo «${msg || 'không'}». Sau đó dòng danh mục «${dong || 'không còn dòng'}», API status=${apiTT?.status ?? 'không còn'}. Mở lại bước 3: ô Trạng thái hồ sơ hiện «${o3.sel}» (value ${o3.val || 'trống'}), API bước 3 statusCode=${gan2}, thông báo lỗi «${loiO || 'không'}».`, [f1, f2, f3].join(' · '));
  } finally {
    const cur = (await api('GET', '/api/app/status-config?MaxResultCount=1000')).j.items.find((x) => x.statusCode === TT);
    if (cur && cur.status !== st0) await api('PUT', `/api/app/status-config/${ttId}`, dto(st0));
    const back = (await api('GET', '/api/app/status-config?MaxResultCount=1000')).j.items.find((x) => x.statusCode === TT);
    cleanup.push({ muc: `trạng thái ${TT}`, ketQua: back?.status === st0 ? `về ${st0} như trước lượt` : `CLEANUP_FAILED — đang ${back?.status ?? 'mất'}, trước lượt ${st0}` });
  }
};
// sheet QT164 = MOI-SLA-TINH
CASES.QT164 = async () => {
  const p = await U(TINH);
  if (!p.loggedIn) return R('Blocked', `${ALIAS[TINH]} không đăng nhập được.`, await shot(p, 'QT164', 'dang-nhap'), { cause: 'ACCOUNT' });
  await p.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
  const menu = await p.evaluate(() => [...document.querySelectorAll('a[href*="WorkflowConfig"]')].some((a) => a.offsetParent));
  const f1 = await shot(p, 'QT164', 'menu');
  const vao = async (u) => { const res = await p.goto(BASE + u, { waitUntil: 'domcontentloaded' }).catch(() => null); await p.waitForTimeout(2500); const body = await p.locator('body').innerText().catch(() => ''); return { st: res?.status(), url: p.url().replace(BASE, ''), denied: res?.status() === 403 || isDeniedUrl(p.url()) || /không có quyền|AccessDenied|bị từ chối|Forbidden/i.test(body), rows: await p.locator('#process-tbody tr').count(), steps: await p.locator('.cfg-step').count(), sla: await p.locator('#f-sla-days').count(), body: norm(body).slice(0, 140) }; };
  const a = await vao('/admin/WorkflowConfig'); const f2 = await shot(p, 'QT164', 'danh-sach');
  const b = await vao('/admin/WorkflowConfig/Edit/QT_TINH'); const f3 = await shot(p, 'QT164', 'cau-hinh-qt-tinh');
  const c = await p.evaluate(async () => (await fetch('/api/app/process-definition/draft?code=QT_TINH')).status);
  await p.context().close();
  const ok = !menu && a.denied && !a.rows && b.denied && !b.steps && !b.sla;
  const txt = (x) => `HTTP ${x.st}, về ${x.url}, bị chặn=${x.denied}, ${x.rows} dòng danh sách, ${x.steps} bước, ô SLA ${x.sla}, trang «${x.body}»`;
  return P(ok, `Đăng nhập ${ALIAS[TINH]}. Menu có mục Cấu hình quy trình=${menu}. Mở thẳng /admin/WorkflowConfig: ${txt(a)}. Mở thẳng /admin/WorkflowConfig/Edit/QT_TINH: ${txt(b)}. GET API nháp QT_TINH từ phiên này: HTTP ${c}. Chỉ đọc, không ghi.`, [f1, f2, f3].join(' · '), { taiKhoan: ALIAS[TINH] });
};

// ---------- chạy ----------
const cleanup = [];
const TEN = { QT49: 'Trạng thái đang được bước dùng bị xoá ở Danh mục Trạng thái', QT80: 'Danh sách Bước đích gồm các bước của cùng quy trình', QT144: 'Sau khi xuất bản, bản nháp còn hay mất và màn cấu hình sửa bản nào', QT164: 'Tài khoản MTTQ tỉnh mở nhóm SLA: ô khoá hay sửa được' };
const results = [];
try {
  pa = await U(ADMIN);
  if (!pa.loggedIn) throw new Error('admin không đăng nhập được trên trình duyệt');
  for (const id of only) {
    let r;
    try { r = await CASES[id](); } catch (e) { r = R('Blocked', `Lỗi khi chạy: ${norm(e.message).slice(0, 220)}`, await shot(pa, id, 'loi').catch(() => ''), { cause: 'TOOL' }); }
    r.taiKhoan = r.taiKhoan || ALIAS[ADMIN];
    results.push({ id, ten: TEN[id], ...r });
    console.log(`${r.status.padEnd(8)} ${id} ${r.ghiChu.slice(0, 220)}`);
  }
} finally {
  await browser.close();
  if (!argv.includes('--giu-qt') && qaId) {
    const del = await api('DELETE', `${API}/${QA}`).catch((e) => ({ status: 0, msg: e.message }));
    const con = await qaItem();
    cleanup.push({ muc: `quy trình ${QA}`, ketQua: con ? `CLEANUP_FAILED — DELETE HTTP ${del.status} ${del.msg}, còn trong danh sách (XB ${con.publishedVersion}.${con.publishedRevision}, active=${con.isActive}, entry=${con.isEntryProcess})` : `đã xoá (DELETE HTTP ${del.status}), danh sách không còn` });
  }
}
const sysAfter = Object.fromEntries((await api('GET', API)).j.items.filter((x) => x.code !== QA).map((x) => [x.code, `d${x.draftVersion}.${x.draftRevision}|p${x.publishedVersion}.${x.publishedRevision}`]));
const sysSame = JSON.stringify(sysBefore) === JSON.stringify(sysAfter);
cleanup.push({ muc: 'quy trình khác (QT_XA, QT_TINH, …)', ketQua: sysSame ? `không đổi: ${Object.entries(sysAfter).map(([k, v]) => `${k} ${v}`).join(', ')}` : `ĐỔI — trước ${JSON.stringify(sysBefore)} sau ${JSON.stringify(sysAfter)}` });
const hyg = [];
for (let i = 1; i < results.length; i++) if (results[i].ghiChu === results[i - 1].ghiChu) hyg.push(`trùng ${results[i - 1].id} & ${results[i].id}`);
for (const r of results) if (r.status === 'Passed' && !r.bangChung) hyg.push(`Passed thiếu bằng chứng ${r.id}`);
const invalidated = hyg.length > 0 || !sysSame || cleanup.some((c) => /CLEANUP_FAILED/.test(c.ketQua));
const fingerprint = { url: BASE.replace(/\/$/, ''), commit: sha, from: t0.toISOString(), to: new Date().toISOString(), accounts: [...new Set(results.map((r) => r.taiKhoan))] };
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ runId, fingerprint, mode: 'quy-trinh-qa-tu-tao', invalidated, hygiene: hyg, cleanup, blockedUi, blockedApi, results }, null, 2));
const md = `# Báo cáo — MTTQ · Quy trình · đo lại trên quy trình QA tự tạo ${QA} (D-24)
${invalidated ? `\n> ⚠ **INVALIDATED** — ${hyg.join('; ') || 'xem Dọn dẹp'}. Không đẩy sheet.\n` : ''}
## Dấu vân tay môi trường
- URL: ${fingerprint.url} · commit ${sha} · ${fingerprint.from} → ${fingerprint.to} · tài khoản ${fingerprint.accounts.join(', ')}
- Không ghi vào quy trình hệ thống: chốt ghi chỉ cho ${QA} và ${TT}. Request bị chặn: trình duyệt ${blockedUi.length ? blockedUi.join(', ') : 'không'}; API ${blockedApi.length ? blockedApi.join(', ') : 'không'}

## Kết quả
${results.map((r) => `### ${r.id} — ${r.ten}\n- ${r.status}${r.cause ? ` (${r.cause})` : ''}: ${r.ghiChu}\n- Bằng chứng: ${r.bangChung ? r.bangChung.split(' · ').map((x) => `\`${x}\``).join(' · ') : '—'}\n`).join('\n')}
## Dọn dẹp
${cleanup.map((c) => `- ${c.muc}: ${c.ketQua}`).join('\n')}
`;
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
console.log(`\n${invalidated ? 'INVALIDATED' : 'SẠCH'} · ${cleanup.map((c) => `${c.muc}: ${c.ketQua}`).join(' | ')}\n→ ${rel(OUT)}`);
