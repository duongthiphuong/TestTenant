const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true });
  const s = await L.login(b, 'admin_A');
  const q = "/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST FULLGATE') or startswith(Title,'QA-AUTOTEST DRAFTCLEAN')&$select=Id,Title,Status&$top=20";
  const found = await s.api('GET', q);
  console.log('BEFORE', found.json?.value);
  for (const m of found.json?.value || []) {
    const id = m.id || m.Id;
    const title = m.title || m.Title;
    const r = await L.cleanupMeeting(s, id, title);
    console.log('CLEAN', title, r);
  }
  const after = await s.api('GET', q);
  console.log('AFTER', after.json?.value);
  await s.ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
