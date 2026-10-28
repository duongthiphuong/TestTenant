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

  console.log('--- 1. ĐĂNG NHẬP UAT ---');
  await page.goto(`${BASE_UAT}/login-next`, { waitUntil: 'networkidle', timeout: 30000 });
  
  // Điền Admin
  const emailInput = page.getByTestId('auth-email').or(page.locator('input[type="email"], input[placeholder*="email"], input[name="email"]')).first();
  const passInput = page.getByTestId('auth-password').or(page.locator('input[type="password"]')).first();
  const submitBtn = page.getByTestId('auth-submit').or(page.locator('button[type="submit"], button:has-text("Đăng nhập")')).first();

  await emailInput.fill(account.admin.email);
  await passInput.fill(account.admin.password);
  await submitBtn.click();
  await page.waitForTimeout(4000);

  console.log('URL sau đăng nhập:', page.url());
  await page.screenshot({ path: path.join(OUT_DIR, 'uat-logged-in.png'), fullPage: true });

  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token')).catch(() => null);
  console.log('Token thu được:', !!token);

  if (token) {
    const authHeader = token.startsWith('Bearer') ? token : `Bearer ${token}`;
    
    // 2. Kiểm tra API GET /api/v1/users/me
    console.log('\n--- 2. KIỂM TRA API USERS/ME TRÊN UAT ---');
    const meRes = await page.request.get(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader }
    });
    const meData = await meRes.json().catch(() => ({}));
    console.log('Status /api/v1/users/me:', meRes.status());
    console.log('Keys trong /api/v1/users/me:', Object.keys(meData?.data || {}));
    console.log('Dữ liệu users/me chi tiết:\n', JSON.stringify(meData?.data || {}, null, 2));

    // 3. Khảo sát Menu và các link trên UAT
    console.log('\n--- 3. KHẢO SÁT MENU VÀ ĐIỀU HƯỚNG ---');
    const navLinks = await page.$$eval('a[href], button', els => els.map(e => ({
      tag: e.tagName,
      text: (e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || '').trim().replace(/\n+/g, ' | '),
      href: e.href || null
    })).filter(x => x.text && x.text.length < 50));
    console.log('Các mục menu/nút:', JSON.stringify(navLinks.slice(0, 30), null, 2));

    // 4. Kiểm tra trang Mẫu Word (/danh-muc/mau-word)
    console.log('\n--- 4. KIỂM TRA MẪU WORD TRÊN UAT ---');
    await page.goto(`${BASE_UAT}/danh-muc/mau-word`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT_DIR, 'uat-mau-word.png'), fullPage: true });
    console.log('Nội dung trang Mẫu Word:\n', (await page.locator('main, body').innerText()).slice(0, 500));

    // 5. Kiểm tra Quản lý người dùng (/settings/users)
    console.log('\n--- 5. KIỂM TRA FORM NGƯỜI DÙNG TRÊN UAT ---');
    await page.goto(`${BASE_UAT}/settings/users`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);
    const addBtn = page.locator('button:has-text("Thêm người dùng"), button:has-text("Thêm")').first();
    if (await addBtn.count() > 0) {
      await addBtn.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: path.join(OUT_DIR, 'uat-modal-add-user.png'), fullPage: true });
      const addModalText = await page.locator('.ant-modal, [role="dialog"]').innerText().catch(() => '');
      console.log('Modal Thêm người dùng:\n', addModalText);
      await page.keyboard.press('Escape');
    }

    // 6. Kiểm tra Hồ sơ cá nhân của Admin
    console.log('\n--- 6. KIỂM TRA HỒ SƠ ADMIN TRÊN UAT ---');
    const profileBtn = page.locator('button:has-text("Admin"), [class*="avatar"]').last();
    if (await profileBtn.count() > 0) {
      await profileBtn.click();
      await page.waitForTimeout(500);
      const hoSoBtn = page.locator('text=Hồ sơ').first();
      if (await hoSoBtn.count() > 0) {
        await hoSoBtn.click();
        await page.waitForTimeout(1000);
        await page.screenshot({ path: path.join(OUT_DIR, 'uat-modal-ho-so.png'), fullPage: true });
        const hoSoModalText = await page.locator('.ant-modal, [role="dialog"]').innerText().catch(() => '');
        console.log('Modal Hồ sơ Admin:\n', hoSoModalText);
      }
    }

    // 7. Kiểm tra Trợ lý AI và Công cụ trên UAT
    console.log('\n--- 7. KIỂM TRA TRỢ LÝ AI & CÔNG CỤ TRÊN UAT ---');
    await page.goto(`${BASE_UAT}/tro-chuyen`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT_DIR, 'uat-tro-chuyen.png'), fullPage: true });

    await page.goto(`${BASE_UAT}/cong-cu`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT_DIR, 'uat-cong-cu.png'), fullPage: true });
    console.log('Nội dung trang Công cụ:\n', (await page.locator('main, body').innerText()).slice(0, 600));
  } else {
    console.log('Vẫn chưa đăng nhập được! URL:', page.url());
  }

  await browser.close();
  console.log('\nDONE UAT SCAN');
})().catch(console.error);
