'use strict';
/**
 * CCU-07: N người ghi chú cùng lúc.
 * product-qc: POST MeetingPersonalNotes = 405/404; dùng POST /api/MeetingEvent type=1
 * (đã probe 200) + đối chiếu GET odata MeetingPersonalNotes.
 */
const { runScenario, loginVuSessions, makeClient, runConcurrent, fixture } = require('../lib/runner');

module.exports = {
  id: '07-ghi-chu',
  name: 'N người ghi chú cùng lúc',
  async setup(ctx) {
    const catalog = await fixture.resolveCatalog(ctx.adminClient, ctx.cfg.prefix);
    const from = new Date(Date.now() - 5 * 60e3);
    const to = new Date(Date.now() + 2 * 3600e3);
    const attendees = ctx.allUsers.filter((u) => u.id).slice(0, 10);
    if (ctx.adminId) attendees.unshift({ id: ctx.adminId });
    const title = `${ctx.cfg.prefix} GHICHU ${Date.now()}`;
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
    return { meetingId: m.id, title, writeVia: 'MeetingEvent type=1' };
  },
  async run(ctx, { vus, fixture: st, sessions: pre }) {
    const sessions = pre || (await loginVuSessions({ ...ctx, users: ctx.allUsers.slice(0, vus) }));
    const samples = await runConcurrent(sessions, async (s, i) => {
      const client = makeClient(s);
      const now = fixture.isoNoZ(new Date());
      // ghi nội dung
      const write = await client.api('POST', '/api/MeetingEvent', {
        meetingId: st.meetingId,
        type: 1,
        content: `<p>QA-AUTOTEST-CCU ghi chú ${s.alias} #${i + 1}</p>`,
        startTime: now,
        creationTime: now,
      });
      // đọc sổ ghi chú cá nhân (GET có mở; POST không)
      const read = await client.api('GET', `/odata/MeetingPersonalNotes?id=${st.meetingId}`);
      return {
        ok: write.ok,
        status: write.status,
        ms: (write.ms || 0) + (read.ms || 0),
        text: write.ok ? `write=${write.status}; personalNotesGET=${read.status}` : write.text,
      };
    });
    return {
      samples,
      notes:
        'POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.',
    };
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
