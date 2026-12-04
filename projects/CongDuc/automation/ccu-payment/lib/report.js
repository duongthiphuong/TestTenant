'use strict';
const fs = require('fs');
const path = require('path');

function stamp() {
  return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
}

function ensureOut(resultsRoot, scenarioId) {
  const dir = path.join(resultsRoot, `ccu-pay-${scenarioId}-${stamp()}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function writeReport(outDir, payload) {
  const summaryPath = path.join(outDir, 'summary.json');
  const resultPath = path.join(outDir, 'RESULT.md');
  fs.writeFileSync(summaryPath, JSON.stringify(payload, null, 2), 'utf8');

  const fp = payload.fingerprint || {};
  const lines = [];
  lines.push(`# CCU CongDuc payment — ${payload.scenarioId} · ${payload.scenarioName || ''}`);
  lines.push('');
  lines.push('**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.');
  if (payload.profile === 'spike') {
    lines.push('**Profile:** spike (1-shot đồng thời) — **không** gọi là CCU giữ tải.');
  } else {
    lines.push(`**Profile:** ${payload.profile || 'n/a'}`);
  }
  lines.push('');
  lines.push('## Dấu vân tay môi trường');
  lines.push(`- Product URL: ${fp.productUrl}`);
  if (fp.entryPath) lines.push(`- Entry: ${fp.entryPath}`);
  lines.push(`- Sandbox URL: ${fp.sandboxUrl}`);
  lines.push(`- Sandbox client: ${fp.sandboxClient}`);
  if (fp.sandboxClientId) lines.push(`- Sandbox clientId: ${fp.sandboxClientId}`);
  lines.push(`- Penny URL: ${fp.pennyUrl || '(n/a)'}`);
  lines.push(`- env: ${fp.env} (không phải prod)`);
  lines.push(`- Thời điểm: ${fp.time}`);
  lines.push(`- Thời lượng tường (ms): ${fp.wallMs != null ? fp.wallMs : '(xem steps)'}`);
  lines.push(`- VU / rounds: ${fp.vusPlan || fp.uniqueIdentities} · rounds=${fp.rounds}`);
  lines.push(`- Alias product: ${fp.adminAlias}`);
  lines.push(`- Alias sandbox: ${fp.sandboxAlias}`);
  lines.push(`- runId: ${fp.runId}`);
  lines.push(`- Scenario: ${payload.scenarioId}`);
  lines.push(`- Label: ${payload.ccuLabel}`);
  lines.push('');

  if (payload.hostMetrics) {
    lines.push('## Host generator (máy phát tải)');
    lines.push(`- CPU peak: ${payload.hostMetrics.maxCpu}% · avg: ${payload.hostMetrics.avgCpu}%`);
    lines.push(`- ${payload.hostMetrics.note}`);
    lines.push('');
  }

  if (payload.browserNote) {
    lines.push('## Browser / API');
    lines.push(payload.browserNote);
    lines.push('');
  }

  for (const step of payload.steps || []) {
    lines.push(`## ${payload.profile === 'spike' ? 'Spike' : 'Bậc'} VU=${step.vus} · rounds=${(step.rounds || []).length || 1}`);
    lines.push('');
    if (step.variance) {
      lines.push(
        `- Phương sai giữa rounds: medianVar=${step.variance.medianVariance} · errorRateVar=${step.variance.errorRateVariance}`
      );
    }
    const s = step.summary || {};
    lines.push(
      `- n=${s.n} · ok(OK)=${s.ok} · errors=${s.errors} · errorRate=${
        s.errorRate == null ? 'n/a' : (s.errorRate * 100).toFixed(1) + '%'
      }`
    );
    lines.push(
      `- median=${s.median ?? s.p50}ms · p90=${s.p90 == null ? 'n/a' : s.p90 + 'ms'} · p95=${
        s.p95 == null ? 'n/a (' + (s.p95OmittedReason || 'omitted') + ')' : s.p95 + 'ms'
      } · max=${s.max}ms`
    );
    if (s.throughputPerSec != null) lines.push(`- throughput≈${s.throughputPerSec}/s`);
    lines.push(`- byOutcome: \`${JSON.stringify(s.byOutcome || {})}\``);
    lines.push(`- byStatus: \`${JSON.stringify(s.byStatus || {})}\``);
    if (step.layers) {
      lines.push(`- Tầng: L1=${step.layers.L1} · L2=${step.layers.L2} · L3=${step.layers.L3}`);
    }
    if (step.notes) lines.push(`- Ghi chú: ${step.notes}`);
    if (s.nonOk && s.nonOk.length) {
      lines.push('- Lượt không-OK:');
      for (const row of s.nonOk) {
        lines.push(
          `  - [${row.outcome}] vu=${row.vuIndex} tx=${row.txId || '-'} intent=${row.intentId || '-'} cust=${row.custCode || '-'} · ${row.reason || ''}`
        );
      }
    }
    lines.push('');
  }

  if (payload.kneeObservation) {
    lines.push('## Quan sát knee (không phải SLA)');
    lines.push(payload.kneeObservation);
    lines.push('');
  }

  if (payload.autopay) {
    lines.push('## Auto-pay client');
    lines.push('```json');
    lines.push(JSON.stringify(payload.autopay, null, 2));
    lines.push('```');
    lines.push('');
  }

  if (payload.cleanup) {
    lines.push('## Cleanup / inventory');
    lines.push('```json');
    lines.push(JSON.stringify(payload.cleanup, null, 2));
    lines.push('```');
    lines.push('');
  }

  if (payload.blocked) {
    lines.push('## BLOCKED / ABORT');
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
