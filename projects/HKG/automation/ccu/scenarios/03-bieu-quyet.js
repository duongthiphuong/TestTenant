'use strict';
/**
 * CCU-03: N người gửi biểu quyết cùng lúc
 */
const crypto = require('crypto');
const { runScenario, loginVuSessions, makeClient, runConcurrent, fixture } = require('../lib/runner');

module.exports = {
  id: '03-bieu-quyet',
  name: 'N người biểu quyết cùng lúc',
  async setup(ctx) {
    const catalog = await fixture.resolveCatalog(ctx.adminClient, ctx.cfg.prefix);
    const from = new Date(Date.now() - 5 * 60e3);
    const to = new Date(Date.now() + 2 * 3600e3);
    const attendees = ctx.allUsers.filter((u) => u.id).slice(0, 10);
    if (ctx.adminId) attendees.unshift({ id: ctx.adminId, displayName: 'quantri' });
    const title = `${ctx.cfg.prefix} BIEUQUYET ${Date.now()}`;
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
    const survey = await fixture.createAndRunSurvey(
      ctx.adminClient,
      m.id,
      `${ctx.cfg.prefix} Phiếu ${Date.now()}`,
      attendees,
      { id: ctx.adminId || attendees[0].id, name: 'quantri' }
    );
    return { meetingId: m.id, title, survey };
  },
  async run(ctx, { vus, fixture: st, sessions: pre }) {
    if (!st.survey || !st.survey.ok) {
      return {
        samples: [{ ok: false, status: 0, ms: 0, text: 'seed survey thất bại' }],
        notes: `BLOCKED seed survey: ${JSON.stringify(st.survey).slice(0, 300)}`,
      };
    }
    const sessions = pre || (await loginVuSessions({ ...ctx, users: ctx.allUsers.slice(0, vus) }));
    const samples = await runConcurrent(sessions, async (s) => {
      const client = makeClient(s);
      const payload = {
        surveyId: st.survey.surveyId,
        responseOwnerIds: [s.id],
        upsertDto: {
          surveyId: st.survey.surveyId,
          responserId: s.id,
          answers: [{ id: crypto.randomUUID(), answerId: st.survey.answerId }],
        },
      };
      return client.api('POST', '/api/survey-response', payload);
    });
    return { samples, notes: `surveyId=${st.survey.surveyId}` };
  },
  async cleanup(ctx, st) {
    if (st.survey && st.survey.surveyId) {
      await ctx.adminClient.api('PUT', `/api/survey/close/${st.survey.surveyId}?needPermission=true`, {}).catch(() => null);
    }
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
