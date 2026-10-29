'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://lumina.qctechnology.vn/login-next', { waitUntil: 'networkidle' });
  await page.getByTestId('auth-email').fill('luminaqc@local.com');
  await page.getByTestId('auth-password').fill('Qc286r@C#3');
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3000);

  // Click vào profile
  await page.locator('button:has-text("Admin T QC")').first().click();
  await page.waitForTimeout(500);
  await page.locator('text=Hồ sơ').first().click();
  await page.waitForTimeout(1500);

  // Lấy toàn bộ text của các div / modal trên màn hình
  const modalText = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"], .ant-modal-content, [class*="modal"], [class*="drawer"]');
    return dialog ? dialog.innerText : document.body.innerText;
  });
  console.log('=== NỘI DUNG POPUP HỒ SƠ ===\n', modalText);

  // Xem các input trong modal
  const inputs = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('input, select, textarea, button')).map(el => ({
      tag: el.tagName,
      placeholder: el.placeholder,
      value: el.value,
      name: el.name,
      label: el.closest('label')?.innerText || el.closest('.ant-form-item')?.querySelector('.ant-form-item-label')?.innerText || ''
    })).filter(x => x.label || x.placeholder);
  });
  console.log('=== INPUTS TRONG POPUP HỒ SƠ ===\n', JSON.stringify(inputs, null, 2));

  await browser.close();
})();
