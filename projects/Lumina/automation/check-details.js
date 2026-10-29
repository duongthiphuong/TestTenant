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

  // 1. Kiểm tra các tab khác trong modal Tạo người dùng
  await page.goto(`${BASE}/settings/users`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const addBtn = page.locator('button:has-text("Thêm người dùng")').first();
  if (await addBtn.count() > 0) {
    await addBtn.click();
    await page.waitForTimeout(1000);
    const tabs = await page.$$eval('.ant-modal .ant-tabs-tab', els => els.map(e => e.innerText.trim()));
    console.log('Tabs in Create User modal:', tabs);

    for (const t of tabs) {
      const tabEl = page.locator(`.ant-modal .ant-tabs-tab:has-text("${t}")`);
      await tabEl.click().catch(() => {});
      await page.waitForTimeout(500);
      const text = await page.locator('.ant-modal .ant-tabs-content-holder').innerText().catch(() => '');
      console.log(`Tab [${t}] content:\n`, text.slice(0, 300).replace(/\n+/g, ' '));
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }

  // 2. Kiểm tra click vào nút "Thêm mẫu" trên /danh-muc/mau-word để xem modal thêm mẫu
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const addMauBtn = page.locator('button:has-text("Thêm mẫu")').first();
  if (await addMauBtn.count() > 0) {
    await addMauBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT_DIR, 'modal-them-mau-word.png'), fullPage: true });
    const modalText = await page.locator('.ant-modal, [role="dialog"]').innerText().catch(() => '');
    console.log('\nModal Thêm mẫu Word:\n', modalText);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }

  // 3. Kiểm tra trang /tro-chuyen xem làm sao chọn mẫu Word để sinh văn bản
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT_DIR, 'tro-chuyen-input-area.png'), fullPage: true });

  const chatButtons = await page.$$eval('button, [role="button"], input, textarea', els => els.map(e => ({
    tag: e.tagName,
    text: (e.innerText || e.placeholder || e.getAttribute('title') || e.getAttribute('aria-label') || '').trim()
  })).filter(x => x.text));
  console.log('\nControls in /tro-chuyen input/sidebar area:\n', JSON.stringify(chatButtons.slice(0, 25), null, 2));

  await browser.close();
})().catch(console.error);
