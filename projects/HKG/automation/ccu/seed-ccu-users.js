'use strict';
/**
 * Seed / purge user CCU trên product-qc (số lượng = config.userCount).
 *   node seed-ccu-users.js
 *   node seed-ccu-users.js --purge
 *   node seed-ccu-users.js --verify-only
 */
const fs = require('fs');
const path = require('path');
const { loadConfig, loadAdminFromAccounts, assertLoadGates } = require('./lib/config');
const { loginSession, playwright } = require('./lib/auth');
const { makeClient } = require('./lib/api');
const { ensureOu } = require('./lib/fixture');
const { ensureOut, writeReport } = require('./lib/report');

const PURGE = process.argv.includes('--purge');
const VERIFY_ONLY = process.argv.includes('--verify-only');
const SKIP_GATE = process.argv.includes('--skip-window-gate');

function genPassword() {
  return 'Qc@Ccu#' + Math.random().toString(36).slice(2, 8) + 'Aa1';
}

async function main() {
  const cfg = loadConfig();
  if (!SKIP_GATE && !VERIFY_ONLY) assertLoadGates(cfg, { requireWindow: true });
  const admin = loadAdminFromAccounts(cfg);
  const { chromium } = playwright();
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));

  const adminSession = await loginSession(browser, cfg, { user: admin.user, pass: admin.pass }, { keepOpen: true });
  if (!adminSession.loginOk) {
    throw new Error('Admin quantri không đăng nhập được / không bắt được Bearer trên ' + cfg.baseUrl);
  }
  cfg.apiUrl = adminSession.apiOrigin;
  const client = makeClient(adminSession);

  const outDir = ensureOut(cfg.resultsRoot, PURGE ? 'seed-purge' : 'seed-users');
  const report = {
    scenarioId: PURGE ? 'seed-purge' : 'seed-users',
    scenarioName: PURGE ? 'Purge user CCU' : `Seed ${cfg.userCount || 10} user CCU`,
    ccuLabel: 'seed',
    fingerprint: {
      url: cfg.baseUrl,
      apiOrigin: adminSession.apiOrigin,
      env: cfg.env,
      time: new Date().toISOString(),
      adminAlias: admin.alias,
      uniqueIdentities: 0,
    },
    steps: [],
    cleanup: null,
    conclusion: '',
  };

  const ou = await ensureOu(client, cfg.prefix);
  const rolesRes = await client.api('GET', '/api/identity/roles/all');
  const roleNames = ((rolesRes.json && rolesRes.json.items) || []).map((r) => r.name);
  const role = roleNames.find((n) => /Cán bộ/i.test(n)) || roleNames[0] || 'Cán bộ';

  let password = genPassword();
  if (fs.existsSync(cfg.secretsPath) && !PURGE) {
    try {
      const prev = JSON.parse(fs.readFileSync(cfg.secretsPath, 'utf8'));
      if (prev.password) password = prev.password;
    } catch (_) {}
  }

  const users = [];
  for (let i = 1; i <= (cfg.userCount || 10); i++) {
    const num = String(i).padStart(2, '0');
    users.push({
      alias: `ccu_${num}`,
      userName: `${cfg.userPrefix}${num}`,
      displayName: `${cfg.prefix}-${num}`,
      password,
    });
  }

  if (VERIFY_ONLY) {
    const secrets = JSON.parse(fs.readFileSync(cfg.secretsPath, 'utf8'));
    const verify = [];
    for (const u of secrets.users || []) {
      const s = await loginSession(browser, cfg, { user: u.userName, pass: secrets.password }, { keepOpen: false });
      verify.push({ alias: u.alias, userName: u.userName, loginOk: s.loginOk, landed: s.landed, hasBearer: !!s.bearer });
    }
    report.steps.push({ vus: verify.length, summary: { n: verify.length, ok: verify.filter((x) => x.loginOk).length, errors: verify.filter((x) => !x.loginOk).length, byStatus: {} }, notes: JSON.stringify(verify) });
    report.fingerprint.uniqueIdentities = verify.filter((x) => x.loginOk).length;
    report.conclusion = 'VERIFY login pool CCU';
    writeReport(outDir, report);
    await adminSession.close();
    await browser.close();
    console.log(JSON.stringify({ outDir, verify }, null, 2));
    return;
  }

  const rows = [];
  for (const u of users) {
    const found = await client.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(u.userName));
    const exists = found.status === 200 && found.json && found.json.id;
    const row = { alias: u.alias, userName: u.userName, existedBefore: !!exists };

    if (PURGE) {
      if (exists) {
        const d = await client.api('DELETE', '/api/identity/users/' + found.json.id);
        row.deleteStatus = d.status;
        const again = await client.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(u.userName));
        row.verifiedGone = !(again.status === 200 && again.json && again.json.id);
      } else row.verifiedGone = true;
      rows.push(row);
      continue;
    }

    if (!exists) {
      const c = await client.api('POST', '/api/identity/users', {
        userName: u.userName,
        name: u.displayName,
        surname: '',
        email: u.userName.toLowerCase() + '@qa-autotest.local',
        password: u.password,
        isActive: true,
        lockoutEnabled: false,
        roleNames: [role],
        organizationUnitIds: [ou.id],
      });
      row.createStatus = c.status;
      if (c.status >= 300) row.createError = (c.json && c.json.error && c.json.error.message) || c.text;
    }

    const check = await client.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(u.userName));
    row.id = check.json && check.json.id;
    row.verifiedExists = check.status === 200 && !!row.id;
    rows.push(row);
  }

  if (!PURGE) {
    const secrets = {
      target: cfg.baseUrl,
      apiOrigin: adminSession.apiOrigin,
      password,
      role,
      ouId: ou.id,
      users: rows.filter((r) => r.verifiedExists).map((r) => ({
        alias: r.alias,
        userName: r.userName,
        id: r.id,
      })),
      createdAt: new Date().toISOString(),
    };
    fs.writeFileSync(cfg.secretsPath, JSON.stringify(secrets, null, 2), 'utf8');

    // verify login song song (E-03) — tái dùng password chung
    const { loginMany } = require('./lib/auth');
    const need = rows.filter((r) => r.verifiedExists).map((r) => ({
      alias: r.alias,
      userName: r.userName,
      password,
      id: r.id,
    }));
    await browser.close().catch(() => null);
    const verified = await loginMany(cfg, need, { concurrency: 5 });
    const byUser = Object.fromEntries(verified.map((v) => [v.userName, v]));
    for (const r of rows) {
      const v = byUser[r.userName];
      r.loginOk = !!(v && v.loginOk);
      r.hasBearer = !!(v && v.bearer);
    }
  }

  report.fingerprint.uniqueIdentities = rows.filter((r) => r.loginOk || r.verifiedGone).length;
  report.steps.push({
    vus: rows.length,
    summary: {
      n: rows.length,
      ok: PURGE ? rows.filter((r) => r.verifiedGone).length : rows.filter((r) => r.loginOk).length,
      errors: PURGE ? rows.filter((r) => !r.verifiedGone).length : rows.filter((r) => !r.loginOk).length,
      errorRate: null,
      byStatus: {},
    },
    notes: 'chi tiết trong summary.json → seedRows (không có mật khẩu)',
  });
  report.seedRows = rows.map(({ alias, userName, id, verifiedExists, loginOk, createStatus, deleteStatus, verifiedGone, createError }) => ({
    alias,
    userName,
    id,
    verifiedExists,
    loginOk,
    createStatus,
    deleteStatus,
    verifiedGone,
    createError,
  }));
  report.conclusion = PURGE
    ? `Purge xong · gone=${rows.filter((r) => r.verifiedGone).length}/${rows.length}`
    : `Seed xong · loginOk=${rows.filter((r) => r.loginOk).length}/${rows.length} · secrets → ccu-secrets.local.json`;
  report.cleanup = PURGE ? { verified: rows.every((r) => r.verifiedGone) } : null;

  writeReport(outDir, report);
  fs.writeFileSync(path.join(outDir, 'seed-rows.json'), JSON.stringify(report.seedRows, null, 2));
  await adminSession.close().catch(() => null);
  try { await browser.close(); } catch (_) {}
  console.log(JSON.stringify({ outDir, conclusion: report.conclusion, identities: report.fingerprint.uniqueIdentities }, null, 2));
  if (!PURGE && rows.filter((r) => r.loginOk).length < 1) process.exitCode = 2;
}

main().catch((e) => {
  console.error(String(e && e.stack ? e.stack : e).replace(/Qc@[^\s]+/g, '***'));
  process.exit(1);
});
