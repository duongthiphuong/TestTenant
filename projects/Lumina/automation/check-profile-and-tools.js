'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const ACCOUNT_MD = path.join(ROOT, 'account.md');
const BASE = 'https://lumina.qctechnology.vn';
const OUT_DIR = path.join(ROOT, 'results', 'admin-investigation');

function parseAccount(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  let section = null;
  const acc = { user: {}, admin: {} };
  for (const line of text.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    if (l.toLowerCase().startsWith('admin:')) { section = 'admin'; continue; }
    if (l.toLowerCase().startsWith('user:')) { section = 'user'; continue; }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i);
    if (!m || !section) continue;
    const val = m[2].replace(/^<|>$/g, '').trim();
    if (m[1].toLowerCase() === 'email') acc[section].email = val;
    else acc[section].password = val;
  }
  return acc;
}

(async () => {
  const account = parseAccount(ACCOUNT_MD);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Logging in Admin...');
  await page.goto(`${BASE}/login-next`, { waitUntil: 'networkidle' });
  await page.getByTestId('auth-email').fill(account.admin.email);
  await page.getByTestId('auth-password').fill(account.admin.password);
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3000);

  // 1. Click vào "Hồ sơ" trong popup profile
  console.log('\n--- 1. CLICK VÀO "HỒ SƠ" CỦA ADMIN ---');
  await page.locator('button:has-text("Admin T QC")').first().click();
  await page.waitForTimeout(500);
  const hoSoBtn = page.locator('text=Hồ sơ').first();
  if (await hoSoBtn.count() > 0) {
    await hoSoBtn.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT_DIR, 'click-ho-so.png'), fullPage: true });
    const modalHoSo = await page.locator('.ant-modal, [role="dialog"], main').innerText().catch(() => '');
    console.log('Nội dung popup/trang Hồ sơ Admin:\n', modalHoSo);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }

  // 2. Click vào "Sửa người dùng" ở bảng /settings/users
  console.log('\n--- 2. CLICK VÀO "SỬA NGƯỜI DÙNG" ---');
  await page.goto(`${BASE}/settings/users`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const editBtn = page.locator('button[title="Sửa người dùng"], button:has-text("Sửa người dùng"), button[aria-label="Sửa người dùng"]').first();
  if (await editBtn.count() > 0) {
    await editBtn.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT_DIR, 'modal-sua-nguoi-dung.png'), fullPage: true });
    const modalEdit = await page.locator('.ant-modal, [role="dialog"]').innerText().catch(() => '');
    console.log('Modal Sửa người dùng:\n', modalEdit);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }

  // 3. Khảo sát trang Công cụ (/cong-cu) -> Soạn thảo công văn
  console.log('\n--- 3. KHẢO SÁT SOẠN THẢO CÔNG VĂN / CÔNG CỤ ---');
  await page.goto(`${BASE}/cong-cu`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const soanThaoBtn = page.locator('text=Soạn thảo công văn').first();
  if (await soanThaoBtn.count() > 0) {
    await soanThaoBtn.click();
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT_DIR, 'soan-thao-cong-van.png'), fullPage: true });
    const soanThaoText = await page.locator('body').innerText().catch(() => '');
    console.log('Nội dung trang Soạn thảo công văn:\n', soanThaoText.slice(0, 1000));
  }

  // 4. Click vào "Quản trị tenant" trong popup profile
  console.log('\n--- 4. CLICK VÀO "QUẢN TRỊ TENANT" ---');
  await page.locator('button:has-text("Admin T QC")').first().click();
  await page.waitForTimeout(500);
  const tenantBtn = page.locator('text=Quản trị tenant').first();
  if (await tenantBtn.count() > 0) {
    await tenantBtn.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT_DIR, 'click-quan-tri-tenant.png'), fullPage: true });
    const tenantText = await page.locator('main, body').innerText().catch(() => '');
    console.log('Nội dung Quản trị tenant:\n', tenantText.slice(0, 500));
  }

  await browser.close();
  console.log('\nFINISHED');
})().catch(console.error);
