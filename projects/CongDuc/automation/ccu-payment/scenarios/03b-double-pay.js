'use strict';
/**
 * 03b — Pay hai lần cùng bill (VU thấp).
 * Điều kiện: auto-pay BẬT — lần 1 = auto-pay; lần 2 = Pay tay lại cùng custCode.
 * Kỳ vọng: Transactions vẫn đúng 1 dòng / custCode.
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
const { enableAutopay, restoreAutopay } = require('../lib/autopay');
const { txId, uniqueAmountBase } = require('../lib/ids');

let bundle = null;
let autopaySession = null;
let autopayBefore = null;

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
  ccuLabel: 'OBSERVATION · auto-pay ON = lần 1; Pay tay lần 2; assert txRowCount==1',
  async setup(cfg, { runId, settleTimeoutMs, pollIntervalMs }) {
    await ensureProductSession(cfg);
    autopaySession = await openSandboxSession(cfg);
    const snap = await enableAutopay(cfg, autopaySession.page);
    autopayBefore = snap.before;
    if (!snap.after.enabled) {
      throw new Error('ABORT 03b: auto-pay phải BẬT nhưng Settings vẫn Tắt');
    }
    bundle = await createPayWorkers(cfg, 2);
    return {
      cfg,
      runId,
      bundle,
      settleTimeoutMs,
      pollIntervalMs,
      browserNote: bundle.note,
      autopay: { mode: 'on', before: snap.before, afterEnable: snap.after },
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

    await new Promise((r) => setTimeout(r, 400));
    const resolved = await resolveCustCodeByDonor(ctx.cfg, w, { donorName: id });
    const markers = [resolved.custCode, qr.code, id].filter(Boolean);

    // Lần 1: chờ auto-pay đưa dòng vào Transactions
    const first = await waitTxRows(ctx.cfg, w, markers, {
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
        custCode: resolved.custCode || null,
        pay1: false,
        pay2: false,
        txRowCount: 0,
        reason: 'Auto-pay lần 1: chưa thấy dòng Transactions',
        text: (first.rows || []).join(' | '),
      };
    }

    // Lần 2: Pay tay lại cùng bill (nếu còn nút / còn inquire được)
    let pay2 = { ok: false, reason: 'skip' };
    if (resolved.custCode) {
      pay2 = await payInvoiceOnce(ctx.cfg, w, {
        custCode: resolved.custCode,
        intentId: qr.intentId,
        billId: qr.billId,
      });
    } else {
      pay2 = { ok: false, reason: 'không có custCode để Pay lần 2' };
    }

    await new Promise((r) => setTimeout(r, 800));
    const after = await countTransactionRowsByMarker(ctx.cfg, w, {
      marker: String(resolved.custCode || first.marker),
    });
    const txCount = after.count;

    if (txCount === 0) {
      return {
        ok: false,
        outcome: 'FAIL_SYSTEM',
        vuIndex: 0,
        txId: id,
        intentId: qr.intentId,
        custCode: resolved.custCode || null,
        pay1: true,
        pay2: !!pay2.ok,
        txRowCount: 0,
        reason: 'Sau auto-pay + Pay×2: Transactions mất dòng custCode',
        text: pay2.reason || '',
      };
    }
    if (txCount > 1) {
      return {
        ok: false,
        outcome: 'FAIL_SYSTEM',
        vuIndex: 0,
        txId: id,
        intentId: qr.intentId,
        custCode: resolved.custCode || null,
        pay1: true,
        pay2: !!pay2.ok,
        txRowCount: txCount,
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
      custCode: resolved.custCode || null,
      pay1: true,
      pay2: !!pay2.ok,
      pay2Reason: pay2.ok ? undefined : pay2.reason,
      txRowCount: 1,
      text: (after.rows && after.rows[0]) || '',
    };
  },
  notes(ctx) {
    return `Double-pay: auto-pay ON (lần 1) + Pay tay lần 2; assert txRowCount==1. ${ctx.browserNote || ''}`;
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
