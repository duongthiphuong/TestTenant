'use strict';
/**
 * 04 — CCU tạo QR + thanh toán qua Penny API (FLOW-CCU-SPLIT).
 * Không dùng kiosk simulator / sandbox UI — merchant OAuth + NH RSA.
 */
const { runScenario } = require('../lib/runner');
const {
  loadPennySecrets,
  getAccessToken,
  clearTokenCache,
  runFullPaymentFlow,
} = require('../lib/penny-api');
const { txId, uniqueAmountBase } = require('../lib/ids');

runScenario({
  id: '04-api-ccu-split',
  name: 'CCU split API: tạo HĐ/QR (bắt buộc ảnh) + vấn tin + báo có + verify Paid (Penny)',
  ccuLabel: 'OBSERVATION · Penny API · bắt buộc qrImageBase64',
  skipSandboxPreflight: true,
  async setup(cfg, { runId, settleTimeoutMs, pollIntervalMs }) {
    const secrets = loadPennySecrets(cfg);
    const token = await getAccessToken(cfg, secrets);
    if (!token.ok) {
      throw new Error(
        `ABORT preflight OAuth: ${token.reason || token.text || 'token fail'} (xem Q-CONGDUC-25)`
      );
    }
    const channelMissing = ['providerId', 'merchantId', 'productId'].filter(
      (k) => !secrets[k] || /^PASTE_/i.test(String(secrets[k]))
    );
    if (channelMissing.length) {
      throw new Error(
        `ABORT preflight: thiếu ${channelMissing.join(', ')} trong .local/penny-api/secrets.json (Q-CONGDUC-25)`
      );
    }
    return {
      cfg,
      runId,
      settleTimeoutMs,
      pollIntervalMs,
      secretsMeta: {
        clientId: secrets.clientId,
        externalTenant: secrets.externalTenant,
        keyPath: secrets.keyPath,
        providerId: secrets.providerId,
        merchantId: secrets.merchantId,
        productId: secrets.productId,
      },
      browserNote: 'API-only — không mở browser / sandbox UI.',
    };
  },
  async worker(ctx, i, vus) {
    const id = txId(ctx.cfg.prefix, i, ctx.runId, `api${vus}`);
    const amount = uniqueAmountBase(ctx.runId, i + 400);
    const flow = await runFullPaymentFlow(ctx.cfg, {
      amount,
      payerName: id,
      description: id,
      billId: id.slice(0, 64),
      settleTimeoutMs: ctx.settleTimeoutMs,
      pollIntervalMs: ctx.pollIntervalMs,
    });
    return {
      ok: !!flow.ok,
      outcome: flow.outcome || (flow.ok ? 'OK' : 'FAIL_SYSTEM'),
      vuIndex: i,
      txId: id,
      ms: flow.ms,
      status: flow.status || (flow.create && flow.create.status) || 0,
      invoiceId: flow.invoiceId,
      billId: flow.billId,
      custCode: flow.custCode,
      phase: flow.phase,
      hasQrImage: !!(flow.create && flow.create.hasQrImage),
      qrImageBytes: flow.create && flow.create.qrImageBytes,
      reason: flow.reason,
      text: flow.text,
      layers: {
        L1: !!(flow.inquire && flow.inquire.ok),
        L2: !!(flow.pay && flow.pay.ok),
        L3: !!(flow.verify && flow.verify.paid),
      },
    };
  },
  async teardown() {
    clearTokenCache();
  },
  notes(ctx) {
    const m = ctx && ctx.secretsMeta;
    if (!m) return 'Penny API CCU split';
    return `Penny API · client=${m.clientId} · tenant=${m.externalTenant} · provider=${m.providerId}`;
  },
});
