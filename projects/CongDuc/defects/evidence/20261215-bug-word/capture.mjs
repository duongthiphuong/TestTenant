/**
 * Tự chụp bằng chứng mobile cho bug từ bug.docx — KHÔNG dùng ảnh Word.
 * Viewport iPhone 14 (390×844). Alias: host_admin_qc.
 */
import { chromium, devices } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
fs.mkdirSync(OUT, { recursive: true });

const BASE = 'https://congduc-qc.qchub.vn';
const accountMd = fs.readFileSync(
  path.resolve(__dirname, '../../../account.md'),
  'utf8'
);
const qcRow = accountMd
  .split(/\r?\n/)
  .find((l) => l.includes('host_admin_qc') && l.includes('|'));
const qcParts = (qcRow || '')
  .split('|')
  .map((s) => s.replace(/`/g, '').trim());
const USER = qcParts[2] || 'admin';
const PASS = qcParts[3] || '';
if (!PASS) throw new Error('Thiếu mk host_admin_qc trong account.md');

const iphone = devices['iPhone 14'];

async function shot(page, name) {
  const p = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: p, fullPage: false });
  console.log('OK', name);
  return p;
}

async function dismissOverlays(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.evaluate(() => {
    document
      .querySelectorAll('.dropdown-menu.show, .dropdown.show')
      .forEach((el) => el.classList.remove('show'));
    document.body.click();
  }).catch(() => {});
  await page.waitForTimeout(300);
}

async function loginAdmin(page) {
  await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(500);
  const user = page.locator('#LoginForm_UserName').first();
  const pass = page.locator('#LoginForm_Password').first();
  await user.waitFor({ state: 'visible', timeout: 20000 });
  await user.fill(USER);
  await pass.fill(PASS);
  await page.locator('button:has-text("Đăng nhập")').first().click();
  await page.waitForTimeout(2500);
  console.log('after login', page.url());
  if (/\/Login/i.test(page.url())) {
    throw new Error('Login failed');
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ...iphone, locale: 'vi-VN' });
  const page = await context.newPage();
  const notes = {};

  // I — login validation VN
  await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('button:has-text("Đăng nhập")').first().click();
  await page.waitForTimeout(800);
  await shot(page, 'I-login-validation');

  await loginAdmin(page);

  // A — users actions EN
  await page.goto(`${BASE}/Admin/Users/Index`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  await dismissOverlays(page);
  await shot(page, 'A-users-list');
  const actionBtn = page.locator('button:has-text("Thao tác"), .btn-group button.dropdown-toggle').first();
  if (await actionBtn.count()) {
    await actionBtn.click({ force: true });
    await page.waitForTimeout(500);
  }
  await shot(page, 'A-users-actions-en');
  const actionText = await page.locator('.dropdown-menu.show, .dropdown-menu').first().innerText().catch(() => '');
  notes.A = actionText;

  // F — add user roles layout
  await dismissOverlays(page);
  await page.goto(`${BASE}/Admin/Users/Create`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await shot(page, 'F-add-user-roles-layout');
  // scroll xuống danh sách vai trò
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(400);
  await shot(page, 'F-add-user-roles-bottom');

  // B — Features EN
  for (const url of [
    `${BASE}/Admin/OrchardCore.Features/Admin/Features`,
    `${BASE}/Admin/Features`,
  ]) {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    if (res && res.status() < 400) {
      await page.waitForTimeout(1200);
      const t = await page.locator('body').innerText();
      if (/Showing|Visibility|features|Tính năng/i.test(t)) {
        notes.B = t.slice(0, 400);
        await shot(page, 'B-features-english');
        break;
      }
    }
  }

  // C — Add Role Name/Description EN
  await page.goto(`${BASE}/Admin/Roles/Create`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  // nếu redirect về Index, mở modal
  if (/Roles\/Index|Roles\/?/i.test(page.url()) && !/Create/i.test(page.url())) {
    await page.goto(`${BASE}/Admin/Roles/Index`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(800);
    await dismissOverlays(page);
    await page.locator('a:has-text("Thêm"), a:has-text("Add"), a.create').first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(1000);
  }
  await shot(page, 'C-add-role-name-desc-en');
  notes.C = await page.locator('body').innerText().then((t) => t.slice(0, 300));

  // D — Clone Role EN
  await page.goto(`${BASE}/Admin/Roles/Index`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  await dismissOverlays(page);
  const cloneHref = await page.locator('a[href*="Clone"]').first().getAttribute('href').catch(() => null);
  if (cloneHref) {
    await page.goto(new URL(cloneHref, BASE).href, { waitUntil: 'domcontentloaded', timeout: 60000 });
  } else {
    await page.goto(`${BASE}/Admin/Roles/Clone/CongTacVien`, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    }).catch(() => {});
  }
  await page.waitForTimeout(1200);
  await shot(page, 'D-clone-role-en');
  notes.D = await page.locator('body').innerText().then((t) => t.slice(0, 400));

  // G — dark mode / profile không bấm được trên mobile (viewport 390)
  await page.goto(`${BASE}/Admin`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  await shot(page, 'G-header-before-tap');

  // mở theme dropdown nếu có
  const themeToggle = page.locator('[data-bs-theme-value], button:has(.bi-moon), button:has(.fa-moon), .theme-toggle, [aria-label*="theme" i], button:has-text("Theme")').first();
  // thường icon moon/sun trên header
  const headerBtns = page.locator('nav.navbar button, nav.navbar a.nav-link, .ta-navbar-top button');
  const btnCount = await headerBtns.count();
  const headerInfo = [];
  for (let i = 0; i < Math.min(btnCount, 12); i++) {
    const b = headerBtns.nth(i);
    const box = await b.boundingBox().catch(() => null);
    const txt = ((await b.innerText().catch(() => '')) || '').trim().slice(0, 40);
    const cls = (await b.getAttribute('class').catch(() => '')) || '';
    headerInfo.push({ i, txt, cls: cls.slice(0, 80), box });
  }
  notes.G_header = headerInfo;

  // click theme control
  let darkResult = { attempted: false, clicked: false, error: null };
  const darkCandidate = page.locator('button[data-bs-toggle="dropdown"]:has(.bi-moon), button[data-bs-toggle="dropdown"]:has(.fa-moon), #bd-theme, [id*="theme" i]').first();
  if (await darkCandidate.count()) {
    darkResult.attempted = true;
    try {
      await darkCandidate.click({ timeout: 2500 });
      darkResult.clicked = true;
      await page.waitForTimeout(400);
      await shot(page, 'G-theme-menu-open');
      // thử chọn dark — có thể bị che
      const darkItem = page.locator('[data-bs-theme-value="dark"]').first();
      try {
        await darkItem.click({ timeout: 2500 });
        darkResult.darkApplied = true;
      } catch (e) {
        darkResult.darkApplied = false;
        darkResult.darkError = e.message.slice(0, 200);
        await shot(page, 'G-dark-mode-blocked');
      }
    } catch (e) {
      darkResult.error = e.message.slice(0, 200);
      await shot(page, 'G-dark-mode-tap-fail');
    }
  } else {
    // fallback: bấm mọi nút header có moon
    for (let i = 0; i < btnCount; i++) {
      const cls = (await headerBtns.nth(i).getAttribute('class').catch(() => '')) || '';
      const html = (await headerBtns.nth(i).innerHTML().catch(() => '')) || '';
      if (/moon|theme|sun/i.test(cls + html)) {
        darkResult.attempted = true;
        try {
          await headerBtns.nth(i).click({ timeout: 2000 });
          darkResult.clicked = true;
          await page.waitForTimeout(400);
          await shot(page, 'G-theme-menu-open');
        } catch (e) {
          darkResult.error = e.message.slice(0, 200);
          await shot(page, 'G-dark-mode-tap-fail');
        }
        break;
      }
    }
  }

  // profile / user menu
  let profileResult = { attempted: false, clicked: false, error: null };
  const profile = page.locator('#navbarDropdown, a#navbarDropdown, .user-top-navbar, button:has-text("Công Đức"), a.nav-link.dropdown-toggle').first();
  if (await profile.count()) {
    profileResult.attempted = true;
    try {
      await profile.click({ timeout: 2500 });
      profileResult.clicked = true;
      await page.waitForTimeout(400);
      await shot(page, 'G-profile-menu-open');
    } catch (e) {
      profileResult.error = e.message.slice(0, 200);
      await shot(page, 'G-profile-tap-fail');
    }
  }
  // đo box avatar có bị cắt không
  const navBox = await page.locator('nav.ta-navbar-top, nav.navbar').first().boundingBox().catch(() => null);
  notes.G = { darkResult, profileResult, navBox, viewport: await page.viewportSize() };
  await shot(page, 'G-header-final');

  // E — bảng vàng date
  for (const url of [
    `${BASE}/bang-vang-cong-duc`,
    `${BASE}/denkycung/bang-vang-cong-duc`,
    `${BASE}/`,
  ]) {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1000);
    // mở search/filter
    const searchBtn = page.locator('button:has(.fa-search), a:has(.fa-search), .btn-search, button[aria-label*="Search" i], button:has(.bi-search)').first();
    if (await searchBtn.count()) {
      await searchBtn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(600);
    }
    const hasDate = await page.locator('input[type="date"], input[placeholder*="dd" i], input[placeholder*="mm" i], label:has-text("Từ ngày")').count();
    const t = await page.locator('body').innerText();
    if (hasDate || /Từ ngày|Đến ngày|Bảng vàng/i.test(t)) {
      notes.E = { url: page.url(), snippet: t.slice(0, 250) };
      await shot(page, 'E-bangvang-date-placeholder');
      if (/Từ ngày|Đến ngày|dd\/mm|mm\/dd/i.test(t) || hasDate) break;
    }
  }

  // H — thu chi dropdown arrow
  for (const url of [`${BASE}/cong-khai-thu-chi`, `${BASE}/denkycung/cong-khai-thu-chi`]) {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1200);
    const t = await page.locator('body').innerText();
    if (/Công khai thu|Số dư quỹ|Kỳ/i.test(t)) {
      notes.H = { url: page.url(), snippet: t.slice(0, 250) };
      await shot(page, 'H-thuchi-dropdown-arrow');
      // chụp gần vùng Kỳ
      const ky = page.locator('text=Kỳ').first();
      if (await ky.count()) {
        await ky.scrollIntoViewIfNeeded().catch(() => {});
        await page.waitForTimeout(300);
        await shot(page, 'H-thuchi-ky-closeup');
      }
      break;
    }
  }

  fs.writeFileSync(path.join(OUT, 'notes.json'), JSON.stringify(notes, null, 2));
  await browser.close();
  console.log('DONE');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
