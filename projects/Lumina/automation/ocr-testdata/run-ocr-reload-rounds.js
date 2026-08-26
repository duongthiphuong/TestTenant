'use strict';
/**
 * OCR 2 vòng reload — đúng plan QA:
 *   1 nhóm = 1 bộ QA-AUTOTEST-OCR-KEEP-<slug> = đúng 20 file (đã dọn 21+)
 *   Mỗi file: mở UI → chụp L1 → «Xử lý lại tài liệu» → chụp L2 → so Δ
 *   Kết quả gom theo folder nhóm: reports/full-suite/ocr-reload/<runId>/<slug>/
 *
 *   node run-ocr-reload-rounds.js --headed --per-group=20 --only=anh,bang,in,mo,viettay
 *   Nối vào folder cũ: --continue-dir=20260818-112950 --only=docx,excel,acroform,dangongu
 *   Không chạy 08-nghintrang (nặng) và 10-macro-js (UI từ chối .docm).
 */
const fs = require('fs');
const path = require('path');
const { chromium, request } = require('playwright-core');
const { scoreDoc } = require('./verify');
const { captureChunksPanel, fetchAllChunks } = require('./ocr-ui-capture');

const ROOT = __dirname;
const ACCOUNT_MD = path.join(ROOT, '..', '..', 'account.md');
const OUT = path.join(ROOT, 'out');
const EXTRACTED = path.join(ROOT, 'extracted');
const RESULT_DIR = path.resolve(ROOT, '..', '..', 'reports', 'full-suite');
const RUN_ROOT = path.join(RESULT_DIR, 'ocr-reload');

function originFromAccountFile() {
  try {
    const text = fs.readFileSync(ACCOUNT_MD, 'utf8');
    const m = text.match(/^BASE_URL\s*[:=]\s*(.+)$/im);
    if (!m) return null;
    const raw = m[1].trim().replace(/^<|>$/g, '');
    return new URL(raw).origin;
  } catch (_) {
    return null;
  }
}

const BASE =
  process.env.LUMINA_BASE_URL || originFromAccountFile() || 'https://lumina.qctechnology.vn';
const READY_MS = Number(process.env.OCR_READY_TIMEOUT_MS || 600000);
const POLL_MS = 4000;
/** Chờ UI SPA render — click quá nhanh dễ /404. Override: OCR_UI_DELAY_MS */
const UI_DELAY_MS = Number(process.env.OCR_UI_DELAY_MS || 2800);

const GROUPS = [
  { dir: '01-anh', slug: 'anh', label: 'Ảnh scan', media: /\.(jpg|jpeg|png)$/i, scoreCer: true },
  { dir: '02-bang', slug: 'bang', label: 'Bảng', media: /\.(pdf|png)$/i, scoreCer: true },
  { dir: '03-in', slug: 'in', label: 'In (PDF text)', media: /\.pdf$/i, scoreCer: true },
  { dir: '04-mo', slug: 'mo', label: 'Mờ / nhiễu', media: /\.(jpg|jpeg|png)$/i, scoreCer: true },
  { dir: '05-viettay', slug: 'viettay', label: 'Viết tay', media: /\.(jpg|jpeg|png)$/i, scoreCer: true },
  { dir: '06-docx-heading', slug: 'docx', label: 'DOCX heading', media: /\.docx$/i, scoreCer: true },
  { dir: '07-excel-sheet', slug: 'excel', label: 'Excel sheet', media: /\.xlsx$/i, scoreCer: false },
  { dir: '09-acroform', slug: 'acroform', label: 'AcroForm', media: /\.pdf$/i, scoreCer: false },
  { dir: '11-dangongu', slug: 'dangongu', label: 'Đa ngôn ngữ', media: /\.pdf$/i, scoreCer: true },
];

function parseArgs() {
  const headed = process.argv.includes('--headed');
  const per = process.argv.find((a) => a.startsWith('--per-group='));
  const only = process.argv.find((a) => a.startsWith('--only='));
  const from = process.argv.find((a) => a.startsWith('--from-group='));
  const cont = process.argv.find((a) => a.startsWith('--continue-dir='));
  const ids = process.argv.find((a) => a.startsWith('--ids='));
  const perGroup = per ? Number(per.split('=')[1]) : 20;
  const onlySlugs = only ? only.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean) : null;
  const fromGroup = from ? from.split('=')[1].trim() : null;
  const continueDir = cont ? cont.split('=').slice(1).join('=').trim() : null;
  const onlyIds = ids
    ? ids
        .split('=')[1]
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
    : null;
  return {
    headed,
    perGroup: Number.isFinite(perGroup) && perGroup > 0 ? perGroup : 20,
    onlySlugs,
    fromGroup,
    continueDir,
    onlyIds,
  };
}

function parseAccount(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  let section = null;
  const acc = { user: {}, admin: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^user\s*:?\s*$/i.test(line)) { section = 'user'; continue; }
    if (/^admin\s*:?\s*$/i.test(line)) { section = 'admin'; continue; }
    const m = line.match(/^(email|passw+ord|password)\s*[:=]\s*(.+)$/i);
    if (!m) continue;
    if (!section) section = 'user';
    const rawVal = m[2].trim().replace(/^<|>$/g, '');
    if (m[1].toLowerCase() === 'email') acc[section].email = rawVal;
    else acc[section].password = rawVal;
  }
  if (!acc.user.email || !acc.user.password) throw new Error('account.md thiếu User');
  return acc;
}

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function pct(n) {
  return (Math.max(0, n) * 100).toFixed(2).replace('.', ',') + '%';
}

