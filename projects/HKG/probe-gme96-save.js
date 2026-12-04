/** Probe: upload giấy mời + Lưu → API có file không? */
const W = require('./w6-lib');

(async () => {
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A');
  const page = adm.page;
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  }
  const tpl = await W.findTemplate(adm);
  const m = await W.seedMeetingFree(adm, ids, tpl, { tag: 'PROBE_GM', durMin: 45, attendees: ['chu_tri', 'thanh_vien', 'ho_tro'] });
  console.log('seed', m.id, 'D+' + m.slot.dayOffset, m.slot.hh + ':00');

  await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  if (await s.count()) { await s.fill(m.title); await s.press('Enter'); await page.waitForTimeout(2500); }
  await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"]').first().click();
  await page.waitForTimeout(4000);
  for (let i = 0; i < 6; i++) { await page.keyboard.press('PageDown'); await page.waitForTimeout(100); }
  const adv = page.locator('.ant-collapse-header').filter({ hasText: /Giấy mời và thông báo|Cấu hình nâng cao/i });
  if (await adv.count()) { await adv.first().click({ force: true }); await page.waitForTimeout(1000); }

  const btns = await page.locator('button').evaluateAll((els) => els.map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => /giấy|tải|thêm|tạo|chọn|lưu/i.test(t)).slice(0, 25));
  console.log('btns', btns);
  const inputs = await page.locator('input[type=file]').count();
  console.log('file inputs', inputs);

  const buf = await W.makeDocx('probe gm');
  const file = { name: 'QA-AUTOTEST PROBE_GM.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: buf };
  const chooserP = page.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null);
  const zone = page.getByText(/Kéo thả tệp giấy mời/i).first();
  if (await zone.count()) await zone.click().catch(() => null);
  else await page.locator('button').filter({ hasText: /Tải lên|Thêm giấy/ }).first().click().catch(() => null);
  await page.waitForTimeout(800);
  const chooser = await chooserP;
  if (chooser) { await chooser.setFiles(file); console.log('via chooser'); }
  else if (inputs) { await page.locator('input[type=file]').last().setInputFiles(file); console.log('via input'); }
  else console.log('NO UPLOAD PATH');
  await page.waitForTimeout(3000);

  const body = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  console.log('has File chờ', /File chờ xác nhận/.test(body));
  console.log('has PROBE name', /PROBE_GM/.test(body));

  const modal = page.locator('.ant-modal-content,.ant-modal-container').filter({ hasText: 'Thêm giấy mời' });
  console.log('modal thêm', await modal.count());
  if (await modal.count()) {
    await modal.last().locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).click();
    await page.waitForTimeout(2500);
  }

  const rows = await page.evaluate(() => [...document.querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter((r) => r.getClientRects().length).map((r) => r.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /PROBE|docx|giấy/i.test(t)));
  console.log('rows before save', rows);

  const respP = page.waitForResponse((r) => /meeting-config/i.test(r.url()) && r.request().method() !== 'GET', { timeout: 20000 }).catch(() => null);
  await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click();
  const resp = await respP;
  console.log('save resp', resp && resp.status(), resp && resp.url());
  if (resp) console.log('save body', (await resp.text()).slice(0, 300));
  await page.waitForTimeout(2500);
  const toast = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
  console.log('toast', toast);

  const cfg = await adm.api('GET', '/api/meeting-config/' + m.id);
  const keys = Object.keys(cfg.json || {});
  console.log('cfg keys', keys);
  for (const k of keys) {
    const v = cfg.json[k];
    if (Array.isArray(v) && v.length) console.log('arr', k, v.length, JSON.stringify(v[0]).slice(0, 220));
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const k2 of Object.keys(v)) {
        if (Array.isArray(v[k2]) && v[k2].length) console.log('nest', k + '.' + k2, v[k2].length, JSON.stringify(v[k2][0]).slice(0, 200));
      }
    }
  }
  const blob = JSON.stringify(cfg.json);
  console.log('invite-ish', [...new Set(blob.match(/Invitation|Invite|GiayMoi|giayMoi|meetingFiles|MeetingFile|attachment|docx/gi) || [])]);

  await W.cleanupMeeting(adm, m.id, m.title);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
