/**
 * Probe nhanh: seed → Form.open (/edit shell) → tab Tài liệu → addTopic → save.
 *   node --use-system-ca projects/HKG/probe-form-edit-shell.js
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');
const { Form } = require('./w4-form');

(async () => {
  const out = { ok: false, url: '', tabs: [], shell: 0, topic: null, toast: '', err: null };
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  }
  const tpl = await L.findTemplate(adm);
  let m;
  try {
    m = await L.seedMeeting(adm, ids, tpl, { tag: 'PROBE_FORM', tomorrow: { hh: 9 }, durMin: 120 });
    const D = Form(adm.page, m); D.adm = adm; D.out = path.join(__dirname, 'results', '_probe-form');
    fs.mkdirSync(D.out, { recursive: true });
    await D.open();
    out.url = adm.page.url();
    out.shell = await adm.page.locator('.meeting-page-shell-container, .ant-modal.meeting-page-shell-container').count();
    out.tabs = await adm.page.locator('.ant-tabs-tab').allTextContents().catch(() => []);
    out.tabs = out.tabs.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const i = await D.addTopic(`QA-AUTOTEST PROBE_FORM ${L.RUN_ID} CĐ1`);
    out.topic = i;
    out.toast = await D.save();
    out.ok = /thành công/i.test(out.toast || '') || out.shell > 0;
    await D.closeConfirm().catch(() => null);
  } catch (e) {
    out.err = String(e && e.message || e).split('\n')[0].slice(0, 300);
  }
  if (m) await L.cleanupMeeting(adm, m.id, m.title).catch(() => null);
  await browser.close();
  console.log(JSON.stringify(out, null, 2));
  process.exit(out.ok ? 0 : 2);
})().catch((e) => { console.error(e); process.exit(1); });
