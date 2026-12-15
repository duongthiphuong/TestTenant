/**
 * Click từng nhãn submenu (kể cả không có href) — ghi URL thật sau điều hướng.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(__dirname, 'probe-m21-labels-20261215.json');
const SHOT = path.join(__dirname, 'probe-shots');

const KNOWN = new Set([
  '/sgddtlangson/dashboard',
  '/sgddtlangson/thiet-lap/truong',
  '/sgddtlangson/thiet-lap/thiet-bi',
  '/sgddtlangson/thiet-lap/khu-vuc',
  '/sgddtlangson/thiet-lap/lich-bao-cao',
  '/sgddtlangson/khai-bao/khuon-mat',
  '/sgddtlangson/khai-bao/chua-anh-xa',
  '/sgddtlangson/khai-bao/nghi-phep',
  '/sgddtlangson/khai-bao/hoc-sinh-the',
  '/sgddtlangson/giam-sat',
  '/sgddtlangson/giam-sat/truc-tiep',
  '/sgddtlangson/giam-sat/canh-bao-webhook',
  '/sgddtlangson/bao-cao/diem-danh',
  '/sgddtlangson/bao-cao/theo-buoi',
  '/sgddtlangson/bao-cao/hoat-dong-thiet-bi',
  '/sgddtlangson/bao-cao/da-luu',
  '/sgddtlangson/quan-ly/sao-luu',
  '/sgddtlangson/quan-ly/dong-bo-thiet-bi',
  '/sgddtlangson/quan-ly/giam-sat-nhap-lieu',
]);

const TOP = [
  'TỔNG QUAN',
  'DANH MỤC NHÀ TRƯỜNG',
  'HỌC SINH',
  'NHÂN VIÊN',
  'THIẾT BỊ',
  'GIÁM SÁT',
  'BÁO CÁO',
  'KẾT NỐI VÀ ĐỒNG BỘ',
  'QUẢN TRỊ',
  'TRỢ GIÚP',
];

/** Nhãn đã thấy trong probe bodyPreview nhưng chưa có path */
const PRIORITY_LABELS = [
  'Năm học, khối, lớp',
  'Thời gian điểm danh',
  'Lịch học, ngày nghỉ',
  'Thống kê',
  'Trường học',
  'Học sinh',
  'Nghỉ phép, bỏ tiết',
  'Thẻ RFID',
  'Định danh chưa ánh xạ',
  'Giám sát nhập dữ liệu',
  'Sao lưu, khôi phục',
  'Khai báo, cấu hình thiết bị',
  'Khu vực điểm danh',
  'Đồng bộ giữa thiết bị',
  'Giám sát thiết bị',
  'Lịch sử điểm danh',
  'Điểm danh theo buổi',
  'Hoạt động thiết bị',
  'Báo cáo đã lưu',
  'Lập lịch báo cáo',
  'Giám sát sĩ số',
  'Địa chỉ nhận cảnh báo',
];

