'use strict';
/**
 * 03 — Tạo QR rồi chờ thanh toán.
 * Mặc định: auto-pay BẬT (đúng điều kiện đo CCU sản phẩm QC).
 * Pay tay chỉ khi truyền --no-autopay.
 */
const { runScenario } = require('../lib/runner');
const { createQrDonation, ensureProductSession, clearProductSession } = require('../lib/product');
const {
  createPayWorkers,
  resolveCustCodeByDonor,
  payInvoiceOnce,
  closeWorkers,
  openSandboxSession,
} = require('../lib/sandbox');
const { enableAutopay, restoreAutopay } = require('../lib/autopay');
const { waitPennyOnTransactions, countTransactionRowsByMarker } = require('../lib/settle');
const { txId, uniqueAmountBase } = require('../lib/ids');

let bundle = null;
let autopaySession = null;
let autopayBefore = null;
const inventory = [];

function wantAutopay(opts) {
  // Mặc định BẬT. Chỉ tắt khi --no-autopay.
  if (opts && opts.argv && opts.argv.includes('--no-autopay')) return false;
  if (opts && opts.noAutopay) return false;
  return true;
}

runScenario({
  id: '03-qr-roi-thanh-toan',
  name: 'Tạo QR rồi thanh toán đúng bill (correlate custCode/intentId)',
  ccuLabel: 'OBSERVATION · QR→auto-pay (mặc định bật) · ceiling',
  async setup(cfg, { stepsPlan, runId, opts, settleTimeoutMs, pollIntervalMs }) {
    await ensureProductSession(cfg);
    const maxVus = Math.max(...stepsPlan);
    bundle = await createPayWorkers(cfg, maxVus);
    const useAutopay = wantAutopay(opts);
    const ctx = {
      cfg,
      runId,
      bundle,
      settleTimeoutMs,
      pollIntervalMs,
      browserNote: bundle.note,
      opts,
      useAutopay,
    };
    autopaySession = await openSandboxSession(cfg);
    if (useAutopay) {
      const snap = await enableAutopay(cfg, autopaySession.page);
      autopayBefore = snap.before;
      ctx.autopay = { mode: 'on', before: snap.before, afterEnable: snap.after };
      if (!snap.after.enabled) {
        throw new Error('ABORT: yêu cầu auto-pay BẬT nhưng Settings vẫn Tắt sau enableAutopay');
      }
    } else {
      const { disableAutopay } = require('../lib/autopay');
      const snap = await disableAutopay(cfg, autopaySession.page);
      autopayBefore = snap.before;
      ctx.autopay = { mode: 'off', before: snap.before, afterDisable: snap.after };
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

    // --- Nhánh auto-pay (mặc định): lấy custCode sớm (trước khi list Pay bị nuốt) → chờ Transactions ---
    if (ctx.useAutopay) {
      await new Promise((r) => setTimeout(r, 400));
      const resolved = await resolveCustCodeByDonor(ctx.cfg, w, { donorName: id });
      const markers = [resolved.custCode, qr.code, id].filter(Boolean);
      let hit = null;
      let lastCount = null;
      const timeoutMs = ctx.settleTimeoutMs || 30000;
      const pollMs = ctx.pollIntervalMs || 2000;
      const started = Date.now();
      while (Date.now() - started < timeoutMs) {
        for (const m of markers) {
          lastCount = await countTransactionRowsByMarker(ctx.cfg, w, { marker: String(m) });
          if (lastCount.count >= 1) {
            hit = { marker: m, ...lastCount };
            break;
          }
        }
        if (hit) break;
        await new Promise((r) => setTimeout(r, pollMs));
      }
      if (!hit) {
        inventory.push({ txId: id, intentId: qr.intentId, custCode: resolved.custCode, phase: 'autopay-timeout' });
        return {
          ok: false,
          outcome: 'TIMEOUT',
          vuIndex: i,
          txId: id,
          intentId: qr.intentId,
          billId: qr.billId,
          custCode: resolved.custCode || null,
          autopay: true,
          reason: `Auto-pay: hết ${timeoutMs}ms chưa thấy dòng Transactions (custCode/code/donor)`,
          text: lastCount && lastCount.rows ? lastCount.rows.join(' | ') : '',
          status: 0,
        };
      }
      inventory.push({
        txId: id,
        intentId: qr.intentId,
        custCode: resolved.custCode || hit.marker,
        outcome: 'OK',
        autopay: true,
        txRowCount: hit.count,
        marker: hit.marker,
      });
      return {
        ok: true,
        outcome: 'OK',
        vuIndex: i,
        txId: id,
        intentId: qr.intentId,
        billId: qr.billId,
        code: qr.code,
        custCode: resolved.custCode || null,
        autopay: true,
        txRowCount: hit.count,
        settleMarker: hit.marker,
        tSettled: Date.now(),
        status: 200,
        reason: undefined,
        text: (hit.rows && hit.rows[0]) || '',
      };
    }

    // --- Nhánh Pay tay (--no-autopay) ---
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
    const settled = await waitPennyOnTransactions(ctx.cfg, w, {
      marker: resolved.custCode,
      timeoutMs: ctx.settleTimeoutMs || 30000,
      pollMs: ctx.pollIntervalMs || 2000,
    });
    inventory.push({
      txId: id,
      intentId: qr.intentId,
      custCode: resolved.custCode,
      outcome: 'OK',
      autopay: false,
    });
    return {
      ok: true,
      outcome: 'OK',
      vuIndex: i,
      txId: id,
      intentId: qr.intentId,
      billId: qr.billId,
      custCode: resolved.custCode,
      tPayOk,
      tSettled: settled.ok ? Date.now() : null,
      status: pay.status,
      penny: settled.state,
      text: pay.text,
    };
  },
  notes(ctx, samples) {
    const ok = samples.filter((s) => s.outcome === 'OK').length;
    return `entry=/tiep-nhan-cong-duc; mode=${ctx.useAutopay ? 'auto-pay ON' : 'Pay tay (--no-autopay)'}; ok=${ok}/${samples.length}`;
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
      clearProductSession();
    } catch (_) {}
    if (ctx && bundle) ctx.browserNote = bundle.note;
    await closeWorkers(bundle);
    bundle = null;
  },
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
