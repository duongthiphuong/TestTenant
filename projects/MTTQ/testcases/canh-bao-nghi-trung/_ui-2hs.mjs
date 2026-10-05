/**
 * Tạo 2 hồ sơ cùng nội dung trên UI và chụp màn. Không gọi API check trùng.
 */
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
const OUT = path.join(REPO, 'projects/MTTQ/results/canh-bao-nghi-trung', 'ui-' + RUN_ID);
fs.mkdirSync(OUT, { recursive: true });

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const qaPass = (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || [])[1];
const adminRow = md.split('\n').map((l) => l.split('|').map((c) => c.trim().replace(/`/g, ''))).find((c) => c[2] === 'admin');
const USER = 'QA-AT-mttq-xa-a';
const data = {
  content: `QA-AUTOTEST nghi trùng nội dung giống ${RUN_ID}`,
  sender: 'QA-AUTOTEST Nguyễn Văn An',
  time: '01/10/2026 08:00',
};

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

async function fill(page) {
  await page.locator('#SenderFullName').fill(data.sender);
  await page.locator('#Content').fill(data.content);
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
}

async function login(page, user) {
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
  const userBox = page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').first();
  const passBox = page.locator('#LoginInput_Password, input[name="LoginInput.Password"]').first();
  try {
    await userBox.waitFor({ state: 'visible', timeout: 20000 });
  } catch (err) {
    await page.screenshot({ path: path.join(OUT, '00-login-fail.png') });
    throw new Error('Không thấy form đăng nhập. URL ' + page.url() + ' — ' + err.message);
  }
  await userBox.fill(user);
  await passBox.fill(qaPass);
  await Promise.all([
    page.waitForURL((u) => /\/admin\//.test(u.pathname) && !/Login/i.test(u.pathname), { timeout: 20000 }),
    page.locator('button[type="submit"]').first().click(),
  ]);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
await login(page, USER);

async function openForm() {
  await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('#CreateManualSubmitBtn').waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForTimeout(800);
}

await openForm();
await fill(page);
await page.screenshot({ path: path.join(OUT, '01-form-lan-1.png') });
await page.locator('#CreateManualSubmitBtn').click();
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(OUT, '02-sau-luu-lan-1.png') });
const after1 = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 500);
const code1 = (after1.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0] || '';

await openForm();
await fill(page);
await page.screenshot({ path: path.join(OUT, '03-form-lan-2-truoc-luu.png') });
await page.locator('#CreateManualSubmitBtn').click();

const modal = page.locator('#PetitionDuplicateModal.show');
let popup = false;
try {
  await modal.waitFor({ state: 'visible', timeout: 8000 });
  popup = true;
} catch { /* UI không mở popup */ }
await page.screenshot({ path: path.join(OUT, '04-sau-luu-lan-2.png') });
let popupText = '';
if (popup) {
  popupText = (await modal.innerText()).replace(/\s+/g, ' ').slice(0, 800);
  await modal.screenshot({ path: path.join(OUT, '05-popup.png') });
}

const after2 = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 500);
const code2 = (after2.match(/KN-\d{8}-[A-Z0-9]+/) || []).find((c) => c !== code1) || (after2.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0] || '';

await page.goto(BASE + '/admin/Petitions?AccessMode=All', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1000);
const kw = page.getByPlaceholder(/Từ khóa|Tiêu đề/i).first();
if (await kw.count()) {
  const box = page.locator('text=Bộ lọc hồ sơ').first();
  if (await box.count()) await box.click().catch(() => {});
  await kw.fill(RUN_ID);
  const loc = page.getByRole('button', { name: /^Lọc$/ }).first();
  if (await loc.count()) await loc.click();
  await page.waitForTimeout(1500);
}
await page.screenshot({ path: path.join(OUT, '06-danh-sach.png') });
const listText = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const codes = [...listText.matchAll(/KN-\d{8}-[A-Z0-9]+/g)].map((m) => m[0]);

const note = {
  runId: RUN_ID,
  user: USER,
  content: data.content,
  popup,
  popupText,
  code1,
  code2,
  urlAfter2: page.url(),
  codesOnList: [...new Set(codes)].slice(0, 8),
  after1: after1.slice(0, 240),
  after2: after2.slice(0, 240),
};
fs.writeFileSync(path.join(OUT, 'ui.json'), JSON.stringify(note, null, 2));
console.log(JSON.stringify({ popup, code1, code2, codesOnList: note.codesOnList, out: OUT }, null, 2));

await browser.close();

const admin = new Client('admin_A');
const ok = await admin.login('admin', adminRow[3]);
const q = new URLSearchParams({ accessMode: 'All', includeDeleted: 'false', filter: RUN_ID, maxResultCount: '20', skipCount: '0' });
const found = await admin.json('GET', '/api/app/petition?' + q.toString());
const items = (found.data?.items || []).filter((p) => `${p.contentPreview || ''} ${p.title || ''}`.includes(RUN_ID));
const deleted = [];
for (const it of items) {
  const d = await admin.json('DELETE', '/api/app/petition/' + it.id);
  deleted.push(d.status);
}
const again = await admin.json('GET', '/api/app/petition?' + q.toString());
const left = (again.data?.items || []).filter((p) => `${p.contentPreview || ''} ${p.title || ''}`.includes(RUN_ID)).length;
console.log('CLEANUP', ok.ok, deleted.join(',') || 'none', 'left', left);
