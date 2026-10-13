// Khảo sát drawer Ủy quyền thay mặt (UQ_24/30). Dọn sau.
const path = require('path'), fs = require('fs');
const L = require('./w3-lib');
const OUT = path.join(__dirname, 'results', 'probe-w3-uq'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A'); const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  const tpl = await L.findTemplate(adm);
  const m = await L.seedMeeting(adm, ids, tpl, { tag: 'PROBEUQ', tomorrow: { hh: 9 } });
  try {
    const tv = await L.login(browser, 'thanh_vien'); const p = tv.page;
    await p.goto(L.BASE + '/admin/meetings/scheduler?meetingId=' + m.id, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
    await L.waitClick(p, /Ủy quyền thay mặt/); await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(OUT, '1-mo.png') });
    console.log('containers', await p.evaluate(() => [...document.querySelectorAll('.ant-drawer,.ant-modal,[role=dialog]')].filter((e) => e.offsetParent !== null || e.getClientRects().length).map((e) => e.className.toString().slice(0, 60) + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 300))));
    await p.getByText(/Danh sách cá nhân\/đơn vị có thể ủy quyền/).last().click().catch((e) => console.log('click lỗi', e.message.slice(0, 80))); await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(OUT, '2-ds.png') });
    console.log('inputs', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('input')].filter((e) => e.offsetParent).map((e) => ({ t: e.type, ph: e.placeholder })))));
    const s = p.locator('input[placeholder="Tìm kiếm theo tên"]').last();
    console.log('ô tìm', await s.count());
    if (await s.count()) { await s.fill('QA-AUTOTEST Người'); await s.press('Enter'); await p.waitForTimeout(3000); }
    await p.screenshot({ path: path.join(OUT, '3-tim.png') });
    console.log('rows', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('[class*=ant-list-item],[class*=ant-checkbox-wrapper],li')].filter((e) => e.offsetParent && /Người được ủy quyền/.test(e.innerText)).map((e) => e.tagName + '.' + e.className.toString().slice(0, 50) + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 80)))));
    await tv.ctx.close();
  } finally { console.log('cleanup', JSON.stringify(await L.cleanupMeeting(adm, m.id, m.title))); await browser.close(); }
})().catch((e) => { console.error(String(e.stack || e).slice(0, 500)); process.exit(1); });
