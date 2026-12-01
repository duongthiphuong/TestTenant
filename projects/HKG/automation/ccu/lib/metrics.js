'use strict';

function percentile(sorted, p) {
  if (!sorted.length) return null;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

function summarizeLatencies(samples) {
  const ms = samples.map((s) => s.ms).filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
  const errors = samples.filter((s) => !s.ok).length;
  const byStatus = {};
  for (const s of samples) {
    const k = String(s.status || 0);
    byStatus[k] = (byStatus[k] || 0) + 1;
  }
  return {
    n: samples.length,
    ok: samples.length - errors,
    errors,
    errorRate: samples.length ? errors / samples.length : null,
    p50: percentile(ms, 50),
    p95: percentile(ms, 95),
    max: ms.length ? ms[ms.length - 1] : null,
    min: ms.length ? ms[0] : null,
    byStatus,
  };
}

async function timed(fn) {
  const started = Date.now();
  try {
    const r = await fn();
    const ms = Date.now() - started;
    if (r && typeof r === 'object' && 'ok' in r) {
      return { ...r, ms: r.ms != null ? r.ms : ms };
    }
    return { ok: true, status: 200, ms, result: r };
  } catch (e) {
    return { ok: false, status: 0, ms: Date.now() - started, text: String(e && e.message ? e.message : e).slice(0, 300) };
  }
}

async function runConcurrent(items, worker) {
  return Promise.all(items.map((item, i) => timed(() => worker(item, i))));
}

module.exports = { percentile, summarizeLatencies, timed, runConcurrent };
