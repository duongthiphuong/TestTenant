'use strict';
const fs = require('fs');
const path = require('path');

function stamp() {
  return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
}

function ensureOut(resultsRoot, scenarioId) {
  const dir = path.join(resultsRoot, `ccu-${scenarioId}-${stamp()}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function writeReport(outDir, payload) {
  const summaryPath = path.join(outDir, 'summary.json');
  const resultPath = path.join(outDir, 'RESULT.md');
  fs.writeFileSync(summaryPath, JSON.stringify(payload, null, 2), 'utf8');

  const fp = payload.fingerprint || {};
  const lines = [];
  lines.push(`# CCU HKG — ${payload.scenarioId} · ${payload.scenarioName || ''}`);
  lines.push('');
  lines.push('**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).');
  lines.push('');
  lines.push('## Dấu vân tay môi trường');
  lines.push(`- URL: ${fp.url}`);
  lines.push(`- API origin: ${fp.apiOrigin || '(cùng UI / phát hiện lúc login)'}`);
  lines.push(`- env: ${fp.env}`);
  lines.push(`- Thời điểm: ${fp.time}`);
  lines.push(`- Tài khoản admin (alias): ${fp.adminAlias}`);
  lines.push(`- Unique identities: ${fp.uniqueIdentities}`);
  lines.push(`- Scenario: ${payload.scenarioId}`);
  lines.push(`- Label CCU: ${payload.ccuLabel}`);
  lines.push('');

  for (const step of payload.steps || []) {
    lines.push(`## Ramp VU=${step.vus}`);
    lines.push('');
    const s = step.summary || {};
    lines.push(`- n=${s.n} · ok=${s.ok} · errors=${s.errors} · errorRate=${s.errorRate == null ? 'n/a' : (s.errorRate * 100).toFixed(1) + '%'}`);
    lines.push(`- p50=${s.p50}ms · p95=${s.p95}ms · max=${s.max}ms · min=${s.min}ms`);
    lines.push(`- byStatus: \`${JSON.stringify(s.byStatus || {})}\``);
    if (step.notes) lines.push(`- Ghi chú: ${step.notes}`);
    lines.push('');
  }

  if (payload.cleanup) {
    lines.push('## Cleanup');
    lines.push('```json');
    lines.push(JSON.stringify(payload.cleanup, null, 2));
    lines.push('```');
    lines.push('');
  }

  if (payload.blocked) {
    lines.push('## BLOCKED');
    lines.push(payload.blocked);
    lines.push('');
  }

  lines.push('## Kết luận');
  lines.push(payload.conclusion || 'OBSERVATION — chỉ báo số đo.');
  lines.push('');

  fs.writeFileSync(resultPath, lines.join('\n'), 'utf8');
  return { summaryPath, resultPath, outDir };
}

module.exports = { stamp, ensureOut, writeReport };
