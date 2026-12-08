'use strict';
/**
 * Orchestrator CCU payment CongDuc v2
 *
 *   node selftest.cjs --live
 *   node run.cjs --scenario 01-qr-cong-duc --run --profile smoke --vus 3 --rounds 3
 *   node run.cjs --scenario 02-ck-truc-tiep --run --profile ramp
 *   node run.cjs --scenario 03-qr-roi-thanh-toan --run --profile spike --vus 20
 *   node run.cjs --scenario 03b-double-pay --run --profile smoke --vus 1 --rounds 1
 */
const { spawnSync } = require('child_process');
const path = require('path');

const ROOT = __dirname;
const SCENARIOS = [
  '01-qr-cong-duc',
  '02-ck-truc-tiep',
  '02b-ck-unmatched',
  '03-qr-roi-thanh-toan',
  '03b-double-pay',
  '04-api-ccu-split',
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
  const extra = process.argv.slice(2).filter((a) => a !== '--all' && a !== '--scenario' && a !== scenario);

  const st = runNode(path.join(ROOT, 'selftest.cjs'), []);
  if (st !== 0) {
    console.error('Self-test FAIL — dừng (E-01a).');
    process.exit(2);
  }

  if (!doRun) {
    console.log('[CCU-PAY] Chưa có --run. Scenario:');
    for (const id of SCENARIOS) console.log(' -', id);
    console.log('Profiles: smoke | ramp | spike | soak');
    console.log('Ví dụ: node run.cjs --scenario 01-qr-cong-duc --run --profile smoke --vus 3 --rounds 3');
    return;
  }

  let list = [];
  if (all) list = SCENARIOS.filter((s) => !s.startsWith('03b')); // 03b không lẫn all ramp
  else if (scenario) {
    const hit = SCENARIOS.find(
      (s) => s === scenario || s.startsWith(String(scenario)) || s.includes(scenario)
    );
    if (!hit) throw new Error('Không tìm thấy scenario: ' + scenario);
    list = [hit];
  } else {
    throw new Error('Chỉ định --scenario <id> hoặc --all');
  }

  let failed = 0;
  for (const id of list) {
    console.log('\n========== CCU-PAY', id, '==========');
    const args = extra.includes('--run') ? extra : ['--run', ...extra];
    if (!args.includes('--profile') && !args.includes('--ramp')) {
      // mặc định smoke khi không chỉ định
      args.push('--profile', 'smoke');
    }
    const code = runNode(path.join(ROOT, 'scenarios', id + '.js'), args);
    if (code !== 0) failed += 1;
  }
  if (failed) {
    console.error(`[CCU-PAY] ${failed}/${list.length} scenario lỗi`);
    process.exit(1);
  }
  console.log(`[CCU-PAY] Xong ${list.length} scenario (tuần tự).`);
}

try {
  main();
} catch (e) {
  console.error(e && e.message ? e.message : e);
  process.exit(1);
}
