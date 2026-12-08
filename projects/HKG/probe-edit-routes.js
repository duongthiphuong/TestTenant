/** node --use-system-ca projects/HKG/probe-edit-routes.js */
const L = require('./w3-lib');
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  }
  const tpl = await L.findTemplate(adm);
  const m = await L.seedMeeting(adm, ids, tpl, { tag: 'PROBE_RT', tomorrow: { hh: 9 }, durMin: 120 });
  const snap = async (label) => {
    await adm.page.waitForTimeout(2500);
    const d = await adm.page.evaluate(() => {
      const body = (document.body && document.body.innerText || '').replace(/\s+/g, ' ').trim();
      return {
        url: location.href,
        notFound: /Không tìm thấy trang/.test(body),
        shell: !!document.querySelector('.meeting-page-shell-container, [class*=shell]'),
        tabs: [...document.querySelectorAll('.ant-tabs-tab,[role=tab]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 12),
        head: body.slice(0, 220),
        editBtns: [...document.querySelectorAll('button')].filter((b) => /Sửa|Edit/i.test(b.getAttribute('aria-label') || b.getAttribute('title') || b.innerText || '')).map((b) => b.getAttribute('aria-label') || b.innerText).slice(0, 5),
      };
    });
    console.log('\n###', label, JSON.stringify(d, null, 2));
    return d;
  };

  await adm.page.goto(L.BASE + `/admin/meetings/${m.id}/edit`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await snap('edit');

  await adm.page.goto(L.BASE + `/admin/meetings/${m.id}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await snap('config');

  await adm.page.goto(L.BASE + `/admin/meetings/new`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await snap('new');

  await adm.page.goto(L.BASE + `/admin/meetings?meetingId=${m.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await snap('query-meetingId');

  await adm.page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await adm.page.waitForTimeout(2000);
  const s = adm.page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  if (await s.count()) {
    await s.fill(m.title).catch(() => null);
    await s.press('Enter').catch(() => null);
    await adm.page.waitForTimeout(2500);
  }
  const row = adm.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first();
  const arias = await row.locator('button').evaluateAll((bs) => bs.map((b) => ({ aria: b.getAttribute('aria-label'), title: b.getAttribute('title'), t: (b.innerText || '').trim() }))).catch(() => []);
  console.log('\n### row-buttons', JSON.stringify(arias, null, 2));
  const ed = row.locator('button[aria-label="Sửa"], button[aria-label="Edit"], button[title="Sửa"], button[title="Edit"]').first();
  if (await ed.count()) {
    await ed.click({ force: true });
    await adm.page.waitForTimeout(3500);
    await snap('after-click-Sua');
  } else {
    console.log('no Sửa/Edit button');
  }

  await L.cleanupMeeting(adm, m.id, m.title).catch(() => null);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
