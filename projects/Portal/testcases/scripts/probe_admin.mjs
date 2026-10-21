import { chromium } from 'playwright';

async function probeAdmin() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    console.log('Navigating to https://qc-sgddt-langson.qchub.vn/Admin...');
    const resp = await page.goto('https://qc-sgddt-langson.qchub.vn/Admin', { timeout: 15000, waitUntil: 'domcontentloaded' });
    console.log('Status:', resp.status());
    console.log('Final URL:', page.url());
    console.log('Title:', await page.title());

    // Check login form fields
    const inputs = await page.$$eval('input', els => els.map(i => ({ name: i.name, id: i.id, type: i.type })));
    console.log('Inputs found on page:', inputs);

    const buttons = await page.$$eval('button', els => els.map(b => ({ text: b.textContent.trim(), type: b.type, class: b.className })));
    console.log('Buttons found:', buttons);

  } catch (err) {
    console.error('Probe error:', err.message);
  } finally {
    await browser.close();
  }
}

probeAdmin();
