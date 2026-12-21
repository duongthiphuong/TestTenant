/**
 * Đo nốt các mục còn trống sau fn-recheck + dọn QA-AUTOTEST-FN còn sót.
 * Không reboot/firmware máy. Không đụng prefix CK/SATCK/TRUONG lịch sử.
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
const RUN_ID = `fn-gaps-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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

async function waitApp(page) {
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(800);
}

async function bodyText(page) {
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForTimeout(400);
  try {
    return await page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
  } catch {
    await page.waitForTimeout(1200);
    return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim()).catch(() => '');
  }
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
  await waitApp(page);
}

async function pickSchool(page, all = false) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  const cur = await top.innerText().catch(() => '');
  const want = all ? /Tất cả/ : /00000000/;
  if (want.test(cur)) return;
  await top.click({ force: true });
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: want }).first().click({ force: true });
  await page.waitForTimeout(900);
}

async function confirmDelete(page) {
  await page.waitForTimeout(400);
  const btn = page.locator('.ant-popconfirm button, .ant-modal:visible button, .ant-popover button')
    .filter({ hasText: /Đồng ý|Xóa|OK|Xác nhận/i }).last();
  if (await btn.isVisible().catch(() => false)) await btn.click({ force: true });
  await page.waitForTimeout(1200);
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'fn gaps + cleanup FN' });
const out = { vt, checks: {}, cleanup: {}, error: null };

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

try {
  await login(page, cred);
  await pickSchool(page);

  // Dọn ngày nghỉ FN còn sót
  await page.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page, true);
  let t = await bodyText(page);
  out.cleanup.holidayBefore = /QA-AUTOTEST-FN-NN-/.test(t);
  out.checks.LH = { sample: t.slice(0, 280), shot: await shot(page, 'LH-truoc-don') };
  if (out.cleanup.holidayBefore) {
    const hrow = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-FN-NN-/ }).first();
    if (await hrow.isVisible().catch(() => false)) {
      await hrow.locator('button').last().click({ force: true });
      await confirmDelete(page);
    }
    await page.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
    await waitApp(page);
    await pickSchool(page, true);
    t = await bodyText(page);
  }
  out.cleanup.holidayGone = !(await bodyText(page)).includes('QA-AUTOTEST-FN-NN-');
  out.cleanup.holidayShot = await shot(page, 'LH-sau-don');

  // Recheck SA-001 Toàn Sở (bug mở) — tạo rồi xóa
  await page.locator('button').filter({ hasText: /Thêm ngày nghỉ/i }).first().click();
  await page.waitForTimeout(700);
  const modal = page.locator('.ant-modal:visible').first();
  const phamVi = modal.locator('.ant-select').first();
  if (await phamVi.isVisible().catch(() => false)) {
    await phamVi.click();
    await page.waitForTimeout(300);
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Toàn Sở/ }).first().click({ force: true }).catch(() => {});
  }
  const ten = modal.locator('.ant-form-item').filter({ hasText: /Tên/ }).locator('input').first();
  const nnName = `QA-AUTOTEST-FN-NN-TS-${Date.now()}`;
  if (await ten.isVisible().catch(() => false)) await ten.fill(nnName);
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
  await shot(page, 'SA001-toanso-form');
  const respP = page.waitForResponse((r) => /holiday|ngay-nghi|leave-day|calendar/i.test(r.url()) && r.request().method() !== 'GET', { timeout: 8000 }).catch(() => null);
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  const resp = await respP;
  await page.waitForTimeout(1800);
  t = await bodyText(page);
  const savedTs = t.includes(nnName);
  out.checks.SA001TS = {
    saved: savedTs,
    status: resp ? resp.status() : null,
    url: resp ? resp.url().slice(0, 160) : null,
    sample: t.slice(0, 320),
    shot: await shot(page, 'SA001-toanso-sau-luu'),
  };
  if (savedTs) {
    const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: nnName }).first();
    if (await row.isVisible().catch(() => false)) {
      await row.locator('button').last().click({ force: true });
      await confirmDelete(page);
    }
    await page.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
    await waitApp(page);
    await pickSchool(page, true);
    out.cleanup.toanSoGone = !(await bodyText(page)).includes(nnName);
    out.cleanup.toanSoShot = await shot(page, 'SA001-toanso-sau-xoa');
  } else {
    await page.keyboard.press('Escape').catch(() => {});
    await modal.locator('button').filter({ hasText: /Hủy/ }).click().catch(() => {});
    out.cleanup.toanSoGone = true;
  }

  // B04 — Người dùng / Nhật ký vận hành
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  const qt = page.locator('.ant-menu-submenu, .ant-menu-item, span, div').filter({ hasText: /^QUẢN TRỊ$/ }).first();
  if (await qt.isVisible().catch(() => false)) await qt.click().catch(() => {});
  await page.waitForTimeout(400);
  const nd = page.locator('a, span, li').filter({ hasText: /^Người dùng$/ }).first();
  if (await nd.isVisible().catch(() => false)) await nd.click();
  else await page.goto(`${BASE}/quan-tri/nguoi-dung`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await waitApp(page);
  await page.waitForTimeout(1000);
  t = await bodyText(page);
  out.checks.B04Q = { url: page.url(), h1: t.slice(0, 80), sample: t.slice(0, 360), shot: await shot(page, 'B04Q-nguoi-dung') };

  const nk = page.locator('a, span, li').filter({ hasText: /^Nhật ký vận hành$/ }).first();
  if (await nk.isVisible().catch(() => false)) await nk.click();
  await waitApp(page);
  await page.waitForTimeout(1000);
  t = await bodyText(page);
  out.checks.NKVH = { url: page.url(), sample: t.slice(0, 360), shot: await shot(page, 'NKVH') };

  // A03 — icon hàng thiết bị + cuộn drawer, không gửi lệnh máy
  await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page);
  const row = page.locator('.ant-table-tbody .ant-table-row').first();
  const icons = row.locator('button');
  const ic = await icons.count();
  const iconMeta = [];
  for (let i = 0; i < ic; i++) {
    const b = icons.nth(i);
    iconMeta.push({
      i,
      title: await b.getAttribute('title').catch(() => null),
      aria: await b.getAttribute('aria-label').catch(() => null),
      text: (await b.innerText().catch(() => '')).slice(0, 40),
    });
  }
  out.checks.A03icons = { count: ic, iconMeta, shot: await shot(page, 'A03-hang') };

  if (ic) await icons.first().click({ force: true });
  await page.waitForTimeout(1000);
  const drawer = page.locator('.ant-drawer:visible, .ant-drawer-content:visible').first();
  if (await drawer.isVisible().catch(() => false)) {
    await drawer.evaluate((el) => { el.scrollTop = el.scrollHeight; }).catch(() => {});
    await page.locator('.ant-drawer-body').first().evaluate((el) => { el.scrollTop = el.scrollHeight; }).catch(() => {});
  }
  await page.waitForTimeout(500);
  t = await bodyText(page);
  out.checks.A03detail = {
    hasRemote: /Khởi động lại|Đồng bộ thời gian|Đồng bộ giờ|Cập nhật firmware|firmware/i.test(t),
    sample: t.slice(0, 500),
    shot: await shot(page, 'A03-drawer-cuoi'),
  };
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(400);

  // icon thứ 3 (thường là cấu hình) — chỉ mở, không lưu lệnh máy
  if (ic >= 3) {
    await icons.nth(2).click({ force: true });
    await page.waitForTimeout(900);
    t = await bodyText(page);
    out.checks.A03cfg = { sample: t.slice(0, 400), shot: await shot(page, 'A03-icon3') };
    await page.keyboard.press('Escape').catch(() => {});
    await page.locator('.ant-modal:visible button').filter({ hasText: /Hủy|Đóng/ }).click().catch(() => {});
  }
  if (ic >= 4) {
    await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await waitApp(page);
    await pickSchool(page);
    const icons2 = page.locator('.ant-table-tbody .ant-table-row').first().locator('button');
    await icons2.nth(3).click({ force: true });
    await page.waitForTimeout(900);
    t = await bodyText(page);
    out.checks.A03clk = { sample: t.slice(0, 400), shot: await shot(page, 'A03-icon4') };
    await page.keyboard.press('Escape').catch(() => {});
    await page.locator('.ant-modal:visible button').filter({ hasText: /Hủy|Đóng/ }).click().catch(() => {});
  }

  // B15 tab Học sinh
  await page.goto(`${BASE}/ket-noi/nhat-ky`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await page.getByRole('tab', { name: /Học sinh/i }).click().catch(async () => {
    await page.locator('div, span, button').filter({ hasText: /^Học sinh$/ }).nth(1).click().catch(() => {});
  });
  await page.waitForTimeout(1200);
  t = await bodyText(page);
  out.checks.B15HS = { url: page.url(), sample: t.slice(0, 360), shot: await shot(page, 'B15-hoc-sinh') };

  // B05 dropdown nguồn
  await page.goto(`${BASE}/quan-ly/dong-bo-thiet-bi`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page);
  const src = page.locator('.ant-select').first();
  if (await src.isVisible().catch(() => false)) {
    await src.click();
    await page.waitForTimeout(500);
  }
  t = await bodyText(page);
  const opts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
  out.checks.B05 = { options: opts.slice(0, 8), sample: t.slice(0, 280), shot: await shot(page, 'B05-nguon') };
  await page.keyboard.press('Escape').catch(() => {});

  // B20 tìm theo mã HS thật trên lưới
  await page.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page);
  const search = page.locator('input[placeholder*="Mã"], input[placeholder*="học sinh"], input[placeholder*="họ tên"]').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill('HS31195213');
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
    await page.waitForTimeout(1200);
  }
  t = await bodyText(page);
  const rows = await page.locator('.ant-table-tbody .ant-table-row').count();
  out.checks.B20 = {
    rows,
    hasCode: t.includes('HS31195213'),
    onlyThat: rows > 0 && !(await page.locator('.ant-table-tbody .ant-table-row').filter({ hasNotText: 'HS31195213' }).count()),
    sample: t.slice(0, 280),
    shot: await shot(page, 'B20-ma-hs'),
  };

  // B21 lọc lớp
  const lop = page.locator('.ant-select').filter({ hasText: /Lớp/ }).first();
  if (await lop.isVisible().catch(() => false)) {
    await lop.click();
    await page.waitForTimeout(400);
  }
  const lopOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
  out.checks.B21 = { lopOpts: lopOpts.slice(0, 8), shot: await shot(page, 'B21-loc-lop') };
  await page.keyboard.press('Escape').catch(() => {});

  // A13B cột giờ vào/ra
  await page.goto(`${BASE}/bao-cao/theo-buoi`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page);
  await page.locator('.ant-table-content, .ant-table-body').first().evaluate((el) => { el.scrollLeft = el.scrollWidth; }).catch(() => {});
  await page.waitForTimeout(400);
  const headers = await page.locator('.ant-table-thead th').allInnerTexts().catch(() => []);
  t = await bodyText(page);
  out.checks.A13B = { headers, sample: t.slice(0, 300), shot: await shot(page, 'A13B-cot') };

  // NP
  await page.goto(`${BASE}/khai-bao/nghi-phep`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page);
  await page.getByText(/Nghỉ phép/i).first().waitFor({ timeout: 15000 }).catch(() => {});
  t = await bodyText(page);
  out.checks.NP = { ok: /Nghỉ phép/i.test(t), url: page.url(), sample: t.slice(0, 280), shot: await shot(page, 'NP') };

  // Sweep FN leftovers
  const sweep = {};
  await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page, true);
  sweep.truongFn = (await bodyText(page)).includes('QA-AUTOTEST-FN-TRUONG');
  sweep.truongShot = await shot(page, 'SWEEP-truong');

  await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page);
  sweep.caFn = (await bodyText(page)).includes('QA-AUTOTEST-FN-CA');
  sweep.caShot = await shot(page, 'SWEEP-ca');

  await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page);
  sweep.hsFn = /QA-AUTOTEST-FN-HS|QAHS26751371/.test(await bodyText(page));
  sweep.hsShot = await shot(page, 'SWEEP-hs');

  await page.goto(`${BASE}/khai-bao/danh-muc`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page);
  await page.getByRole('tab', { name: /^Lớp$/ }).click().catch(() => {});
  await page.waitForTimeout(800);
  sweep.lopFn = (await bodyText(page)).includes('QA-AUTOTEST-FN-LOP');
  sweep.lopShot = await shot(page, 'SWEEP-lop');

  await page.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await pickSchool(page, true);
  sweep.nnFn = (await bodyText(page)).includes('QA-AUTOTEST-FN-NN');
  sweep.nnShot = await shot(page, 'SWEEP-nn');
  out.cleanup.sweep = sweep;

  // Logout
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await page.locator('button.ant-dropdown-trigger, .ant-dropdown-trigger').first().click().catch(() => {});
  await page.waitForTimeout(400);
  const logout = page.getByText(/Đăng xuất/).first();
  if (await logout.isVisible().catch(() => false)) {
    await Promise.all([
      page.waitForURL(/login|authserver|Account/i, { timeout: 15000 }).catch(() => {}),
      logout.click(),
    ]);
  }
  await page.waitForTimeout(1500);
  t = await bodyText(page);
  out.checks.OUT = { ok: /Đăng nhập/i.test(t) && !/TỔNG QUAN/.test(t), url: page.url(), sample: t.slice(0, 200), shot: await shot(page, 'OUT') };
} catch (e) {
  out.error = String(e.stack || e);
  await shot(page, 'err').catch(() => {});
}

await browser.close();

const lines = [
  '# Fn gaps + dọn FN — SmartAttend',
  '',
  khoiMarkdown(vt).trim(),
  '',
  '```json',
  JSON.stringify(out, null, 2),
  '```',
];
fs.writeFileSync(path.join(OUT, 'GAPS.md'), lines.join('\n'), 'utf8');
fs.writeFileSync(path.join(OUT, 'GAPS.json'), JSON.stringify(out, null, 2), 'utf8');
console.log(JSON.stringify({ out: OUT, checks: Object.keys(out.checks), cleanup: out.cleanup, error: out.error }, null, 2));
