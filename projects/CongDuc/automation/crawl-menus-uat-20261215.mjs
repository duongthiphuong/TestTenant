/**
 * Crawl cây menu thật trên UAT CongDuc (denkycung) — 2026-12-15
 * Domain switcher: Di tích (finance) / Cổng thông tin (portal)
 * Sidebar: ul.menu-admin > li.has-items[data-merit-domain] > figure > collapse
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from '../../../node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(PROJECT, 'results', 'crawl-menus-uat-20261215');
const BASE = 'https://congduclangson.ddns.net/denkycung';
const ORIGIN = 'https://congduclangson.ddns.net';

fs.mkdirSync(OUT_DIR, { recursive: true });

function readAccount(alias) {
  const txt = fs.readFileSync(path.join(PROJECT, 'account.md'), 'utf8');
  for (const line of txt.split(/\r?\n/)) {
    const cells = line.split('|').map((c) => c.replace(/`/g, '').trim());
    if (cells[1] === alias) return { user: cells[2], pass: cells[3] };
  }
  throw new Error('Alias not found: ' + alias);
}

async function loginAdmin(page, cred) {
  await page.goto(`${BASE}/Admin`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(800);
  if (!(await page.locator('input[type="password"]').count())) return true;
  await page.locator('input[name="LoginForm.UserName"], #LoginForm_UserName').first().fill(cred.user);
  await page.locator('input[type="password"]').first().fill(cred.pass);
  await page.locator('button:has-text("Đăng nhập"), button[type="submit"]').first().click();
  await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1200);
  if (await page.locator('input[type="password"]').count()) return false;
  await page
    .goto(`${BASE}/Admin/Merit/CongDuc/Dashboard`, { waitUntil: 'domcontentloaded', timeout: 45000 })
    .catch(() => {});
  await page.waitForTimeout(800);
  return true;
}

async function expandAllCollapses(page) {
  // Force-show mọi collapse thuộc LI đang hiện (Bootstrap click không ổn định khi đổi domain)
  await page.evaluate(() => {
    for (const li of document.querySelectorAll('ul.menu-admin > li')) {
      if (li.hidden || getComputedStyle(li).display === 'none') continue;
      for (const c of li.querySelectorAll(':scope > figure > ul.collapse, :scope ul.collapse')) {
        c.classList.add('show');
        c.style.height = 'auto';
        c.style.display = 'block';
      }
      const btn = li.querySelector(':scope > figure > figcaption > button.item-label');
      if (btn) {
        btn.classList.remove('collapsed');
        btn.setAttribute('aria-expanded', 'true');
      }
    }
  });
  await page.waitForTimeout(200);
}

async function listDomains(page) {
  return page.evaluate(() => {
    const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
    return [...document.querySelectorAll('button.merit-domain__btn')].map((b) => ({
      label: clean(b.innerText || b.getAttribute('title')),
      domain: b.getAttribute('data-domain') || '',
      selected: b.getAttribute('aria-selected') === 'true',
    }));
  });
}

async function switchDomain(page, label) {
  return page.evaluate((label) => {
    const btns = [...document.querySelectorAll('button.merit-domain__btn')];
    const b = btns.find((el) => {
      const t = (el.innerText || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
      return t === label || t.includes(label);
    });
    if (!b) return { ok: false };
    b.click();
    return {
      ok: true,
      domain: b.getAttribute('data-domain'),
      selected: b.getAttribute('aria-selected'),
    };
  }, label);
}

async function extractSidebarTree(page, domainLabel, domainKey) {
  return page.evaluate(
    ({ domainLabel, domainKey }) => {
      // textContent / .title — không dùng innerText (rỗng khi collapse display:none)
      const labelOf = (el) => {
        if (!el) return '';
        const t = el.querySelector?.(':scope > .title, .title');
        return ((t && t.textContent) || el.textContent || '').replace(/\s+/g, ' ').trim();
      };
      const nav = document.querySelector('ul.menu-admin');
      if (!nav) return { domain: domainLabel, domainKey, sections: [], flat: [], itemCount: 0 };

      const sections = [];
      const flat = [];
      const seen = new Set();

      function add(section, text, href) {
        if (!text) return;
        let url = href || '';
        if (!url || url === '#' || url.startsWith('javascript:')) return;
        try {
          const u = new URL(url, location.href);
          if (u.origin !== location.origin) return;
          url = u.pathname + u.search + u.hash;
        } catch {
          return;
        }
        if (/logout|signout/i.test(url)) return;
        if (seen.has(url)) return;
        seen.add(url);
        const row = { domain: domainLabel, domainKey, section, text, path: url };
        flat.push(row);
        let sec = sections.find((s) => s.section === section);
        if (!sec) {
          sec = { section, items: [] };
          sections.push(sec);
        }
        sec.items.push({ text, path: url });
      }

      for (const li of [...nav.children]) {
        if (li.tagName !== 'LI') continue;
        if (li.hidden || li.hasAttribute('hidden')) continue;
        if (getComputedStyle(li).display === 'none') continue;
        const liDomain = li.getAttribute('data-merit-domain');
        if (domainKey && liDomain && liDomain !== domainKey) continue;

        const btn = li.querySelector(':scope > figure > figcaption > button.item-label');
        const secName =
          labelOf(btn) ||
          (li.querySelector(':scope > figure > ul.collapse')?.getAttribute('data-title') || '').trim() ||
          'Khác';
        const real = [...li.querySelectorAll('a[href]')].filter((a) => {
          const href = a.getAttribute('href') || '';
          return href && href !== '#' && !href.startsWith('javascript:');
        });
        for (const a of real) add(secName, labelOf(a), a.getAttribute('href'));
        if (!real.length && secName && !sections.find((s) => s.section === secName)) {
          sections.push({ section: secName, items: [] });
        }
      }

      return { domain: domainLabel, domainKey, sections, flat, itemCount: flat.length };
    },
    { domainLabel, domainKey }
  );
}

async function probePage(page, pathOrUrl) {
  const url = pathOrUrl.startsWith('http')
    ? pathOrUrl
    : ORIGIN + (pathOrUrl.startsWith('/') ? pathOrUrl : '/' + pathOrUrl);
  let status = null;
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 35000 });
    status = resp?.status() ?? null;
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(150);
  } catch (e) {
    return { status: null, error: String(e.message || e), finalUrl: url, heading: '', denied: false };
  }
  const info = await page.evaluate(() => {
    const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
    const body = document.body?.innerText || '';
    const denied =
      /AccessDenied/i.test(location.pathname) ||
      /không có quyền|Access Denied|bị từ chối truy cập/i.test(body.slice(0, 2000));
    const main =
      document.querySelector('.ta-content, #ta-content, .content-wrapper, main') || document.body;
    const h = [...main.querySelectorAll('h1, h2, .content-header h1')]
      .map((el) => clean(el.innerText))
      .filter(Boolean)[0];
    return { heading: h || '', denied, title: document.title, finalUrl: location.href };
  });
  return { status, ...info, error: null };
}

async function extractPublicNav(page) {
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(800);
  return page.evaluate(() => {
    const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
    const links = [];
    const seen = new Set();
    const roots = [
      document.querySelector('header'),
      document.querySelector('nav'),
      document.querySelector('.navbar'),
      document.querySelector('footer'),
    ].filter(Boolean);
    for (const root of roots.length ? roots : [document.body]) {
      for (const a of root.querySelectorAll('a[href]')) {
        const text = clean(a.innerText);
        let href = a.getAttribute('href') || '';
        if (!text || href === '#' || href.startsWith('javascript:')) continue;
        try {
          const u = new URL(href, location.href);
          href = u.pathname + u.search + u.hash;
        } catch {
          continue;
        }
        const key = text + '|' + href;
        if (seen.has(key)) continue;
        seen.add(key);
        links.push({ text, path: href, area: root.tagName.toLowerCase() });
      }
    }
    return { url: location.href, title: document.title, links };
  });
}

(async () => {
  const cred = readAccount('host_admin');
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    locale: 'vi-VN',
  });
  const page = await ctx.newPage();

  const report = {
    scannedAt: new Date().toISOString(),
    env: BASE,
    accountAlias: 'host_admin',
    loginOk: false,
    domains: [],
    trees: [],
    probes: [],
    publicNav: null,
  };

  console.log('Login…');
  report.loginOk = await loginAdmin(page, cred);
  if (!report.loginOk) {
    console.error('LOGIN FAIL');
    process.exit(1);
  }

  const domains = await listDomains(page);
  report.domains = domains;
  console.log(
    'Domains:',
    domains.map((d) => `${d.label}(${d.domain})`).join(' | ')
  );

  const allFlat = [];
  // Ổn định sidebar trên Admin root trước khi đọc từng domain
  await page.goto(`${BASE}/Admin`, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(800);

  for (const d of domains) {
    const sw = await switchDomain(page, d.label);
    console.log('  switch', d.label, sw);
    await page.waitForTimeout(1200);

    await page
      .waitForFunction(
        (key) => {
          const lis = [...document.querySelectorAll(`ul.menu-admin > li[data-merit-domain="${key}"]`)];
          return lis.some((li) => !li.hidden && getComputedStyle(li).display !== 'none');
        },
        d.domain,
        { timeout: 8000 }
      )
      .catch(() => console.warn('  WARN: timeout chờ LI domain', d.domain));

    await expandAllCollapses(page);
    await page.waitForTimeout(300);

    const tree = await extractSidebarTree(page, d.label, d.domain);
    report.trees.push(tree);
    console.log(`  [${d.label}/${d.domain}] sections=${tree.sections.length} items=${tree.itemCount}`);
    for (const s of tree.sections) {
      console.log(`    - ${s.section}: ${s.items.length}`);
    }

    const safe = d.label.replace(/[^\w\u00C0-\u1EF9]+/g, '_').slice(0, 40);
    await page.screenshot({
      path: path.join(OUT_DIR, `sidebar-${safe}.png`),
      fullPage: true,
    });

    allFlat.push(...tree.flat);
  }

  fs.writeFileSync(path.join(OUT_DIR, 'menu-trees.json'), JSON.stringify(report.trees, null, 2), 'utf8');

  const unique = [];
  const seen = new Set();
  for (const it of allFlat) {
    if (seen.has(it.path)) continue;
    seen.add(it.path);
    unique.push(it);
  }

  console.log(`Probe ${unique.length} unique paths…`);
  // Re-login context: quay Admin trước khi probe dài
  await page
    .goto(`${BASE}/Admin/Merit/CongDuc/Dashboard`, { waitUntil: 'domcontentloaded', timeout: 45000 })
    .catch(() => {});

  for (let i = 0; i < unique.length; i++) {
    const it = unique[i];
    if ((i + 1) % 8 === 0 || i === 0) console.log(`  ${i + 1}/${unique.length} ${it.text}`);
    const probe = await probePage(page, it.path);
    report.probes.push({ ...it, ...probe });
  }

  console.log('Public nav…');
  report.publicNav = await extractPublicNav(page);
  await page.screenshot({ path: path.join(OUT_DIR, 'public-home.png'), fullPage: true }).catch(() => {});

  const md = [];
  md.push('# Crawl menu UAT CongDuc — Đền Kỳ Cùng');
  md.push('');
  md.push(`- URL: ${BASE}`);
  md.push(`- Thời điểm: ${report.scannedAt}`);
  md.push(`- Tài khoản: alias \`host_admin\` · loginOk=${report.loginOk}`);
  md.push(
    `- Domain: ${domains.map((d) => `\`${d.label}\` (\`${d.domain}\`)`).join(', ')}`
  );
  md.push('');
  md.push('## Tóm tắt theo domain › section');
  md.push('');

  for (const tree of report.trees) {
    md.push(`### Domain: ${tree.domain} (\`${tree.domainKey}\`)`);
    md.push('');
    md.push('| Section (menu) | Số màn/link |');
    md.push('|---|---:|');
    for (const s of tree.sections) {
      md.push(`| ${s.section.replace(/\|/g, '/')} | ${s.items.length} |`);
    }
    md.push(`| **Cộng** | **${tree.itemCount}** |`);
    md.push('');
  }

  md.push(`**Path duy nhất (gộp mọi domain): ${unique.length}**`);
  md.push('');

  for (const tree of report.trees) {
    md.push(`## Chi tiết — ${tree.domain}`);
    md.push('');
    for (const s of tree.sections) {
      md.push(`### ${s.section} (${s.items.length})`);
      md.push('');
      md.push('| # | Nhãn | Path | HTTP | Heading | Ghi chú |');
      md.push('|---:|---|---|---:|---|---|');
      s.items.forEach((item, idx) => {
        const p = report.probes.find((x) => x.path === item.path) || {};
        const note = p.denied ? 'AccessDenied' : p.error ? 'Lỗi tải' : '';
        md.push(
          `| ${idx + 1} | ${item.text.replace(/\|/g, '/')} | \`${item.path}\` | ${p.status ?? '—'} | ${(p.heading || '').replace(/\|/g, '/').slice(0, 60)} | ${note} |`
        );
      });
      md.push('');
    }
  }

  md.push('## Nav công khai (header/nav/footer)');
  md.push('');
  md.push(`Số link: **${report.publicNav?.links?.length ?? 0}**`);
  md.push('');
  md.push('| Nhãn | Path | Vùng |');
  md.push('|---|---|---|');
  for (const l of report.publicNav?.links || []) {
    md.push(`| ${l.text.replace(/\|/g, '/')} | \`${l.path}\` | ${l.area} |`);
  }
  md.push('');
  md.push('## Phạm vi lượt này');
  md.push('');
  md.push('- Tenant: `denkycung` (UAT). Chưa crawl `denmaudongdang`, host root `/admin`, mock VTB.');
  md.push('- Ảnh sidebar theo domain trong thư mục kết quả.');
  md.push('- JSON: `menu-trees.json`, `REPORT.json`.');

  fs.writeFileSync(path.join(OUT_DIR, 'REPORT.md'), md.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'REPORT.json'), JSON.stringify(report, null, 2), 'utf8');

  await browser.close();
  console.log('Done →', OUT_DIR);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
