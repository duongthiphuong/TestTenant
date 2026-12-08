/** Probe modal Cấu hình sau khi chọn nhóm Shared documents. */
const W = require('./w3-lib');
(async () => {
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A');
  const ids = {};
  for (const a of ['chu_tri', 'thanh_vien', 'thu_ky']) {
    try { ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id; } catch { ids[a] = null; }
  }
  const tpl = await W.findTemplate(adm);
  const m = await W.seedMeeting(adm, ids, tpl, { tag: 'TLP_PROBE3', tomorrow: { hh: 11 }, durMin: 60 });
  const p = adm.page;
  await p.goto(W.BASE + '/admin/meetings/' + m.id + '/config', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500);
  await p.locator('.ant-tabs-tab').filter({ hasText: /Tài liệu/i }).first().click({ force: true });
  await p.waitForTimeout(1500);
  await p.getByText(/Shared documents/i).first().click({ force: true });
  await p.waitForTimeout(1200);
  await p.locator('button').filter({ hasText: /^\s*Cấu hình\s*$/ }).first().click({ force: true });
  await p.waitForTimeout(2000);
  const info = await p.evaluate(() => {
    const modal = [...document.querySelectorAll('.ant-modal-container, .ant-drawer-content, [role=dialog]')]
      .filter((e) => e.getClientRects().length).pop();
    const root = modal || document.body;
    const text = root.innerText.replace(/\s+/g, ' ').slice(0, 1200);
    const labels = [...root.querySelectorAll('label, .ant-form-item-label, .ant-form-item-required')]
      .filter((e) => e.getClientRects().length)
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const selects = [...root.querySelectorAll('.ant-select, .ant-tree-select')].filter((e) => e.getClientRects().length)
      .map((e) => {
        const lab = (e.closest('.ant-form-item') || {}).innerText || '';
        return { lab: lab.replace(/\s+/g, ' ').trim().slice(0, 100), text: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 80) };
      });
    const switches = [...root.querySelectorAll('.ant-switch')].map((e) => ({
      on: e.classList.contains('ant-switch-checked'),
      near: ((e.closest('.ant-form-item') || e.parentElement || {}).innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
    }));
    return { text, labels, selects, switches, hasModal: !!modal };
  });
  console.log(JSON.stringify(info, null, 2));
  await W.cleanupMeeting(adm, m.id, m.title).catch(() => null);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
