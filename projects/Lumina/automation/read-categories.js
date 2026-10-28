'use strict';
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://lumina.qctechnology.vn/login-next', { waitUntil: 'networkidle' });
  await page.getByTestId('auth-email').fill('luminaqc@local.com');
  await page.getByTestId('auth-password').fill('Qc286r@C#3');
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3000);

  await page.goto('https://lumina.qctechnology.vn/danh-muc/thu-vien-cau-lenh', { waitUntil: 'networkidle' });
  console.log('=== THU VIEN CAU LENH ===\n', (await page.locator('main').innerText()).slice(0, 1000));

  await page.goto('https://lumina.qctechnology.vn/danh-muc/linh-vuc', { waitUntil: 'networkidle' });
  console.log('=== LINH VUC ===\n', (await page.locator('main').innerText()).slice(0, 1000));

  await browser.close();
})();
