/** Dọn sót QA-AUTOTEST-FN / mã 25908814 / QAHS25908814 / lớp-ca-HS cùng lượt 04-05-08. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const KEYS = [
  'QA-AUTOTEST-FN',
  '25908814',
  'QAHS25908814',
];

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: p[1], pass: p[2] };
}

async function login(page, cred) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function pickAll(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  await top.click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Tất cả/ }).first();
  if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
  await page.waitForTimeout(800);
}

async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  await top.click();
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: '00000000' }).first().click({ force: true });
  await page.waitForTimeout(800);
}

async function confirm(page) {
  const c = page.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button, .ant-btn-dangerous')
    .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa|Có/i }).last();
  if (await c.isVisible().catch(() => false)) {
    await c.click({ force: true }).catch(() => {});
    await page.waitForTimeout(1000);
  }
}

async function sweep(page, url, allSchools) {
  await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  if (allSchools) await pickAll(page);
  else await pickSchool(page);
  if (url === '/khai-bao/danh-muc') {
    const tab = page.locator('.ant-tabs-tab, [role="tab"]').filter({ hasText: /^Lớp$/ }).first();
    if (await tab.isVisible().catch(() => false)) await tab.click();
    await page.waitForTimeout(600);
  }
  const deleted = [];
  for (let i = 0; i < 20; i++) {
    const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-FN|25908814|QAHS25908814/ }).first();
    if (!(await row.isVisible().catch(() => false))) break;
    const label = (await row.innerText()).replace(/\s+/g, ' ').slice(0, 90);
    await row.locator('button').last().click({ force: true }).catch(() => {});
    await page.waitForTimeout(400);
    await confirm(page);
    deleted.push(label);
    await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(900);
    if (allSchools) await pickAll(page);
    else await pickSchool(page);
    if (url === '/khai-bao/danh-muc') {
      const tab = page.locator('.ant-tabs-tab, [role="tab"]').filter({ hasText: /^Lớp$/ }).first();
      if (await tab.isVisible().catch(() => false)) await tab.click();
      await page.waitForTimeout(500);
    }
  }
  const remain = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-FN|25908814|QAHS25908814/ }).count();
  return { url, deleted, remain };
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } })).newPage();
await login(page, cred);
const report = [];
report.push(await sweep(page, '/thiet-lap/truong', true));
report.push(await sweep(page, '/khai-bao/danh-muc', false));
report.push(await sweep(page, '/thiet-lap/ca', false));
report.push(await sweep(page, '/khai-bao/khuon-mat', false));
console.log(JSON.stringify(report, null, 2));
await browser.close();
if (report.some((r) => r.remain > 0)) process.exitCode = 2;
