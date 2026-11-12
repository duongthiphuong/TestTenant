'use strict';
/**
 * Seed Video 3 — đảm bảo có bộ «Tài liệu hướng dẫn nội bộ» + file demo đã Sẵn sàng.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_VIDEO_EMAIL || 'admin.video.hd@lumina.local';
const PASSWORD = process.env.LUMINA_VIDEO_PASSWORD || 'VideoHd@2026';
const DS_NAME = 'Tài liệu hướng dẫn nội bộ';
const DEMO = path.join(__dirname, 'fixtures', 'video2-demo-tai-lieu.txt');
const OUT = path.join(__dirname, '..', 'results', `video3-seed-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
const CLEANUP = process.argv.includes('--cleanup');

fs.mkdirSync(OUT, { recursive: true });

async function api(page, method, urlPath, data) {
  const opts = { headers: { 'Content-Type': 'application/json' } };
  if (data !== undefined) opts.data = data;
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), json, ok: res.ok() };
}

async function login(page) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByTestId('auth-email').fill(EMAIL);
  await page.getByTestId('auth-password').fill(PASSWORD);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 30000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(1200);
}

async function listDatasets(page) {
  const r = await api(page, 'GET', '/api/v1/datasets?page=1&page_size=100');
  return Array.isArray(r.json?.data) ? r.json.data : r.json?.data?.datasets || [];
}

async function ensureDataset(page) {
  const arr = await listDatasets(page);
  let ds = arr.find((d) => String(d.name || '').includes(DS_NAME));
  if (ds) return ds;

  await page.goto(`${BASE}/thu-muc`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Tạo bộ dữ liệu/i }).first().click();
  const dlg = page.getByRole('dialog');
  await dlg.waitFor({ state: 'visible', timeout: 10000 });
  await page.locator('#ds-name').fill(DS_NAME);
  await page.locator('#ds-desc').fill('Bộ tài liệu dùng cho hướng dẫn hỏi đáp').catch(() => null);
  const box = dlg.locator('input[type=checkbox]').last();
  if (await box.isChecked().catch(() => false)) await box.uncheck({ force: true }).catch(() => null);
  await dlg.getByRole('button', { name: /^Tạo$/ }).click();
  await page.waitForURL(/\/thu-muc\/[a-f0-9-]+/i, { timeout: 25000 });
  return { id: page.url().split('/').pop(), name: DS_NAME };
}

async function ensureReadyDoc(page, dsId) {
  const list = await api(page, 'GET', `/api/v1/datasets/${dsId}/documents?page=1&page_size=50`);
  const docs = list.json?.data?.docs || [];
  const ready = docs.find((d) => d.run === 'DONE' || d.progress >= 1 || String(d.status) === '1');
  if (ready) return { existed: true, doc: ready };

  if (!fs.existsSync(DEMO)) throw new Error('Thiếu file demo: ' + DEMO);
  await page.goto(`${BASE}/thu-muc/${dsId}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const input = page.locator('input[type="file"]').first();
  if (!(await input.count())) throw new Error('Không thấy input file');
  const [resp] = await Promise.all([
    page.waitForResponse(
      (r) => r.url().includes(`/api/v1/datasets/${dsId}/documents`) && r.request().method() === 'POST',
      { timeout: 30000 },
    ),
    input.setInputFiles(DEMO),
  ]);
  console.log('UPLOAD', resp.status());

  let doc = null;
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(2000);
    const cur = await api(page, 'GET', `/api/v1/datasets/${dsId}/documents?page=1&page_size=50`);
    const arr = cur.json?.data?.docs || [];
    doc = arr.find((d) => d.name === path.basename(DEMO)) || arr[0];
    if (doc && (doc.run === 'DONE' || doc.progress >= 1)) break;
    console.log('WAIT_DOC', i, doc?.run, doc?.progress);
  }
  return { existed: false, doc };
}

async function cleanupAssistants(page) {
  const r = await api(page, 'GET', '/api/v1/chats?page=1&page_size=100');
  const chats = r.json?.data?.chats || r.json?.data || [];
  let n = 0;
  for (const c of Array.isArray(chats) ? chats : []) {
    const name = String(c.name || '');
    if (/Hỏi đáp tài liệu hướng dẫn|Video 3|QA-HD/i.test(name)) {
      await api(page, 'DELETE', `/api/v1/chats/${c.id}`);
      n++;
    }
  }
  return n;
}

(async () => {
  console.log(`[E-02] Seed Video3 · ${BASE} · ${EMAIL}`);
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  await login(page);

  if (CLEANUP) {
    const n = await cleanupAssistants(page);
    console.log('CLEANUP_ASSISTANTS', n);
    await browser.close();
    return;
  }

  const ds = await ensureDataset(page);
  const up = await ensureReadyDoc(page, ds.id);
  await page.goto(`${BASE}/thu-muc/${ds.id}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, 'dataset-ready.png'), fullPage: true });

  const report = {
    base: BASE,
    email: EMAIL,
    at: new Date().toISOString(),
    dataset: { id: ds.id, name: ds.name },
    document: up.doc
      ? { id: up.doc.id, name: up.doc.name, run: up.doc.run, progress: up.doc.progress }
      : null,
    ready: !!(up.doc && (up.doc.run === 'DONE' || up.doc.progress >= 1)),
    question: 'Mã tài liệu HD-LUMINA-2026 thuộc đơn vị nào?',
    expectedHint: 'Phòng Hành chính',
  };
  fs.writeFileSync(path.join(OUT, 'seed.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'SEED.md'),
    [
      `# Seed Video 3`,
      `- TK: \`${EMAIL}\``,
      `- Bộ: \`${DS_NAME}\` (\`${ds.id}\`)`,
      `- File: \`${up.doc?.name || ''}\` · run=${up.doc?.run} · ready=${report.ready}`,
      `- Câu hỏi demo: ${report.question}`,
    ].join('\n'),
  );
  console.log('SEEDED', report);
  await browser.close();
  if (!report.ready) process.exit(2);
})().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
