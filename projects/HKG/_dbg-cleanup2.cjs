const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true });
  const s = await L.login(b, 'admin_A');
  const id = '8d00253a-fe13-734f-dbba-a551e85b8f1f';
  const tries = [
    ['PUT', `/api/meeting-config/${id}/cancel-request-publish`, { reason: 'QA-AUTOTEST cleanup' }],
    ['PUT', `/api/meeting-config/${id}/cancel-request-publish`, { Reason: 'QA-AUTOTEST cleanup' }],
    ['PUT', `/api/meeting-config/${id}/cancel-request-publish`, { comment: 'QA-AUTOTEST cleanup' }],
    ['PUT', `/api/meeting-config/${id}/cancel-request-publish`, { CancellationReason: 'QA-AUTOTEST cleanup' }],
    ['POST', `/api/meeting-config/${id}/cancel`, { reason: 'QA-AUTOTEST cleanup' }],
    ['PUT', `/api/meeting-config/${id}/cancel-publish`, { reason: 'QA-AUTOTEST cleanup' }],
    ['POST', '/api/meeting-config/cancel-publish', { id, reason: 'QA-AUTOTEST cleanup' }],
    ['POST', '/api/meeting-config/deletes', { ids: [id], reason: 'QA-AUTOTEST cleanup' }],
    ['POST', '/api/meeting-config/deletes', { Ids: [id] }],
  ];
  for (const [m, u, body] of tries) {
    const r = await s.api(m, u, body);
    console.log(m, u, r.status, JSON.stringify(r.json || r.text).slice(0, 260));
  }
  // draft seed then delete
  const tpl = await L.findTemplate(s);
  const draftBody = {
    MeetingInformation: {
      Title: `QA-AUTOTEST DRAFTCLEAN ${L.RUN_ID}`,
      TypeId: tpl.typeId,
      From: L.isoNoZ(new Date(Date.now() + 7 * 3600e3 + 3600e3)),
      To: L.isoNoZ(new Date(Date.now() + 7 * 3600e3 + 7200e3)),
      LocationId: tpl.locationId,
      Status: 0,
      RemindTime: 15,
      PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false },
    },
    NewMeetingContents: [],
    NewMeetingAttendees: [],
    UpdateType: 0,
  };
  // try create-only endpoints
  for (const u of ['/api/meeting-config/create', '/api/meeting-config', '/api/app/meetings']) {
    const c = await s.api('POST', u, draftBody);
    console.log('CREATE', u, c.status, JSON.stringify(c.json || c.text).slice(0, 200));
  }
  await s.ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
