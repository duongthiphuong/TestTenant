/** Dump confirm-dialog buttons when Esc after typing room name. */
const { makeRun, L } = require('./run-w1-lib.js');
(async () => {
  const X = makeRun('probe-ph132-dialog');
  const b = await L.chromium.launch({ headless: true });
  try {
    const p = await X.login(b, 'admin_A');
    await p.goto(L.BASE + '/admin/meetings/rooms', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1500);
    await p.locator('button').filter({ hasText: 'Thêm mới' }).last().click();
    await p.waitForTimeout(500);
    await p.locator('#meetingRoomName').fill('QA-AUTOTEST PH132-DIALOG-PROBE');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(800);
    const info = await p.evaluate(() => {
      const mods = [...document.querySelectorAll('.ant-modal-confirm, .ant-modal, .ant-popover')].filter((e) => e.getClientRects().length);
      return mods.map((m) => ({
        cls: m.className.toString().slice(0, 80),
        text: (m.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 240),
        buttons: [...m.querySelectorAll('button')].map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim()),
      }));
    });
    console.log(JSON.stringify(info, null, 2));
    const asks = await p.locator('.ant-modal-confirm:visible').count();
    console.log('asks', asks);
    await p.screenshot({ path: require('path').join(X.OUT, 'dialog.png') });
    console.log('OUT', X.OUT);
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
