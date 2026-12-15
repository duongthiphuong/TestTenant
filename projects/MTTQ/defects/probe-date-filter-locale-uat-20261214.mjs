/**
 * Phase 1.5 — Quét filter theo date trên UAT MTTQ:
 * - Locale lịch còn tiếng Anh (tháng/thứ EN)
 * - Số icon lịch trùng cạnh ô date (≥2)
 *
 * node projects/MTTQ/defects/probe-date-filter-locale-uat-20261214.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))(
  'playwright',
);

const BASE = 'https://ubmattran-caobang.ddns.net';
const OUT_JSON = path.join(HERE, '_probe-date-filter-locale-uat-20261214.json');
const OUT_SHOT = path.join(HERE, '_shots-date-filter-20261214');
fs.mkdirSync(OUT_SHOT, { recursive: true });

function adminPass() {
  const lines = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split('|').map((s) => s.trim());
    if (cells[1] === '`admin`' && cells[3] === '`ADMIN_SUPER`') return cells[2].replace(/`/g, '');
  }
  return '';
}

const START_PAGES = [
  { name: 'Public home', path: '/' },
  { name: 'Admin Home / Tong quan', path: '/admin/Home' },
  { name: 'Ho so kien nghi', path: '/admin/Petitions' },
  { name: 'Bao cao', path: '/admin/Reports' },
  { name: 'Thong bao', path: '/admin/Notifications' },
  { name: 'Danh muc', path: '/admin/Catalog' },
  { name: 'Cau hinh quy trinh', path: '/admin/ProcessDefinitions' },
  { name: 'Tin bai', path: '/admin/Cms' },
  { name: 'Import Excel', path: '/admin/Petitions/Import' },
  { name: 'Nguoi dung', path: '/admin/Identity/Users' },
  { name: 'Vai tro', path: '/admin/Identity/Roles' },
  { name: 'To chuc', path: '/admin/Identity/OrganizationUnits' },
  { name: 'Audit', path: '/admin/AuditLogs' },
  { name: 'Settings', path: '/admin/SettingManagement' },
];

const EN_HINTS = [
  /\bSunday\b/i,
  /\bMonday\b/i,
  /\bTuesday\b/i,
  /\bWednesday\b/i,
  /\bThursday\b/i,
  /\bFriday\b/i,
  /\bSaturday\b/i,
  /\bJanuary\b/i,
  /\bFebruary\b/i,
  /\bMarch\b/i,
  /\bApril\b/i,
  /\bMay\b/i,
  /\bJune\b/i,
  /\bJuly\b/i,
  /\bAugust\b/i,
  /\bSeptember\b/i,
  /\bOctober\b/i,
  /\bNovember\b/i,
  /\bDecember\b/i,
  /\bToday\b/,
  /\bClear\b/,
  /\bApply\b/,
  /\bCancel\b/,
  /\bSu\b.*\bMo\b.*\bTu\b/i,
  /mm\/dd\/yyyy/i,
];

const VI_HINTS = [
  /Chủ nhật|Chủ Nhật|CN\b/i,
  /Tháng|Th\./i,
  /Hôm nay/i,
  /Áp dụng/i,
  /Hủy/i,
  /dd\/mm\/yyyy|dd\/MM\/yyyy/i,
];

async function login(page) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', adminPass());
  await page.locator('button[type="submit"], input[type="submit"]').first().click();
  await page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
}

async function discoverAdminLinks(page) {
  await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
  return page.evaluate((base) => {
    const urls = new Set();
    for (const a of document.querySelectorAll('a[href]')) {
      try {
        const u = new URL(a.href, location.href);
        if (!u.origin.includes('ubmattran-caobang')) continue;
        if (/Logout|SignOut|javascript|#/i.test(u.pathname + u.hash)) continue;
        if (!/\/admin/i.test(u.pathname) && u.pathname !== '/') continue;
        const p = u.pathname.replace(/\/$/, '') || '/';
        if (p.split('/').length <= 5) urls.add(p);
      } catch {}
    }
    return [...urls];
  }, BASE);
}

async function inspectPage(page, meta) {
  const url = meta.path.startsWith('http') ? meta.path : `${BASE}${meta.path}`;
  const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(900);

  const snapshot = await page.evaluate(() => {
    const isVisible = (el) => {
      if (!el) return false;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };

    const dateInputs = [...document.querySelectorAll('input')].filter((el) => {
      const t = (el.type || '').toLowerCase();
      const ph = (el.placeholder || '').toLowerCase();
      const name = `${el.name || ''} ${el.id || ''}`.toLowerCase();
      const cls = (el.className || '').toString().toLowerCase();
      return (
        t === 'date' ||
        t === 'datetime-local' ||
        t === 'month' ||
        /date|ngày|thời gian|from|to/i.test(ph) ||
        /fromdate|todate|daterange|start|end/i.test(name) ||
        /e-datepicker|e-daterangepicker|datepicker|daterange/i.test(cls) ||
        el.closest('.e-date-range-wrapper, .e-datetimepicker, .e-datepicker, .input-group.date, .bootstrap-datepicker, .abp-date, .dx-datebox')
      );
    });

    const groups = [];
    for (const el of dateInputs) {
      if (!isVisible(el) && !el.closest('.e-date-range-wrapper, .e-input-group')) continue;
      const wrap =
        el.closest(
          '.e-date-range-wrapper, .e-input-group, .e-datetimepicker, .e-datepicker, .input-group, .form-group, .mb-3, .col, .filter, .card, .abp-date, label',
        ) || el.parentElement;
      const icons = [...(wrap?.querySelectorAll('span, i, button, svg, .e-input-group-icon, .e-date-icon, .bi, .fa, .fas, .far') || [])].filter(
        (n) => {
          if (!isVisible(n) && n.tagName !== 'SVG') return false;
          const c = `${n.className || ''} ${n.getAttribute('aria-label') || ''} ${n.title || ''}`.toLowerCase();
          const txt = (n.textContent || '').trim();
          return (
            /calendar|date|lịch|e-date-icon|e-input-group-icon|bi-calendar|fa-calendar|glyphicon-calendar|dx-icon-event/i.test(
              c,
            ) || /📅|🗓/.test(txt)
          );
        },
      );
      // Syncfusion often uses .e-input-group-icon.e-date-icon
      const eIcons = [...(wrap?.querySelectorAll('.e-input-group-icon, .e-date-icon, .e-range-icon') || [])].filter(isVisible);
      const label =
        (el.getAttribute('aria-label') || '') ||
        (el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.innerText?.trim() : '') ||
        wrap?.querySelector('label')?.innerText?.trim() ||
        el.placeholder ||
        el.name ||
        el.id ||
        '';
      groups.push({
        type: el.type || '',
        name: el.name || '',
        id: el.id || '',
        placeholder: el.placeholder || '',
        className: String(el.className || '').slice(0, 120),
        label: String(label).slice(0, 80),
        iconCount: Math.max(icons.length, eIcons.length),
        iconClasses: [...new Set([...icons, ...eIcons].map((n) => String(n.className || n.tagName).slice(0, 80)))].slice(
          0,
          8,
        ),
      });
    }

    // Also count Syncfusion wrappers without matching our input filter
    for (const wrap of document.querySelectorAll('.e-date-range-wrapper, .e-datetimepicker, .e-datepicker')) {
      if (!isVisible(wrap)) continue;
      const already = groups.some((g) => wrap.querySelector(`#${CSS.escape(g.id)}`) || (g.id && wrap.querySelector(`[id="${g.id}"]`)));
      if (already) continue;
      const input = wrap.querySelector('input');
      if (!input) continue;
      const eIcons = [...wrap.querySelectorAll('.e-input-group-icon, .e-date-icon, .e-range-icon')].filter(isVisible);
      groups.push({
        type: input.type || 'text',
        name: input.name || '',
        id: input.id || '',
        placeholder: input.placeholder || '',
        className: String(input.className || '').slice(0, 120),
        label: input.placeholder || 'Syncfusion date',
        iconCount: eIcons.length,
        iconClasses: eIcons.map((n) => String(n.className || '').slice(0, 80)),
        syncfusion: true,
      });
    }

    return {
      href: location.href,
      title: document.title,
      groups,
      popupOpenText: '',
    };
  });

  // Try open first date control and capture popup locale
  let popup = { opened: false, text: '', enHits: [], viHits: [], shot: null };
  const clickCandidates = [
    '.e-date-range-wrapper input',
    '.e-datepicker input',
    '.e-datetimepicker input',
    'input[type="date"]',
    'input[placeholder*="thời gian" i]',
    'input[placeholder*="ngày" i]',
    'input[name*="Date" i]',
    'input[id*="Date" i]',
    '.e-input-group-icon.e-date-icon',
    '.e-input-group-icon',
  ];

  for (const sel of clickCandidates) {
    const loc = page.locator(sel).first();
    if ((await loc.count()) === 0) continue;
    try {
      await loc.click({ timeout: 2000 });
      await page.waitForTimeout(700);
      const info = await page.evaluate(() => {
        const pops = [
          ...document.querySelectorAll(
            '.e-daterangepicker, .e-datepicker, .e-popup-open, .datepicker, .datepicker-dropdown, .bootstrap-datepicker, .flatpickr-calendar, .ui-datepicker, [role="dialog"]',
          ),
        ].filter((el) => {
          const st = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 40 && r.height > 40;
        });
        const text = pops.map((p) => p.innerText || '').join('\n---\n').slice(0, 2500);
        return { opened: pops.length > 0, text, count: pops.length };
      });
      if (info.opened || info.text) {
        popup = {
          opened: info.opened,
          text: info.text,
          enHits: EN_HINTS.filter((re) => re.test(info.text)).map((re) => String(re)),
          viHits: VI_HINTS.filter((re) => re.test(info.text)).map((re) => String(re)),
          shot: null,
        };
        const safe = meta.name.replace(/[^\w\-]+/g, '_').slice(0, 40);
        const shotPath = path.join(OUT_SHOT, `${safe}.png`);
        await page.screenshot({ path: shotPath, fullPage: false });
        popup.shot = shotPath;
        break;
      }
    } catch {
      /* try next */
    }
  }

  // Escape popup
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(200);

  const duplicateIcons = snapshot.groups.filter((g) => g.iconCount >= 2);
  const localeEn = popup.enHits.length > 0 && popup.viHits.length === 0;
  const localeMixed = popup.enHits.length > 0 && popup.viHits.length > 0;
  const nativeDate = snapshot.groups.some((g) => g.type === 'date' || g.type === 'datetime-local');

  let status = 'NO_DATE_FILTER';
  if (snapshot.groups.length) {
    if (localeEn || nativeDate || duplicateIcons.length) status = 'FAIL';
    else if (popup.opened && popup.viHits.length) status = 'PASS_VI';
    else if (popup.opened) status = 'CHECK';
    else status = 'HAS_DATE_NO_POPUP';
  }

  return {
    name: meta.name,
    path: meta.path,
    http: res?.status?.() ?? null,
    status,
    href: snapshot.href,
    title: snapshot.title,
    groups: snapshot.groups,
    duplicateIcons,
    popup,
    flags: { localeEn, localeMixed, nativeDate, dupIcon: duplicateIcons.length > 0 },
  };
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  locale: 'vi-VN',
  viewport: { width: 1440, height: 900 },
  ignoreHTTPSErrors: true,
});
const page = await context.newPage();

