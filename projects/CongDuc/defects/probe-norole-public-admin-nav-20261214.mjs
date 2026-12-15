/**
 * Phase 1.5 — account qa_role_norole trên trang công khai:
 * còn link điều hướng vào Quản trị? Click có lỗi?
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'qa_role_norole';
const PASS = '1q2w3E*';

const PUBLIC_PAGES = [
  { name: 'home', path: '/' },
  { name: 'bang_vang', path: '/bang-vang' },
  { name: 'tin_tuc', path: '/tin-tuc' },
  { name: 'cong_duc', path: '/cong-duc' },
  { name: 'lien_he', path: '/lien-he' },
];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

// Login via public Login
await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', USER);
await page.fill('#LoginForm_Password', PASS);
const rem = page.locator('#LoginForm_RememberMe');
if (await rem.count()) await rem.check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2500);

const afterLogin = { href: page.url(), title: await page.title() };

const results = [];
for (const p of PUBLIC_PAGES) {
  const item = { name: p.name, path: p.path };
  try {
    await page.goto(`${BASE}${p.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);
    item.href = page.url();

    const nav = await page.evaluate(() => {
      const links = [...document.querySelectorAll('a[href], button')].map((el) => {
        const href = el.getAttribute('href') || '';
        const text = (el.innerText || el.getAttribute('aria-label') || el.title || '').trim().replace(/\s+/g, ' ');
        return { tag: el.tagName, href, text: text.slice(0, 80), cls: String(el.className || '').slice(0, 80) };
      });
      const adminish = links.filter((l) => {
        const t = `${l.href} ${l.text}`.toLowerCase();
        return (
          /\/admin\b|quản trị|quan tri|dashboard|dashboard|trang quản|vào quản|admin panel|management/i.test(t) ||
          (/admin/i.test(l.href) && !/administrator/i.test(l.href))
        );
      });
      // user menu items
      const userMenu = [...document.querySelectorAll('.dropdown-menu a, .dropdown-item, #navbarDropdown, [class*="user"] a, header a')]
        .map((el) => ({
          href: el.getAttribute('href') || '',
          text: (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 100),
        }))
        .filter((x) => x.text || /admin/i.test(x.href));
      return { adminish, userMenu: userMenu.slice(0, 40) };
    });
    item.nav = nav;

    // Try open account dropdown then re-scan
    const dd = page.locator('#navbarDropdown, .dropdown-toggle, button:has-text("qa_role"), a:has-text("qa_role"), [aria-label*="account" i]').first();
    if (await dd.count()) {
      await dd.click({ force: true }).catch(() => {});
      await page.waitForTimeout(500);
      item.afterDropdown = await page.evaluate(() =>
        [...document.querySelectorAll('.dropdown-menu.show a, .dropdown-menu a, .dropdown-item')]
          .map((el) => ({
            href: el.getAttribute('href') || '',
            text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 100),
          }))
          .filter((x) => x.text || x.href),
      );
    }

    const adminLink =
      (item.afterDropdown || []).find((l) => /admin|quản trị|quan tri/i.test(`${l.href} ${l.text}`)) ||
      (item.nav.adminish || [])[0];

    item.adminLink = adminLink || null;
    item.hasAdminNav = !!adminLink;

    if (adminLink?.href) {
      const abs = new URL(adminLink.href, page.url()).href;
      const clickPage = await context.newPage();
      const resp = await clickPage.goto(abs, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch((e) => ({ error: e.message }));
      await clickPage.waitForTimeout(1000);
      item.clickResult = await clickPage.evaluate(() => ({
        href: location.href,
        title: document.title,
        text: (document.body?.innerText || '').slice(0, 500),
        statusHints: /access denied|403|500|lỗi|không có quyền|forbidden|unauthorized|exception/i.test(
          document.body?.innerText || '',
        ),
      }));
      item.clickResult.http = resp?.status?.() ?? null;
      item.clickResult.gotoError = resp?.error || null;
      await clickPage.screenshot({ path: path.join(dir, `_shot_norole_admin_click_${p.name}.png`), fullPage: false });
      await clickPage.close();
      item.status = item.clickResult.statusHints || (item.clickResult.http && item.clickResult.http >= 400) ? 'FAIL' : 'CHECK';
    } else {
      item.status = 'PASS_NO_ADMIN_NAV';
    }

    await page.screenshot({ path: path.join(dir, `_shot_norole_public_${p.name}.png`), fullPage: false });
  } catch (e) {
    item.status = 'ERROR';
    item.error = String(e.message || e).slice(0, 400);
  }
  results.push(item);
  console.log(item.name, item.status, item.adminLink?.text || item.adminLink?.href || '-', item.clickResult?.http, item.clickResult?.href?.slice(0, 80));
}

await browser.close();
const summary = {
  afterLogin,
  fail: results.filter((r) => r.status === 'FAIL' || (r.hasAdminNav && r.status === 'CHECK')),
  pass: results.filter((r) => r.status === 'PASS_NO_ADMIN_NAV'),
  results,
};
fs.writeFileSync(path.join(dir, '_probe-norole-public-admin-nav-20261214.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ afterLogin, fail: summary.fail.map((f) => ({ name: f.name, adminLink: f.adminLink, click: f.clickResult })), pass: summary.pass.map((p) => p.name) }, null, 2));
