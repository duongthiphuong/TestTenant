import { chromium } from 'playwright';

async function probe() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    console.log('Navigating to https://qc-sgddt-langson.qchub.vn/...');
    const resp = await page.goto('https://qc-sgddt-langson.qchub.vn/', { timeout: 15000, waitUntil: 'domcontentloaded' });
    console.log('Status:', resp.status());
    console.log('Title:', await page.title());
    console.log('Final URL:', page.url());

    const links = await page.$$eval('a', els => els.map(a => ({
      text: a.textContent.trim().replace(/\s+/g, ' '),
      href: a.getAttribute('href')
    })).filter(a => a.href && (a.href.includes('Sign') || a.href.includes('Login') || a.href.includes('Admin') || a.text.includes('Đăng nhập') || a.text.includes('Quản trị'))));
    console.log('Auth links found:', JSON.stringify(links, null, 2));

    const bodyClass = await page.$eval('body', el => el.className).catch(() => 'no body class');
    console.log('Body class:', bodyClass);

  } catch (err) {
    console.error('Probe error:', err.message);
  } finally {
    await browser.close();
  }
}

probe();
