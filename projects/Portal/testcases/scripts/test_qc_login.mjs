import { chromium } from 'playwright';

async function testLogin(username, password) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    console.log(`Trying login on https://qc-sgddt-langson.qchub.vn/Admin with user: ${username}...`);
    await page.goto('https://qc-sgddt-langson.qchub.vn/Admin', { timeout: 20000, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    console.log('Current URL before fill:', page.url());
    if (page.url().includes('auth.qchub.vn')) {
      await page.fill('#LoginInput_UserNameOrEmailAddress', username);
      await page.fill('#AuthLoginPassword', password);
      await page.click("button.auth-btn-primary[type='submit']");
      await page.waitForTimeout(3000);
      console.log('Current URL after submit:', page.url());
      const errorEl = await page.$('.alert-danger, .validation-summary-errors, .field-validation-error, span[data-valmsg-for]');
      if (errorEl) {
        console.log('Error text:', await errorEl.textContent());
      }
      const pageTitle = await page.title();
      console.log('Page title after submit:', pageTitle);
      const userTrigger = await page.$('button.etp-topbar__user-trigger, a[href="/Admin"], aside, #left-nav');
      console.log('User trigger / Admin menu found:', Boolean(userTrigger));
      return Boolean(userTrigger) || page.url().includes('/Admin');
    }
  } catch (err) {
    console.log('Login error:', err.message);
  } finally {
    await browser.close();
  }
  return false;
}

async function run() {
  // Test with quantri
  const candidates = [
    { u: 'quantri', p: process.env.QC_PASS || '' },
    { u: 'quantriqc', p: process.env.QC_PASS || '' }
  ];

  for (const c of candidates) {
    const ok = await testLogin(c.u, c.p);
    if (ok) {
      console.log(`>>> SUCCESS with ${c.u}!`);
      break;
    }
  }
}

run();
