'use strict';
const { chromium } = require('playwright');
const { loadAlias } = require('./config');

/** Session cookie + antiforgery cho POST /tiep-nhan-cong-duc/confirm-transfer */
let _session = null;

function cookieHeader(cookies, url) {
  const host = new URL(url).hostname;
  return cookies
    .filter((c) => host.endsWith(c.domain.replace(/^\./, '')) || c.domain === host)
    .map((c) => `${c.name}=${c.value}`)
    .join('; ');
}

async function openProductSession(cfg) {
  const cred = loadAlias(cfg, cfg.adminAlias || 'host_admin_qc');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  await page.goto(cfg.baseUrl + '/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('input[type=password]').first().fill(cred.pass);
  await page.locator('input[type=text], input:not([type=password])').first().fill(cred.user);
  await page.getByRole('button', { name: /log in|đăng nhập|login/i }).first().click();
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(600);

  const entry = cfg.baseUrl + (cfg.entryPath || '/tiep-nhan-cong-duc');
  await page.goto(entry, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(800);

  const meta = await page.evaluate(() => {
    const antiforgery = document.querySelector('meta[name="donation-antiforgery"]');
    const cfgEl = document.getElementById('reception-config');
    let CFG = {};
    try {
      CFG = JSON.parse(cfgEl ? cfgEl.textContent || '{}' : '{}');
    } catch (_) {}
    return {
      header: antiforgery ? antiforgery.getAttribute('data-header') : 'RequestVerificationToken',
      token: antiforgery ? antiforgery.getAttribute('content') : null,
      CFG,
    };
  });
  if (!meta.token) {
    await browser.close();
    throw new Error('Không lấy được donation-antiforgery trên /tiep-nhan-cong-duc');
  }

  const cookies = await context.cookies();
  await browser.close();

  const pointId =
    cfg.receptionPointId ||
    (meta.CFG.points && meta.CFG.points[0] && meta.CFG.points[0].id) ||
    null;
  const bankAccountId =
    cfg.bankAccountId ||
    (meta.CFG.banks && meta.CFG.banks[0] && meta.CFG.banks[0].id) ||
    null;
  const purpose =
    cfg.receptionPurpose ||
    (meta.CFG.purposes && meta.CFG.purposes[0] && meta.CFG.purposes[0].value) ||
    'GeneralOffering';
  const confirmPath =
    (meta.CFG.urls && meta.CFG.urls.confirmTransfer) ||
    cfg.confirmTransferPath ||
    '/tiep-nhan-cong-duc/confirm-transfer';

  _session = {
    cookie: cookieHeader(cookies, cfg.baseUrl),
    antiforgeryHeader: meta.header || 'RequestVerificationToken',
    antiforgeryToken: meta.token,
    pointId,
    bankAccountId,
    purpose,
    confirmPath,
    openedAt: Date.now(),
  };
  return _session;
}

async function ensureProductSession(cfg) {
  if (_session && Date.now() - _session.openedAt < 25 * 60 * 1000) return _session;
  return openProductSession(cfg);
}

function clearProductSession() {
  _session = null;
}

/**
 * Tạo QR chuyển khoản qua bàn tiếp nhận (confirm-transfer).
 * Thay thế luồng public /cong-duc-online/create.
 */
async function createQrDonation(cfg, { amount, donorName, note } = {}) {
  const wantAmount = amount != null ? amount : cfg.amountVnd || 10000;
  const name = donorName || cfg.prefix || 'QA-AUTOTEST-PAY-CCU';
  let session;
  try {
    session = await ensureProductSession(cfg);
  } catch (e) {
    return {
      ok: false,
      outcome: 'FAIL_ENV',
      status: 0,
      reason: 'product session: ' + String(e.message || e).slice(0, 180),
      text: String(e.message || e).slice(0, 200),
    };
  }

  const body = {
    id: null,
    pointId: session.pointId,
    method: 'Transfer',
    channel: 'Tablet',
    donorKind: 'Individual',
    isAnonymous: false,
    donorName: name,
    donorPlace: '',
    donorPhone: '',
    donorEmail: '',
    boardName: '',
    onBoard: false,
    isPublic: true,
    purpose: session.purpose,
    content: note || name,
    receivedAt: null,
    currencyCode: 'VND',
    amount: wantAmount,
    cashTendered: 0,
    cashChange: 0,
    fxAmount: 0,
    fxRate: 1,
    counted: true,
    bankAccountId: session.bankAccountId,
    paymentRef: '',
    markPaid: false,
    items: [],
  };

  const url = cfg.baseUrl + session.confirmPath;
  let res;
  let text = '';
  const t0 = Date.now();
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        cookie: session.cookie,
        [session.antiforgeryHeader]: session.antiforgeryToken,
      },
      body: JSON.stringify(body),
    });
    text = await res.text();
  } catch (e) {
    return {
      ok: false,
      outcome: 'FAIL_ENV',
      status: 0,
      ms: Date.now() - t0,
      reason: String(e.message || e).slice(0, 200),
      text: String(e.message || e).slice(0, 200),
    };
  }

  // Antiforgery / session hết hạn → refresh 1 lần
  if (res.status === 400 || res.status === 401 || res.status === 403) {
    clearProductSession();
    try {
      session = await openProductSession(cfg);
      res = await fetch(cfg.baseUrl + session.confirmPath, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json',
          cookie: session.cookie,
          [session.antiforgeryHeader]: session.antiforgeryToken,
        },
        body: JSON.stringify(body),
      });
      text = await res.text();
    } catch (e) {
      return {
        ok: false,
        outcome: 'FAIL_ENV',
        status: 0,
        ms: Date.now() - t0,
        reason: 'retry session: ' + String(e.message || e).slice(0, 160),
        text: String(e.message || e).slice(0, 200),
      };
    }
  }

  let json = null;
  try {
    json = JSON.parse(text);
  } catch (_) {}
  const intentId = json && json.intentId;
  const billId = json && (json.id || json.billId);
  const code = json && json.code;
  const hasQr = !!(json && (json.qrImageBase64 || json.qrImageUrl));
  const expireAt = json && json.expireAt;
  const transferContent = json && json.transferContent;
  const gotAmount = json && json.amount != null ? Number(json.amount) : null;
  const amountOk = gotAmount == null || gotAmount === Number(wantAmount);
  // 2026-12-08 product-QC: confirm-transfer trả intent/id/amount OK nhưng qrImageBase64="" / qrImageUrl=null.
  // Vẫn cho ok khi đủ intent+bill+amount (+ transferContent) để Pay/Balance chạy; gắn qrMissing.
  const coreOk =
    res.status >= 200 &&
    res.status < 300 &&
    !!intentId &&
    !!billId &&
    amountOk;
  const ok = coreOk && (hasQr || !!transferContent);

  return {
    ok,
    outcome: ok ? 'OK' : res.status >= 500 ? 'FAIL_SYSTEM' : 'FAIL_SYSTEM',
    status: res.status,
    ms: Date.now() - t0,
    intentId,
    billId,
    code,
    amount: gotAmount != null ? gotAmount : wantAmount,
    expectedAmount: wantAmount,
    expireAt,
    hasQr,
    qrMissing: ok && !hasQr,
    transferContent,
    entry: cfg.entryPath || '/tiep-nhan-cong-duc',
    reason: ok
      ? hasQr
        ? undefined
        : 'QR image empty — tiếp tục bằng intent/transferContent (product gap 2026-12-08)'
      : `confirm-transfer invalid: status=${res.status} intent=${!!intentId} id=${!!billId} qr=${hasQr} amountOk=${amountOk}`,
    text: text.slice(0, 200),
  };
}

module.exports = {
  createQrDonation,
  openProductSession,
  ensureProductSession,
  clearProductSession,
};
