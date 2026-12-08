'use strict';

/**
 * Client Penny API theo FLOW-CCU-SPLIT.md — không qua simulator UI.
 * Secret/keys chỉ đọc từ .local (D-04).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const LOCAL_ROOT = path.resolve(__dirname, '../../../.local/penny-api');

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function loadPennySecrets(cfg = {}) {
  const secretsPath = cfg.pennySecretsPath
    ? path.resolve(cfg.pennySecretsPath)
    : path.join(LOCAL_ROOT, 'secrets.json');
  if (!fs.existsSync(secretsPath)) {
    throw new Error(
      `Thiếu ${secretsPath} — copy từ .local/penny-api/secrets.example.json và điền secret/keys (D-04).`
    );
  }
  const secrets = readJson(secretsPath);
  const keyRel = secrets.vtbPrivateKeyPath || 'keys/vtb-simulator-private.pem';
  const keyPath = path.isAbsolute(keyRel) ? keyRel : path.join(LOCAL_ROOT, keyRel);
  if (!fs.existsSync(keyPath)) {
    throw new Error(`Thiếu private key ngân hàng: ${keyPath}`);
  }
  return {
    ...secrets,
    secretsPath,
    vtbPrivateKeyPem: fs.readFileSync(keyPath, 'utf8'),
    keyPath,
  };
}

function signRsaSha256(payload, privateKeyPem) {
  const s = crypto.createSign('RSA-SHA256');
  s.update(String(payload), 'utf8');
  s.end();
  return s.sign(privateKeyPem, 'base64');
}

function transTimeNow() {
  // yyyyMMddHHmmss — UTC+7 gần đúng với giờ VN
  const d = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const p = (n) => String(n).padStart(2, '0');
  return (
    d.getUTCFullYear() +
    p(d.getUTCMonth() + 1) +
    p(d.getUTCDate()) +
    p(d.getUTCHours()) +
    p(d.getUTCMinutes()) +
    p(d.getUTCSeconds())
  );
}

function newBankTransId(prefix = 'QA') {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 8)}`.slice(0, 40);
}

let _tokenCache = null;

async function getAccessToken(cfg, secrets, { force = false } = {}) {
  if (
    !force &&
    _tokenCache &&
    _tokenCache.expiresAt > Date.now() + 30_000 &&
    _tokenCache.clientId === secrets.clientId
  ) {
    return _tokenCache;
  }
  const base = (cfg.pennyUrl || 'https://penny.qchub.vn').replace(/\/$/, '');
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: String(secrets.clientId || ''),
    client_secret: String(secrets.clientSecret || ''),
    scope: String(secrets.scope || 'Penny'),
  });
  const t0 = Date.now();
  let res;
  let text = '';
  try {
    res = await fetch(`${base}/connect/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
      body,
    });
    text = await res.text();
  } catch (e) {
    return {
      ok: false,
      outcome: 'FAIL_ENV',
      status: 0,
      ms: Date.now() - t0,
      reason: 'token network: ' + String(e.message || e).slice(0, 160),
      text: String(e.message || e).slice(0, 200),
    };
  }
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (_) {}
  if (!res.ok || !json || !json.access_token) {
    const err = (json && (json.error_description || json.error)) || text.slice(0, 180);
    return {
      ok: false,
      outcome: res.status === 401 || res.status === 400 ? 'BLOCKED' : 'FAIL_SYSTEM',
      status: res.status,
      ms: Date.now() - t0,
      reason: `OAuth token thất bại: ${err}`,
      text: text.slice(0, 240),
      error: json && json.error,
    };
  }
  _tokenCache = {
    ok: true,
    outcome: 'OK',
    status: res.status,
    ms: Date.now() - t0,
    accessToken: json.access_token,
    tokenType: json.token_type || 'Bearer',
    expiresIn: Number(json.expires_in) || 3600,
    expiresAt: Date.now() + (Number(json.expires_in) || 3600) * 1000,
    clientId: secrets.clientId,
    scope: json.scope,
  };
  return _tokenCache;
}

function clearTokenCache() {
  _tokenCache = null;
}

function merchantHeaders(token, secrets) {
  const tenant = secrets.externalTenant || 'congduc_qc';
  return {
    authorization: `Bearer ${token}`,
    'content-type': 'application/json',
    accept: 'application/json',
    'X-Penny-External-Tenant': tenant,
  };
}

async function createInvoice(cfg, secrets, token, opts = {}) {
  const base = (cfg.pennyUrl || 'https://penny.qchub.vn').replace(/\/$/, '');
  const amount = opts.amount != null ? Number(opts.amount) : Number(cfg.amountVnd || 10000);
  const billId = opts.billId || `QA-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const body = {
    billId,
    providerCode: opts.providerCode || 'VietinBank',
    amount,
    description: opts.description || opts.payerName || billId,
    payerName: opts.payerName || billId,
    expiresInMinutes: opts.expiresInMinutes != null ? opts.expiresInMinutes : 30,
    // Mặc định bắt buộc ảnh QR; chỉ tắt khi opts.includeQrImage === false
    includeQrImage: opts.includeQrImage !== false,
  };
  const t0 = Date.now();
  let res;
  let text = '';
  try {
    res = await fetch(`${base}/api/penny/v1/invoices`, {
      method: 'POST',
      headers: merchantHeaders(token, secrets),
      body: JSON.stringify(body),
    });
    text = await res.text();
  } catch (e) {
    return {
      ok: false,
      outcome: 'FAIL_ENV',
      status: 0,
      ms: Date.now() - t0,
      reason: 'createInvoice network: ' + String(e.message || e).slice(0, 160),
      text: String(e.message || e).slice(0, 200),
    };
  }
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (_) {}
  const status = json && (json.status || json.Status);
  const id = json && (json.id || json.Id);
  const invoiceCode = json && (json.invoiceCode || json.InvoiceCode || json.code);
  const va =
    json &&
    (json.virtualAccountNumber ||
      json.VirtualAccountNumber ||
      json.custCode ||
      json.CustCode);
  const qrPayload = json && (json.qrPayload || json.QrPayload);
  const qrImageBase64 = json && (json.qrImageBase64 || json.QrImageBase64 || json.qrImage);
  const wantImage = opts.includeQrImage !== false;
  const hasImage = !!(qrImageBase64 && String(qrImageBase64).length > 32);
  const ok =
    res.status >= 200 &&
    res.status < 300 &&
    !!id &&
    /pending/i.test(String(status || '')) &&
    !!va &&
    (!wantImage || hasImage);
  return {
    ok,
    outcome: ok ? 'OK' : res.status >= 500 ? 'FAIL_SYSTEM' : 'FAIL_SYSTEM',
    status: res.status,
    ms: Date.now() - t0,
    id,
    billId,
    invoiceCode,
    virtualAccountNumber: va,
    invoiceStatus: status,
    amount,
    qrPayload,
    qrImageBase64: hasImage ? String(qrImageBase64).slice(0, 48) + '…' : null,
    hasQrImage: hasImage,
    qrImageBytes: hasImage ? String(qrImageBase64).length : 0,
    reason: ok
      ? undefined
      : `createInvoice: HTTP ${res.status} status=${status} id=${!!id} va=${!!va} qrImage=${hasImage}`,
    text: text.slice(0, 400),
    raw: json,
  };
}

async function getInvoice(cfg, secrets, token, invoiceId) {
  const base = (cfg.pennyUrl || 'https://penny.qchub.vn').replace(/\/$/, '');
  const t0 = Date.now();
  let res;
  let text = '';
  try {
    res = await fetch(
      `${base}/api/penny/v1/invoices/${encodeURIComponent(invoiceId)}?includeQrImage=false`,
      { method: 'GET', headers: merchantHeaders(token, secrets) }
    );
    text = await res.text();
  } catch (e) {
    return {
      ok: false,
      outcome: 'FAIL_ENV',
      status: 0,
      ms: Date.now() - t0,
      reason: 'getInvoice network: ' + String(e.message || e).slice(0, 160),
      text: String(e.message || e).slice(0, 200),
    };
  }
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (_) {}
  const status = json && (json.status || json.Status);
  const paid = /paid/i.test(String(status || ''));
  const ok = res.status >= 200 && res.status < 300 && paid;
  return {
    ok,
    outcome: ok ? 'OK' : res.status >= 500 ? 'FAIL_SYSTEM' : paid ? 'OK' : 'PAY_OK_UNSETTLED',
    status: res.status,
    ms: Date.now() - t0,
    invoiceStatus: status,
    paid,
    reason: ok ? undefined : `getInvoice: HTTP ${res.status} status=${status}`,
    text: text.slice(0, 300),
    raw: json,
  };
}

function requireVtbChannelIds(secrets) {
  const missing = ['providerId', 'merchantId', 'productId'].filter(
    (k) => !secrets[k] || /^PASTE_/i.test(String(secrets[k]))
  );
  if (missing.length) {
    return {
      ok: false,
      outcome: 'BLOCKED',
      reason: `Thiếu định danh kênh VietinBank trên Penny: ${missing.join(', ')} (điền secrets.json — Q-CONGDUC-25)`,
    };
  }
  return { ok: true };
}

async function billInquiry(cfg, secrets, { custCode, transId, transTime } = {}) {
  const gate = requireVtbChannelIds(secrets);
  if (!gate.ok) return gate;
  if (!custCode) {
    return { ok: false, outcome: 'FAIL_TOOL', reason: 'billInquiry thiếu custCode (= VA)' };
  }
  const base = (cfg.pennyUrl || 'https://penny.qchub.vn').replace(/\/$/, '');
  const tid = transId || newBankTransId('INQ');
  const ttime = transTime || transTimeNow();
  const signature = signRsaSha256(tid + ttime + custCode, secrets.vtbPrivateKeyPem);
  const body = {
    header: {
      msgType: '1100',
      providerId: secrets.providerId,
      merchantId: secrets.merchantId,
      productId: secrets.productId,
      signature,
    },
    data: {
      custCode,
      transId: tid,
      transTime: ttime,
    },
  };
  const t0 = Date.now();
  let res;
  let text = '';
  try {
    res = await fetch(`${base}/api/v1/providers/vietinbank/bill-inquiries`, {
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
      ms: Date.now() - t0,
      reason: 'billInquiry network: ' + String(e.message || e).slice(0, 160),
      text: String(e.message || e).slice(0, 200),
    };
  }
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (_) {}
  const errorCode =
    (json &&
      json.data &&
      json.data.errors &&
      (json.data.errors.errorCode || json.data.errors.ErrorCode)) ||
    (json && (json.errorCode || json.ErrorCode)) ||
    null;
  const ok = res.status >= 200 && res.status < 300 && String(errorCode) === '00';
  return {
    ok,
    outcome: ok ? 'OK' : 'FAIL_SYSTEM',
    status: res.status,
    ms: Date.now() - t0,
    errorCode,
    transId: tid,
    transTime: ttime,
    custCode,
    reason: ok ? undefined : `billInquiry: HTTP ${res.status} errorCode=${errorCode}`,
    text: text.slice(0, 400),
    raw: json,
  };
}

async function paymentNotification(cfg, secrets, opts = {}) {
  const gate = requireVtbChannelIds(secrets);
  if (!gate.ok) return gate;
  const custCode = opts.custCode;
  if (!custCode) {
    return { ok: false, outcome: 'FAIL_TOOL', reason: 'paymentNotification thiếu custCode' };
  }
  const amount = String(opts.amount != null ? opts.amount : cfg.amountVnd || 10000);
  const remark = opts.remark || opts.payerName || 'QA-AUTOTEST-PAY-CCU';
  const bankTransId = opts.bankTransId || newBankTransId('PAY');
  const tid = opts.transId || newBankTransId('NTF');
  const ttime = opts.transTime || transTimeNow();
  const signStr = tid + ttime + custCode + amount + bankTransId + remark;
  const signature = signRsaSha256(signStr, secrets.vtbPrivateKeyPem);
  const base = (cfg.pennyUrl || 'https://penny.qchub.vn').replace(/\/$/, '');
  const body = {
    header: {
      msgType: opts.msgType || '1200',
      providerId: secrets.providerId,
      merchantId: secrets.merchantId,
      productId: secrets.productId,
      signature,
    },
    data: {
      custCode,
      recvVirtualAcctId: opts.recvVirtualAcctId || custCode,
      amount,
      bankTransId,
      recvAcctId: opts.recvAcctId || secrets.recvAcctId || cfg.recvAcctId || '116002680669',
      remark,
      sendAcctId: opts.sendAcctId || '9704150000000001',
      sendAcctName: opts.sendAcctName || 'QA AUTOTEST',
      transId: tid,
      transTime: ttime,
    },
    // Một số bản triển khai đọc signature ở root — giữ cả hai
    custCode,
    recvVirtualAcctId: opts.recvVirtualAcctId || custCode,
    amount,
    bankTransId,
    recvAcctId: opts.recvAcctId || secrets.recvAcctId || cfg.recvAcctId || '116002680669',
    remark,
    sendAcctId: opts.sendAcctId || '9704150000000001',
    sendAcctName: opts.sendAcctName || 'QA AUTOTEST',
    transId: tid,
    transTime: ttime,
    signature,
  };
  const t0 = Date.now();
  let res;
  let text = '';
  try {
    res = await fetch(`${base}/api/v1/providers/vietinbank/payment-notifications`, {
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
      ms: Date.now() - t0,
      reason: 'paymentNotification network: ' + String(e.message || e).slice(0, 160),
      text: String(e.message || e).slice(0, 200),
    };
  }
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (_) {}
  const errorCode =
    (json && (json.errorCode || json.ErrorCode)) ||
    (json && json.data && (json.data.errorCode || json.data.ErrorCode)) ||
    (json &&
      json.data &&
      json.data.errors &&
      (json.data.errors.errorCode || json.data.errors.ErrorCode)) ||
    null;
  const ok = res.status >= 200 && res.status < 300 && String(errorCode) === '00';
  return {
    ok,
    outcome: ok ? 'OK' : 'FAIL_SYSTEM',
    status: res.status,
    ms: Date.now() - t0,
    errorCode,
    bankTransId,
    transId: tid,
    custCode,
    amount,
    reason: ok ? undefined : `paymentNotification: HTTP ${res.status} errorCode=${errorCode}`,
    text: text.slice(0, 400),
    raw: json,
  };
}

/**
 * 1 giao dịch đầy đủ: token → tạo HĐ → vấn tin → báo có → GET Paid.
 */
