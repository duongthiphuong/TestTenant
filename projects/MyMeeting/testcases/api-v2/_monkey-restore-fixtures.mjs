/** Khôi phục list mock: tạo lại cuộc họp đúng mã external đã có phiên MyMeeting. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const accountText = fs.readFileSync(path.resolve(dir, '..', '..', 'account.md'), 'utf8');
const m = accountText.match(
  /hkg_admin(?:\s*\([^)]*\))?\s*:\s*\n\s*Username:\s*([^\n]+)\s*\n\s*Password:\s*([^\n]+)/,
);
const admin = { user: m[1].trim(), pass: m[2].trim() };

const fixtures = [
  { code: 'HKG-MT10RWFU', title: 'Họp điều hành 1' },
  { code: 'HKG-MT2WIWXU', title: 'test - Họp điều hành 2' },
  { code: 'HKG-MT851SYJ', title: 'Cuộc họp admin tạo' },
  { code: 'HKG-MTB9018C', title: 'Họp điều hành' }, // API DEV không còn session — vẫn tạo lại stub mock
];

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();
await page.goto('https://integration-sandbox.ddns.net/login', { waitUntil: 'networkidle' });
await page.locator('input:visible').nth(0).fill(admin.user);
await page.fill('input[type=password]', admin.pass);
await page.locator('button[type=submit]').click();
await page.waitForTimeout(1500);

for (const f of fixtures) {
  await page.goto('https://integration-sandbox.ddns.net/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const inputs = page.locator('form input:visible, form textarea:visible, input:visible, textarea:visible');
  // form tạo: Mã, Tiêu đề, agenda
  const count = await inputs.count();
  console.log('inputs', count, 'creating', f.code);
  // heuristic: first fields on page for create form
  await page.getByLabel(/mã/i).fill(f.code).catch(async () => {
    await inputs.nth(0).fill(f.code);
  });
  await page.getByLabel(/tiêu đề/i).fill(f.title).catch(async () => {
    await inputs.nth(1).fill(f.title);
  });
  const create = page.getByRole('button', { name: /tạo & mở|tạo/i }).first();
  await create.click();
  await page.waitForTimeout(1500);
  console.log('after create url', page.url());
}

await page.goto('https://integration-sandbox.ddns.net/meetings', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const body = await page.locator('body').innerText();
console.log(body.match(/DANH SÁCH[\s\S]{0,1200}/)?.[0]);
await page.screenshot({
  path: path.resolve(dir, '..', '..', 'results', 'mymeeting-monkey', '20260827', 'evidence', '12-restored-meetings.png'),
  fullPage: true,
});
await browser.close();
