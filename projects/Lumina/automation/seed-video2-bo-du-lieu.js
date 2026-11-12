'use strict';
/**
 * Seed Video 2 — bộ dữ liệu tên tự nhiên để demo tìm kiếm / lọc:
 * - 4 bộ Cá nhân + 1 bộ Nhóm
 * - Dọn prefix QA-HD-VIDEO và tên seed cũ khi --cleanup / trước khi seed lại
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_VIDEO_EMAIL || 'admin.video.hd@lumina.local';
const PASSWORD = process.env.LUMINA_VIDEO_PASSWORD || 'VideoHd@2026';
const OUT = path.join(__dirname, '..', 'results', `video2-seed-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
const DEMO_FILE = path.join(OUT, 'tai-lieu-huong-dan-lumina.txt');
const DEMO_FILE_2 = path.join(OUT, 'phu-luc-quy-trinh.txt');
const CLEANUP = process.argv.includes('--cleanup');

/** Tên hiển thị tự nhiên — dùng khi quay tìm kiếm / lọc */
const SEED_SETS = [
  { name: 'Quy chế nội bộ công ty', desc: 'Quy định nội bộ và nội quy làm việc', scope: 'personal' },
  { name: 'Hồ sơ nhân sự năm 2026', desc: 'Hồ sơ nhân sự và bảng công', scope: 'personal' },
  { name: 'Tài liệu đào tạo nhân viên', desc: 'Tài liệu onboarding và đào tạo', scope: 'personal' },
  { name: 'Biên bản họp tháng mười', desc: 'Biên bản họp định kỳ tháng 10', scope: 'personal' },
  { name: 'Kho tài liệu pháp chế chung', desc: 'Tài liệu pháp chế dùng chung nhóm', scope: 'group' },
];

const LEGACY_PREFIXES = ['QA-HD-VIDEO', 'QA-AUTOTEST'];
const LEGACY_NAMES = [
  'Tài liệu hướng dẫn nội bộ',
  '[Dữ liệu] Tài liệu hướng dẫn nội bộ',
  ...SEED_SETS.map((s) => s.name),
];

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(
  DEMO_FILE,
  [
    'TÀI LIỆU HƯỚNG DẪN LUMINA — DEMO VIDEO',
    '',
    'Đơn vị: Phòng Hành chính',
    'Mã tài liệu: HD-LUMINA-2026',
    'Người soạn: Admin Video',
    '',
    'Nội dung chính:',
    '1. Bộ dữ liệu dùng để chứa tài liệu cho trợ lý AI hỏi đáp.',
    '2. Sau khi tải file, chờ trạng thái Sẵn sàng rồi mới hỏi.',
    '3. Câu hỏi mẫu: Mã tài liệu HD-LUMINA-2026 thuộc đơn vị nào?',
    'Trả lời đúng: Phòng Hành chính.',
    '',
  ].join('\n'),
  'utf8',
);
fs.writeFileSync(
  DEMO_FILE_2,
  [
    'PHỤ LỤC QUY TRÌNH — DEMO VIDEO',
    '',
    'Mã phụ lục: PL-QT-01',
    'Nội dung: quy trình tiếp nhận và lưu trữ tài liệu nội bộ.',
    '',
  ].join('\n'),
  'utf8',
);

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
  await page.waitForTimeout(1500);
}

async function listDatasets(page) {
  const list = await api(page, 'GET', '/api/v1/datasets?page=1&page_size=100');
  return Array.isArray(list.json?.data)
    ? list.json.data
    : list.json?.data?.datasets || list.json?.data?.items || [];
}

async function ensureGroup(page) {
  await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const existing = page.getByText(/Nhóm hướng dẫn Lumina|Admin Video/i).first();
  if (await existing.count()) return true;
  await page.getByRole('button', { name: /Tạo nhóm/i }).first().click();
  await page.locator('#new-team-name').fill('Nhóm hướng dẫn Lumina');
  await page.getByRole('dialog').getByRole('button', { name: /^Tạo$/ }).click();
  await page.waitForTimeout(1200);
  return true;
}

