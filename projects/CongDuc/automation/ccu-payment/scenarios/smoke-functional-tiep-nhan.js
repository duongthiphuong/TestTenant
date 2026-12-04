'use strict';
/**
 * Phase A — smoke chức năng bàn tiếp nhận (A1–A4).
 * Không đi qua cổng approvedWindow (chức năng, không bắn tải).
 *
 *   node scenarios/smoke-functional-tiep-nhan.js
 */
const fs = require('fs');
const path = require('path');
const { loadConfig, loadAlias } = require('../lib/config');
const { assertSandboxClient } = require('../lib/preflight');
const { createQrDonation, clearProductSession } = require('../lib/product');
const {
  openSandboxSession,
  payInvoiceOnce,
  resolveCustCodeByDonor,
  postBalanceOnce,
  verifyTransactionMarker,
} = require('../lib/sandbox');
const {
  snapshotAutopay,
  disableAutopay,
  enableAutopay,
  restoreAutopay,
} = require('../lib/autopay');
const { txId, uniqueAmountBase, newRunId } = require('../lib/ids');
const { ensureOut } = require('../lib/report');

async function main() {
  const cfg = loadConfig();
  const runId = newRunId();
  const outDir = ensureOut(cfg.resultsRoot, 'smoke-functional-tiep-nhan');
  const cases = [];
  let session = null;
  let autopayBefore = null;

  const fingerprint = {
    productUrl: cfg.baseUrl,
    entryPath: cfg.entryPath,
    sandboxUrl: cfg.sandboxUrl,
    env: cfg.env,
    adminAlias: cfg.adminAlias,
    sandboxAlias: cfg.sandboxAlias,
    time: new Date().toISOString(),
    runId,
    label: 'OBSERVATION · smoke chức năng bàn tiếp nhận',
  };

  try {
    loadAlias(cfg, cfg.adminAlias);
    loadAlias(cfg, cfg.sandboxAlias);
    await assertSandboxClient(cfg);
    fingerprint.sandboxClient = cfg.sandboxClientName;
    fingerprint.sandboxClientId = cfg.sandboxClientId;

    session = await openSandboxSession(cfg);
    autopayBefore = await snapshotAutopay(cfg, session.page);

    // A1 — tạo lệnh thu, auto-pay TẮT
    await disableAutopay(cfg, session.page);
    clearProductSession();
    const id1 = txId(cfg.prefix, 1, runId, 'A1');
    const a1 = await createQrDonation(cfg, {
      amount: uniqueAmountBase(runId, 1),
      donorName: id1,
      note: id1,
    });
    cases.push({
      id: 'A1',
      name: 'Tạo lệnh thu bàn tiếp nhận (auto-pay tắt)',
      ok: !!a1.ok,
      outcome: a1.ok ? 'OK' : a1.outcome || 'FAIL_SYSTEM',
      intentId: a1.intentId,
      billId: a1.billId,
      code: a1.code,
      hasQr: a1.hasQr,
      reason: a1.reason,
      note: 'Chưa gọi là đã chuyển tiền',
    });
    if (!a1.ok) throw new Error('A1 FAIL — dừng, không vào A2–A4: ' + (a1.reason || a1.status));

    // A2 — Pay tay đúng bill
    await session.page.waitForTimeout(1500);
    let resolved = await resolveCustCodeByDonor(cfg, session, { donorName: id1 });
    if (!resolved.custCode) {
      resolved = await resolveCustCodeByDonor(cfg, session, {
        donorName: a1.code || a1.transferContent || id1,
      });
    }
    const pay = await payInvoiceOnce(cfg, session, {
      custCode: resolved.custCode,
      intentId: a1.intentId,
      billId: a1.billId,
    });
    cases.push({
      id: 'A2',
      name: 'Pay đúng bill (custCode) — auto tắt',
      ok: !!pay.ok,
      outcome: pay.ok ? 'OK' : pay.outcome || 'FAIL_SYSTEM',
      custCode: resolved.custCode || pay.custCode,
      intentId: a1.intentId,
      reason: pay.reason,
      text: (pay.text || '').slice(0, 160),
    });

    // A3 — happy auto-pay
    await enableAutopay(cfg, session.page);
    const id3 = txId(cfg.prefix, 3, runId, 'A3');
    const a3 = await createQrDonation(cfg, {
      amount: uniqueAmountBase(runId, 3),
      donorName: id3,
      note: id3,
    });
    let a3PayObserved = false;
    let a3Detail = '';
    if (a3.ok) {
      await session.page.waitForTimeout(5000);
      const r3 = await resolveCustCodeByDonor(cfg, session, { donorName: id3 });
      if (r3.custCode) {
        await session.page.goto(`${cfg.sandboxUrl}/Transactions?clientId=${cfg.sandboxClientId}`, {
          waitUntil: 'domcontentloaded',
          timeout: 30000,
        });
        const body = await session.page.locator('body').innerText();
        a3PayObserved = new RegExp(r3.custCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(body);
        a3Detail = a3PayObserved
          ? 'Thấy custCode trên Transactions sau ~5s auto-pay'
          : 'Chưa thấy custCode trên Transactions — có thể auto-pay chậm hoặc Pay tay cần thêm';
      } else {
        a3Detail = 'Không resolve custCode sau create (auto-pay có thể đã nuốt bill khỏi list Pay)';
        // vẫn coi create OK; quan sát Transactions theo intent fragment
        await session.page.goto(`${cfg.sandboxUrl}/Transactions?clientId=${cfg.sandboxClientId}`, {
          waitUntil: 'domcontentloaded',
          timeout: 30000,
        });
        const body = await session.page.locator('body').innerText();
        const frag = String(a3.intentId || '').replace(/^cd-/i, '').slice(0, 8);
        a3PayObserved = frag ? body.toLowerCase().includes(frag.toLowerCase()) : false;
      }
    }
    cases.push({
      id: 'A3',
      name: 'Happy auto-pay sau confirm-transfer',
      ok: !!a3.ok,
      outcome: a3.ok ? (a3PayObserved ? 'OK' : 'UNVERIFIED') : a3.outcome || 'FAIL_SYSTEM',
      intentId: a3.intentId,
      code: a3.code,
      hasQr: a3.hasQr,
      payObserved: a3PayObserved,
      reason: a3.reason || a3Detail,
    });

    // A4 — CK thẳng STK
    const id4 = txId(cfg.prefix, 4, runId, 'A4');
    const amount4 = uniqueAmountBase(runId, 4);
    const bal = await postBalanceOnce(cfg, session, {
      amount: amount4,
      remark: id4,
      custCode: '',
    });
    let l1 = { ok: false };
    if (bal.ok) {
      l1 = await verifyTransactionMarker(cfg, session, id4);
    }
    cases.push({
      id: 'A4',
      name: 'CK thẳng STK (Balance)',
      ok: !!bal.ok,
      outcome: bal.ok ? (l1.ok ? 'OK' : 'UNVERIFIED') : bal.outcome || 'FAIL_SYSTEM',
      l1: l1.ok,
      l3: 'UNVERIFIED',
      sandboxTxId: bal.sandboxTxId,
      reason: bal.reason || (l1.ok ? undefined : 'L1 marker chưa thấy / L3 product không auto verify'),
      text: (bal.text || '').slice(0, 160),
    });
  } catch (e) {
    cases.push({
      id: 'ABORT',
      ok: false,
      outcome: 'FAIL_ENV',
      reason: String(e.message || e),
    });
  } finally {
    try {
      if (session && autopayBefore) {
        await restoreAutopay(cfg, session.page, autopayBefore);
        cases.push({
          id: 'RESTORE-AUTOPAY',
          ok: true,
          outcome: 'OK',
          restoredTo: autopayBefore.enabled ? 'Bật' : 'Tắt',
        });
      }
    } catch (e) {
      cases.push({
        id: 'RESTORE-AUTOPAY',
        ok: false,
        outcome: 'FAIL_TOOL',
        reason: String(e.message || e),
      });
    }
    if (session && session.browser) {
      try {
        await session.browser.close();
      } catch (_) {}
    }
    clearProductSession();
  }

  const blocked = cases.some((c) => c.id === 'ABORT' || (c.id === 'A1' && !c.ok));
  const summary = {
    fingerprint,
    cases,
    blocked,
    conclusion: blocked
      ? 'BLOCKED/FAIL_ENV — không vào CCU ramp.'
      : 'OBSERVATION smoke chức năng xong — có thể vào CCU nếu cửa sổ tải mở.',
  };
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  const md = [
    '# Smoke chức năng — bàn tiếp nhận công đức',
    '',
    '**Nhãn:** OBSERVATION',
    '',
    '## Dấu vân tay',
    '',
    `- Product: ${fingerprint.productUrl}`,
    `- Entry: ${fingerprint.entryPath}`,
    `- Sandbox: ${fingerprint.sandboxUrl}`,
    `- Client: ${fingerprint.sandboxClient} (${fingerprint.sandboxClientId})`,
    `- Alias: ${fingerprint.adminAlias} / ${fingerprint.sandboxAlias}`,
    `- Time: ${fingerprint.time}`,
    `- runId: ${fingerprint.runId}`,
    '',
    '## Cases',
    '',
    '| ID | Tên | outcome | ok | chi tiết |',
    '|---|---|---|---|---|',
    ...cases.map(
      (c) =>
        `| ${c.id} | ${c.name || ''} | ${c.outcome} | ${c.ok} | ${(c.reason || c.intentId || c.custCode || '').toString().slice(0, 120)} |`
    ),
    '',
    `## Kết luận`,
    '',
    summary.conclusion,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(outDir, 'RESULT.md'), md, 'utf8');
  console.log(md);
  console.log('Wrote', outDir);
  if (blocked) process.exit(2);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
