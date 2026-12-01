'use strict';
const {
  loadConfig,
  assertLoadGates,
  loadAdminFromAccounts,
  loadCcuSecrets,
  ccuUserList,
} = require('./config');
const { loginSession, loginMany, playwright } = require('./auth');
const { makeClient } = require('./api');
const { summarizeLatencies, runConcurrent } = require('./metrics');
const { ensureOut, writeReport } = require('./report');
const fixture = require('./fixture');

async function prepareContext({ vus, skipWindow = false } = {}) {
  const cfg = loadConfig();
  assertLoadGates(cfg, { requireWindow: !skipWindow });
  const admin = loadAdminFromAccounts(cfg);
  const secrets = loadCcuSecrets(cfg);
  const allUsers = ccuUserList(cfg, secrets);
  const n = Math.min(vus || cfg.vusDefault || 10, allUsers.length);
  const users = allUsers.slice(0, n);
  if (users.filter((u) => u.id || true).length < n) {
    // id có thể thiếu — sẽ resolve sau khi admin login
  }

  const { chromium } = playwright();
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const adminSession = await loginSession(browser, cfg, { user: admin.user, pass: admin.pass }, { keepOpen: true });
  if (!adminSession.loginOk) throw new Error('Admin không login được trên ' + cfg.baseUrl);
  cfg.apiUrl = adminSession.apiOrigin;
  const adminClient = makeClient(adminSession);

  // bổ sung id user nếu secrets thiếu
  for (const u of allUsers) {
    if (u.id) continue;
    const found = await adminClient.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(u.userName));
    if (found.json && found.json.id) u.id = found.json.id;
  }
  const adminUser = await adminClient.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(admin.user));
  const adminId = adminUser.json && adminUser.json.id;

  return {
    cfg,
    admin,
    adminId,
    secrets,
    users,
    allUsers,
    browser,
    adminSession,
    adminClient,
    uniqueIdentities: users.length,
  };
}

async function loginVuSessions(ctx) {
  const sessions = await loginMany(ctx.cfg, ctx.users, { concurrency: 3 });
  const ok = sessions.filter((s) => s.loginOk && s.bearer);
  if (!ok.length) throw new Error('Không login được VU nào');
  // gắn id
  for (const s of ok) {
    const u = ctx.users.find((x) => x.userName === s.userName);
    if (u) s.id = u.id;
  }
  return ok;
}

async function runScenario(def, argv = process.argv.slice(2)) {
  const get = (name, fb) => {
    const i = argv.indexOf(name);
    if (i < 0) return fb;
    return argv[i + 1];
  };
  const doRun = argv.includes('--run');
  const ramp = argv.includes('--ramp');
  const skipWindow = argv.includes('--skip-window-gate');
  const singleVus = Number(get('--vus', '')) || null;

  if (!doRun) {
    console.log(`[CCU] ${def.id} — chế độ chuẩn bị (không tải). Thêm --run để chạy trong cửa sổ duyệt.`);
    console.log(JSON.stringify({ id: def.id, name: def.name, rampSteps: def.ramp || [1, 5, 10] }, null, 2));
    return;
  }

  const cfgProbe = loadConfig();
  assertLoadGates(cfgProbe, { requireWindow: !skipWindow });

  const stepsPlan = ramp ? cfgProbe.rampSteps || [1, 5, 10] : [singleVus || cfgProbe.vusDefault || 10];
  const outDir = ensureOut(cfgProbe.resultsRoot, def.id);
  const payload = {
    scenarioId: def.id,
    scenarioName: def.name,
    ccuLabel: '',
    fingerprint: {
      url: cfgProbe.baseUrl,
      apiOrigin: null,
      env: cfgProbe.env,
      time: new Date().toISOString(),
      adminAlias: cfgProbe.adminAlias,
      uniqueIdentities: 0,
    },
    steps: [],
    cleanup: null,
    blocked: null,
    conclusion: 'OBSERVATION — chỉ báo số đo, không chấm SLA.',
  };

  let ctx = null;
  try {
    // dùng max VU trong plan để seed fixture đủ người
    const maxV = Math.max(...stepsPlan);
    ctx = await prepareContext({ vus: maxV, skipWindow });
    payload.fingerprint.apiOrigin = ctx.adminSession.apiOrigin;
    payload.fingerprint.uniqueIdentities = ctx.users.length;
    payload.ccuLabel =
      ctx.users.length >= maxV
        ? `CCU thật (${ctx.users.length} danh tính)`
        : `CCU một phần (${ctx.users.length}/${maxV} danh tính)`;

    const fixtureState = def.setup ? await def.setup(ctx) : {};

    // Login 1 lần đủ max VU, các mức ramp tái dùng token (tránh login lại từng bậc)
    console.log(`[CCU] ${def.id} login pool ${ctx.users.length} identities…`);
    const sessionPool = await loginVuSessions(ctx);
    payload.fingerprint.uniqueIdentities = sessionPool.filter((s) => s.loginOk && s.bearer).length;
    payload.ccuLabel =
      payload.fingerprint.uniqueIdentities >= maxV
        ? `CCU thật (${payload.fingerprint.uniqueIdentities} danh tính)`
        : `CCU một phần (${payload.fingerprint.uniqueIdentities}/${maxV} danh tính)`;

    for (const vus of stepsPlan) {
      ctx.users = ctx.allUsers.slice(0, vus);
      const sessions = sessionPool.slice(0, vus);
      const stepResult = await def.run(ctx, { vus, fixture: fixtureState, sessions });
      const samples = stepResult.samples || [];
      payload.steps.push({
        vus,
        summary: summarizeLatencies(samples),
        notes: stepResult.notes || '',
        raw: stepResult.raw || undefined,
      });
      const last = payload.steps[payload.steps.length - 1];
      console.log(`[CCU] ${def.id} VU=${vus} · ok=${last.summary.ok}/${last.summary.n} · p95=${last.summary.p95}`);
    }

    if (def.cleanup) {
      payload.cleanup = await def.cleanup(ctx, fixtureState);
    } else if (fixtureState.meetingIds || fixtureState.meetingId) {
      const ids = fixtureState.meetingIds || [fixtureState.meetingId];
      payload.cleanup = await fixture.deleteMeetingsByPrefix(ctx.adminClient, ctx.cfg.prefix);
      // also delete explicit ids
      if (ids.filter(Boolean).length) {
        await ctx.adminClient.api('POST', '/api/meeting-config/deletes', ids.filter(Boolean));
      }
    }
  } catch (e) {
    payload.blocked = String(e && e.message ? e.message : e);
    payload.conclusion = 'BLOCKED — ' + payload.blocked;
    console.error('[CCU] BLOCKED', payload.blocked);
  } finally {
    if (ctx && ctx.adminSession) await ctx.adminSession.close().catch(() => null);
    if (ctx && ctx.browser) await ctx.browser.close().catch(() => null);
  }

  const paths = writeReport(outDir, payload);
  console.log(JSON.stringify({ outDir: paths.outDir, conclusion: payload.conclusion, steps: payload.steps.map((s) => ({ vus: s.vus, ...s.summary })) }, null, 2));
  return payload;
}

module.exports = {
  prepareContext,
  loginVuSessions,
  runScenario,
  fixture,
  makeClient,
  runConcurrent,
  summarizeLatencies,
};
