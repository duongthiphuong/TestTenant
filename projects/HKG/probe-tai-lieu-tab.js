/** node --use-system-ca projects/HKG/probe-tai-lieu-tab.js */
const L = require('./w3-lib');
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  }
  const tpl = await L.findTemplate(adm);
  const m = await L.seedMeeting(adm, ids, tpl, { tag: 'PROBE_TL', tomorrow: { hh: 9 }, durMin: 120 });
  await adm.page.goto(L.BASE + `/admin/meetings/${m.id}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await adm.page.waitForTimeout(2500);
  await adm.page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }).first().click({ force: true }).catch(() => null);
  await adm.page.waitForTimeout(2000);
  const info = await adm.page.evaluate(() => {
    const body = (document.body.innerText || '').replace(/\s+/g, ' ').trim();
    const buttons = [...document.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => ({
      t: (b.innerText || '').replace(/\s+/g, ' ').trim(),
      aria: b.getAttribute('aria-label') || '',
    })).filter((x) => x.t || x.aria);
    const collapses = [...document.querySelectorAll('.ant-collapse-header')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).slice(0, 20);
    const inputs = [...document.querySelectorAll('input')].filter((i) => i.getClientRects().length).map((i) => i.getAttribute('placeholder') || i.getAttribute('aria-label') || i.name || '').filter(Boolean).slice(0, 20);
    return { head: body.slice(0, 500), buttons: buttons.slice(0, 50), collapses, inputs, hasDuyetChung: /Người duyệt tài liệu chung/.test(body), hasTaiLieuChung: /Tài liệu chung/.test(body) };
  });
  console.log(JSON.stringify(info, null, 2));
  await L.cleanupMeeting(adm, m.id, m.title).catch(() => null);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
