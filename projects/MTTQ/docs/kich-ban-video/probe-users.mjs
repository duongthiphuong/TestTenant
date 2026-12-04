/**
 * Probe UI /admin/Identity/Users — ghi nhãn nút/tab/filter để record-tai-khoan khớp.
 * Usage (từ TestTenant): node projects/MTTQ/docs/kich-ban-video/probe-users.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const TENANT = path.resolve(__dirname, '../../../..');
const require = createRequire(path.join(ROOT, 'automation/playwright/package.json'));
const { chromium } = require('playwright');

for (const line of fs.readFileSync(path.join(TENANT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const OUT = path.join(__dirname, 'output');
fs.mkdirSync(OUT, { recursive: true });

function loadAdminPass() {
  if (process.env.MTTQ_ADMIN_PASS) return process.env.MTTQ_ADMIN_PASS;
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const m = raw.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/);
  if (!m) throw new Error('no admin pass');
  return m[1];
}

const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, ignoreHTTPSErrors: true });
const pass = loadAdminPass();

await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
await page.fill('input[name="LoginInput.Password"]', pass);
await page.click('button[type=submit]');
await page.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => {});
await page.goto(`${BASE}/admin/Identity/Users`, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(OUT, '_probe-users-list.png'), fullPage: true });

const listInfo = await page.evaluate(() => {
  const texts = [...document.querySelectorAll('button, a.btn, .btn, [role=button], .dropdown-toggle')]
    .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
    .filter((t) => t && t.length < 80)
    .slice(0, 80);
  const labels = [...document.querySelectorAll('label, .form-label, th, .e-headertext')]
    .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, 60);
  const inputs = [...document.querySelectorAll('input, select')]
    .map((el) => ({
      id: el.id,
      name: el.name,
      type: el.type,
      placeholder: el.placeholder,
      aria: el.getAttribute('aria-label'),
    }))
    .slice(0, 80);
  return { url: location.href, texts, labels, inputs, title: document.title };
});
fs.writeFileSync(path.join(OUT, '_probe-users-list.json'), JSON.stringify(listInfo, null, 2));

const createBtn = page
  .locator('button, a')
  .filter({ hasText: /Tạo người dùng mới|New user|Create|Thêm/i })
  .first();
if (await createBtn.count()) {
  await createBtn.click({ force: true });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, '_probe-users-create.png'), fullPage: true });
  const createInfo = await page.evaluate(() => {
    const tabs = [...document.querySelectorAll('[role=tab], .nav-link, .e-tab-text, a.nav-link')]
      .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const labels = [...document.querySelectorAll('label, .form-label, .e-label, .e-float-text')]
      .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 80);
    const checks = [...document.querySelectorAll('input[type=checkbox]')]
      .map((el) => {
        const lab =
          (el.labels && el.labels[0] && el.labels[0].textContent) ||
          el.closest('label')?.textContent ||
          el.getAttribute('aria-label') ||
          el.id;
        return String(lab || '').replace(/\s+/g, ' ').trim();
      })
      .filter(Boolean)
      .slice(0, 40);
    return { tabs, labels, checks };
  });
  fs.writeFileSync(path.join(OUT, '_probe-users-create.json'), JSON.stringify(createInfo, null, 2));
}

console.log('LIST', listInfo.url, 'btns', listInfo.texts.slice(0, 20));
console.log('saved probes in', OUT);
await browser.close();
