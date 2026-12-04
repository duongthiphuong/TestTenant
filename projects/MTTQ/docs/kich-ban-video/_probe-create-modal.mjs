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
await page.waitForTimeout(1000);
await page.locator('button, a').filter({ hasText: /Tạo người dùng mới/i }).first().click({ force: true });
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(OUT, '_probe-create2.png'), fullPage: true });

const info = await page.evaluate(() => {
  const allInputs = [...document.querySelectorAll('input, select, textarea')].map((i) => ({
    id: i.id,
    name: i.name,
    type: i.type,
    vis: !!(i.offsetWidth || i.offsetHeight || i.getClientRects().length),
    inModal: !!i.closest('.modal, [role=dialog]'),
  }));
  const modals = [...document.querySelectorAll('.modal, [role=dialog]')].map((el) => ({
    id: el.id,
    className: el.className,
    show: el.classList.contains('show'),
    display: getComputedStyle(el).display,
    textSample: (el.innerText || '').slice(0, 200),
  }));
  return {
    url: location.href,
    bodyHasCreate: /Tên đăng nhập/i.test(document.body.innerText),
    modals,
    visibleInputs: allInputs.filter((x) => x.vis).slice(0, 40),
    modalInputs: allInputs.filter((x) => x.inModal).slice(0, 40),
  };
});
fs.writeFileSync(path.join(OUT, '_probe-create2.json'), JSON.stringify(info, null, 2));
console.log(JSON.stringify(info, null, 2));
await browser.close();
