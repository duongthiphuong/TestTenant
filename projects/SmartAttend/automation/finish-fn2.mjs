/**
 * Hoàn tất tạo dữ liệu FN2: HS + KV + enroll mặt + webhook + lọc lớp + backup/restore + đồng bộ.
 * Dọn FN2 ở finally. Không gửi reboot/firmware. Không sửa lịch báo cáo.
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
const KV_NAME = `${PREFIX}-KV-${TS}`;
const KV_CODE = `FN2KV${String(TS).slice(-6)}`;
const WH_URL = 'https://example.com/qa-autotest-fn2';
const RUN_ID = `fn-finish-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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

async function waitReady(page, minLen = 160) {
  for (let i = 0; i < 50; i++) {
    const spin = await page.locator('.ant-spin-spinning').count().catch(() => 0);
    const t = await pageText(page);
    if (spin === 0 && t.length >= minLen && !/Đang tải danh sách|^Đang tải/.test(t)) return t;
    await page.waitForTimeout(400);
  }
  return pageText(page);
}

async function waitHas(page, re, extraMs = 1600) {
  await waitReady(page);
  for (let i = 0; i < 25; i++) {
    const t = await pageText(page);
    if (re.test(t)) {
      await page.waitForTimeout(extraMs);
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
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return;
  await top.click({ force: true });
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(900);
}

async function openPath(page, p, readyRe) {
  await gotoSafe(page, `${BASE}${p}`);
  await waitReady(page);
  await pickSchool(page);
  if (readyRe) await waitHas(page, readyRe);
  else await waitReady(page);
}

async function toast(page) {
  return mask((await page.locator('.ant-message, .ant-notification').allInnerTexts().catch(() => [])).join(' | '));
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(250);
  const cancel = page.locator('.ant-modal:visible button').filter({ hasText: /Hủy|Đóng/i }).first();
  if (await cancel.isVisible().catch(() => false)) await cancel.click().catch(() => {});
  await page.waitForTimeout(250);
}

async function confirmIfAny(page) {
  const pop = page.locator('.ant-popconfirm:visible, .ant-popover:visible, .ant-modal-confirm:visible').last();
  const btn = pop.locator('button').filter({ hasText: /Xóa|Đồng ý|Xác nhận|OK|Có|Khôi phục/i }).last();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click({ force: true });
    await page.waitForTimeout(1200);
    return true;
  }
  return false;
}

async function searchHs(page, key) {
  await closeModal(page);
  const inp = page.locator('input[placeholder*="Mã"], input[placeholder*="tên"]').first();
  if (await inp.isVisible().catch(() => false)) {
    await inp.fill(key);
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
    await page.waitForTimeout(1200);
    await waitHas(page, /Hiển thị|Không tìm thấy|Tổng/);
  }
  return (await page.locator('.ant-table-tbody tr').filter({ hasText: key }).count()) > 0;
}

async function makeFaceJpeg(destJpg) {
  const sources = [
    'https://thispersondoesnotexist.com/',
    'https://i.pravatar.cc/480',
  ];
  for (const url of sources) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      const jpeg = buf[0] === 0xff && buf[1] === 0xd8;
      const png = buf[0] === 0x89 && buf[1] === 0x50;
      if (buf.length > 8000 && (jpeg || png)) {
        const dest = jpeg ? destJpg : destJpg.replace(/\.jpg$/i, '.png');
        fs.writeFileSync(dest, buf);
        return { source: url, bytes: buf.length, file: dest, kind: jpeg ? 'jpeg' : 'png' };
      }
    } catch { /* thử nguồn sau */ }
  }
  return { source: 'none', bytes: 0, file: destJpg };
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'hoàn tất dữ liệu FN2' });
const out = { vt, hsCode: HS_CODE, kvName: KV_NAME, kvCode: KV_CODE, steps: {}, cleanup: {} };

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();

