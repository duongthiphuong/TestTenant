'use strict';
/**
 * Seed Video 3 — đủ data để quay sâu:
 *  - Bộ «Tài liệu hướng dẫn nội bộ» + file demo Sẵn sàng (hỏi đáp)
 *  - Nhóm tên tự nhiên để demo Phạm vi → Chọn nhóm (mở list + chọn)
 *  - Dọn nhóm QA-HD / trùng tên; dọn trợ lý demo cũ; reset public-share về riêng tư
 *
 * Chạy: node seed-video3-tro-ly-ai.js
 * Dọn trợ lý demo: node seed-video3-tro-ly-ai.js --cleanup
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_VIDEO_EMAIL || 'admin.video.hd@lumina.local';
const PASSWORD = process.env.LUMINA_VIDEO_PASSWORD || 'VideoHd@2026';
const DS_NAME = 'Tài liệu hướng dẫn nội bộ';
const DEMO = path.join(__dirname, 'fixtures', 'video2-demo-tai-lieu.txt');
const GROUP_NAMES = ['Nhóm hướng dẫn Lumina', 'Nhóm phối hợp nội bộ'];
const DEMO_TEAM = 'Nhóm phối hợp nội bộ';
const ASSISTANT_RE = /Hỏi đáp tài liệu hướng dẫn|Video 3|QA-HD|Probe share/i;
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

async function listTenants(page) {
  const r = await api(page, 'GET', '/api/v1/tenants');
  return Array.isArray(r.json?.data) ? r.json.data : [];
}

async function listDatasets(page) {
  const r = await api(page, 'GET', '/api/v1/datasets?page=1&page_size=100');
  return Array.isArray(r.json?.data) ? r.json.data : r.json?.data?.datasets || [];
}

async function listChats(page) {
  const r = await api(page, 'GET', '/api/v1/chats?page=1&page_size=100');
  return r.json?.data?.chats || r.json?.data || [];
}

async function cleanupAssistants(page) {
  const chats = await listChats(page);
  let n = 0;
  for (const c of Array.isArray(chats) ? chats : []) {
    const name = String(c.name || '');
    if (ASSISTANT_RE.test(name)) {
      await api(page, 'DELETE', `/api/v1/chats/${c.id}`);
      n++;
    }
  }
  return n;
}

async function resetPublicShares(page) {
  const chats = await listChats(page);
  let n = 0;
  for (const c of Array.isArray(chats) ? chats : []) {
    const g = await api(page, 'GET', `/api/v1/chats/${c.id}/public-share`);
    if (g.json?.data?.visibility === 'public') {
      await api(page, 'PUT', `/api/v1/chats/${c.id}/public-share`, { visibility: 'private' });
      n++;
    }
  }
  return n;
}

/** Xóa nhóm QA-* và bản trùng tên (giữ 1 bản / tên cần thiết). */
async function tidyGroups(page) {
  const tenants = await listTenants(page);
  const removed = [];
  const keepCount = Object.fromEntries(GROUP_NAMES.map((n) => [n, 0]));

  for (const t of tenants) {
    const name = String(t.team_name || '');
    const kind = t.kind;
    if (kind === 'personal') continue;

    let shouldDelete = false;
    if (/^QA-HD-VIDEO/i.test(name) || /QA-AUTOTEST|Probe/i.test(name)) shouldDelete = true;
    if (GROUP_NAMES.includes(name)) {
      keepCount[name] = (keepCount[name] || 0) + 1;
      if (keepCount[name] > 1) shouldDelete = true;
    }

    if (shouldDelete && t.tenant_id) {
      const r = await api(page, 'DELETE', `/api/v1/tenants/${t.tenant_id}`);
      removed.push({ name, id: t.tenant_id, status: r.status, code: r.json?.code });
    }
  }
  return removed;
}

async function ensureGroupUi(page, name) {
  const tenants = await listTenants(page);
  if (tenants.some((t) => t.team_name === name && t.kind === 'group')) {
    return { name, existed: true };
  }
  await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  if (await page.getByText(name, { exact: true }).count()) return { name, existed: true };

  await page.getByRole('button', { name: /Tạo nhóm/i }).first().click();
  await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 10000 });
  await page.locator('#new-team-name').fill(name);
  await page.getByRole('dialog').getByRole('button', { name: /^Tạo$/ }).click();
  await page.getByText(/Đã tạo nhóm/i).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => null);
  await page.waitForTimeout(800);
  const tenants2 = await listTenants(page);
  const ok = tenants2.some((t) => t.team_name === name);
  return { name, existed: false, ok };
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

