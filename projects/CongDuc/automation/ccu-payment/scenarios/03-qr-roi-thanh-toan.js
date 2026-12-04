'use strict';
const { runScenario } = require('../lib/runner');
const { createQrDonation } = require('../lib/product');
const {
  createPayWorkers,
  resolveCustCodeByDonor,
  payInvoiceOnce,
  closeWorkers,
  openSandboxSession,
} = require('../lib/sandbox');
const { enableAutopay, restoreAutopay } = require('../lib/autopay');
const { txId, uniqueAmountBase } = require('../lib/ids');

let bundle = null;
let autopaySession = null;
let autopayBefore = null;
const inventory = [];

runScenario({
  id: '03-qr-roi-thanh-toan',
  name: 'Tạo QR rồi thanh toán đúng bill (correlate custCode/intentId)',
  ccuLabel: 'OBSERVATION · QR→Pay (ceiling; bỏ chứng minh tiền vào)',
  async setup(cfg, { stepsPlan, runId, opts, settleTimeoutMs, pollIntervalMs }) {
    const { ensureProductSession } = require('../lib/product');
    await ensureProductSession(cfg);
    const maxVus = Math.max(...stepsPlan);
    bundle = await createPayWorkers(cfg, maxVus);
    const ctx = {
      cfg,
      runId,
      bundle,
      settleTimeoutMs,
      pollIntervalMs,
      browserNote: bundle.note,
      opts,
    };
    if (opts && opts.autopay) {
      autopaySession = await openSandboxSession(cfg);
      const snap = await enableAutopay(cfg, autopaySession.page);
      autopayBefore = snap.before;
      ctx.autopay = { before: snap.before, afterEnable: snap.after };
    }
    return ctx;
  },
  async worker(ctx, i, vus) {
    const w = ctx.bundle.workers[i % ctx.bundle.workers.length];
    const id = txId(ctx.cfg.prefix, i, ctx.runId, `p${vus}`);
    const amount = uniqueAmountBase(ctx.runId, i + 200);
    const qr = await createQrDonation(ctx.cfg, { amount, donorName: id, note: id });
    if (!qr.ok) {
      return {
        ok: false,
        outcome: qr.outcome || 'FAIL_SYSTEM',
        vuIndex: i,
        txId: id,
        reason: qr.reason,
        text: qr.text,
        status: qr.status,
      };
    }
    await new Promise((r) => setTimeout(r, 1000));
    const resolved = await resolveCustCodeByDonor(ctx.cfg, w, { donorName: id });
    if (!resolved.custCode) {
      return {
        ok: false,
        outcome: 'FAIL_TOOL',
        vuIndex: i,
        txId: id,
        intentId: qr.intentId,
        reason: 'Không resolve được custCode theo donorName/txId (cấm fallback amount)',
        status: 0,
      };
    }
    const pay = await payInvoiceOnce(ctx.cfg, w, {
      custCode: resolved.custCode,
      intentId: qr.intentId,
      billId: qr.billId,
    });
    const tPayOk = pay.tPayOk || Date.now();
    if (!pay.ok) {
      inventory.push({ txId: id, intentId: qr.intentId, custCode: resolved.custCode, phase: 'pay' });
      return {
        ok: false,
        outcome: pay.outcome || 'FAIL_SYSTEM',
        vuIndex: i,
        txId: id,
        intentId: qr.intentId,
        custCode: resolved.custCode,
        tPayOk,
        reason: pay.reason,
        text: pay.text,
        status: pay.status,
      };
    }

    // QA: đo trần CCU — không bắt chứng minh tiền vào (bỏ chờ Penny + L3 product).
    // Thành công = tạo QR + Pay sandbox OK.
    const outcome = 'OK';
    inventory.push({
      txId: id,
      intentId: qr.intentId,
      custCode: resolved.custCode,
      outcome,
      settleSkipped: true,
    });

    return {
      ok: true,
      outcome,
      settled: false,
      settleSkipped: true,
      vuIndex: i,
      txId: id,
      intentId: qr.intentId,
      billId: qr.billId,
      custCode: resolved.custCode,
      tPayOk,
      tSettled: null,
      status: pay.status,
      reason: 'Pay OK — bỏ chứng minh Penny/L3 theo yêu cầu đo trần',
      text: pay.text,
    };
  },
  notes(ctx, samples) {
    const payOk = samples.filter((s) => s.outcome === 'OK' || s.tPayOk).length;
    return `entry=/tiep-nhan-cong-duc confirm-transfer; correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=${payOk}; autopay=${!!(ctx.opts && ctx.opts.autopay)}`;
  },
  async cleanup() {
    return {
      mode: 'sandbox-ledger+qr-expire',
      createdCount: inventory.length,
      inventory: inventory.slice(0, 50),
      howToClean: 'QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.',
      verifiedGone: false,
    };
  },
  async teardown(ctx) {
    try {
      if (autopaySession && autopayBefore) {
        const restored = await restoreAutopay(ctx.cfg, autopaySession.page, autopayBefore);
        if (ctx) ctx.autopay = { ...(ctx.autopay || {}), restored: restored.restored };
      }
    } catch (_) {}
    if (autopaySession) {
      try {
        await autopaySession.browser.close();
      } catch (_) {}
      autopaySession = null;
    }
    try {
      require('../lib/product').clearProductSession();
    } catch (_) {}
    if (ctx && bundle) ctx.browserNote = bundle.note;
    await closeWorkers(bundle);
    bundle = null;
  },
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
