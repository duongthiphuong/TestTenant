import { chromium, devices } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const BASE = 'https://congduc-qc.qchub.vn';
const accountMd = fs.readFileSync(path.resolve(__dirname, '../../../account.md'), 'utf8');
const qcParts = accountMd
  .split(/\r?\n/)
  .find((l) => l.includes('host_admin_qc'))
  .split('|')
  .map((s) => s.replace(/`/g, '').trim());
const USER = qcParts[2];
const PASS = qcParts[3];

async function shot(page, name) {
  const p = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: p, fullPage: false });
  console.log('OK', name);
}

async function login(page) {
  await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('#LoginForm_UserName').fill(USER);
  await page.locator('#LoginForm_Password').fill(PASS);
  await page.locator('button:has-text("Đăng nhập")').click();
  await page.waitForTimeout(2000);
}

const browser = await chromium.launch({ headless: true });

// --- A: Thao tác menu Change password / Disable ---
{
  const context = await browser.newContext({ ...devices['iPhone 14'], locale: 'vi-VN' });
  const page = await context.newPage();
  await login(page);
  await page.goto(`${BASE}/Admin/Users/Index`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    document.querySelectorAll('.dropdown-menu.show').forEach((e) => e.classList.remove('show'));
  });
  // nút Thao tác trên từng dòng user (không phải bulk)
  const rowActions = page.locator('.item .btn-group button.dropdown-toggle, .list-group button.dropdown-toggle, td .dropdown-toggle, .actions button.dropdown-toggle, button.dropdown-toggle:has-text("Thao tác"):not(#bulk-action-menu-button)');
  const n = await rowActions.count();
  console.log('rowActions', n);
  let opened = false;
  for (let i = 0; i < n; i++) {
    const btn = rowActions.nth(i);
    const id = (await btn.getAttribute('id').catch(() => '')) || '';
    if (id === 'bulk-action-menu-button') continue;
    const visible = await btn.isVisible().catch(() => false);
    if (!visible) continue;
    await btn.click({ force: true });
    await page.waitForTimeout(500);
    opened = true;
    break;
  }
  if (!opened) {
    // fallback: mở mọi dropdown có Change password trong DOM
    await page.evaluate(() => {
      const items = [...document.querySelectorAll('.dropdown-menu')];
      const hit = items.find((m) => /Change password|Disable|Đổi mật khẩu/i.test(m.innerText));
      if (hit) {
        hit.classList.add('show');
        hit.style.display = 'block';
        hit.parentElement?.classList.add('show');
      } else {
        const any = document.querySelector('.item .dropdown-menu, .list-group .dropdown-menu, td .dropdown-menu');
        if (any) {
          any.classList.add('show');
          any.style.display = 'block';
        }
      }
    });
    await page.waitForTimeout(300);
  }
  await shot(page, 'A-users-thao-tac-en');
  const menus = await page.locator('.dropdown-menu').allInnerTexts();
  const menuText = menus.find((t) => /Change password|Disable|Xóa|Đổi mật khẩu/i.test(t)) || menus.join('\n---\n');
  fs.writeFileSync(path.join(OUT, 'A-thao-tac.txt'), menuText);
  console.log('Thao tac menu:', menuText.replace(/\s+/g, ' ').slice(0, 300));
  await context.close();
}

// --- E: tìm bảng vàng + date fields ---
{
  const context = await browser.newContext({ ...devices['iPhone 14'], locale: 'vi-VN' });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(800);
  const links = await page.locator('a').evaluateAll((as) =>
    as
      .map((a) => ({ href: a.getAttribute('href'), text: (a.innerText || '').trim() }))
      .filter((x) => /bảng vàng|bang-vang|thu.?chi|cong-khai/i.test((x.href || '') + (x.text || '')))
  );
  fs.writeFileSync(path.join(OUT, 'public-links.json'), JSON.stringify(links, null, 2));
  console.log('public links', links.slice(0, 20));

  for (const url of [
    `${BASE}/bang-vang`,
    `${BASE}/bang-vang-cong-duc`,
    `${BASE}/bia-luu-danh`,
    ...links.map((l) => (l.href?.startsWith('http') ? l.href : new URL(l.href || '/', BASE).href)),
  ]) {
    if (!url) continue;
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => null);
    await page.waitForTimeout(900);
    // mở panel lọc nếu có
    await page.locator('button:has(.bi-search), button:has(.fa-search), .search-toggle, button:has-text("Lọc")').first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(500);
    const dates = await page.locator('input[type="date"], input[type="text"][placeholder*="dd" i], input[placeholder*="yyyy" i]').evaluateAll((els) =>
      els.map((e) => ({
        type: e.type,
        placeholder: e.placeholder,
        name: e.name,
        value: e.value,
        label: e.closest('label')?.innerText || e.previousElementSibling?.innerText || '',
      }))
    );
    const t = await page.locator('body').innerText();
    if (dates.length || /Từ ngày|Đến ngày|dd\/mm\/yyyy|mm\/dd\/yyyy/i.test(t)) {
      console.log('E hit', page.url(), dates);
      await shot(page, 'E-bangvang-date-placeholder');
      fs.writeFileSync(path.join(OUT, 'E-dates.json'), JSON.stringify({ url: page.url(), dates, snippet: t.slice(0, 300) }, null, 2));
      break;
    }
  }
  await context.close();
}

// --- H: đo vị trí mũi tên dropdown Kỳ ---
{
  const context = await browser.newContext({ ...devices['iPhone 14'], locale: 'vi-VN' });
  const page = await context.newPage();
  await page.goto(`${BASE}/cong-khai-thu-chi`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => {
    const select = document.querySelector('select, .form-select, [class*="period"], [class*="ky"]');
    const all = [...document.querySelectorAll('select, .dropdown, .form-select, button.dropdown-toggle')];
    return all.slice(0, 15).map((el) => {
      const r = el.getBoundingClientRect();
      const after = getComputedStyle(el, '::after');
      const before = getComputedStyle(el, '::before');
      return {
        tag: el.tagName,
        class: el.className,
        text: (el.innerText || '').slice(0, 80),
        rect: { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right },
        afterContent: after.content,
        afterPos: { left: after.left, right: after.right, width: after.width },
        beforeContent: before.content,
      };
    });
  });
  fs.writeFileSync(path.join(OUT, 'H-dropdown-metrics.json'), JSON.stringify(info, null, 2));
  console.log('H metrics', JSON.stringify(info, null, 2).slice(0, 1500));
  // highlight chevron-like elements
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach((el) => {
      const s = getComputedStyle(el);
      const t = (el.innerText || '').trim();
      if (t === '▾' || t === '▼' || t === '∨' || el.className.toString().includes('chevron') || el.className.toString().includes('caret')) {
        el.style.outline = '3px solid red';
      }
    });
    // native select often has appearance; mark selects
    document.querySelectorAll('select').forEach((el) => {
      el.style.outline = '2px solid orange';
    });
  });
  await shot(page, 'H-thuchi-dropdown-marked');
  await context.close();
}

// --- G @ 360px: tap target / cut off ---
{
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 },
    userAgent: devices['iPhone 14'].userAgent,
    isMobile: true,
    hasTouch: true,
    locale: 'vi-VN',
  });
  const page = await context.newPage();
  await login(page);
  await page.goto(`${BASE}/Admin`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  const boxes = await page.evaluate(() => {
    const nav = document.querySelector('nav.ta-navbar-top, nav.navbar');
    const vw = window.innerWidth;
    const items = [...document.querySelectorAll('nav.ta-navbar-top button, nav.ta-navbar-top a.nav-link, nav.navbar button, nav.navbar a.nav-link')];
    return {
      vw,
      navRight: nav?.getBoundingClientRect().right,
      items: items.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          cls: el.className.toString().slice(0, 60),
          text: (el.innerText || '').trim().slice(0, 30),
          right: r.right,
          clipped: r.right > vw + 1 || r.left < -1,
          w: r.width,
        };
      }),
    };
  });
  fs.writeFileSync(path.join(OUT, 'G-360-metrics.json'), JSON.stringify(boxes, null, 2));
  console.log('G360', JSON.stringify(boxes, null, 2));
  await shot(page, 'G-header-360');

  // thử click dark: mở theme rồi chọn Dark — quan sát có bị che không
  const themeBtn = page.locator('button.dropdown-toggle.btn-link, #bd-theme, button[data-bs-toggle="dropdown"]').nth(0);
  // lấy nút theme theo thứ tự header (thường nút thứ 2 sau hamburger)
  const theme = page.locator('nav.ta-navbar-top button.dropdown-toggle, nav.navbar button.dropdown-toggle').first();
  try {
    await theme.click({ timeout: 2000 });
    await page.waitForTimeout(400);
    await shot(page, 'G-theme-360-open');
    // kiểm tra item Dark có trong viewport không
    const darkBox = await page.locator('[data-bs-theme-value="dark"]').boundingBox();
    console.log('darkBox360', darkBox);
  } catch (e) {
    console.log('theme360 fail', e.message.slice(0, 150));
    await shot(page, 'G-theme-360-fail');
  }

  const profile = page.locator('nav.ta-navbar-top a.dropdown-toggle, nav.navbar a.dropdown-toggle, #navbarDropdown').last();
  try {
    await profile.click({ timeout: 2000 });
    await page.waitForTimeout(400);
    await shot(page, 'G-profile-360-open');
  } catch (e) {
    console.log('profile360 fail', e.message.slice(0, 150));
    await shot(page, 'G-profile-360-fail');
  }
  await context.close();
}

await browser.close();
console.log('EXTRA DONE');
