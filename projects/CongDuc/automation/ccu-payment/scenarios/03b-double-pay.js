'use strict';
/**
 * 03b — Pay hai lần cùng bill (VU thấp).
 *
 * Mặc định / khuyến nghị kiểm idempotent: --no-autopay
 *   → tắt auto-pay, Pay tay ×2, đếm Transactions == 1
 *
 * Không gắn --no-autopay: auto-pay BẬT = lần 1; Pay tay = lần 2
 *   (dễ chồng xử lý — đúng giải thích dev; không dùng để kết luận bug thu trùng)
 */
const { runScenario } = require('../lib/runner');
const {
  createPayWorkers,
  resolveCustCodeByDonor,
  payInvoiceOnce,
  closeWorkers,
  openSandboxSession,
} = require('../lib/sandbox');
const { countTransactionRowsByMarker } = require('../lib/settle');
const { createQrDonation, ensureProductSession, clearProductSession } = require('../lib/product');
const { enableAutopay, disableAutopay, restoreAutopay } = require('../lib/autopay');
const { txId, uniqueAmountBase } = require('../lib/ids');

let bundle = null;
let autopaySession = null;
let autopayBefore = null;

function wantManualDouble(opts) {
  return !!(opts && opts.argv && opts.argv.includes('--no-autopay'));
}

async function waitTxRows(cfg, session, markers, { timeoutMs, pollMs }) {
  const started = Date.now();
  let last = null;
  while (Date.now() - started < timeoutMs) {
    for (const m of markers.filter(Boolean)) {
      last = await countTransactionRowsByMarker(cfg, session, { marker: String(m) });
      if (last.count >= 1) return { hit: true, marker: m, ...last };
    }
    await new Promise((r) => setTimeout(r, pollMs));
  }
  return { hit: false, marker: null, count: last ? last.count : 0, rows: (last && last.rows) || [] };
}

