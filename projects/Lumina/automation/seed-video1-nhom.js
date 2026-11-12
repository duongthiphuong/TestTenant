'use strict';
/**
 * Seed Video 1 — tạo nhóm demo bằng UI (admin).
 * Prefix QA-HD-VIDEO. Dọn: --cleanup
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_VIDEO_EMAIL || process.env.LUMINA_EMAIL || 'admin.video.hd@lumina.local';
const PASSWORD = process.env.LUMINA_VIDEO_PASSWORD || process.env.LUMINA_PASSWORD || 'VideoHd@2026';
const PREFIX = 'QA-HD-VIDEO';
const NAMES = [`${PREFIX} Nhóm cá nhân demo`, `${PREFIX} Nhóm demo 2`];
const OUT = path.join(__dirname, '..', 'results', `video1-seed-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
const CLEANUP = process.argv.includes('--cleanup');
fs.mkdirSync(OUT, { recursive: true });

async function api(page, method, urlPath, data) {
  const opts = { headers: { 'Content-Type': 'application/json' } };
  if (data !== undefined) opts.data = data;
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status(), json };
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

async function listTeams(page) {
  const r = await api(page, 'GET', '/api/v1/teams?page=1&page_size=100');
  const json = r.json;
  if (Array.isArray(json?.data)) return json.data;
  return json?.data?.teams || json?.data?.items || [];
}

async function createTeamUi(page, name) {
  await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  if (await page.getByText(name, { exact: false }).count()) return { name, existed: true };
  await page.getByRole('button', { name: /Tạo nhóm/i }).first().click();
  await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 10000 });
  await page.locator('#new-team-name').fill(name);
  await page.getByRole('dialog').getByRole('button', { name: /^Tạo$/ }).click();
  await page.getByText(/Đã tạo nhóm/i).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => null);
  await page.waitForTimeout(800);
  const ok = (await page.getByText(name, { exact: false }).count()) > 0;
  return { name, existed: false, ok };
}

async function cleanup(page) {
  // UI delete nếu có; đồng thời API delete theo prefix
  const teams = await listTeams(page);
  let n = 0;
  for (const t of teams) {
    if (String(t.name || '').startsWith(PREFIX)) {
      await api(page, 'DELETE', `/api/v1/teams/${t.id}`);
      n++;
    }
  }
  // UI sweep
  await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  for (const name of NAMES) {
    const card = page.getByText(name, { exact: false }).first();
    if (!(await card.count())) continue;
    await card.click().catch(() => null);
    await page.waitForTimeout(400);
    const del = page.getByRole('button', { name: /^Xóa$/i }).first();
    if (await del.isVisible().catch(() => false)) {
      await del.click();
      await page.waitForTimeout(400);
      const confirm = page.getByRole('button', { name: /Xóa|Đồng ý|Xác nhận/i }).last();
      await confirm.click().catch(() => null);
      n++;
      await page.waitForTimeout(600);
    }
  }
  return n;
}

(async () => {
  console.log(`[E-02] Seed Video1 UI · ${BASE}`);
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  await login(page);
  const report = { base: BASE, at: new Date().toISOString(), cleanup: CLEANUP };

  if (CLEANUP) {
    report.removed = await cleanup(page);
    fs.writeFileSync(path.join(OUT, 'SEED.md'), `# Cleanup\n\n${JSON.stringify(report, null, 2)}\n`);
    console.log('CLEANUP', report.removed);
    await browser.close();
    return;
  }

  const created = [];
  for (const name of NAMES) created.push(await createTeamUi(page, name));
  report.created = created;
  await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, 'nhom-after-seed.png'), fullPage: true });
  const body = await page.locator('body').innerText();
  report.hasPersonalFilter = /Nhóm cá nhân/.test(body);
  report.hasJoinFilter = /Nhóm tham gia/.test(body);
  report.hasOwnerFilter = /Lọc theo chủ sở hữu/.test(body);
  report.visibleSeed = NAMES.map((n) => ({ name: n, visible: body.includes(n) }));

  fs.writeFileSync(path.join(OUT, 'seed.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'SEED.md'),
    [
      `# Seed Video 1 — Nhóm (UI)`,
      ``,
      `- URL: ${BASE}`,
      `- ${NAMES.map((n) => `\`${n}\``).join(' · ')}`,
      `- Lọc UI: cá nhân=${report.hasPersonalFilter}, tham gia=${report.hasJoinFilter}, chủ sở hữu=${report.hasOwnerFilter}`,
      `- Khi quay: mask chữ «QC Technology» trên khung hình`,
      `- Dọn: \`node automation/seed-video1-nhom.js --cleanup\``,
    ].join('\n'),
  );
  console.log('SEEDED', report.visibleSeed);
  await browser.close();
})().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
