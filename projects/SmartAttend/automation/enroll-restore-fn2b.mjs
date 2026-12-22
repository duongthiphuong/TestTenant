/**
 * Enroll khuôn mặt trên HS FN2 còn sót, sao lưu/khôi phục, lọc lớp đúng ô «Lớp».
 * Không chuyển dữ liệu máy. Dọn FN2 ở cuối.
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
const EXISTING = 'FN2HS31553648';
const RUN_ID = `fn-enroll-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
async function waitHas(page, re, extra = 1200) {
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
  await page.waitForTimeout(1000);
}
async function confirmDelete(page) {
  const btn = page.locator('.ant-popconfirm:visible button, .ant-modal:visible button, .ant-popover:visible button')
    .filter({ hasText: /Xóa|Đồng ý|Xác nhận|OK/i }).last();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click({ force: true });
    await page.waitForTimeout(1200);
    return true;
  }
  return false;
}
async function searchHs(page, q) {
  await gotoSafe(page, `${BASE}/khai-bao/khuon-mat`);
  await waitHas(page, /Học sinh|Tổng|Thêm mới/);
  await pickSchool(page);
  await waitHas(page, /Thêm mới/);
  await page.locator('input[placeholder*="Mã"]').first().fill(q);
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
  await page.waitForTimeout(1200);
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
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'enroll mặt FN2 + restore + lọc lớp' });
const out = { vt, hsCode: EXISTING, steps: {}, cleanup: {}, net: [] };
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, acceptDownloads: true })).newPage();
page.on('response', (res) => {
  const u = res.url();
  if (/face|archive|restore|backup|upload|khuon/i.test(u) && /\/api\//i.test(u)) {
    out.net.push({ status: res.status(), url: u.replace(/[?#].*$/, '').slice(-200) });
  }
});

let hsCode = EXISTING;
try {
  await login(page, cred);
  await pickSchool(page);

  await searchHs(page, PREFIX);
  const leftover = await page.locator('.ant-table-tbody tr').filter({ hasText: /FN2HS/ }).first();
  if (await leftover.isVisible().catch(() => false)) {
    const row0 = await leftover.innerText();
    const m = row0.match(/FN2HS\d+/);
    if (m) hsCode = m[0];
    out.hsCode = hsCode;
    out.steps.LEFTOVER = { row: mask(row0), shot: await shot(page, 'LEFTOVER') };
  } else {
    throw new Error('Không còn HS FN2 để enroll — cần tạo lại');
  }

  const faceJpg = path.join(OUT, `${hsCode}.jpg`);
  const res = await fetch('https://i.pravatar.cc/480');
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(faceJpg, buf);
  out.steps.FACEFILE = { bytes: buf.length, jpeg: buf[0] === 0xff && buf[1] === 0xd8 };

  await searchHs(page, hsCode);
  const row = page.locator('.ant-table-tbody tr').filter({ hasText: hsCode }).first();
  const btns = await row.locator('button').evaluateAll((els) => els.map((e, i) => ({
    i,
    aria: e.getAttribute('aria-label'),
    title: e.getAttribute('title'),
    text: (e.innerText || '').trim(),
  })));
  out.steps.ROWBTNS = btns;
  await row.locator('button').first().click({ force: true });
  await page.waitForTimeout(1000);
  out.steps.FACEUI = { text: mask(await pageText(page)), shot: await shot(page, 'FACE-ui') };
  const modal = page.locator('.ant-modal:visible').first();
  const fileInp = modal.locator('input[type=file]').first();
  out.steps.FACEMODALOPEN = {
    visible: await modal.isVisible().catch(() => false),
    fileCount: await modal.locator('input[type=file]').count(),
  };
  if (await fileInp.count()) {
    await fileInp.setInputFiles(faceJpg);
    await page.waitForTimeout(1500);
    out.steps.FACECHON = { text: mask(await pageText(page)), shot: await shot(page, 'FACE-chon') };
    const dung = page.locator('button').filter({ hasText: /Dùng ảnh này/i }).last();
    await dung.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    if (await dung.isVisible().catch(() => false)) {
      await dung.click();
      await page.waitForTimeout(1200);
    }
    out.steps.FACECROP = { text: mask(await pageText(page)), shot: await shot(page, 'FACE-crop') };
    const luu = page.locator('.ant-modal:visible').filter({ hasText: /Gắn ảnh khuôn mặt|Khuôn mặt/ }).locator('button').filter({ hasText: /^Lưu$/ }).last();
    if (await luu.isVisible().catch(() => false)) await luu.click();
    else await page.locator('.ant-modal:visible button').filter({ hasText: /^Lưu$/ }).last().click();
    await page.waitForTimeout(5000);
    out.steps.FACELUU = {
      toast: mask((await page.locator('.ant-message').allInnerTexts().catch(() => [])).join(' | ')),
      text: mask(await pageText(page)),
      shot: await shot(page, 'FACE-luu'),
    };
  }
  await page.keyboard.press('Escape').catch(() => {});
  const faceText = await searchHs(page, hsCode);
  out.steps.FACE = {
    row: mask(await page.locator('.ant-table-tbody tr').filter({ hasText: hsCode }).innerText().catch(() => '')),
    text: mask(faceText),
    shot: await shot(page, 'FACE'),
  };

  await gotoSafe(page, `${BASE}/quan-ly/sao-luu`);
  await waitHas(page, /Tải bản sao lưu|Chọn file khôi phục/);
  await pickSchool(page);
  await waitHas(page, /Chọn file khôi phục/);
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
    hasHs: names.some((n) => n.includes(hsCode)) || manifest.includes(hsCode),
    manifest: mask(manifest.slice(0, 800)),
    shot: await shot(page, 'BK'),
  };

  if (out.steps.BK.hasHs) {
    const zipInput = page.locator('input[type=file][accept=".zip"]').first();
    const net0 = out.net.length;
    await zipInput.setInputFiles(zipPath);
    await page.waitForTimeout(2000);
    out.steps.RESTORE1 = {
      files: await zipInput.evaluate((e) => [...(e.files || [])].map((f) => f.name)),
      text: mask(await pageText(page)),
      toast: mask((await page.locator('.ant-message, .ant-notification, .ant-modal').allInnerTexts().catch(() => [])).join(' | ')),
      shot: await shot(page, 'RESTORE-1'),
    };
    const khoi = page.locator('button').filter({ hasText: /^Khôi phục$/i }).first();
    if (await khoi.isVisible().catch(() => false)) await khoi.click();
    await confirmDelete(page);
    await page.waitForTimeout(12000);
    out.steps.RESTORE2 = {
      toast: mask((await page.locator('.ant-message, .ant-notification').allInnerTexts().catch(() => [])).join(' | ')),
      text: mask(await pageText(page)),
      net: out.net.slice(net0),
      shot: await shot(page, 'RESTORE-2'),
    };
  } else {
    out.steps.RESTORE2 = { skipped: true, reason: 'zip chưa có mã HS FN2' };
  }

  out.steps.AFTER = {
    row: mask((await searchHs(page, hsCode), await page.locator('.ant-table-tbody tr').filter({ hasText: hsCode }).innerText().catch(() => ''))),
    shot: await shot(page, 'HS-sau-restore'),
  };

  await gotoSafe(page, `${BASE}/bao-cao/diem-danh`);
  await waitHas(page, /Lịch sử điểm danh/);
  await pickSchool(page);
  await waitHas(page, /Lịch sử điểm danh/);
  out.steps.B21a = { shot: await shot(page, 'B21-truoc') };
  await page.locator('.ant-select-selection-placeholder').filter({ hasText: /^Lớp$/ }).click();
  await page.waitForTimeout(700);
  const lopOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
  out.steps.B21drop = { opts: lopOpts, shot: await shot(page, 'B21-dropdown') };
  if (lopOpts.length && !lopOpts.includes('Mã học sinh')) {
    const pref = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Lớp học của Trang/ }).first();
    if (await pref.isVisible().catch(() => false)) await pref.click();
    else await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
  }
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
  await waitHas(page, /Lịch sử điểm danh/);
  out.steps.B21 = { opts: lopOpts, text: mask(await pageText(page)), shot: await shot(page, 'B21-sau') };
} catch (e) {
  out.error = String(e.stack || e);
  await shot(page, 'ERR').catch(() => {});
} finally {
  try {
    await searchHs(page, PREFIX);
    for (let i = 0; i < 6; i++) {
      const row = page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).first();
      if (!(await row.isVisible().catch(() => false))) break;
      await row.locator('button').last().click({ force: true });
      await page.waitForTimeout(400);
      await confirmDelete(page);
      await searchHs(page, PREFIX);
    }
    await searchHs(page, PREFIX);
    out.cleanup.hsRemain = await page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).count();
    out.cleanup.hsShot = await shot(page, 'SWEEP-hs');
    out.cleanup.hsText = mask(await pageText(page));
  } catch (e) {
    out.cleanup.error = String(e.message || e);
  }
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'ENROLL.json'), JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(OUT, 'ENROLL.md'), `# Enroll + restore FN2\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify(out, null, 2)}\n\`\`\`\n`);
console.log(JSON.stringify({
  out: OUT,
  error: out.error || null,
  leftover: out.steps.LEFTOVER,
  facefile: out.steps.FACEFILE,
  rowbtns: out.steps.ROWBTNS,
  modal: out.steps.FACEMODALOPEN,
  faceluu: out.steps.FACELUU,
  faceRow: out.steps.FACE?.row,
  bk: out.steps.BK,
  restore1: out.steps.RESTORE1,
  restore2: out.steps.RESTORE2,
  after: out.steps.AFTER,
  b21opts: out.steps.B21drop?.opts,
  b21: out.steps.B21?.text?.slice(-220),
  cleanup: out.cleanup,
}, null, 2));
if ((out.cleanup.hsRemain || 0) > 0) process.exitCode = 2;
