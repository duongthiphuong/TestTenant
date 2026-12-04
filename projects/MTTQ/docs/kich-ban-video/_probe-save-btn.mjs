import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TENANT = path.resolve(__dirname, '../../../..');
const require = createRequire(path.join(TENANT, 'projects/MTTQ/automation/playwright/package.json'));
const { chromium } = require('playwright');

for (const line of fs.readFileSync(path.join(TENANT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const BASE = (process.env.MTTQ_BASE_URL || '').replace(/\/+$/, '');
const PASS = process.env.MTTQ_ADMIN_PASS;

const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, ignoreHTTPSErrors: true });
await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
await page.fill('input[name="LoginInput.Password"]', PASS);
await page.click('button[type=submit]');
await page.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => {});
await page.goto(`${BASE}/admin/Identity/Users`, { waitUntil: 'networkidle' });
await page.locator('button, a').filter({ hasText: /Tạo người dùng mới/i }).first().click({ force: true });
await page.waitForTimeout(1200);

const footer = await page.evaluate(() => {
  const m = document.querySelector('.modal.show');
  if (!m) return { err: 'no modal' };
  const buttons = [...m.querySelectorAll('button, input[type=submit], a.btn')].map((b) => ({
    tag: b.tagName,
    type: b.getAttribute('type'),
    className: b.className,
    text: (b.textContent || b.value || '').replace(/\s+/g, ' ').trim(),
    disabled: !!b.disabled,
    vis: !!(b.offsetWidth || b.offsetHeight),
  }));
  return {
    footerHtml: m.querySelector('.modal-footer')?.innerHTML?.slice(0, 800),
    buttons,
  };
});
console.log(JSON.stringify(footer, null, 2));
await browser.close();
