/**
 * Tạo HS FN2 + enroll mặt (chờ API lưu), restore zip, lọc lớp bằng input placeholder «Lớp».
 * Không chuyển dữ liệu máy. Dọn FN2. Không đụng CK.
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
const RUN_ID = `fn-final-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
    .slice(0, 900);
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function shot(page, name) {
  const fp = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function gotoSafe(page, url) {
  for (let i = 0; i < 4; i++) {
    try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); return; }
    catch (e) { if (i === 3) throw e; await page.waitForTimeout(800); }
  }
}
async function waitHas(page, re, extra = 1000) {
  for (let i = 0; i < 50; i++) {
    const spin = await page.locator('.ant-spin-spinning').count().catch(() => 0);
    const dash = await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false);
    const t = await pageText(page);
    if (dash && spin === 0 && re.test(t) && t.length > 160) {
      await page.waitForTimeout(extra);
      return pageText(page);
    }
    await page.waitForTimeout(400);
  }
  return pageText(page);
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
  for (let i = 0; i < 25; i++) {
    if (/Đang hoàn tất đăng nhập/i.test(await pageText(page)) || /auth\/callback/i.test(page.url())) {
      await page.waitForTimeout(1000);
      continue;
    }
    break;
  }
  await gotoSafe(page, `${BASE}/dashboard`);
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 40000 });
}
async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return;
  await top.click({ force: true });
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first();
  if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
  else await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
}
async function confirmDelete(page) {
  const btn = page.locator('.ant-popconfirm:visible button, .ant-modal:visible button, .ant-popover:visible button')
    .filter({ hasText: /Xóa|Đồng ý|Xác nhận|Khôi phục|OK/i }).last();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click({ force: true });
    await page.waitForTimeout(1000);
    return true;
  }
  return false;
}
async function searchHs(page, q) {
  await gotoSafe(page, `${BASE}/khai-bao/khuon-mat`);
  await waitHas(page, /Thêm mới|Tổng/);
  await pickSchool(page);
  await waitHas(page, /Thêm mới/);
  await page.locator('input[placeholder*="Mã"]').first().fill(q);
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
  await page.waitForTimeout(1100);
  return waitHas(page, new RegExp(`${q}|Không tìm thấy`));
}
function unzipZip(zipPath, dest) {
  fs.mkdirSync(dest, { recursive: true });
  execSync(`powershell -NoProfile -Command "Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}' -Force"`);
  const names = [];
  const walk = (d) => {
    for (const n of fs.readdirSync(d)) {
      const pth = path.join(d, n);
      if (fs.statSync(pth).isDirectory()) walk(pth);
      else names.push(path.relative(dest, pth));
    }
  };
  walk(dest);
  return names;
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'tạo mặt FN2, restore, lọc lớp' });
const out = { vt, hsCode: HS_CODE, steps: {}, cleanup: {}, api: [] };
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, acceptDownloads: true })).newPage();
page.on('response', async (res) => {
  const u = res.url();
  if (!/attendance-api|\/api\//i.test(u)) return;
  if (!/face|student|archive|restore|backup|upload|enroll/i.test(u)) return;
  let body = '';
  try { body = (await res.text()).slice(0, 240); } catch { /* ignore */ }
  out.api.push({
    method: res.request().method(),
    status: res.status(),
    url: u.replace(/[?#].*$/, '').slice(-180),
    body: mask(body),
  });
});

