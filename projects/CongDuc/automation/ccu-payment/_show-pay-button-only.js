'use strict';
/** Chỉ mở Pay + Vấn tin + highlight nút Thanh toán — KHÔNG bấm — giữ lâu cho QA nhìn. */
const { chromium } = require('playwright');
const { loadConfig, assertLoadGates, loadAlias } = require('./lib/config');
const { createQrDonation, ensureProductSession, clearProductSession } = require('./lib/product');
const { ensureClient } = require('./lib/sandbox');
const { disableAutopay, restoreAutopay } = require('./lib/autopay');
const { txId, uniqueAmountBase } = require('./lib/ids');
const path = require('path');
const fs = require('fs');

(async () => {
  const cfg = loadConfig();
  assertLoadGates(cfg, { requireWindow: false });
  await ensureProductSession(cfg);

  const browser = await chromium.launch({ headless: false, slowMo: 200 });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1400, height: 900 },
  });
  const page = await context.newPage();
  const cred = loadAlias(cfg, cfg.sandboxAlias || 'vtb_sim_admin');

  await page.goto(cfg.sandboxUrl + '/Account/Login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('input[type=text], input[name*=User]').first().fill(cred.user);
  await page.locator('input[type=password]').first().fill(cred.pass);
  await page.getByRole('button', { name: /log in|đăng nhập|login/i }).first().click();
  await page.waitForLoadState('domcontentloaded');

  const snap = await disableAutopay(cfg, page);
  console.log('auto-pay:', snap.after.enabled ? 'BẬT (sai)' : 'TẮT (đúng)');

  const runId = 'btn' + Date.now().toString(36);
  const id = txId(cfg.prefix, 0, runId, 'see');
  const amount = uniqueAmountBase(runId, 2);
  const qr = await createQrDonation(cfg, { amount, donorName: id, note: id });
  if (!qr.ok) throw new Error(qr.reason || 'create fail');

  await page.goto(`${cfg.sandboxUrl}/Pay?clientId=${cfg.sandboxClientId}`, {
    waitUntil: 'domcontentloaded',
  });
  await ensureClient(page, cfg);
  await page.waitForTimeout(800);

  const codes = await page.evaluate(
    () => [...new Set((document.body.innerText || '').match(/9PNA[0-9A-Z]+/g) || [])]
  );
  let cust = codes[0];
  for (const c of codes.slice(0, 10)) {
    await page.fill('#cust-code', c);
    await page.getByRole('button', { name: /Vấn tin/i }).click();
    await page.waitForTimeout(800);
    if ((await page.locator('body').innerText()).includes(id)) {
      cust = c;
      break;
    }
  }
  await page.fill('#cust-code', cust);
  await page.getByRole('button', { name: /Vấn tin/i }).click();
  await page.waitForTimeout(1500);

  const payBtn = page.getByRole('button', { name: /^Thanh toán$/i }).first();
  const n = await payBtn.count();
  console.log('nút Thanh toán count =', n);

  const out = path.resolve(__dirname, '../../results/manual-double-pay-show');
  fs.mkdirSync(out, { recursive: true });

  if (n) {
    await payBtn.scrollIntoViewIfNeeded();
    await payBtn.evaluate((el) => {
      el.style.outline = '8px solid #ff0000';
      el.style.outlineOffset = '6px';
      el.style.zIndex = '99999';
      el.scrollIntoView({ block: 'center' });
    });
    // banner trên trang
    await page.evaluate(() => {
      const old = document.getElementById('qa-banner');
      if (old) old.remove();
      const b = document.createElement('div');
      b.id = 'qa-banner';
      b.textContent = '↓ NÚT THANH TOÁN Ở ĐÂY (viền đỏ) — cuộn xuống nếu chưa thấy ↓';
      Object.assign(b.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        right: '0',
        zIndex: '999999',
        background: '#c00',
        color: '#fff',
        fontSize: '22px',
        fontWeight: 'bold',
        padding: '14px',
        textAlign: 'center',
      });
      document.body.appendChild(b);
    });
    await page.screenshot({ path: path.join(out, 'pay-button-visible.png'), fullPage: true });
    await page.screenshot({ path: path.join(out, 'pay-button-viewport.png') });
  } else {
    await page.screenshot({ path: path.join(out, 'pay-button-MISSING.png'), fullPage: true });
    console.log('KHÔNG CÓ NÚT — bill có thể đã paid hoặc vấn tin sai');
  }

  console.log('\n===== NHÌN CỬA SỔ CHROMIUM =====');
  console.log('1) Phải là menu «Thanh toán hóa đơn» / Pay');
  console.log('2) Banner đỏ trên cùng chỉ chỗ nút');
  console.log('3) Nút xanh «Thanh toán» viền đỏ — dưới «Kết quả vấn tin»');
  console.log('4) Nếu vẫn không thấy: cuộn chuột xuống trong khung trắng giữa');
  console.log('custCode:', cust);
  console.log('code    :', qr.code);
  console.log('amount  :', amount);
  console.log('Ảnh     :', path.join(out, 'pay-button-visible.png'));
  console.log('Giữ 8 phút — KHÔNG tự bấm Pay');
  console.log('================================\n');

  await page.waitForTimeout(480000);
  try {
    await restoreAutopay(cfg, page, snap.before);
  } catch (_) {}
  await browser.close();
  clearProductSession();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
