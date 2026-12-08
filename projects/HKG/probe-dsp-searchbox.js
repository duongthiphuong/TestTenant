/** Quick probe: find search input on /admin/meetings */
const L = require('./run-p0-lib.js');
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  try {
    const s = await L.login(browser, 'admin_A');
    const p = s.page;
    await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2500);
    const info = await p.evaluate(() => {
      const inputs = [...document.querySelectorAll('input')].filter((e) => e.getClientRects().length).map((e) => ({
        type: e.type, ph: e.placeholder || '', id: e.id || '', cls: (e.className || '').toString().slice(0, 80),
        aria: e.getAttribute('aria-label') || '', name: e.name || '',
      }));
      const searchish = inputs.filter((i) => /search|tìm|tiêu đề/i.test(`${i.type} ${i.ph} ${i.aria} ${i.cls} ${i.id}`));
      return { n: inputs.length, searchish, sample: inputs.slice(0, 25), title: document.title, url: location.href, h1: (document.querySelector('h1,h2,h3') || {}).innerText };
    });
    console.log(JSON.stringify(info, null, 2));
    const box = p.locator('input[type=search]').first();
    console.log('input[type=search] count=', await p.locator('input[type=search]').count());
    console.log('visible search count=', await p.locator('input[type=search]:visible').count());
    if (await box.count()) {
      try {
        await box.fill('QA-PROBE', { timeout: 5000 });
        console.log('fill OK');
      } catch (e) {
        console.log('fill FAIL', e.message.split('\n')[0]);
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
