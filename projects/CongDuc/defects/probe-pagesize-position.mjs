/**
 * Probe all CongDuc Merit Admin screens + public pages for pageSize ("dòng / trang", "Hiển thị")
 * positioned inside/near the top filter bar instead of bottom pagination.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(dir, 'probe-pagesize-position-20261209.json');

const BASE = 'https://congduc-qc.qchub.vn';
const USER = 'admin';
const PASS = 'Qc@06#286';

async function login(page) {
  await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(1000);
  if (await page.locator('input[type="password"]').count()) {
    const userSel = [
      '#LoginInput_UserNameOrEmailAddress',
      'input[name="LoginInput.UserNameOrEmailAddress"]',
      'input[name="UserName"]',
      'input[type="email"]',
      'input[placeholder*="email" i]',
      'input[placeholder*="đăng nhập" i]',
      'input:not([type="password"]):not([type="hidden"])',
    ];
    for (const s of userSel) {
      const el = page.locator(s).first();
      if (await el.count()) {
        await el.fill(USER);
        break;
      }
    }
    await page.locator('input[type="password"]').first().fill(PASS);
    await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
    await page.waitForTimeout(4000);
  }
}

async function getMeritLinks(page) {
  return await page.evaluate(() => {
    const links = [];
    const seen = new Set();
    for (const a of document.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href') || '';
      if (!href || href === '#' || href.startsWith('javascript:')) continue;
      if (!href.includes('/Merit/') && !href.includes('/CongDuc')) continue;
      const full = new URL(href, location.origin).href.split('?')[0];
      if (seen.has(full)) continue;
      seen.add(full);
      const text = (a.innerText || a.textContent || '').trim().replace(/\s+/g, ' ');
      links.push({ text: text || full, url: full });
    }
    return links;
  });
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await login(page);
const meritLinks = await getMeritLinks(page);
const publicLinks = [
  { text: '[Public] Bảng vàng', url: `${BASE}/bang-vang` },
  { text: '[Public] Công khai thu chi', url: `${BASE}/cong-khai-thu-chi` },
  { text: '[Public] Tin tức', url: `${BASE}/tin-tuc` },
];
const targets = [...meritLinks, ...publicLinks];
console.log(`Checking ${targets.length} pages...`);

const results = [];
for (const t of targets) {
  try {
    await page.goto(t.url, { waitUntil: 'networkidle', timeout: 30000 });
  } catch {
    continue;
  }
  await page.waitForTimeout(600);

  const info = await page.evaluate(() => {
    const table = document.querySelector('table');
    const tableTop = table ? table.getBoundingClientRect().top : null;
    const tableBottom = table ? table.getBoundingClientRect().bottom : null;

    const selects = [...document.querySelectorAll('select')].filter((s) => {
      const n = (s.name || s.id || '').toLowerCase();
      const opts = [...s.options].map((o) => o.textContent.trim()).join(' ');
      return /pagesize|perpage|limit|size/i.test(n) || /dòng|\/ trang|hiển thị/i.test(opts);
    });

    return selects.map((s) => {
      const rect = s.getBoundingClientRect();
      const parentText = (s.parentElement?.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 120);
      const inFilterArea = tableTop !== null ? rect.top < tableTop : true;
      return {
        name: s.name || s.id || '',
        rectTop: Math.round(rect.top),
        tableTop: tableTop !== null ? Math.round(tableTop) : null,
        tableBottom: tableBottom !== null ? Math.round(tableBottom) : null,
        inFilterArea,
        parentText,
      };
    });
  });

  if (info.length) {
    results.push({ screen: t.text, url: page.url(), selects: info });
    console.log(`[FOUND] ${t.text} | inFilterArea=${info.some((x) => x.inFilterArea)} | url=${page.url()}`);
  }
}

await browser.close();
fs.writeFileSync(OUT, JSON.stringify({ testedAt: new Date().toISOString(), totalChecked: targets.length, results }, null, 2));
console.log('Saved to', OUT);
