'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const { loadConfig, assertLoadGates, loadAlias } = require('./lib/config');
const { summarizeLatencies } = require('./lib/metrics');
const { classifySample } = require('./lib/classify');
const { createQrDonation } = require('./lib/product');
const { assertSandboxClient } = require('./lib/preflight');

function ok(name) {
  console.log('✓', name);
}
function fail(name, e) {
  console.error('✗', name, e && e.message ? e.message : e);
  process.exitCode = 1;
}

async function main() {
  const st = spawnSync(
    process.execPath,
    [path.resolve(__dirname, '../../../../shared/measurement-integrity/selftest.js')],
    { stdio: 'inherit' }
  );
  if ((st.status || 0) !== 0) throw new Error('shared measurement-integrity selftest FAIL');

  const cfg = loadConfig();
  if (!cfg.baseUrl.includes('congduc-qc')) throw new Error('baseUrl phải trỏ product-qc');
  if (cfg.env === 'prod') throw new Error('env không được là prod');
  if (!cfg.sandboxClientId || !cfg.sandboxClientName) throw new Error('thiếu sandbox client');
  ok('config shape');

  loadAlias(cfg, cfg.adminAlias);
  loadAlias(cfg, cfg.sandboxAlias);
  ok('account aliases');

  const sum = summarizeLatencies([
    { ok: true, outcome: 'OK', status: 200, ms: 10 },
    { ok: true, outcome: 'OK', status: 200, ms: 20 },
    { ok: false, outcome: 'FAIL_SYSTEM', status: 500, ms: 30 },
  ]);
  if (sum.n !== 3 || sum.ok !== 2) throw new Error('metrics summarize sai');
  if (sum.p95 != null) throw new Error('n<20 phải omit p95');
  if (classifySample({ text: 'Timeout waiting' }) !== 'TIMEOUT') throw new Error('classify TIMEOUT');
  ok('metrics+classify');

  if (!process.argv.includes('--live')) {
    console.log('[selftest] offline OK — thêm --live để preflight client + 1 QR.');
    return;
  }

  assertLoadGates(cfg, { requireWindow: !process.argv.includes('--skip-window-gate') });
  await assertSandboxClient(cfg);
  ok('preflight client «' + cfg.sandboxClientName + '»');

  const qr = await createQrDonation(cfg, {
    amount: 10000,
    donorName: cfg.prefix + '-SELFTEST',
    note: cfg.prefix + '-SELFTEST',
  });
  if (!qr.ok) throw new Error('live QR create fail: ' + (qr.reason || qr.status));
  ok('live QR create ' + qr.intentId);
}

main().catch((e) => fail('selftest', e));
