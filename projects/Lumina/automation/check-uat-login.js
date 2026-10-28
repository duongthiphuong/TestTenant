'use strict';
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();

  page.on('request', req => {
    if (req.url().includes('/api/')) {
      console.log('API Request:', req.method(), req.url());
    }
  });

  page.on('response', async res => {
    if (res.url().includes('/api/')) {
      let body = '';
      try { body = await res.text(); } catch (_) {}
      console.log('API Response:', res.status(), res.url(), body.slice(0, 300));
    }
  });

  await page.goto('https://lumina-qctechnology.ddns.me/login-next', { waitUntil: 'networkidle', timeout: 30000 });
  await page.getByTestId('auth-email').fill('luminaqc@local.com');
  await page.getByTestId('auth-password').fill('Qc286r@C#3');
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3000);

  const toast = await page.locator('body').innerText().catch(() => '');
  console.log('Toast/Page text after submit:\n', toast.slice(0, 400).replace(/\n+/g, ' '));

  await browser.close();
})();
