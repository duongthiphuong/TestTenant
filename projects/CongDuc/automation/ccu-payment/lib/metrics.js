'use strict';
const { classifySample, tallyOutcomes } = require('./classify');

function percentile(sorted, p) {
  if (!sorted.length) return null;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

function summarizeLatencies(samples, { wallMs } = {}) {
  const list = samples || [];
  const ms = list
    .map((s) => s.ms)
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b);
  const classified = list.map((s) => ({ ...s, outcome: classifySample(s) }));
  const okCount = classified.filter((s) => s.outcome === 'OK').length;
  const errors = classified.length - okCount;
  const byStatus = {};
  for (const s of classified) {
    const k = String(s.status || 0);
    byStatus[k] = (byStatus[k] || 0) + 1;
  }
  const { byOutcome, nonOk } = tallyOutcomes(classified);
  const n = classified.length;
  const reportP95 = n >= 20;
  const wall = wallMs != null ? wallMs : null;
  const throughput = wall && wall > 0 ? Math.round((n / (wall / 1000)) * 1000) / 1000 : null;

  return {
    n,
    ok: okCount,
    errors,
    errorRate: n ? errors / n : null,
    p50: percentile(ms, 50),
    median: percentile(ms, 50),
    p90: n >= 20 ? percentile(ms, 90) : null,
    p95: reportP95 ? percentile(ms, 95) : null,
    p95OmittedReason: reportP95 ? null : 'n<20 — không báo p95 (chỉ median + max)',
    max: ms.length ? ms[ms.length - 1] : null,
    min: ms.length ? ms[0] : null,
    byStatus,
    byOutcome,
    nonOk,
    throughputPerSec: throughput,
    wallMs: wall,
  };
}

function varianceAcrossRounds(roundSummaries) {
  const medians = (roundSummaries || []).map((r) => r.median ?? r.p50).filter((n) => Number.isFinite(n));
  const errRates = (roundSummaries || []).map((r) => r.errorRate).filter((n) => Number.isFinite(n));
  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
  const variance = (arr) => {
    if (arr.length < 2) return null;
    const m = avg(arr);
    return arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1);
  };
  return {
    rounds: roundSummaries.length,
    medianAvg: avg(medians),
    medianVariance: variance(medians),
    errorRateAvg: avg(errRates),
    errorRateVariance: variance(errRates),
  };
}

async function timed(fn) {
  const started = Date.now();
  try {
    const r = await fn();
    const ms = Date.now() - started;
    if (r && typeof r === 'object' && ('ok' in r || 'outcome' in r)) {
      return { ...r, ms: r.ms != null ? r.ms : ms };
    }
    return { ok: true, outcome: 'OK', status: 200, ms, result: r };
  } catch (e) {
    return {
      ok: false,
      outcome: 'FAIL_TOOL',
      status: 0,
      ms: Date.now() - started,
      text: String(e && e.message ? e.message : e).slice(0, 300),
      reason: String(e && e.message ? e.message : e).slice(0, 300),
    };
  }
}

async function runConcurrent(items, worker) {
  return Promise.all(items.map((item, i) => timed(() => worker(item, i))));
}

module.exports = {
  percentile,
  summarizeLatencies,
  varianceAcrossRounds,
  timed,
  runConcurrent,
};
