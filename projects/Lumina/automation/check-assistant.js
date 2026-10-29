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

  // Mở /tro-chuyen và click "Tạo trợ lý AI"
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const createAssistantBtn = page.locator('button:has-text("Tạo trợ lý AI")').first();
  if (await createAssistantBtn.count() > 0) {
    await createAssistantBtn.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT_DIR, 'modal-tao-tro-ly-ai.png'), fullPage: true });

    const formText = await page.locator('.ant-modal, [role="dialog"], main, form').innerText().catch(() => '');
    console.log('Màn hình/Modal Tạo trợ lý AI:\n', formText.slice(0, 1500));
  }

  // Kiểm tra click vào một cuộc trò chuyện bất kỳ để xem thanh chatbox
  const chatItem = page.locator('button:has-text("Hãy tóm tắt"), button:has-text("Hạ tầng bảo mật")').first();
  if (await chatItem.count() > 0) {
    await chatItem.click();
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT_DIR, 'inside-chat-box.png'), fullPage: true });

    // Lấy các action/button trong khung chat (ví dụ icon kẹp ghim, chọn mẫu...)
    const chatInputControls = await page.$$eval('footer button, form button, [class*="input"] button, [class*="chat"] button, [class*="action"]', els => els.map(e => ({
      tag: e.tagName,
      title: e.getAttribute('title') || e.getAttribute('aria-label') || e.innerText.trim()
    })).filter(x => x.title));
    console.log('\nControls around chat input box:\n', JSON.stringify(chatInputControls, null, 2));
  }

  await browser.close();
})().catch(console.error);
