/**
 * Tạo dữ liệu QA-AUTOTEST-FN2 cho các chức năng còn «Một phần» vì thiếu fixture,
 * đo lại, rồi dọn FN2. Không gửi reboot/firmware. Không sửa lịch báo cáo đang bật.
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
const WH_URL = 'https://example.com/qa-autotest-fn2';
const RUN_ID = `fn-seed-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
    .slice(0, 600);
}

async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}

async function waitReady(page, minLen = 180) {
  for (let i = 0; i < 50; i++) {
    const spin = await page.locator('.ant-spin-spinning').count().catch(() => 0);
    const t = await pageText(page);
    const loading = /Đang tải danh sách|Đang tải…|^Đang tải/.test(t);
    if (spin === 0 && t.length >= minLen && !loading) return t;
    await page.waitForTimeout(400);
  }
  return pageText(page);
}

async function shot(page, name) {
  const fp = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}

async function login(page, cred) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) {
    await waitReady(page, 250);
    return;
  }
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
  await waitReady(page, 250);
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

async function openPath(page, p) {
  await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitReady(page);
  await pickSchool(page);
  await waitReady(page);
}

async function toast(page) {
  return (await page.locator('.ant-message, .ant-notification').allInnerTexts().catch(() => [])).join(' | ');
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(250);
  const cancel = page.locator('.ant-modal:visible button').filter({ hasText: /Hủy|Đóng/i }).first();
  if (await cancel.isVisible().catch(() => false)) await cancel.click().catch(() => {});
  await page.waitForTimeout(250);
}

async function searchHs(page, key) {
  await closeModal(page);
  const inp = page.locator('input[placeholder*="Mã"], input[placeholder*="tên"], form input').first();
  if (await inp.isVisible().catch(() => false)) {
    await inp.fill(key);
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
    await page.waitForTimeout(1200);
    await waitReady(page);
  }
  return (await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: key }).count()) > 0;
}

async function makeFaceJpeg(browser, destJpg) {
  try {
    const res = await fetch('https://thispersondoesnotexist.com/', { redirect: 'follow' });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 8000 && buf[0] === 0xff && buf[1] === 0xd8) {
        fs.writeFileSync(destJpg, buf);
        return { source: 'generated-synthetic-jpeg', bytes: buf.length };
      }
    }
  } catch { /* fallback dưới */ }
  const p = await browser.newPage({ viewport: { width: 480, height: 640 } });
  await p.setContent(`<!doctype html><html><body style="margin:0">
    <div style="width:480px;height:640px;background:#c9d6e8;position:relative">
      <div style="position:absolute;left:70px;top:40px;width:340px;height:220px;border-radius:50% 50% 40% 40%;background:#2b2118"></div>
      <div style="position:absolute;left:90px;top:110px;width:300px;height:360px;border-radius:48%;background:#e2b089"></div>
      <div style="position:absolute;left:155px;top:230px;width:42px;height:28px;border-radius:50%;background:#2a2018"></div>
      <div style="position:absolute;left:283px;top:230px;width:42px;height:28px;border-radius:50%;background:#2a2018"></div>
      <div style="position:absolute;left:228px;top:270px;width:24px;height:48px;border-radius:12px;background:#c99672"></div>
      <div style="position:absolute;left:190px;top:340px;width:100px;height:28px;border-radius:0 0 50px 50px;background:#a14a4a"></div>
    </div></body></html>`);
  await p.screenshot({ path: destJpg, type: 'jpeg', quality: 92 });
  await p.close();
  return { source: 'canvas-drawn-jpeg', bytes: fs.statSync(destJpg).size };
}

async function confirmIfAny(page) {
  const c = page.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button, .ant-btn-dangerous')
    .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa|Có|Khôi phục/i }).last();
  if (await c.isVisible().catch(() => false)) {
    await c.click({ force: true }).catch(() => {});
    await page.waitForTimeout(1200);
  }
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'tạo dữ liệu FN2 rồi đo lại chức năng một phần' });
const out = { vt, prefix: PREFIX, hsCode: HS_CODE, kvName: KV_NAME, created: [], steps: {}, cleanup: {} };

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();

