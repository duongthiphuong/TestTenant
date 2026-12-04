'use strict';
const { runScenario } = require('../lib/runner');
const { createQrDonation } = require('../lib/product');
const { txId, uniqueAmountBase } = require('../lib/ids');

const created = [];

runScenario({
  id: '01-qr-cong-duc',
  name: 'Tạo QR chuyển khoản qua bàn tiếp nhận — product-QC',
  ccuLabel: 'OBSERVATION · confirm-transfer bàn tiếp nhận · chưa phải đã chuyển tiền',
  async setup(cfg, { runId }) {
    const { ensureProductSession } = require('../lib/product');
    await ensureProductSession(cfg);
    return { cfg, runId, created };
  },
  async worker(ctx, i, vus) {
    const id = txId(ctx.cfg.prefix, i, ctx.runId, `r${vus}`);
    const amount = uniqueAmountBase(ctx.runId, i);
    const r = await createQrDonation(ctx.cfg, {
      amount,
      donorName: id,
      note: id,
    });
    const row = {
      ...r,
      vuIndex: i,
      txId: id,
      ok: !!r.ok,
      outcome: r.outcome || (r.ok ? 'OK' : 'FAIL_SYSTEM'),
    };
    if (r.intentId) created.push(r.intentId);
    if (r.billId) created.push('bill:' + r.billId);
    return row;
  },
  notes(ctx, samples) {
    const ids = samples.map((s) => s.intentId).filter(Boolean);
    const uniq = new Set(ids);
    const dup = ids.length - uniq.size;
    const path = ctx.cfg.confirmTransferPath || ctx.cfg.qrCreatePath;
    return `POST ${path} entry=${ctx.cfg.entryPath}; uniqueIntentCheck dup=${dup}; sample=${ids.slice(0, 3).join(',') || '(none)'}`;
  },
  async cleanup(ctx, payload) {
    const { clearProductSession } = require('../lib/product');
    clearProductSession();
    const onlyIntents = created.filter((x) => !String(x).startsWith('bill:'));
    const uniq = new Set(onlyIntents);
    return {
      mode: 'list-only',
      reason: 'Không có API xóa bill/QR — để hết hạn UI (~15 phút). Entry: bàn tiếp nhận.',
      createdCount: onlyIntents.length,
      uniqueIntentIds: uniq.size,
      duplicateIntentIds: onlyIntents.length - uniq.size,
      intentIds: [...uniq].slice(0, 50),
      verifiedGone: false,
    };
  },
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
