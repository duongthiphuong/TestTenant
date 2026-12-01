'use strict';
/**
 * CCU-01: N user đăng nhập + mở lịch / danh sách phiên
 *   node scenarios/01-login-lich.js --run --ramp
 *   node scenarios/01-login-lich.js --run --vus 10
 */
const { runScenario, loginVuSessions, makeClient, runConcurrent } = require('../lib/runner');

module.exports = {
  id: '01-login-lich',
  name: 'Đăng nhập + mở lịch/phiên',
  async run(ctx, { vus, sessions: pre }) {
    const sessions = pre || (await loginVuSessions({ ...ctx, users: ctx.allUsers.slice(0, vus) }));
    const samples = await runConcurrent(sessions, async (s) => {
      const client = makeClient(s);
      // lịch / danh sách họp
      const a = await client.api('GET', '/odata/Meetings?$top=20&$orderby=creationTime desc');
      const b = await client.api('GET', '/api/meeting-config?MaxResultCount=10').catch(() => ({ ok: false, status: 0, ms: 0 }));
      const ok = a.ok || (b && b.ok);
      return { ok, status: a.status || (b && b.status) || 0, ms: (a.ms || 0) + ((b && b.ms) || 0), text: a.text };
    });
    return {
      samples,
      notes: `loginOk=${sessions.length}/${vus}; đo GET Meetings (+ meeting-config fallback)`,
      raw: { logins: sessions.map((s) => ({ alias: s.alias, loginOk: s.loginOk })) },
    };
  },
};

if (require.main === module) {
  runScenario(module.exports).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
