'use strict';
/**
 * Self-test dụng cụ đo CCU — không gọi site (trừ khi --live).
 *   node selftest.cjs
 *   node selftest.cjs --live
 */
const assert = require('assert');
const { loadConfig, assertLoadGates, loadAdminFromAccounts } = require('./lib/config');
const { percentile, summarizeLatencies } = require('./lib/metrics');

function testMetrics() {
  const samples = [
    { ok: true, status: 200, ms: 10 },
    { ok: true, status: 200, ms: 20 },
    { ok: false, status: 503, ms: 30 },
    { ok: true, status: 200, ms: 40 },
  ];
  const s = summarizeLatencies(samples);
  assert.strictEqual(s.n, 4);
  assert.strictEqual(s.errors, 1);
  assert.strictEqual(s.p50, 20);
  assert.ok(percentile([1, 2, 3, 4, 5], 95) >= 4);
}

function testConfigGates() {
  const cfg = loadConfig();
  assert.ok(cfg.baseUrl.includes('imeeting-qc'));
  assert.notStrictEqual(String(cfg.env).toLowerCase(), 'prod');
  const bad = { ...cfg, env: 'prod', loadAllowed: true };
  assert.throws(() => assertLoadGates(bad), /prod/);
  const admin = loadAdminFromAccounts(cfg);
  assert.strictEqual(admin.alias, 'quantri');
  assert.ok(admin.user);
  assert.ok(admin.pass);
}

async function testLive() {
  const { loginSession, playwright } = require('./lib/auth');
  const { makeClient } = require('./lib/api');
  const cfg = loadConfig();
  assertLoadGates(cfg, { requireWindow: false });
  const admin = loadAdminFromAccounts(cfg);
  const { chromium } = playwright();
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const session = await loginSession(browser, cfg, { user: admin.user, pass: admin.pass }, { keepOpen: true });
  assert.ok(session.landed, 'admin phải vào /admin');
  assert.ok(session.bearer, 'phải bắt được Bearer');
  const client = makeClient(session);
  const uname = 'qa-ccu-selftest-' + Date.now().toString(36).slice(-4);
  const pass = 'Qc@Self#Aa1';
  await client.api('POST', '/api/identity/users', {
    userName: uname,
    name: 'QA-AUTOTEST-CCU-SELFTEST',
    surname: '',
    email: uname + '@qa-autotest.local',
    password: pass,
    isActive: true,
    lockoutEnabled: false,
    roleNames: [],
    organizationUnitIds: [],
  });
  const found = await client.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(uname));
  if (found.json && found.json.id) {
    await client.api('DELETE', '/api/identity/users/' + found.json.id);
    const again = await client.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(uname));
    const gone = !(again.status === 200 && again.json && again.json.id);
    assert.ok(gone, 'cleanup selftest user');
  }
  const apiOrigin = session.apiOrigin;
  await session.close();
  await browser.close();
  console.log('live selftest OK · apiOrigin=' + apiOrigin);
}

async function main() {
  testMetrics();
  testConfigGates();
  console.log('selftest offline: đạt');
  if (process.argv.includes('--live')) await testLive();
}

main().catch((e) => {
  console.error('selftest FAIL:', e && e.message ? e.message : e);
  process.exit(1);
});