/** Xác minh modal tạo trợ lý: Phạm vi Nhóm → mở Chọn nhóm thấy đủ nhóm demo. */
async function verifyGroupPicker(page) {
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const close = page.getByRole('button', { name: /^Đóng$/i }).first();
  if (await close.isVisible().catch(() => false)) await close.click().catch(() => null);

  await page.getByRole('button', { name: /Tạo trợ lý AI/i }).first().click();
  const dlg = page.getByRole('dialog');
  await dlg.waitFor({ state: 'visible', timeout: 10000 });
  await dlg.getByText(/^Nhóm$/).first().click();
  await page.waitForTimeout(500);

  // Nút Chọn nhóm: có thể là Kingdom / nhóm đã chọn / placeholder
  const pick = dlg
    .locator('button')
    .filter({ hasText: /Kingdom|Nhóm hướng dẫn|Nhóm phối hợp|Nhóm của tôi|Chọn nhóm/i })
    .first();
  if (await pick.count()) await pick.click({ force: true });
  else await dlg.getByText(/Chọn nhóm/i).first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, 'chon-nhom-open.png') });

  const listText =
    (await page.locator('[role=listbox]').innerText().catch(() => '')) ||
    (await dlg.innerText().catch(() => ''));
  const visible = GROUP_NAMES.map((n) => ({ name: n, inList: listText.includes(n) }));

  const target = page.locator('[role=listbox]').getByText(DEMO_TEAM, { exact: true }).first();
  if (await target.isVisible().catch(() => false)) {
    await target.click();
    await page.waitForTimeout(400);
  } else {
    const fallback = page.getByText(DEMO_TEAM, { exact: true }).last();
    if (await fallback.isVisible().catch(() => false)) await fallback.click().catch(() => null);
  }
  await page.screenshot({ path: path.join(OUT, 'chon-nhom-selected.png') });
  const after = await dlg.innerText();
  await page.keyboard.press('Escape').catch(() => null);
  await dlg.getByRole('button', { name: /^Hủy$/i }).click().catch(() => null);
  await page.keyboard.press('Escape').catch(() => null);

  return { visible, selectedDemo: after.includes(DEMO_TEAM), listPreview: listText.replace(/\n+/g, ' | ').slice(0, 300) };
}

(async () => {
  console.log(`[E-02] Seed Video3 · ${BASE} · ${EMAIL}`);
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await login(page);

  if (CLEANUP) {
    const n = await cleanupAssistants(page);
    const shares = await resetPublicShares(page);
    console.log('CLEANUP_ASSISTANTS', n, 'RESET_SHARES', shares);
    await browser.close();
    return;
  }

  const removedGroups = await tidyGroups(page);
  console.log('TIDY_GROUPS', removedGroups.length);

  const groups = [];
  for (const name of GROUP_NAMES) groups.push(await ensureGroupUi(page, name));
  console.log('GROUPS', groups);

  const cleanedAssistants = await cleanupAssistants(page);
  const resetShares = await resetPublicShares(page);

  const ds = await ensureDataset(page);
  const up = await ensureReadyDoc(page, ds.id);

  const picker = await verifyGroupPicker(page);

  await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, 'nhom-after-seed.png'), fullPage: true });

  const tenants = await listTenants(page);
  const report = {
    base: BASE,
    email: EMAIL,
    at: new Date().toISOString(),
    groups: {
      ensured: groups,
      removed: removedGroups,
      tenants: tenants.map((t) => ({ name: t.team_name, kind: t.kind, id: t.tenant_id })),
      demoPick: DEMO_TEAM,
    },
    picker,
    dataset: { id: ds.id, name: ds.name },
    document: up.doc
      ? { id: up.doc.id, name: up.doc.name, run: up.doc.run, progress: up.doc.progress }
      : null,
    ready: !!(up.doc && (up.doc.run === 'DONE' || up.doc.progress >= 1)),
    cleanedAssistants,
    resetShares,
    question: 'Mã tài liệu HD-LUMINA-2026 thuộc đơn vị nào?',
    expectedHint: 'Phòng Hành chính',
    shareFlow: [
      'Chia sẻ liên kết hội thoại',
      'Giữ riêng tư | Tạo liên kết công khai',
      'Tạo liên kết chia sẻ',
      'Đã chia sẻ hội thoại + Sao chép liên kết',
      'Có thể về Giữ riêng tư',
    ],
  };
  fs.writeFileSync(path.join(OUT, 'seed.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'SEED.md'),
    [
      `# Seed Video 3`,
      `- TK: \`${EMAIL}\``,
      `- Bộ: \`${DS_NAME}\` (\`${ds.id}\`) · ready=${report.ready}`,
      `- Nhóm demo Chọn nhóm: ${GROUP_NAMES.map((n) => `\`${n}\``).join(' · ')}`,
      `- Chọn khi quay: \`${DEMO_TEAM}\` (picker ok=${picker.selectedDemo})`,
      `- Dọn trợ lý cũ: ${cleanedAssistants} · reset share: ${resetShares} · xóa nhóm rác: ${removedGroups.length}`,
      `- Câu hỏi: ${report.question}`,
      `- Luồng chia sẻ: mở → công khai → tạo liên kết → sao chép (→ riêng tư nếu cần)`,
    ].join('\n'),
  );
  console.log('SEEDED', JSON.stringify(report, null, 2));
  await browser.close();
  if (!report.ready) process.exit(2);
  if (!picker.visible.every((v) => v.inList)) {
    console.error('BLOCKED: Chọn nhóm thiếu nhóm seed', picker.visible);
    process.exit(3);
  }
})().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
