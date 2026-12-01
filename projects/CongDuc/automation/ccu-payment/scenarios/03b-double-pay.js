'use strict';
/**
 * Nhánh nhỏ (VU thấp, không ramp): Pay hai lần cùng bill — kỳ vọng chỉ settle một lần hữu ích.
 */
const { runScenario } = require('../lib/runner');
const {
  createPayWorkers,
  resolveCustCodeByDonor,
  payInvoiceOnce,
  closeWorkers,
} = require('../lib/sandbox');
const { waitPennyOnTransactions } = require('../lib/settle');
const { createQrDonation } = require('../lib/product');
const { txId, uniqueAmountBase } = require('../lib/ids');

let bundle = null;

runScenario({
  id: '03b-double-pay',
  name: 'Pay hai lần cùng bill (VU thấp)',
  ccuLabel: 'OBSERVATION · idempotent settle',
  async setup(cfg, { runId, settleTimeoutMs, pollIntervalMs }) {
    bundle = await createPayWorkers(cfg, 2);
    return { cfg, runId, bundle, settleTimeoutMs, pollIntervalMs, browserNote: bundle.note };
  },
  async worker(ctx, i) {
    if (i > 0) {
      return { ok: true, outcome: 'OK', vuIndex: i, reason: 'worker phụ không tạo bill — chỉ VU0 chạy double-pay', skipped: true };
    }
    const w = ctx.bundle.workers[0];
    const id = txId(ctx.cfg.prefix, 0, ctx.runId, 'dup');
    const amount = uniqueAmountBase(ctx.runId, 999);
    const qr = await createQrDonation(ctx.cfg, { amount, donorName: id, note: id });
    if (!qr.ok) return { ok: false, outcome: 'FAIL_SYSTEM', reason: qr.reason, vuIndex: 0 };
    await new Promise((r) => setTimeout(r, 1000));
    const resolved = await resolveCustCodeByDonor(ctx.cfg, w, { donorName: id });
    if (!resolved.custCode) {
      return { ok: false, outcome: 'FAIL_TOOL', reason: 'no custCode', vuIndex: 0, intentId: qr.intentId };
    }
    const pay1 = await payInvoiceOnce(ctx.cfg, w, {
      custCode: resolved.custCode,
      intentId: qr.intentId,
      billId: qr.billId,
    });
    const pay2 = await payInvoiceOnce(ctx.cfg, w, {
      custCode: resolved.custCode,
      intentId: qr.intentId,
      billId: qr.billId,
    });
    const settled = await waitPennyOnTransactions(ctx.cfg, w, {
      marker: resolved.custCode,
      timeoutMs: ctx.settleTimeoutMs || 30000,
      pollMs: ctx.pollIntervalMs || 2000,
    });
    return {
      ok: true,
      outcome: 'UNVERIFIED',
      vuIndex: 0,
      txId: id,
      intentId: qr.intentId,
      custCode: resolved.custCode,
      pay1: pay1.ok,
      pay2: pay2.ok,
      penny: settled.state,
      reason:
        'Đã Pay×2; cần QA đếm số dòng Transactions/Penny cho custCode — chưa auto đếm «chỉ settle một lần» → UNVERIFIED',
      text: settled.snippet,
    };
  },
  notes() {
    return 'Chạy tách khỏi ramp; mặc định smoke VU thấp.';
  },
  async cleanup() {
    return { mode: 'manual-review', verifiedGone: false };
  },
  async teardown() {
    await closeWorkers(bundle);
    bundle = null;
  },
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
