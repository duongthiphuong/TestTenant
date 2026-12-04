'use strict';

async function readAutopayState(page) {
  const body = await page.locator('body').innerText();
  // View mode: «Tự động thanh toán … KHI TẠO QR … Bật/Tắt»
  const block = body.match(/Tự động thanh toán[\s\S]{0,120}?(Bật|Tắt|Đang bật)/i);
  let label = block ? block[1] : null;
  let enabled = label ? /bật/i.test(label) : null;

  // Edit mode checkbox
  const box = page.locator('#Input_AutoPayEnabled');
  if (await box.count()) {
    const checked = await box.isChecked().catch(() => null);
    if (checked != null) {
      enabled = checked;
      label = checked ? 'Bật' : 'Tắt';
    }
  }
  if (enabled == null) {
    enabled = /TỰ ĐỘNG[\s\S]{0,40}Bật/i.test(body);
    label = enabled ? 'Bật' : 'Tắt';
  }
  return { enabled: !!enabled, label: label || (enabled ? 'Bật' : 'Tắt'), snippet: body.slice(0, 240) };
}

async function gotoSettings(cfg, page) {
  await page.goto(`${cfg.sandboxUrl}/Settings?clientId=${cfg.sandboxClientId}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  await page.waitForTimeout(400);
}

async function enterEditMode(page) {
  const box = page.locator('#Input_AutoPayEnabled');
  if ((await box.count()) && (await box.isVisible().catch(() => false))) return true;
  const edit = page.getByRole('button', { name: /Chỉnh sửa/i }).first();
  if (await edit.count()) {
    await edit.click();
    await page.waitForTimeout(600);
  }
  return (await box.count()) > 0;
}

async function trySetAutopay(page, enable) {
  const okEdit = await enterEditMode(page);
  if (!okEdit) throw new Error('Không mở được form Chỉnh sửa Settings (AutoPay)');

  const box = page.locator('#Input_AutoPayEnabled');
  await box.waitFor({ state: 'visible', timeout: 10000 });
  const checked = await box.isChecked();
  if (enable && !checked) await box.check({ force: true });
  if (!enable && checked) await box.uncheck({ force: true });

  const save = page.getByRole('button', { name: /Lưu cấu hình|Lưu/i }).first();
  if (!(await save.count())) throw new Error('Không thấy nút Lưu cấu hình');
  await save.click();
  await page.waitForLoadState('domcontentloaded').catch(() => null);
  await page.waitForTimeout(1000);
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
  await gotoSettings(cfg, page);
  const after = await readAutopayState(page);
  return { before, after };
}

async function disableAutopay(cfg, page) {
  const before = await snapshotAutopay(cfg, page);
  if (before.enabled) await trySetAutopay(page, false);
  await gotoSettings(cfg, page);
  const after = await readAutopayState(page);
  return { before, after };
}

async function restoreAutopay(cfg, page, before) {
  await gotoSettings(cfg, page);
  const now = await readAutopayState(page);
  if (before && before.enabled !== now.enabled) {
    await trySetAutopay(page, !!before.enabled);
  }
  await gotoSettings(cfg, page);
  const restored = await readAutopayState(page);
  return { before, restored };
}

module.exports = {
  readAutopayState,
  snapshotAutopay,
  enableAutopay,
  disableAutopay,
  restoreAutopay,
};
