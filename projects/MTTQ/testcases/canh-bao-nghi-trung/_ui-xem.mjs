/** Mở Chromium có cửa sổ để xem form tạo hồ sơ, nội dung = " qa". */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');
const { Client } = createRequire(import.meta.url)(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const RUN_ID = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '').slice(0, 12);
const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const qaPass = (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || [])[1];
const adminRow = md.split('\n').map((l) => l.split('|').map((c) => c.trim().replace(/`/g, ''))).find((c) => c[2] === 'admin');
const USER = 'QA-AT-mttq-xa-a';
const CONTENT = ' qa';
const SENDER = `QA-AUTOTEST noi dung qa ${RUN_ID}`;

async function pickSyncfusion(page, selectId, reSource) {
  return page.evaluate(({ selectId, reSource }) => {
    const el = document.getElementById(selectId);
    if (!el || !el.options) return false;
    const re = new RegExp(reSource, 'i');
    const opts = [...el.options].filter((o) => o.value);
    const hit = opts.find((o) => re.test(o.textContent || '')) || opts[0];
    if (!hit) return false;
    const inst = el.ej2_instances && el.ej2_instances[0];
    if (inst) {
      if (inst.getModuleName && /multi/i.test(inst.getModuleName())) inst.value = [hit.value];
      else inst.value = hit.value;
      inst.dataBind();
      return true;
    }
    hit.selected = true;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }, { selectId, reSource });
}

const browser = await chromium.launch({
  headless: false,
  slowMo: 350,
  args: ['--start-maximized'],
});
const context = await browser.newContext({ locale: 'vi-VN', viewport: null });
const page = await context.newPage();
await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').first().waitFor({ state: 'visible', timeout: 20000 });
await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').first().fill(USER);
await page.locator('#LoginInput_Password, input[name="LoginInput.Password"]').first().fill(qaPass);
await Promise.all([
  page.waitForURL((u) => /\/admin\//.test(u.pathname) && !/Login/i.test(u.pathname), { timeout: 20000 }),
  page.locator('button[type="submit"]').first().click(),
]);

await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.locator('#Content').waitFor({ state: 'visible', timeout: 20000 });
await page.waitForTimeout(600);
await page.locator('#SenderFullName').fill(SENDER);
await page.locator('#Content').fill(CONTENT);
await page.locator('#Content').scrollIntoViewIfNeeded();
await page.locator('#SenderPhone').fill('0900000000');
await page.locator('#SenderEmail').fill(`qa-autotest-ui-${RUN_ID}@example.com`);
await page.locator('#SenderAddress').fill('QA-AUTOTEST địa chỉ kiểm thử');
await page.locator('#Proposal').fill('QA-AUTOTEST đề xuất kiểm thử');
await page.evaluate(() => {
  const hit = document.getElementById('cvReceivedAt') || document.getElementById('ReceivedAt');
  if (!hit) return;
  const dt = new Date(2026, 9, 1, 8, 0, 0);
  const inst = hit.ej2_instances && hit.ej2_instances[0];
  if (inst) { inst.value = dt; inst.dataBind?.(); return; }
  hit.value = '01/10/2026 08:00';
  hit.dispatchEvent(new Event('change', { bubbles: true }));
});
for (const [id, re] of [
  ['HandlingLevel', 'xã|phường'],
  ['AreaWardId', 'đình|phường|xã'],
  ['CategoryId', 'chưa phân loại|LV00'],
  ['SituationStatus', 'mới tiếp nhận'],
  ['CitizenAudienceIds', 'nông dân'],
  ['ReceptionSource', 'tiếp xúc cử tri'],
]) await pickSyncfusion(page, id, re);

console.log('DANG MO form, noi dung da dien. Sap bam Luu.');
await page.waitForTimeout(4000);
await page.locator('#CreateManualSubmitBtn').click();
const modal = page.locator('#PetitionDuplicateModal.show');
const popup = await modal.waitFor({ state: 'visible', timeout: 8000 }).then(() => true).catch(() => false);
console.log('SAU LUU', popup ? 'CO POPUP' : 'KHONG POPUP', page.url());
console.log('CUA SO GIU MO 8 PHUT');
await page.waitForTimeout(8 * 60 * 1000);

const body = await page.locator('body').innerText().catch(() => '');
const code = (body.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0] || '';
await browser.close();
if (code) {
  const admin = new Client('admin_A');
  await admin.login('admin', adminRow[3]);
  const q = new URLSearchParams({ accessMode: 'All', includeDeleted: 'false', filter: code, maxResultCount: '5', skipCount: '0' });
  const found = await admin.json('GET', '/api/app/petition?' + q.toString());
  const hit = (found.data?.items || []).find((p) => (p.petitionId || p.trackingCode) === code);
  if (hit) {
    const d = await admin.json('DELETE', '/api/app/petition/' + hit.id);
    console.log('CLEANUP', d.status, code);
  }
}
console.log('DONG CUA SO');
