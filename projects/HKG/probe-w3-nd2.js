// So sánh PUT update-status-meeting-contents giữa admin và chu_tri (302 = bị chặn quyền?). Dọn sau.
const K = require('./w3-kit');
const k = K.init('probe-nd2'); const { L } = k;
const put = (s, url, body) => s.page.evaluate(async ({ url, body, bearer }) => { const r = await fetch(url, { method: 'PUT', redirect: 'manual', headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, type: r.type, text: (await r.text().catch(() => '')).slice(0, 200) }; }, { url, body, bearer: s.bearer() });
(async () => {
  await k.start();
  const R = await k.room('PROBEND2', { roles: ['chu_tri', 'thu_ky'], attendees: k.team, startInMin: 3 });
  try {
    const cfg = (await k.S.adm.api('GET', '/api/meeting-config/' + R.m.id)).json;
    const cid = cfg.meetingContents[0].meetingContentId || (cfg.meetingContents[0].meetingContentInformation || {}).id;
    console.log('status', R.status, 'cid?', !!cid, 'keys', Object.keys(cfg.meetingContents[0]).join(','));
    const body = [{ meetingContentId: cid, status: 1, modificationTimeStatus: new Date().toISOString() }];
    const url = '/api/meeting/' + R.m.id + '/update-status-meeting-contents';
    console.log('chu_tri :', JSON.stringify(await put(R.sessions.chu_tri, url, body)));
    console.log('thu_ky  :', JSON.stringify(await put(R.sessions.thu_ky, url, body)));
    console.log('admin   :', JSON.stringify(await put(k.S.adm, url, body)));
    console.log('ND sau  :', JSON.stringify((await k.S.adm.api('GET', '/api/meeting-config/' + R.m.id)).json.meetingContents.map((c) => (c.meetingContentInformation || {}).status)));
  } finally { await R.close(); await k.drop(R.m); await k.S.browser.close(); }
})().catch((e) => k.crash(e));
