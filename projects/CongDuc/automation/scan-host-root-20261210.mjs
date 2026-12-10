import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from '../../../node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_JSON = path.resolve(__dirname, '../Docs/scan-host-root-20261210.json');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  const result = { scannedAt: new Date().toISOString(), baseUrl: 'https://congduclangson.ddns.net/' };

  // 1. Public root
  await page.goto('https://congduclangson.ddns.net/', { waitUntil: 'networkidle', timeout: 30000 });
  result.publicRoot = await page.evaluate(() => {
    const clean = s => (s || '').replace(/\s+/g, ' ').trim();
    const links = [...document.querySelectorAll('a[href]')].map(a => ({
      text: clean(a.innerText),
      href: a.getAttribute('href'),
      inHeader: !!a.closest('header, nav'),
      inFooter: !!a.closest('footer')
    })).filter(x => x.text || x.href);
    const buttons = [...document.querySelectorAll('button')].map(b => clean(b.innerText)).filter(Boolean);
    const forms = [...document.querySelectorAll('form')].map(f => ({
      action: f.getAttribute('action'),
      method: f.getAttribute('method'),
      inputs: [...f.querySelectorAll('input, textarea, select')].map(i => i.name || i.id || i.placeholder)
    }));
    const h1 = [...document.querySelectorAll('h1')].map(h => clean(h.innerText));
    const h2 = [...document.querySelectorAll('h2')].map(h => clean(h.innerText));
    const stats = [...document.querySelectorAll('.stat, [class*="stat"], [class*="counter"], [data-count], [data-target]')].map(el => clean(el.innerText)).filter(Boolean);
    return { title: document.title, url: location.href, h1, h2, links, buttons, forms, stats: stats.slice(0, 20) };
  });

  // 2. Host Admin login
  await page.goto('https://congduclangson.ddns.net/admin', { waitUntil: 'networkidle', timeout: 30000 });
  result.adminRedirectUrl = page.url();
  if (page.url().toLowerCase().includes('login')) {
    await page.locator('input[name*="UserName"], input[type="text"]').first().fill('admin');
    await page.locator('input[type="password"]').first().fill(process.env.HOST_ADMIN_PASS || '');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {}),
      page.locator('button[type="submit"], input[type="submit"]').first().click()
    ]);
  }
  result.afterLoginUrl = page.url();

  // Check domain tabs if any
  const domainBtns = await page.evaluate(() => {
    const clean = s => (s || '').replace(/\s+/g, ' ').trim();
    return [...document.querySelectorAll('.merit-domain__btn, .domain-switcher button, .domain-switcher a')].map((el, idx) => ({
      idx,
      text: clean(el.innerText),
      active: el.classList.contains('active') || el.getAttribute('aria-selected') === 'true'
    }));
  });

  const collectSidebar = async () => page.evaluate(() => {
    const clean = s => (s || '').replace(/\s+/g, ' ').trim();
    const navLinks = [...document.querySelectorAll('#left-nav a[href], .ta-left-sidebar a[href], aside a[href], nav.admin-menu a[href]')].map(a => {
      const visible = !!(a.offsetParent || a.getClientRects().length);
      return { text: clean(a.innerText), href: a.getAttribute('href'), visible };
    }).filter(x => x.text && x.href && !x.href.startsWith('#'));
    const headerItems = [...document.querySelectorAll('header a, header button, .ta-navbar-top a, .ta-navbar-top button')].map(el => ({
      text: clean(el.innerText),
      href: el.getAttribute('href') || '',
      title: el.getAttribute('title') || ''
    })).filter(x => x.text || x.title);
    const headings = [...document.querySelectorAll('main h1, main h2, .ta-content h1, .ta-content h2')].map(h => clean(h.innerText)).filter(Boolean);
    return { title: document.title, url: location.href, navLinks, headerItems, headings };
  });

  result.hostAdmin = { domainBtns, defaultView: await collectSidebar() };

  // Also check each domain tab if present
  if (domainBtns.length > 0) {
    result.hostAdmin.byDomainTab = {};
    for (const btn of domainBtns) {
      await page.locator('.merit-domain__btn').nth(btn.idx).click().catch(() => {});
      await page.waitForTimeout(400);
      result.hostAdmin.byDomainTab[btn.text] = await collectSidebar();
    }
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify(result, null, 2), 'utf8');
  console.log('Saved:', OUT_JSON);
  console.log('Public links:', result.publicRoot.links.length, '| forms:', result.publicRoot.forms.length);
  console.log('Domain tabs:', domainBtns.map(d => d.text));
  console.log('Default navLinks:', result.hostAdmin.defaultView.navLinks.length);
  for (const [k, v] of Object.entries(result.hostAdmin.byDomainTab || {})) {
    console.log(`Tab [${k}]:`, v.navLinks.filter(x => x.visible).length, 'visible /', v.navLinks.length, 'total');
  }

  await browser.close();
})();