function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: p[1], pass: p[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForURL(/authserver-qctech/, { timeout: 30000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance\.ddns\.net/, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
}

async function pageInfo(page) {
  return page.evaluate(() => ({
    url: location.href,
    path: location.pathname,
    h1: [...document.querySelectorAll('h1,h2,.ant-page-header-heading-title')]
      .map((e) => e.innerText.trim()).filter(Boolean)[0] || '',
    buttons: [...document.querySelectorAll('button')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 40)
      .filter((t, i, a) => a.indexOf(t) === i)
      .filter((t) => !/TỔNG QUAN|DANH MỤC|HỌC SINH|NHÂN VIÊN|THIẾT BỊ|GIÁM SÁT|BÁO CÁO|KẾT NỐI|QUẢN TRỊ|TRỢ GIÚP/i.test(t))
      .slice(0, 25),
    fields: [...document.querySelectorAll('label, .ant-form-item-label, th')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 40)
      .filter((t, i, a) => a.indexOf(t) === i)
      .slice(0, 30),
    inputs: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')]
      .filter((e) => e.offsetParent !== null).length,
    hasTable: !!document.querySelector('table, .ant-table'),
    preview: (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 280),
  }));
}

async function visibleMenuLabels(page) {
  return page.evaluate((topMenus) => {
    const skip = new Set(topMenus);
    const out = [];
    const sels = [
      '.ant-menu-item',
      '.ant-menu-submenu-title',
      '[role="menuitem"]',
      'aside a',
      'nav a',
      '.ant-layout-sider a',
      '.ant-layout-sider span',
    ];
    for (const sel of sels) {
      document.querySelectorAll(sel).forEach((el) => {
        if (el.offsetParent === null) return;
        const t = (el.innerText || '').replace(/\s+/g, ' ').trim();
        if (!t || t.length > 60) return;
        if (skip.has(t)) return;
        // bỏ KPI / email
        if (/@|Online|Phiên bản|UTC|Phạm vi trường/i.test(t)) return;
        out.push(t);
      });
    }
    return [...new Set(out)];
  }, TOP);
}

async function expandTop(page, label) {
  try {
    const btn = page.getByText(label, { exact: true }).first();
    if (await btn.count() && await btn.isVisible()) {
      await btn.click({ timeout: 3000 });
      await page.waitForTimeout(700);
      return true;
    }
  } catch { /* */ }
  return false;
}

async function clickLabel(page, label) {
  // ưu tiên menuitem / link exact
  const candidates = [
    page.locator('.ant-menu-item, [role="menuitem"], a').filter({ hasText: new RegExp(`^\\s*${escapeRe(label)}\\s*$`) }).first(),
    page.getByRole('menuitem', { name: label, exact: true }).first(),
    page.getByText(label, { exact: true }).first(),
  ];
  for (const loc of candidates) {
    try {
      if (!(await loc.count())) continue;
      if (!(await loc.isVisible())) continue;
      await loc.click({ timeout: 2500 });
      await page.waitForTimeout(1200);
      return true;
    } catch { /* try next */ }
  }
  return false;
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function main() {
  fs.mkdirSync(SHOT, { recursive: true });
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await login(page, user, pass);

  const discoveredLabels = new Set(PRIORITY_LABELS);
  const byPath = new Map();
  const attempts = [];

  for (const top of TOP) {
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const opened = await expandTop(page, top);
    await page.screenshot({
      path: path.join(SHOT, `m21lab-menu-${top.replace(/\s+/g, '_').slice(0, 40)}.png`),
    });
    const labels = await visibleMenuLabels(page);
    labels.forEach((l) => discoveredLabels.add(l));
    attempts.push({ top, opened, labelsAfterExpand: labels });

    // click từng label con vừa thấy
    for (const label of labels) {
      await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' }).catch(() => {});
      await page.waitForTimeout(500);
      await expandTop(page, top);
      await page.waitForTimeout(400);
      const before = page.url();
      const ok = await clickLabel(page, label);
      if (!ok) {
        attempts.push({ top, label, clicked: false });
        continue;
      }
      // có thể cần click thêm nếu chỉ bung submenu
      await page.waitForTimeout(600);
      let info = await pageInfo(page);
      // nếu URL chưa đổi, thử click lại label (leaf)
      if (info.url === before || info.path.endsWith('/dashboard')) {
        await clickLabel(page, label);
        await page.waitForTimeout(800);
        info = await pageInfo(page);
      }
      const known = KNOWN.has(info.path);
      const safe = (info.h1 || label).replace(/[^\w\u00C0-\u1EF9]+/gi, '_').slice(0, 40);
      const shot = `m21lab-${byPath.size}-${safe}.png`;
      await page.screenshot({ path: path.join(SHOT, shot) });
      const row = {
        top,
        label,
        clicked: true,
        ...info,
        known,
        newScreen: !known && !info.path.endsWith('/dashboard'),
        shot,
      };
      attempts.push({ top, label, clicked: true, path: info.path, h1: info.h1, newScreen: row.newScreen });
      if (!byPath.has(info.path) || row.newScreen) {
        byPath.set(info.path, row);
      }
    }
  }

  // Quét lại PRIORITY chưa có trong byPath theo h1/label
  for (const label of PRIORITY_LABELS) {
    const hit = [...byPath.values()].some((r) => r.label === label || r.h1 === label);
    if (hit) continue;
    for (const top of TOP) {
      await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' }).catch(() => {});
      await page.waitForTimeout(400);
      await expandTop(page, top);
      const ok = await clickLabel(page, label);
      if (!ok) continue;
      await page.waitForTimeout(1000);
      const info = await pageInfo(page);
      if (info.path.endsWith('/dashboard')) continue;
      const known = KNOWN.has(info.path);
      const safe = (info.h1 || label).replace(/[^\w\u00C0-\u1EF9]+/gi, '_').slice(0, 40);
      const shot = `m21lab-prio-${byPath.size}-${safe}.png`;
      await page.screenshot({ path: path.join(SHOT, shot) });
      byPath.set(info.path, {
        top,
        label,
        clicked: true,
        ...info,
        known,
        newScreen: !known,
        shot,
        viaPriority: true,
      });
      break;
    }
  }

  const screens = [...byPath.values()];
  const neu = screens.filter((s) => s.newScreen);
  const report = {
    probedAt: new Date().toISOString(),
    discoveredLabelCount: discoveredLabels.size,
    discoveredLabels: [...discoveredLabels].sort(),
    totalUniquePaths: screens.length,
    knownCount: screens.filter((s) => s.known).length,
    newCount: neu.length,
    newScreens: neu.map((s) => ({
      label: s.label,
      h1: s.h1,
      path: s.path,
      top: s.top,
      buttons: s.buttons,
      fields: s.fields,
      inputs: s.inputs,
      hasTable: s.hasTable,
      shot: s.shot,
      preview: s.preview,
    })),
    allScreens: screens.map((s) => ({
      label: s.label,
      h1: s.h1,
      path: s.path,
      known: s.known,
      newScreen: s.newScreen,
      buttons: s.buttons,
      top: s.top,
    })),
    menuExpands: attempts.filter((a) => a.labelsAfterExpand),
  };
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({
    out: OUT,
    discoveredLabelCount: report.discoveredLabelCount,
    totalUniquePaths: report.totalUniquePaths,
    newCount: report.newCount,
    newScreens: report.newScreens.map((s) => ({ label: s.label, h1: s.h1, path: s.path, buttons: s.buttons })),
    discoveredLabels: report.discoveredLabels,
  }, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
