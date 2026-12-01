'use strict';

async function readAutopayState(page) {
  const body = await page.locator('body').innerText();
  const block = body.match(/TỰ ĐỘNG[\s\S]{0,80}(Bật|Tắt|Đang bật)/i);
  const label = block ? block[1] : /Tự thanh toán sau khi tạo QR/i.test(body) ? 'unknown' : 'Tắt';
  const enabled = /bật/i.test(label);
  return { enabled, label, snippet: body.slice(0, 200) };
}

async function gotoSettings(cfg, page) {
  await page.goto(`${cfg.sandboxUrl}/Settings?clientId=${cfg.sandboxClientId}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
}

async function trySetAutopay(page, enable) {
  const lab = page.getByText(/Tự động thanh toán|Tự thanh toán sau khi tạo QR/i).first();
  if (await lab.count()) await lab.click({ force: true }).catch(() => {});
  const boxes = page.locator('input[type=checkbox]');
  const n = await boxes.count();
  for (let i = 0; i < n; i++) {
    const box = boxes.nth(i);
    const checked = await box.isChecked().catch(() => null);
    if (checked == null) continue;
    if (enable && !checked) await box.check({ force: true }).catch(() => box.click({ force: true }));
    if (!enable && checked) await box.uncheck({ force: true }).catch(() => box.click({ force: true }));
  }
  const save = page.getByRole('button', { name: /Lưu/i }).first();
  if (await save.count()) await save.click().catch(() => {});
  await page.waitForTimeout(800);
}

/**
 * Bật/tắt auto-pay; trả snapshot để restore trong teardown/finally.
 */
async function snapshotAutopay(cfg, page) {
  await gotoSettings(cfg, page);
  return readAutopayState(page);
}

async function enableAutopay(cfg, page) {
  const before = await snapshotAutopay(cfg, page);
  if (!before.enabled) await trySetAutopay(page, true);
  const after = await readAutopayState(page);
  return { before, after };
}

async function restoreAutopay(cfg, page, before) {
  await gotoSettings(cfg, page);
  const now = await readAutopayState(page);
  if (before && before.enabled !== now.enabled) {
    await trySetAutopay(page, !!before.enabled);
  }
  const restored = await readAutopayState(page);
  return { before, restored };
}

module.exports = { readAutopayState, snapshotAutopay, enableAutopay, restoreAutopay };
