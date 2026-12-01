'use strict';

async function createQrDonation(cfg, { amount, donorName, note } = {}) {
  const url = cfg.baseUrl + (cfg.qrCreatePath || '/cong-duc-online/create');
  const wantAmount = amount != null ? amount : cfg.amountVnd || 10000;
  const body = {
    amount: wantAmount,
    donorName: donorName || cfg.prefix || 'QA-AUTOTEST-PAY-CCU',
    donorPlace: '',
    isPublic: false,
    note: note || cfg.prefix || 'QA-AUTOTEST-PAY-CCU',
  };
  let res;
  let text = '';
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
    });
    text = await res.text();
  } catch (e) {
    return {
      ok: false,
      outcome: 'FAIL_ENV',
      status: 0,
      reason: String(e.message || e).slice(0, 200),
      text: String(e.message || e).slice(0, 200),
    };
  }
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (_) {}
  const intentId = json && (json.intentId || json.billId);
  const billId = json && json.billId;
  const hasQr = !!(json && json.qrImageBase64);
  const expireAt = json && json.expireAt;
  const gotAmount = json && json.amount != null ? Number(json.amount) : null;
  const amountOk = gotAmount === Number(wantAmount);
  const ok =
    res.status >= 200 &&
    res.status < 300 &&
    !!intentId &&
    !!billId &&
    hasQr &&
    !!expireAt &&
    amountOk;

  return {
    ok,
    outcome: ok ? 'OK' : res.status >= 500 ? 'FAIL_SYSTEM' : 'FAIL_SYSTEM',
    status: res.status,
    intentId,
    billId,
    amount: gotAmount,
    expectedAmount: wantAmount,
    expireAt,
    hasQr,
    reason: ok
      ? undefined
      : `create invalid: status=${res.status} intent=${!!intentId} bill=${!!billId} qr=${hasQr} expire=${!!expireAt} amountOk=${amountOk}`,
    text: text.slice(0, 200),
  };
}

module.exports = { createQrDonation };
