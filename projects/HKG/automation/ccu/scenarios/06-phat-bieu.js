'use strict';
/**
 * CCU-06: N người gửi phát biểu/diễn biến cùng lúc (POST /api/MeetingEvent)
 */
const { runScenario, loginVuSessions, makeClient, runConcurrent, fixture } = require('../lib/runner');

module.exports = {
  id: '06-phat-bieu',
  name: 'N người phát biểu cùng lúc',
  async setup(ctx) {
    const catalog = await fixture.resolveCatalog(ctx.adminClient, ctx.cfg.prefix);
    const from = new Date(Date.now() - 5 * 60e3);
    const to = new Date(Date.now() + 2 * 3600e3);
    const attendees = ctx.allUsers.filter((u) => u.id).slice(0, 10);
    if (ctx.adminId) attendees.unshift({ id: ctx.adminId });
    const title = `${ctx.cfg.prefix} PHATBIEU ${Date.now()}`;
    const m = await fixture.createPublishedMeeting(ctx.adminClient, {
      title,
      typeId: catalog.typeId,
      locationId: catalog.roomId,
      from,
      to,
      attendees,
      chairId: ctx.adminId || attendees[0].id,
    });
    await fixture.startMeeting(ctx.adminClient, m.id);
    await fixture.rollCallAll(
      ctx.adminClient,
      m.id,
      attendees.map((a) => a.id)
    );
    return { meetingId: m.id, title, from };
  },
  async run(ctx, { vus, fixture: st, sessions: pre }) {
    const sessions = pre || (await loginVuSessions({ ...ctx, users: ctx.allUsers.slice(0, vus) }));
    const samples = await runConcurrent(sessions, async (s, i) => {
      const client = makeClient(s);
      const now = fixture.isoNoZ(new Date());
      return client.api('POST', '/api/MeetingEvent', {
        meetingId: st.meetingId,
        type: 0,
        content: `<p>QA-AUTOTEST-CCU phát biểu ${s.alias} #${i + 1}</p>`,
        startTime: now,
        creationTime: now,
      });
    });
    return { samples, notes: `meetingId=${st.meetingId}` };
  },
  async cleanup(ctx, st) {
    if (!st.meetingId) return { skipped: true };
    return fixture.safeDeleteMeeting(ctx.adminClient, st.meetingId);
  },
};

if (require.main === module) {
  runScenario(module.exports).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