async function createDatasetUi(page, { name, desc, scope }) {
  await page.goto(`${BASE}/thu-muc`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  if (await page.getByText(name, { exact: false }).count()) return { name, existed: true, ok: true };

  await page.getByRole('button', { name: /Tạo bộ dữ liệu/i }).first().click();
  const dlg = page.getByRole('dialog');
  await dlg.waitFor({ state: 'visible', timeout: 10000 });
  await page.locator('#ds-name').fill(name);
  await page.locator('#ds-desc').fill(desc).catch(() => null);

  if (scope === 'group') {
    const groupRadio = dlg.getByRole('button', { name: /^Nhóm$/i }).or(dlg.getByText(/^Nhóm$/)).first();
    await groupRadio.click();
    await page.waitForTimeout(500);
    const team = dlg
      .getByText(/Nhóm hướng dẫn Lumina|Admin Video|Kingdom|Nhóm của tôi/i)
      .first();
    if (await team.isVisible().catch(() => false)) await team.click();
  } else {
    const personal = dlg.getByRole('button', { name: /^Cá nhân$/i }).or(dlg.getByText(/^Cá nhân$/)).first();
    if (await personal.isVisible().catch(() => false)) await personal.click().catch(() => null);
  }

  const auto = dlg.getByText(/Tự động tạo Trợ lý AI mặc định/i);
  if (await auto.isVisible().catch(() => false)) {
    const box = dlg.locator('input[type=checkbox]').last();
    if (await box.isChecked().catch(() => false)) await box.uncheck({ force: true }).catch(() => null);
  }

  await dlg.getByRole('button', { name: /^Tạo$/ }).click();
  await page.waitForURL(/\/thu-muc\/[a-f0-9-]+/i, { timeout: 25000 }).catch(() => null);
  await page.waitForTimeout(1200);
  const ok = /\/thu-muc\//.test(page.url()) || (await page.getByText(name, { exact: false }).count()) > 0;
  return { name, existed: false, ok, url: page.url() };
}

async function cleanup(page) {
  const arr = await listDatasets(page);
  const ids = arr
    .filter((d) => {
      const n = String(d.name || '');
      if (LEGACY_PREFIXES.some((p) => n.includes(p))) return true;
      if (LEGACY_NAMES.some((x) => n.includes(x) || n === `[Dữ liệu] ${x}`)) return true;
      return false;
    })
    .map((d) => d.id)
    .filter(Boolean);
  if (ids.length) await api(page, 'DELETE', '/api/v1/datasets', { ids });
  return ids.length;
}

(async () => {
  console.log(`[E-02] Seed Video2 · ${BASE} · ${EMAIL}`);
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  await login(page);
  const report = { base: BASE, email: EMAIL, at: new Date().toISOString(), demoFile: DEMO_FILE, demoFile2: DEMO_FILE_2 };

  // luôn dọn seed cũ trước khi tạo lại (tránh trùng tên / QA-*)
  report.removed = await cleanup(page);
  console.log('CLEANED', report.removed);
  if (CLEANUP) {
    fs.writeFileSync(path.join(OUT, 'SEED.md'), `# Cleanup\n\n${JSON.stringify(report, null, 2)}\n`);
    await browser.close();
    return;
  }

  await ensureGroup(page);
  report.created = [];
  for (const item of SEED_SETS) {
    const r = await createDatasetUi(page, item);
    report.created.push(r);
    console.log('SET', r.name, r.existed ? 'existed' : r.ok ? 'ok' : 'FAIL');
  }

  const stableDemo = path.join(__dirname, 'fixtures', 'video2-demo-tai-lieu.txt');
  const stableDemo2 = path.join(__dirname, 'fixtures', 'video2-demo-phu-luc.txt');
  fs.mkdirSync(path.dirname(stableDemo), { recursive: true });
  fs.copyFileSync(DEMO_FILE, stableDemo);
  fs.copyFileSync(DEMO_FILE_2, stableDemo2);
  report.stableDemo = stableDemo;
  report.stableDemo2 = stableDemo2;

  await page.goto(`${BASE}/thu-muc`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, 'list-all.png'), fullPage: true });

  // chứng minh tìm kiếm khác biệt
  const search = page.getByPlaceholder(/Tìm kiếm bộ dữ liệu/i).first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill('pháp chế');
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, 'search-phap-che.png'), fullPage: true });
    report.searchHit = (await page.getByText(/pháp chế/i).count()) > 0;
    await search.fill('');
    await page.waitForTimeout(600);
  }

  for (const label of ['Cá nhân', 'Nhóm', 'Tất cả']) {
    const btn = page.getByRole('button', { name: new RegExp(`^${label}$`) }).first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click().catch(() => null);
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(OUT, `list-${label}.png`), fullPage: true });
    }
  }

  const body = await page.locator('body').innerText();
  report.visible = Object.fromEntries(SEED_SETS.map((s) => [s.name, body.includes(s.name)]));

  fs.writeFileSync(path.join(OUT, 'seed.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'SEED.md'),
    [
      `# Seed Video 2 — Bộ dữ liệu (tên tự nhiên)`,
      ``,
      `- TK: \`${EMAIL}\``,
      `- Đã dọn: ${report.removed}`,
      ...SEED_SETS.map((s, i) => {
        const r = report.created[i] || {};
        return `- ${s.scope}: \`${s.name}\` · ok=${r.ok || r.existed}`;
      }),
      `- File demo: \`${stableDemo}\`, \`${stableDemo2}\``,
      `- Từ khóa tìm kiếm demo: \`pháp chế\``,
      `- Dọn: \`node automation/seed-video2-bo-du-lieu.js --cleanup\``,
    ].join('\n'),
  );
  console.log('SEEDED', report.visible);
  await browser.close();
  if (!SEED_SETS.every((s) => report.visible[s.name] || report.created.find((c) => c.name === s.name)?.ok)) {
    process.exit(2);
  }
})().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
