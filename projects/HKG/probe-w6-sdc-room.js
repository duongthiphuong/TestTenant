/** Dò popup «Sơ đồ chỗ ngồi» TRONG PHÒNG (chu_tri) — chưa từng quan sát. node --use-system-ca projects/HKG/probe-w6-sdc-room.js */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const RUN = W.RUN_ID;
const OUT = path.join(__dirname, 'results', 'probe-w6-sdc-room-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19));
fs.mkdirSync(OUT, { recursive: true });
const PNG = path.join(W.FIX, 'valid_png_500KB.png');
const log = [];
const say = (k, v) => { const s = `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`; log.push(s); console.log(s.slice(0, 900)); };

(async () => {
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A'); const page = adm.page;
  const ids = {}; for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);
  const roomName = `QA-AUTOTEST SDC_RPROBE ${RUN} Phòng`;
  let meeting = null; let made = false; let s = null;
  const searchRoom = async (q) => { const i = page.locator('input[placeholder="Tìm theo tên, mã phòng"]'); await i.fill(q); await i.press('Enter'); await page.waitForTimeout(2500); return page.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.map((r) => r.innerText.replace(/\s+/g, ' ').trim())); };
  try {
    await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
    await page.locator('button').filter({ hasText: 'Thêm mới' }).first().click({ timeout: 8000 }); await page.waitForTimeout(2000);
    await page.locator('input[placeholder="Nhập tên phòng họp"]').fill(roomName);
    await page.locator('input[type=file][accept*=png]').first().setInputFiles(PNG); await page.waitForTimeout(3000);
    await page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: 'Chọn từ thư viện tài liệu' }).last().getByRole('button', { name: /^Lưu$/ }).last().click();
    await W.toastPoll(page, 14); made = true; await page.waitForTimeout(1500);
    const roomId = await W.findRoom(adm, roomName);
    meeting = await W.seedMeeting(adm, ids, tpl, { tag: 'SDC_RPROBE', startInMin: 3, locationId: roomId }); say('meeting', meeting.id.slice(0, 8));

    s = await W.login(browser, 'chu_tri'); const p = s.page;
    await p.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${meeting.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await W.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(1500); await W.waitClick(p, /Tham gia phiên họp/); await p.waitForTimeout(4000);
    say('join', /join=1/.test(p.url()));
    await p.locator('button:has([aria-label="team"])').last().click({ timeout: 6000 }); await p.waitForTimeout(2200);
    await p.screenshot({ path: path.join(OUT, '1-panel.png') });
    say('nút cạnh ô tìm', await p.locator('button').evaluateAll((bs) => bs.filter((e) => e.getClientRects().length).map((e) => ({ cls: e.className.slice(0, 60), aria: e.getAttribute('aria-label'), ic: [...e.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')), x: Math.round(e.getBoundingClientRect().x), y: Math.round(e.getBoundingClientRect().y) })).filter((o) => o.y > 340 && o.y < 400 && o.x > 1200)));
    const b = p.locator('button[aria-label="Sơ đồ chỗ ngồi"]').first(); say('nút Sơ đồ', await b.count());
    await b.click({ timeout: 5000 }); await p.waitForTimeout(3500);
    const seat = () => W.visibleLast(p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /Sơ đồ chỗ ngồi|Sắp xếp chỗ ngồi/ }));
    const dump = async (t) => {
      const m = await seat(); if (!m) { say(t, 'KHÔNG thấy modal'); return; }
      say(t + '.text', (await m.innerText()).replace(/\s+/g, ' ').slice(0, 700));
      say(t + '.buttons', await m.locator('button').evaluateAll((bs) => bs.filter((e) => e.getClientRects().length).map((e) => ({ t: e.innerText.trim().slice(0, 30), cls: e.className.slice(0, 50), dis: e.disabled }))).catch(() => []));
      say(t + '.inputs', await m.locator('input').evaluateAll((e) => e.filter((x) => x.getClientRects().length).map((x) => ({ cls: x.className.toString().slice(0, 40), ph: x.getAttribute('placeholder') }))).catch(() => []));
      fs.writeFileSync(path.join(OUT, t + '.html'), await m.evaluate((e) => e.outerHTML)); await p.screenshot({ path: path.join(OUT, t + '.png') });
    };
    await dump('2-popup');
    let m = await seat(); const ch = await W.visibleLast(m.locator('button').filter({ hasText: /Chọn sơ đồ/ })); say('nút chọn sơ đồ', !!ch);
    if (ch) {
      await ch.click(); await p.waitForTimeout(2500);
      const pk = await W.visibleLast(p.locator('.seating-room-image-drawer, .ant-drawer-content').filter({ hasText: /Chọn sơ đồ phòng họp/ })); say('drawer', pk ? (await pk.innerText()).replace(/\s+/g, ' ').slice(0, 150) : 'không');
      if (pk) { await pk.getByRole('checkbox').first().check({ timeout: 5000 }).catch((e) => say('chk', e.message.split('\n')[0])); const xn = await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })); if (xn) await xn.click(); await p.waitForTimeout(3000); }
      await dump('3-sau-chon'); m = await seat();
      const all = await W.visibleLast(m.locator('button').filter({ hasText: /^\s*\+?\s*Chọn tất cả\s*$/ }));
      if (all) { await all.click({ timeout: 5000 }).catch((e) => say('all', e.message.split('\n')[0])); await p.waitForTimeout(2000); await dump('4-sau-xep'); }
      m = await seat(); const luu = await W.visibleLast(m.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })); say('nút Lưu', !!luu);
      if (luu) { await luu.click(); say('toast Lưu', await W.toastPoll(p, 14)); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, '5-sau-luu.png') }); say('modal còn', !!(await seat())); }
    }
  } catch (e) { say('LỖI', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } finally {
    if (s) await s.ctx.close().catch(() => null);
    if (meeting) { const r = await W.cleanupMeeting(adm, meeting.id, meeting.title).catch((e) => ({ steps: ['ERR ' + e.message], left: '?' })); say('dọn.phiên', `${r.steps.join('→')}; còn ${r.left}`); }
    if (made) {
      let last = '';
      for (let i = 0; i < 4; i++) {
        await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
        const hit = (await searchRoom(roomName)).filter((r) => r.includes(roomName));
        if (!hit.length) { last = 'còn 0 dòng'; break; }
        if (hit.length > 1) { last = 'nhiều dòng — không xóa'; break; }
        await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: roomName }).first().locator('button[aria-label="Xóa"]').click(); await page.waitForTimeout(1200); await W.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK)$/); await W.toastPoll(page, 10); await page.waitForTimeout(20000);
      }
      say('dọn.phòng', last);
    }
    fs.writeFileSync(path.join(OUT, 'PROBE.log'), log.join('\n')); await browser.close(); console.log('Kết quả:', OUT);
  }
})();
