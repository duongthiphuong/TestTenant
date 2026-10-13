/**
 * Dò lại selector popup «Sắp xếp chỗ ngồi» (SDC) — nguyên nhân 9 BLOCKED `locator.click Timeout` + 4 FAIL nghi lỗi dụng cụ.
 * Dựng 1 phòng (có ảnh) + 1 phiên QA-AUTOTEST, mở popup, chọn sơ đồ, dump cấu trúc, thử từng thao tác timeout 4s, dọn.
 *   node --use-system-ca projects/HKG/probe-w6-sdc-selectors.js
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const RUN = W.RUN_ID;
const OUT = path.join(__dirname, 'results', 'probe-w6-sdc-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19));
fs.mkdirSync(OUT, { recursive: true });
const PNG = path.join(W.FIX, 'valid_png_500KB.png');
const log = [];
const say = (k, v) => { const s = `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`; log.push(s); console.log(s); };

(async () => {
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A'); const page = adm.page;
  const ids = {}; for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);
  const roomName = `QA-AUTOTEST SDC_PROBE ${RUN} Phòng`;
  let meeting = null; let roomCreated = false;
  const searchRoom = async (q) => { const s = page.locator('input[placeholder="Tìm theo tên, mã phòng"]'); await s.fill(q); await s.press('Enter'); await page.waitForTimeout(2500); return page.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.map((r) => r.innerText.replace(/\s+/g, ' ').trim())); };
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => null);
  const seatModal = () => W.visibleLast(page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /Sắp xếp chỗ ngồi/ }).filter({ hasNotText: 'Cập nhật phiên họp' }));
  const dump = async (tag) => {
    const sm = await seatModal(); if (!sm) { say(tag, 'KHÔNG thấy modal'); return; }
    const info = await sm.evaluate((root) => {
      const vis = (e) => e.getClientRects().length > 0;
      const d = (e) => ({ tag: e.tagName.toLowerCase(), cls: (e.className && e.className.baseVal === undefined ? e.className : '').toString().slice(0, 90), aria: e.getAttribute('aria-label'), title: e.getAttribute('title'), type: e.getAttribute('type'), ph: e.getAttribute('placeholder'), text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 50), disabled: e.disabled || e.getAttribute('aria-disabled') === 'true' || e.classList.contains('ant-btn-disabled'), box: (() => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; })() });
      return {
        buttons: [...root.querySelectorAll('button')].filter(vis).map(d),
        inputs: [...root.querySelectorAll('input')].filter(vis).map(d),
        selects: [...root.querySelectorAll('.ant-select')].filter(vis).map((s) => ({ cls: s.className.slice(0, 80), text: s.innerText.replace(/\s+/g, ' ').trim(), placeholder: (s.querySelector('.ant-select-selection-placeholder') || {}).innerText || null, item: (s.querySelector('.ant-select-selection-item') || {}).innerText || null })),
        checkboxes: [...root.querySelectorAll('.ant-checkbox-wrapper, .ant-checkbox')].filter(vis).length,
        text: root.innerText.replace(/\s+/g, ' ').trim().slice(0, 700),
      };
    });
    say(tag + '.buttons', info.buttons); say(tag + '.inputs', info.inputs); say(tag + '.selects', info.selects); say(tag + '.checkboxes', info.checkboxes); say(tag + '.text', info.text);
    fs.writeFileSync(path.join(OUT, tag + '.html'), await sm.evaluate((e) => e.outerHTML));
  };
  try {
    // 1. phòng + ảnh
    await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
    await page.locator('button').filter({ hasText: 'Thêm mới' }).first().click({ timeout: 8000 }); await page.waitForTimeout(2000);
    await page.locator('input[placeholder="Nhập tên phòng họp"]').fill(roomName);
    await page.locator('input[type=file][accept*=png]').first().setInputFiles(PNG); await page.waitForTimeout(3000);
    const dlg = page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: 'Chọn từ thư viện tài liệu' }).last();
    await dlg.getByRole('button', { name: /^Lưu$/ }).last().click(); await W.toastPoll(page, 14); roomCreated = true; await page.waitForTimeout(1500);
    const roomId = await W.findRoom(adm, roomName); say('roomId', !!roomId);
    meeting = await W.seedMeeting(adm, ids, tpl, { tag: 'SDC_PROBE', tomorrow: { hh: 9 }, durMin: 90, locationId: roomId }); say('meeting', meeting.id.slice(0, 8));

    // 2. mở form Sửa → tab Sơ đồ → popup
    await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await page.waitForTimeout(2200);
    const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first(); await s.fill(meeting.title); await s.press('Enter'); await page.waitForTimeout(2800);
    await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: meeting.title }).first().locator('button[aria-label="Sửa"]').first().click(); await page.waitForTimeout(4200);
    await W.clickText(page, /^\s*Sơ đồ chỗ ngồi\s*$/, '.ant-tabs-tab'); await page.waitForTimeout(1800);
    const ed = await W.visibleLast(page.locator('[role=dialog].ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' }));
    await (await W.visibleLast(ed.locator('button').filter({ hasText: /Chọn sơ đồ phòng họp|Sắp xếp chỗ ngồi/ }))).click(); await page.waitForTimeout(3000);
    await dump('A-mac-dinh'); await shot('A-mac-dinh');

    // 3. chọn sơ đồ
    let sm = await seatModal();
    await (await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2500);
    const pk = await W.visibleLast(page.locator('.seating-room-image-drawer'));
    say('drawer', pk ? (await pk.innerText()).replace(/\s+/g, ' ').slice(0, 200) : 'KHÔNG thấy drawer');
    if (pk) {
      fs.writeFileSync(path.join(OUT, 'drawer.html'), await pk.evaluate((e) => e.outerHTML));
      say('drawer.cands', await pk.evaluate((root) => [...root.querySelectorAll('*')].filter((e) => e.getClientRects().length && (/check|radio|select|tick/i.test(String(e.className && e.className.baseVal === undefined ? e.className : '')) || e.tagName === 'INPUT' || e.getAttribute('role') === 'checkbox')).map((e) => ({ tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 80), type: e.getAttribute('type'), role: e.getAttribute('role'), box: (() => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; })() }))));
      for (const [lbl, loc] of [['input', pk.locator('input')], ['role-checkbox', pk.getByRole('checkbox')], ['label', pk.locator('label')]]) say('drawer.' + lbl + '.count', await loc.count());
      const cb = pk.getByRole('checkbox').first();
      if (await cb.count()) await cb.check({ timeout: 4000 }).then(() => say('drawer.getByRole.check', 'OK')).catch((e) => say('drawer.getByRole.check', 'LỖI ' + e.message.split('\n')[0]));
      else { await page.mouse.click(931, 243); say('drawer.mouse.click', '(931,243)'); }
      await page.waitForTimeout(600); await shot('B-drawer'); await (await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }))).click({ timeout: 4000 }).catch((e) => say('drawer.xacnhan.err', e.message.split('\n')[0])); await page.waitForTimeout(3000); }
    await dump('C-sau-chon-so-do'); await shot('C-sau-chon-so-do');

    // 4. thử từng thao tác, timeout ngắn
    sm = await seatModal();
    const tryClick = async (label, loc) => { const el = await W.visibleLast(loc); if (!el) { say('try.' + label, 'KHÔNG tìm thấy'); return false; } try { await el.click({ timeout: 4000 }); say('try.' + label, 'click OK'); return true; } catch (e) { say('try.' + label, 'LỖI: ' + e.message.split('\n').slice(0, 4).join(' | ')); return false; } };
    await tryClick('chon-tat-ca', sm.locator('button').filter({ hasText: /Chọn tất cả/ })); await page.waitForTimeout(700); await dump('D-sau-chon-tat-ca'); await shot('D-sau-chon-tat-ca');
    sm = await seatModal();
    await tryClick('them-vao-so-do', sm.locator('button').filter({ hasText: /Thêm vào sơ đồ/ })); await page.waitForTimeout(2200); await dump('E-sau-them'); await shot('E-sau-them');

    // thẻ người: nút bên trong
    sm = await seatModal();
    const card = await sm.evaluate(() => { const out = []; document.querySelectorAll('.ant-modal-content, .ant-modal-container, .ant-drawer-content').forEach(() => {}); return out; });
    const names = ['QA-AUTOTEST Thư ký', 'QA-AUTOTEST Hỗ trợ'];
    for (const n of names) {
      const node = sm.getByText(n, { exact: true }).first(); const c = await node.count(); say('the.' + n + '.count', c);
      if (c) say('the.' + n + '.ancestors', await node.evaluate((e) => { const a = []; let x = e; for (let i = 0; i < 5 && x; i++, x = x.parentElement) a.push({ tag: x.tagName.toLowerCase(), cls: (x.className || '').toString().slice(0, 70), buttons: x.querySelectorAll('button').length, svg: x.querySelectorAll('svg, .anticon').length, text: (x.innerText || '').replace(/\s+/g, ' ').slice(0, 60) }); return a; }));
    }
    // nút «+» trên thẻ + dropdown Syncfusion
    { const li = sm.locator('li.e-list-item').filter({ hasText: 'QA-AUTOTEST Thư ký' }).first(); const b = li.locator('button').first(); say('the.btn', { count: await li.locator('button').count(), cls: await b.getAttribute('class').catch(() => null), disabled: await b.isDisabled().catch(() => null) }); await b.click({ timeout: 4000 }).then(() => say('the.btn.click', 'OK')).catch((e) => say('the.btn.click', 'LỖI ' + e.message.split('\n')[0])); await page.waitForTimeout(1500); await dump('G-sau-bam-cong'); await shot('G-sau-bam-cong'); }
    sm = await seatModal();
    const sf = sm.locator('input.e-dropdownbase[placeholder="Lọc theo vai trò"]'); say('sf.count', await sf.count());
    for (let i = 0; i < await sf.count(); i++) { await sf.nth(i).click({ timeout: 4000 }).catch((e) => say('sf.' + i, 'LỖI ' + e.message.split('\n')[0])); await page.waitForTimeout(900); say('sf.' + i + '.opts', await page.locator('.e-popup-open .e-list-item').evaluateAll((e) => e.filter((x) => x.getClientRects().length).map((x) => x.innerText.replace(/\s+/g, ' ').trim()))); await shot('H-sf-' + i); await page.keyboard.press('Escape'); await page.waitForTimeout(500); }
    // dropdown lọc vai trò (antd — popup này không dùng)
    const selects = sm.locator('.ant-select');
    say('select.count', await selects.count());
    for (let i = 0; i < await selects.count(); i++) {
      const sel = selects.nth(i); if (!(await sel.isVisible().catch(() => false))) continue;
      try { await sel.click({ timeout: 4000 }); await page.waitForTimeout(900); } catch (e) { say('select.' + i, 'LỖI click: ' + e.message.split('\n')[0]); continue; }
      say('select.' + i + '.opts', await page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim())));
      await shot('F-select-' + i); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    }
  } catch (e) { say('LỖI', String(e.stack || e).split('\n').slice(0, 5).join(' | ')); } finally {
    // dọn: đóng popup/form không lưu, xóa phiên, xóa phòng (guard tên + RUN_ID)
    try { const sm = await seatModal(); if (sm) await (await W.visibleLast(sm.locator('button').filter({ hasText: /^\s*Hủy\s*$/ })))?.click({ timeout: 3000 }).catch(() => null); await page.waitForTimeout(1000);
      const ed = await W.visibleLast(page.locator('[role=dialog].ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' })); if (ed) { await (await W.visibleLast(ed.locator('button').filter({ hasText: /^\s*Đóng\s*$/ })))?.click({ timeout: 3000 }).catch(() => null); await page.waitForTimeout(1000); await W.dlgBtn(page, /^(Xác nhận|Đồng ý|OK|Có|Không lưu)$/).catch(() => null); } } catch (_) { /* tiếp tục dọn */ }
    if (meeting) { const r = await W.cleanupMeeting(adm, meeting.id, meeting.title).catch((e) => ({ steps: ['ERR ' + e.message], left: '?' })); say('dọn.phiên', `${r.steps.join('→')}; còn ${r.left}`); }
    if (roomCreated) {
      if (!/QA-AUTOTEST/.test(roomName) || !roomName.includes(RUN)) throw new Error('guard');
      let last = '';
      for (let i = 0; i < 4; i++) {
        await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
        const hit = (await searchRoom(roomName)).filter((r) => r.includes(roomName)); if (hit.length !== 1) { last = `không xóa: ${hit.length} dòng khớp`; if (!hit.length) { last = 'còn 0 dòng'; break; } }
        else { await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: roomName }).first().locator('button[aria-label="Xóa"]').click(); await page.waitForTimeout(1200); await W.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK)$/); const t = await W.toastPoll(page, 10); last = `«${t}»; còn ${(await searchRoom(roomName)).filter((r) => r.includes(roomName)).length} dòng`; if (/còn 0 dòng/.test(last)) break; }
        await page.waitForTimeout(20000);
      }
      say('dọn.phòng', last);
    }
    fs.writeFileSync(path.join(OUT, 'PROBE.log'), log.join('\n'));
    await browser.close(); console.log('Kết quả:', OUT);
  }
})().catch((e) => { console.error(e); process.exit(1); });
