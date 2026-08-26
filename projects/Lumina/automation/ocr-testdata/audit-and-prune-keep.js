'use strict';
/** Kiểm tra out/ đủ 35 file/nhóm + dọn bộ KEEP trên server nếu >35 hoặc thừa/trùng/thiếu. */
const fs = require('fs');
const path = require('path');
const { chromium, request } = require('playwright-core');

const ROOT = __dirname;
const ACCOUNT_MD = path.join(ROOT, '..', '..', 'account.md');
const OUT = path.join(ROOT, 'out');
const PER = Number(process.env.OCR_PER_GROUP || 35);

const GROUPS = [
  { dir: '01-anh', slug: 'anh', media: /\.(jpg|jpeg|png)$/i },
  { dir: '02-bang', slug: 'bang', media: /\.(pdf|png)$/i },
  { dir: '03-in', slug: 'in', media: /\.pdf$/i },
  { dir: '04-mo', slug: 'mo', media: /\.(jpg|jpeg|png)$/i },
  { dir: '05-viettay', slug: 'viettay', media: /\.(jpg|jpeg|png)$/i },
  { dir: '06-docx-heading', slug: 'docx', media: /\.docx$/i },
  { dir: '07-excel-sheet', slug: 'excel', media: /\.xlsx$/i },
  { dir: '09-acroform', slug: 'acroform', media: /\.pdf$/i },
  { dir: '11-dangongu', slug: 'dangongu', media: /\.pdf$/i },
];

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

function pickFiles(group) {
  const dir = path.join(OUT, group.dir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => group.media.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .slice(0, PER);
}

function docBasename(d) {
  return String(d?.name || d?.location || '').trim();
}

function authHeaders(token) {
  if (!token) return {};
  if (token.length > 40) return { Authorization: token };
  return { Authorization: `Bearer ${token}` };
}

async function loginUi(account) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  const pass = page.locator('input[type="password"]').first();
  await pass.waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('input[type="email"], input[type="text"]').first().fill(account.user.email);
  await pass.fill(account.user.password);
  const submit = page.getByRole('button', { name: /đăng nhập|login/i });
  if ((await submit.count()) > 0) await submit.first().click();
  else await page.locator('button[type="submit"]').first().click();
  await page.waitForTimeout(3000);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  await browser.close();
  if (!token) throw new Error('Login fail');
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

async function hardDelete(api, id) {
  const res = await api.delete(`${BASE}/api/v1/datasets`, {
    headers: { 'Content-Type': 'application/json', ...authHeaders(api.token) },
    data: { ids: [id] },
  });
  return res.json().catch(() => ({}));
}

(async () => {
  const only = process.argv.find((a) => a.startsWith('--only='))?.split('=')[1]?.split(',') || null;
  const groups = GROUPS.filter((g) => !only || only.includes(g.slug));
  console.log(`[audit] BASE=${BASE} · ${PER} file/nhóm\n`);

  const local = [];
  for (const g of groups) {
    const files = pickFiles(g);
    const ok = files.length === PER;
    local.push({ slug: g.slug, count: files.length, ok, first: files[0], last: files[files.length - 1] });
    console.log(`${ok ? 'OK' : 'WARN'} local ${g.slug}: ${files.length}/${PER} ${files[0] || '-'} … ${files[files.length - 1] || '-'}`);
  }

  const account = parseAccount();
  const token = await loginUi(account);
  const api = await request.newContext({ ignoreHTTPSErrors: true, extraHTTPHeaders: authHeaders(token) });
  api.token = token;

  const pruned = [];
  for (const g of groups) {
    const dsName = `QA-AUTOTEST-OCR-KEEP-${g.slug}`;
    const allowed = new Set(pickFiles(g));
    const hit = (await listDatasets(api)).find((d) => d.name === dsName);
    if (!hit) {
      console.log(`  server ${g.slug}: chưa có bộ`);
      continue;
    }
    const docs = await listDocuments(api, hit.id);
    const names = docs.map(docBasename);
    const extras = names.filter((n) => !allowed.has(n));
    const dupes = names.filter((n, i) => names.indexOf(n) !== i);
    const missing = [...allowed].filter((n) => !names.includes(n));
    const needPrune = docs.length > PER || extras.length || dupes.length || missing.length;
    console.log(
      `  server ${g.slug}: ${docs.length} file` +
        (extras.length ? ` · thừa ${extras.length}` : '') +
        (dupes.length ? ` · trùng ${dupes.length}` : '') +
        (missing.length ? ` · thiếu ${missing.length}` : '')
    );
    if (needPrune) {
      const body = await hardDelete(api, hit.id);
      pruned.push({ slug: g.slug, id: hit.id, was: docs.length, delete: body });
      console.log(`  → XÓA bộ ${dsName} (${docs.length} file) code=${body?.code}`);
    }
  }

  const report = { at: new Date().toISOString(), base: BASE, per: PER, local, pruned };
  const outPath = path.resolve(ROOT, '..', '..', 'reports', 'full-suite', `_adhoc-fixtures/audit-prune-${Date.now()}.json`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log('\nwrote', outPath);
  await api.dispose();
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
