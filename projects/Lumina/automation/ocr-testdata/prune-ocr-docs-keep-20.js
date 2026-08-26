'use strict';
/**
 * Xóa tài liệu thừa trên bộ QA-AUTOTEST-OCR-* — giữ đúng 20 file/nhóm (01…20).
 *   node prune-ocr-docs-keep-20.js
 */
const fs = require('fs');
const path = require('path');
const { chromium, request } = require('playwright-core');

const ROOT = __dirname;
const ACCOUNT_MD = path.join(ROOT, '..', '..', 'account.md');
const KEEP_N = 20;

function originFromAccountFile() {
  const text = fs.readFileSync(ACCOUNT_MD, 'utf8');
  const m = text.match(/^BASE_URL\s*[:=]\s*(.+)$/im);
  if (!m) return null;
  return new URL(m[1].trim().replace(/^<|>$/g, '')).origin;
}

const BASE = process.env.LUMINA_BASE_URL || originFromAccountFile() || 'https://lumina.qctechnology.vn';

function parseAccount() {
  const text = fs.readFileSync(ACCOUNT_MD, 'utf8');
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

function authHeaders(token) {
  if (!token) return {};
  if (token.length > 40) return { Authorization: token };
  return { Authorization: `Bearer ${token}` };
}

function docBasename(d) {
  return String(d?.name || d?.location || '').trim();
}

function seqFromName(name) {
  const m = String(name).match(/(\d+)(?=\.[^.]+$)|-(\d+)$/);
  if (!m) return 999;
  return Number(m[1] || m[2]);
}

async function loginUi(account) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  const passBox = page.getByTestId('auth-password').or(page.locator('input[type="password"]')).first();
  await passBox.waitFor({ state: 'visible', timeout: 20000 });
  const emailBox = page
    .getByTestId('auth-email')
    .or(page.getByPlaceholder(/email|điện thoại|phone/i))
    .or(page.locator('input[type="email"]'))
    .first();
  await emailBox.waitFor({ state: 'visible', timeout: 15000 });
  await emailBox.fill(account.user.email);
  await passBox.fill(account.user.password);
  const submit = page.getByTestId('auth-submit').or(page.getByRole('button', { name: /đăng nhập|login/i })).first();
  if (await submit.isEnabled().catch(() => false)) await submit.click({ timeout: 10000 });
  else await passBox.press('Enter');
  await page.waitForTimeout(3000);
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(1500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  await browser.close();
  if (!token) throw new Error(`Login fail url=${page.url()}`);
  return token;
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

async function listDocuments(api, datasetId) {
  const all = [];
  for (let p = 1; p <= 20; p++) {
    const res = await api.get(`${BASE}/api/v1/datasets/${datasetId}/documents?page=${p}&page_size=100`);
    const body = await res.json().catch(() => ({}));
    const chunk = body?.data?.docs || [];
    all.push(...chunk);
    if (chunk.length < 100) break;
  }
  return all;
}

async function deleteDocuments(api, datasetId, ids) {
  if (!ids.length) return { tried: [], ok: true };
  const results = [];
  for (let i = 0; i < ids.length; i += 20) {
    const batch = ids.slice(i, i + 20);
    const attempts = [
      { url: `${BASE}/api/v1/datasets/${datasetId}/documents`, data: { ids: batch } },
      { url: `${BASE}/api/v1/document/rm`, data: { doc_id: batch } },
      { url: `${BASE}/api/v1/documents`, data: { ids: batch } },
    ];
    let done = false;
    for (const a of attempts) {
      const res = await api.delete(a.url, {
        headers: { 'Content-Type': 'application/json', ...api.headers },
        data: a.data,
      });
      const body = await res.json().catch(() => ({}));
      const ok = res.status() < 400 && (body?.code === 0 || body?.code === undefined);
      results.push({ url: a.url, http: res.status(), code: body?.code, msg: String(body?.message || body?.msg || '').slice(0, 120) });
      if (ok) {
        done = true;
        break;
      }
    }
    if (!done) return { tried: results, ok: false };
  }
  return { tried: results, ok: true };
}

(async () => {
  console.log(`[prune] BASE=${BASE} · giữ ${KEEP_N} file/nhóm QA-AUTOTEST-OCR-*`);
  const token = await loginUi(parseAccount());
  const headers = authHeaders(token);
  const ctx = await request.newContext({ ignoreHTTPSErrors: true, extraHTTPHeaders: headers, timeout: 60000 });
  const api = {
    headers,
    get: (url) => ctx.get(url),
    delete: (url, options) => ctx.delete(url, options),
  };

  const datasets = (await listDatasets(api)).filter((d) => /QA-AUTOTEST-OCR/i.test(d.name || ''));
  console.log(`  tìm thấy ${datasets.length} bộ OCR`);
  const report = [];

  for (const ds of datasets) {
    const docs = await listDocuments(api, ds.id);
    const sorted = [...docs].sort((a, b) => {
      const na = seqFromName(docBasename(a));
      const nb = seqFromName(docBasename(b));
      if (na !== nb) return na - nb;
      return docBasename(a).localeCompare(docBasename(b), undefined, { numeric: true });
    });

    const keep = [];
    const drop = [];
    const seenKeep = new Set();
    for (const d of sorted) {
      const name = docBasename(d);
      const n = seqFromName(name);
      const key = name.replace(/\.[^.]+$/, '').toLowerCase();
      if (n >= 1 && n <= KEEP_N && !seenKeep.has(key)) {
        keep.push(d);
        seenKeep.add(key);
      } else {
        drop.push(d);
      }
    }

    console.log(`\n=== ${ds.name} (${docs.length} file) giữ ${keep.length} xóa ${drop.length} ===`);
    keep.forEach((d) => console.log(`  KEEP ${docBasename(d)}`));
    drop.forEach((d) => console.log(`  DEL  ${docBasename(d)} ${d.id}`));

    let del = { ok: true, tried: [] };
    if (drop.length) {
      del = await deleteDocuments(api, ds.id, drop.map((d) => d.id));
      console.log(`  delete ok=${del.ok} ${JSON.stringify(del.tried.slice(-1))}`);
    }
    const after = await listDocuments(api, ds.id);
    console.log(`  sau: ${after.length} file`);
    report.push({
      name: ds.name,
      id: ds.id,
      before: docs.length,
      keep: keep.map(docBasename),
      deleted: drop.map((d) => ({ name: docBasename(d), id: d.id })),
      deleteOk: del.ok,
      after: after.length,
    });
  }

  const outPath = path.resolve(ROOT, '..', '..', 'reports', 'full-suite', '_adhoc-fixtures', `prune-ocr-20-${Date.now()}.json`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify({ at: new Date().toISOString(), base: BASE, keep: KEEP_N, report }, null, 2));
  console.log('\nwrote', outPath);
  await ctx.dispose();
  const bad = report.filter((r) => r.after > KEEP_N || r.deleteOk === false);
  process.exit(bad.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
