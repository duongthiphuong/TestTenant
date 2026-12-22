import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOLS = ['00000000', '24326016'];
const SERIALS = ['CK1350628273', 'CK5250628273'];
const PINS = ['75085243693'];

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}

async function pickSchool(page, code) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(code)) return;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: code }).first().click({ force: true });
  await page.waitForTimeout(800);
}

async function search(page, q) {
  const f = page.locator('input[placeholder*="Serial"], input[placeholder*="Tìm"], input[placeholder*="Mã"]').first();
  if (await f.isVisible().catch(() => false)) {
    await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1000);
  }
}

async function delRow(page, key) {
  const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: key }).first();
  if (!(await row.isVisible().catch(() => false))) return false;
  const del = row.locator('button[aria-label="Xóa"]').first();
  if (await del.isVisible().catch(() => false)) await del.click({ force: true });
  else await row.locator('button').last().click({ force: true });
  await page.waitForTimeout(400);
  await page.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button')
    .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
  await page.waitForTimeout(1000);
  return true;
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 900 } });
await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await page.waitForTimeout(500);
if (!/dashboard/i.test(page.url()) || !(await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
}

const report = { tb: {}, unmap: {}, hs: {} };
for (const school of SCHOOLS) {
  await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await pickSchool(page, school);
  for (const serial of SERIALS) {
    await search(page, serial);
    const deleted = await delRow(page, serial);
    await search(page, serial);
    const remain = (await page.locator('body').innerText()).includes(serial);
    report.tb[`${school}:${serial}`] = { deleted, remain };
  }
  await page.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await pickSchool(page, school);
  for (const pin of PINS) {
    const deleted = await delRow(page, pin);
    await page.waitForTimeout(800);
    const remain = (await page.locator('body').innerText()).includes(pin);
    report.unmap[`${school}:${pin}`] = { deleted, remain };
  }
  await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await pickSchool(page, school);
  await search(page, 'QA-AUTOTEST-CK');
  report.hs[school] = (await page.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
}

console.log(JSON.stringify(report, null, 2));
await browser.close();
const leftover = Object.values(report.tb).some((x) => x.remain) || Object.values(report.unmap).some((x) => x.remain) || Object.values(report.hs).some((rows) => rows.some((r) => /QA-AUTOTEST-CK/.test(r)));
if (leftover) process.exit(2);
