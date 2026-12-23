// W1 bước 1: tạo 1 tài khoản QA-AUTOTEST, xem tab vai trò và form Sửa (chưa lưu gán)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { open, login, loadCred, BASE, ROOT } from './checklai-lib.mjs';

const user = `qa-autotest-cl1223-${Date.now().toString().slice(-5)}`;
const email = `${user}@example.invalid`;
const pass = `Qa!${crypto.randomBytes(6).toString('base64url')}9a`;
fs.appendFileSync(path.join(ROOT, 'account.auto-created.local.md'), `| cl1223_W1 | ${user} | ${pass} | ${email} |\n`);

const s = await open('cl-w1-seed');
const { page, shot, text, api } = s;
await page.setViewportSize({ width: 1600, height: 1000 });
await login(page, loadCred());
await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(7000);
const f = page.frameLocator('#authUsersIframe');
await f.getByRole('button', { name: /Tạo người dùng/ }).click();
await f.locator('input[name=userName]').fill(user);
await f.locator('input[name=password]').fill(pass);
await f.locator('input[name=email]').fill(email);
await f.locator('input[name=name]').fill('QA-AUTOTEST-CL1223');
await f.locator('input[name=surname]').fill('W1');
await shot('01-form-tao');
await f.getByRole('button', { name: 'Lưu' }).click();
await page.waitForTimeout(4000);
await shot('02-sau-luu');
console.log('IFRAME sau lưu:\n', (await f.locator('body').innerText()).slice(0, 1500));

await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5000);
await page.getByText('Vai trò và phạm vi trường', { exact: true }).first().click();
await page.waitForTimeout(4000);
await shot('03-tab-vai-tro');
const t = await text();
console.log('Tab vai trò có tài khoản mới:', t.includes(email));
const row = page.locator('tr').filter({ hasText: email });
console.log('ROW:', await row.allInnerTexts());
if (await row.count()) {
  await row.getByRole('button', { name: 'Sửa' }).click();
  await page.waitForTimeout(2500);
  console.log('FORM SỬA:\n', await page.locator('.ant-modal-content, .ant-drawer-content').first().innerText());
  await shot('04-form-sua');
}
console.log('USER', user, 'OUT', s.out);
console.log(api.filter((a) => a.method !== 'GET').map((a) => `${a.method} ${a.status} ${a.url}`).join('\n'));
await s.browser.close();
