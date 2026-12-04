'use strict';
const { openSandboxSession, discoverDefaultClient } = require('./sandbox');

/**
 * Preflight: sandbox URL sống + client (mặc định hoặc cấu hình).
 * Khi sandboxUseDefaultClient=true — đọc client đang chọn trên Home, ghi vào cfg.
 */
async function assertSandboxClient(cfg) {
  if (cfg.sandboxUseDefaultClient) {
    const discovered = await discoverDefaultClient(cfg);
    if (!discovered.clientId || !discovered.clientName) {
      throw new Error(
        'ABORT preflight: không đọc được client mặc định trên sandbox. Không chạy tải.'
      );
    }
    cfg.sandboxClientId = discovered.clientId;
    cfg.sandboxClientName = discovered.clientName;
    cfg._discoveredClient = discovered;
  }

  const wantName = cfg.sandboxClientName;
  const wantId = cfg.sandboxClientId;
  if (!wantName || !wantId) {
    throw new Error('ABORT preflight: thiếu sandboxClientName/Id sau discover.');
  }

  let session;
  try {
    session = await openSandboxSession(cfg);
    const body = await session.page.locator('body').innerText();
    const nameOk = new RegExp(wantName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(body);
    let idOk = true;
    if (await session.page.locator('#client-switcher').count()) {
      const v = await session.page.locator('#client-switcher').inputValue();
      idOk = v === wantId;
    }
    if (!nameOk || !idOk) {
      throw new Error(
        `ABORT preflight: sandbox Client không khớp «${wantName}» (id ${wantId}).`
      );
    }
    return {
      ok: true,
      clientName: wantName,
      clientId: wantId,
      useDefault: !!cfg.sandboxUseDefaultClient,
    };
  } finally {
    if (session && session.browser) {
      try {
        await session.browser.close();
      } catch (_) {}
    }
  }
}

module.exports = { assertSandboxClient };
