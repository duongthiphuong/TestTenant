/** node --use-system-ca projects/HKG/probe-shell-class.js */
const L = require('./w3-lib');
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  }
  const tpl = await L.findTemplate(adm);
  const m = await L.seedMeeting(adm, ids, tpl, { tag: 'PROBE_SH', tomorrow: { hh: 9 }, durMin: 120 });
  await adm.page.goto(L.BASE + `/admin/meetings/${m.id}/config`, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => null);
  await adm.page.waitForTimeout(3000);
  const info = await adm.page.evaluate(() => {
    const all = [...document.querySelectorAll('[class]')].map((e) => ({
      tag: e.tagName,
      cls: e.className && e.className.toString(),
      text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
    })).filter((x) => /shell|meeting-page|meeting-config/i.test(x.cls || ''));
    const plus = [...document.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => ({
      t: (b.innerText || '').replace(/\s+/g, ' ').trim(),
      aria: b.getAttribute('aria-label') || '',
      html: b.innerHTML.slice(0, 80),
    })).filter((x) => /\+|plus|Thêm|Add|nhóm|chủ đề|tài liệu/i.test(x.t + x.aria + x.html)).slice(0, 20);
    const collapses = [...document.querySelectorAll('.ant-collapse-header')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).slice(0, 15);
    return { all: all.slice(0, 20), plus, collapses, hasContainer: !!document.querySelector('.meeting-page-shell-container') };
  });
  console.log(JSON.stringify(info, null, 2));
  await L.cleanupMeeting(adm, m.id, m.title).catch(() => null);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
