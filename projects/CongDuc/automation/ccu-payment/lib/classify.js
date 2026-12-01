'use strict';

const OUTCOMES = [
  'OK',
  'FAIL_SYSTEM',
  'FAIL_ENV',
  'FAIL_TOOL',
  'TIMEOUT',
  'UNVERIFIED',
  'PAY_OK_UNSETTLED',
];

function classifySample(sample = {}) {
  if (sample.outcome && OUTCOMES.includes(sample.outcome)) return sample.outcome;
  if (sample.ok === true && sample.settled === false) return 'PAY_OK_UNSETTLED';
  if (sample.ok === true) return 'OK';
  const t = `${sample.text || ''} ${sample.reason || ''} ${sample.phase || ''}`.toLowerCase();
  if (/timeout|hết thời gian|etimedout|waiting for/i.test(t)) return 'TIMEOUT';
  if (/selector|locator|playwright|page\.|navigation|unable to retrieve|net::err|econnrefused|enotfound/i.test(t)) {
    if (/econnrefused|enotfound|net::err|socket|dns/i.test(t)) return 'FAIL_ENV';
    return 'FAIL_TOOL';
  }
  if (/sandbox|client|403|502|503|gateway|network/i.test(t)) return 'FAIL_ENV';
  if (sample.unverified || /unverified|chưa tự động|l3/i.test(t)) return 'UNVERIFIED';
  return 'FAIL_SYSTEM';
}

function tallyOutcomes(samples) {
  const by = {};
  for (const o of OUTCOMES) by[o] = 0;
  const nonOk = [];
  for (const s of samples || []) {
    const o = classifySample(s);
    by[o] = (by[o] || 0) + 1;
    if (o !== 'OK') {
      nonOk.push({
        outcome: o,
        vuIndex: s.vuIndex,
        txId: s.txId,
        intentId: s.intentId,
        custCode: s.custCode,
        reason: (s.reason || s.text || '').slice(0, 240),
      });
    }
  }
  return { byOutcome: by, nonOk };
}

module.exports = { OUTCOMES, classifySample, tallyOutcomes };
