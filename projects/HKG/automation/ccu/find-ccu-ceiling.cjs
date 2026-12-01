'use strict';
/**
 * Ramp CCU theo bậc đến khi errorRate > ngưỡng (mặc định 3%).
 *
 *   node find-ccu-ceiling.cjs --scenario 02-vao-phong --run
 *   node find-ccu-ceiling.cjs --scenario 02-vao-phong --run --from 180 --step 30 --max 400 --threshold 0.03
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { loadConfig } = require('./lib/config');

function arg(name, fb) {
  const i = process.argv.indexOf(name);
  if (i < 0) return fb;
  return process.argv[i + 1];
}

function main() {
  if (!process.argv.includes('--run')) {
    console.log('Thêm --run để bắn tải. Ví dụ: node find-ccu-ceiling.cjs --scenario 02-vao-phong --run');
    process.exit(0);
  }

  const scenario = arg('--scenario', '02-vao-phong');
  const from = Number(arg('--from', '180')) || 180;
  const step = Number(arg('--step', '30')) || 30;
  const max = Number(arg('--max', '450')) || 450;
  const threshold = Number(arg('--threshold', '0.03'));
  const thr = Number.isFinite(threshold) ? threshold : 0.03;

  const cfg = loadConfig();
  if ((cfg.userCount || 0) < max) {
    console.error(`[ceiling] config.userCount=${cfg.userCount} < max=${max}. Hãy tăng userCount + seed trước.`);
    process.exit(2);
  }

  const st = spawnSync(process.execPath, [path.join(__dirname, 'selftest.cjs')], { cwd: __dirname, stdio: 'inherit' });
  if (st.status) process.exit(st.status || 2);

  const script = path.join(__dirname, 'scenarios', scenario.endsWith('.js') ? scenario : scenario + '.js');
  if (!fs.existsSync(script)) {
    console.error('Không có scenario:', script);
    process.exit(2);
  }

  const log = [];
  let broken = null;

  for (let vus = from; vus <= max; vus += step) {
    console.log(`\n========== CCU ceiling VU=${vus} · stop if errorRate>${(thr * 100).toFixed(1)}% ==========`);
    const r = spawnSync(process.execPath, [script, '--run', '--vus', String(vus)], {
      cwd: __dirname,
      encoding: 'utf8',
      env: process.env,
    });
    const out = `${r.stdout || ''}\n${r.stderr || ''}`;
    process.stdout.write(out);

    const m = out.match(/"outDir":\s*"([^"]+)"/);
    const row = {
      vus,
      outDir: m ? m[1].replace(/\\\\/g, '\\') : null,
      errorRate: null,
      ok: null,
      n: null,
      p95: null,
      byStatus: null,
      exit: r.status || 0,
      blocked: false,
    };
    if (row.outDir) {
      try {
        const payload = JSON.parse(fs.readFileSync(path.join(row.outDir, 'summary.json'), 'utf8'));
        const step0 = (payload.steps || [])[0] || {};
        const s = step0.summary || {};
        row.errorRate = s.errorRate;
        row.ok = s.ok;
        row.n = s.n;
        row.p95 = s.p95;
        row.byStatus = s.byStatus;
        row.blocked = !!payload.blocked;
      } catch (e) {
        console.error('[ceiling] không đọc được summary:', e.message);
      }
    }

    log.push(row);
    console.log(`[ceiling] VU=${vus} · errorRate=${row.errorRate == null ? '?' : (row.errorRate * 100).toFixed(2) + '%'} · p95=${row.p95}`);

    if (row.errorRate != null && row.errorRate > thr) {
      broken = row;
      console.log(`[ceiling] DỪNG — errorRate ${(row.errorRate * 100).toFixed(2)}% > ${(thr * 100).toFixed(1)}% tại VU=${vus}`);
      break;
    }
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outDir = path.resolve(__dirname, cfg.resultsDir || '../../results', `ccu-ceiling-${scenario}-${stamp}`);
  fs.mkdirSync(outDir, { recursive: true });
  const report = {
    scenario,
    threshold: thr,
    from,
    step,
    max,
    brokenAt: broken,
    steps: log,
    conclusion: broken
      ? `OBSERVATION — vượt ${(thr * 100).toFixed(1)}% lỗi tại VU=${broken.vus} (errorRate=${(broken.errorRate * 100).toFixed(2)}%)`
      : `OBSERVATION — tới VU=${log.length ? log[log.length - 1].vus : from} vẫn ≤ ${(thr * 100).toFixed(1)}% lỗi (chưa thấy điểm gãy trong max=${max})`,
  };
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(report, null, 2));
  const lines = [
    `# CCU ceiling — ${scenario}`,
    '',
    `**Ngưỡng dừng:** errorRate > ${(thr * 100).toFixed(1)}%`,
    `**Bậc:** ${from} → +${step} → max ${max}`,
    '',
    '| VU | ok/n | % lỗi | p95 (ms) | outDir |',
    '|---:|---:|---:|---:|---|',
  ];
  for (const s of log) {
    const er = s.errorRate == null ? '?' : (s.errorRate * 100).toFixed(2) + '%';
    lines.push(`| ${s.vus} | ${s.ok}/${s.n} | ${er} | ${s.p95 ?? ''} | \`${path.basename(s.outDir || '')}\` |`);
  }
  lines.push('', '## Kết luận', report.conclusion, '');
  fs.writeFileSync(path.join(outDir, 'RESULT.md'), lines.join('\n'));
  console.log(JSON.stringify({ outDir, conclusion: report.conclusion, brokenAt: broken && broken.vus }, null, 2));
  process.exit(0);
}

main();