async function runFullPaymentFlow(cfg, opts = {}) {
  const secrets = loadPennySecrets(cfg);
  const t0 = Date.now();
  const tokenRes = await getAccessToken(cfg, secrets);
  if (!tokenRes.ok) {
    return {
      ok: false,
      outcome: tokenRes.outcome || 'BLOCKED',
      phase: 'oauth',
      ms: Date.now() - t0,
      reason: tokenRes.reason,
      text: tokenRes.text,
      status: tokenRes.status,
    };
  }

  const create = await createInvoice(cfg, secrets, tokenRes.accessToken, opts);
  if (!create.ok) {
    return {
      ok: false,
      outcome: create.outcome || 'FAIL_SYSTEM',
      phase: 'create',
      ms: Date.now() - t0,
      create,
      reason: create.reason,
      text: create.text,
      status: create.status,
    };
  }

  const va = create.virtualAccountNumber;
  const inquire = await billInquiry(cfg, secrets, { custCode: va });
  if (!inquire.ok) {
    return {
      ok: false,
      outcome: inquire.outcome || 'FAIL_SYSTEM',
      phase: 'inquire',
      ms: Date.now() - t0,
      create,
      inquire,
      reason: inquire.reason,
      text: inquire.text,
      status: inquire.status,
      custCode: va,
      invoiceId: create.id,
    };
  }

  const pay = await paymentNotification(cfg, secrets, {
    custCode: va,
    amount: create.amount,
    remark: opts.payerName || opts.description || create.billId,
  });
  if (!pay.ok) {
    return {
      ok: false,
      outcome: pay.outcome || 'FAIL_SYSTEM',
      phase: 'notify',
      ms: Date.now() - t0,
      create,
      inquire,
      pay,
      reason: pay.reason,
      text: pay.text,
      status: pay.status,
      custCode: va,
      invoiceId: create.id,
    };
  }

  // Poll Paid
  const timeoutMs = opts.settleTimeoutMs != null ? opts.settleTimeoutMs : 30000;
  const pollMs = opts.pollIntervalMs != null ? opts.pollIntervalMs : 1500;
  const started = Date.now();
  let verify = null;
  while (Date.now() - started < timeoutMs) {
    verify = await getInvoice(cfg, secrets, tokenRes.accessToken, create.id);
    if (verify.ok && verify.paid) break;
    await new Promise((r) => setTimeout(r, pollMs));
  }
  const paidOk = !!(verify && verify.ok && verify.paid);
  return {
    ok: paidOk,
    outcome: paidOk ? 'OK' : verify && verify.invoiceStatus ? 'PAY_OK_UNSETTLED' : 'TIMEOUT',
    phase: paidOk ? 'done' : 'verify',
    ms: Date.now() - t0,
    create,
    inquire,
    pay,
    verify,
    custCode: va,
    invoiceId: create.id,
    billId: create.billId,
    reason: paidOk
      ? undefined
      : `HĐ chưa Paid sau ${timeoutMs}ms (status=${verify && verify.invoiceStatus})`,
    text: verify && verify.text,
    status: verify && verify.status,
  };
}

module.exports = {
  LOCAL_ROOT,
  loadPennySecrets,
  signRsaSha256,
  getAccessToken,
  clearTokenCache,
  createInvoice,
  getInvoice,
  billInquiry,
  paymentNotification,
  runFullPaymentFlow,
  transTimeNow,
  newBankTransId,
};
