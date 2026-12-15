/**
 * Dump sidebar DOM + thử click partial / guess path cho nhãn còn thiếu.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(__dirname, 'probe-m21-dom-20261215.json');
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

const GUESS = [
  { label: 'Năm học, khối, lớp', paths: [
    '/sgddtlangson/thiet-lap/nam-hoc',
    '/sgddtlangson/thiet-lap/nam-hoc-khoi-lop',
    '/sgddtlangson/thiet-lap/khoi-lop',
    '/sgddtlangson/thiet-lap/lop',
    '/sgddtlangson/danh-muc/nam-hoc',
    '/sgddtlangson/danh-muc/khoi-lop',
    '/sgddtlangson/khai-bao/nam-hoc',
  ]},
  { label: 'Thời gian điểm danh', paths: [
    '/sgddtlangson/thiet-lap/thoi-gian-diem-danh',
    '/sgddtlangson/thiet-lap/thoi-gian',
    '/sgddtlangson/danh-muc/thoi-gian-diem-danh',
    '/sgddtlangson/khai-bao/thoi-gian-diem-danh',
  ]},
  { label: 'Lịch học, ngày nghỉ', paths: [
    '/sgddtlangson/thiet-lap/lich-hoc',
    '/sgddtlangson/thiet-lap/lich-hoc-ngay-nghi',
    '/sgddtlangson/thiet-lap/ngay-nghi',
    '/sgddtlangson/danh-muc/lich-hoc',
    '/sgddtlangson/khai-bao/lich-hoc',
  ]},
  { label: 'NHÂN VIÊN (root)', paths: [
    '/sgddtlangson/nhan-vien',
    '/sgddtlangson/khai-bao/nhan-vien',
    '/sgddtlangson/quan-ly/nhan-vien',
    '/sgddtlangson/users',
    '/sgddtlangson/thiet-lap/nhan-vien',
  ]},
  { label: 'QUẢN TRỊ (root)', paths: [
    '/sgddtlangson/quan-tri',
    '/sgddtlangson/admin',
    '/sgddtlangson/quan-ly',
    '/sgddtlangson/thiet-lap/he-thong',
    '/sgddtlangson/settings',
  ]},
  { label: 'TRỢ GIÚP', paths: [
    '/sgddtlangson/tro-giup',
    '/sgddtlangson/help',
    '/sgddtlangson/huong-dan',
  ]},
  { label: 'KẾT NỐI VÀ ĐỒNG BỘ', paths: [
    '/sgddtlangson/ket-noi',
    '/sgddtlangson/dong-bo',
    '/sgddtlangson/quan-ly/ket-noi',
  ]},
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

async function dumpSidebar(page) {
  return page.evaluate(() => {
    const sider = document.querySelector('aside, .ant-layout-sider, [class*="sider"], nav');
    const root = sider || document.body;
    const nodes = [];
    root.querySelectorAll('a, button, [role="menuitem"], .ant-menu-item, .ant-menu-submenu-title, li, span').forEach((el) => {
      const text = (el.innerText || '').replace(/\s+/g, ' ').trim();
      if (!text || text.length > 80) return;
      const href = el.getAttribute?.('href') || el.closest?.('a')?.getAttribute?.('href') || '';
      const tag = el.tagName.toLowerCase();
      const cls = (el.className || '').toString().slice(0, 80);
      if (!href && !/menu|nav|sider/i.test(cls) && tag === 'span' && text.length < 3) return;
      nodes.push({ tag, text, href, cls, visible: el.offsetParent !== null });
    });
    // unique by text+href
    const seen = new Set();
    const uniq = [];
    for (const n of nodes) {
      const k = `${n.text}|${n.href}`;
      if (seen.has(k)) continue;
      seen.add(k);
      uniq.push(n);
    }
    return {
      siderHtml: (sider?.innerHTML || '').slice(0, 15000),
      nodes: uniq.slice(0, 200),
      bodyMenuSlice: (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1200),
    };
  });
}

async function pageInfo(page) {
  return page.evaluate(() => ({
    url: location.href,
    path: location.pathname,
    statusOk: true,
    h1: [...document.querySelectorAll('h1,h2,.ant-page-header-heading-title')]
      .map((e) => e.innerText.trim()).filter(Boolean)[0] || '',
    buttons: [...document.querySelectorAll('button')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 40)
      .filter((t, i, a) => a.indexOf(t) === i)
      .slice(0, 20),
    fields: [...document.querySelectorAll('label, .ant-form-item-label, th')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 40)
      .filter((t, i, a) => a.indexOf(t) === i)
      .slice(0, 25),
    hasTable: !!document.querySelector('table, .ant-table'),
    preview: (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 250),
    looks404: /404|không tìm thấy|not found|trang không tồn tại/i.test(document.body?.innerText || ''),
  }));
}

async function clickContains(page, text) {
  // click phần tử visible chứa text (không exact)
  const loc = page.locator('aside, .ant-layout-sider, nav, .ant-menu').getByText(text, { exact: false }).first();
  try {
    if (await loc.count() && await loc.isVisible()) {
      await loc.click({ timeout: 3000 });
      await page.waitForTimeout(900);
      return true;
    }
  } catch { /* */ }
  try {
    const any = page.getByText(text, { exact: false }).first();
    if (await any.count() && await any.isVisible()) {
      await any.click({ timeout: 3000 });
      await page.waitForTimeout(900);
      return true;
    }
  } catch { /* */ }
  return false;
}

