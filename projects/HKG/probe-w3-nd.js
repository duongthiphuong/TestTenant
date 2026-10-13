// Dò request «Bắt đầu nội dung» (ND) — chụp request/response khi bấm. Dọn sau.
const K = require('./w3-kit');
const k = K.init('probe-nd'); const { L } = k;
(async () => {
  await k.start();
  const R = await k.room('PROBEND', { roles: ['chu_tri'], attendees: k.team, startInMin: 3 });
  try {
    const ct = R.pages.chu_tri; const log = [];
    ct.on('response', async (r) => { if (r.request().method() !== 'GET' && /\/api\//.test(r.url())) { let b = ''; try { b = (await r.text()).slice(0, 300); } catch (_) {} log.push(`${r.request().method()} ${r.url().replace(L.BASE, '')} → ${r.status()} ${b} | req: ${(r.request().postData() || '').slice(0, 200)}`); } });
    console.log('status', R.status, 'ND:', JSON.stringify((await k.S.adm.api('GET', '/api/meeting-config/' + R.m.id)).json.meetingContents.map((c) => ({ from: c.meetingContentInformation && c.meetingContentInformation.from, to: c.meetingContentInformation && c.meetingContentInformation.to, status: c.meetingContentInformation && c.meetingContentInformation.status }))));
    console.log('MI:', JSON.stringify((await k.S.adm.api('GET', '/api/meeting-config/' + R.m.id)).json.meetingInformation).slice(0, 400));
    await L.waitClick(ct, /Bắt đầu$/); await ct.waitForTimeout(3000);
    console.log(log.join('\n'));
  } finally { await R.close(); await k.drop(R.m); await k.S.browser.close(); }
})().catch((e) => k.crash(e));
