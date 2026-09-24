/**
 * Citizen hủy YC Pending + admin xác nhận; không ghi mật khẩu.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/account-deletion/2026-09-24-trang-flow');
const EV = path.join(OUT, 'evidence');

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const USER = process.env.MTTQ_CITIZEN_USER || 'trang';
const PASS = process.env.MTTQ_CITIZEN_PASS || '';
const ID = process.env.ADR_ID || '3a23e47b-40e3-6feb-6d16-3547278371aa';

const out = { at: new Date().toISOString(), id: ID };

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();
await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', USER);
await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', PASS);
await Promise.all([
  page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
  page.click('button[type="submit"]'),
]);
await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
await page.screenshot({ path: path.join(EV, '30-before-cancel.png'), fullPage: true });
const huy = page.locator('button, a').filter({ hasText: /Hủy yêu cầu/i }).first();
out.hasCancelBtn = (await huy.count()) > 0;
if (out.hasCancelBtn) {
  await huy.click();
  await page.waitForTimeout(800);
  // confirm nếu có
  const dongY = page.locator('button').filter({ hasText: /^Đồng ý$|^Xác nhận$|^Hủy yêu cầu$/i }).last();
  if (await dongY.isVisible().catch(() => false)) await dongY.click().catch(() => {});
  await page.waitForTimeout(1500);
}
out.afterCancelText = (await page.locator('body').innerText()).slice(0, 800);
await page.screenshot({ path: path.join(EV, '31-after-cancel.png'), fullPage: true });
await browser.close();

const admin = new Client('a');
await admin.login('admin', ADMIN_PASS);
const one = await admin.json('GET', `/api/app/account-deletion-request/${ID}`);
out.apiAfter = {
  status: one.status,
  statusName: one.data?.statusName,
  reason: one.data?.reason,
};
const list = await admin.json('GET', '/api/app/account-deletion-request?MaxResultCount=10&Sorting=creationTime desc');
out.latest = (list.data?.items || []).slice(0, 3).map((i) => ({
  id: i.id,
  status: i.statusName,
  reason: (i.reason || '').slice(0, 60),
}));

fs.writeFileSync(path.join(OUT, 'CANCEL.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