try {
  await login(page, cred);
  await pickSchool(page);

  await openPath(page, '/khai-bao/khuon-mat', /Hiển thị|Tổng/);
  out.steps.HS0 = { text: mask(await pageText(page)), shot: await shot(page, 'HS0') };

  // HS
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const modal = page.locator('.ant-modal:visible').first();
  await modal.waitFor({ timeout: 10000 });
  await modal.locator('#code').fill(HS_CODE);
  await modal.locator('#fullName').fill(HS_NAME);
  await modal.locator('#birthYear').fill('2015');
  await page.waitForTimeout(600);
  const lop = modal.locator('#classRoomId').first();
  if (await lop.isVisible().catch(() => false)) {
    await lop.click({ force: true });
    await page.waitForTimeout(400);
    const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
    if (await opt.isVisible().catch(() => false)) await opt.click();
    await page.locator('.ant-modal:visible .ant-modal-title, .ant-modal:visible .ant-modal-header').first().click().catch(() => {});
  }
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(2200);
  out.steps.HSADD = { toast: await toast(page), shot: await shot(page, 'HS-sau-luu') };
  await closeModal(page);
  await openPath(page, '/khai-bao/khuon-mat', /Hiển thị|Tổng/);
  const hsFound = await searchHs(page, HS_CODE);
  out.steps.HS1 = { found: hsFound, text: mask(await pageText(page)), shot: await shot(page, 'HS1') };

  // KV
  await openPath(page, '/thiet-lap/khu-vuc', /Chưa có khu vực|Thêm khu vực|QA-AUTOTEST/);
  await page.locator('button').filter({ hasText: /Thêm khu vực/i }).first().click();
  const kvModal = page.locator('.ant-modal:visible').first();
  await kvModal.waitFor({ timeout: 8000 });
  const kvInputs = kvModal.locator('input:not([disabled]):not([type=hidden])');
  await kvInputs.nth(0).fill(KV_CODE);
  await kvInputs.nth(1).fill(KV_NAME);
  await kvModal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(1800);
  out.steps.KVADD = { toast: await toast(page) };
  await closeModal(page);
  await openPath(page, '/thiet-lap/khu-vuc', /QA-AUTOTEST-FN2|Chưa có khu vực/);
  out.steps.KV1 = { text: mask(await pageText(page)), shot: await shot(page, 'KV1') };

  // gắn KV cho HS
  if (hsFound) {
    await openPath(page, '/khai-bao/hoc-sinh-the', /Hiển thị|Chưa có học sinh|HS/);
    const rfidSearch = page.locator('input[placeholder*="Mã"]').first();
    if (await rfidSearch.isVisible().catch(() => false)) {
      await rfidSearch.fill(HS_CODE);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1000);
    }
    const edit = page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).locator('button').last();
    if (await edit.isVisible().catch(() => false)) {
      await edit.click({ force: true });
      await page.waitForTimeout(700);
      const kvSel = page.locator('.ant-modal:visible .ant-select').first();
      await kvSel.click();
      await page.waitForTimeout(400);
      const kvOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: new RegExp(`${KV_NAME}|${KV_CODE}`) }).first();
      if (await kvOpt.isVisible().catch(() => false)) await kvOpt.click({ force: true });
      await page.locator('.ant-modal:visible .ant-modal-title, .ant-modal:visible').first().click({ position: { x: 20, y: 12 } }).catch(() => {});
      await page.waitForTimeout(300);
      await page.locator('.ant-modal:visible button').filter({ hasText: /^Lưu$/ }).click({ force: true });
      await page.waitForTimeout(1500);
      out.steps.RFIDSAVE = { toast: await toast(page), shot: await shot(page, 'RFID-sau-luu') };
    }
    await openPath(page, '/khai-bao/hoc-sinh-the', /Hiển thị|FN2HS|Chưa có/);
    out.steps.RFID1 = { text: mask(await pageText(page)), shot: await shot(page, 'RFID1') };
  }

  // enroll mặt — modal dòng
  const faceMeta = await makeFaceJpeg(path.join(OUT, `${HS_CODE}.jpg`));
  out.steps.FACEFILE = { source: faceMeta.source, bytes: faceMeta.bytes, kind: faceMeta.kind };
  if (hsFound && faceMeta.bytes) {
    await openPath(page, '/khai-bao/khuon-mat', /Hiển thị|Tổng/);
    await searchHs(page, HS_CODE);
    const row = page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).first();
    await row.locator('button').first().click({ force: true });
    await page.waitForTimeout(800);
    out.steps.FACEUI = { shot: await shot(page, 'FACE-ui') };
    const faceModal = page.locator('.ant-modal:visible').first();
    const fileInp = faceModal.locator('input[type=file]').first();
    if (await fileInp.count()) {
      await fileInp.setInputFiles(faceMeta.file);
      await page.waitForTimeout(1200);
      await shot(page, 'FACE-chon-anh');
      const dungAnh = page.locator('.ant-modal:visible button').filter({ hasText: /Dùng ảnh này/i }).last();
      if (await dungAnh.isVisible().catch(() => false)) {
        await dungAnh.click();
        await page.waitForTimeout(1200);
        await shot(page, 'FACE-sau-crop');
      }
      await page.locator('.ant-modal:visible').filter({ hasText: /Gắn ảnh khuôn mặt|Khuôn mặt/ }).locator('button').filter({ hasText: /^Lưu$/ }).last().click();
      await page.waitForTimeout(3500);
      out.steps.FACEMODAL = { toast: await toast(page), text: mask(await pageText(page)), shot: await shot(page, 'FACE-sau-luu') };
    }
    await closeModal(page);

    await openPath(page, '/khai-bao/khuon-mat', /Hiển thị|Tổng/);
    await searchHs(page, HS_CODE);
    let rowText = mask(await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).innerText().catch(() => ''));
    let faceOk = /Có|Đã có/.test(rowText) && !/Chưa có/.test(await pageText(page).then(() => rowText));
    const kpiFace = await pageText(page);

    if (!/Có khuôn mặt\s*[1-9]/.test(kpiFace.replace(/\s+/g, ' '))) {
      await openPath(page, '/quan-ly/sao-luu', /Sao lưu|Nhập ảnh/);
      const chooserP = page.waitForEvent('filechooser', { timeout: 6000 }).catch(() => null);
      await page.locator('button').filter({ hasText: /Chọn nhiều ảnh/i }).click();
      const chooser = await chooserP;
      if (chooser) await chooser.setFiles(faceMeta.file);
      else {
        const inputs = page.locator('input[type=file]');
        const n = await inputs.count();
        for (let i = 0; i < n; i++) await inputs.nth(i).setInputFiles(faceMeta.file).catch(() => {});
      }
      await page.waitForTimeout(2500);
      out.steps.BULKPRE = { text: mask(await pageText(page)), shot: await shot(page, 'FACE-bulk-pre') };
      const nhap = page.locator('button').filter({ hasText: /Nhập .*ảnh hợp lệ|Nhập 1 ảnh/i }).first();
      if (await nhap.isVisible().catch(() => false)) {
        await nhap.click();
        await page.waitForTimeout(5000);
        out.steps.BULKNHAP = { toast: await toast(page), text: mask(await pageText(page)), shot: await shot(page, 'FACE-bulk-nhap') };
      }
      await openPath(page, '/khai-bao/khuon-mat', /Hiển thị|Tổng/);
      out.steps.HSFACE = { text: mask(await pageText(page)), shot: await shot(page, 'HS-face') };
      await searchHs(page, HS_CODE);
      rowText = mask(await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).innerText().catch(() => ''));
    }
    out.steps.FACE1 = { row: rowText, kpi: mask(await pageText(page)), shot: await shot(page, 'FACE1') };
  }

  // webhook
  await openPath(page, '/giam-sat/canh-bao-webhook', /Địa chỉ nhận cảnh báo/);
  const urlBox = page.locator('input[placeholder*="https"], input[placeholder*="http"]').first();
  await urlBox.fill(WH_URL);
  await page.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(1500);
  out.steps.WH1 = { value: await urlBox.inputValue().catch(() => ''), toast: await toast(page), shot: await shot(page, 'WH1') };
  await urlBox.fill('');
  await page.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(1200);
  out.steps.WHREST = { value: await urlBox.inputValue().catch(() => ''), toast: await toast(page), shot: await shot(page, 'WH-restored') };

  // b.21 lọc lớp — ô placeholder đúng «Lớp», không phải bộ chọn cột
  await openPath(page, '/bao-cao/lich-su-diem-danh', /Lịch sử điểm danh|Tổng học sinh/);
  await shot(page, 'B21-truoc');
  const lopBox = page.locator('.ant-select').filter({ hasText: /^Lớp$|Tất cả lớp/ }).first();
  const lopPlaceholder = page.locator('.ant-select-selection-placeholder, .ant-select').filter({ hasText: /^Lớp$/ }).first();
  if (await lopPlaceholder.isVisible().catch(() => false)) await lopPlaceholder.click();
  else if (await lopBox.isVisible().catch(() => false)) await lopBox.click();
  else {
    const selects = page.locator('.ant-select');
    const n = await selects.count();
    for (let i = 0; i < n; i++) {
      const tx = (await selects.nth(i).innerText().catch(() => '')).trim();
      if (tx === 'Lớp' || /Tất cả lớp/.test(tx)) {
        await selects.nth(i).click();
        break;
      }
    }
  }
  await page.waitForTimeout(500);
  const lopOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
  if (lopOpts.length) await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
  await page.waitForTimeout(1500);
  await waitHas(page, /Lịch sử điểm danh|Hiển thị|Không tìm thấy|Tổng học sinh/);
  out.steps.B21 = { opts: lopOpts, text: mask(await pageText(page)), shot: await shot(page, 'B21-loc-lop') };

  // backup
  await openPath(page, '/quan-ly/sao-luu', /Tải bản sao lưu/);
  out.steps.BK0 = { text: mask(await pageText(page)), shot: await shot(page, 'BK0') };
  let zipPath = '';
  try {
    const [dl] = await Promise.all([
      page.waitForEvent('download', { timeout: 45000 }),
      page.locator('button').filter({ hasText: /Tải bản sao lưu/i }).click(),
    ]);
    zipPath = path.join(EVID, 'sao-luu-fn2.zip');
    await dl.saveAs(zipPath);
    out.steps.BKDL = { bytes: fs.statSync(zipPath).size, shot: await shot(page, 'BK-sau-tai') };
  } catch (e) {
    out.steps.BKDL = { error: String(e.message || e), shot: await shot(page, 'BK-tai-loi') };
  }
  if (zipPath && fs.existsSync(zipPath)) {
    const unzipDir = path.join(OUT, 'unzip-backup');
    fs.mkdirSync(unzipDir, { recursive: true });
    try {
      execSync(`powershell -NoProfile -Command "Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${unzipDir.replace(/'/g, "''")}' -Force"`);
      const names = [];
      const walk = (d) => {
        for (const n of fs.readdirSync(d)) {
          const pth = path.join(d, n);
          if (fs.statSync(pth).isDirectory()) walk(pth);
          else names.push(path.relative(unzipDir, pth));
        }
      };
      walk(unzipDir);
      let manifest = '';
      const man = names.find((n) => /manifest\.json$/i.test(n));
      if (man) manifest = fs.readFileSync(path.join(unzipDir, man), 'utf8').slice(0, 1200);
      out.steps.BKZIP = { files: names.slice(0, 50), manifest: mask(manifest) };
      const canRestore = names.some((n) => /\.(jpg|jpeg|png|webp)$/i.test(n)) || (manifest && !/"students"\s*:\s*\[\s*\]/.test(manifest));
      if (canRestore) {
        const chooserP = page.waitForEvent('filechooser', { timeout: 6000 }).catch(() => null);
        await page.locator('button').filter({ hasText: /Chọn file khôi phục/i }).click();
        const chooser = await chooserP;
        if (chooser) await chooser.setFiles(zipPath);
        else await page.locator('input[type=file]').first().setInputFiles(zipPath);
        await page.waitForTimeout(800);
        await confirmIfAny(page);
        const restoreBtn = page.locator('button').filter({ hasText: /^Khôi phục$/ }).first();
        if (await restoreBtn.isVisible().catch(() => false)) await restoreBtn.click();
        await confirmIfAny(page);
        await page.waitForTimeout(5000);
        out.steps.RESTORE = { toast: await toast(page), text: mask(await pageText(page)), shot: await shot(page, 'BK-restore') };
      } else {
        out.steps.RESTORE = { skipped: true, reason: 'zip chưa có ảnh khuôn mặt' };
      }
    } catch (e) {
      out.steps.BKZIP = { error: String(e.message || e) };
    }
  }

  // đồng bộ giữa thiết bị
  await openPath(page, '/quan-ly/dong-bo-thiet-bi', /Đồng bộ giữa thiết bị|Thiết bị nguồn/);
  await page.locator('.ant-select').first().click();
  await page.waitForTimeout(500);
  const srcOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts();
  if (srcOpts.length) await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
  await page.waitForTimeout(1800);
  out.steps.SYNC1 = { opts: srcOpts, text: mask(await pageText(page)), shot: await shot(page, 'SYNC1') };
  const dest = page.locator('.ant-select').nth(1);
  if (await dest.isVisible().catch(() => false)) {
    await dest.click();
    await page.waitForTimeout(400);
    const d0 = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
    if (await d0.isVisible().catch(() => false)) await d0.click({ force: true });
    await page.waitForTimeout(800);
  }
  const xfer = page.locator('button').filter({ hasText: /Chuyển dữ liệu/i }).first();
  const enabled = await xfer.isEnabled().catch(() => false);
  out.steps.SYNC2 = { enabled, text: mask(await pageText(page)), shot: await shot(page, 'SYNC2') };
  if (enabled) {
    await xfer.click();
    await confirmIfAny(page);
    await page.waitForTimeout(10000);
    out.steps.SYNC3 = { toast: await toast(page), text: mask(await pageText(page)), shot: await shot(page, 'SYNC3') };
  }

  await openPath(page, '/khai-bao/giam-sat-nhap', /Giám sát|học sinh|khuôn mặt/i);
  out.steps.B07 = { text: mask(await pageText(page)), shot: await shot(page, 'B07') };
  await openPath(page, '/thiet-lap/lich-bao-cao', /Lập lịch báo cáo/);
  out.steps.LICH = { text: mask(await pageText(page)), shot: await shot(page, 'LICH') };
} catch (e) {
  out.error = String(e.stack || e);
  await shot(page, 'ERR').catch(() => {});
} finally {
  try {
    await openPath(page, '/khai-bao/khuon-mat', /Hiển thị|Tổng|Học sinh/);
    for (let i = 0; i < 8; i++) {
      await searchHs(page, PREFIX).catch(() => {});
      let row = page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).first();
      if (!(await row.isVisible().catch(() => false))) {
        await searchHs(page, HS_CODE);
        row = page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).first();
      }
      if (!(await row.isVisible().catch(() => false))) break;
      await row.locator('button').last().click({ force: true });
      await page.waitForTimeout(400);
      await confirmIfAny(page);
      await waitReady(page);
    }
    await openPath(page, '/khai-bao/khuon-mat', /Hiển thị|Tổng/);
    await searchHs(page, PREFIX);
    out.cleanup.hsRemain = await page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).count();
    out.cleanup.hsShot = await shot(page, 'SWEEP-hs');

    await openPath(page, '/thiet-lap/khu-vuc', /QA-AUTOTEST-FN2|Chưa có khu vực/);
    for (let i = 0; i < 8; i++) {
      const row = page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2/ }).first();
      if (!(await row.isVisible().catch(() => false))) break;
      await row.locator('button').last().click({ force: true });
      await page.waitForTimeout(400);
      await confirmIfAny(page);
      await openPath(page, '/thiet-lap/khu-vuc', /QA-AUTOTEST-FN2|Chưa có khu vực/);
    }
    await openPath(page, '/thiet-lap/khu-vuc', /QA-AUTOTEST-FN2|Chưa có khu vực/);
    out.cleanup.kvRemain = await page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2/ }).count();
    out.cleanup.kvShot = await shot(page, 'SWEEP-kv');
    out.cleanup.kvText = mask(await pageText(page));
  } catch (e) {
    out.cleanup.error = String(e.message || e);
  }
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'FINISH.json'), JSON.stringify(out, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT, 'FINISH.md'), `# Hoàn tất FN2\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify(out, null, 2)}\n\`\`\`\n`, 'utf8');
console.log(JSON.stringify({
  out: OUT,
  error: out.error || null,
  hs: out.steps.HS1,
  kv: out.steps.KV1?.text?.slice(-180),
  facefile: out.steps.FACEFILE,
  face: out.steps.FACE1,
  bulk: out.steps.BULKNHAP || out.steps.BULKPRE,
  zip: out.steps.BKZIP,
  restore: out.steps.RESTORE,
  sync: out.steps.SYNC2,
  b21: out.steps.B21?.opts,
  wh: out.steps.WH1,
  cleanup: out.cleanup,
}, null, 2));
if ((out.cleanup.hsRemain || 0) > 0 || (out.cleanup.kvRemain || 0) > 0) process.exitCode = 2;
