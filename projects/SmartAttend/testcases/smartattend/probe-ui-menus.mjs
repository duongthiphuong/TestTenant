/**
 * Probe màn hình SmartAttend sau đăng nhập SSO local (không VNeID).
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(__dirname, 'probe-ui-20261215.json');
const SHOT = path.join(__dirname, 'probe-shots');

function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: parts[1], pass: parts[2] };
}

async function snap(page) {
  return page.evaluate(() => {
    const nav = [];
    const seen = new Set();
    const push = (text, href, tag) => {
      const t = (text || '').replace(/\s+/g, ' ').trim();
      if (!t || t.length > 60) return;
      const k = `${t}|${href || ''}`;
      if (seen.has(k)) return;
      seen.add(k);
      nav.push({ text: t, href: href || '', tag });
    };
    document.querySelectorAll('a, [role="menuitem"], .ant-menu-item, .ant-menu-submenu-title, .el-menu-item, nav li, aside a, .sidebar a, .MuiListItemButton-root').forEach((el) => {
      push(el.innerText, el.closest('a')?.getAttribute('href') || el.getAttribute('href'), el.tagName);
    });
    return {
      url: location.href,
      title: document.title,
      headings: [...document.querySelectorAll('h1,h2,h3,.page-title,.ant-page-header-heading-title')]
        .map((e) => e.innerText.trim()).filter(Boolean).slice(0, 15),
      nav,
      buttons: [...document.querySelectorAll('button, a.ant-btn, .btn')]
        .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
        .filter((t) => t && t.length < 40)
        .filter((t, i, a) => a.indexOf(t) === i)
        .slice(0, 50),
      inputs: [...document.querySelectorAll('input:not([type=hidden]), select, textarea')]
        .filter((e) => e.offsetParent !== null)
        .map((e) => ({
          tag: e.tagName.toLowerCase(),
          type: e.type || '',
          name: e.name || '',
          id: e.id || '',
          placeholder: e.placeholder || '',
          label: e.labels?.[0]?.innerText?.trim() || '',
        }))
        .slice(0, 40),
      tables: document.querySelectorAll('table, .ant-table, .MuiDataGrid-root').length,
      bodyPreview: (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400),
    };
  });
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForURL(/authserver-qctech|Account\/Login|i-attendance/, { timeout: 30000 });
  await page.waitForTimeout(1000);

  // Form SSO local
  await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').fill(user);
  await page.locator('#AuthLoginPassword, input[name="LoginInput.Password"]').fill(pass);

  // Chỉ bấm nút Đăng nhập của form local — tránh «Đăng nhập bằng VNeID»
  const localBtn = page.locator('form.auth-form-stack button[type="submit"], form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ });
  if (await localBtn.count()) {
    await localBtn.first().click();
  } else {
    // fallback: nút Đăng nhập đầu tiên không chứa VNeID
    await page.locator('button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  }

  // Chờ về app Attendance
  await page.waitForURL(/i-attendance\.ddns\.net/, { timeout: 60000 });
  await page.waitForTimeout(2500);
}

async function main() {
  fs.mkdirSync(SHOT, { recursive: true });
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  await login(page, user, pass);
  await page.screenshot({ path: path.join(SHOT, '02-after-login.png'), fullPage: true });
  const home = await snap(page);

  const screens = [{ menu: '(home sau login)', ...home, shot: '02-after-login.png' }];

  // Ưu tiên click link có href nội bộ
  const candidates = home.nav
    .filter((n) => n.text && !/đăng xuất|logout|vneid|english|tiếng/i.test(n.text))
    .slice(0, 40);

  for (const item of candidates) {
    try {
      if (item.href && item.href.startsWith('http') && !item.href.includes('i-attendance')) continue;

      let clicked = false;
      if (item.href && item.href !== '#' && !item.href.startsWith('javascript')) {
        const abs = item.href.startsWith('http') ? item.href : new URL(item.href, page.url()).href;
        if (abs.includes('i-attendance') || abs.includes('sgddtlangson') || abs.startsWith(BASE) || item.href.startsWith('/')) {
          await page.goto(abs.startsWith('http') ? abs : new URL(item.href, BASE).href, {
            waitUntil: 'domcontentloaded',
            timeout: 30000,
          });
          clicked = true;
        }
      }
      if (!clicked) {
        const link = page.getByRole('link', { name: item.text, exact: true }).first();
        if (await link.count() && await link.isVisible()) {
          await link.click({ timeout: 5000 });
          clicked = true;
        }
      }
      if (!clicked) continue;

      await page.waitForTimeout(1500);
      // bỏ qua nếu vẫn ở auth
      if (page.url().includes('authserver-qctech') || page.url().includes('dancuquocgia')) {
        await page.goto(BASE, { waitUntil: 'domcontentloaded' });
        continue;
      }
      const s = await snap(page);
      const safe = item.text.replace(/[^\w\u00C0-\u1EF9]+/gi, '_').slice(0, 36);
      const shot = `${String(screens.length).padStart(2, '0')}-${safe}.png`;
      await page.screenshot({ path: path.join(SHOT, shot) });
      screens.push({
        menu: item.text,
        hrefFromNav: item.href,
        url: s.url,
        title: s.title,
        headings: s.headings,
        buttons: s.buttons,
        inputs: s.inputs,
        tables: s.tables,
        bodyPreview: s.bodyPreview,
        shot,
      });
    } catch (e) {
      screens.push({ menu: item.text, error: String(e.message || e) });
    }
  }

  // Quét thêm các route đoán từ Excel nếu chưa có
  const guessRoutes = [
    '/dashboard', '/devices', '/device', '/students', '/schools', '/classes',
    '/attendance', '/reports', '/settings', '/users', '/sync', '/face',
  ];
  for (const r of guessRoutes) {
    const url = `${BASE.replace(/\/$/, '')}${r}`;
    try {
      const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(1000);
      if (page.url().includes('authserver')) continue;
      const s = await snap(page);
      if (s.bodyPreview.length < 20 && (res?.status() || 0) >= 400) continue;
      const already = screens.some((x) => x.url === s.url);
      if (already) continue;
      const shot = `route-${r.replace(/\W+/g, '_')}.png`;
      await page.screenshot({ path: path.join(SHOT, shot) });
      screens.push({
        menu: `[route] ${r}`,
        url: s.url,
        status: res?.status(),
        headings: s.headings,
        buttons: s.buttons,
        inputs: s.inputs,
        tables: s.tables,
        bodyPreview: s.bodyPreview,
        shot,
      });
    } catch {
      /* ignore */
    }
  }

  const report = {
    probedAt: new Date().toISOString(),
    base: BASE,
    alias: 'admin_A',
    auth: 'SSO local authserver-qctech (không VNeID)',
    homeNav: home.nav,
    homeUrl: home.url,
    screens,
  };
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({
    out: OUT,
    homeUrl: home.url,
    navCount: home.nav.length,
    screenCount: screens.length,
    screens: screens.map((s) => ({
      menu: s.menu,
      url: s.url,
      h: s.headings?.[0],
      btns: s.buttons?.length || 0,
      inputs: s.inputs?.length || 0,
      tables: s.tables || 0,
      err: s.error,
    })),
  }, null, 2));

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
