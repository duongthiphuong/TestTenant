import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('../../../node_modules/playwright');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduc-qc.qchub.vn';
const OUT_DIR = path.resolve(__dirname, '../results/verify-9171-20261211');

async function shot(page, name) {
  const p = path.join(OUT_DIR, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => {});
  return p;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // 1. Login
  await page.goto(`${BASE}/Login?ReturnUrl=${encodeURIComponent('/Admin/Merit/CongDuc/CongDuc')}`, { waitUntil: 'domcontentloaded', timeout: 25000 });
  await page.locator('input[name="UserName"], input[id="UserName"], input[type="text"]').first().fill('admin');
  await page.locator('input[name="Password"], input[id="Password"], input[type="password"]').first().fill('Qc@06#286');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {}),
    page.locator('button[type="submit"], input[type="submit"]').first().click(),
  ]);
  await page.waitForTimeout(1200);

  // 2. Open Edit page for Cash record
  const recId = '5d6d1074-e8f2-4541-a4b9-8c88fb9422f8';
  await page.goto(`${BASE}/Admin/Merit/CongDuc/CongDuc/Edit/${recId}`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
  const origPlace = await page.locator('#DonorPlace').inputValue();
  console.log('Original DonorPlace:', origPlace);

  // Modify DonorPlace slightly and click Submit
  await page.locator('#DonorPlace').fill(origPlace + ' (verify-9171)');
  let postStatus = null;
  let postUrl = null;
  page.on('response', res => {
    if (res.request().method() === 'POST' && res.url().includes('/CongDuc/Edit')) {
      postStatus = res.status();
      postUrl = res.url();
    }
  });

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {}),
    page.locator('button[type="submit"].rc-btn--primary').click(),
  ]);
  await page.waitForTimeout(1200);
  await shot(page, '03_after_submit_edit');
  console.log('After submit URL:', page.url(), 'POST:', postStatus, postUrl);

  // Check if any modal/dialog appeared or if it saved directly
  const afterInfo = await page.evaluate(() => {
    const modals = [...document.querySelectorAll('.modal.show, [role="dialog"]')].map(m => m.innerText.trim().slice(0, 200));
    const alerts = [...document.querySelectorAll('.alert, .toast, .cd-alert')].map(a => a.innerText.trim()).filter(Boolean);
    return { modals, alerts, title: document.title };
  });
  console.log('After submit info:', JSON.stringify(afterInfo, null, 2));

  // 3. Check View page of that record to see if there's any edit history / log
  await page.goto(`${BASE}/Admin/Merit/CongDuc/CongDuc/View/${recId}`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
  await shot(page, '04_view_after_edit');
  const viewText = await page.locator('body').innerText();
  console.log('View page has "lịch sử" / "lý do" / "đối soát" / "sửa":', {
    lichSu: /lịch sử/i.test(viewText),
    lyDo: /lý do/i.test(viewText),
    doiSoat: /đối soát/i.test(viewText),
    verifyTag: /verify-9171/i.test(viewText),
  });

  // 4. Restore original DonorPlace so we don't leave test dirt
  await page.goto(`${BASE}/Admin/Merit/CongDuc/CongDuc/Edit/${recId}`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
  await page.locator('#DonorPlace').fill(origPlace);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {}),
    page.locator('button[type="submit"].rc-btn--primary').click(),
  ]);
  await page.waitForTimeout(800);
  console.log('Restored DonorPlace to:', origPlace, 'URL:', page.url());

  // 5. Check Audit Trail page (/Admin/AuditTrail)
  await page.goto(`${BASE}/Admin/AuditTrail`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await shot(page, '05_audit_trail');
  const auditInfo = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('table tbody tr, .list-group-item')].slice(0, 10).map(r => r.innerText.replace(/\s+/g, ' ').trim().slice(0, 180));
    return { url: location.href, heading: document.querySelector('h1, h2')?.innerText?.trim(), rows };
  });
  console.log('AUDIT TRAIL:', JSON.stringify(auditInfo, null, 2));

  await browser.close();
})();
