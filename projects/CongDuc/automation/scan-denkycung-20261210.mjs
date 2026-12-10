import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from '../../../node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = path.resolve(__dirname, '..');
const ACCOUNT_MD = path.join(PROJECT_DIR, 'account.md');
const OUT_JSON = path.join(PROJECT_DIR, 'Docs', 'scan-denkycung-20261210.json');

const BASE = 'https://congduclangson.ddns.net/denkycung';

function readAccount(alias) {
  const txt = fs.readFileSync(ACCOUNT_MD, 'utf8');
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
    if (m && m[1].trim() === alias) {
      return { user: m[2].trim(), pass: m[3].trim(), url: m[4].trim() };
    }
  }
  throw new Error(`Alias ${alias} not found in account.md`);
}

function clean(s) {
  return (s || '').replace(/\s+/g, ' ').trim();
}

async function inspectPageStructure(page) {
  return await page.evaluate(() => {
    const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
    const root = document.querySelector('.ta-content, main, #content') || document.body;
    const title = clean(document.title);
    const headings = [...root.querySelectorAll('h1, h2, h3, h4')].map(h => clean(h.innerText)).filter(Boolean).slice(0, 15);
    const tabs = [...root.querySelectorAll('.nav-tabs a, .nav-tabs button, .nav-pills a, .nav-pills button, [role="tab"]')]
      .map(el => ({ text: clean(el.innerText), href: el.getAttribute('href') || '' }))
      .filter(x => x.text);
    const tableHeaders = [...root.querySelectorAll('table')].map(tbl =>
      [...tbl.querySelectorAll('thead th')].map(th => clean(th.innerText)).filter(Boolean)
    ).filter(arr => arr.length > 0);
    const rowCount = root.querySelectorAll('table tbody tr').length;
    const filters = [...root.querySelectorAll('form input, form select, .filter input, .filter select, .search input, .search select, [class*="filter"] input, [class*="filter"] select')]
      .filter(el => el.type !== 'hidden' && el.offsetParent !== null)
      .map(el => ({
        tag: el.tagName.toLowerCase(),
        type: el.type || '',
        name: el.name || el.id || '',
        placeholder: el.placeholder || '',
        options: el.tagName === 'SELECT' ? [...el.options].map(o => clean(o.text)).slice(0, 15) : undefined,
      }));
    const buttons = [...root.querySelectorAll('button, a.btn, input[type="submit"]')]
      .filter(el => el.offsetParent !== null)
      .map(el => ({
        text: clean(el.innerText || el.value),
        href: el.getAttribute('href') || '',
        type: el.getAttribute('type') || '',
        dataTarget: el.getAttribute('data-bs-target') || el.getAttribute('data-target') || '',
        onclick: (el.getAttribute('onclick') || '').slice(0, 80),
      }))
      .filter(x => x.text);
    // Deduplicate buttons by text+href
    const seenBtn = new Set();
    const uniqBtns = [];
    for (const b of buttons) {
      const k = `${b.text}|${b.href}|${b.dataTarget}`;
      if (!seenBtn.has(k)) { seenBtn.add(k); uniqBtns.push(b); }
    }
    const statCards = [...root.querySelectorAll('.stat-card, .cd-stat-card, .kpi-card, .card-title, .summary-card')]
      .map(el => clean(el.innerText).slice(0, 100))
      .filter(Boolean)
      .slice(0, 12);
    const hasPagination = !!root.querySelector('.pagination, [aria-label*="page"], select[name*="pageSize"], select[id*="pageSize"]');
    const modals = [...document.querySelectorAll('.modal')].map(m => {
      const mTitle = clean(m.querySelector('.modal-title, h5, h4')?.innerText);
      const fields = [...m.querySelectorAll('input, select, textarea')]
        .filter(el => el.type !== 'hidden')
        .map(el => {
          const id = el.id || '';
          const lbl = id ? m.querySelector(`label[for="${CSS.escape(id)}"]`) : el.closest('.mb-3, .form-group, div')?.querySelector('label');
          return {
            tag: el.tagName.toLowerCase(),
            type: el.type || '',
            name: el.name || id || '',
            label: clean(lbl?.innerText),
            required: el.required || (lbl?.innerText || '').includes('*'),
            placeholder: el.placeholder || '',
            readonly: el.readOnly || el.disabled || false,
            options: el.tagName === 'SELECT' ? [...el.options].map(o => clean(o.text)).slice(0, 15) : undefined,
          };
        });
      const submitBtns = [...m.querySelectorAll('button, input[type="submit"]')].map(b => clean(b.innerText || b.value)).filter(Boolean);
      return { id: m.id || '', title: mTitle, fields, submitBtns };
    }).filter(m => m.title || m.fields.length > 0);

    return { title, headings, tabs, tableHeaders, rowCount, filters, buttons: uniqBtns.slice(0, 30), statCards, hasPagination, modals };
  });
}

