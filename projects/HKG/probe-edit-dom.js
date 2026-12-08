/** node --use-system-ca projects/HKG/probe-edit-dom.js */
const L = require('./w3-lib');
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  }
  const tpl = await L.findTemplate(adm);
  const m = await L.seedMeeting(adm, ids, tpl, { tag: 'PROBE_DOM', tomorrow: { hh: 9 }, durMin: 120 });
  await adm.page.goto(L.BASE + `/admin/meetings/${m.id}/edit`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await adm.page.waitForTimeout(5000);
  const info = await adm.page.evaluate(() => {
    const cls = [...new Set([...document.querySelectorAll('[class]')].flatMap((e) => [...e.classList]).filter((c) => /meeting|shell|modal|tabs|config/i.test(c)))].slice(0, 40);
    const tabs = [...document.querySelectorAll('.ant-tabs-tab, [role=tab]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 20);
    const buttons = [...document.querySelectorAll('button')].filter((e) => e.getClientRects().length).map((b) => ({
      t: (b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
      aria: b.getAttribute('aria-label') || '',
      title: b.getAttribute('title') || '',
    })).filter((x) => x.t || x.aria).slice(0, 40);
    const h1 = [...document.querySelectorAll('h1,h2,.ant-modal-title,[class*=title]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 10);
    return {
      url: location.href,
      title: document.title,
      bodyLen: (document.body && document.body.innerText || '').length,
      bodyHead: (document.body && document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400),
      cls, tabs, buttons, h1,
      hasShell: !!document.querySelector('.meeting-page-shell-container'),
      unauthorized: /unauthorized|login|đăng nhập/i.test(document.body.innerText || ''),
    };
  });
  console.log(JSON.stringify(info, null, 2));
  await L.cleanupMeeting(adm, m.id, m.title).catch(() => null);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
