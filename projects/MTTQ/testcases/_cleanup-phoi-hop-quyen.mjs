import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const { chromium } = requirePw('playwright');
const { BASE } = createRequire(import.meta.url)(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0].replace(/`/g, '');
const HS = 'https://ubmattran-caobang.ddns.net/Petitions/Detail/3a23da69-b6ac-2b3a-4c86-81887e319d88';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1400, height: 900 } });

async function login(user) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', QA_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type=submit]'),
  ]);
  await page.waitForTimeout(800);
}

await login('QA-AT-so-congthuong');
await page.goto(HS, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
// Thử Hủy assignment nếu còn
const huy = page.getByRole('button', { name: /^Hủy$/ }).first();
if ((await huy.count()) > 0) {
  await huy.click();
  await page.waitForTimeout(500);
  await page.locator('button').filter({ hasText: /đồng ý|xác nhận|có/i }).last().click().catch(() => {});
  await page.waitForTimeout(1500);
}

// Đăng nhập admin gỡ phối hợp nếu UI còn
await page.goto(`${BASE}/Account/Logout`).catch(() => {});
await page.waitForTimeout(500);
await login('admin');
await page.goto(HS, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const text = await page.evaluate(() => document.body.innerText);
const stillCoord = /Sở Công Thương/.test(text);
// Tìm nút xóa/gỡ phối hợp gần Sở Công Thương
const rm = page.locator('div, tr, li, section').filter({ hasText: /Sở Công Thương/ }).getByRole('button', { name: /xóa|gỡ|hủy|thu hồi/i }).first();
let removed = false;
if ((await rm.count()) > 0) {
  await rm.click();
  await page.waitForTimeout(400);
  await page.locator('button').filter({ hasText: /đồng ý|xác nhận|có/i }).last().click().catch(() => {});
  await page.waitForTimeout(1200);
  removed = true;
}
const after = await page.evaluate(() => ({
  hasOu: /Sở Công Thương/.test(document.body.innerText),
  near: (document.body.innerText.match(/Sở Công Thương[\s\S]{0,120}/) || [])[0] || null,
}));
console.log(JSON.stringify({ stillCoord, removed, after }, null, 2));
await browser.close();
