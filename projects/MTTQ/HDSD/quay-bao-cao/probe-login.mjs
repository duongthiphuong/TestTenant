import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';
const USER = 'QA-AT-mttq-tinh';
const PASS = process.env.MTTQ_QA_PASS;
const OUT = path.resolve('projects/MTTQ/HDSD/quay-bao-cao');

console.log({ USER, passLen: PASS?.length, BASE });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.screenshot({ path: path.join(OUT, 'login-1.png') });

const fields = await page.evaluate(() =>
  [...document.querySelectorAll('input')].map((i) => ({
    id: i.id,
    name: i.name,
    type: i.type,
  })),
);
console.log('inputs', fields);

await page.locator('#LoginInput_UserNameOrEmailAddress').fill(USER);
const passLoc = page.locator('#password-input').or(page.locator('input[type=password]')).first();
await passLoc.fill(PASS);
await page.screenshot({ path: path.join(OUT, 'login-2-filled.png') });
await page.locator('button[type=submit]').click();
await page.waitForTimeout(5000);
console.log('after url', page.url());
const err = await page.evaluate(() =>
  [...document.querySelectorAll('.alert, .text-danger, .validation-summary-errors, [role=alert]')]
    .map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' | '),
);
console.log('err', err);
await page.screenshot({ path: path.join(OUT, 'login-3-after.png') });
await browser.close();
