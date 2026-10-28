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

  await page.goto('https://lumina.qctechnology.vn/tro-chuyen', { waitUntil: 'networkidle' });
  await page.locator('button:has-text("Tạo trợ lý AI")').first().click();
  await page.waitForTimeout(1500);

  // Tìm modal dialog
  const dialogs = await page.$$eval('[role="dialog"], .ant-modal, form, div.fixed', els => els.map(e => e.innerText.trim()).filter(Boolean));
  console.log('Dialogs text found:');
  dialogs.forEach((d, i) => {
    console.log(`--- Dialog ${i+1} ---`);
    console.log(d);
  });

  await browser.close();
})().catch(console.error);
