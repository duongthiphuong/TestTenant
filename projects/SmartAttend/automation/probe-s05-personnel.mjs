/**
 * Probe chỉ đọc: chỗ nào bật chấm công nhân viên, trường nào đã bật.
 * node projects/SmartAttend/automation/probe-s05-personnel.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN_ID = `probe-s05-personnel-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  if (!admin) throw new Error('Thiếu admin_A');
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}

async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(500);
  if (/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  xacNhanDungHe(BASE, BASE);
  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const apiHits = [];
  page.on('response', async (res) => {
    const u = res.url();
    if (!/\/api\//.test(u)) return;
    if (!/personnel|nhan-vien|school|truong|setting|config|feature|tenant/i.test(u) && res.status() < 400) return;
    let body = '';
    try { body = (await res.text()).slice(0, 280); } catch { /* ignore */ }
    apiHits.push({
      method: res.request().method(),
      status: res.status(),
      url: u.replace(/^https?:\/\/[^/]+/i, '').slice(0, 180),
      body: body.replace(/\s+/g, ' ').slice(0, 200),
    });
  });

  const out = { schools: [], staffBySchool: [], truongList: '', truongEdit: null, adminPages: [] };
  try {
    await loginWeb(page, cred.user, cred.pass);
    await page.screenshot({ path: path.join(OUT, '00-dashboard.png') });

    const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
    await top.click();
    await page.waitForTimeout(500);
    const opts = page.locator('.ant-select-dropdown:visible .ant-select-item-option');
    const n = await opts.count();
    for (let i = 0; i < n; i++) out.schools.push((await opts.nth(i).innerText()).replace(/\s+/g, ' ').trim());
    await page.keyboard.press('Escape');
    fs.writeFileSync(path.join(OUT, 'schools.json'), JSON.stringify(out.schools, null, 2));

    const sample = out.schools.slice(0, 12);
    for (const label of sample) {
      await top.click();
      await page.waitForTimeout(350);
      await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: label.slice(0, 20) }).first().click({ force: true });
      await page.waitForTimeout(700);
      const nextWait = page.waitForResponse((r) => /next-code/.test(r.url()), { timeout: 8000 }).catch(() => null);
      await page.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1400);
      const next = await nextWait;
      let nextInfo = null;
      if (next) {
        let body = '';
        try { body = (await next.text()).slice(0, 240); } catch { /* ignore */ }
        nextInfo = { status: next.status(), body };
      }
      const txt = await pageText(page);
      const tong = (txt.match(/Tổng\s+(\d+)/) || [])[1] || '';
      out.staffBySchool.push({
        school: label,
        tong,
        nextCode: nextInfo,
        warn: /chưa bật chấm công cho nhân viên/i.test(txt),
        snippet: txt.slice(0, 280),
      });
      const safe = label.replace(/[^\w-]+/g, '_').slice(0, 40);
      await page.screenshot({ path: path.join(OUT, `nv-${safe}.png`) });
      if (out.staffBySchool.length === 1) {
        await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click().catch(() => {});
        await page.waitForTimeout(800);
        await page.screenshot({ path: path.join(OUT, 'nv-form-first-school.png') });
        await page.keyboard.press('Escape');
      }
    }

    await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1400);
    out.truongList = (await pageText(page)).slice(0, 900);
    await page.screenshot({ path: path.join(OUT, 'truong-list.png') });
    const edit = page.locator('.ant-table-tbody .ant-table-row button[aria-label*="Sửa"], .ant-table-tbody .ant-table-row button').first();
    if (await edit.isVisible().catch(() => false)) {
      await edit.click({ force: true }).catch(() => {});
      await page.waitForTimeout(900);
      const modal = page.locator('.ant-modal:visible, [role=dialog]:visible').last();
      if (await modal.isVisible().catch(() => false)) {
        out.truongEdit = await modal.evaluate((root) => ({
          title: (root.querySelector('.ant-modal-title, h1, h2')?.innerText || '').trim(),
          text: (root.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1200),
          labels: [...root.querySelectorAll('label')].map((l) => l.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean),
          checks: [...root.querySelectorAll('input[type=checkbox], .ant-switch')].map((e) => ({
            id: e.id, name: e.getAttribute('name'), checked: e.checked || e.getAttribute('aria-checked'),
            nearby: (e.closest('label, .ant-form-item, .ant-space')?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
          })),
        }));
        await page.screenshot({ path: path.join(OUT, 'truong-edit.png') });
        await page.keyboard.press('Escape');
      }
    }

    for (const p of ['/quan-tri/tai-khoan', '/quan-tri', '/thiet-lap', '/dashboard']) {
      await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
      await page.waitForTimeout(900);
      const txt = await pageText(page);
      out.adminPages.push({
        path: p,
        url: page.url(),
        hasPersonnel: /nhân viên|chấm công cho nhân viên|Personnel/i.test(txt),
        snippet: txt.slice(0, 350),
      });
      await page.screenshot({ path: path.join(OUT, `page-${p.replace(/\W+/g, '_')}.png`) });
    }
  } finally {
    await browser.close();
  }

  const vt = dauVanTay({
    baseUrl: BASE,
    taiKhoan: 'admin_A',
    runId: RUN_ID,
    ghiChu: 'Probe chỉ đọc — chỗ bật chấm công nhân viên cho S05',
  });
  const report = [
    '# Probe S05 — bật chấm công nhân viên',
    '',
    khoiMarkdown(vt),
    '',
    '```json',
    JSON.stringify({ schools: out.schools, staffBySchool: out.staffBySchool, truongEdit: out.truongEdit, adminPages: out.adminPages }, null, 2),
    '```',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify({ ...out, apiHits: apiHits.slice(-40) }, null, 2));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), report);
  console.log(JSON.stringify({ runId: RUN_ID, schools: out.schools.length, staffBySchool: out.staffBySchool, truongEdit: out.truongEdit, adminHas: out.adminPages.map((p) => ({ path: p.path, has: p.hasPersonnel })) }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
