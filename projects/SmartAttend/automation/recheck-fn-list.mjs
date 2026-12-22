/**
 * Recheck các mục FAIL/BLOCKED/sót của fn-list-2026-12-21T04-19-11
 * + dọn QAHS26751371 nếu còn.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN_ID = `fn-recheck-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function shot(page, name) {
  const fp = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}

async function login(page, cred) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function pickSchool(page, all = false) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  await top.click({ force: true });
  await page.waitForTimeout(400);
  const re = all ? /Tất cả/ : /00000000/;
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: re }).first().click({ force: true });
  await page.waitForTimeout(900);
}

async function text(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'recheck fn-list FAIL/BLOCKED' });
const out = { vt, checks: {}, cleanup: {} };

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();

try {
  await login(page, cred);
  await pickSchool(page);

  // B03C — tìm HS vừa tạo
  await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await pickSchool(page);
  const search = page.locator('input[placeholder*="Mã"], input[placeholder*="họ tên"], input[placeholder*="PIN"]').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill('QAHS26751371');
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1200);
  }
  let t = await text(page);
  const hsFound = t.includes('QAHS26751371') || t.includes('QA-AUTOTEST-FN-HS-1797826751371');
  out.checks.B03C = { found: hsFound, sample: t.slice(0, 280), shot: await shot(page, 'B03C-tim') };
  if (hsFound) {
    const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QAHS26751371|QA-AUTOTEST-FN-HS/ }).first();
    if (await row.isVisible().catch(() => false)) {
      await row.locator('button').last().click({ force: true });
      await page.waitForTimeout(400);
      await page.locator('.ant-popconfirm button, .ant-modal button').filter({ hasText: /Đồng ý|Xóa|OK|Xác nhận/i }).last().click({ force: true }).catch(() => {});
      await page.waitForTimeout(1200);
    }
    await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    await pickSchool(page);
    if (await search.isVisible().catch(() => false)) {
      await search.fill('QAHS26751371');
      await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
      await page.waitForTimeout(1000);
    }
    out.cleanup.hsGone = !(await text(page)).includes('QAHS26751371');
    out.cleanup.hsShot = await shot(page, 'B03C-sau-xoa');
  }

  // B15 — Nhật ký đồng bộ
  await page.goto(`${BASE}/ket-noi`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const nk = page.locator('a, span, div').filter({ hasText: /^Nhật ký đồng bộ$/ }).first();
  if (await nk.isVisible().catch(() => false)) await nk.click();
  else await page.goto(`${BASE}/ket-noi/nhat-ky`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(1500);
  t = await text(page);
  out.checks.B15 = { url: page.url(), h1: t.includes('Nhật ký đồng bộ') || /đồng bộ/i.test(t), sample: t.slice(0, 320), shot: await shot(page, 'B15-nhat-ky') };

  // B04 — Người dùng quản trị
  const nd = page.locator('a, span').filter({ hasText: /^Người dùng$/ }).first();
  if (await nd.isVisible().catch(() => false)) await nd.click();
  await page.waitForTimeout(1500);
  t = await text(page);
  out.checks.B04Q = { url: page.url(), sample: t.slice(0, 320), shot: await shot(page, 'B04-nguoi-dung') };

  // A03 — mở chi tiết thiết bị bằng icon mắt
  await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await pickSchool(page);
  const row = page.locator('.ant-table-tbody .ant-table-row').first();
  const icons = row.locator('button');
  const ic = await icons.count();
  if (ic) await icons.first().click({ force: true });
  await page.waitForTimeout(1200);
  t = await text(page);
  out.checks.A03 = {
    iconCount: ic,
    hasRemote: /khởi động lại|đồng bộ thời gian|firmware|Khởi động lại|Đồng bộ giờ|Cập nhật firmware/i.test(t),
    sample: t.slice(0, 400),
    shot: await shot(page, 'A03-detail'),
  };
  await page.keyboard.press('Escape').catch(() => {});

  // B06D — tải backup, chờ 30s + response
  await page.goto(`${BASE}/quan-ly/sao-luu`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await pickSchool(page);
  const dlBtn = page.locator('button, a').filter({ hasText: /Tải bản sao lưu/i }).first();
  let downloadName = null;
  let respInfo = null;
  const respP = page.waitForResponse((r) => /backup|sao-luu|export|face/i.test(r.url()) && r.request().method() !== 'OPTIONS', { timeout: 30000 }).catch(() => null);
  const dlP = page.waitForEvent('download', { timeout: 30000 }).catch(() => null);
  if (await dlBtn.isVisible().catch(() => false)) await dlBtn.click();
  const [dl, resp] = await Promise.all([dlP, respP]);
  if (dl) {
    downloadName = dl.suggestedFilename();
    await dl.saveAs(path.join(EVID, downloadName || 'backup.bin')).catch(() => {});
  }
  if (resp) respInfo = { status: resp.status(), url: resp.url().slice(0, 180), ctype: resp.headers()['content-type'] || '' };
  await page.waitForTimeout(1500);
  out.checks.B06D = { downloadName, respInfo, sample: (await text(page)).slice(0, 240), shot: await shot(page, 'B06D-sau-tai') };

  // SA001 — lưu ngày nghỉ cho 1 trường, điền đủ field
  await page.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await pickSchool(page);
  await page.locator('button').filter({ hasText: /Thêm ngày nghỉ/i }).first().click();
  await page.waitForTimeout(800);
  const modal = page.locator('.ant-modal:visible').first();
  const schoolSel = modal.locator('.ant-select').nth(1);
  if (await schoolSel.isVisible().catch(() => false)) {
    await schoolSel.click();
    await page.waitForTimeout(400);
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /00000000|Trường học của Trang/ }).first().click({ force: true }).catch(() => {});
  }
  const nameInp = modal.locator('input').filter({ hasNot: page.locator('[type=checkbox]') }).first();
  // tên thường là input text trong form
  const ten = modal.locator('.ant-form-item').filter({ hasText: /Tên/ }).locator('input').first();
  if (await ten.isVisible().catch(() => false)) await ten.fill(`QA-AUTOTEST-FN-NN-${Date.now()}`);
  const picker = modal.locator('.ant-picker').first();
  if (await picker.isVisible().catch(() => false)) {
    await picker.click();
    await page.waitForTimeout(400);
    const today = page.locator('.ant-picker-cell-in-view.ant-picker-cell-today, .ant-picker-cell-today').first();
    if (await today.isVisible().catch(() => false)) {
      await today.click();
      await today.click();
    }
    await page.keyboard.press('Enter').catch(() => {});
  }
  await shot(page, 'SA001-form');
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(2000);
  t = await text(page);
  const holidaySaved = /QA-AUTOTEST-FN-NN-/.test(t);
  out.checks.SA001 = { saved: holidaySaved, sample: t.slice(0, 300), shot: await shot(page, 'SA001-sau-luu') };
  if (holidaySaved) {
    const hrow = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-FN-NN-/ }).first();
    if (await hrow.isVisible().catch(() => false)) {
      await hrow.locator('button').last().click({ force: true });
      await page.waitForTimeout(400);
      await page.locator('.ant-popconfirm button, .ant-modal button').filter({ hasText: /Đồng ý|Xóa|OK/i }).last().click({ force: true }).catch(() => {});
      await page.waitForTimeout(1000);
    }
    out.cleanup.holidayGone = !(await text(page)).includes('QA-AUTOTEST-FN-NN-');
  } else {
    await page.keyboard.press('Escape').catch(() => {});
    await modal.locator('button').filter({ hasText: /Hủy/ }).click().catch(() => {});
  }

  // NP + GS + OUT
  await page.goto(`${BASE}/khai-bao/nghi-phep`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await pickSchool(page);
  t = await text(page);
  out.checks.NP = { ok: /Nghỉ phép/i.test(t), sample: t.slice(0, 220), shot: await shot(page, 'NP') };

  await page.goto(`${BASE}/giam-sat/truc-tiep`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await pickSchool(page);
  t = await text(page);
  out.checks.GS = { ok: /sĩ số|Giám sát sĩ số/i.test(t), sample: t.slice(0, 260), shot: await shot(page, 'GS') };

  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.locator('button.ant-dropdown-trigger').first().click().catch(() => {});
  await page.waitForTimeout(400);
  const logout = page.getByText(/Đăng xuất/).first();
  if (await logout.isVisible().catch(() => false)) await logout.click();
  await page.waitForTimeout(1500);
  t = await text(page);
  out.checks.OUT = { ok: /Đăng nhập/i.test(t) && !/TỔNG QUAN/.test(t), sample: t.slice(0, 200), shot: await shot(page, 'OUT') };
} catch (e) {
  out.error = String(e.stack || e);
  await shot(page, 'err').catch(() => {});
}

await browser.close();

const lines = [];
lines.push('# Recheck danh sách chức năng — SmartAttend');
lines.push('');
lines.push(khoiMarkdown(vt).trim());
lines.push('');
lines.push('Nguồn recheck: `fn-list-2026-12-21T04-19-11`');
lines.push('');
lines.push('```json');
lines.push(JSON.stringify(out, null, 2));
lines.push('```');
fs.writeFileSync(path.join(OUT, 'RECHECK.md'), lines.join('\n'), 'utf8');
fs.writeFileSync(path.join(OUT, 'RECHECK.json'), JSON.stringify(out, null, 2), 'utf8');
console.log(JSON.stringify({ out: OUT, checks: Object.fromEntries(Object.entries(out.checks).map(([k, v]) => [k, { found: v.found, saved: v.saved, ok: v.ok, hasRemote: v.hasRemote, downloadName: v.downloadName, url: v.url }])), cleanup: out.cleanup, error: out.error || null }, null, 2));
