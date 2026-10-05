import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const { chromium } = require(process.env.TEMP + '/qc-browser/node_modules/playwright-core');
for (const line of readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const BASE = 'https://ubmattran-caobang.ddns.net';
const OUT = path.resolve(HERE, '..', 'results', 'crawl-man-hinh', '2026-10-04', 'bo-sung.json');

async function doc(page) {
  return page.evaluate(() => {
    const vis = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    const t = (el) => (el.innerText || el.value || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
    const uniq = (a) => [...new Set(a.filter(Boolean))];
    const main = document.querySelector('main, .content-wrapper, .lpx-content') || document.body;
    return {
      title: document.title,
      headings: uniq([...main.querySelectorAll('h1,h2,h3,.card-title,.page-title')].filter(vis).map(t)).slice(0, 12),
      buttons: uniq([...main.querySelectorAll('button, a.btn, [role=tab]')].filter(vis).map(t)).filter((s) => s.length < 80).slice(0, 30),
      labels: uniq([...main.querySelectorAll('label')].filter(vis).map(t)).slice(0, 30),
      tabs: uniq([...main.querySelectorAll('[role=tab], .nav-tabs a, .nav-link')].filter(vis).map(t)).slice(0, 20),
      tables: [...main.querySelectorAll('table')].filter(vis).map((tb) => [...tb.querySelectorAll('thead th')].map(t).filter(Boolean)).slice(0, 3),
    };
  });
}

const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
const out = {};
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  for (const p of ['/download-app', '/xoa-tai-khoan']) {
    const res = await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(800);
    out[p] = { status: res.status(), final: page.url().replace(BASE, ''), ...(await doc(page)) };
    console.log(p, out[p].status, out[p].final, out[p].headings[0]);
  }
  await page.close();
}
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', process.env.MTTQ_ADMIN_USER);
  await page.fill('input[name="LoginInput.Password"]', process.env.MTTQ_ADMIN_PASS);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 60000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  const res = await page.goto(BASE + '/admin/download-app/publish', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  out['/admin/download-app/publish'] = { status: res.status(), final: page.url().replace(BASE, ''), ...(await doc(page)) };
  console.log('apk', out['/admin/download-app/publish'].status, out['/admin/download-app/publish'].headings.join(' | '));
  await page.close();
}
await browser.close();
writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log('OUT', OUT);
