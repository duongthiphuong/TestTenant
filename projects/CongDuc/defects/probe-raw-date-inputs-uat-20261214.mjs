/**
 * Quét raw input[type=date|datetime-local] chưa dùng merit-date-range (MDR).
 * FAIL = hiển thị format trình duyệt EN mm/dd/yyyy.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';

const START_PAGES = [
  '/',
  '/bang-vang',
  '/cong-khai-thu-chi',
  '/bia-luu-danh',
  '/tim-kiem',
  '/tin-tuc',
  '/cong-duc',
  '/Admin',
  '/Admin/Merit/CongDuc/CongDuc',
  '/Admin/Merit/CongDuc/CongDuc/Edit',
  '/Admin/Merit/CongDuc/Thu',
  '/Admin/Merit/CongDuc/Thu/Edit',
  '/Admin/Merit/CongDuc/Chi',
  '/Admin/Merit/CongDuc/Chi/Edit',
  '/Admin/Merit/CongDuc/BangVang',
  '/Admin/Merit/CongDuc/HomCongDuc',
  '/Admin/Merit/CongDuc/Dashboard',
  '/Admin/Merit/CongDuc/Kho',
  '/Admin/Merit/CongDuc/KyTaiChinh',
  '/Admin/Merit/CongDuc/DiemTiepNhan',
  '/Admin/Merit/CongDuc/Quy/DoiSoatKet',
  '/Admin/Merit/CongDuc/TaiKhoanNhan',
  '/Admin/Merit/CongDuc/BaoCao',
  '/Admin/PaymentEvents',
  '/Admin/AuditTrail',
  '/Admin/TinTuc',
  '/Admin/TinTuc/Edit',
  '/Admin/BinhLuan',
];

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ locale: 'en-US', viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', 'admin');
await page.fill('#LoginForm_Password', 'AdminLS@1212');
await page.locator('#LoginForm_RememberMe').check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2500);

// Discover more admin links
await page.goto(`${BASE}/Admin`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1000);
const discovered = await page.evaluate((base) => {
  const urls = new Set();
  for (const a of document.querySelectorAll('a[href]')) {
    try {
      const u = new URL(a.href, location.href);
      if (!u.href.startsWith(base)) continue;
      if (/Logout|SignOut|javascript/i.test(u.pathname)) continue;
      urls.add(u.pathname.replace(/\/$/, '') || '/');
    } catch {}
  }
  return [...urls];
}, BASE);

const paths = [...new Set([...START_PAGES.map((p) => p.replace(/\/$/, '') || '/'), ...discovered.map((p) => p.replace(BASE, '') || '/')])];

const results = [];
for (const p of paths) {
  const pathUrl = p.startsWith('http') ? p : `${BASE}${p.startsWith('/') ? p : '/' + p}`;
  try {
    const res = await page.goto(pathUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(700);
    const info = await page.evaluate(() => {
      const inputs = [...document.querySelectorAll('input[type="date"], input[type="datetime-local"], input[type="month"]')].map((el) => {
        const host = el.closest('.mdr-host, .cd-date-range, .mdr');
        const hasMdrSibling = !!el.parentElement?.querySelector('.mdr__text, .mdr');
        const wrapped = !!(host || hasMdrSibling || el.dataset.mdrReady === '1' && el.closest('.mdr-host, .cd-date-range'));
        // data-mdr-ready alone is not enough if public page didn't init overlay
        const trulyWrapped = !!(el.closest('.mdr-host, .cd-date-range') || (el.dataset.mdrReady === '1' && document.querySelector(`.mdr-host input[name="${CSS.escape(el.name)}"]`)?.closest('.mdr-host')));
        const label =
          (el.getAttribute('aria-label') || '') ||
          (el.title || '') ||
          (el.id ? document.querySelector(`label[for="${el.id}"]`)?.innerText?.trim() : '') ||
          el.closest('.form-group, .mb-3, .dt-donor-directory__field, .col')?.querySelector('label')?.innerText?.trim() ||
          '';
        return {
          type: el.type,
          name: el.name || '',
          id: el.id || '',
          label,
          value: el.value || '',
          mdrReady: el.dataset.mdrReady || null,
          wrapped: trulyWrapped,
          visible: el.offsetParent !== null || !!el.closest('.mdr-host'),
        };
      });
      return {
        href: location.href,
        title: document.title,
        inputs,
        rawVisible: inputs.filter((i) => !i.wrapped && i.visible),
        wrapped: inputs.filter((i) => i.wrapped),
      };
    });

    if (info.inputs.length) {
      const status = info.rawVisible.length ? 'FAIL_RAW_DATE' : 'PASS_MDR_OR_HIDDEN';
      results.push({ path: p, status, ...info, http: res?.status() });
      console.log(status, p, 'raw', info.rawVisible.map((i) => `${i.type}:${i.name||i.id}:${i.label||'-'}`).join('; ') || '-');
    }
  } catch (e) {
    console.log('ERROR', p, String(e.message || e).slice(0, 120));
  }
}

await browser.close();
const fail = results.filter((r) => r.status === 'FAIL_RAW_DATE');
const summary = {
  failCount: fail.length,
  fail: fail.map((r) => ({
    path: r.path,
    href: r.href,
    title: r.title,
    raw: r.rawVisible,
  })),
  passMdr: results.filter((r) => r.status === 'PASS_MDR_OR_HIDDEN').map((r) => r.path),
  scannedWithDate: results.length,
};
fs.writeFileSync(path.join(dir, '_probe-raw-date-inputs-uat-20261214.json'), JSON.stringify({ summary, results }, null, 2));
console.log(JSON.stringify(summary, null, 2));
