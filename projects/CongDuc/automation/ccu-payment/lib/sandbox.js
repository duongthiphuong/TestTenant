'use strict';
const { chromium } = require('playwright');
const { loadAlias } = require('./config');

async function loginSandboxPage(page, cfg) {
  const cred = loadAlias(cfg, cfg.sandboxAlias || 'vtb_sim_admin');
  await page.goto(cfg.sandboxUrl + '/Account/Login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('input[type=text], input[name*=User]').first().fill(cred.user);
  await page.locator('input[type=password]').first().fill(cred.pass);
  await page.getByRole('button', { name: /log in|đăng nhập|login/i }).first().click();
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(800);
}

/**
 * Đọc client đang chọn trên Home (client mặc định của simulator).
 */
async function discoverDefaultClient(cfg) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  try {
    await loginSandboxPage(page, cfg);
    await page.goto(cfg.sandboxUrl + '/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(600);
    let clientId = '';
    let clientName = '';
    if (await page.locator('#client-switcher').count()) {
      const selected = await page.locator('#client-switcher').evaluate((el) => {
        const o = el.options[el.selectedIndex];
        return o ? { value: o.value, text: (o.textContent || '').trim() } : null;
      });
      if (selected) {
        clientId = selected.value;
        clientName = selected.text || 'Client mặc định';
      }
    }
    if (!clientName) {
      const body = await page.locator('body').innerText();
      const m = body.match(/CLIENT ĐANG XEM\s*\n?\s*([^\n]+)/i);
      clientName = (m && m[1].trim()) || 'Client mặc định';
    }
    return { clientId, clientName, url: page.url() };
  } finally {
    await browser.close();
  }
}

async function openSandboxSession(cfg) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  await loginSandboxPage(page, cfg);

  const clientId = cfg.sandboxClientId;
  const home = clientId ? `${cfg.sandboxUrl}/?clientId=${clientId}` : `${cfg.sandboxUrl}/`;
  await page.goto(home, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await ensureClient(page, cfg);
  const body = await page.locator('body').innerText();
  const want = cfg.sandboxClientName || 'Client mặc định';
  const clientOk = new RegExp(want.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(body);
  if (!clientOk) {
    await browser.close();
    throw new Error(`Sandbox chưa chọn được client «${want}»`);
  }
  return { browser, context, page, clientId, clientOk };
}

async function ensureClient(page, cfg) {
  if (!cfg.sandboxClientId) return;
  if (!(await page.locator('#client-switcher').count())) return;
  const current = await page.locator('#client-switcher').inputValue().catch(() => '');
  if (current === cfg.sandboxClientId) return;
  await page.selectOption('#client-switcher', cfg.sandboxClientId);
  const chon = page.getByRole('button', { name: /^Chọn$/i }).first();
  if (await chon.count()) await chon.click();
  await page.waitForTimeout(500);
}

async function postBalanceOnce(cfg, session, { amount, remark, custCode } = {}) {
  const clientId = cfg.sandboxClientId;
  const balanceUrl = `${cfg.sandboxUrl}/Balance?clientId=${clientId}`;
  await session.page.goto(balanceUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await session.page.waitForSelector('#Input_Amount', { timeout: 15000 });
  await ensureClient(session.page, cfg);

  await session.page.fill('#Input_RecvAcctId', cfg.recvAcctId || '116002680669');
  await session.page.fill('#Input_CustCode', custCode || '');
  await session.page.fill('#Input_Amount', String(amount != null ? amount : cfg.amountVnd || 10000));
  await session.page.fill('#Input_Remark', remark || cfg.prefix || 'QA-AUTOTEST-PAY-CCU');
  await session.page.selectOption('#Input_TransType', 'C').catch(async () => {
    await session.page.selectOption('#Input_TransType', { label: /Ghi có/i });
  });

  const tSubmit = Date.now();
  await Promise.all([
    session.page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null),
    session.page.getByRole('button', { name: /Gửi biến động số dư/i }).click(),
  ]);
  const url = session.page.url();
  const body = await session.page.locator('body').innerText();
  const submitted = /Transactions/i.test(url) || /Đã tạo giao dịch/i.test(body);
  const txMatch = body.match(/Đã tạo giao dịch\s+(\d+)/i);
  const sandboxTxId = txMatch ? txMatch[1] : null;
  return {
    ok: submitted,
    status: submitted ? 302 : 200,
    tSubmit,
    remark,
    sandboxTxId,
    location: url.slice(0, 200),
    text: body.slice(0, 220),
    reason: submitted ? undefined : 'Balance submit không về Transactions',
  };
}

/** L1: Transactions có marker (remark/txId/custCode) — không dùng amount. */
async function verifyTransactionMarker(cfg, session, marker) {
  const clientId = cfg.sandboxClientId;
  await session.page.goto(`${cfg.sandboxUrl}/Transactions?clientId=${clientId}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  const body = await session.page.locator('body').innerText();
  const found = new RegExp(String(marker).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(body);
  return { ok: found, layer: 'L1', marker, snippet: body.slice(0, 240) };
}

/**
 * Pay theo custCode bắt buộc (từ create/inquire). Cấm correlate theo amount.
 */
async function payInvoiceOnce(cfg, session, { custCode, intentId, billId } = {}) {
  if (!custCode) {
    // Thử lấy từ danh sách Pay bằng intentId/billId fragment — không bằng amount
    const clientId = cfg.sandboxClientId;
    await session.page.goto(`${cfg.sandboxUrl}/Pay?clientId=${clientId}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await ensureClient(session.page, cfg);
    custCode = await session.page.evaluate(
      ({ intentId, billId }) => {
        const body = document.body.innerText || '';
        const codes = body.match(/9PNA[0-9A-Z]+/g) || [];
        const needle = String(billId || intentId || '');
        // bill hiển thị dạng CGL0… trong custCode đuôi
        const frag = needle.replace(/^cd-/i, '').slice(-8);
        if (frag) {
          const hit = codes.find((c) => c.toLowerCase().includes(frag.toLowerCase().slice(0, 6)));
          if (hit) return hit;
        }
        return null;
      },
      { intentId, billId }
    );
  }
  if (!custCode) {
    return {
      ok: false,
      outcome: 'FAIL_TOOL',
      status: 0,
      reason: 'Thiếu custCode — không được fallback theo amount',
      text: 'missing custCode',
    };
  }

  const clientId = cfg.sandboxClientId;
  const payUrl = `${cfg.sandboxUrl}/Pay?clientId=${clientId}`;
  await session.page.goto(payUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await ensureClient(session.page, cfg);
  await session.page.fill('#cust-code', custCode);
  await Promise.all([
    session.page.waitForLoadState('domcontentloaded'),
    session.page.getByRole('button', { name: /Vấn tin/i }).click(),
  ]);
  await session.page.waitForTimeout(800);
  const inquiryText = await session.page.locator('body').innerText();
  if (!/00 Thanh cong|Kết quả vấn tin/i.test(inquiryText)) {
    return {
      ok: false,
      outcome: 'FAIL_SYSTEM',
      status: 0,
      custCode,
      reason: 'inquire fail',
      text: inquiryText.slice(0, 180),
    };
  }

  // Prefer custCode shown after inquiry; capture bill fragment
  const payBtn = session.page.getByRole('button', { name: /^Thanh toán$/i }).first();
  if (!(await payBtn.count())) {
    return { ok: false, outcome: 'FAIL_TOOL', status: 0, custCode, reason: 'không thấy nút Thanh toán' };
  }
  const tPay = Date.now();
  await Promise.all([
    session.page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null),
    payBtn.click(),
  ]);
  const url = session.page.url();
  const body = await session.page.locator('body').innerText();
  const ok = /Transactions/i.test(url) && (/Đã tạo giao dịch/i.test(body) || new RegExp(custCode, 'i').test(body));
  return {
    ok,
    outcome: ok ? 'OK' : 'FAIL_SYSTEM',
    status: ok ? 302 : 200,
    custCode,
    tPayOk: tPay,
    location: url.slice(0, 200),
    text: body.slice(0, 200),
    reason: ok ? undefined : 'Pay không về Transactions với custCode',
  };
}

/**
 * Resolve custCode bằng vấn tin sau create: quét list Pay, inquire từng mã mới nhất
 * cho đến khi donorName/intent khớp — không dùng amount.
 */
async function resolveCustCodeByDonor(cfg, session, { donorName, maxScan = 8 }) {
  const clientId = cfg.sandboxClientId;
  await session.page.goto(`${cfg.sandboxUrl}/Pay?clientId=${clientId}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  await ensureClient(session.page, cfg);
  await session.page.waitForTimeout(500);
  const codes = await session.page.evaluate(() => {
    const body = document.body.innerText || '';
    return [...new Set(body.match(/9PNA[0-9A-Z]+/g) || [])].slice(0, 15);
  });
  for (const code of codes.slice(0, maxScan)) {
    await session.page.fill('#cust-code', code);
    await session.page.getByRole('button', { name: /Vấn tin/i }).click();
    await session.page.waitForTimeout(700);
    const text = await session.page.locator('body').innerText();
    if (donorName && text.includes(donorName)) {
      return { custCode: code, inquiryOk: /00 Thanh cong/i.test(text) };
    }
  }
  return { custCode: null, inquiryOk: false };
}

async function createWorkers(cfg, n) {
  const maxCtx = cfg.maxBrowserContexts != null ? cfg.maxBrowserContexts : 10;
  const use = Math.min(n, maxCtx);
  const cred = loadAlias(cfg, cfg.sandboxAlias || 'vtb_sim_admin');
  const browser = await chromium.launch({ headless: true });
  const workers = [];
  for (let i = 0; i < use; i++) {
    const context = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await context.newPage();
    await page.goto(cfg.sandboxUrl + '/Account/Login', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.locator('input[type=text], input[name*=User]').first().fill(cred.user);
    await page.locator('input[type=password]').first().fill(cred.pass);
    await page.getByRole('button', { name: /log in|đăng nhập|login/i }).first().click();
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(400);
    await page.goto(`${cfg.sandboxUrl}/Balance?clientId=${cfg.sandboxClientId}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await ensureClient(page, cfg);
    workers.push({ browser, context, page, clientId: cfg.sandboxClientId });
  }
  return {
    browser,
    workers,
    capped: n > use,
    maxBrowserContexts: maxCtx,
    note:
      n > use
        ? `Giới hạn ${use}/${n} browser context (maxBrowserContexts=${maxCtx}) — độ trễ có thể gồm overhead UI + hàng đợi worker.`
        : `Dùng ${use} browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).`,
  };
}

async function closeWorkers(bundle) {
  if (!bundle) return;
  for (const w of bundle.workers || []) {
    try {
      await w.context.close();
    } catch (_) {}
  }
  try {
    await bundle.browser.close();
  } catch (_) {}
}

module.exports = {
  openSandboxSession,
  ensureClient,
  discoverDefaultClient,
  postBalanceOnce,
  verifyTransactionMarker,
  payInvoiceOnce,
  resolveCustCodeByDonor,
  createBalanceWorkers: createWorkers,
  createPayWorkers: createWorkers,
  closeWorkers,
};