(async () => {
  const cred = readAccount('host_admin');
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();

  const result = {
    scannedAt: new Date().toISOString(),
    targetBase: BASE,
    accountAlias: 'host_admin',
    publicSite: {},
    publicRoutes: [],
    adminLoginUrl: '',
    adminSidebar: [],
    adminPages: [],
    createPages: [],
  };

  // 1. Public home + nav
  console.log('Scanning public site...');
  try {
    const resp = await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(600);
    const pub = await page.evaluate(() => {
      const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
      const navLinks = [...document.querySelectorAll('header a, nav a, footer a')]
        .map(a => ({ text: clean(a.innerText), href: a.getAttribute('href') || '' }))
        .filter(x => x.text && x.href && !x.href.startsWith('javascript'));
      const seen = new Set();
      const uniq = [];
      for (const l of navLinks) {
        const k = `${l.text}|${l.href}`;
        if (!seen.has(k)) { seen.add(k); uniq.push(l); }
      }
      const sections = [...document.querySelectorAll('h1, h2, h3')].map(h => clean(h.innerText)).filter(Boolean).slice(0, 30);
      return { title: clean(document.title), navLinks: uniq, sections };
    });
    result.publicSite = { status: resp?.status(), url: page.url(), ...pub };
  } catch (e) {
    result.publicSite = { error: e.message };
  }

  // Probe known public / operational routes
  const probePublic = [
    '/cong-duc', '/bang-vang', '/tra-cuu', '/cong-khai-thu-chi', '/tin-tuc',
    '/di-tich', '/ban-do', '/lien-he', '/tim-kiem',
    '/tiep-nhan-cong-duc', '/ban-ve', '/mua-ve', '/soat-ve', '/man-hinh-khach',
  ];
  for (const r of probePublic) {
    try {
      const resp = await page.goto(BASE + r, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(400);
      const info = await inspectPageStructure(page);
      result.publicRoutes.push({ path: r, finalUrl: page.url(), status: resp?.status(), title: info.title, headings: info.headings.slice(0, 6), buttons: info.buttons.slice(0, 10).map(b => b.text) });
    } catch (e) {
      result.publicRoutes.push({ path: r, error: e.message });
    }
  }

  // 2. Login Admin
  console.log('Logging into Admin...');
  await page.goto(BASE + '/Admin', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(800);
  result.adminLoginUrl = page.url();
  if (await page.locator('input[type="password"]').count()) {
    for (const sel of ['#LoginInput_UserNameOrEmailAddress', 'input[name="UserName"]', '#UserName', 'input:not([type="password"]):not([type="hidden"])']) {
      const el = page.locator(sel).first();
      if (await el.count()) { await el.fill(cred.user); break; }
    }
    await page.locator('input[type="password"]').first().fill(cred.pass);
    await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
    await page.waitForLoadState('networkidle', { timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(1500);
  }
  console.log('Admin URL after login:', page.url());

  // 3. Extract full sidebar menu tree
  const sidebar = await page.evaluate(() => {
    const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
    const nav = document.querySelector('#left-nav, .left-sidebar, .menu-admin, nav[aria-label*="Admin"]') || document;
    const links = [];
    const seen = new Set();
    nav.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href') || '';
      const text = clean(a.innerText);
      if (!href || href === '#' || href.startsWith('javascript') || !text) return;
      // find parent group label if any
      let group = '';
      const parentLi = a.closest('ul')?.closest('li');
      if (parentLi) {
        const direct = parentLi.querySelector(':scope > a, :scope > span, :scope > div');
        if (direct && direct !== a) group = clean(direct.innerText);
      }
      if (!seen.has(href)) {
        seen.add(href);
        links.push({ group, text, href });
      }
    });
    return links;
  });
  result.adminSidebar = sidebar;
  console.log(`Found ${sidebar.length} admin sidebar links.`);

  // 4. Visit all Admin links (prioritize all /Admin/ links, skip logout)
  const adminLinksToVisit = sidebar.filter(l =>
    l.href.includes('/Admin') &&
    !l.href.toLowerCase().includes('logout') &&
    !l.href.toLowerCase().includes('signout')
  );

  const visitedHrefs = new Set();
  const createHrefs = new Set();

  for (const item of adminLinksToVisit) {
    const fullUrl = item.href.startsWith('http') ? item.href : `https://congduclangson.ddns.net${item.href}`;
    if (visitedHrefs.has(fullUrl)) continue;
    visitedHrefs.add(fullUrl);
    console.log(`Visiting [${item.group || 'Root'}] ${item.text} -> ${item.href}`);
    try {
      const resp = await page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(300);
      const struct = await inspectPageStructure(page);
      result.adminPages.push({
        group: item.group,
        menuText: item.text,
        href: item.href,
        finalUrl: page.url(),
        status: resp?.status(),
        ...struct,
      });
      // collect Create/Add/New subpage links within Merit/CongDuc/BanVe/TinTuc
      for (const b of struct.buttons) {
        if (b.href && (b.href.includes('/Create') || b.href.includes('/Them') || b.href.includes('/Tao') || b.href.includes('/New')) &&
            (item.href.includes('/Merit/') || item.href.includes('/TinTuc') || item.href.includes('/Devices'))) {
          createHrefs.add(JSON.stringify({ parent: item.text, btnText: b.text, href: b.href }));
        }
      }
    } catch (e) {
      result.adminPages.push({
        group: item.group,
        menuText: item.text,
        href: item.href,
        error: e.message,
      });
    }
  }

  // 5. Inspect Create/Add subpages (read-only)
  for (const raw of createHrefs) {
    const c = JSON.parse(raw);
    const fullUrl = c.href.startsWith('http') ? c.href : `https://congduclangson.ddns.net${c.href}`;
    console.log(`Inspecting create page: ${c.parent} -> ${c.btnText} (${c.href})`);
    try {
      const resp = await page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(400);
      const formFields = await page.evaluate(() => {
        const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
        const root = document.querySelector('.ta-content, main') || document.body;
        return [...root.querySelectorAll('input, select, textarea')]
          .filter(el => el.type !== 'hidden')
          .map(el => {
            const id = el.id || '';
            const lbl = id ? root.querySelector(`label[for="${CSS.escape(id)}"]`) : el.closest('.mb-3, .form-group, div')?.querySelector('label');
            return {
              tag: el.tagName.toLowerCase(),
              type: el.type || '',
              name: el.name || id || '',
              label: clean(lbl?.innerText),
              required: el.required || (lbl?.innerText || '').includes('*'),
              placeholder: el.placeholder || '',
              readonly: el.readOnly || el.disabled || false,
              options: el.tagName === 'SELECT' ? [...el.options].map(o => clean(o.text)).slice(0, 15) : undefined,
            };
          });
      });
      result.createPages.push({ ...c, status: resp?.status(), fields: formFields });
    } catch (e) {
      result.createPages.push({ ...c, error: e.message });
    }
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify(result, null, 2), 'utf8');
  console.log(`Saved full scan to ${OUT_JSON}`);
  await browser.close();
})();
