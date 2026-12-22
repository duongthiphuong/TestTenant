import { chromium } from 'playwright';
import fs from 'fs';

const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const line = fs.readFileSync('projects/SmartAttend/account.md', 'utf8')
  .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
const p = line.split('|').map((s) => s.trim()).filter(Boolean);
const TS = Date.now();
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, ignoreHTTPSErrors: true });

async function login() {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.getByText(/^Đăng nhập$/i).first().click();
  await page.waitForURL(/authserver/i, { timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(p[1]);
  await page.locator('#AuthLoginPassword').fill(p[2]);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function scopeSchool() {
  await page.goto(`${BASE}/khai-bao/danh-muc`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  await page.locator('.ant-select').first().click();
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /QA-AUTOTEST-TRUONG/ }).first().click({ force: true });
  await page.waitForTimeout(1000);
}

async function setTime(root, id, hh, mm) {
  const inp = root.locator(`#${id}`);
  await inp.click({ force: true });
  await page.waitForTimeout(400);
  const panel = page.locator('.ant-picker-dropdown:visible').last();
  const cols = panel.locator('.ant-picker-time-panel-column');
  await cols.nth(0).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: new RegExp(`^${hh}$`) }).first().click();
  await cols.nth(1).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: new RegExp(`^${mm}$`) }).first().click();
  await panel.locator('button').filter({ hasText: /OK|Ok/i }).first().click();
  await page.waitForTimeout(300);
  console.log(id, await inp.inputValue());
}

await login();
await scopeSchool();

// NH
await page.locator('button').filter({ hasText: /Thêm năm học/i }).click();
const nh = page.locator('.ant-modal:visible');
await nh.locator('#name').fill(`QA-AUTOTEST-NH-SEED-${TS}`);
await nh.locator('#range').click();
await page.waitForTimeout(400);
const cal = page.locator('.ant-picker-dropdown:visible');
// click two dates in calendar
const cells = cal.locator('td.ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
await cells.nth(0).click();
await page.waitForTimeout(200);
await cells.nth(10).click();
await page.waitForTimeout(400);
console.log('range vals', await nh.locator('.ant-picker-input input').evaluateAll((els) => els.map((e) => e.value)));
await nh.locator('button').filter({ hasText: /^Lưu$/ }).click();
await page.waitForTimeout(2000);
console.log('nh errs', await page.locator('.ant-form-item-explain-error:visible').allTextContents());
const nhText = await page.evaluate(() => document.body.innerText);
console.log('nh has', nhText.includes(`QA-AUTOTEST-NH-SEED-${TS}`));
await page.keyboard.press('Escape');

// existing classes?
await scopeSchool();
await page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /^Lớp$/ }).first().click().catch(async () => {
  await page.getByText('Lớp', { exact: true }).first().click();
});
await page.waitForTimeout(1000);
console.log('lop buttons', (await page.locator('button').allTextContents()).filter((x) => /Thêm|Excel|Tìm/i.test(x)));
console.log('lop sample', (await page.evaluate(() => document.body.innerText)).split('\n').filter((l) => /Lớp|Khối|Thêm|empty|Không/i.test(l)).slice(0, 15));

// CA
await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
await page.locator('button').filter({ hasText: /Thêm mới/i }).click();
const ca = page.locator('.ant-modal:visible');
await ca.locator('.ant-form-item').filter({ hasText: /^Trường/ }).locator('.ant-select').click();
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
await ca.locator('#name').fill(`QA-AUTOTEST-CA-SEED-${TS}`);
await ca.locator('.ant-form-item').filter({ hasText: /Loại buổi/ }).locator('.ant-select').click();
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true });
await setTime(ca, 'startTime', '07', '00');
await setTime(ca, 'lateFrom', '07', '15');
await setTime(ca, 'earlyFrom', '10', '30');
await setTime(ca, 'endTime', '11', '00');
await ca.locator('button').filter({ hasText: /^Lưu$/ }).click();
await page.waitForTimeout(2500);
console.log('ca errs', await page.locator('.ant-form-item-explain-error:visible').allTextContents());
console.log('ca msg', await page.locator('.ant-message').allTextContents());
await page.keyboard.press('Escape');
await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
console.log('ca has', (await page.evaluate(() => document.body.innerText)).includes(`QA-AUTOTEST-CA-SEED-${TS}`));

// TB search
await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const f = page.locator('form input, .ant-pro-table-search input').first();
if (await f.isVisible()) {
  await f.fill('SN-SEED');
  await page.locator('button').filter({ hasText: /Tìm kiếm/i }).click();
  await page.waitForTimeout(1200);
}
console.log('tb hits', [...(await page.evaluate(() => document.body.innerText)).matchAll(/SN-SEED[A-Z0-9-]*/gi)].map((m) => m[0]));

await browser.close();
console.log('TS', TS);
