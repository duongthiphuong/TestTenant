import { chromium } from 'playwright';

const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'admin';
const PASS = 'AdminLS@1212';

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();

// 1. Check Public home
await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 60000 });
const publicInfo = await page.evaluate(() => {
  const title = document.title;
  const navLinks = [...document.querySelectorAll('header a, nav a')].map(a => ({
    text: (a.innerText || '').trim().replace(/\s+/g, ' '),
    href: a.getAttribute('href'),
  })).filter(x => x.text && x.href);
  const headings = [...document.querySelectorAll('h1, h2, h3')].map(h => (h.innerText || '').trim()).filter(Boolean).slice(0, 30);
  return { title, navLinks, headings };
});
console.log('=== PUBLIC ===');
console.log(JSON.stringify(publicInfo, null, 2));

// 2. Login Admin
await page.goto(BASE + '/Admin', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(800);
if (await page.locator('input[type="password"]').count()) {
  for (const s of ['#LoginInput_UserNameOrEmailAddress', 'input[name="UserName"]', '#UserName', 'input:not([type="password"]):not([type="hidden"])']) {
    const el = page.locator(s).first();
    if (await el.count()) { await el.fill(USER); break; }
  }
  await page.locator('input[type="password"]').first().fill(PASS);
  await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
  await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
}
console.log('=== ADMIN LOGGED IN ===', page.url());

const adminLinks = await page.evaluate(() => {
  const seen = new Set();
  const out = [];
  document.querySelectorAll('#left-nav a, .left-sidebar a, nav a, .menu-admin a').forEach(a => {
    const href = a.getAttribute('href');
    const text = (a.innerText || '').trim().replace(/\s+/g, ' ');
    if (href && href !== '#' && !href.startsWith('javascript') && text && !seen.has(href)) {
      seen.add(href);
      out.push({ text, href });
    }
  });
  return out;
});
console.log('=== ADMIN LINKS ===');
console.log(JSON.stringify(adminLinks, null, 2));

await browser.close();
