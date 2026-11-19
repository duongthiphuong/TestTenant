const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true });
  const s = await L.login(b, 'admin_A');
  const q = "/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST')&$select=Id,Title,Status&$top=80";
  const r = await s.api('GET', q);
  const mine = (r.json?.value || []).filter((m) => /202611181122|TLC_|TLT_|SYNCDBG|FULLGATE|DRAFTCLEAN|DOCSAPI/.test(m.Title || m.title || ''));
  console.log('candidates', mine.length, mine.map((m) => m.Title || m.title));
  for (const m of mine) {
    const out = await L.cleanupMeeting(s, m.Id || m.id, m.Title || m.title);
    console.log(m.Title || m.title, out);
  }
  await s.ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
