'use strict';
/**
 * Demo chậm: tắt auto-pay → tạo QR → Pay lần 1 (highlight nút Thanh toán lâu) → Pay lần 2 → Transactions.
 */
const { chromium } = require('playwright');
const { loadConfig, assertLoadGates, loadAlias } = require('./lib/config');
const { createQrDonation, ensureProductSession, clearProductSession } = require('./lib/product');
const { ensureClient } = require('./lib/sandbox');
const { disableAutopay, restoreAutopay } = require('./lib/autopay');
const { countTransactionRowsByMarker } = require('./lib/settle');
const { txId, uniqueAmountBase } = require('./lib/ids');
const path = require('path');
const fs = require('fs');

async function pause(page, ms, label) {
  console.log('[pause]', label, `(${Math.round(ms / 1000)}s)`);
  await page.waitForTimeout(ms);
}

async function loginSandbox(page, cfg) {
  const cred = loadAlias(cfg, cfg.sandboxAlias || 'vtb_sim_admin');
  await page.goto(cfg.sandboxUrl + '/Account/Login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('input[type=text], input[name*=User]').first().fill(cred.user);
  await page.locator('input[type=password]').first().fill(cred.pass);
  await page.getByRole('button', { name: /log in|đăng nhập|login/i }).first().click();
  await page.waitForLoadState('domcontentloaded');
}

async function inquireAndShowPayButton(page, cfg, custCode) {
  await page.goto(`${cfg.sandboxUrl}/Pay?clientId=${cfg.sandboxClientId}`, {
    waitUntil: 'domcontentloaded',
  });
  await ensureClient(page, cfg);
  await page.fill('#cust-code', custCode);
  await pause(page, 2000, 'đã dán custCode — sắp bấm Vấn tin');
  await page.getByRole('button', { name: /Vấn tin/i }).click();
  await pause(page, 2500, 'sau Vấn tin');

  const payBtn = page.getByRole('button', { name: /^Thanh toán$/i }).first();
  const n = await payBtn.count();
  console.log('Số nút Thanh toán thấy trên DOM:', n);
  if (!n) {
    const body = await page.locator('body').innerText();
    console.log('KHÔNG CÓ NÚT — snippet:\n', body.slice(0, 500));
    return { ok: false, reason: 'không thấy nút Thanh toán' };
  }
  await payBtn.scrollIntoViewIfNeeded();
  await payBtn.evaluate((el) => {
    el.style.outline = '6px solid red';
    el.style.outlineOffset = '4px';
    el.style.boxShadow = '0 0 0 8px rgba(255,0,0,0.25)';
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  await pause(page, 8000, '>>> NHÌN NÚT XANH «Thanh toán» VIỀN ĐỎ (trang Pay, dưới kết quả vấn tin)');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null),
    payBtn.click(),
  ]);
  await pause(page, 2500, 'đã bấm Thanh toán');
  return { ok: true };
}

(async () => {
  const cfg = loadConfig();
  assertLoadGates(cfg, { requireWindow: false });
  await ensureProductSession(cfg);

  const browser = await chromium.launch({ headless: false, slowMo: 400 });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1400, height: 900 },
  });
  const page = await context.newPage();

  await loginSandbox(page, cfg);
  await pause(page, 2000, 'login xong');

  console.log('>>> Tắt auto-pay');
  const snap = await disableAutopay(cfg, page);
  console.log('auto-pay:', snap.after.enabled ? 'BẬT' : 'TẮT');
  await pause(page, 3000, 'Settings — auto-pay phải Tắt');

  const runId = 'show' + Date.now().toString(36);
  const id = txId(cfg.prefix, 0, runId, 'dup');
  const amount = uniqueAmountBase(runId, 1);
  console.log('>>> Tạo QR product…');
  const qr = await createQrDonation(cfg, { amount, donorName: id, note: id });
  if (!qr.ok) throw new Error(qr.reason || 'create fail');
  console.log({ intentId: qr.intentId, code: qr.code, amount });

  // Lấy custCode từ list Pay
  await page.goto(`${cfg.sandboxUrl}/Pay?clientId=${cfg.sandboxClientId}`, {
    waitUntil: 'domcontentloaded',
  });
  await ensureClient(page, cfg);
  await pause(page, 2000, 'trang Pay — tìm bill');
  const codes = await page.evaluate(() => [...new Set((document.body.innerText || '').match(/9PNA[0-9A-Z]+/g) || [])]);
  let cust = codes[0];
  for (const c of codes.slice(0, 8)) {
    await page.fill('#cust-code', c);
    await page.getByRole('button', { name: /Vấn tin/i }).click();
    await page.waitForTimeout(900);
    const t = await page.locator('body').innerText();
    if (t.includes(id)) {
      cust = c;
      break;
    }
  }
  console.log('custCode =', cust);
  if (!cust) throw new Error('no custCode');

  console.log('\n===== LẦN 1 — tìm nút Thanh toán =====');
  const p1 = await inquireAndShowPayButton(page, cfg, cust);
  console.log('pay1', p1);

  console.log('\n===== LẦN 2 — cùng custCode =====');
  const p2 = await inquireAndShowPayButton(page, cfg, cust);
  console.log('pay2', p2);

  await pause(page, 2000, 'đếm Transactions');
  const session = { page, browser, context };
  const counted = await countTransactionRowsByMarker(cfg, session, { marker: cust });
  console.log('txRowCount', counted.count);

  await page.goto(`${cfg.sandboxUrl}/Transactions?clientId=${cfg.sandboxClientId}`, {
    waitUntil: 'domcontentloaded',
  });
  await page.evaluate((c) => {
    for (const tr of document.querySelectorAll('table tr')) {
      if ((tr.innerText || '').includes(c)) {
        tr.style.outline = '3px solid red';
        tr.style.background = '#ffe8e8';
      }
    }
  }, cust);
  await pause(page, 3000, 'Transactions — dòng đỏ = cùng mã');

  const out = path.resolve(__dirname, '../../results/manual-double-pay-show');
  fs.mkdirSync(out, { recursive: true });
  await page.screenshot({ path: path.join(out, 'transactions-double.png'), fullPage: true });

  console.log('\n===== MÃ CHO BẠN =====');
  console.log('custCode :', cust);
  console.log('intentId :', qr.intentId);
  console.log('bill code:', qr.code);
  console.log('amount   :', amount);
  console.log('pay1/pay2:', p1.ok, p2.ok);
  console.log('tx rows  :', counted.count);
  console.log('Nút Thanh toán nằm ở trang PAY (viền đỏ), KHÔNG phải trang Transactions.');
  console.log('Giữ cửa sổ ~5 phút');
  console.log('======================\n');

  await page.waitForTimeout(300000);
  try {
    await restoreAutopay(cfg, page, snap.before);
  } catch (_) {}
  await browser.close();
  clearProductSession();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