runScenario({
  id: '03b-double-pay',
  name: 'Pay hai lần cùng bill (VU thấp)',
  ccuLabel: 'OBSERVATION · double-pay · --no-autopay = Pay tay×2',
  async setup(cfg, { runId, settleTimeoutMs, pollIntervalMs, opts }) {
    await ensureProductSession(cfg);
    autopaySession = await openSandboxSession(cfg);
    const manual = wantManualDouble(opts);
    let snap;
    if (manual) {
      snap = await disableAutopay(cfg, autopaySession.page);
      if (snap.after.enabled) throw new Error('ABORT 03b: cần auto-pay TẮT (--no-autopay) nhưng vẫn Bật');
    } else {
      snap = await enableAutopay(cfg, autopaySession.page);
      if (!snap.after.enabled) throw new Error('ABORT 03b: auto-pay phải BẬT nhưng Settings vẫn Tắt');
    }
    autopayBefore = snap.before;
    bundle = await createPayWorkers(cfg, 2);
    return {
      cfg,
      runId,
      bundle,
      settleTimeoutMs,
      pollIntervalMs,
      browserNote: bundle.note,
      opts,
      manualDouble: manual,
      autopay: {
        mode: manual ? 'off-manual-x2' : 'on-then-manual',
        before: snap.before,
        after: snap.after,
      },
    };
  },
  async worker(ctx, i) {
    if (i > 0) {
      return {
        ok: true,
        outcome: 'OK',
        vuIndex: i,
        reason: 'worker phụ không tạo bill — chỉ VU0 chạy double-pay',
        skipped: true,
      };
    }
    const w = ctx.bundle.workers[0];
    const id = txId(ctx.cfg.prefix, 0, ctx.runId, 'dup');
    const amount = uniqueAmountBase(ctx.runId, 999);
    const qr = await createQrDonation(ctx.cfg, { amount, donorName: id, note: id });
    if (!qr.ok) return { ok: false, outcome: 'FAIL_SYSTEM', reason: qr.reason, vuIndex: 0 };

    await new Promise((r) => setTimeout(r, 500));
    const resolved = await resolveCustCodeByDonor(ctx.cfg, w, { donorName: id });
    if (!resolved.custCode) {
      return {
        ok: false,
        outcome: 'FAIL_TOOL',
        vuIndex: 0,
        txId: id,
        intentId: qr.intentId,
        reason: 'no custCode',
      };
    }

    let pay1 = { ok: false };
    let pay2 = { ok: false };

    if (ctx.manualDouble) {
      // Auto-pay TẮT: Pay tay lần 1 + lần 2
      pay1 = await payInvoiceOnce(ctx.cfg, w, {
        custCode: resolved.custCode,
        intentId: qr.intentId,
        billId: qr.billId,
      });
      if (!pay1.ok) {
        return {
          ok: false,
          outcome: pay1.outcome || 'FAIL_SYSTEM',
          vuIndex: 0,
          txId: id,
          intentId: qr.intentId,
          custCode: resolved.custCode,
          pay1: false,
          pay2: false,
          reason: pay1.reason || 'Pay tay lần 1 thất bại',
          text: pay1.text,
        };
      }
      pay2 = await payInvoiceOnce(ctx.cfg, w, {
        custCode: resolved.custCode,
        intentId: qr.intentId,
        billId: qr.billId,
      });
    } else {
      // Auto-pay BẬT: lần 1 = chờ TX; lần 2 = Pay tay
      const first = await waitTxRows(ctx.cfg, w, [resolved.custCode, qr.code, id], {
        timeoutMs: ctx.settleTimeoutMs || 30000,
        pollMs: ctx.pollIntervalMs || 2000,
      });
      if (!first.hit) {
        return {
          ok: false,
          outcome: 'TIMEOUT',
          vuIndex: 0,
          txId: id,
          intentId: qr.intentId,
          custCode: resolved.custCode,
          pay1: false,
          pay2: false,
          reason: 'Auto-pay lần 1: chưa thấy dòng Transactions',
        };
      }
      pay1 = { ok: true };
      pay2 = await payInvoiceOnce(ctx.cfg, w, {
        custCode: resolved.custCode,
        intentId: qr.intentId,
        billId: qr.billId,
      });
    }

    await new Promise((r) => setTimeout(r, 800));
    const after = await countTransactionRowsByMarker(ctx.cfg, w, { marker: resolved.custCode });
    const txCount = after.count;

    if (txCount === 0) {
      return {
        ok: false,
        outcome: 'FAIL_SYSTEM',
        vuIndex: 0,
        txId: id,
        intentId: qr.intentId,
        custCode: resolved.custCode,
        pay1: !!pay1.ok,
        pay2: !!pay2.ok,
        txRowCount: 0,
        mode: ctx.manualDouble ? 'manual-x2' : 'autopay+manual',
        reason: 'Transactions không có dòng custCode sau double-pay',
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
        pay1: !!pay1.ok,
        pay2: !!pay2.ok,
        txRowCount: txCount,
        mode: ctx.manualDouble ? 'manual-x2' : 'autopay+manual',
        reason: `Thu trùng: Transactions có ${txCount} dòng cho cùng custCode (kỳ vọng 1)`,
        text: (after.rows || []).join(' | ').slice(0, 400),
      };
    }
    return {
      ok: true,
      outcome: 'OK',
      vuIndex: 0,
      txId: id,
      intentId: qr.intentId,
      custCode: resolved.custCode,
      pay1: !!pay1.ok,
      pay2: !!pay2.ok,
      pay2Note: pay2.ok ? 'Pay lần 2 cũng OK (UI)' : pay2.reason || 'Pay lần 2 không OK (có thể đã paid)',
      txRowCount: 1,
      mode: ctx.manualDouble ? 'manual-x2' : 'autopay+manual',
      text: (after.rows && after.rows[0]) || '',
    };
  },
  notes(ctx) {
    return `Double-pay mode=${ctx.manualDouble ? 'Pay tay×2 (--no-autopay)' : 'auto-pay+Pay tay'}; assert txRowCount==1. ${ctx.browserNote || ''}`;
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
