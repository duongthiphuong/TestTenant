'use strict';
/**
 * CCU-05: Nhiều phiên họp cùng lúc, khác địa điểm/phòng
 * VU xoay: mỗi VU đọc/poll một phiên (round-robin trên N phiên song song).
 *
 * Số phiên:
 *   --meetings 20          (CLI)
 *   hoặc config.meetingCountDefault (mặc định 5)
 */
const { runScenario, loginVuSessions, makeClient, runConcurrent, fixture } = require('../lib/runner');
const { loadConfig } = require('../lib/config');

function resolveMeetingCount(argv = process.argv.slice(2)) {
  const i = argv.indexOf('--meetings');
  if (i >= 0 && argv[i + 1]) {
    const n = Number(argv[i + 1]);
    if (Number.isFinite(n) && n >= 1) return Math.floor(n);
  }
  const cfg = loadConfig();
  const d = Number(cfg.meetingCountDefault);
  return Number.isFinite(d) && d >= 1 ? Math.floor(d) : 5;
}

module.exports = {
  id: '05-nhieu-phien',
  name: 'Nhiều phiên họp cùng lúc khác địa điểm',
  async setup(ctx) {
    const catalog = await fixture.resolveCatalog(ctx.adminClient, ctx.cfg.prefix);
    const from = new Date(Date.now() - 5 * 60e3);
    const to = new Date(Date.now() + 2 * 3600e3);
    // Attendee = pool VU của lượt chạy (không kéo cả 150 khi chỉ đo 80 VU)
    const pool = (ctx.users && ctx.users.length ? ctx.users : ctx.allUsers).filter((u) => u.id);
    const attendees = pool.slice();
    if (ctx.adminId) attendees.unshift({ id: ctx.adminId });
    const locations = [
      { id: catalog.roomId, name: catalog.roomName },
      { id: catalog.roomBId, name: catalog.roomBName },
    ];
    const requested = resolveMeetingCount();
    const nMeetings = Math.max(1, requested);
    const meetings = [];
    for (let i = 0; i < nMeetings; i++) {
      const loc = locations[i % locations.length];
      const title = `${ctx.cfg.prefix} MULTIMEET-${i + 1}/${nMeetings} ${Date.now()}`;
      const m = await fixture.createPublishedMeeting(ctx.adminClient, {
        title,
        typeId: catalog.typeId,
        locationId: loc.id,
        from,
        to,
        attendees,
        chairId: ctx.adminId || attendees[0].id,
      });
      await fixture.startMeeting(ctx.adminClient, m.id);
      meetings.push({ ...m, locationId: loc.id, locationName: loc.name });
    }
    return {
      meetings,
      meetingIds: meetings.map((m) => m.id),
      meetingCount: meetings.length,
      requestedMeetingCount: requested,
    };
  },
  async run(ctx, { vus, fixture: st, sessions: pre }) {
    const sessions = pre || (await loginVuSessions({ ...ctx, users: ctx.allUsers.slice(0, vus) }));
    const samples = await runConcurrent(sessions, async (s, i) => {
      const client = makeClient(s);
      const m = st.meetings[i % st.meetings.length];
      const r = await client.api('GET', `/api/meeting-config/${m.id}`);
      return r;
    });
    return {
      samples,
      notes: `meetings=${st.meetingCount} · locs=${st.meetings.map((m) => m.locationName).join(' | ')}`,
    };
  },
  async cleanup(ctx, st) {
    const ids = (st.meetingIds || []).filter(Boolean);
    if (!ids.length) return { skipped: true };
    const results = [];
    for (const id of ids) results.push(await fixture.safeDeleteMeeting(ctx.adminClient, id));
    return { deleted: ids.length, results };
  },
};

if (require.main === module) {
  runScenario(module.exports).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
