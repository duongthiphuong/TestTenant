'use strict';
const { openSandboxSession } = require('./sandbox');

/**
 * Preflight cứng: phải chọn đúng Client «Công Đức QC». Sai → ABORT.
 */
async function assertSandboxClient(cfg) {
  const wantName = cfg.sandboxClientName || 'Công Đức QC';
  const wantId = cfg.sandboxClientId;
  let session;
  try {
    session = await openSandboxSession(cfg);
    const body = await session.page.locator('body').innerText();
    const nameOk = new RegExp(wantName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(body);
    let idOk = true;
    if (await session.page.locator('#client-switcher').count()) {
      const v = await session.page.locator('#client-switcher').inputValue();
      idOk = !wantId || v === wantId;
    }
    if (!nameOk || !idOk) {
      throw new Error(
        `ABORT preflight: sandbox Client không phải «${wantName}» (id kỳ vọng ${wantId}). Không chạy tải.`
      );
    }
    return { ok: true, clientName: wantName, clientId: wantId };
  } finally {
    if (session && session.browser) {
      try {
        await session.browser.close();
      } catch (_) {}
    }
  }
}

module.exports = { assertSandboxClient };
