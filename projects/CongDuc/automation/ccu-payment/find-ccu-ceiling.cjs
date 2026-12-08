'use strict';
/**
 * Ramp CCU payment đến khi errorRate >= ngưỡng (mặc định 1%).
 *
 *   node find-ccu-ceiling.cjs --run --all
 *   node find-ccu-ceiling.cjs --run --scenario 01-qr-cong-duc --from 100 --step 20 --max 300 --threshold 0.01
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { loadConfig, assertLoadGates } = require('./lib/config');

const ROOT = __dirname;
const RESULTS = path.resolve(ROOT, '../../results');

const SCENARIOS = [
  '01-qr-cong-duc',
  '02-ck-truc-tiep',
  '02b-ck-unmatched',
  '03-qr-roi-thanh-toan',
  '03b-double-pay',
  '04-api-ccu-split',
];

/** Bậc mặc định theo scenario (01 đã OK tới 80). 03b chỉ VU thấp theo thiết kế. */
const DEFAULTS = {
  '01-qr-cong-duc': { from: 100, step: 20, max: 300 },
  '02-ck-truc-tiep': { from: 1, step: 2, max: 40 },
  '02b-ck-unmatched': { from: 1, step: 1, max: 20 },
  '03-qr-roi-thanh-toan': { from: 3, step: 5, max: 50 },
  '03b-double-pay': { from: 1, step: 1, max: 5 },
  // API-only (không browser) — đo trần Penny OAuth+HĐ+vấn tin+báo có
  '04-api-ccu-split': { from: 10, step: 10, max: 100 },
};

function arg(name, fb) {
  const i = process.argv.indexOf(name);
  if (i < 0) return fb;
  return process.argv[i + 1];
}

function newestResultDir(scenarioId) {
  const prefix = `ccu-pay-${scenarioId}-`;
  if (!fs.existsSync(RESULTS)) return null;
  const dirs = fs
    .readdirSync(RESULTS)
    .filter((d) => d.startsWith(prefix))
    .map((d) => {
      const full = path.join(RESULTS, d);
      let mtime = 0;
      try {
        mtime = fs.statSync(full).mtimeMs;
      } catch (_) {}
      return { full, mtime };
    })
    .sort((a, b) => b.mtime - a.mtime);
  return dirs.length ? dirs[0].full : null;
}

function runOneVu(scenario, vus, rounds) {
  const script = path.join(ROOT, 'scenarios', scenario + '.js');
  const r = spawnSync(
    process.execPath,
    [
      script,
      '--run',
      '--profile',
      'spike',
      '--vus',
      String(vus),
      '--rounds',
      String(rounds),
      '--hold-seconds',
      '5',
    ],
    { cwd: ROOT, encoding: 'utf8', env: process.env, maxBuffer: 20 * 1024 * 1024 }
  );
  const out = `${r.stdout || ''}\n${r.stderr || ''}`;
  process.stdout.write(out);
  let outDir = null;
  const m = out.match(/\[CCU-PAY\] RESULT:\s*(.+?)[\r\n]/);
  if (m) outDir = path.dirname(m[1].trim());
  if (!outDir) outDir = newestResultDir(scenario);
  return { exit: r.status || 0, outDir, out };
}

function readStepSummary(outDir) {
  const row = {
    outDir,
    errorRate: null,
    ok: null,
    n: null,
    p95: null,
    median: null,
    byOutcome: null,
    blocked: false,
  };
  if (!outDir) return row;
  try {
    const payload = JSON.parse(fs.readFileSync(path.join(outDir, 'summary.json'), 'utf8'));
    const step0 = (payload.steps || [])[0] || {};
    const s = step0.summary || {};
    row.errorRate = s.errorRate;
    row.ok = s.ok;
    row.n = s.n;
    row.p95 = s.p95;
    row.median = s.median;
    row.byOutcome = s.byOutcome;
    row.blocked = !!payload.blocked;
  } catch (e) {
    console.error('[ceiling] không đọc summary:', e.message);
  }
  return row;
}