function mimeFor(filePath) {
  const e = path.extname(filePath).toLowerCase();
  if (e === '.pdf') return 'application/pdf';
  if (e === '.png') return 'image/png';
  if (e === '.docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (e === '.xlsx') return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  return 'image/jpeg';
}

function stripHtml(s) {
  return String(s)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function authHeaders(token) {
  if (!token) return {};
  if (token.length > 40) return { Authorization: token };
  return { Authorization: `Bearer ${token}` };
}

async function createApi(token) {
  const headers = authHeaders(token);
  const ctx = await request.newContext({
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: headers,
    timeout: 90000,
  });
  return {
    _ctx: ctx,
    headers,
    get: (url, extra = {}) => ctx.get(url, extra),
    post: (url, options = {}) => ctx.post(url, options),
    delete: (url, options = {}) => ctx.delete(url, options),
    dispose: () => ctx.dispose().catch(() => {}),
  };
}

function docBasename(d) {
  return String(d?.name || d?.location || '').trim();
}

async function hardDeleteDataset(api, id) {
  const res = await api.delete(`${BASE}/api/v1/datasets`, {
    headers: { 'Content-Type': 'application/json', ...api.headers },
    data: { ids: [id] },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status(), body };
}

/** Giữ đúng 35 file theo plan — nếu thừa/trùng/thiếu thì xóa bộ và tạo lại (upload 1 lần, không trùng). */
async function ensureDatasetExact(api, dsName, files) {
  const allowed = new Set(files.map((f) => f.basename));
  let hit = (await listDatasets(api)).find((d) => d.name === dsName);
  if (hit) {
    const docs = await listDocuments(api, hit.id);
    const byName = new Map();
    for (const d of docs) {
      const bn = docBasename(d);
      if (!byName.has(bn)) byName.set(bn, []);
      byName.get(bn).push(d);
    }
    const extras = docs.filter((d) => !allowed.has(docBasename(d)));
    const dupes = [...byName.entries()].filter(([, arr]) => arr.length > 1);
    const missing = files.filter((f) => !byName.has(f.basename));
    const exact = extras.length === 0 && dupes.length === 0 && missing.length === 0 && docs.length === files.length;
    if (exact) {
      console.log(`  dataset ${dsName}: đúng ${docs.length} file`);
      return { id: hit.id, recreated: false, name: dsName };
    }
    console.log(
      `  dataset ${dsName}: dọn — hiện ${docs.length}, thừa ${extras.length}, trùng ${dupes.length}, thiếu ${missing.length}`
    );
    const del = await hardDeleteDataset(api, hit.id);
    console.log(`  dataset ${dsName}: xóa bộ cũ HTTP ${del.status} code=${del.body?.code ?? '?'}`);
    hit = null;
  }
  const created = await findOrCreateDataset(api, dsName);
  console.log(`  dataset ${dsName}: ${created.created ? 'tạo mới' : 'dùng lại'} id=${created.id}`);
  return { id: created.id, recreated: true, name: dsName };
}

function isClosedErr(e) {
  return /target page|browser has been closed|context disposed|has been closed/i.test(
    String(e && (e.message || e.stack || e))
  );
}

function pickFiles(group, n) {
  const dir = path.join(OUT, group.dir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => group.media.test(f))
    .map((f) => {
      const full = path.join(dir, f);
      const id = path.basename(f, path.extname(f));
      return {
        id,
        file: full,
        jsonPath: path.join(dir, id + '.json'),
        sourceFile: `${group.dir}/${f}`,
        size: fs.statSync(full).size,
        hasJson: fs.existsSync(path.join(dir, id + '.json')),
        basename: f,
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
    .slice(0, n);
}

function pickToken(res, body) {
  const h = res.headers() || {};
  const data = body?.data;
  const candidates = [
    h.authorization,
    h.Authorization,
    data?.access_token,
    data?.accessToken,
    data?.token,
    data?.Authorization,
    typeof data === 'string' && data.length > 20 ? data : null,
    body?.access_token,
    body?.accessToken,
    body?.token,
  ];
  return candidates.find((x) => typeof x === 'string' && x.length > 8) || null;
}

function shapeOf(v, depth) {
  if (v == null) return String(v);
  if (depth > 2) return typeof v;
  if (Array.isArray(v)) return `arr(${v.length})`;
  if (typeof v !== 'object') return typeof v;
  const o = {};
  for (const k of Object.keys(v)) o[k] = shapeOf(v[k], (depth || 0) + 1);
  return o;
}

function isLoginPage(url) {
  return /login-next|\/login(\?|$)/i.test(String(url));
}

function isLoggedInUrl(url) {
  return !isLoginPage(url) && !/\/404(\?|$|\/)/i.test(String(url));
}

async function login(page, email, password) {
  const req = page.context().request;
  let token = null;
  for (let i = 1; i <= 2 && !token; i++) {
    try {
      const res = await req.post(`${BASE}/api/v1/auth/login`, {
        data: { email, password },
        timeout: 25000,
      });
      const body = await res.json().catch(() => ({}));
      token = pickToken(res, body);
      console.log(
        `  api-login try ${i} HTTP ${res.status()} code=${body?.code} token=${token ? 'yes' : 'no'} msg=${String(body?.message || body?.msg || '').slice(0, 120)}`
      );
    } catch (e) {
      console.log(`  api-login try ${i} ERR ${sanitizeErr(e).split('\n')[0]}`);
    }
  }

  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1500);
  if (token) {
    await page.evaluate((t) => {
      localStorage.setItem('Authorization', t);
      localStorage.setItem('token', t);
    }, token);
    /* qctech: sau login là https://lumina.qctechnology.vn/ — KHÔNG có /portal */
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(1500);
    if (isLoggedInUrl(page.url())) return token;
  }

  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  const passBox = page.getByTestId('auth-password').or(page.locator('input[type="password"]')).first();
  await passBox.waitFor({ state: 'visible', timeout: 20000 });
  const emailBox = page
    .getByTestId('auth-email')
    .or(page.getByPlaceholder(/email|điện thoại|phone/i))
    .or(page.locator('input[type="email"]'))
    .first();
  await emailBox.waitFor({ state: 'visible', timeout: 15000 });
  await emailBox.click();
  await emailBox.fill('');
  await emailBox.pressSequentially(email, { delay: 30 });
  await passBox.click();
  await passBox.fill('');
  await passBox.pressSequentially(password, { delay: 30 });
  const submit = page.getByTestId('auth-submit').or(page.getByRole('button', { name: /đăng nhập|login/i })).first();
  for (let w = 0; w < 30; w++) {
    if (await submit.isEnabled().catch(() => false)) break;
    await page.waitForTimeout(200);
  }
  if (await submit.isEnabled().catch(() => false)) await submit.click({ timeout: 10000 });
  else {
    await passBox.press('Enter');
    await page.waitForTimeout(500);
    await submit.click({ force: true, timeout: 5000 }).catch(() => {});
  }
  await page.waitForURL((url) => isLoggedInUrl(url.href), { timeout: 25000 }).catch(() => {});
  for (let i = 0; i < 40; i++) {
    token =
      token ||
      (await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token')));
    if (token && isLoggedInUrl(page.url())) break;
    await page.waitForTimeout(500);
  }
  if (!token) {
    const snippet = (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 180);
    throw new Error(`Login fail url=${page.url()} token=no ui="${snippet}"`);
  }
  return token;
}

async function loginWithFallback(page, account) {
  try {
    return await login(page, account.user.email, account.user.password);
  } catch (e) {
    console.log(`  user login: ${sanitizeErr(e).split('\n')[0]}`);
    if (account.admin?.email) {
      console.log('  thử admin…');
      await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(1000);
      return await login(page, account.admin.email, account.admin.password);
    }
    throw e;
  }
}

async function openUi(headed, account) {
  const browser = await chromium.launch({ channel: 'chrome', headless: !headed });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  context.setDefaultTimeout(30000);
  const page = await context.newPage();
  const token = await loginWithFallback(page, account);
  await gotoDatasetList(page);
  return { browser, context, page, token };
}

async function ensureUi(session, headed, account) {
  try {
    if (session.page && !session.page.isClosed() && session.browser?.isConnected?.()) {
      return session.page;
    }
  } catch (_) {}
  if (session._reopening) {
    await new Promise((r) => setTimeout(r, UI_DELAY_MS));
    try {
      if (session.page && !session.page.isClosed()) return session.page;
    } catch (_) {}
  }
  session._reopening = true;
  try {
    console.log('  [session] mở lại browser (duy nhất 1 cửa Chrome)');
    await session.browser?.close().catch(() => {});
    const next = await openUi(headed, account);
    Object.assign(session, next);
    session.inDataset = null;
    return session.page;
  } finally {
    session._reopening = false;
  }
}

async function uiPause(page, extra = 0) {
  await page.waitForTimeout(UI_DELAY_MS + extra);
}

async function waitUiReady(page) {
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await uiPause(page, 400);
}

async function slowClick(page, locator) {
  await locator.scrollIntoViewIfNeeded().catch(() => {});
  await uiPause(page, 300);
  await locator.click({ delay: 150, timeout: 20000 });
  await waitUiReady(page);
}

/** Cuộn danh sách tài liệu trong bộ để lazy-load đủ ~35 file trước khi tìm/click. */
async function scrollFileList(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const pickScroller = () => {
      let best = null;
      for (const el of document.querySelectorAll('main, div, section, ul, ol')) {
        const r = el.getBoundingClientRect();
        const extra = (el.scrollHeight || 0) - (el.clientHeight || 0);
        if (r.width < 200 || r.height < 120 || extra < 24) continue;
        const st = getComputedStyle(el);
        if (!/(auto|scroll|overlay)/.test(`${st.overflowY} ${st.overflow}`)) continue;
        const score = extra * r.width;
        if (!best || score > best.score) best = { el, score };
      }
      return best?.el || document.scrollingElement || document.documentElement;
    };
    const sc = pickScroller();
    if (!sc) return;
    let last = -1;
    for (let i = 0; i < 40; i++) {
      sc.scrollTop = sc.scrollHeight;
      await wait(400);
      if (sc.scrollHeight === last) break;
      last = sc.scrollHeight;
    }
    sc.scrollTop = 0;
    await wait(350);
  });
  await uiPause(page, 500);
}

async function backToFileList(page, dsName, datasetId) {
  const back = page.getByRole('button', { name: /quay lại danh sách|quay lại thư mục/i }).first();
  if ((await back.count()) > 0 && (await back.isVisible().catch(() => false))) {
    await slowClick(page, back);
    await scrollFileList(page);
    return;
  }
  if (datasetId) {
    await page.goto(`${BASE}/thu-muc/${datasetId}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await waitUiReady(page);
    if (is404(page)) throw new Error(`404 khi về danh sách bộ: ${page.url()}`);
    await scrollFileList(page);
    return;
  }
  await recoverFrom404(page);
  await openDatasetByName(page, dsName);
  await scrollFileList(page);
}

async function listDatasets(api) {
  const all = [];
  for (let p = 1; p <= 30; p++) {
    const res = await api.get(`${BASE}/api/v1/datasets?page=${p}&page_size=100`);
    const body = await res.json().catch(() => ({}));
    const chunk = Array.isArray(body?.data) ? body.data : [];
    all.push(...chunk);
    if (chunk.length < 100) break;
  }
  return all;
}

async function findOrCreateDataset(api, name) {
  const hit = (await listDatasets(api)).find((d) => d.name === name);
  if (hit) return { id: hit.id, created: false, name };
  const res = await api.post(`${BASE}/api/v1/datasets`, { data: { name, scope: 'personal' } });
  const body = await res.json().catch(() => ({}));
  const id = body?.data?.id || body?.id;
  if (!id) throw new Error('Tạo dataset fail: ' + JSON.stringify(body).slice(0, 300));
  return { id, created: true, name };
}

function sanitizeErr(err) {
  return String(err && (err.stack || err.message || err))
    .replace(/Authorization:\s*.*/gi, 'Authorization: [REDACTED]')
    .replace(/cookie:\s*.*/gi, 'cookie: [REDACTED]')
    .replace(/Bearer\s+[A-Za-z0-9._\-]+/g, 'Bearer [REDACTED]');
}

async function listDocuments(api, datasetId) {
  let lastErr;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const all = [];
      for (let p = 1; p <= 20; p++) {
        const res = await api.get(`${BASE}/api/v1/datasets/${datasetId}/documents?page=${p}&page_size=100`);
        const body = await res.json().catch(() => ({}));
        const chunk = body?.data?.docs || [];
        all.push(...chunk);
        if (chunk.length < 100) break;
      }
      if (all.length) return all;
      const res = await api.get(`${BASE}/api/v1/datasets/${datasetId}/documents`);
      const body = await res.json().catch(() => ({}));
      return body?.data?.docs || [];
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
  throw lastErr;
}

async function uploadIfMissing(api, datasetId, fileInfo) {
  const docs = await listDocuments(api, datasetId);
  const matches = docs.filter((d) => docBasename(d) === fileInfo.basename);
  if (matches.length > 1) {
    return { docId: null, uploaded: false, error: `trùng tên ${fileInfo.basename} (${matches.length} bản) — cần dọn bộ trước` };
  }
  const existing = matches[0];
  if (existing) return { docId: existing.id, uploaded: false };
  const res = await api.post(`${BASE}/api/v1/datasets/${datasetId}/documents`, {
    multipart: {
      file: { name: fileInfo.basename, mimeType: mimeFor(fileInfo.file), buffer: fs.readFileSync(fileInfo.file) },
    },
  });
  const body = await res.json().catch(() => ({}));
  const docId = Array.isArray(body?.data) ? body.data[0]?.id : body?.data?.id;
  if (!docId) return { docId: null, uploaded: false, error: JSON.stringify(body).slice(0, 300) };
  return { docId, uploaded: true };
}

async function ingest(api, docIds) {
  const res = await api.post(`${BASE}/api/v1/documents/ingest`, { data: { doc_ids: docIds, run: 1 } });
  return res.json().catch(() => ({}));
}

async function waitDocsDone(api, datasetId, docIds, timeoutMs) {
  const pending = new Set(docIds.map(String));
  const done = {};
  const t0 = Date.now();
  while (pending.size && Date.now() - t0 < timeoutMs) {
    try {
      const docs = await listDocuments(api, datasetId);
      for (const id of [...pending]) {
        const d = docs.find((x) => String(x.id) === id);
        if (!d) continue;
        const run = String(d.run || '').toUpperCase();
        if (run === 'DONE' || Number(d.progress) >= 1) {
          done[id] = { ok: true, doc: d };
          pending.delete(id);
        } else if (run === 'FAIL') {
          done[id] = { ok: false, doc: d };
          pending.delete(id);
        }
      }
    } catch (e) {
      console.log(`  poll warn: ${sanitizeErr(e).split('\n')[0]}`);
    }
    if (pending.size) await new Promise((r) => setTimeout(r, POLL_MS));
  }
  for (const id of pending) done[id] = { ok: false, timeout: true };
  return { done, waitedMs: Date.now() - t0 };
}

async function waitDocsLeaveDone(api, datasetId, docIds, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const docs = await listDocuments(api, datasetId);
    const left = docIds.filter((id) => {
      const d = docs.find((x) => String(x.id) === String(id));
      if (!d) return false;
      const run = String(d.run || '').toUpperCase();
      return run !== 'DONE' && Number(d.progress) < 1;
    });
    if (left.length) return { left: left.length, waitedMs: Date.now() - t0 };
    await new Promise((r) => setTimeout(r, 1000));
  }
  return { left: 0, waitedMs: Date.now() - t0 };
}

async function fetchChunks(api, datasetId, docId) {
  return fetchAllChunks(api, BASE, datasetId, docId);
}

function is404(page) {
  return /\/404(\?|$|\/)/i.test(page.url());
}

async function recoverFrom404(page) {
  if (!is404(page)) return;
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitUiReady(page);
}

/** Danh sách bộ: home `/` rồi click sidebar. Tenant qctech KHÔNG có path /portal. */
async function gotoDatasetList(page) {
  const createBtn = () => page.getByRole('button', { name: 'Tạo bộ dữ liệu' }).first();
  if (await createBtn().isVisible().catch(() => false)) return;

  await recoverFrom404(page);

  const clickNavToList = async () => {
    const candidates = [
      page.locator('a[href*="thu-muc"], a[href*="thu_muc"]').first(),
      page.getByRole('link', { name: /bộ dữ liệu|thư mục/i }).first(),
      page.getByRole('button', { name: /bộ dữ liệu|thư mục/i }).first(),
    ];
    for (const loc of candidates) {
      if ((await loc.count()) > 0 && (await loc.isVisible().catch(() => false))) {
        await slowClick(page, loc);
        if (await createBtn().isVisible().catch(() => false)) return true;
      }
    }
    return false;
  };

  if (await clickNavToList()) return;

  if (isLoginPage(page.url()) || is404(page) || !/thu-muc/i.test(page.url())) {
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await waitUiReady(page);
    await recoverFrom404(page);
    if (await clickNavToList()) return;
  }

  if (is404(page) || isLoginPage(page.url())) {
    throw new Error(`Không mở được danh sách bộ: ${page.url()}`);
  }
  await createBtn().waitFor({ state: 'visible', timeout: 20000 });
}

async function openDatasetList(page) {
  await gotoDatasetList(page);
}

async function filterList(page, query) {
  const search = page.getByPlaceholder(/tìm|search|lọc|tìm kiếm/i).first();
  if ((await search.count()) > 0) {
    await search.click().catch(() => {});
    await uiPause(page, 200);
    await search.fill('');
    await search.fill(query);
    await uiPause(page, 600);
  }
}

async function isDatasetDetail(page) {
  if (is404(page)) return false;
  const back = page.getByRole('button', { name: /quay lại danh sách|quay lại thư mục/i }).first();
  if (await back.isVisible().catch(() => false)) return true;
  if ((await page.locator('input[type="file"]').count()) > 0) return true;
  return /\/thu-muc\/[a-f0-9]{8,}/i.test(page.url()) && !/tai-lieu/i.test(page.url());
}

async function openDatasetByName(page, dsName) {
  await openDatasetList(page);
  await uiPause(page, 400);
  await filterList(page, dsName);
  const card = page.locator('div.cursor-pointer', { hasText: dsName }).first();
  await card.waitFor({ state: 'visible', timeout: 30000 });
  await slowClick(page, card);
  await recoverFrom404(page);
  if (is404(page)) throw new Error(`vẫn /404 sau khi mở bộ ${dsName}`);
  for (let i = 0; i < 12; i++) {
    if (await isDatasetDetail(page)) break;
    await uiPause(page, 200);
  }
  if (!(await isDatasetDetail(page))) {
    throw new Error(`Không vào chi tiết bộ ${dsName}: ${page.url()}`);
  }
  await scrollFileList(page);
}

async function openFileDetail(page, fileName) {
  await scrollFileList(page);
  const fileLink = await findFileRow(page, fileName);
  if (!fileLink) {
    throw new Error(`không thấy file ${fileName} trên UI (đã scroll danh sách)`);
  }
  await slowClick(page, fileLink);
  await recoverFrom404(page);
  if (is404(page)) throw new Error(`vẫn /404 sau khi click file ${fileName}`);
}

async function ensureChunksPanel(page) {
  for (let i = 0; i < 8; i++) {
    const heading = page.getByText(/Kết quả khối/i).first();
    if (await heading.isVisible().catch(() => false)) return true;
    await page.waitForTimeout(800);
  }
  return false;
}

/** URL thật tenant qctech: /thu-muc/{datasetId}/tai-lieu/{docId}/chunks — không /portal */
function chunksUrl(datasetId, docId) {
  return `${BASE}/thu-muc/${datasetId}/tai-lieu/${docId}/chunks`;
}

async function navigateToChunksPanel(page, dsName, fileName, datasetId, docId) {
  if (!datasetId || !docId) {
    throw new Error(`thiếu datasetId/docId để mở chunks (${fileName})`);
  }
  const url = chunksUrl(datasetId, docId);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForLoadState('networkidle').catch(() => {});
  await uiPause(page, 800);
  console.log(`  open chunks ${page.url()}`);
  if (is404(page)) {
    throw new Error(`404 khi mở chunks: ${page.url()}`);
  }
  if (!/\/tai-lieu\/.+\/chunks/i.test(page.url())) {
    throw new Error(`không vào được màn chunks: ${page.url()}`);
  }
  await ensureChunksPanel(page);
}

async function shotUiChunks(page, dsName, fileName, shotPath, datasetId, docId) {
  await navigateToChunksPanel(page, dsName, fileName, datasetId, docId);
  const cap = await captureChunksPanel(page, shotPath);
  if (is404(page)) throw new Error('đang ở /404 sau khi chụp');
  if (!(cap.uiText || '').trim()) {
    cap.uiText = await page.locator('body').innerText().catch(() => '');
  }
  return cap;
}

function scoreFile(group, fileInfo, rawText) {
  if (!group.scoreCer || !fileInfo.hasJson) {
    return { metrics: null, matchPercent: rawText.trim() ? null : 0, actual: `chunk ${rawText.length} ký tự (không CER)` };
  }
  const meta = JSON.parse(fs.readFileSync(fileInfo.jsonPath, 'utf8'));
  const gt = meta.groundTruth?.plainText
    ? { ...meta.groundTruth, keyFacts: meta.groundTruth.keyFacts || [] }
    : meta.plainText
      ? { plainText: meta.plainText, keyFacts: meta.keyFacts || [] }
      : null;
  if (!gt) {
    return { metrics: null, matchPercent: rawText.trim() ? null : 0, actual: `chunk ${rawText.length} ký tự (không CER)` };
  }
  const hyp = stripHtml(rawText);
  const metrics = scoreDoc({ ...meta, groundTruth: gt }, hyp);
  const matchPercent = Number(Math.max(0, (1 - metrics.cer) * 100).toFixed(2));
  return {
    metrics: { ...metrics, matchPercent, hypLen: hyp.length },
    matchPercent,
    actual: `Khớp ~${String(matchPercent).replace('.', ',')}%. CER ${pct(metrics.cer)}. ${metrics.verdict}.`,
  };
}

async function confirmPhanTichPopup(page) {
  const popup = page.getByText(/Bạn có chắc muốn phân tích/i);
  try {
    await popup.waitFor({ state: 'visible', timeout: 5000 });
  } catch (_) {
    return false;
  }
  const okBtn = page.getByRole('button', { name: /xác nhận|đồng ý|phân tích/i }).last();
  if ((await okBtn.count()) > 0) await okBtn.click();
  else await page.locator('button').filter({ hasText: /xác nhận|đồng ý/i }).last().click();
  return true;
}

async function findFileRow(page, fileName) {
  const stem = path.basename(fileName, path.extname(fileName));
  const needles = [...new Set([fileName, stem].filter(Boolean))];
  const search = page.getByPlaceholder(/tìm|search|lọc|tìm kiếm/i).first();
  for (const q of needles) {
    if ((await search.count()) > 0) {
      await search.click().catch(() => {});
      await search.fill('');
      await search.fill(q);
      await uiPause(page, 500);
    }
    await scrollFileList(page);
    for (let pageNo = 0; pageNo < 10; pageNo++) {
      const candidates = [
        page.locator('button.group\\/link').filter({ hasText: q }),
        page.getByRole('button', { name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }),
        page.locator('tr').filter({ hasText: q }).locator('a, button').first(),
        page.locator(`[title="${fileName}"], [title="${stem}"]`).first(),
        page.getByText(q, { exact: false }),
        page.locator(`text=${q}`),
      ];
      for (const loc of candidates) {
        const hit = loc.first();
        if ((await hit.count()) > 0 && (await hit.isVisible().catch(() => false))) return hit;
      }
      const next = page.getByRole('button', { name: /sau|next|›|»/i }).last();
      if ((await next.count()) === 0 || (await next.isDisabled().catch(() => true))) break;
      await next.click();
      await uiPause(page, 500);
    }
  }
  return null;
}

async function fileRowLocator(page, fileName) {
  const link = await findFileRow(page, fileName);
  if (!link) return null;
  const row = link.locator('xpath=ancestor::div[.//button[@title="Xử lý lại tài liệu"]][1]');
  if ((await row.count()) > 0) return row.first();
  return link;
}

function parseDocStatus(text) {
  const t = String(text || '').replace(/\s+/g, ' ');
  if (/lỗi/i.test(t) && !/sẵn sàng/i.test(t)) return 'Lỗi';
  if (/đang xử lý|đang phân tích|processing/i.test(t)) return 'Đang xử lý';
  if (/chờ xử lý|pending/i.test(t)) return 'Chờ xử lý';
  if (/sẵn sàng/i.test(t)) return 'Sẵn sàng';
  return 'unknown';
}

/** Ở danh sách bộ: chờ đúng file này hiện «Sẵn sàng» trên UI (không tin API DONE sớm).
 * Reload quá nhanh có thể không kịp thấy badge rời «Sẵn sàng» — không ngồi hết READY_MS.
 * Vẫn quan sát UI ≥ LEFT_READY_GRACE_MS sau click reload. */
const LEFT_READY_GRACE_MS = Number(process.env.OCR_LEFT_READY_GRACE_MS || 25000);
/** Badge «Lỗi» phải giữ ổn định từng này mới FAIL — tránh dừng khi UI chỉ nháy Lỗi rồi về Sẵn sàng. */
const LOI_HOLD_MS = Number(process.env.OCR_LOI_HOLD_MS || 45000);

async function waitFileUiSanSang(page, fileName, timeoutMs, evidenceDir) {
  const t0 = Date.now();
  let leftReady = false;
  let last = '';
  let loiSince = null;
  let loiShot = false;
  while (Date.now() - t0 < timeoutMs) {
    const row = await fileRowLocator(page, fileName);
    const text = row ? await row.innerText().catch(() => '') : '';
    const st = parseDocStatus(text);
    const elapsed = Date.now() - t0;
    if (st !== last) {
      console.log(`  ui-status ${fileName}: ${st} (${elapsed}ms) row="${String(text).replace(/\s+/g, ' ').slice(0, 180)}"`);
      last = st;
    }
    if (st !== 'Sẵn sàng') leftReady = true;
    if (st === 'Lỗi') {
      if (!loiSince) loiSince = Date.now();
      if (!loiShot && evidenceDir) {
        fs.mkdirSync(evidenceDir, { recursive: true });
        fs.writeFileSync(path.join(evidenceDir, 'r2-ui-row-loi.txt'), text || '(empty row)', 'utf8');
        await page.screenshot({ path: path.join(evidenceDir, 'r2-ui-list-loi.png'), fullPage: false }).catch(() => {});
        loiShot = true;
      }
      if (Date.now() - loiSince >= LOI_HOLD_MS) {
        return { ok: false, status: st, waitedMs: elapsed, stableLoi: true, rowText: text };
      }
    } else {
      loiSince = null;
    }
    if (st === 'Sẵn sàng' && leftReady) return { ok: true, status: st, waitedMs: elapsed };
    if (st === 'Sẵn sàng' && !leftReady && elapsed >= LEFT_READY_GRACE_MS) {
      console.log(`  ui-status ${fileName}: Sẵn sàng suốt ${elapsed}ms (reload xong nhanh, không thấy rời badge)`);
      return { ok: true, status: st, waitedMs: elapsed, fastReload: true };
    }
    await page.waitForTimeout(1500);
  }
  const row = await fileRowLocator(page, fileName);
  const text = row ? await row.innerText().catch(() => '') : '';
  const st = parseDocStatus(text);
  return { ok: st === 'Sẵn sàng', status: st, waitedMs: Date.now() - t0, timeout: true, rowText: text };
}

async function reparseViaUi(page, dsName, fileName, opts = {}) {
  if (!opts.skipOpenDataset) {
    await openDatasetByName(page, dsName);
  } else {
    await scrollFileList(page);
  }

  page.once('dialog', async (d) => {
    await d.accept().catch(() => {});
  });

  const fileLink = await findFileRow(page, fileName);
  if (!fileLink) {
    return { ok: false, error: 'không thấy tên file trên UI' };
  }

  const reloadBtn = fileLink.locator(
    'xpath=ancestor::div[.//button[@title="Xử lý lại tài liệu"]][1]//button[@title="Xử lý lại tài liệu"]'
  );
  const reloadAlt = page.locator('button[title="Xử lý lại tài liệu"]').first();

  let btn = null;
  if ((await reloadBtn.count()) > 0 && (await reloadBtn.first().isVisible().catch(() => false))) {
    btn = reloadBtn.first();
  } else if ((await reloadAlt.count()) > 0 && (await reloadAlt.isVisible().catch(() => false))) {
    btn = reloadAlt;
  }
  if (!btn) return { ok: false, error: 'không thấy nút Xử lý lại tài liệu' };
  await btn.click();

  const modal = await confirmPhanTichPopup(page);
  return { ok: true, via: modal ? 'xu-ly-lai+modal' : 'xu-ly-lai+dialog-or-direct' };
}

async function captureOneRound(session, headed, account, g, dsName, ds, f, info, round, fileDir) {
  const rec = {
    id: f.id,
    file: f.basename,
    round,
    status: 'BLOCKED',
    matchPercent: null,
    cer: null,
    verdict: null,
    evidence: null,
  };
  if (!info?.docId) {
    rec.actual = info?.error || 'không có docId';
    return rec;
  }
  let cap = { shots: [], uiText: '', scrollHeight: 0 };
  let pageUrl = '';
  let page = await ensureUi(session, headed, account);
  try {
    const shotPath = path.join(fileDir, `r${round}-ui-chunks.png`);
    cap = await shotUiChunks(page, dsName, f.basename, shotPath, ds.id, info.docId);
    pageUrl = page.url();
    rec.evidence = cap.shots;
    await backToFileList(page, dsName, ds.id);
    session.inDataset = dsName;
  } catch (e) {
    rec.shotError = sanitizeErr(e).split('\n')[0];
    rec.status = 'FAIL';
    rec.actual = `Không chụp được UI Kết quả khối: ${rec.shotError}`;
    rec.pageUrl = page?.url?.() || '';
    session.inDataset = null;
    return rec;
  }

  const uiText = stripHtml(cap.uiText || '');
  rec.uiChars = uiText.length;
  rec.scrollHeight = cap.scrollHeight;
  rec.pageUrl = pageUrl;
  if (!uiText.trim()) {
    rec.status = 'FAIL';
    rec.actual = `Panel «Kết quả khối» rỗng (url=${pageUrl})`;
    return rec;
  }
  fs.mkdirSync(fileDir, { recursive: true });
  fs.writeFileSync(path.join(fileDir, `r${round}-chunks.txt`), uiText, 'utf8');
  const sc = scoreFile(g, f, uiText);
  rec.status = 'PASS';
  rec.actual = sc.actual + ` [ui ${uiText.length}c, cuộn ${cap.scrollHeight}px]`;
  rec.matchPercent = sc.matchPercent;
  rec.cer = sc.metrics ? sc.metrics.cer : null;
  rec.verdict = sc.metrics ? sc.metrics.verdict : null;
  return rec;
}

async function main() {
  const { headed, perGroup, onlySlugs, fromGroup, continueDir, onlyIds } = parseArgs();
  fs.mkdirSync(RUN_ROOT, { recursive: true });
  let groups = GROUPS.filter((g) => !onlySlugs || onlySlugs.includes(g.slug));
  if (fromGroup) {
    const idx = groups.findIndex((g) => g.slug === fromGroup);
    if (idx < 0) throw new Error(`--from-group=${fromGroup} không có trong danh sách`);
    groups = groups.slice(idx);
  }
  const parentDir = continueDir
    ? (path.isAbsolute(continueDir) ? continueDir : path.join(RUN_ROOT, continueDir))
    : path.join(RUN_ROOT, stamp());
  const runDir = onlyIds ? path.join(parentDir, 'retry-l2-fail') : parentDir;
  const runId = path.basename(parentDir);
  fs.mkdirSync(runDir, { recursive: true });
  const account = parseAccount(ACCOUNT_MD);
  console.log(`[Casey] OCR từng file 2 vòng ${runId} · ${perGroup} file/nhóm · ${BASE}`);
  if (onlyIds) console.log(`[Casey] Chỉ file: ${onlyIds.join(', ')} → ${runDir}`);
  else console.log(`[Casey] Folder: ${runDir}`);

  const report = {
    runId,
    base: BASE,
    startedAt: new Date().toISOString(),
    groups: [],
    runDir,
    onlyIds: onlyIds || undefined,
  };
  const prevReport = path.join(runDir, 'run.json');
  if (continueDir && !onlyIds && fs.existsSync(prevReport)) {
    try {
      const old = JSON.parse(fs.readFileSync(prevReport, 'utf8'));
      report.groups = Array.isArray(old.groups) ? old.groups : [];
      if (old.startedAt) report.startedAt = old.startedAt;
      report.continuedAt = new Date().toISOString();
    } catch (_) {}
  }
  const session = { browser: null, context: null, page: null, token: null, inDataset: null };
  let api = null;

  try {
    Object.assign(session, await openUi(headed, account));
    session.token =
      session.token ||
      (await session.page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token')));
    api = await createApi(session.token);

    for (let gi = 0; gi < groups.length; gi++) {
      const g = groups[gi];
      const dsName = `QA-AUTOTEST-OCR-KEEP-${g.slug}`;
      let files = pickFiles(g, perGroup);
      if (onlyIds) files = files.filter((f) => onlyIds.includes(String(f.id).toUpperCase()));
      if (!files.length) continue;
      const groupDir = path.join(runDir, g.dir);
      fs.mkdirSync(groupDir, { recursive: true });
      console.log(`\n=== ${g.label} (${g.slug}) ${files.length} file → ${groupDir} ===`);

      const ds = await findOrCreateDataset(api, dsName);
      const docMap = {};
      for (const f of files) {
        const up = await uploadIfMissing(api, ds.id, f);
        docMap[f.id] = { ...f, docId: up.docId, uploaded: up.uploaded, error: up.error };
        console.log(`  map ${f.id}: ${up.docId ? (up.uploaded ? 'NEW' : 'EXISTS') : 'FAIL'} ${up.error || ''}`);
        if (up.uploaded && up.docId) {
          await ingest(api, [up.docId]);
          await waitDocsDone(api, ds.id, [up.docId], READY_MS);
        }
      }

      const round1 = [];
      const round2 = [];
      const reloadLog = [];
      let page = await ensureUi(session, headed, account);

      for (let fi = 0; fi < files.length; fi++) {
        const f = files[fi];
        const info = docMap[f.id];
        const seq = String(f.id).match(/(\d+)$/);
        const fileDir = path.join(groupDir, `${String(seq ? Number(seq[1]) : fi + 1).padStart(2, '0')}-${f.id}`);
        fs.mkdirSync(fileDir, { recursive: true });
        console.log(`\n  -- ${f.id} file ${fi + 1}/${files.length} --`);

        const r1 = await captureOneRound(session, headed, account, g, dsName, ds, f, info, 1, fileDir);
        round1.push(r1);
        console.log(`  L1 ${f.id} ${r1.status}` + (r1.cer != null ? ` CER=${pct(r1.cer)} khớp=${r1.matchPercent}` : '') + ` ${r1.actual || ''}`);

        if (!onlyIds && fi === 0 && r1.status !== 'PASS') {
          console.log(`  STOP nhóm ${g.slug}: file đầu L1 ${r1.status} — không chạy nốt 19 file. Sang nhóm kế.`);
          writeGroupReport(g, groupDir, round1, round2, reloadLog);
          report.groups.push({ slug: g.slug, label: g.label, datasetId: ds.id, datasetName: dsName, groupDir, round1, round2, reloadLog, stopped: `${f.id} L1 ${r1.status}` });
          writeIndex(runDir, report);
          break;
        }

        page = await ensureUi(session, headed, account);
        await page.goto(`${BASE}/thu-muc/${ds.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await waitUiReady(page);
        let reload = { ok: false, error: 'chưa thử' };
        try {
          reload = await reparseViaUi(page, dsName, f.basename, { skipOpenDataset: true });
        } catch (e) {
          reload = { ok: false, error: sanitizeErr(e) };
        }
        reloadLog.push({ id: f.id, ...reload });
        console.log(`  reload ${f.id}: ${reload.ok ? reload.via : reload.error}`);
        if (reload.ok) {
          await page.goto(`${BASE}/thu-muc/${ds.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
          await waitUiReady(page);
          const uiReady = await waitFileUiSanSang(page, f.basename, READY_MS, fileDir);
          console.log(`  ui-Sẵn sàng ${f.id}: ${uiReady.ok ? 'OK' : 'FAIL'} ${uiReady.status} ${uiReady.waitedMs}ms`);
          if (!uiReady.ok) {
            const r2fail = {
              id: f.id,
              file: f.basename,
              round: 2,
              status: 'FAIL',
              actual: `Sau reload UI chưa «Sẵn sàng» (thấy: ${uiReady.status}${uiReady.stableLoi ? ', giữ Lỗi ≥45s' : ''}) — chưa mở chunks`,
              matchPercent: null,
              cer: null,
              evidence: fs.existsSync(path.join(fileDir, 'r2-ui-list-loi.png'))
                ? [path.join(fileDir, 'r2-ui-list-loi.png')]
                : null,
              rowText: uiReady.rowText || undefined,
            };
            round2.push(r2fail);
            writeFileNote(fileDir, f, r1, r2fail, '—');
            writeGroupReport(g, groupDir, round1, round2, reloadLog);
            continue;
          }
        }

        const r2 = await captureOneRound(session, headed, account, g, dsName, ds, f, info, 2, fileDir);
        round2.push(r2);
        const d =
          r1.matchPercent != null && r2.matchPercent != null
            ? (r2.matchPercent - r1.matchPercent).toFixed(2)
            : '—';
        console.log(
          `  L2 ${f.id} ${r2.status}` +
            (r2.cer != null ? ` CER=${pct(r2.cer)} khớp=${r2.matchPercent}` : '') +
            ` Δ khớp=${d}`
        );
        writeFileNote(fileDir, f, r1, r2, d);
        writeGroupReport(g, groupDir, round1, round2, reloadLog);
      }

      report.groups.push({ slug: g.slug, label: g.label, datasetId: ds.id, datasetName: dsName, groupDir, round1, round2, reloadLog });
      writeIndex(runDir, report);
      console.log(`  [xong nhóm] ${g.slug} → ${groupDir}`);
    }
  } catch (e) {
    report.fatal = sanitizeErr(e);
    console.error(sanitizeErr(e));
  } finally {
    await session.browser?.close().catch(() => {});
    await api?.dispose?.();
    report.finishedAt = new Date().toISOString();
    writeIndex(runDir, report);
  }
}

function avg(arr) {
  const n = arr.filter((x) => x != null && Number.isFinite(x));
  if (!n.length) return null;
  return n.reduce((a, b) => a + b, 0) / n.length;
}

function writeFileNote(fileDir, f, r1, r2, delta) {
  const md = [
    `# ${f.id} — ${f.basename}`,
    '',
    '| Vòng | Kết quả | Khớp | CER | Evidence |',
    '|---|---|---:|---:|---|',
    `| L1 | ${r1.status} | ${r1.matchPercent == null ? '—' : r1.matchPercent + '%'} | ${r1.cer == null ? '—' : pct(r1.cer)} | r1-ui-chunks.png |`,
    `| L2 (reload) | ${r2.status} | ${r2.matchPercent == null ? '—' : r2.matchPercent + '%'} | ${r2.cer == null ? '—' : pct(r2.cer)} | r2-ui-chunks.png |`,
    '',
    `- Δ khớp L2−L1: ${delta}`,
    `- L1: ${r1.actual || ''}`,
    `- L2: ${r2.actual || ''}`,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(fileDir, 'SO-SANH.md'), md, 'utf8');
}

function writeGroupReport(g, groupDir, round1, round2, reloadLog) {
  const map2 = Object.fromEntries((round2 || []).map((x) => [x.id, x]));
  const lines = [
    `# Nhóm ${g.label} (\`${g.slug}\`)`,
    '',
    '| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |',
    '|---|---|---:|---:|---|---:|---:|---:|---|',
  ];
  for (const a of round1 || []) {
    const b = map2[a.id] || {};
    const rel = (reloadLog || []).find((x) => x.id === a.id);
    const d =
      a.matchPercent != null && b.matchPercent != null ? (b.matchPercent - a.matchPercent).toFixed(2) : '—';
    lines.push(
      `| [${a.id}](${String(round1.indexOf(a) + 1).padStart(2, '0')}-${a.id}/SO-SANH.md) | ${a.status} | ${a.matchPercent == null ? '—' : a.matchPercent + '%'} | ${a.cer == null ? '—' : pct(a.cer)} | ${b.status || '—'} | ${b.matchPercent == null ? '—' : b.matchPercent + '%'} | ${b.cer == null ? '—' : pct(b.cer)} | ${d} | ${rel?.ok ? rel.via : rel?.error || '—'} |`
    );
  }
  fs.writeFileSync(path.join(groupDir, 'BAO-CAO.md'), lines.join('\n') + '\n', 'utf8');
  fs.writeFileSync(path.join(groupDir, 'ket-qua.json'), JSON.stringify({ slug: g.slug, round1, round2, reloadLog }, null, 2), 'utf8');
}

function writeIndex(runDir, report) {
  const lines = [
    `# OCR reload ${report.runId}`,
    `- Môi trường: ${report.base || BASE}`,
    `- Folder: \`${runDir}\``,
    '',
    '| Nhóm | Folder |',
    '|---|---|',
  ];
  for (const g of report.groups || []) {
    const rel = path.relative(runDir, g.groupDir || '').replace(/\\/g, '/');
    lines.push(`| ${g.label} | [${rel}](${rel}/BAO-CAO.md) |`);
  }
  if (report.fatal) lines.push('', '## Dừng', '```', report.fatal, '```');
  fs.writeFileSync(path.join(runDir, 'README.md'), lines.join('\n') + '\n', 'utf8');
  fs.writeFileSync(path.join(runDir, 'run.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log('[Casey] Index', path.join(runDir, 'README.md'));
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(2);
  });
}
