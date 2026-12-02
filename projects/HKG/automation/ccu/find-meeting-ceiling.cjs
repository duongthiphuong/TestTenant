'use strict';
/**
 * Ramp SỐ PHIÊN (scenario 05) tới khi errorRate > ngưỡng (mặc định 3%).
 * VU cố định — tách trục «nhiều phiên» khỏi trục «nhiều người».
 *
 *   node find-meeting-ceiling.cjs --run
 *   node find-meeting-ceiling.cjs --run --vus 80 --from 40 --step 10 --max 150 --threshold 0.03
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

function peoplePerMeeting(vus, meetings) {
  if (!meetings) return null;
  const base = Math.floor(vus / meetings);
  const rem = vus % meetings;
  if (rem === 0) return String(base);
  return `${base}–${base + 1} (${rem} phiên nhận ${base + 1}, ${meetings - rem} nhận ${base})`;
}

function main() {
  if (!process.argv.includes('--run')) {
    console.log(
      'Thêm --run để bắn tải. Ví dụ: node find-meeting-ceiling.cjs --run --vus 80 --from 40 --step 10 --max 150'
    );
    process.exit(0);
  }

  const vus = Number(arg('--vus', '80')) || 80;
  const from = Number(arg('--from', '40')) || 40;
  const step = Number(arg('--step', '10')) || 10;
  const max = Number(arg('--max', '150')) || 150;
  const threshold = Number(arg('--threshold', '0.03'));
  const thr = Number.isFinite(threshold) ? threshold : 0.03;

  const cfg = loadConfig();
  if ((cfg.userCount || 0) < vus) {
    console.error(`[meeting-ceiling] config.userCount=${cfg.userCount} < vus=${vus}. Seed đủ pool trước.`);
    process.exit(2);
  }

  const st = spawnSync(process.execPath, [path.join(__dirname, 'selftest.cjs')], {
    cwd: __dirname,
    stdio: 'inherit',
  });
  if (st.status) process.exit(st.status || 2);

  const script = path.join(__dirname, 'scenarios', '05-nhieu-phien.js');
  if (!fs.existsSync(script)) {
    console.error('Không có scenario:', script);
    process.exit(2);
  }

  const log = [];
  let broken = null;

  for (let meetings = from; meetings <= max; meetings += step) {
    console.log(
      `\n========== Meeting ceiling N=${meetings} · VU=${vus} · ~${peoplePerMeeting(vus, meetings)} người/phiên · stop if errorRate>${(thr * 100).toFixed(1)}% ==========`
    );
    const r = spawnSync(
      process.execPath,
      [script, '--run', '--vus', String(vus), '--meetings', String(meetings)],
      {
        cwd: __dirname,
        encoding: 'utf8',
        env: process.env,
        // setup tạo N meeting tuần tự — bậc cao có thể > vài phút
        timeout: 0,
      }
    );
    const out = `${r.stdout || ''}\n${r.stderr || ''}`;
    process.stdout.write(out);

    const m = out.match(/"outDir":\s*"([^"]+)"/);
    const row = {
      meetings,
      vus,
      peoplePerMeeting: peoplePerMeeting(vus, meetings),
      outDir: m ? m[1].replace(/\\\\/g, '\\') : null,
      errorRate: null,
      ok: null,
      n: null,
      p95: null,
      byStatus: null,
      exit: r.status || 0,
      blocked: false,
      blockReason: null,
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
        row.blockReason = payload.blocked || null;
        row.notes = step0.notes || '';
      } catch (e) {
        console.error('[meeting-ceiling] không đọc được summary:', e.message);
      }
    }

    log.push(row);
    console.log(
      `[meeting-ceiling] N=${meetings} · VU=${vus} · errorRate=${
        row.errorRate == null ? '?' : (row.errorRate * 100).toFixed(2) + '%'
      } · p95=${row.p95}${row.blocked ? ' · BLOCKED=' + row.blockReason : ''}`
    );

    if (row.blocked) {
      broken = row;
      console.log(`[meeting-ceiling] DỪNG — BLOCKED ở N=${meetings}: ${row.blockReason}`);
      break;
    }

    if (row.errorRate != null && row.errorRate > thr) {
      broken = row;
      console.log(
        `[meeting-ceiling] DỪNG — errorRate ${(row.errorRate * 100).toFixed(2)}% > ${(thr * 100).toFixed(1)}% tại N=${meetings}`
      );
      break;
    }
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outDir = path.resolve(
    __dirname,
    cfg.resultsDir || '../../results',
    `ccu-meeting-ceiling-05-${stamp}`
  );
  fs.mkdirSync(outDir, { recursive: true });
  const lastOk = [...log].reverse().find((s) => !s.blocked && s.errorRate != null && s.errorRate <= thr);
  const report = {
    scenario: '05-nhieu-phien',
    axis: 'meetingCount',
    vusFixed: vus,
    threshold: thr,
    from,
    step,
    max,
    brokenAt: broken,
    lastOkAt: lastOk || null,
    steps: log,
    conclusion: broken
      ? broken.blocked
        ? `OBSERVATION — BLOCKED tại N=${broken.meetings} (VU=${vus}): ${broken.blockReason}`
        : `OBSERVATION — vượt ${(thr * 100).toFixed(1)}% lỗi tại N=${broken.meetings} phiên (VU=${vus}, errorRate=${(
            broken.errorRate * 100
          ).toFixed(2)}%)`
      : `OBSERVATION — tới N=${log.length ? log[log.length - 1].meetings : from} phiên @VU=${vus} vẫn ≤ ${(
          thr * 100
        ).toFixed(1)}% lỗi (chưa thấy điểm gãy trong max=${max})`,
  };
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(report, null, 2));
  const lines = [
    `# CCU meeting ceiling — 05-nhieu-phien`,
    '',
    `**Trục đo:** số phiên họp song song (VU cố định **${vus}**).`,
    `**Ngưỡng dừng:** errorRate > ${(thr * 100).toFixed(1)}% (điều kiện dừng đo, không phải SLA sản phẩm).`,
    `**Bậc:** ${from} → +${step} → max ${max}`,
    '',
    '| N phiên | VU | Người/phiên (poll) | ok/n | % lỗi | p95 (ms) | outDir |',
    '|---:|---:|---|---:|---:|---:|---|',
  ];
  for (const s of log) {
    const er = s.errorRate == null ? '?' : (s.errorRate * 100).toFixed(2) + '%';
    lines.push(
      `| ${s.meetings} | ${s.vus} | ${s.peoplePerMeeting} | ${s.ok}/${s.n} | ${er} | ${s.p95 ?? ''} | \`${path.basename(
        s.outDir || ''
      )}\` |`
    );
  }
  lines.push('', '## Kết luận', report.conclusion, '');
  if (lastOk) {
    lines.push(
      `- Bậc cao nhất ≤${(thr * 100).toFixed(1)}% lỗi: **N=${lastOk.meetings}** @VU=${vus} (~${lastOk.peoplePerMeeting} người/phiên).`
    );
  }
  if (broken && !broken.blocked) {
    lines.push(`- Bậc đầu vượt ngưỡng: **N=${broken.meetings}** (errorRate=${(broken.errorRate * 100).toFixed(2)}%).`);
  }
  lines.push('');
  fs.writeFileSync(path.join(outDir, 'RESULT.md'), lines.join('\n'));
  console.log(
    JSON.stringify(
      {
        outDir,
        conclusion: report.conclusion,
        brokenAt: broken && broken.meetings,
        lastOkAt: lastOk && lastOk.meetings,
      },
      null,
      2
    )
  );
  process.exit(0);
}

main();
