// Dò quyền đọc /api/meeting-config/{id} của người KHÔNG được mời (MC_14/DHP_08): so với thanh_vien (được mời) và admin. Chỉ đọc; dọn phiên sau.
const L = require('./w3-lib');
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A'); const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  const tpl = await L.findTemplate(adm);
  const m = await L.seedMeeting(adm, ids, tpl, { tag: 'PROBEIDOR', tomorrow: { hh: 9 } });
  try {
    for (const who of ['admin_A', 'thanh_vien', 'nguoi_uy_quyen', 'nguoi_duyet_tl']) {
      const s = who === 'admin_A' ? adm : await L.login(browser, who);
      const r = await s.api('GET', '/api/meeting-config/' + m.id);
      const j = r.json || {};
      const mi = j.meetingInformation || {};
      console.log(who, 'status', r.status, '| title:', mi.title === m.title, '| attendees:', (j.meetingAttendees || []).length, '| contents:', (j.meetingContents || []).length, '| keys:', Object.keys(j).join(','));
      const r2 = await s.api('GET', `/odata/Meetings?$filter=Id eq ${m.id}&$select=Id,Title`);
      console.log('   odata', r2.status, JSON.stringify(r2.json && r2.json.value).slice(0, 120));
      const r3 = await s.api('GET', `/odata/Meetings?$filter=Title eq '${m.title}'&$select=Id,Title`);
      console.log('   odata theo tiêu đề', r3.status, ((r3.json && r3.json.value) || []).length);
      if (who !== 'admin_A') await s.ctx.close();
    }
  } finally { console.log('cleanup', JSON.stringify(await L.cleanupMeeting(adm, m.id, m.title))); await browser.close(); }
})().catch((e) => { console.error(String(e.stack || e).slice(0, 400)); process.exit(1); });
