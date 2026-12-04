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
const OUT = path.join(__dirname, 'output');

const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, ignoreHTTPSErrors: true });
await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
await page.fill('input[name="LoginInput.Password"]', PASS);
await page.click('button[type=submit]');
await page.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => {});
await page.goto(`${BASE}/admin/Identity/Users`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.locator('button, a').filter({ hasText: /Tạo người dùng mới/i }).first().click({ force: true });
await page.waitForTimeout(1500);
await page.locator('.modal.show [role=tab], .modal.show .nav-link').filter({ hasText: /Đơn vị/i }).first().click({ force: true });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(OUT, '_probe-org.png'), fullPage: true });

const info = await page.evaluate(() => {
  const modal = document.querySelector('.modal.show');
  const texts = [...(modal || document).querySelectorAll('label, .form-check-label, li, .jstree-anchor, .e-list-text, .e-list-item')]
    .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
    .filter((t) => t && t.length < 120)
    .slice(0, 80);
  const checks = [...(modal || document).querySelectorAll('input[type=checkbox]')]
    .map((el) => ({
      id: el.id,
      name: el.name,
      label: el.closest('label')?.textContent?.trim() || el.getAttribute('aria-label') || '',
      vis: !!(el.offsetWidth || el.offsetHeight),
    }))
    .filter((x) => /ou|org|unit|đơn/i.test(`${x.id} ${x.name} ${x.label}`) || x.vis)
    .slice(0, 40);
  const sampleQuan = texts.filter((t) => /Quân|Bộ Chỉ|chỉ huy/i.test(t));
  return { texts: texts.slice(0, 50), sampleQuan, checks, htmlSnippet: (modal?.innerHTML || '').slice(0, 1500) };
});
fs.writeFileSync(path.join(OUT, '_probe-org.json'), JSON.stringify(info, null, 2));
console.log(JSON.stringify({ sampleQuan: info.sampleQuan, texts: info.texts.slice(0, 30), checks: info.checks.slice(0, 15) }, null, 2));
await browser.close();
