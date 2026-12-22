/**
 * Đo bù b.5 / b.6 restore / b.7 / b.21 sau khi đã enroll được khuôn mặt.
 * Tạo lại FN2 rồi dọn. Không gửi reboot/firmware. Không đụng QA-AUTOTEST-CK.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '00000000';
const PREFIX = 'QA-AUTOTEST-FN2';
const TS = Date.now();
const HS_CODE = `FN2HS${String(TS).slice(-8)}`;
const HS_NAME = `${PREFIX}-HS-${TS}`;
const RUN_ID = `fn-close-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}
function mask(s) {
  return String(s || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '***@***')
    .replace(/Lý Huyền Trang/g, '[HS]')
    .replace(/nd 2001/g, '[HS]')
    .slice(0, 700);
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function waitHas(page, re, extra = 1200) {
  for (let i = 0; i < 40; i++) {
    const spin = await page.locator('.ant-spin-spinning').count().catch(() => 0);
    const t = await pageText(page);
    if (spin === 0 && re.test(t) && t.length > 120) {
      await page.waitForTimeout(extra);
      return pageText(page);
    }
    await page.waitForTimeout(400);
  }
  return pageText(page);
}
async function shot(page, name) {
  const fp = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function gotoSafe(page, url) {
  for (let i = 0; i < 4; i++) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      return;
    } catch (e) {
      if (i === 3) throw e;
      await page.waitForTimeout(800);
    }
  }
}
async function login(page, cred) {
  await gotoSafe(page, `${BASE}/dashboard`).catch(() => {});
  await page.waitForTimeout(800);
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await gotoSafe(page, BASE);
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await gotoSafe(page, `${BASE}/dashboard`);
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}
async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  await top.click({ force: true });
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first();
  if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
  else await page.keyboard.press('Escape');
  await page.waitForTimeout(1000);
}
async function confirmIfAny(page) {
  const pop = page.locator('.ant-popconfirm:visible, .ant-popover:visible, .ant-modal-confirm:visible, .ant-modal:visible').last();
  const btn = pop.locator('button').filter({ hasText: /Xóa|Đồng ý|Xác nhận|OK|Có|Khôi phục/i }).last();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click({ force: true });
    await page.waitForTimeout(1000);
    return true;
  }
  return false;
}
async function makeFaceJpeg(destJpg) {
  const res = await fetch('https://i.pravatar.cc/480', { redirect: 'follow' });
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destJpg, buf);
  return destJpg;
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'đo bù b.5 b.6 b.7 b.21' });
const out = { vt, hsCode: HS_CODE, steps: {}, cleanup: {} };
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();

try {
  await login(page, cred);
  await pickSchool(page);

  // HS + mặt
  await gotoSafe(page, `${BASE}/khai-bao/khuon-mat`);
  await waitHas(page, /Hiển thị|Tổng/);
  await pickSchool(page);
  await waitHas(page, /Hiển thị|Tổng/);
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const modal = page.locator('.ant-modal:visible').first();
  await modal.waitFor({ timeout: 10000 });
  await modal.locator('#code').fill(HS_CODE);
  await modal.locator('#fullName').fill(HS_NAME);
  await modal.locator('#birthYear').fill('2015');
  await page.waitForTimeout(500);
  const lop = modal.locator('#classRoomId').first();
  if (await lop.isVisible().catch(() => false)) {
    await lop.click({ force: true });
    await page.waitForTimeout(400);
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
  }
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(2000);
  await page.keyboard.press('Escape').catch(() => {});
  await gotoSafe(page, `${BASE}/khai-bao/khuon-mat`);
  await waitHas(page, /Hiển thị|Tổng/);
  await pickSchool(page);
  const search = page.locator('input[placeholder*="Mã"]').first();
  await search.fill(HS_CODE);
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).click();
  await waitHas(page, new RegExp(HS_CODE));
  out.steps.HS = { shot: await shot(page, 'HS') };

  const faceJpg = path.join(OUT, `${HS_CODE}.jpg`);
  await makeFaceJpeg(faceJpg);
  await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).locator('button').first().click({ force: true });
  await page.waitForTimeout(800);
  await page.locator('.ant-modal:visible input[type=file]').first().setInputFiles(faceJpg);
  await page.waitForTimeout(1000);
  const dung = page.locator('.ant-modal:visible button').filter({ hasText: /Dùng ảnh này/i }).last();
  if (await dung.isVisible().catch(() => false)) await dung.click();
  await page.waitForTimeout(800);
  await shot(page, 'FACE-crop');
  await page.locator('.ant-modal:visible').filter({ hasText: /Gắn ảnh khuôn mặt|Khuôn mặt/ }).locator('button').filter({ hasText: /^Lưu$/ }).last().click();
  await page.waitForTimeout(4000);
  await page.keyboard.press('Escape').catch(() => {});
  await gotoSafe(page, `${BASE}/khai-bao/khuon-mat`);
  await waitHas(page, /Có khuôn mặt|Tổng/);
  await pickSchool(page);
  await search.fill(HS_CODE).catch(() => {});
  await page.locator('input[placeholder*="Mã"]').first().fill(HS_CODE);
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).click();
  await waitHas(page, new RegExp(HS_CODE));
  out.steps.FACE = { text: mask(await pageText(page)), shot: await shot(page, 'FACE') };

  // backup + restore
  await gotoSafe(page, `${BASE}/quan-ly/sao-luu`);
  await waitHas(page, /Tải bản sao lưu/);
  await pickSchool(page);
  await waitHas(page, /Tải bản sao lưu/);
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 45000 }),
    page.locator('button').filter({ hasText: /Tải bản sao lưu/i }).click(),
  ]);
  const zipPath = path.join(EVID, 'sao-luu.zip');
  await dl.saveAs(zipPath);
  const unzipDir = path.join(OUT, 'unzip');
  fs.mkdirSync(unzipDir, { recursive: true });
  execSync(`powershell -NoProfile -Command "Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${unzipDir.replace(/'/g, "''")}' -Force"`);
  const names = [];
  const walk = (d) => {
    for (const n of fs.readdirSync(d)) {
      const p = path.join(d, n);
      if (fs.statSync(p).isDirectory()) walk(p);
      else names.push(path.relative(unzipDir, p));
    }
  };
  walk(unzipDir);
  const man = names.find((n) => /manifest\.json$/i.test(n));
  out.steps.BK = {
    bytes: fs.statSync(zipPath).size,
    files: names,
    manifest: man ? mask(fs.readFileSync(path.join(unzipDir, man), 'utf8').slice(0, 800)) : '',
    shot: await shot(page, 'BK'),
  };

  const chooserP = page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null);
  await page.locator('button').filter({ hasText: /Chọn file khôi phục/i }).click();
  const chooser = await chooserP;
  if (chooser) await chooser.setFiles(zipPath);
  else await page.locator('input[type=file]').first().setInputFiles(zipPath).catch(() => {});
  await page.waitForTimeout(1500);
  await shot(page, 'RESTORE-chon');
  await confirmIfAny(page);
  const khoi = page.locator('button').filter({ hasText: /^Khôi phục$|Khôi phục ngay|Xác nhận khôi phục/i }).first();
  if (await khoi.isVisible().catch(() => false)) await khoi.click();
  await page.waitForTimeout(8000);
  out.steps.RESTORE = {
    toast: mask((await page.locator('.ant-message, .ant-notification').allInnerTexts().catch(() => [])).join(' | ')),
    text: mask(await pageText(page)),
    shot: await shot(page, 'RESTORE'),
  };

  // b.21 lọc lớp
  await gotoSafe(page, `${BASE}/bao-cao/lich-su-diem-danh`);
  await waitHas(page, /Lịch sử điểm danh/);
  await pickSchool(page);
  await waitHas(page, /Lịch sử điểm danh/);
  out.steps.B21a = { shot: await shot(page, 'B21-truoc') };
  const lopPh = page.locator('.ant-select').filter({ has: page.locator('.ant-select-selection-placeholder', { hasText: /^Lớp$/ }) }).first();
  if (await lopPh.isVisible().catch(() => false)) await lopPh.click();
  else await page.locator('.ant-select-selection-placeholder').filter({ hasText: /^Lớp$/ }).first().click({ force: true }).catch(() => {});
  await page.waitForTimeout(500);
  const lopOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
  if (lopOpts.length) {
    const prefer = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Lớp học của Trang/ }).first();
    if (await prefer.isVisible().catch(() => false)) await prefer.click({ force: true });
    else await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
  }
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
  await waitHas(page, /Lịch sử điểm danh|Hiển thị|Không tìm thấy/);
  out.steps.B21 = { opts: lopOpts, text: mask(await pageText(page)), shot: await shot(page, 'B21-sau-loc') };

  // b.7
  await gotoSafe(page, `${BASE}/quan-ly/giam-sat-nhap-lieu`);
  await waitHas(page, /Giám sát nhập/);
  await pickSchool(page);
  await waitHas(page, /Giám sát nhập/);
  out.steps.B07 = { text: mask(await pageText(page)), shot: await shot(page, 'B07') };

  // b.5 — chọn đúng dropdown thiết bị, không đụng topbar trường
  await gotoSafe(page, `${BASE}/quan-ly/dong-bo-thiet-bi`);
  await waitHas(page, /Đồng bộ giữa thiết bị/);
  await pickSchool(page);
  await waitHas(page, /Đồng bộ giữa thiết bị/);
  const src = page.locator('.ant-select').filter({ hasText: /Chọn thiết bị đang có dữ liệu|thiết bị nguồn/i }).first();
  await src.click();
  await page.waitForTimeout(600);
  const srcOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
  out.steps.SYNC0 = { srcOpts, school: mask(await page.locator('header').innerText().catch(() => '')), shot: await shot(page, 'SYNC0') };
  if (srcOpts.length) {
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
    await page.waitForTimeout(1500);
  }
  const dest = page.locator('.ant-select').filter({ hasText: /Chọn thiết bị nhận|Thiết bị nhận|Chọn thiết bị/i }).nth(0);
  const dest2 = page.locator('text=2. Thiết bị nhận').locator('xpath=ancestor::div[contains(@class,"")]').first();
  const destSel = page.locator('.ant-select').nth(1);
  // nth(1) might still be topbar if layout differs; prefer visible select inside main
  const mainSelects = page.locator('main .ant-select, .ant-layout-content .ant-select');
  const ms = await mainSelects.count();
  if (ms >= 2) {
    await mainSelects.nth(1).click();
    await page.waitForTimeout(400);
    const dOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
    out.steps.SYNCDEST = { dOpts };
    if (dOpts.length) await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
    await page.waitForTimeout(800);
  }
  const xfer = page.locator('button').filter({ hasText: /Chuyển dữ liệu/i }).first();
  const enabled = await xfer.isEnabled().catch(() => false);
  out.steps.SYNC1 = { enabled, text: mask(await pageText(page)), shot: await shot(page, 'SYNC1') };
  if (enabled) {
    await xfer.click();
    await confirmIfAny(page);
    await page.waitForTimeout(12000);
    out.steps.SYNC2 = {
      toast: mask((await page.locator('.ant-message, .ant-notification').allInnerTexts().catch(() => [])).join(' | ')),
      text: mask(await pageText(page)),
      shot: await shot(page, 'SYNC2'),
    };
  }
} catch (e) {
  out.error = String(e.stack || e);
  await shot(page, 'ERR').catch(() => {});
} finally {
  try {
    await gotoSafe(page, `${BASE}/khai-bao/khuon-mat`);
    await waitHas(page, /Hiển thị|Tổng|Học sinh/);
    await pickSchool(page);
    for (let i = 0; i < 6; i++) {
      const inp = page.locator('input[placeholder*="Mã"]').first();
      if (await inp.isVisible().catch(() => false)) {
        await inp.fill(HS_CODE);
        await page.locator('button').filter({ hasText: /Tìm kiếm/i }).click();
        await page.waitForTimeout(1000);
      }
      const row = page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).first();
      if (!(await row.isVisible().catch(() => false))) break;
      await row.locator('button').last().click({ force: true });
      await page.waitForTimeout(400);
      await confirmIfAny(page);
    }
    await gotoSafe(page, `${BASE}/khai-bao/khuon-mat`);
    await waitHas(page, /Hiển thị|Tổng/);
    await pickSchool(page);
    await page.locator('input[placeholder*="Mã"]').first().fill(PREFIX);
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).click();
    await page.waitForTimeout(1000);
    out.cleanup.hsRemain = await page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).count();
    out.cleanup.hsShot = await shot(page, 'SWEEP-hs');

    await gotoSafe(page, `${BASE}/thiet-lap/khu-vuc`);
    await waitHas(page, /Khu vực điểm danh|Chưa có khu vực|QA-AUTOTEST/);
    await pickSchool(page);
    await page.waitForTimeout(1500);
    for (let i = 0; i < 6; i++) {
      const row = page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2/ }).first();
      if (!(await row.isVisible().catch(() => false))) break;
      await row.locator('button').last().click({ force: true });
      await page.waitForTimeout(400);
      await confirmIfAny(page);
      await gotoSafe(page, `${BASE}/thiet-lap/khu-vuc`);
      await waitHas(page, /Khu vực điểm danh|Chưa có khu vực|QA-AUTOTEST/);
      await pickSchool(page);
      await page.waitForTimeout(1500);
    }
    out.cleanup.kvRemain = await page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2/ }).count();
    out.cleanup.kvShot = await shot(page, 'SWEEP-kv');
  } catch (e) {
    out.cleanup.error = String(e.message || e);
  }
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'CLOSE.json'), JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(OUT, 'CLOSE.md'), `# Đo bù FN2\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify(out, null, 2)}\n\`\`\`\n`);
console.log(JSON.stringify({
  out: OUT,
  error: out.error || null,
  face: out.steps.FACE?.text?.slice(-160),
  bk: out.steps.BK,
  restore: out.steps.RESTORE,
  b21: { opts: out.steps.B21?.opts, text: out.steps.B21?.text?.slice(-180) },
  b07: out.steps.B07?.text?.slice(-180),
  sync0: out.steps.SYNC0,
  sync1: out.steps.SYNC1,
  sync2: out.steps.SYNC2,
  cleanup: out.cleanup,
}, null, 2));
if ((out.cleanup.hsRemain || 0) > 0 || (out.cleanup.kvRemain || 0) > 0) process.exitCode = 2;
