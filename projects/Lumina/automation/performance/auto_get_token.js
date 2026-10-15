const fs = require('fs');
const path = require('path');
const { chromium } = require('../ocr-testdata/node_modules/playwright-core');

const candidates = [
  {
    id: process.env.LUMINA_USER_ID || 'user_A@example.test',
    pass: process.env.LUMINA_USER_PASSWORD || 'password_placeholder'
  }
];

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  let token = null;

  for (const c of candidates) {
    console.log(`[AutoAuth] Thử tài khoản: ${c.id}...`);
    const page = await browser.newPage();
    let respText = '';
    page.on('response', async res => {
      if (res.url().includes('/api/v1/auth/login') && res.request().method() === 'POST') {
        respText = await res.text().catch(() => '');
      }
    });

    await page.goto('https://lumina.qctechnology.vn/login-next', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    const emailBox = page.getByTestId('auth-email').or(page.locator('input[type="email"], input[type="text"]').first());
    const passBox = page.getByTestId('auth-password').or(page.locator('input[type="password"]').first());
    const submitBtn = page.getByTestId('auth-submit').or(page.getByRole('button', { name: /đăng nhập|login/i }));

    await emailBox.fill(c.id);
    await passBox.fill(c.pass);
    await submitBtn.click();
    await page.waitForTimeout(3000);

    console.log(`[AutoAuth] Response cho ${c.id}: ${respText.slice(0, 120)}`);
    token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
    if (token) {
      console.log(`[AutoAuth] ✓ THÀNH CÔNG VỚI: ${c.id}`);
      fs.writeFileSync(path.join(__dirname, '.token'), token, 'utf8');
      await page.close();
      break;
    }
    await page.close();
  }

  await browser.close();

  if (token) {
    console.log('[AutoAuth] Đã lấy được token thành công!');
    process.exit(0);
  } else {
    console.log('[AutoAuth] Không có tài khoản mặc định nào đăng nhập được.');
    process.exit(1);
  }
})().catch(console.error);
