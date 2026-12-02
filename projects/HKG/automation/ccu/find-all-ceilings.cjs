'use strict';
/**
 * Ceiling VU lần lượt cho các scenario còn thiếu (bỏ 02 nếu đã có).
 *
 *   node find-all-ceilings.cjs --run
 *   node find-all-ceilings.cjs --run --from 180 --step 30 --max 300 --threshold 0.03
 *   node find-all-ceilings.cjs --run --skip 02-vao-phong
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { loadConfig } = require('./lib/config');

const ALL = [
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

function main() {
  if (!process.argv.includes('--run')) {
    console.log('Thêm --run. Ví dụ: node find-all-ceilings.cjs --run --from 180 --skip 02-vao-phong');
    process.exit(0);
  }

  const from = arg('--from', '180');
  const step = arg('--step', '30');
  const max = arg('--max', '300');
  const threshold = arg('--threshold', '0.03');
  const skipRaw = arg('--skip', '02-vao-phong') || '';
  const skip = new Set(
    skipRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );

  const list = ALL.filter((id) => {
    if (skip.has(id)) return false;
    if ([...skip].some((s) => id.startsWith(s) || id.includes(s))) return false;
    return true;
  });

  const cfg = loadConfig();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outDir = path.resolve(__dirname, cfg.resultsDir || '../../results', `ccu-ceiling-all-${stamp}`);
  fs.mkdirSync(outDir, { recursive: true });

  const rows = [];
  for (const scenario of list) {
    console.log(`\n#################### ALL-CEILING · ${scenario} ####################`);
    const r = spawnSync(
      process.execPath,
      [
        path.join(__dirname, 'find-ccu-ceiling.cjs'),
        '--run',
        '--scenario',
        scenario,
        '--from',
        String(from),
        '--step',
        String(step),
        '--max',
        String(max),
        '--threshold',
        String(threshold),
      ],
      { cwd: __dirname, encoding: 'utf8', env: process.env, timeout: 0 }
    );
    const out = `${r.stdout || ''}\n${r.stderr || ''}`;
    process.stdout.write(out);

    // Lấy outDir cuối cùng chứa ccu-ceiling-* (mỗi bậc VU cũng in outDir scenario).
    let ceilingDir = null;
    const outDirs = [...out.matchAll(/"outDir":\s*"([^"]+)"/g)].map((m) =>
      m[1].replace(/\\\\/g, '\\')
    );
    ceilingDir =
      [...outDirs].reverse().find((d) => /ccu-ceiling-/i.test(d)) ||
      (outDirs.length ? outDirs[outDirs.length - 1] : null);

    let summary = null;
    if (ceilingDir && fs.existsSync(path.join(ceilingDir, 'summary.json'))) {
      summary = JSON.parse(fs.readFileSync(path.join(ceilingDir, 'summary.json'), 'utf8'));
    }

    const steps = (summary && summary.steps) || [];
    const broken = summary && summary.brokenAt;
    const brokenVus =
      broken == null ? null : typeof broken === 'number' ? broken : broken.vus != null ? broken.vus : null;
    const lastOk = [...steps]
      .reverse()
      .find((s) => s.errorRate != null && !s.blocked && s.errorRate <= Number(threshold));

    rows.push({
      scenario,
      exit: r.status || 0,
      ceilingDir,
      conclusion: summary ? summary.conclusion : 'không đọc được summary',
      lastOkVus: lastOk ? lastOk.vus : null,
      brokenVus,
      steps,
    });
  }

  const report = {
    fingerprint: {
      url: cfg.baseUrl,
      env: cfg.env,
      time: new Date().toISOString(),
      from: Number(from),
      step: Number(step),
      max: Number(max),
      threshold: Number(threshold),
      skipped: [...skip],
      pool: cfg.userCount,
    },
    rows,
  };
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(report, null, 2));

  const lines = [
    `# Báo cáo CCU HKG — ceiling toàn bộ kịch bản — ${stamp.slice(0, 10)}`,
    '',
    '**Nhãn:** OBSERVATION — ngưỡng 3% lỗi chỉ là điều kiện dừng đo, không phải SLA sản phẩm.',
    `**Ramp:** VU ${from} → +${step} → max ${max} · dừng khi errorRate > ${(Number(threshold) * 100).toFixed(1)}%`,
    `**Bỏ qua:** ${[...skip].join(', ') || '(không)'}`,
    `**Pool:** ${cfg.userCount} danh tính · env \`${cfg.env}\` · ${cfg.baseUrl}`,
    '',
    '| Scenario | ≤3% lỗi (VU) | Gãy tại VU | Kết luận ngắn | Thư mục |',
    '|---|---:|---:|---|---|',
  ];
  for (const row of rows) {
    lines.push(
      `| ${row.scenario} | ${row.lastOkVus ?? '—'} | ${row.brokenVus ?? '—'} | ${row.conclusion} | \`${
        row.ceilingDir ? path.basename(row.ceilingDir) : ''
      }\` |`
    );
  }
  lines.push(
    '',
    '## Ghi chú',
    '- Scenario **05** đo ceiling **VU** với số phiên mặc định (`meetingCountDefault`, thường 5) — không phải trục tăng số phiên.',
    '- Scenario **02** đã có đợt 2026-12-01 (≤280 / gãy 290) nếu nằm trong danh sách bỏ qua.',
    ''
  );
  fs.writeFileSync(path.join(outDir, 'RESULT.md'), lines.join('\n'));
  // Bản đọc chính duy nhất — ghi chú trỏ về TONG-HOP-CCU.md (cập nhật tay/agent sau đợt đo).
  const tongHopPtr = path.resolve(__dirname, cfg.resultsDir || '../../results', `TONG-HOP-CCU-CEILING-ALL-${stamp.slice(0, 10)}.md`);
  fs.writeFileSync(
    tongHopPtr,
    ['# Đã gộp', '', 'Nội dung đợt này cần cập nhật vào **`TONG-HOP-CCU.md`** (bản đọc chính duy nhất).', '', ...lines].join('\n')
  );
  console.log(JSON.stringify({ outDir, tongHop: 'TONG-HOP-CCU.md', snapshot: tongHopPtr, rows: rows.map((r) => ({ scenario: r.scenario, lastOkVus: r.lastOkVus, brokenVus: r.brokenVus })) }, null, 2));
}

main();
