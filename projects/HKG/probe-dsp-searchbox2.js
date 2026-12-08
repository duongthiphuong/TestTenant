/** Probe fillability of meetings search after openList */
const W = require('./run-w2-lib.js');
const L = require('./run-p0-lib.js');
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  try {
    const admin = await W.session(browser, 'admin_A');
    const p = admin.page;
    await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2500);
    const sel = 'input[type=search], input[placeholder*="Tìm kiếm theo tiêu đề" i], input[placeholder*="Tìm" i]';
    console.log('count=', await p.locator(sel).count());
    console.log('visible=', await p.locator(sel).locator('visible=true').count().catch(() => 'n/a'));
    const i = p.locator(sel).first();
    const box = await i.evaluate((e) => ({
      tag: e.tagName, type: e.type, ph: e.placeholder, disabled: e.disabled, readOnly: e.readOnly,
      display: getComputedStyle(e).display, vis: getComputedStyle(e).visibility,
      rect: e.getBoundingClientRect(),
    })).catch((e) => String(e));
    console.log('box', JSON.stringify(box));
    // try click then type
    try {
      await i.click({ timeout: 5000 });
      await i.fill('QA-PROBE-FILL', { timeout: 10000 });
      console.log('fill OK val=', await i.inputValue());
    } catch (e) {
      console.log('fill FAIL', e.message.split('\n')[0]);
      // screenshot
      const out = require('path').join(__dirname, 'results', 'probe-dsp-searchbox2.png');
      require('fs').mkdirSync(require('path').dirname(out), { recursive: true });
      await p.screenshot({ path: out, fullPage: true });
      console.log('shot', out);
      // dump overlays
      const ov = await p.evaluate(() => [...document.querySelectorAll('.ant-modal,.ant-drawer,.ant-spin-spinning,.ant-message')].map((e) => ({
        cls: e.className.toString().slice(0, 60), text: (e.innerText || '').slice(0, 80), vis: !!e.getClientRects().length,
      })));
      console.log('overlays', JSON.stringify(ov));
    }
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