await login(page);
const discovered = await discoverAdminLinks(page);
const pages = [
  ...START_PAGES,
  ...discovered
    .filter((p) => !START_PAGES.some((s) => s.path.replace(/\/$/, '') === p.replace(/\/$/, '')))
    .slice(0, 40)
    .map((p) => ({ name: p, path: p })),
];

const results = [];
for (const meta of pages) {
  try {
    const r = await inspectPage(page, meta);
    results.push(r);
    console.log(
      r.status.padEnd(16),
      meta.path.padEnd(40),
      `groups=${r.groups.length}`,
      `dupIcon=${r.duplicateIcons.length}`,
      `en=${r.popup.enHits.length}`,
      `vi=${r.popup.viHits.length}`,
      r.flags.nativeDate ? 'NATIVE' : '',
    );
  } catch (e) {
    results.push({ name: meta.name, path: meta.path, status: 'ERROR', error: String(e.message || e).slice(0, 200) });
    console.log('ERROR', meta.path, String(e.message || e).slice(0, 120));
  }
}

await browser.close();

const fail = results.filter((r) => r.status === 'FAIL');
const summary = {
  scanned: results.length,
  failCount: fail.length,
  fail: fail.map((r) => ({
    name: r.name,
    path: r.path,
    flags: r.flags,
    groups: r.groups,
    duplicateIcons: r.duplicateIcons,
    popupSample: (r.popup?.text || '').slice(0, 400),
    enHits: r.popup?.enHits || [],
    viHits: r.popup?.viHits || [],
    shot: r.popup?.shot || null,
  })),
  passVi: results.filter((r) => r.status === 'PASS_VI').map((r) => ({ name: r.name, path: r.path })),
  other: results
    .filter((r) => !['FAIL', 'PASS_VI', 'NO_DATE_FILTER'].includes(r.status))
    .map((r) => ({ name: r.name, path: r.path, status: r.status })),
};

fs.writeFileSync(OUT_JSON, JSON.stringify({ summary, results }, null, 2));
console.log('\n=== SUMMARY ===');
console.log(JSON.stringify(summary, null, 2));
