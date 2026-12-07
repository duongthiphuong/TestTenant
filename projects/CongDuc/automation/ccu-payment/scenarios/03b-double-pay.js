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
const { waitPennyOnTransactions, countTransactionRowsByMarker } = require('../lib/settle');
const { createQrDonation, ensureProductSession, clearProductSession } = require('../lib/product');
const { openSandboxSession } = require('../lib/sandbox');
const { disableAutopay, restoreAutopay } = require('../lib/autopay');
const { txId, uniqueAmountBase } = require('../lib/ids');

let bundle = null;
let autopaySession = null;
let autopayBefore = null;

runScenario({
  id: '03b-double-pay',
  name: 'Pay hai lần cùng bill (VU thấp)',
  ccuLabel: 'OBSERVATION · idempotent settle · assert đếm dòng Transactions = 1 sau Pay×2',
  async setup(cfg, { runId, settleTimeoutMs, pollIntervalMs }) {
    await ensureProductSession(cfg);
    autopaySession = await openSandboxSession(cfg);
    const snap = await disableAutopay(cfg, autopaySession.page);
    autopayBefore = snap.before;
    bundle = await createPayWorkers(cfg, 2);
    return {
      cfg,
      runId,
      bundle,
      settleTimeoutMs,
      pollIntervalMs,
      browserNote: bundle.note,
      autopay: { before: snap.before, afterDisable: snap.after },
    };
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
    }).catch(() => ({ ok: false, state: 'SKIP', snippet: '' }));

    // Đếm dòng Transactions theo custCode — kỳ vọng đúng 1 sau Pay×2.
    await new Promise((r) => setTimeout(r, 800));
    const counted = await countTransactionRowsByMarker(ctx.cfg, w, { marker: resolved.custCode });
    const txCount = counted.count;

    if (!pay1.ok) {
      return {
        ok: false,
        outcome: pay1.outcome || 'FAIL_SYSTEM',
        vuIndex: 0,
        txId: id,
        intentId: qr.intentId,
        custCode: resolved.custCode,
        pay1: false,
        pay2: !!pay2.ok,
        penny: settled.state,
        txRowCount: txCount,
        reason: pay1.reason || 'Pay lần 1 thất bại',
        text: (counted.rows && counted.rows[0]) || settled.snippet || pay1.text,
      };
    }
    if (txCount === 0) {
      return {
        ok: false,
        outcome: 'FAIL_SYSTEM',
        vuIndex: 0,
        txId: id,
        intentId: qr.intentId,
        custCode: resolved.custCode,
        pay1: true,
        pay2: !!pay2.ok,
        penny: settled.state,
        txRowCount: 0,
        reason: 'Pay×2 xong nhưng Transactions không có dòng custCode',
        text: settled.snippet,
      };
    }
    if (txCount > 1) {
      return {
        ok: false,
        outcome: 'FAIL_SYSTEM',
        vuIndex: 0,
        txId: id,
        intentId: qr.intentId,
        custCode: resolved.custCode,
        pay1: true,
        pay2: !!pay2.ok,
        penny: settled.state,
        txRowCount: txCount,
        reason: `Thu trùng: Transactions có ${txCount} dòng cho cùng custCode (kỳ vọng 1)`,
        text: (counted.rows || []).join(' | ').slice(0, 400),
      };
    }
    return {
      ok: true,
      outcome: 'OK',
      vuIndex: 0,
      txId: id,
      intentId: qr.intentId,
      custCode: resolved.custCode,
      pay1: true,
      pay2: !!pay2.ok,
      penny: settled.state,
      txRowCount: 1,
      reason: undefined,
      text: (counted.rows && counted.rows[0]) || settled.snippet,
    };
  },
  notes(ctx) {
    return `Double-pay VU thấp; autopay tắt; assert txRowCount==1 theo custCode. ${ctx.browserNote || ''}`;
  },
  async cleanup() {
    return { mode: 'manual-review', verifiedGone: false };
  },
  async teardown(ctx) {
    try {
      if (autopaySession && autopayBefore) {
        await restoreAutopay(ctx.cfg, autopaySession.page, autopayBefore);
      }
    } catch (_) {}
    if (autopaySession && autopaySession.browser) {
      try {
        await autopaySession.browser.close();
      } catch (_) {}
    }
    autopaySession = null;
    await closeWorkers(bundle);
    bundle = null;
    clearProductSession();
  },
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
