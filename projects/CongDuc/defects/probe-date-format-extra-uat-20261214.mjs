/** Re-check Edit forms + HomCongDuc / AuditTrail / ThuChi for date/datetime inputs */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';

const PAGES = [
  '/Admin/Merit/CongDuc/CongDuc/Edit',
  '/Admin/Merit/CongDuc/Chi/Edit',
  '/Admin/Merit/CongDuc/Thu/Edit',
  '/Admin/Merit/CongDuc/HomCongDuc',
  '/Admin/AuditTrail',
  '/Admin/Merit/CongDuc/ThuChi',
  '/Admin/Merit/CongDuc/Quy/DoiSoatKet',
  '/cong-khai-thu-chi',
  '/bia-luu-danh',
  '/Admin/Merit/CongDuc/KyTaiChinh',
];

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ locale: 'en-US', viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', 'admin');
await page.fill('#LoginForm_Password', 'AdminLS@1212');
await page.locator('#LoginForm_RememberMe').check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2500);

const out = [];
for (const p of PAGES) {
  try {
    await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);
    const info = await page.evaluate(() => {
      const list = [...document.querySelectorAll('input')].filter((el) => {
        const t = (el.type || '').toLowerCase();
        const n = `${el.name} ${el.id} ${el.placeholder} ${el.className}`.toLowerCase();
        return ['date', 'datetime-local', 'month', 'week', 'time'].includes(t) || /date|ngay|ngày|flatpickr|datepicker/.test(n);
      }).map((el) => ({
        type: el.type,
        name: el.name,
        id: el.id,
        placeholder: el.placeholder,
        className: String(el.className).slice(0, 80),
        visible: !!(el.offsetParent || el.getClientRects().length),
      }));
      return { href: location.href, title: document.title, inputs: list };
    });
    out.push({ path: p, ...info });
    console.log(p, '=>', info.inputs.filter((i) => i.visible).map((i) => `${i.type}:${i.name||i.id}`).join(', ') || 'none');
  } catch (e) {
    out.push({ path: p, error: String(e.message || e).slice(0, 200) });
    console.log(p, 'ERROR', e.message);
  }
}
await browser.close();
fs.writeFileSync(path.join(dir, '_probe-date-format-extra-uat-20261214.json'), JSON.stringify(out, null, 2));
