'use strict';
/**
 * Orchestrator CCU HKG — chỉ 1 scenario mỗi lần (hoặc --all tuần tự).
 *
 *   node selftest.cjs
 *   node seed-ccu-users.js
 *   node run.cjs --scenario 01 --run --ramp
 *   node run.cjs --all --run --ramp
 *
 * Không có --run → chỉ liệt kê / không tải.
 */
const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const ROOT = __dirname;
const SCENARIOS = [
  '01-login-lich',
  '02-vao-phong',
  '03-bieu-quyet',
  '04-mo-tai-lieu',
  '05-nhieu-phien',
  '06-phat-bieu',
  '07-ghi-chu',
];

function arg(name, fb) {
  const i = process.argv.indexOf(name);
  if (i < 0) return fb;
  return process.argv[i + 1];
}

function runNode(script, extraArgs) {
  const r = spawnSync(process.execPath, [script, ...extraArgs], {
    cwd: ROOT,
    stdio: 'inherit',
    env: process.env,
  });
  if (r.error) throw r.error;
  return r.status || 0;
}

function main() {
  const doRun = process.argv.includes('--run');
  const all = process.argv.includes('--all');
  const scenario = arg('--scenario', null);
  const extra = process.argv.slice(2).filter((a) => !['--all', '--scenario'].includes(a) && a !== scenario);

  // E-01a self-test trước
  const st = runNode(path.join(ROOT, 'selftest.cjs'), []);
  if (st !== 0) {
    console.error('Self-test FAIL — dừng, không chạy CCU (E-01a).');
    process.exit(2);
  }

  if (!doRun) {
    console.log('[CCU] Chưa có --run. Scenario có sẵn:');
    for (const id of SCENARIOS) console.log(' -', id);
    console.log('Ví dụ: node run.cjs --scenario 01-login-lich --run --ramp');
    console.log('       node run.cjs --all --run --ramp');
    return;
  }

  let list = [];
  if (all) list = SCENARIOS.slice();
  else if (scenario) {
    const hit = SCENARIOS.find((s) => s === scenario || s.startsWith(String(scenario).padStart(2, '0')) || s.includes(scenario));
    if (!hit) throw new Error('Không tìm thấy scenario: ' + scenario);
    list = [hit];
  } else {
    throw new Error('Chỉ định --scenario <id> hoặc --all');
  }

  // secrets phải có
  const secrets = path.join(ROOT, 'ccu-secrets.local.json');
  if (!fs.existsSync(secrets)) {
    console.log('[CCU] Chưa có secrets — chạy seed-ccu-users.js trước…');
    const seed = runNode(path.join(ROOT, 'seed-ccu-users.js'), process.argv.includes('--skip-window-gate') ? ['--skip-window-gate'] : []);
    if (seed !== 0) process.exit(seed);
  }

  let failed = 0;
  for (const id of list) {
    console.log('\n========== CCU scenario', id, '==========');
    const script = path.join(ROOT, 'scenarios', id + '.js');
    const code = runNode(script, extra.includes('--run') ? extra : ['--run', ...extra]);
    if (code !== 0) failed += 1;
  }
  if (failed) {
    console.error(`[CCU] Hoàn tất với ${failed}/${list.length} scenario lỗi/thoát khác 0`);
    process.exit(1);
  }
  console.log(`[CCU] Xong ${list.length} scenario (tuần tự, 1 case/lần).`);
}

try {
  main();
} catch (e) {
  console.error(e && e.message ? e.message : e);
  process.exit(1);
}
