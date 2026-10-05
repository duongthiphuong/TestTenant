/** Tạo thủ công 1 hồ sơ, nội dung = " qa", chỉ nhìn popup trên UI. */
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
const OUT = path.join(REPO, 'projects/MTTQ/results/canh-bao-nghi-trung', 'ui-qa-' + RUN_ID);
fs.mkdirSync(OUT, { recursive: true });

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

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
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
await page.waitForTimeout(800);
await page.locator('#SenderFullName').fill(SENDER);
await page.locator('#Content').fill(CONTENT);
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

const typed = await page.locator('#Content').inputValue();
await page.locator('#Content').scrollIntoViewIfNeeded();
await page.screenshot({ path: path.join(OUT, '01-truoc-luu.png') });
await page.locator('#CreateManualSubmitBtn').click();

const modal = page.locator('#PetitionDuplicateModal.show');
let popup = false;
try {
  await modal.waitFor({ state: 'visible', timeout: 8000 });
  popup = true;
} catch { /* không mở */ }

await page.screenshot({ path: path.join(OUT, '02-sau-luu.png') });
let popupText = '';
if (popup) {
  popupText = (await modal.innerText()).replace(/\s+/g, ' ').slice(0, 1200);
  await modal.screenshot({ path: path.join(OUT, '03-popup.png') });
  const back = page.locator('#PetitionDuplicateReviewBtn');
  if (await back.isVisible().catch(() => false)) await back.click();
}

const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const code = (body.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0] || '';
const stuck = (body.match(/Trường này là bắt buộc/g) || []).length;
fs.writeFileSync(path.join(OUT, 'ui.json'), JSON.stringify({
  typed, popup, popupText, code, stuck, url: page.url(),
}, null, 2));
console.log(JSON.stringify({ typed, popup, code, stuck, hasWarn: popupText.includes('Phát hiện hồ sơ có thông tin gần giống'), out: OUT }));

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
  } else console.log('CLEANUP khong thay', code);
}
