const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true });
  const s = await L.login(b, 'admin_A');
  // tạo draft tối thiểu
  const tpl = await L.findTemplate(s);
  const title = `QA-AUTOTEST DOCSAPI ${L.RUN_ID}`;
  const from = L.isoNoZ(new Date(Date.now() + 7 * 3600e3 + 3600e3));
  const to = L.isoNoZ(new Date(Date.now() + 7 * 3600e3 + 7200e3));
  const c = await s.api('POST', '/api/meeting-config', {
    MeetingInformation: {
      Title: title, TypeId: tpl.typeId, From: from, To: to, LocationId: tpl.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false },
    },
    NewMeetingContents: [],
    NewMeetingAttendees: [],
    UpdateType: 0,
  });
  console.log('CREATE', c.status, c.json);
  const id = c.json?.id;
  const cfg = await s.api('GET', '/api/meeting-config/' + id);
  const keys = Object.keys(cfg.json || {});
  console.log('CFG_KEYS', keys);
  const docs = {};
  for (const k of keys) {
    if (/doc|topic|group|file|approv|sync|prepare/i.test(k)) docs[k] = cfg.json[k];
  }
  console.log('DOC_FIELDS', JSON.stringify(docs, null, 2).slice(0, 4000));
  await L.cleanupMeeting(s, id, title);
  await s.ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
