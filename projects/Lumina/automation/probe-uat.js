'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const ACCOUNT_MD = path.join(ROOT, 'account.md');
const BASE_UAT = 'https://lumina-qctechnology.ddns.me';
const OUT_DIR = path.join(ROOT, 'results', 'uat-investigation');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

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
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();

  console.log('--- 1. TRUY CẬP UAT LANDING / LOGIN ---');
  await page.goto(`${BASE_UAT}`, { waitUntil: 'networkidle', timeout: 30000 }).catch(e => console.log('Goto err:', e.message));
  console.log('Current URL on UAT:', page.url());
  await page.screenshot({ path: path.join(OUT_DIR, '01-uat-landing.png'), fullPage: true });

  // Kiểm tra trang login
  if (!page.url().includes('login')) {
    await page.goto(`${BASE_UAT}/login-next`, { waitUntil: 'networkidle', timeout: 30000 }).catch(e => console.log('Goto login-next err:', e.message));
    console.log('Current URL after /login-next:', page.url());
    await page.screenshot({ path: path.join(OUT_DIR, '02-uat-login-next.png'), fullPage: true });
  }

  // Thử đăng nhập Admin
  console.log('--- 2. THỬ ĐĂNG NHẬP ADMIN TRÊN UAT ---');
  let loggedIn = false;
  try {
    const emailInput = page.getByTestId('auth-email').or(page.locator('input[type="email"], input[placeholder*="email"], input[name="email"]')).first();
    const passInput = page.getByTestId('auth-password').or(page.locator('input[type="password"]')).first();
    const submitBtn = page.getByTestId('auth-submit').or(page.locator('button[type="submit"], button:has-text("Đăng nhập")')).first();

    await emailInput.fill(account.admin.email);
    await passInput.fill(account.admin.password);
    await submitBtn.click();
    await page.waitForTimeout(3000);
    console.log('URL after admin login submit:', page.url());
    await page.screenshot({ path: path.join(OUT_DIR, '03-after-admin-login.png'), fullPage: true });

    if (!page.url().includes('login')) {
      loggedIn = true;
      console.log('Logged in as ADMIN successfully on UAT!');
    }
  } catch (e) {
    console.log('Admin login error:', e.message);
  }

  // Nếu Admin thất bại, thử User
  if (!loggedIn) {
    console.log('--- THỬ ĐĂNG NHẬP USER TRÊN UAT ---');
    try {
      await page.goto(`${BASE_UAT}/login-next`, { waitUntil: 'networkidle', timeout: 30000 });
      const emailInput = page.getByTestId('auth-email').or(page.locator('input[type="email"]')).first();
      const passInput = page.getByTestId('auth-password').or(page.locator('input[type="password"]')).first();
      const submitBtn = page.getByTestId('auth-submit').or(page.locator('button[type="submit"]')).first();

      await emailInput.fill(account.user.email);
      await passInput.fill(account.user.password);
      await submitBtn.click();
      await page.waitForTimeout(3000);
      console.log('URL after user login submit:', page.url());
      await page.screenshot({ path: path.join(OUT_DIR, '03-after-user-login.png'), fullPage: true });

      if (!page.url().includes('login')) {
        loggedIn = true;
        console.log('Logged in as USER successfully on UAT!');
      }
    } catch (e) {
      console.log('User login error:', e.message);
    }
  }

  if (!loggedIn) {
    console.log('KHÔNG ĐĂNG NHẬP ĐƯỢC BẰNG CREDENTIAL HIỆN TẠI TRÊN UAT.');
    const bodyText = await page.locator('body').innerText().catch(() => '');
    console.log('Login page error / toast text:', bodyText.slice(0, 400).replace(/\n+/g, ' '));
  } else {
    // 3. Kiểm tra API users/me trên UAT
    const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
    console.log('Token found:', !!token);
    if (token) {
      const authHeader = token.startsWith('Bearer') ? token : `Bearer ${token}`;
      const meRes = await page.request.get(`${BASE_UAT}/api/v1/users/me`, {
        headers: { Authorization: authHeader }
      });
      const meData = await meRes.json().catch(() => ({}));
      console.log('UAT /api/v1/users/me keys:', Object.keys(meData?.data || {}));
      console.log('UAT /api/v1/users/me data sample:', JSON.stringify(meData?.data || {}, null, 2));
    }

    // 4. Kiểm tra trang Mẫu Word trên UAT
    console.log('\n--- KIỂM TRA MẪU WORD TRÊN UAT ---');
    await page.goto(`${BASE_UAT}/danh-muc/mau-word`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT_DIR, '04-uat-mau-word.png'), fullPage: true });
    console.log('Mẫu Word URL:', page.url());
    console.log('Mẫu Word content:', (await page.locator('main, body').innerText().catch(() => '')).slice(0, 300).replace(/\n+/g, ' '));

    // 5. Kiểm tra trang Quản lý người dùng trên UAT
    console.log('\n--- KIỂM TRA NGƯỜI DÙNG TRÊN UAT ---');
    await page.goto(`${BASE_UAT}/settings/users`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT_DIR, '05-uat-users.png'), fullPage: true });
    
    // Bấm Thêm người dùng trên UAT
    const addBtn = page.locator('button:has-text("Thêm người dùng"), button:has-text("Thêm")').first();
    if (await addBtn.count() > 0) {
      await addBtn.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: path.join(OUT_DIR, '06-uat-modal-add-user.png'), fullPage: true });
      const addModalText = await page.locator('.ant-modal, [role="dialog"]').innerText().catch(() => '');
      console.log('Modal Thêm người dùng trên UAT:\n', addModalText);
      await page.keyboard.press('Escape');
    }

    // 6. Kiểm tra Hồ sơ Admin trên UAT
    console.log('\n--- KIỂM TRA HỒ SƠ ADMIN TRÊN UAT ---');
    const profileBtn = page.locator('button:has-text("Admin"), [class*="avatar"]').last();
    if (await profileBtn.count() > 0) {
      await profileBtn.click();
      await page.waitForTimeout(500);
      const hoSoBtn = page.locator('text=Hồ sơ').first();
      if (await hoSoBtn.count() > 0) {
        await hoSoBtn.click();
        await page.waitForTimeout(1000);
        await page.screenshot({ path: path.join(OUT_DIR, '07-uat-modal-ho-so.png'), fullPage: true });
        const hoSoModalText = await page.locator('.ant-modal, [role="dialog"]').innerText().catch(() => '');
        console.log('Modal Hồ sơ trên UAT:\n', hoSoModalText);
      }
    }
  }

  await browser.close();
  console.log('Finished UAT probe!');
})().catch(console.error);
