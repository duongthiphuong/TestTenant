'use strict';
/**
 * CCU-04: N người mở cùng tài liệu (get-document-topics)
 */
const { runScenario, loginVuSessions, makeClient, runConcurrent, fixture } = require('../lib/runner');

module.exports = {
  id: '04-mo-tai-lieu',
  name: 'N người mở/tải cùng 1 tài liệu',
  async setup(ctx) {
    const catalog = await fixture.resolveCatalog(ctx.adminClient, ctx.cfg.prefix);
    const from = new Date(Date.now() - 5 * 60e3);
    const to = new Date(Date.now() + 2 * 3600e3);
    const attendees = ctx.allUsers.filter((u) => u.id).slice(0, 10);
    if (ctx.adminId) attendees.unshift({ id: ctx.adminId });
    const title = `${ctx.cfg.prefix} TAILIEU ${Date.now()}`;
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
    const doc = await fixture.attachMinimalDoc(
      ctx.adminClient,
      ctx.adminSession.page,
      m.id,
      ctx.cfg.prefix,
      ctx.adminId
    );
    return { meetingId: m.id, title, doc };
  },
  async run(ctx, { vus, fixture: st, sessions: pre }) {
    if (!st.doc || !st.doc.ok) {
      return {
        samples: [{ ok: false, status: 0, ms: 0 }],
        notes: `BLOCKED attach doc: ${JSON.stringify(st.doc).slice(0, 300)}`,
      };
    }
    const sessions = pre || (await loginVuSessions({ ...ctx, users: ctx.allUsers.slice(0, vus) }));
    const samples = await runConcurrent(sessions, async (s) => {
      const client = makeClient(s);
      return client.api('GET', `/api/meeting-information/${st.meetingId}/get-document-topics`);
    });
    return { samples, notes: `file=${st.doc.displayName}; đo get-document-topics` };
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
