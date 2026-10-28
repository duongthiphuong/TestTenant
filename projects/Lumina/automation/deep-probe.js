'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const ACCOUNT_MD = path.join(ROOT, 'account.md');
const BASE = 'https://lumina.qctechnology.vn';
const OUT_DIR = path.join(ROOT, 'results', 'probe-cnh-mauword');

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

  // Đăng nhập Admin
  await page.goto(`${BASE}/login-next`, { waitUntil: 'networkidle' });
  await page.getByTestId('auth-email').fill(account.admin.email);
  await page.getByTestId('auth-password').fill(account.admin.password);
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3000);

  // 1. Khảo sát chi tiết trang Mẫu Word (/danh-muc/mau-word)
  console.log('--- 1. CHI TIẾT TRANG MẪU WORD ---');
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT_DIR, 'detail-mau-word.png'), fullPage: true });

  const wordMainContent = await page.$eval('main, [role="main"], .ant-layout-content, body', el => el.innerText).catch(() => '');
  console.log('Main content Mẫu Word:\n', wordMainContent.slice(0, 1000));

  // 2. Khảo sát trang Cấu hình Người dùng (/settings/users)
  console.log('\n--- 2. CHI TIẾT TRANG CẤU HÌNH NGƯỜI DÙNG (/settings/users) ---');
  await page.goto(`${BASE}/settings/users`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT_DIR, 'detail-settings-users.png'), fullPage: true });

  const usersMainContent = await page.$eval('main, [role="main"], .ant-layout-content, body', el => el.innerText).catch(() => '');
  console.log('Main content Người dùng:\n', usersMainContent.slice(0, 1000));

  // Thử tìm nút "Thêm người dùng" hoặc "Tạo mới" trên trang /settings/users
  const addButtons = await page.$$eval('button', btns => btns.map(b => b.innerText.trim()).filter(t => /thêm|tạo|mới|add|create/i.test(t)));
  console.log('Add user buttons:', addButtons);

  // Click vào nút Thêm/Tạo người dùng nếu có để xem form
  const addBtn = page.locator('button:has-text("Thêm"), button:has-text("Tạo"), button:has-text("Thêm người dùng")').first();
  if (await addBtn.count() > 0) {
    console.log('Clicking add user button...');
    await addBtn.click().catch(() => {});
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT_DIR, 'modal-add-user.png'), fullPage: true });
    const modalText = await page.locator('.ant-modal, [role="dialog"]').innerText().catch(() => '');
    console.log('Modal Thêm người dùng fields/text:\n', modalText);
  }

  // 3. Khảo sát trang Lĩnh vực (/danh-muc/linh-vuc)
  console.log('\n--- 3. CHI TIẾT TRANG LĨNH VỰC (/danh-muc/linh-vuc) ---');
  await page.goto(`${BASE}/danh-muc/linh-vuc`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT_DIR, 'detail-linh-vuc.png'), fullPage: true });
  const linhVucText = await page.$eval('main, [role="main"], .ant-layout-content, body', el => el.innerText).catch(() => '');
  console.log('Main content Lĩnh vực:\n', linhVucText.slice(0, 800));

  // 4. Khảo sát cấu hình Trợ lý AI (/tro-chuyen)
  console.log('\n--- 4. CHI TIẾT CẤU HÌNH TRỢ LÝ AI (/tro-chuyen) ---');
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT_DIR, 'detail-tro-chuyen.png'), fullPage: true });
  const troChuyenText = await page.locator('body').innerText().catch(() => '');
  console.log('Tro chuyen buttons / controls:', troChuyenText.slice(0, 500).replace(/\n+/g, ' '));

  await browser.close();
  console.log('Finished deep probe!');
})().catch(console.error);