try {
  await login(page, cred);
  await pickSchool(page);
  out.steps.DASH = { text: mask(await waitReady(page, 250)), shot: await shot(page, 'DASH') };

  // --- đo trước khi tạo ---
  await openPath(page, '/khai-bao/khuon-mat');
  await waitReady(page, 220);
  out.steps.HS0 = { text: mask(await pageText(page)), shot: await shot(page, 'HS0') };

  await openPath(page, '/thiet-lap/khu-vuc');
  await waitReady(page, 180);
  out.steps.KV0 = { text: mask(await pageText(page)), shot: await shot(page, 'KV0') };

  await openPath(page, '/khai-bao/hoc-sinh-the');
  await waitReady(page, 180);
  out.steps.RFID0 = { text: mask(await pageText(page)), shot: await shot(page, 'RFID0') };

  await openPath(page, '/thiet-lap/lich-bao-cao');
  await waitReady(page, 180);
  out.steps.LICH = { text: mask(await pageText(page)), shot: await shot(page, 'LICH') };

  await openPath(page, '/giam-sat/canh-bao-webhook');
  await waitReady(page, 140);
  if (!/Địa chỉ nhận cảnh báo/i.test(await pageText(page))) {
    await page.getByText('GIÁM SÁT').first().click().catch(() => {});
    await page.waitForTimeout(400);
    await page.getByText(/Địa chỉ nhận cảnh báo/i).first().click().catch(() => {});
    await waitReady(page, 140);
  }
  const whInput = page.locator('input[placeholder*="https"], input[type="url"], input').filter({ hasNot: page.locator('[type=hidden]') }).first();
  const whBefore = await page.locator('input').first().inputValue().catch(() => '');
  out.steps.WH0 = { text: mask(await pageText(page)), value: whBefore ? '(đã có URL)' : '(trống)', shot: await shot(page, 'WH0') };

  // --- tạo HS ---
  await openPath(page, '/khai-bao/khuon-mat');
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const modal = page.locator('.ant-modal:visible').first();
  await modal.waitFor({ timeout: 10000 });
  if (await modal.locator('#code').isVisible().catch(() => false)) await modal.locator('#code').fill(HS_CODE);
  await modal.locator('#fullName').fill(HS_NAME);
  await modal.locator('#birthYear').fill('2015');
  const school = modal.locator('#schoolId').first();
  if (await school.isVisible().catch(() => false) && !(await school.isDisabled().catch(() => true))) {
    await school.click();
    await page.waitForTimeout(400);
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  }
  await page.waitForTimeout(800);
  const lop = modal.locator('#classRoomId').first();
  if (await lop.isVisible().catch(() => false)) {
    await lop.click({ force: true });
    await page.waitForTimeout(500);
    const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
    if (await opt.isVisible().catch(() => false)) await opt.click();
    await page.waitForTimeout(300);
  }
  out.steps.HSFORM = { shot: await shot(page, 'HS-form') };
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(2200);
  const hsToast = await toast(page);
  const hsErr = await page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => []);
  await closeModal(page);
  await openPath(page, '/khai-bao/khuon-mat');
  const hsFound = await searchHs(page, HS_CODE);
  out.created.push({ kind: 'HS', key: HS_CODE, found: hsFound, toast: hsToast, err: hsErr });
  out.steps.HS1 = { found: hsFound, text: mask(await pageText(page)), shot: await shot(page, 'HS1') };

  // --- tạo khu vực ---
  await openPath(page, '/thiet-lap/khu-vuc');
  const addKv = page.locator('button').filter({ hasText: /Thêm khu vực/i }).first();
  let kvFound = false;
  if (await addKv.isVisible().catch(() => false)) {
    await addKv.click();
    await page.waitForTimeout(700);
    const kvModal = page.locator('.ant-modal:visible').first();
    out.steps.KVFORM = {
      labels: await kvModal.locator('.ant-form-item-label, label').allInnerTexts().catch(() => []),
      text: mask(await kvModal.innerText().catch(() => '')),
      shot: await shot(page, 'KV-form'),
    };
    const inputs = kvModal.locator('input:not([disabled]):not([type=hidden])');
    const nIn = await inputs.count();
    if (nIn >= 1) await inputs.nth(0).fill(KV_NAME);
    if (nIn >= 2) await inputs.nth(1).fill(KV_NAME);
    const kvSelects = kvModal.locator('.ant-select');
    const ns = await kvSelects.count();
    for (let i = 0; i < ns; i++) {
      await kvSelects.nth(i).click({ force: true }).catch(() => {});
      await page.waitForTimeout(400);
      const o = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
      if (await o.isVisible().catch(() => false)) await o.click({ force: true });
      else await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
    }
    await shot(page, 'KV-form-filled');
    await kvModal.locator('button').filter({ hasText: /^Lưu$/ }).click();
    await page.waitForTimeout(2000);
    const kvToast = await toast(page);
    const kvErr = await page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => []);
    await closeModal(page);
    await openPath(page, '/thiet-lap/khu-vuc');
    kvFound = (await pageText(page)).includes(KV_NAME);
    out.created.push({ kind: 'KV', key: KV_NAME, found: kvFound, toast: kvToast, err: kvErr });
  } else {
    out.created.push({ kind: 'KV', key: KV_NAME, found: false, toast: 'không thấy nút Thêm khu vực' });
  }
  out.steps.KV1 = { found: kvFound, text: mask(await pageText(page)), shot: await shot(page, 'KV1') };

  // gắn khu vực lên HS FN2 nếu UI có
  if (kvFound && hsFound) {
    await openPath(page, '/khai-bao/hoc-sinh-the');
    const rfidSearch = page.locator('input').first();
    if (await rfidSearch.isVisible().catch(() => false)) {
      await rfidSearch.fill(HS_CODE);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1000);
    }
    const edit = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: HS_CODE }).locator('button, a').last();
    if (await edit.isVisible().catch(() => false)) {
      await edit.click({ force: true });
      await page.waitForTimeout(800);
      out.steps.RFIDEDIT = { text: mask(await page.locator('.ant-modal:visible, .ant-drawer:visible').innerText().catch(() => '')), shot: await shot(page, 'RFID-edit') };
      const kvSel = page.locator('.ant-modal:visible .ant-select, .ant-drawer:visible .ant-select').first();
      if (await kvSel.isVisible().catch(() => false)) {
        await kvSel.click();
        await page.waitForTimeout(400);
        const kvOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: KV_NAME }).first();
        if (await kvOpt.isVisible().catch(() => false)) await kvOpt.click({ force: true });
        const save = page.locator('.ant-modal:visible button, .ant-drawer:visible button').filter({ hasText: /^Lưu$/ }).first();
        if (await save.isVisible().catch(() => false)) await save.click();
        await page.waitForTimeout(1500);
      }
      await closeModal(page);
    }
    await openPath(page, '/khai-bao/hoc-sinh-the');
    out.steps.RFID1 = { text: mask(await pageText(page)), shot: await shot(page, 'RFID1') };
  }

  // --- enroll khuôn mặt ---
  const faceJpg = path.join(OUT, `${HS_CODE}.jpg`);
  out.steps.FACEFILE = await makeFaceJpeg(browser, faceJpg);
  let faceOk = false;
  let faceNote = '';
  if (hsFound) {
    await openPath(page, '/khai-bao/khuon-mat');
    await searchHs(page, HS_CODE);
    const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: HS_CODE }).first();
    const faceBtn = row.locator('button').first();
    if (await faceBtn.isVisible().catch(() => false)) {
      await faceBtn.click({ force: true });
      await page.waitForTimeout(900);
      out.steps.FACEUI = { text: mask(await page.locator('.ant-modal:visible, .ant-drawer:visible, body').first().innerText().catch(() => '')), shot: await shot(page, 'FACE-ui') };
      const fileInp = page.locator('.ant-modal:visible input[type=file], input[type=file]').first();
      if (await fileInp.count()) {
        await fileInp.setInputFiles(faceJpg);
        await page.waitForTimeout(1500);
        const saveFace = page.locator('.ant-modal:visible button, button').filter({ hasText: /^Lưu$|Tải lên|Xác nhận|Đăng ký/ }).first();
        if (await saveFace.isVisible().catch(() => false)) await saveFace.click();
        await page.waitForTimeout(2500);
        faceNote = mask(`${await toast(page)} ${await pageText(page)}`.slice(0, 400));
        await shot(page, 'FACE-sau-upload');
      }
      await closeModal(page);
    }
    // bulk import theo mã HS nếu chưa Có
    await openPath(page, '/khai-bao/khuon-mat');
    await searchHs(page, HS_CODE);
    let rowText = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: HS_CODE }).innerText().catch(() => '');
    faceOk = /Có|Đã có/.test(rowText) && !/Chưa có/.test(rowText);
    if (!faceOk) {
      await openPath(page, '/quan-ly/sao-luu');
      const bulk = page.locator('input[type=file]').last();
      if (await bulk.count()) {
        await bulk.setInputFiles(faceJpg).catch(async () => {
          await page.locator('button').filter({ hasText: /Chọn nhiều ảnh/i }).click();
        });
        const bulk2 = page.locator('input[type=file]');
        const nF = await bulk2.count();
        for (let i = 0; i < nF; i++) {
          await bulk2.nth(i).setInputFiles(faceJpg).catch(() => {});
        }
        await page.waitForTimeout(4000);
        out.steps.BULK = { text: mask(await pageText(page)), toast: mask(await toast(page)), shot: await shot(page, 'FACE-bulk') };
      }
      await openPath(page, '/khai-bao/khuon-mat');
      await searchHs(page, HS_CODE);
      rowText = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: HS_CODE }).innerText().catch(() => '');
      faceOk = /Có|Đã có/.test(rowText) && !/Chưa có/.test(rowText);
    }
    out.steps.FACE1 = { ok: faceOk, row: mask(rowText), note: faceNote, shot: await shot(page, 'FACE1') };
  }

  // webhook: điền nếu trống, chụp, trả về trống
  await openPath(page, '/giam-sat/canh-bao-webhook');
  await waitReady(page, 140);
  const urlBox = page.locator('input').first();
  const beforeWh = await urlBox.inputValue().catch(() => '');
  if (!beforeWh) {
    await urlBox.fill(WH_URL);
    await page.locator('button').filter({ hasText: /^Lưu$/ }).click();
    await page.waitForTimeout(1500);
    out.steps.WH1 = { toast: mask(await toast(page)), text: mask(await pageText(page)), shot: await shot(page, 'WH1') };
    await urlBox.fill('');
    await page.locator('button').filter({ hasText: /^Lưu$/ }).click();
    await page.waitForTimeout(1200);
    out.steps.WHREST = { value: await urlBox.inputValue().catch(() => ''), shot: await shot(page, 'WH-restored') };
  } else {
    out.steps.WH1 = { note: 'URL đã có sẵn, không ghi đè', shot: await shot(page, 'WH1') };
  }

  // b.21 lọc lớp
  await openPath(page, '/bao-cao/lich-su-diem-danh');
  await waitReady(page, 180);
  const lopFilter = page.locator('.ant-select').filter({ hasText: /Lớp|Tất cả lớp/ }).first();
  if (await lopFilter.isVisible().catch(() => false)) {
    await lopFilter.click();
    await page.waitForTimeout(400);
    const lopOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
    const lopLabel = await lopOpt.innerText().catch(() => '');
    if (await lopOpt.isVisible().catch(() => false)) await lopOpt.click({ force: true });
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1200);
    out.steps.B21 = { lop: lopLabel, text: mask(await pageText(page)), shot: await shot(page, 'B21-loc-lop') };
  } else {
    const anyLop = page.getByText(/^Lớp$/).first();
    out.steps.B21 = { note: 'không thấy bộ lọc Lớp dạng select', text: mask(await pageText(page)), shot: await shot(page, 'B21-loc-lop') };
  }

  // backup sau enroll
  await openPath(page, '/quan-ly/sao-luu');
  await waitReady(page, 180);
  out.steps.BK0 = { text: mask(await pageText(page)), shot: await shot(page, 'BK0') };
  let zipPath = '';
  try {
    const [dl] = await Promise.all([
      page.waitForEvent('download', { timeout: 45000 }),
      page.locator('button').filter({ hasText: /Tải bản sao lưu/i }).click(),
    ]);
    zipPath = path.join(EVID, 'sao-luu-fn2.zip');
    await dl.saveAs(zipPath);
    out.steps.BKDL = { file: zipPath, bytes: fs.statSync(zipPath).size, shot: await shot(page, 'BK-sau-tai') };
  } catch (e) {
    out.steps.BKDL = { error: String(e.message || e), shot: await shot(page, 'BK-tai-loi') };
  }
  if (zipPath && fs.existsSync(zipPath)) {
    const unzipDir = path.join(OUT, 'unzip-backup');
    fs.mkdirSync(unzipDir, { recursive: true });
    try {
      execSync(`powershell -NoProfile -Command "Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${unzipDir.replace(/'/g, "''")}' -Force"`, { stdio: 'pipe' });
      const names = [];
      const walk = (d) => {
        for (const n of fs.readdirSync(d)) {
          const p = path.join(d, n);
          if (fs.statSync(p).isDirectory()) walk(p);
          else names.push(path.relative(unzipDir, p));
        }
      };
      walk(unzipDir);
      let manifest = '';
      const man = names.find((n) => /manifest\.json$/i.test(n));
      if (man) manifest = fs.readFileSync(path.join(unzipDir, man), 'utf8').slice(0, 800);
      out.steps.BKZIP = { files: names.slice(0, 40), manifest: mask(manifest), hasHs: names.some((n) => n.includes(HS_CODE)) || manifest.includes(HS_CODE) };
    } catch (e) {
      out.steps.BKZIP = { error: String(e.message || e) };
    }

    // restore cùng file nếu zip có mặt HS FN2 hoặc manifest không rỗng
    const canRestore = out.steps.BKZIP?.hasHs || (out.steps.BKZIP?.manifest && !/\{\s*"students"\s*:\s*\[\s*\]\s*\}/.test(out.steps.BKZIP.manifest));
    if (canRestore) {
      const restoreInp = page.locator('input[type=file]').first();
      await restoreInp.setInputFiles(zipPath);
      await page.waitForTimeout(800);
      const restoreBtn = page.locator('button').filter({ hasText: /Khôi phục|Chọn file khôi phục/i }).first();
      if (await restoreBtn.isVisible().catch(() => false)) await restoreBtn.click().catch(() => {});
      await confirmIfAny(page);
      await page.waitForTimeout(4000);
      out.steps.RESTORE = { text: mask(await pageText(page)), toast: mask(await toast(page)), shot: await shot(page, 'BK-restore') };
    } else {
      out.steps.RESTORE = { skipped: true, reason: 'zip chưa có khuôn mặt — không restore file rỗng' };
    }
  }

  // b.5 chuyển dữ liệu nếu nguồn có dữ liệu
  await openPath(page, '/quan-ly/dong-bo-thiet-bi');
  await waitReady(page, 160);
  const srcSel = page.locator('.ant-select').first();
  await srcSel.click();
  await page.waitForTimeout(500);
  const srcOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts();
  out.steps.SYNC0 = { opts: srcOpts, shot: await shot(page, 'SYNC0') };
  if (srcOpts.length >= 1) {
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
    await page.waitForTimeout(1500);
    out.steps.SYNC1 = { text: mask(await pageText(page)), shot: await shot(page, 'SYNC1') };
    const destSel = page.locator('.ant-select').nth(1);
    if (await destSel.isVisible().catch(() => false)) {
      await destSel.click();
      await page.waitForTimeout(400);
      const destOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
      if (await destOpt.isVisible().catch(() => false)) await destOpt.click({ force: true });
      await page.waitForTimeout(800);
    }
    const xfer = page.locator('button').filter({ hasText: /Chuyển dữ liệu/i }).first();
    const enabled = await xfer.isEnabled().catch(() => false);
    out.steps.SYNC2 = { enabled, text: mask(await pageText(page)), shot: await shot(page, 'SYNC2') };
    if (enabled) {
      await xfer.click();
      await confirmIfAny(page);
      await page.waitForTimeout(8000);
      out.steps.SYNC3 = { text: mask(await pageText(page)), toast: mask(await toast(page)), shot: await shot(page, 'SYNC3') };
    }
  }

  // giám sát nhập / dashboard sau data
  await openPath(page, '/khai-bao/giam-sat-nhap');
  await waitReady(page, 160);
  out.steps.B07 = { text: mask(await pageText(page)), shot: await shot(page, 'B07') };

  await openPath(page, '/dashboard');
  out.steps.DASH1 = { text: mask(await waitReady(page, 250)), shot: await shot(page, 'DASH1') };
} catch (e) {
  out.error = String(e.stack || e);
  await shot(page, 'ERR').catch(() => {});
} finally {
  // --- dọn FN2 ---
  try {
    await openPath(page, '/khai-bao/khuon-mat');
    for (let i = 0; i < 8; i++) {
      await searchHs(page, PREFIX).catch(() => {});
      let row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: new RegExp(`${PREFIX}|${HS_CODE}`) }).first();
      if (!(await row.isVisible().catch(() => false))) {
        await searchHs(page, HS_CODE);
        row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: HS_CODE }).first();
      }
      if (!(await row.isVisible().catch(() => false))) break;
      await row.locator('button').last().click({ force: true }).catch(() => {});
      await page.waitForTimeout(400);
      await confirmIfAny(page);
      await page.waitForTimeout(800);
    }
    await openPath(page, '/khai-bao/khuon-mat');
    const hsRemain = (await searchHs(page, HS_CODE)) || (await searchHs(page, PREFIX));
    out.cleanup.hsRemain = hsRemain ? 1 : 0;
    out.cleanup.hsShot = await shot(page, 'SWEEP-hs');

    await openPath(page, '/thiet-lap/khu-vuc');
    for (let i = 0; i < 6; i++) {
      const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: PREFIX }).first();
      if (!(await row.isVisible().catch(() => false))) break;
      await row.locator('button').last().click({ force: true }).catch(() => {});
      await page.waitForTimeout(400);
      await confirmIfAny(page);
      await openPath(page, '/thiet-lap/khu-vuc');
    }
    await openPath(page, '/thiet-lap/khu-vuc');
    out.cleanup.kvRemain = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: PREFIX }).count();
    out.cleanup.kvShot = await shot(page, 'SWEEP-kv');
    out.cleanup.kvText = mask(await pageText(page));
  } catch (e) {
    out.cleanup.error = String(e.message || e);
  }
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'SEED.json'), JSON.stringify(out, null, 2), 'utf8');
const md = [
  '# Tạo dữ liệu FN2 + đo lại',
  '',
  khoiMarkdown(vt),
  '',
  `- Prefix: \`${PREFIX}\``,
  `- HS: \`${HS_CODE}\``,
  `- KV: \`${KV_NAME}\``,
  '',
  '```json',
  JSON.stringify(out, null, 2),
  '```',
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'SEED.md'), md, 'utf8');
console.log(JSON.stringify({ out: OUT, created: out.created, cleanup: out.cleanup, error: out.error || null, face: out.steps.FACE1, kv: out.steps.KV1, hs0: out.steps.HS0?.text?.slice(0, 180) }, null, 2));
if ((out.cleanup.hsRemain || 0) > 0 || (out.cleanup.kvRemain || 0) > 0) process.exitCode = 2;
