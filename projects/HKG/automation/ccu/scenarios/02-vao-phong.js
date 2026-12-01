'use strict';
/**
 * CCU-02: N người vào cùng phòng đang diễn ra (đọc cấu hình phòng + điểm danh tự)
 */
const { runScenario, loginVuSessions, makeClient, runConcurrent, fixture } = require('../lib/runner');

module.exports = {
  id: '02-vao-phong',
  name: 'N người vào phòng họp đang diễn ra',
  async setup(ctx) {
    const catalog = await fixture.resolveCatalog(ctx.adminClient, ctx.cfg.prefix);
    const from = new Date(Date.now() - 5 * 60e3);
    const to = new Date(Date.now() + 2 * 3600e3);
    const attendees = ctx.allUsers.filter((u) => u.id).slice(0, 10);
    if (ctx.adminId) attendees.unshift({ id: ctx.adminId });
    const title = `${ctx.cfg.prefix} VAOPHONG ${Date.now()}`;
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
    return { meetingId: m.id, title, catalog };
  },
  async run(ctx, { vus, fixture: st, sessions: pre }) {
    const sessions = pre || (await loginVuSessions({ ...ctx, users: ctx.allUsers.slice(0, vus) }));
    const samples = await runConcurrent(sessions, async (s) => {
      const client = makeClient(s);
      const cfg = await client.api('GET', `/api/meeting-config/${st.meetingId}`);
      const join = await client.api('GET', `/odata/Meetings/${st.meetingId}`);
      // một số bản có endpoint join info
      const ok = cfg.ok || join.ok;
      return { ok, status: cfg.status || join.status, ms: (cfg.ms || 0) + (join.ms || 0) };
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
