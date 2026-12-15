/**
 * Mở hết submenu sidebar + ghi từng route thật.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(__dirname, 'probe-screens-map-20261215.json');
const SHOT = path.join(__dirname, 'probe-shots');

function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: p[1], pass: p[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForURL(/authserver-qctech|Account\/Login/, { timeout: 30000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance\.ddns\.net.*dashboard|sgddtlangson/, { timeout: 60000 });
  await page.waitForTimeout(2000);
  if (!page.url().includes('dashboard')) {
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
  }
}

async function collectLinks(page) {
  return page.evaluate(() => {
    const links = [];
    document.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (!href || href === '#' || href.startsWith('javascript')) return;
      if (!href.includes('sgddtlangson') && !href.startsWith('/')) return;
      const text = (a.innerText || a.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      links.push({ text, href });
    });
    // ant submenu titles
    const subs = [...document.querySelectorAll('.ant-menu-submenu-title, [class*="submenu"]')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    return { links, subs, url: location.href };
  });
}

async function pageDetail(page) {
  return page.evaluate(() => {
    const fields = [...document.querySelectorAll('label, .ant-form-item-label, th')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 40)
      .filter((t, i, a) => a.indexOf(t) === i)
      .slice(0, 40);
    const inputs = [...document.querySelectorAll('input:not([type=hidden]), select, textarea')]
      .filter((e) => e.offsetParent !== null)
      .map((e) => ({
        type: e.type || e.tagName.toLowerCase(),
        name: e.name || e.id || '',
        placeholder: e.placeholder || '',
      }));
    const buttons = [...document.querySelectorAll('button')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 40)
      .filter((t, i, a) => a.indexOf(t) === i);
    return {
      title: document.title,
      h1: [...document.querySelectorAll('h1,h2,.ant-page-header-heading-title')]
        .map((e) => e.innerText.trim()).filter(Boolean)[0] || '',
      fields,
      inputs,
      buttons: buttons.slice(0, 30),
      hasTable: !!document.querySelector('table, .ant-table'),
      url: location.href,
    };
  });
}

async function main() {
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await login(page, user, pass);

  // Mở mọi submenu
  for (let i = 0; i < 8; i++) {
    const titles = page.locator('.ant-menu-submenu-title, .MuiListItem-root, [aria-haspopup="true"]');
    const n = await titles.count();
    if (i >= n) break;
    try {
      await titles.nth(i).click({ timeout: 2000 });
      await page.waitForTimeout(400);
    } catch { /* */ }
  }

  const { links, subs } = await collectLinks(page);
  const uniqHref = [];
  const seen = new Set();
  for (const l of links) {
    let pathOnly = l.href;
    try {
      pathOnly = new URL(l.href, BASE).pathname;
    } catch { /* */ }
    if (!pathOnly.includes('sgddtlangson') && !pathOnly.startsWith('/')) continue;
    const key = pathOnly.replace(/\/sgddtlangson/, '') || pathOnly;
    if (seen.has(key)) continue;
    seen.add(key);
    uniqHref.push({ text: l.text, href: l.href, path: pathOnly });
  }

  // Thêm path biết từ probe trước
  const known = [
    '/sgddtlangson/dashboard',
    '/sgddtlangson/giam-sat',
    '/sgddtlangson/thiet-lap/thiet-bi',
    '/sgddtlangson/thiet-lap/truong',
    '/sgddtlangson/thiet-lap/lich-bao-cao',
    '/sgddtlangson/khai-bao/khuon-mat',
    '/sgddtlangson/khai-bao/chua-anh-xa',
    '/sgddtlangson/bao-cao/diem-danh',
    '/sgddtlangson/bao-cao/theo-buoi',
  ];
  for (const p of known) {
    if (![...seen].some((k) => k.endsWith(p.replace('/sgddtlangson', '')) || k.includes(p))) {
      uniqHref.push({ text: p, href: `https://i-attendance.ddns.net${p}`, path: p });
    }
  }

  // Thử mở submenu bằng text tiếng Việt thường gặp
  const menuLabels = [
    'Thống kê', 'Giám sát', 'Khai báo', 'Thiết lập', 'Báo cáo',
    'Trường học', 'Thiết bị', 'Học sinh', 'Lớp', 'Năm học', 'Khối',
    'Người dùng', 'Thời gian điểm danh', 'Lịch sử đồng bộ', 'Đồng bộ',
  ];
  for (const label of menuLabels) {
    try {
      const el = page.getByText(label, { exact: true }).first();
      if (await el.count() && await el.isVisible()) {
        await el.click({ timeout: 2000 });
        await page.waitForTimeout(500);
      }
    } catch { /* */ }
  }
  const afterExpand = await collectLinks(page);
  for (const l of afterExpand.links) {
    let pathOnly = l.href;
    try { pathOnly = new URL(l.href, BASE).pathname; } catch { /* */ }
    if (seen.has(pathOnly)) continue;
    if (!String(pathOnly).includes('sgddtlangson')) continue;
    seen.add(pathOnly);
    uniqHref.push({ text: l.text, href: l.href, path: pathOnly });
  }

  const screens = [];
  for (const item of uniqHref) {
    const url = item.href.startsWith('http') ? item.href : `https://i-attendance.ddns.net${item.path}`;
    if (url.includes('authserver') || url.includes('logout')) continue;
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForTimeout(1200);
      if (page.url().includes('authserver')) continue;
      const d = await pageDetail(page);
      const safe = (d.h1 || item.text || item.path).replace(/[^\w\u00C0-\u1EF9]+/gi, '_').slice(0, 40);
      const shot = `scr-${screens.length + 1}-${safe}.png`;
      await page.screenshot({ path: path.join(SHOT, shot) });
      screens.push({ ...item, ...d, shot });
    } catch (e) {
      screens.push({ ...item, error: String(e.message || e) });
    }
  }

  const map = {
    probedAt: new Date().toISOString(),
    base: BASE,
    alias: 'admin_A',
    submenuTitles: subs,
    screenCount: screens.length,
    screens: screens.map((s) => ({
      name: s.h1 || s.text || s.path,
      path: s.path || s.url,
      url: s.url,
      fields: s.fields,
      inputs: s.inputs,
      buttons: s.buttons,
      hasTable: s.hasTable,
      shot: s.shot,
      error: s.error,
    })),
  };
  fs.writeFileSync(OUT, JSON.stringify(map, null, 2), 'utf8');
  console.log(JSON.stringify({
    out: OUT,
    count: screens.length,
    screens: map.screens.map((s) => ({
      name: s.name,
      path: s.path,
      fields: s.fields?.length || 0,
      inputs: s.inputs?.length || 0,
      buttons: s.buttons?.slice(0, 8),
      table: s.hasTable,
    })),
  }, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
