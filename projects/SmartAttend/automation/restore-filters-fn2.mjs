/**
 * Tạo HS + khuôn mặt FN2 rồi đo bù b.6 restore / b.7 / b.21 / b.5.
 * Path đúng: lịch sử = /bao-cao/diem-danh. Không chuyển dữ liệu máy. Không gửi reboot/firmware.
 * Dọn QA-AUTOTEST-FN2 ở finally. Không đụng QA-AUTOTEST-CK.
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
const RUN_ID = `fn-restore-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      return;
    } catch (e) {
      if (i === 3) throw e;
      await page.waitForTimeout(800);
    }
  }
}
async function waitApp(page, extraMs = 800) {
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(extraMs);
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
async function openPath(page, p, readyRe) {
  await gotoSafe(page, `${BASE}${p}`);
  await waitApp(page, 400);
  let t = await waitHas(page, readyRe);
  if (!readyRe.test(t) || t.length < 160) {
    await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
    await waitApp(page, 800);
    t = await waitHas(page, readyRe);
  }
  return t;
}
async function login(page, cred) {
  await gotoSafe(page, `${BASE}/dashboard`).catch(() => {});
  await page.waitForTimeout(800);
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await gotoSafe(page, BASE);
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  for (let i = 0; i < 20; i++) {
    const t = await pageText(page);
    if (/Đang hoàn tất đăng nhập/i.test(t) || /auth\/callback/i.test(page.url())) {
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
async function confirmIfAny(page) {
  const btn = page.locator('.ant-popconfirm:visible button, .ant-modal-confirm:visible button, .ant-modal:visible button')
    .filter({ hasText: /Xóa|Đồng ý|Xác nhận|Khôi phục|OK/i }).last();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click({ force: true });
    await page.waitForTimeout(1000);
  }
}
async function toastOf(page) {
  return mask((await page.locator('.ant-message, .ant-notification').allInnerTexts().catch(() => [])).join(' | '));
}
async function searchHs(page, q) {
  await openPath(page, '/khai-bao/khuon-mat', /Học sinh|Tổng|Hiển thị/);
  await pickSchool(page);
  await waitHas(page, /Tổng|Hiển thị|Thêm mới/);
  const inp = page.locator('input[placeholder*="Mã"]').first();
  await inp.fill(q);
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
  await page.waitForTimeout(1200);
  return waitHas(page, new RegExp(`${q}|Không tìm thấy|Tổng`));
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
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'tạo mặt FN2 + restore + lọc lớp' });
const out = { vt, hsCode: HS_CODE, steps: {}, cleanup: {}, net: [] };
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
page.on('response', (res) => {
  const u = res.url();
  if (/face-archive|restore|backup|sao-luu|khuon-mat/i.test(u) && /api|export|import|upload/i.test(u)) {
    out.net.push({ status: res.status(), url: u.replace(/[?#].*$/, '').slice(-180) });
  }
});

try {
  await login(page, cred);
  await pickSchool(page);

  // b.21 — path đúng, không cần dữ liệu mới
  await openPath(page, '/bao-cao/diem-danh', /Lịch sử điểm danh/);
  await pickSchool(page);
  await waitHas(page, /Lịch sử điểm danh/);
  out.steps.B21a = { text: mask(await pageText(page)), shot: await shot(page, 'B21-truoc') };
  const lopSelect = page.locator('.ant-select').filter({ has: page.locator('.ant-select-selection-placeholder', { hasText: /^Lớp$/ }) }).first();
  if (await lopSelect.isVisible().catch(() => false)) await lopSelect.click();
  else await page.getByText(/^Lớp$/, { exact: true }).first().click({ force: true }).catch(() => {});
  await page.waitForTimeout(700);
  out.steps.B21drop = { shot: await shot(page, 'B21-dropdown') };
  const lopOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
  if (lopOpts.length) {
    const pref = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Lớp học của Trang/ }).first();
    if (await pref.isVisible().catch(() => false)) await pref.click();
    else await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
  }
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
  await waitHas(page, /Lịch sử điểm danh/);
  out.steps.B21 = { opts: lopOpts, text: mask(await pageText(page)), shot: await shot(page, 'B21-sau') };

  await openPath(page, '/quan-ly/giam-sat-nhap-lieu', /Giám sát nhập/);
  await pickSchool(page);
  await waitHas(page, /Giám sát nhập/);
  out.steps.B07pre = { text: mask(await pageText(page)), shot: await shot(page, 'B07-truoc') };

  await openPath(page, '/quan-ly/dong-bo-thiet-bi', /Đồng bộ giữa thiết bị/);
  await pickSchool(page);
  await waitHas(page, /Đồng bộ giữa thiết bị|Thiết bị nguồn/);
  const headerSchool = mask(await page.locator('.ant-layout-header, header').first().innerText().catch(() => ''));
  const src = page.locator('.ant-select').filter({ hasText: /Chọn thiết bị đang có dữ liệu/i }).first();
  out.steps.SYNC0 = { headerSchool, srcVisible: await src.isVisible().catch(() => false), shot: await shot(page, 'SYNC0') };
  if (await src.isVisible().catch(() => false)) {
    await src.click();
    await page.waitForTimeout(700);
    const srcOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
    out.steps.SYNC0.srcOpts = srcOpts;
    out.steps.SYNC0.shot = await shot(page, 'SYNC0-opts');
    if (srcOpts.length) {
      await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
      await page.waitForTimeout(1200);
      const destCard = page.locator('text=Thiết bị nhận').locator('xpath=ancestor::div[contains(@class,"")]').first();
      const destRow = page.getByText(/ZKTeco - 6283620584/).first();
      if (await destRow.isVisible().catch(() => false)) await destRow.click();
      await page.waitForTimeout(800);
      out.steps.SYNCDEST = { text: mask(await pageText(page)), shot: await shot(page, 'SYNC-dest') };
    }
  }
  const xfer = page.locator('button').filter({ hasText: /Chuyển dữ liệu/i }).first();
  out.steps.SYNC1 = {
    enabled: await xfer.isEnabled().catch(() => false),
    note: 'Không bấm Chuyển dữ liệu — chờ QA',
    text: mask(await pageText(page)),
    shot: await shot(page, 'SYNC1'),
  };

  // tạo HS + khuôn mặt
  await openPath(page, '/khai-bao/khuon-mat', /Học sinh|Thêm mới/);
  await pickSchool(page);
  await waitHas(page, /Thêm mới/);
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const modal = page.locator('.ant-modal:visible').first();
  await modal.locator('#code').fill(HS_CODE);
  await modal.locator('#fullName').fill(HS_NAME);
  await modal.locator('#birthYear').fill('2015');
  await page.waitForTimeout(800);
  const lop = modal.locator('#classRoomId').first();
  await lop.click({ force: true });
  await page.waitForTimeout(600);
  let lopOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
  if (!(await lopOpt.isVisible().catch(() => false))) {
    await modal.getByText(/Chọn lớp/i).first().click({ force: true });
    await page.waitForTimeout(700);
    lopOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
  }
  out.steps.HSLOP = {
    open: await lopOpt.isVisible().catch(() => false),
    opts: await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []),
    shot: await shot(page, 'HS-lop'),
  };
  if (await lopOpt.isVisible().catch(() => false)) await lopOpt.click();
  else throw new Error('Không mở được dropdown Lớp trên form Thêm học sinh');
  await modal.locator('.ant-modal-title, .ant-modal-header').first().click().catch(() => {});
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(2000);
  await page.keyboard.press('Escape').catch(() => {});
  out.steps.HS = { toast: await toastOf(page), text: mask(await searchHs(page, HS_CODE)), shot: await shot(page, 'HS') };

  const faceJpg = path.join(OUT, `${HS_CODE}.jpg`);
  const res = await fetch('https://i.pravatar.cc/480');
  fs.writeFileSync(faceJpg, Buffer.from(await res.arrayBuffer()));
  await searchHs(page, HS_CODE);
  await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).locator('button').first().click({ force: true });
  await page.waitForTimeout(700);
  await page.locator('.ant-modal:visible input[type=file]').first().setInputFiles(faceJpg);
  await page.waitForTimeout(900);
  const dung = page.locator('button').filter({ hasText: /Dùng ảnh này/i }).last();
  if (await dung.isVisible().catch(() => false)) await dung.click();
  await page.waitForTimeout(700);
  await page.locator('.ant-modal:visible button').filter({ hasText: /^Lưu$/ }).last().click();
  await page.waitForTimeout(4000);
  await page.keyboard.press('Escape').catch(() => {});
  const faceText = await searchHs(page, HS_CODE);
  const rowFace = await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).innerText().catch(() => '');
  out.steps.FACE = {
    text: mask(faceText),
    row: mask(rowFace),
    shot: await shot(page, 'FACE'),
  };

  await openPath(page, '/quan-ly/giam-sat-nhap-lieu', /Giám sát nhập/);
  await pickSchool(page);
  await waitHas(page, /Giám sát nhập/);
  out.steps.B07face = { text: mask(await pageText(page)), shot: await shot(page, 'B07-sau-mat') };

  await openPath(page, '/quan-ly/sao-luu', /Tải bản sao lưu|Chọn file khôi phục/);
  await pickSchool(page);
  await waitHas(page, /Chọn file khôi phục/);
  out.steps.FILEINPUTS = await page.locator('input[type=file]').evaluateAll((els) => els.map((e, i) => {
    let n = e;
    let ctx = '';
    for (let k = 0; k < 8 && n; k++) {
      const t = (n.innerText || '').replace(/\s+/g, ' ').trim();
      if (t.length > 8 && t.length < 220) { ctx = t; break; }
      n = n.parentElement;
    }
    return {
      i,
      accept: e.getAttribute('accept'),
      multiple: e.multiple,
      webkitdirectory: e.hasAttribute('webkitdirectory'),
      hidden: e.hidden || getComputedStyle(e).display === 'none',
      ctx,
    };
  }));
  out.steps.BK0 = { shot: await shot(page, 'BK0') };

  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 45000 }),
    page.locator('button').filter({ hasText: /Tải bản sao lưu/i }).click(),
  ]);
  const zipPath = path.join(EVID, 'backup.zip');
  await dl.saveAs(zipPath);
  const unzipDir = path.join(OUT, 'unzip-backup');
  const names = unzipZip(zipPath, unzipDir);
  const manName = names.find((n) => /manifest\.json$/i.test(n));
  const manifest = manName ? fs.readFileSync(path.join(unzipDir, manName), 'utf8') : '';
  out.steps.BK = {
    bytes: fs.statSync(zipPath).size,
    files: names,
    hasHs: names.some((n) => n.includes(HS_CODE)) || manifest.includes(HS_CODE),
    manifest: mask(manifest.slice(0, 800)),
    shot: await shot(page, 'BK'),
  };

  const canRestore = out.steps.BK.hasHs;
  if (canRestore) {
    const restoreIdx = (out.steps.FILEINPUTS || []).findIndex((f) => /Khôi phục|sao lưu đã tải/i.test(f.ctx || '') && !f.webkitdirectory);
    const idx = restoreIdx >= 0 ? restoreIdx : 0;
    const restoreNet0 = out.net.length;
    const chooserP = page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null);
    await page.locator('button').filter({ hasText: /Chọn file khôi phục/i }).click();
    const chooser = await chooserP;
    let attach = { via: null, idx };
    if (chooser) {
      await chooser.setFiles(zipPath);
      attach.via = 'filechooser';
    } else {
      await page.locator('input[type=file]').nth(idx).setInputFiles(zipPath);
      attach.via = 'setInputFiles';
    }
    await page.waitForTimeout(1500);
    attach.filesOnInputs = await page.locator('input[type=file]').evaluateAll((els) => els.map((e) => [...(e.files || [])].map((f) => f.name)));
    attach.shot = await shot(page, 'RESTORE-1');
    attach.text = mask(await pageText(page));
    attach.toast = await toastOf(page);
    out.steps.RESTORE1 = attach;
    await confirmIfAny(page);
    const khoi = page.locator('button').filter({ hasText: /^Khôi phục$/i }).first();
    if (await khoi.isVisible().catch(() => false)) await khoi.click();
    await page.waitForTimeout(12000);
    out.steps.RESTORE2 = {
      toast: await toastOf(page),
      text: mask(await pageText(page)),
      net: out.net.slice(restoreNet0),
      shot: await shot(page, 'RESTORE-2'),
    };
  } else {
    out.steps.RESTORE2 = { skipped: true, reason: 'zip không chứa mã HS FN2 — không restore' };
  }

  const after = await searchHs(page, HS_CODE);
  const afterRow = await page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).innerText().catch(() => '');
  out.steps.AFTERRESTORE = { text: mask(after), row: mask(afterRow), shot: await shot(page, 'HS-sau-restore') };
} catch (e) {
  out.error = String(e.stack || e);
  await shot(page, 'ERR').catch(() => {});
} finally {
  try {
    await searchHs(page, HS_CODE);
    const row = page.locator('.ant-table-tbody tr').filter({ hasText: HS_CODE }).first();
    if (await row.isVisible().catch(() => false)) {
      await row.locator('button').last().click({ force: true });
      await confirmIfAny(page);
      await page.waitForTimeout(1200);
    }
    await searchHs(page, PREFIX);
    out.cleanup.hsRemain = await page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).count();
    out.cleanup.hsShot = await shot(page, 'SWEEP-hs');
    out.cleanup.hsText = mask(await pageText(page));
  } catch (e) {
    out.cleanup.error = String(e.message || e);
    await shot(page, 'SWEEP-err').catch(() => {});
  }
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'RESTORE.json'), JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(OUT, 'RESTORE.md'), `# Restore + lọc + đồng bộ\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify({ error: out.error || null, steps: Object.fromEntries(Object.entries(out.steps).map(([k, v]) => [k, v])), cleanup: out.cleanup }, null, 2)}\n\`\`\`\n`);
console.log(JSON.stringify({
  out: OUT,
  error: out.error || null,
  b21opts: out.steps.B21?.opts,
  b21: out.steps.B21?.text?.slice(-200),
  b07pre: out.steps.B07pre?.text?.slice(-180),
  sync0: out.steps.SYNC0,
  sync1: out.steps.SYNC1,
  hs: out.steps.HS?.text?.slice(-160),
  faceRow: out.steps.FACE?.row,
  b07face: out.steps.B07face?.text?.slice(-180),
  fileInputs: out.steps.FILEINPUTS,
  bk: out.steps.BK,
  restore1: out.steps.RESTORE1,
  restore2: out.steps.RESTORE2,
  afterRow: out.steps.AFTERRESTORE?.row,
  cleanup: out.cleanup,
}, null, 2));
if ((out.cleanup.hsRemain || 0) > 0) process.exitCode = 2;