function ceilingOne(scenario, { from, step, max, threshold, rounds }) {
  console.log(
    `\n######## CEILING ${scenario} · stop if errorRate>=${(threshold * 100).toFixed(1)}% · ${from}→+${step}→${max} ########`
  );
  const log = [];
  let broken = null;
  let lastOk = null;

  for (let vus = from; vus <= max; vus += step) {
    console.log(
      `\n========== ${scenario} VU=${vus} · stop if errorRate>=${(threshold * 100).toFixed(1)}% ==========`
    );
    const ran = runOneVu(scenario, vus, rounds);
    const stats = readStepSummary(ran.outDir);
    const row = { vus, exit: ran.exit, ...stats };
    log.push(row);
    const erTxt = row.errorRate == null ? '?' : (row.errorRate * 100).toFixed(2) + '%';
    console.log(
      `[ceiling] VU=${vus} · ok=${row.ok}/${row.n} · errorRate=${erTxt} · median=${row.median} · p95=${row.p95}`
    );

    if (row.blocked) {
      broken = row;
      console.log(`[ceiling] DỪNG — BLOCKED tại VU=${vus}`);
      break;
    }
    if (row.errorRate != null && row.errorRate >= threshold) {
      broken = row;
      console.log(
        `[ceiling] DỪNG — errorRate ${erTxt} >= ${(threshold * 100).toFixed(1)}% tại VU=${vus}`
      );
      break;
    }
    lastOk = row;
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outDir = path.join(RESULTS, `ccu-ceiling-${scenario}-${stamp}`);
  fs.mkdirSync(outDir, { recursive: true });

  const observedCeiling = broken
    ? lastOk
      ? `trần quan sát: VU=${lastOk.vus} còn <${(threshold * 100).toFixed(0)}%; gãy tại VU=${broken.vus}`
      : `gãy ngay từ VU=${broken.vus} (không có bậc ổn định dưới ngưỡng)`
    : `tới VU=${log.length ? log[log.length - 1].vus : from} vẫn <${(threshold * 100).toFixed(0)}% (chưa gãy trong max=${max})`;

  const report = {
    label: 'OBSERVATION',
    scenario,
    threshold,
    from,
    step,
    max,
    rounds,
    brokenAt: broken,
    lastOkBelowThreshold: lastOk,
    observedCeiling,
    steps: log,
    conclusion: `OBSERVATION — ${observedCeiling}`,
  };
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(report, null, 2));

  const lines = [
    `# CCU ceiling — ${scenario}`,
    '',
    '**Nhãn:** OBSERVATION — không chấm SLA.',
    `**Ngưỡng dừng:** errorRate ≥ ${(threshold * 100).toFixed(1)}%`,
    `**Bậc:** ${from} → +${step} → max ${max} · rounds=${rounds}`,
    '',
    '| VU | ok/n | % lỗi | median | p95 | outDir |',
    '|---:|---:|---:|---:|---:|---|',
  ];
  for (const s of log) {
    const er = s.errorRate == null ? '?' : (s.errorRate * 100).toFixed(2) + '%';
    lines.push(
      `| ${s.vus} | ${s.ok}/${s.n} | ${er} | ${s.median ?? ''} | ${s.p95 ?? ''} | \`${path.basename(s.outDir || '')}\` |`
    );
  }
  lines.push('', '## Kết luận', report.conclusion, '');
  fs.writeFileSync(path.join(outDir, 'RESULT.md'), lines.join('\n'));
  console.log(JSON.stringify({ outDir, conclusion: report.conclusion, brokenAt: broken && broken.vus }, null, 2));
  return report;
}

function main() {
  if (!process.argv.includes('--run')) {
    console.log('Thêm --run. Ví dụ: node find-ccu-ceiling.cjs --run --all --threshold 0.01');
    process.exit(0);
  }

  const threshold = Number(arg('--threshold', '0.01'));
  const thr = Number.isFinite(threshold) ? threshold : 0.01;
  const rounds = Math.max(1, Number(arg('--rounds', '2')) || 2);
  const all = process.argv.includes('--all');
  const scenarioArg = arg('--scenario', null);

  const cfg = loadConfig();
  assertLoadGates(cfg, { requireWindow: !process.argv.includes('--skip-window-gate') });

  const st = spawnSync(process.execPath, [path.join(ROOT, 'selftest.cjs')], {
    cwd: ROOT,
    stdio: 'inherit',
  });
  if (st.status) {
    console.error('Self-test FAIL — dừng (E-01a).');
    process.exit(st.status || 2);
  }

  let list = [];
  if (all) list = SCENARIOS.slice();
  else if (scenarioArg) {
    const hit = SCENARIOS.find((s) => s === scenarioArg || s.includes(scenarioArg));
    if (!hit) throw new Error('Không tìm thấy scenario: ' + scenarioArg);
    list = [hit];
  } else {
    throw new Error('Chỉ định --scenario <id> hoặc --all');
  }

  const reports = [];
  for (const id of list) {
    const d = DEFAULTS[id] || { from: 5, step: 5, max: 50 };
    const from = Number(arg('--from', '')) || d.from;
    const step = Number(arg('--step', '')) || d.step;
    const max = Number(arg('--max', '')) || d.max;
    reports.push(ceilingOne(id, { from, step, max, threshold: thr, rounds }));
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const aggDir = path.join(RESULTS, `ccu-ceiling-ALL-${stamp}`);
  fs.mkdirSync(aggDir, { recursive: true });
  const agg = {
    label: 'OBSERVATION',
    threshold: thr,
    rounds,
    scenarios: reports.map((r) => ({
      scenario: r.scenario,
      observedCeiling: r.observedCeiling,
      brokenAtVu: r.brokenAt && r.brokenAt.vus,
      lastOkVu: r.lastOkBelowThreshold && r.lastOkBelowThreshold.vus,
      conclusion: r.conclusion,
    })),
  };
  fs.writeFileSync(path.join(aggDir, 'summary.json'), JSON.stringify({ ...agg, detail: reports }, null, 2));
  const md = [
    '# CCU ceiling — toàn scenario · CongDuc payment',
    '',
    '**Nhãn:** OBSERVATION — không chấm SLA.',
    `**Ngưỡng dừng:** errorRate ≥ ${(thr * 100).toFixed(1)}%`,
    `**Rounds/bậc:** ${rounds}`,
    '',
    '| Scenario | Trần quan sát (OK dưới ngưỡng) | Gãy tại VU | Ghi chú |',
    '|---|---:|---:|---|',
  ];
  for (const r of reports) {
    md.push(
      `| ${r.scenario} | ${r.lastOkBelowThreshold ? r.lastOkBelowThreshold.vus : '—'} | ${
        r.brokenAt ? r.brokenAt.vus : 'chưa (trong max)'
      } | ${r.observedCeiling} |`
    );
  }
  md.push('', 'Chi tiết từng scenario nằm ở `ccu-ceiling-<id>-*/RESULT.md`.', '');
  fs.writeFileSync(path.join(aggDir, 'RESULT.md'), md.join('\n'));
  console.log('\n[ceiling-ALL] RESULT:', path.join(aggDir, 'RESULT.md'));
}

try {
  main();
} catch (e) {
  console.error(e && e.message ? e.message : e);
  process.exit(1);
}
