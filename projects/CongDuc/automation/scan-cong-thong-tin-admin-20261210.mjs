import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from '../../../node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = path.resolve(__dirname, '..');
const ACCOUNT_MD = path.join(PROJECT_DIR, 'account.md');
const OUT_JSON = path.join(PROJECT_DIR, 'Docs', 'scan-cong-thong-tin-admin-20261210.json');
const BASE = 'https://congduclangson.ddns.net/denkycung';

function readAccount(alias) {
  const txt = fs.readFileSync(ACCOUNT_MD, 'utf8');
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
    if (m && m[1].trim() === alias) return { user: m[2].trim(), pass: m[3].trim() };
  }
  throw new Error('Alias not found');
}

(async () => {
  const cred = readAccount('host_admin');
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();

  await page.goto(BASE + '/Admin', { waitUntil: 'networkidle', timeout: 45000 });
  if (await page.locator('input[type="password"]').count()) {
    for (const sel of ['#LoginInput_UserNameOrEmailAddress', 'input[name="UserName"]', '#UserName', 'input:not([type="password"]):not([type="hidden"])']) {
      const el = page.locator(sel).first();
      if (await el.count()) { await el.fill(cred.user); break; }
    }
    await page.locator('input[type="password"]').first().fill(cred.pass);
    await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
    await page.waitForLoadState('networkidle', { timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(1000);
  }

  // Click tab "Cổng thông tin"
  await page.locator('button.merit-domain__btn', { hasText: 'Cổng thông tin' }).first().click();
  await page.waitForTimeout(600);

  // Extract all sections & their child links in the active domain
  const domainTree = await page.evaluate(() => {
    const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
    const nav = document.querySelector('#left-nav, .ta-left-sidebar, #ta-left-sidebar') || document.body;
    const sections = [];
    // Find visible top-level li items
    const topItems = [...nav.querySelectorAll('ul.menu-admin > li, #left-nav > ul > li, ul.nav > li')].filter(li => li.offsetParent !== null);
    for (const li of topItems) {
      const headerEl = li.querySelector(':scope > a, :scope > button, :scope > span');
      const secName = clean(headerEl?.innerText);
      const links = [...li.querySelectorAll('a[href]')]
        .map(a => ({ text: clean(a.innerText), href: a.getAttribute('href') || '' }))
        .filter(x => x.text && x.href && x.href !== '#' && !x.href.startsWith('javascript'));
      if (secName || links.length) {
        sections.push({ section: secName, links });
      }
    }
    return sections;
  });

  console.log('=== CỔNG THÔNG TIN SIDEBAR TREE ===');
  for (const s of domainTree) {
    console.log(`\n[${s.section}] (${s.links.length} items)`);
    for (const l of s.links) {
      console.log(`  - ${l.text} -> ${l.href}`);
    }
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify({ scannedAt: new Date().toISOString(), domainTree }, null, 2), 'utf8');
  await browser.close();
})();