try {
  await login(page, cred);
  await pickSchool(page);

  await gotoSafe(page, `${BASE}/bao-cao/diem-danh`);
  await waitHas(page, /Lịch sử điểm danh/);
  await pickSchool(page);
  const listSchool = page.locator('.list-school-filter').first();
  if (await listSchool.isVisible().catch(() => false)) {
    await listSchool.click();
    await page.waitForTimeout(400);
    const so = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /00000000|Trường học của Trang/ }).first();
    if (await so.isVisible().catch(() => false)) await so.click();
    else await page.keyboard.press('Escape');
    await page.waitForTimeout(800);
  }
  await waitHas(page, /Lịch sử điểm danh/);
  out.steps.B21a = { shot: await shot(page, 'B21-truoc') };
  const lopInp = page.locator('input[placeholder="Lớp"]').first();
  await lopInp.waitFor({ state: 'visible', timeout: 15000 });
  await lopInp.fill('Lớp học của Trang');
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
  await waitHas(page, /Lịch sử điểm danh/);
  out.steps.B21 = {
    filled: await lopInp.inputValue().catch(() => ''),
    text: mask(await pageText(page)),
    shot: await shot(page, 'B21-sau'),
  };

  await gotoSafe(page, `${BASE}/khai-bao/khuon-mat`);
  await waitHas(page, /Thêm mới/);
  await pickSchool(page);
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const addModal = page.locator('.ant-modal:visible').first();
  await addModal.waitFor({ timeout: 10000 });
  await addModal.locator('#code').fill(HS_CODE);
  await addModal.locator('#fullName').fill(HS_NAME);
  await addModal.locator('#birthYear').fill('2015');
  await page.waitForTimeout(700);
  await addModal.locator('#classRoomId').click({ force: true });
  await page.waitForTimeout(600);
  const lopOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
  if (!(await lopOpt.isVisible().catch(() => false))) {
    await addModal.getByText(/Chọn lớp/i).click({ force: true });
    await page.waitForTimeout(600);
  }
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
  await addModal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(2000);
  await page.keyboard.press('Escape').catch(() => {});
  out.steps.HS = { text: mask(await searchHs(page, HS_CODE)), shot: await shot(page, 'HS') };

  const faceJpg = path.join(OUT, `${HS_CODE}.jpg`);
  const fres = await fetch('https://i.pravatar.cc/480');
  fs.writeFileSync(faceJpg, Buffer.from(await fres.arrayBuffer()));

  await searchHs(page, HS_CODE);
  await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).locator('button[aria-label="Khai báo khuôn mặt"]').click();
  const faceModal = page.locator('.ant-modal:visible').filter({ hasText: /Khuôn mặt/ }).last();
  await faceModal.waitFor({ timeout: 8000 });
  await faceModal.locator('input[type=file]').first().setInputFiles(faceJpg);
  await page.waitForTimeout(1200);
  const dung = page.locator('.ant-modal:visible button').filter({ hasText: /Dùng ảnh này/i }).last();
  await dung.waitFor({ state: 'visible', timeout: 8000 });
  await dung.click();
  await page.waitForTimeout(1000);
  out.steps.FACECROP = { shot: await shot(page, 'FACE-crop') };
  const api0 = out.api.length;
  await faceModal.getByRole('button', { name: /^Lưu$/ }).click();
  for (let i = 0; i < 20; i++) {
    if (!(await faceModal.isVisible().catch(() => false))) break;
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(1500);
  out.steps.FACELUU = {
    modalOpen: await faceModal.isVisible().catch(() => false),
    toast: mask((await page.locator('.ant-message, .ant-notification, .ant-modal:visible').allInnerTexts().catch(() => [])).join(' | ')),
    api: out.api.slice(api0),
    shot: await shot(page, 'FACE-luu'),
  };
  if (await faceModal.isVisible().catch(() => false)) {
    await shot(page, 'FACE-luu-con-mo');
    await faceModal.getByRole('button', { name: /^Lưu$/ }).click({ force: true }).catch(() => {});
    await page.waitForTimeout(8000);
    out.steps.FACELUU2 = {
      modalOpen: await faceModal.isVisible().catch(() => false),
      api: out.api.slice(api0),
      shot: await shot(page, 'FACE-luu2'),
    };
  }

  const faceText = await searchHs(page, HS_CODE);
  out.steps.FACE = {
    row: mask(await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).innerText().catch(() => '')),
    text: mask(faceText),
    shot: await shot(page, 'FACE'),
  };

  if (/Chưa có/.test(out.steps.FACE.row || '')) {
    const bulkJpg = path.join(OUT, `${HS_CODE}.jpg`);
    await gotoSafe(page, `${BASE}/quan-ly/sao-luu`);
    await waitHas(page, /Chọn nhiều ảnh|Nhập ảnh/);
    await pickSchool(page);
    await page.locator('input[type=file][accept*="jpg"]').setInputFiles(bulkJpg);
    await page.waitForTimeout(2500);
    out.steps.BULKPRE = { text: mask(await pageText(page)), shot: await shot(page, 'BULK-pre') };
    const nhap = page.locator('button').filter({ hasText: /Nhập .*ảnh|Nhập 1/i }).first();
    if (await nhap.isVisible().catch(() => false)) {
      await nhap.click();
      await page.waitForTimeout(8000);
      out.steps.BULKNHAP = {
        toast: mask((await page.locator('.ant-message').allInnerTexts().catch(() => [])).join(' | ')),
        text: mask(await pageText(page)),
        shot: await shot(page, 'BULK-nhap'),
      };
    }
    const afterBulk = await searchHs(page, HS_CODE);
    out.steps.FACEBULK = {
      row: mask(await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).innerText().catch(() => '')),
      text: mask(afterBulk),
      shot: await shot(page, 'FACE-bulk'),
    };
  }

  await gotoSafe(page, `${BASE}/quan-ly/sao-luu`);
  await waitHas(page, /Tải bản sao lưu/);
  await pickSchool(page);
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 45000 }),
    page.locator('button').filter({ hasText: /Tải bản sao lưu/i }).click(),
  ]);
  const zipPath = path.join(EVID, 'backup.zip');
  await dl.saveAs(zipPath);
  const names = unzipZip(zipPath, path.join(OUT, 'unzip-backup'));
  const man = names.find((n) => /manifest\.json$/i.test(n));
  const manifest = man ? fs.readFileSync(path.join(OUT, 'unzip-backup', man), 'utf8') : '';
  out.steps.BK = {
    bytes: fs.statSync(zipPath).size,
    files: names,
    hasHs: names.some((n) => n.includes(HS_CODE)) || manifest.includes(HS_CODE),
    manifest: mask(manifest.slice(0, 800)),
    shot: await shot(page, 'BK'),
  };

  if (out.steps.BK.hasHs) {
    const zipInput = page.locator('input[type=file][accept=".zip"]').first();
    const apiR = out.api.length;
    await zipInput.setInputFiles(zipPath);
    await page.waitForTimeout(2000);
    out.steps.RESTORE1 = {
      files: await zipInput.evaluate((e) => [...(e.files || [])].map((f) => f.name)),
      text: mask(await pageText(page)),
      shot: await shot(page, 'RESTORE-1'),
    };
    const khoi = page.locator('button').filter({ hasText: /^Khôi phục$/ }).first();
    if (await khoi.isVisible().catch(() => false)) await khoi.click();
    await confirmDelete(page);
    await page.waitForTimeout(12000);
    out.steps.RESTORE2 = {
      toast: mask((await page.locator('.ant-message, .ant-notification').allInnerTexts().catch(() => [])).join(' | ')),
      text: mask(await pageText(page)),
      api: out.api.slice(apiR),
      shot: await shot(page, 'RESTORE-2'),
    };
  } else {
    out.steps.RESTORE2 = { skipped: true, reason: 'zip chưa có mã HS FN2' };
  }
  await searchHs(page, HS_CODE);
  out.steps.AFTER = {
    row: mask(await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).innerText().catch(() => '')),
    shot: await shot(page, 'HS-sau-restore'),
  };
} catch (e) {
  out.error = String(e.stack || e);
  await shot(page, 'ERR').catch(() => {});
} finally {
  try {
    await searchHs(page, PREFIX);
    for (let i = 0; i < 6; i++) {
      const row = page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).first();
      if (!(await row.isVisible().catch(() => false))) break;
      await row.locator('button[aria-label="Xóa học sinh"]').click({ force: true });
      await page.waitForTimeout(400);
      await confirmDelete(page);
      await searchHs(page, PREFIX);
    }
    await searchHs(page, PREFIX);
    out.cleanup.hsRemain = await page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).count();
    out.cleanup.hsShot = await shot(page, 'SWEEP-hs');
  } catch (e) {
    out.cleanup.error = String(e.message || e);
  }
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'FINAL.json'), JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(OUT, 'FINAL.md'), `# FN2 tạo mặt + restore + lọc lớp\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify({ error: out.error || null, steps: out.steps, cleanup: out.cleanup, api: out.api }, null, 2)}\n\`\`\`\n`);
console.log(JSON.stringify({
  out: OUT,
  error: out.error || null,
  b21: { filled: out.steps.B21?.filled, text: out.steps.B21?.text?.slice(-220) },
  hs: out.steps.HS?.text?.slice(-140),
  faceluu: out.steps.FACELUU,
  faceluu2: out.steps.FACELUU2,
  faceRow: out.steps.FACE?.row,
  bulk: out.steps.FACEBULK,
  bk: out.steps.BK,
  restore1: out.steps.RESTORE1,
  restore2: out.steps.RESTORE2,
  after: out.steps.AFTER,
  cleanup: out.cleanup,
}, null, 2));
if ((out.cleanup.hsRemain || 0) > 0) process.exitCode = 2;
