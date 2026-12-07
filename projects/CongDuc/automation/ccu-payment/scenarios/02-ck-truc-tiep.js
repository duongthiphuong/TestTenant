'use strict';
const { runScenario } = require('../lib/runner');
const { createBalanceWorkers, postBalanceOnce, verifyTransactionMarker, closeWorkers } = require('../lib/sandbox');
const { waitPennyOnTransactions, checkProductThuL3 } = require('../lib/settle');
const { txId, uniqueAmountBase } = require('../lib/ids');

let bundle = null;
const inventory = [];

runScenario({
  id: '02-ck-truc-tiep',
  name: 'CK thẳng STK (không dùng QR) — assert L1/L2/L3',
  ccuLabel: 'OBSERVATION · Balance DirectTransfer · ceilingMode=L1L2 (L3 chưa auto)',
  async setup(cfg, { stepsPlan, runId, settleTimeoutMs, pollIntervalMs }) {
    const maxVus = Math.max(...stepsPlan);
    bundle = await createBalanceWorkers(cfg, maxVus);
    return {
      cfg,
      runId,
      bundle,
      settleTimeoutMs,
      pollIntervalMs,
      browserNote: bundle.note,
    };
  },
  async worker(ctx, i, vus) {
    const workers = ctx.bundle.workers;
    const w = workers[i % workers.length];
    const id = txId(ctx.cfg.prefix, i, ctx.runId, `ck${vus}`);
    const amount = uniqueAmountBase(ctx.runId, i + 100);
    const t0 = Date.now();
    const sub = await postBalanceOnce(ctx.cfg, w, { amount, remark: id, custCode: '' });
    const layers = { L1: false, L2: false, L3: false };
    const timing = { tSubmit: sub.tSubmit || t0 };

    if (!sub.ok) {
      inventory.push({ txId: id, ok: false });
      return {
        ok: false,
        outcome: 'FAIL_SYSTEM',
        vuIndex: i,
        txId: id,
        layers,
        reason: sub.reason || sub.text,
        text: sub.text,
        status: sub.status,
      };
    }

    const marker = sub.sandboxTxId || id;
    const l1 = await verifyTransactionMarker(ctx.cfg, w, marker);
    layers.L1 = !!l1.ok;
    timing.tL1 = Date.now();

    const l2 = await waitPennyOnTransactions(ctx.cfg, w, {
      marker,
      timeoutMs: ctx.settleTimeoutMs || 30000,
      pollMs: ctx.pollIntervalMs || 2000,
      expectUnmatched: false,
    });
    layers.L2 = !!l2.ok;
    timing.tPenny = Date.now();
    timing.delaySubmitToPennyMs = l2.ok ? l2.ms : null;

    const l3 = await checkProductThuL3(ctx.cfg, w, { marker: id });
    // L3 chưa auto — ghi layers, không đếm vào errorRate CCU (ceilingMode=L1L2).
    layers.L3 = false;
    timing.tL3 = Date.now();

    let outcome = 'OK';
    if (!layers.L1) outcome = 'FAIL_SYSTEM';
    else if (!layers.L2) outcome = l2.state === 'TIMEOUT' ? 'TIMEOUT' : 'FAIL_SYSTEM';

    inventory.push({ txId: id, outcome, layers, l3: l3.outcome || 'UNVERIFIED' });
    return {
      ok: outcome === 'OK',
      outcome,
      vuIndex: i,
      txId: id,
      layers,
      timing,
      status: sub.status,
      l3Note: l3.reason || 'L3 chưa auto',
      reason:
        outcome !== 'OK'
          ? `L1=${layers.L1} L2=${layers.L2} state=${l2.state}`
          : undefined,
      text: l2.snippet || sub.text,
    };
  },
  notes(ctx) {
    return `Balance→L1→L2 Penny; ceilingMode=L1L2 (L3 chưa auto, không đếm lỗi CCU); client=${ctx.cfg.sandboxClientName}; ${ctx.browserNote || ''}`;
  },
  async cleanup() {
    return {
      mode: 'sandbox-ledger',
      reason: 'Giao dịch simulator — dò Transactions theo txId/remark prefix QA-AUTOTEST-PAY-CCU.',
      createdCount: inventory.length,
      inventory: inventory.slice(0, 40),
      verifiedGone: false,
    };
  },
  async teardown(ctx) {
    if (ctx) ctx.browserNote = bundle && bundle.note;
    await closeWorkers(bundle);
    bundle = null;
  },
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
