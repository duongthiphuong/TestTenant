/** Probe: vì sao nút Thêm nội dung dòng 2 không visible với Playwright. */
const W = require('./run-w2-lib.js');
(async () => {
  const browser = await require('playwright').chromium.launch({ headless: true });
  const admin = await W.session(browser, 'admin_A');
  const p = admin.page;
  p.setDefaultTimeout(20000);
  await W.openAndFill(p, { title: `QA-AUTOTEST TSP_PROBE ${W.RUN_ID}` });
  await p.locator('.ant-tabs-tab').filter({ hasText: /Nội dung/i }).first().click({ force: true });
  await p.waitForTimeout(800);

  const inspectBtn = async (tag) => {
    const info = await p.evaluate(() => {
      const btns = [...document.querySelectorAll('button')].filter((b) => {
        const name = `${b.getAttribute('aria-label') || ''} ${b.innerText || ''}`.toLowerCase();
        return /thêm nội dung|add content/.test(name);
      });
      return btns.map((b) => {
        const r = b.getBoundingClientRect();
        const st = getComputedStyle(b);
        return {
          text: (b.innerText || '').trim(),
          al: b.getAttribute('aria-label') || '',
          rect: { x: r.x, y: r.y, w: r.width, h: r.height, top: r.top, bottom: r.bottom },
          display: st.display, visibility: st.visibility, opacity: st.opacity,
          disabled: b.disabled, ariaHidden: b.getAttribute('aria-hidden'),
          parentHidden: !!(b.closest('[hidden], [aria-hidden="true"], .ant-tabs-tabpane-hidden')),
        };
      });
    });
    const loc = p.getByRole('button', { name: /Thêm nội dung|Add content/i });
    console.log(tag, 'dom', JSON.stringify(info));
    console.log(tag, 'pw count', await loc.count(), 'vis0', await loc.first().isVisible().catch(() => 'err'), 'visLast', await loc.last().isVisible().catch(() => 'err'));
  };

  await inspectBtn('before');
  const btn1 = p.getByRole('button', { name: /Thêm nội dung|Add content/i }).last();
  await btn1.click({ force: true });
  await p.waitForTimeout(700);
  await p.locator('textarea[id^="title"]').last().fill('ND1 QA');
  await inspectBtn('after-fill1-before-settle');
  await p.locator('.ant-tabs-tab-active').first().click({ force: true }).catch(() => null);
  await p.waitForTimeout(500);
  await inspectBtn('after-settle1');

  // thử scroll + force
  const btn2 = p.getByRole('button', { name: /Thêm nội dung|Add content/i }).last();
  await btn2.evaluate((b) => b.scrollIntoView({ block: 'center' })).catch(() => null);
  await p.waitForTimeout(300);
  await inspectBtn('after-scroll');
  try {
    await btn2.click({ force: true, timeout: 5000 });
    console.log('force click2 OK');
  } catch (e) {
    console.log('force click2 FAIL', e.message.split('\n')[0]);
  }
  await p.waitForTimeout(700);
  await inspectBtn('after-click2');
  const nTitle = await p.locator('textarea[id^="title"]').count();
  console.log('title fields', nTitle);
  if (nTitle >= 2) {
    await p.locator('textarea[id^="title"]').last().fill('ND2 QA');
    console.log('filled ND2');
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
