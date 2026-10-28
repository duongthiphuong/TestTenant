'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const ACCOUNT_MD = path.join(ROOT, 'account.md');
const BASE = 'https://lumina.qctechnology.vn';
const OUT_DIR = path.join(ROOT, 'results', 'admin-investigation');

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
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Bắt tất cả các API requests/responses
  const capturedApis = [];
  page.on('response', async (res) => {
    const url = res.url();
    if (url.includes('/api/')) {
      const status = res.status();
      let text = '';
      try {
        if (res.headers()['content-type']?.includes('application/json')) {
          text = await res.text();
        }
      } catch (_) {}
      capturedApis.push({ url, status, text: text.slice(0, 300) });
    }
  });

  console.log('Logging in Admin...');
  await page.goto(`${BASE}/login-next`, { waitUntil: 'networkidle' });
  await page.getByTestId('auth-email').fill(account.admin.email);
  await page.getByTestId('auth-password').fill(account.admin.password);
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3000);

  // 1. Kiểm tra click vào Profile của Admin ở sidebar (nút TQ Admin T QC)
  console.log('\n=== 1. KIỂM TRA PROFILE / THÔNG TIN CÁ NHÂN ADMIN ===');
  const adminProfileBtn = page.locator('button:has-text("Admin T QC")').first();
  if (await adminProfileBtn.count() > 0) {
    await adminProfileBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT_DIR, '01-admin-profile-menu.png') });
    const menuItems = await page.$$eval('[role="menuitem"], .ant-dropdown-menu-item, [class*="popover"], [class*="dropdown"] a, [class*="dropdown"] button', els => els.map(e => e.innerText.trim()).filter(Boolean));
    console.log('Profile popup items:', menuItems);

    // Thử click vào Thông tin cá nhân / Cài đặt tài khoản nếu có
    const profileLink = page.locator('text=Thông tin cá nhân, text=Hồ sơ, text=Tài khoản, text=Cài đặt').first();
    if (await profileLink.count() > 0) {
      await profileLink.click();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: path.join(OUT_DIR, '01b-profile-page.png'), fullPage: true });
      const profilePageText = await page.locator('main, body').innerText().catch(() => '');
      console.log('Profile page content:\n', profilePageText.slice(0, 500));
    }
  }

  // 2. Kiểm tra thao tác sửa Người dùng trong /settings/users
  console.log('\n=== 2. KIỂM TRA SỬA NGƯỜI DÙNG (/settings/users) ===');
  await page.goto(`${BASE}/settings/users`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  
  // Tìm nút thao tác ở dòng đầu tiên của bảng Người dùng
  const rowActions = await page.$$eval('tbody tr', rows => rows.map(r => ({
    text: r.innerText.replace(/\n+/g, ' | '),
    buttons: Array.from(r.querySelectorAll('button, a')).map(b => b.innerText.trim() || b.getAttribute('title') || b.getAttribute('aria-label') || 'icon')
  })));
  console.log('User table rows (first 3):', JSON.stringify(rowActions.slice(0, 3), null, 2));

  // Thử click vào nút Thao tác của dòng đầu
  const editUserBtn = page.locator('tbody tr button, tbody tr [class*="action"], tbody tr [class*="more"]').first();
  if (await editUserBtn.count() > 0) {
    await editUserBtn.click().catch(() => {});
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT_DIR, '02-user-action-clicked.png') });
    const actionPopup = await page.$$eval('[role="menuitem"], .ant-dropdown-menu-item, [class*="dropdown"] button', els => els.map(e => e.innerText.trim()).filter(Boolean));
    console.log('Action popup for user:', actionPopup);

    // Nếu có Chỉnh sửa, click Chỉnh sửa
    const editOption = page.locator('text=Chỉnh sửa, text=Sửa, text=Chi tiết').first();
    if (await editOption.count() > 0) {
      await editOption.click().catch(() => {});
      await page.waitForTimeout(1000);
      await page.screenshot({ path: path.join(OUT_DIR, '02b-modal-edit-user.png'), fullPage: true });
      const editModalText = await page.locator('.ant-modal, [role="dialog"], form').innerText().catch(() => '');
      console.log('Modal Chỉnh sửa người dùng:\n', editModalText);
    }
  }

  // 3. Khảo sát các menu khác trong QUẢN TRỊ / Cấu hình
  console.log('\n=== 3. KHẢO SÁT CÁC TRANG CẤU HÌNH & QUẢN TRỊ KHÁC ===');
  const routesToExplore = [
    { name: 'Vai trò', url: '/settings/roles' },
    { name: 'Đơn vị tổ chức', url: '/settings/organizations' },
    { name: 'Quản lý nhóm', url: '/settings/teams' },
    { name: 'Thương hiệu', url: '/settings/branding' },
    { name: 'Công cụ', url: '/cong-cu' },
    { name: 'Thư viện câu lệnh mẫu', url: '/danh-muc/thu-vien-cau-lenh' },
    { name: 'Lĩnh vực', url: '/danh-muc/linh-vuc' },
    { name: 'Công việc', url: '/cong-viec' },
    { name: 'Nhóm', url: '/nhom' }
  ];

  for (const r of routesToExplore) {
    await page.goto(`${BASE}${r.url}`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1000);
    const content = (await page.locator('main, [role="main"], body').innerText().catch(() => '')).replace(/\n+/g, ' ').slice(0, 300);
    console.log(`Route [${r.name}] (${r.url}) -> Content: ${content}`);
    await page.screenshot({ path: path.join(OUT_DIR, `route_${r.url.replace(/[^a-zA-Z0-9]/g, '_')}.png`) });
  }

  // 4. Kiểm tra trang Mẫu Word (/danh-muc/mau-word) - Xem các nút Thao tác trong bảng
  console.log('\n=== 4. THAO TÁC TRÊN BẢNG MẪU WORD ===');
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const wordRows = await page.$$eval('tbody tr', rows => rows.map(r => ({
    text: r.innerText.replace(/\n+/g, ' | '),
    buttons: Array.from(r.querySelectorAll('button, a')).map(b => b.innerText.trim() || b.getAttribute('title') || b.getAttribute('aria-label') || 'icon')
  })));
  console.log('Word table rows:', JSON.stringify(wordRows, null, 2));

  // Click vào nút thao tác của file mẫu đầu tiên
  const wordRowAction = page.locator('tbody tr button').first();
  if (await wordRowAction.count() > 0) {
    await wordRowAction.click().catch(() => {});
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT_DIR, '04-word-row-action.png') });
    const wordActions = await page.$$eval('[role="menuitem"], .ant-dropdown-menu-item, [class*="dropdown"] button, [class*="popover"] button', els => els.map(e => e.innerText.trim()).filter(Boolean));
    console.log('Word row action menu items:', wordActions);
  }

  // 5. Kiểm tra trang Công cụ (/cong-cu)
  console.log('\n=== 5. CHI TIẾT TRANG CÔNG CỤ (/cong-cu) ===');
  await page.goto(`${BASE}/cong-cu`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT_DIR, '05-cong-cu-full.png'), fullPage: true });
  const congCuText = await page.locator('body').innerText().catch(() => '');
  console.log('Cong cu body text:\n', congCuText.slice(0, 800));

  await browser.close();
  console.log('\n=== ALL DONE ===');
})().catch(console.error);
