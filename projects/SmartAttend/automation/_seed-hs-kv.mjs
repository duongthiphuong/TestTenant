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

await login();

// HS
await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
await page.locator('button').filter({ hasText: /Thêm mới/i }).click();
const m = page.locator('.ant-modal:visible');
const name = `QA-AUTOTEST-HS-SEED-${TS}`;
await m.locator('#fullName').fill(name);
await m.locator('#birthYear').fill('2015');

await m.locator('.ant-form-item').filter({ hasText: /^Trường/ }).locator('.ant-select').click();
await page.waitForTimeout(400);
const school = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /QA-AUTOTEST-TRUONG/ }).first();
await school.click({ force: true });
await page.waitForTimeout(1200);

// status — chỉ chọn nếu chưa có giá trị
const statusItem = m.locator('.ant-form-item').filter({ hasText: /Trạng thái/ });
const statusVal = await statusItem.locator('.ant-select-selection-item').count();
console.log('status already', statusVal);
if (!statusVal) {
  await statusItem.locator('.ant-select').click();
  await page.waitForTimeout(400);
  const so = page.locator('.ant-select-dropdown:visible .ant-select-item-option');
  console.log('status opts', await so.count(), await so.allTextContents());
  if (await so.count()) await so.first().click({ force: true });
  else await page.keyboard.press('Escape');
}

await m.locator('.ant-form-item').filter({ hasText: /^Lớp/ }).locator('.ant-select').click();
await page.waitForTimeout(1000);
const lop = page.locator('.ant-select-dropdown:visible .ant-select-item-option');
console.log('lop opts', await lop.count(), await lop.allTextContents());
if (!(await lop.count())) {
  console.log('FAIL no lop');
  await page.screenshot({ path: 'projects/SmartAttend/results/_probe-forms/hs-no-lop2.png' });
  await browser.close();
  process.exit(1);
}
const pref = lop.filter({ hasText: /LOP-SEED|QA-AUTOTEST-LOP/ }).first();
if (await pref.isVisible().catch(() => false)) await pref.click({ force: true });
else await lop.first().click({ force: true });

await m.locator('button').filter({ hasText: /^Lưu$/ }).click();
await page.waitForTimeout(2500);
console.log('hs errs', await page.locator('.ant-form-item-explain-error:visible').allTextContents());
console.log('hs msg', await page.locator('.ant-message').allTextContents());
await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
const f = page.locator('form input').first();
await f.fill(name);
await page.locator('button').filter({ hasText: /Tìm kiếm/i }).click();
await page.waitForTimeout(1200);
console.log('hs found', (await page.evaluate(() => document.body.innerText)).includes(name), name);

// KV — header scope «Tất cả các trường»
await page.goto(`${BASE}/thiet-lap/khu-vuc`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const trigger = page.getByText(/Tất cả các trường|Phạm vi trường/i).first();
if (await trigger.isVisible()) {
  await trigger.click();
  await page.waitForTimeout(600);
}
// try click school in any open panel
const anyOpt = page.locator('.ant-select-item-option, .ant-dropdown-menu-item, [class*=option]').filter({ hasText: /QA-AUTOTEST-TRUONG/ }).first();
if (await anyOpt.isVisible().catch(() => false)) {
  await anyOpt.click({ force: true });
  await page.waitForTimeout(1200);
} else {
  // click visible select on page
  const sels = page.locator('.ant-select');
  console.log('kv select count', await sels.count());
  for (let i = 0; i < Math.min(await sels.count(), 3); i++) {
    await sels.nth(i).click();
    await page.waitForTimeout(400);
    const o = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /QA-AUTOTEST-TRUONG/ }).first();
    if (await o.isVisible().catch(() => false)) {
      await o.click({ force: true });
      await page.waitForTimeout(1000);
      break;
    }
    await page.keyboard.press('Escape');
  }
}
console.log('kv buttons', (await page.locator('button').allTextContents()).filter((b) => /Thêm|Excel|Tìm/i.test(b)));
console.log('kv body has them?', /Thêm/i.test(await page.evaluate(() => document.body.innerText)));

if (await page.locator('button').filter({ hasText: /Thêm/i }).first().isVisible().catch(() => false)) {
  await page.locator('button').filter({ hasText: /Thêm/i }).first().click();
  const kv = page.locator('.ant-modal:visible');
  const kn = `QA-AUTOTEST-KV-SEED-${TS}`;
  await kv.locator('input:not([disabled])').first().fill(kn);
  await kv.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(2000);
  console.log('kv errs', await page.locator('.ant-form-item-explain-error:visible').allTextContents());
  console.log('kv msg', await page.locator('.ant-message').allTextContents());
  console.log('kv name', kn);
} else {
  console.log('KV still no Add — skip');
}

await browser.close();
