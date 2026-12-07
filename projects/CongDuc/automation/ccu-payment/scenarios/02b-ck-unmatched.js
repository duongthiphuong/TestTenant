'use strict';
/**
 * 02b — CK thẳng cố ý không khớp ngữ cảnh nhận → kỳ vọng Unmatched; không thu nhầm hóa đơn.
 */
const { runScenario } = require('../lib/runner');
const { createBalanceWorkers, postBalanceOnce, verifyTransactionMarker, closeWorkers } = require('../lib/sandbox');
const { waitPennyOnTransactions, checkProductThuL3 } = require('../lib/settle');
const { txId, uniqueAmountBase } = require('../lib/ids');

let bundle = null;
const inventory = [];

runScenario({
  id: '02b-ck-unmatched',
  name: 'CK thẳng cố ý không khớp → Unmatched',
  ccuLabel: 'OBSERVATION · unmatched DirectTransfer · ceilingMode=L1L2 (L3 chưa auto)',
  async setup(cfg, { stepsPlan, runId, settleTimeoutMs, pollIntervalMs }) {
    const maxVus = Math.max(...stepsPlan);
    bundle = await createBalanceWorkers(cfg, maxVus);
    return { cfg, runId, bundle, settleTimeoutMs, pollIntervalMs, browserNote: bundle.note };
  },
  async worker(ctx, i, vus) {
    const w = ctx.bundle.workers[i % ctx.bundle.workers.length];
    const id = txId(ctx.cfg.prefix, i, ctx.runId, `um${vus}`);
    const amount = uniqueAmountBase(ctx.runId, i + 500);
    // custCode giả / không thuộc hóa đơn — tăng khả năng Unmatched
    const fakeCust = `UNMATCHED${String(i).padStart(4, '0')}${ctx.runId.slice(-4)}`;
    const sub = await postBalanceOnce(ctx.cfg, w, {
      amount,
      remark: id,
      custCode: fakeCust,
    });
    const layers = { L1: false, L2: false, L3: false };
    if (!sub.ok) {
      return { ok: false, outcome: 'FAIL_SYSTEM', vuIndex: i, txId: id, layers, reason: sub.reason, text: sub.text };
    }
    const marker = sub.sandboxTxId || id;
    const l1 = await verifyTransactionMarker(ctx.cfg, w, marker);
    layers.L1 = !!l1.ok;
    const l2 = await waitPennyOnTransactions(ctx.cfg, w, {
      marker,
      timeoutMs: ctx.settleTimeoutMs || 30000,
      pollMs: ctx.pollIntervalMs || 2000,
      expectUnmatched: true,
    });
    layers.L2 = l2.state === 'UNMATCHED';
    const l3 = await checkProductThuL3(ctx.cfg, w, { marker: id });
    // L3 «không thu nhầm» chưa auto — ghi chú, không đếm vào errorRate CCU.
    layers.L3 = false;

    let outcome = 'OK';
    if (!layers.L1) outcome = 'FAIL_SYSTEM';
    else if (l2.state === 'UNEXPECTED_MATCHED') outcome = 'FAIL_SYSTEM';
    else if (l2.state === 'TIMEOUT') outcome = 'TIMEOUT';
    else if (!layers.L2) outcome = 'FAIL_SYSTEM';

    inventory.push({ txId: id, fakeCust, outcome, l2: l2.state, l3: l3.outcome || 'UNVERIFIED' });
    return {
      ok: outcome === 'OK',
      outcome,
      vuIndex: i,
      txId: id,
      layers,
      status: sub.status,
      l3Note: l3.reason || 'L3 chưa auto',
      reason:
        outcome !== 'OK'
          ? `expect Unmatched; L1=${layers.L1} L2=${l2.state}`
          : undefined,
      text: l2.snippet || sub.text,
    };
  },
  notes() {
    return 'Kỳ vọng Unmatched L1+L2; ceilingMode=L1L2 (L3 không thu nhầm chưa auto, không đếm lỗi CCU).';
  },
  async cleanup() {
    return {
      mode: 'sandbox-ledger',
      createdCount: inventory.length,
      inventory: inventory.slice(0, 40),
      verifiedGone: false,
    };
  },
  async teardown() {
    await closeWorkers(bundle);
    bundle = null;
  },
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
