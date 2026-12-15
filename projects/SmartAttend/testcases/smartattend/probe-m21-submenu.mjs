/**
 * Bung sidebar NHÂN VIÊN / QUẢN TRỊ / DANH MỤC / … — ghi path còn thiếu.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(__dirname, 'probe-m21-20261215.json');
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

async function collectAllLinks(page) {
  return page.evaluate(() => {
    const items = [];
    document.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href') || '';
      const text = (a.innerText || a.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      if (!href || href === '#') return;
      items.push({ text, href });
    });
    return items;
  });
}

async function pageInfo(page) {
  return page.evaluate(() => ({
    url: location.href,
    path: location.pathname,
    h1: [...document.querySelectorAll('h1,h2,.ant-page-header-heading-title')]
      .map((e) => e.innerText.trim()).filter(Boolean)[0] || '',
    buttons: [...document.querySelectorAll('button')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 40 && !/TỔNG QUAN|DANH MỤC|HỌC SINH|NHÂN VIÊN|THIẾT BỊ|GIÁM SÁT|BÁO CÁO|KẾT NỐI|QUẢN TRỊ|TRỢ GIÚP/i.test(t))
      .filter((t, i, a) => a.indexOf(t) === i)
      .slice(0, 20),
    inputs: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')]
      .filter((e) => e.offsetParent !== null).length,
    hasTable: !!document.querySelector('table, .ant-table'),
    preview: (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200),
  }));
}

async function main() {
  fs.mkdirSync(SHOT, { recursive: true });
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await login(page, user, pass);

  const topMenus = [
    'TỔNG QUAN', 'DANH MỤC NHÀ TRƯỜNG', 'HỌC SINH', 'NHÂN VIÊN',
    'THIẾT BỊ', 'GIÁM SÁT', 'BÁO CÁO', 'KẾT NỐI VÀ ĐỒNG BỘ', 'QUẢN TRỊ', 'TRỢ GIÚP',
  ];

  const allHrefs = new Map();

  for (const label of topMenus) {
    try {
      const btn = page.getByText(label, { exact: true }).first();
      if (await btn.count() && await btn.isVisible()) {
        await btn.click({ timeout: 3000 });
        await page.waitForTimeout(800);
        await page.screenshot({ path: path.join(SHOT, `m21-${label.replace(/\s+/g, '_')}.png`) });
      }
    } catch { /* */ }

    // click nested items that appeared
    for (let round = 0; round < 3; round++) {
      const links = await collectAllLinks(page);
      for (const l of links) {
        let pathname = l.href;
        try {
          pathname = new URL(l.href, BASE).pathname;
        } catch { /* */ }
        if (!pathname.includes('sgddtlangson')) continue;
        if (!allHrefs.has(pathname)) {
          allHrefs.set(pathname, { text: l.text, href: l.href, fromMenu: label });
        }
      }
      // click visible child texts
      const children = page.locator('a, [role="menuitem"], .ant-menu-item');
      const n = Math.min(await children.count(), 40);
      for (let i = 0; i < n; i++) {
        try {
          const el = children.nth(i);
          if (!(await el.isVisible())) continue;
          const t = (await el.innerText()).replace(/\s+/g, ' ').trim();
          if (!t || t.length > 40) continue;
          if (topMenus.includes(t)) continue;
          await el.click({ timeout: 1500 }).catch(() => {});
          await page.waitForTimeout(400);
        } catch { /* */ }
      }
    }
  }

  // Visit every unique path
  const screens = [];
  for (const [pathname, meta] of allHrefs) {
    const url = `https://i-attendance.ddns.net${pathname}`;
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForTimeout(1000);
      if (page.url().includes('authserver')) continue;
      const info = await pageInfo(page);
      const known = KNOWN.has(pathname) || [...KNOWN].some((k) => pathname === k || pathname.startsWith(`${k}/`));
      const safe = (info.h1 || meta.text || pathname).replace(/[^\w\u00C0-\u1EF9]+/gi, '_').slice(0, 36);
      const shot = `m21-scr-${screens.length}-${safe}.png`;
      await page.screenshot({ path: path.join(SHOT, shot) });
      screens.push({
        ...meta,
        pathname,
        known,
        newScreen: !known,
        ...info,
        shot,
      });
    } catch (e) {
      screens.push({ pathname, ...meta, error: String(e.message || e), newScreen: !KNOWN.has(pathname) });
    }
  }

  const neu = screens.filter((s) => s.newScreen && !s.error);
  const report = {
    probedAt: new Date().toISOString(),
    totalPaths: screens.length,
    knownCount: screens.filter((s) => s.known).length,
    newCount: neu.length,
    newScreens: neu.map((s) => ({
      name: s.h1 || s.text,
      path: s.pathname,
      buttons: s.buttons,
      inputs: s.inputs,
      hasTable: s.hasTable,
      fromMenu: s.fromMenu,
      shot: s.shot,
    })),
    all: screens.map((s) => ({
      name: s.h1 || s.text,
      path: s.pathname,
      known: s.known,
      newScreen: s.newScreen,
      buttons: s.buttons,
      error: s.error,
    })),
  };
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({
    out: OUT,
    totalPaths: report.totalPaths,
    newCount: report.newCount,
    newScreens: report.newScreens,
  }, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
