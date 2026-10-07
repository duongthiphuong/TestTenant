import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { chromium } = require(process.env.TEMP + '/qc-browser/node_modules/playwright-core');
for (const line of readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const BASE = 'https://ubmattran-caobang.ddns.net';
const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', process.env.MTTQ_ADMIN_USER);
await page.fill('input[name="LoginInput.Password"]', process.env.MTTQ_ADMIN_PASS);
await Promise.all([
  page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 60000 }).catch(() => {}),
  page.click('button[type="submit"]'),
]);
await page.goto(BASE + '/admin/Home', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const menu = await page.evaluate(() => {
  const t = (el) => (el.innerText || '').replace(/\s+/g, ' ').trim();
  return [...document.querySelectorAll('nav a[href], .lpx-sidebar a[href], aside a[href], .menu a[href]')].map((a) => ({
    text: t(a).slice(0, 80),
    href: a.getAttribute('href'),
  }));
});
await page.goto(BASE + '/admin/SettingManagement', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
const tabs = await page.evaluate(() => [...document.querySelectorAll('a,button')].map((el) => ({
  text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
  href: el.getAttribute('href'),
})).filter((x) => x.text && x.text.length < 60));
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'results', 'crawl-man-hinh', '2026-10-04', 'menu-quan-tri.json');
writeFileSync(out, JSON.stringify({ menu, tabs }, null, 2));
console.log('MENU', menu.length);
const seen = new Set();
for (const m of menu) {
  const k = m.text + '|' + m.href;
  if (seen.has(k)) continue;
  seen.add(k);
  console.log((m.href || '').padEnd(52), m.text);
}
console.log('--- TABS ---');
for (const x of tabs) if (x.href && x.href.includes('/admin')) console.log(x.href, '|', x.text);
await browser.close();