async function main() {
  fs.mkdirSync(SHOT, { recursive: true });
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await login(page, user, pass);

  // 1) dump collapsed
  const dump0 = await dumpSidebar(page);
  await page.screenshot({ path: path.join(SHOT, 'm21dom-00-dashboard.png'), fullPage: true });

  // 2) thử expand từng nhóm bằng partial
  const expands = [];
  for (const top of [
    'DANH MỤC', 'HỌC SINH', 'NHÂN VIÊN', 'THIẾT BỊ', 'GIÁM SÁT',
    'BÁO CÁO', 'KẾT NỐI', 'QUẢN TRỊ', 'TRỢ GIÚP', 'TỔNG QUAN',
  ]) {
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    const ok = await clickContains(page, top);
    await page.waitForTimeout(500);
    const dump = await dumpSidebar(page);
    const shot = `m21dom-expand-${top.replace(/\s+/g, '_')}.png`;
    await page.screenshot({ path: path.join(SHOT, shot) });
    expands.push({
      top,
      clicked: ok,
      path: page.url(),
      texts: dump.nodes.filter((n) => n.visible).map((n) => n.text).slice(0, 40),
      hrefs: dump.nodes.filter((n) => n.href).map((n) => ({ text: n.text, href: n.href })).slice(0, 40),
      shot,
    });
  }

  // 3) sau khi expand DANH MỤC — click 3 nhãn nghi thiếu
  const clickResults = [];
  const missingLabels = ['Năm học, khối, lớp', 'Thời gian điểm danh', 'Lịch học, ngày nghỉ', 'NHÂN VIÊN', 'QUẢN TRỊ', 'TRỢ GIÚP'];
  for (const label of missingLabels) {
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    await clickContains(page, 'DANH MỤC');
    await page.waitForTimeout(400);
    await clickContains(page, 'NHÂN VIÊN');
    await page.waitForTimeout(300);
    await clickContains(page, 'QUẢN TRỊ');
    await page.waitForTimeout(300);
    const before = page.url();
    const ok = await clickContains(page, label);
    await page.waitForTimeout(1200);
    const info = await pageInfo(page);
    const safe = label.replace(/[^\w\u00C0-\u1EF9]+/gi, '_').slice(0, 36);
    const shot = `m21dom-click-${safe}.png`;
    await page.screenshot({ path: path.join(SHOT, shot) });
    clickResults.push({
      label,
      clicked: ok,
      before,
      ...info,
      known: KNOWN.has(info.path),
      newScreen: !KNOWN.has(info.path) && !info.looks404 && !info.path.endsWith('/dashboard'),
      shot,
    });
  }

  // 4) guess paths
  const guesses = [];
  for (const g of GUESS) {
    for (const p of g.paths) {
      const url = `https://i-attendance.ddns.net${p}`;
      try {
        const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(800);
        if (page.url().includes('authserver')) {
          guesses.push({ label: g.label, path: p, authRedirect: true });
          continue;
        }
        const info = await pageInfo(page);
        const hit = !info.looks404 && (info.h1 || info.hasTable || info.buttons.length > 1);
        const known = KNOWN.has(info.path);
        const safe = (info.h1 || g.label).replace(/[^\w\u00C0-\u1EF9]+/gi, '_').slice(0, 36);
        const shot = `m21dom-guess-${guesses.length}-${safe}.png`;
        if (hit) await page.screenshot({ path: path.join(SHOT, shot) });
        guesses.push({
          label: g.label,
          tried: p,
          status: resp?.status(),
          ...info,
          hit,
          known,
          newScreen: hit && !known,
          shot: hit ? shot : undefined,
        });
        if (hit && !known) break; // tìm thấy path mới cho label này
      } catch (e) {
        guesses.push({ label: g.label, tried: p, error: String(e.message || e) });
      }
    }
  }

  // 5) thu mọi href sau khi lần lượt bung
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  for (const t of ['DANH MỤC', 'HỌC SINH', 'NHÂN VIÊN', 'THIẾT BỊ', 'GIÁM SÁT', 'BÁO CÁO', 'KẾT NỐI', 'QUẢN TRỊ', 'TRỢ GIÚP']) {
    await clickContains(page, t);
    await page.waitForTimeout(400);
  }
  const finalDump = await dumpSidebar(page);
  await page.screenshot({ path: path.join(SHOT, 'm21dom-all-expanded.png'), fullPage: true });

  const newFromClick = clickResults.filter((c) => c.newScreen);
  const newFromGuess = guesses.filter((g) => g.newScreen);
  const allHrefs = [...new Set(finalDump.nodes.map((n) => n.href).filter(Boolean))];

  const report = {
    probedAt: new Date().toISOString(),
    dumpCollapsedTexts: dump0.nodes.filter((n) => n.visible).map((n) => n.text).slice(0, 60),
    bodyMenuSlice: dump0.bodyMenuSlice,
    expands,
    clickResults,
    guesses: guesses.filter((g) => g.hit || g.error || g.authRedirect),
    allHrefs,
    newScreens: [
      ...newFromClick.map((c) => ({ source: 'click', label: c.label, path: c.path, h1: c.h1, buttons: c.buttons, fields: c.fields, shot: c.shot })),
      ...newFromGuess.map((g) => ({ source: 'guess', label: g.label, path: g.path, h1: g.h1, buttons: g.buttons, fields: g.fields, shot: g.shot })),
    ],
    siderHtmlSample: finalDump.siderHtml.slice(0, 8000),
  };
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({
    out: OUT,
    expandSummary: expands.map((e) => ({ top: e.top, clicked: e.clicked, hrefCount: e.hrefs.length, texts: e.texts.slice(0, 15) })),
    clickResults: clickResults.map((c) => ({ label: c.label, path: c.path, h1: c.h1, newScreen: c.newScreen })),
    newGuesses: newFromGuess.map((g) => ({ label: g.label, path: g.path || g.tried, h1: g.h1 })),
    allHrefs,
    newCount: report.newScreens.length,
  }, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
