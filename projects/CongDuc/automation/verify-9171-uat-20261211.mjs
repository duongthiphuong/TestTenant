import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('../../../node_modules/playwright');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const OUT_DIR = path.resolve(__dirname, '../results/verify-9171-uat-20261211');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT_DIR, `${name}.png`), fullPage: false }).catch(() => {});
}

async function formInfo(page) {
  return page.evaluate(() => {
    const labels = [...document.querySelectorAll('label')].map(l => l.innerText.trim()).filter(Boolean);
    const reason = [...document.querySelectorAll('textarea, input[type="text"]')].filter(el =>
      /lý do|reason/i.test((el.name || '') + (el.id || '') + (el.placeholder || '')) ||
      /lý do/i.test(el.closest('.form-group, .cd-field, div')?.innerText || '')
    ).map(el => ({ name: el.name, id: el.id, placeholder: el.placeholder }));
    const visibleModal = [...document.querySelectorAll('.modal.show, [role="dialog"]')].map(m => m.innerText.trim().slice(0, 200));
    const alerts = [...document.querySelectorAll('.alert, .toast, .cd-alert, .invalid-feedback, .text-danger')].map(a => a.innerText.trim()).filter(Boolean);
    return { heading: document.querySelector('h1, h2, h3')?.innerText?.trim(), labels: labels.slice(0, 40), reasonFields: reason, visibleModal, alerts };
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const out = {};

  // 1. Login UAT (host_admin)
  await page.goto(`${BASE}/Login?ReturnUrl=${encodeURIComponent('/denkycung/Admin/Merit/CongDuc/CongDuc')}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.locator('#LoginForm_RememberMe').check().catch(() => {});
  await page.locator('#LoginForm_UserName').fill('admin');
  await page.locator('#LoginForm_Password').fill('AdminLS@1212');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.locator('button[type="submit"]:has-text("Đăng nhập")').click(),
  ]);
  await page.waitForTimeout(1200);
  out.afterLogin = page.url();

  // 2. List page - find Cash / Transfer / InKind records
  const listUrl = m => `${BASE}/Admin/Merit/CongDuc/CongDuc?status=all&method=${m}&sort=date&dir=desc&pageSize=20`;
  const found = {};
  for (const m of ['Cash', 'Transfer', 'InKind']) {
    await page.goto(listUrl(m), { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    found[m] = await page.evaluate(() => ({
      editHref: document.querySelector('a[href*="/CongDuc/Edit/"]')?.getAttribute('href') || null,
      count: document.querySelectorAll('a[href*="/CongDuc/Edit/"]').length,
      total: document.querySelector('.pagination, .cd-pager, body')?.innerText.match(/\/\s*(\d+)\s*(trang|mục)/i)?.[0] || null,
    }));
  }
  out.records = found;
  await shot(page, '01_list_cash');

  // 3. Inspect edit form for Cash and Transfer, plus InKind if any
  const editForms = {};
  for (const m of ['Cash', 'Transfer', 'InKind']) {
    if (!found[m].editHref) { editForms[m] = 'NO RECORD'; continue; }
    await page.goto(`${BASE}${found[m].editHref.replace(/^\/denkycung/, '')}`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(600);
    await shot(page, `02_edit_${m}`);
    editForms[m] = { url: page.url(), ...(await formInfo(page)) };
  }
  out.editForms = editForms;

  // 4. Save-test on Cash record: change DonorPlace, submit, observe, then restore
  const saveTarget = found.Cash.editHref ? found.Cash : found.Transfer;
  if (saveTarget.editHref) {
    const editPath = saveTarget.editHref.replace(/^\/denkycung/, '');
    out.saveTarget = found.Cash.editHref ? 'Cash' : 'Transfer';
    await page.goto(`${BASE}${editPath}`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    const orig = await page.locator('#DonorPlace').inputValue();
    const marker = ' (verify-9171-uat)';
    await page.locator('#DonorPlace').fill(orig + marker);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {}),
      page.locator('button[type="submit"].rc-btn--primary').click(),
    ]);
    await page.waitForTimeout(1200);
    await shot(page, '03_after_submit');
    out.saveTest = { original: orig, urlAfterSubmit: page.url(), formAfterSubmit: await formInfo(page) };

    // Check persisted value
    await page.goto(`${BASE}${editPath}`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    out.saveTest.persistedDonorPlace = await page.locator('#DonorPlace').inputValue();

    // View page: any history / reason?
    await page.goto(`${BASE}${editPath.replace('/Edit/', '/View/')}`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    const viewText = await page.locator('body').innerText();
    out.viewHasHistory = { lichSu: /lịch sử/i.test(viewText), lyDo: /lý do/i.test(viewText), doiSoat: /đối soát/i.test(viewText) };
    await shot(page, '04_view_after');

    // Restore original value
    await page.goto(`${BASE}${editPath}`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    await page.locator('#DonorPlace').fill(orig);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {}),
      page.locator('button[type="submit"].rc-btn--primary').click(),
    ]);
    await page.waitForTimeout(800);
    out.restored = orig;
  }

  // 5. Audit trail
  await page.goto(`${BASE}/Admin/AuditTrail`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await shot(page, '05_audit_trail');
  out.auditTrail = await page.evaluate(() => ({
    heading: document.querySelector('h1, h2')?.innerText?.trim(),
    rows: [...document.querySelectorAll('table tbody tr')].slice(0, 15).map(r => r.innerText.replace(/\s+/g, ' ').trim().slice(0, 200)),
    empty: /Không tìm thấy/i.test(document.body.innerText),
  }));

  console.log(JSON.stringify(out, null, 2));
  await browser.close();
})();
