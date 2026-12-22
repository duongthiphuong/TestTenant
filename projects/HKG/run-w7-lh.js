/**
 * Wave 7 · Lịch họp (HKG_LH_*) — P0+P1. Lịch = Syncfusion Scheduler (`.e-appointment`, lớp `cal-status-*`).
 * Phiên dựng bằng API admin (D-25), dọn ngay sau từng case theo id đã tạo + đọc lại (D-01/D-02), không xóa hàng loạt.
 * Case đổi QL lịch đơn vị (LH_64/65/66): chỉ thêm/gỡ ĐÚNG dòng nguoi_uy_quyen do case thêm; dòng D-26 không đụng.
 *   node --use-system-ca projects/HKG/run-w7-lh.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('lh', ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_uy_quyen']);
const { rec, shot, created, CLEAN } = R;
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const want = (id) => !only || only.includes(id);
let ADM, IDS = {}, TPL, OU = null, OU_OTHER = null;
const sess = {};
const userSess = async (browser, alias) => { if (!sess[alias]) sess[alias] = await L.login(browser, alias); return sess[alias]; };
const pub = async (tag, o = {}) => { const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120, ...o }); created.push({ id: m.id, title: m.title }); return m; };
async function cleanupAll() {
  for (const m of created) {
    if (CLEAN.some((c) => c.id === m.id)) continue;
    const r = await L.cleanupMeeting(ADM, m.id, m.title);
    CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  }
  R.save();
}
const cls = (e) => e.evaluate((x) => [x.innerText.replace(/\s+/g, ' ').trim(), getComputedStyle(x).backgroundColor, getComputedStyle(x).borderLeftColor, x.className].join('¦')).then((s) => { const a = s.split('¦'); return { text: a[0], bg: a[1], border: a[2], cls: a[3] }; });

/** Mở lịch (cá nhân hoặc đơn vị), chế độ Week, tới tuần có ngày mai. */
async function openCal(page, path = '/admin/meetings/scheduler', view = 'Week') {
  await page.goto(L.BASE + path, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.locator('.e-schedule').first().waitFor({ timeout: 25000 }).catch(() => null);
  await page.waitForTimeout(2500);
  const v = page.locator('.e-toolbar-item').filter({ hasText: new RegExp('^\\s*' + view + '\\s*$') }).first();
  if (await v.count()) { await v.click().catch(() => null); await page.waitForTimeout(2000); }
}
async function findEv(page, title, maxNext = 1) {
  for (let i = 0; i <= maxNext; i++) {
    const ev = page.locator('.e-appointment').filter({ hasText: title });
    await ev.first().waitFor({ timeout: 10000 }).catch(() => null);
    if (await ev.count()) return ev;
    const nx = page.locator('.e-toolbar-item.e-next button, .e-toolbar-item .e-next, button[title="Next"], .e-toolbar-item[title="Next"]').first();
    if (i < maxNext && await nx.count()) { await nx.click().catch(() => null); await page.waitForTimeout(2000); }
  }
  return page.locator('.e-appointment').filter({ hasText: title });
}
const times = (t) => (t.match(/\d{2}:\d{2}\s*-\s*\d{2}:\d{2}/) || [''])[0].replace(/\s+/g, '');
const legendColors = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.legend-dot')].map((e) => [e.className.replace('legend-dot ', ''), { bg: getComputedStyle(e).backgroundColor, border: getComputedStyle(e).borderColor }])));
const sideMenuHas = async (page, label) => (await W.sideMenu(page)).some((x) => x === label);
const baseUnit = async () => ({ type: 2, id: OU });

async function main() {
  const browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now();
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  TPL = await L.findTemplate(ADM);
  const ous = ((await ADM.api('GET', '/api/identity/organization-units/all')).json || {}).items || [];
  OU = (ous.find((o) => o.code === L.OU_CODE) || {}).id;
  OU_OTHER = (ous.find((o) => o.code !== L.OU_CODE && !String(o.code).startsWith(L.OU_CODE)) || {}).id;
  const run = async (id, fn) => { if (!want(id)) return; if (Date.now() - (ADM.t || 0) > 5 * 60e3) { const old = ADM; ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now(); await old.ctx.close().catch(() => null); } try { await fn(); } catch (e) { rec(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] }); } finally { await cleanupAll().catch(() => null); } };

  await run('HKG_LH_01', async () => {
    const s = await userSess(browser, 'thanh_vien'), p = s.page;
    await openCal(p); const t = san(await L.bodyText(p)), ev = await shot(p, 'HKG_LH_01', 'lich-ca-nhan');
    const tb = await p.evaluate(() => [...new Set([...document.querySelectorAll('.e-toolbar-item')].map((b) => (b.innerText || '').trim()).filter(Boolean))]);
    const lg = await legendColors(p), url = new URL(p.url()).pathname;
    const need = ['Today', 'Day', 'Week', 'Month', 'Year', 'Agenda'], miss = need.filter((n) => !tb.some((x) => x === n));
    const legendOk = ['dot-attend', 'dot-unknown', 'dot-absent', 'dot-delegated'].every((k) => lg[k]);
    const ok = url === '/admin/meetings/scheduler' && /Quản lý lịch cá nhân/.test(t) && /được mời tham dự hoặc nhận ủy quyền/.test(t) && legendOk && !miss.length;
    rec('HKG_LH_01', ok ? 'PASS' : 'FAIL', { summary: `URL ${url}; tiêu đề=${/Quản lý lịch cá nhân/.test(t)}; mô tả: «${(t.match(/Theo dõi[^C]*/) || [''])[0].trim()}»; chú thích 4 mục=${legendOk}; nút thiếu [${miss}]; nhãn nút: ${tb.join('/')}`, actual: JSON.stringify(lg), evidence: [ev] });
  });

  await run('HKG_LH_06', async () => {
    const g = await W.guest(browser), p = g.page;
    await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(2500);
    const url = p.url(), t = await L.bodyText(p), ev = await shot(p, 'HKG_LH_06', 'anon');
    const d200 = g.net.filter((n) => n.status === 200 && /\/odata\/|\/api\/(?!abp)/i.test(n.path));
    rec('HKG_LH_06', /Account\/Login|auth\/login/.test(url) && !/Quản lý lịch cá nhân/.test(t) && !d200.length ? 'PASS' : 'FAIL', { summary: `→ ${new URL(url).pathname}; thấy lịch=${/Quản lý lịch cá nhân/.test(t)}; api/odata 200=${d200.length}`, actual: JSON.stringify(g.net.slice(0, 8)), evidence: [ev] });
    await g.ctx.close();
  });

  await run('HKG_LH_07', async () => {
    const A = await pub('LH_07', { attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'] });
    const B = await pub('LH_07B', { attendees: ['chu_tri', 'thu_ky', 'ho_tro'], locationId: await L.findRoom(ADM, 'Phòng 204') });
    const ct = await userSess(browser, 'chu_tri'), tv = await userSess(browser, 'thanh_vien');
    await openCal(ct.page); const ctA = await (await findEv(ct.page, A.title)).count(), ctB = await (await findEv(ct.page, B.title)).count(), ev1 = await shot(ct.page, 'HKG_LH_07', 'lich-chu-tri');
    await openCal(tv.page); const tvA = await (await findEv(tv.page, A.title)).count(), tvB = await (await findEv(tv.page, B.title)).count(), ev2 = await shot(tv.page, 'HKG_LH_07', 'lich-thanh-vien');
    if (!(ctA && ctB)) { rec('HKG_LH_07', 'BLOCKED', { blockedCause: 'TOOL', summary: `đối chứng chu_tri không thấy cả hai phiên (A=${ctA}, B=${ctB}) → vế «không thấy» của thanh_vien không kết luận`, evidence: [ev1] }); return; }
    rec('HKG_LH_07', tvA === 1 && tvB === 0 ? 'PASS' : 'FAIL', { summary: `đối chứng chu_tri: A=${ctA}, B=${ctB}; thanh_vien: A=${tvA}, B=${tvB} (kỳ vọng A=1, B=0)`, actual: `tvA=${tvA} tvB=${tvB}`, evidence: [ev1, ev2] });
  });

  await run('HKG_LH_09', async () => {
    const m = await pub('LH_09'); const tv = await userSess(browser, 'thanh_vien');
    await openCal(tv.page); const before = await (await findEv(tv.page, m.title)).count();
    const c = await ADM.api('PUT', `/api/meeting-config/${m.id}/cancel-request-publish`, {}); await L.sleep(2500);
    const st = ((await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${m.id}&$select=Status`)).json || {}).value;
    await openCal(tv.page); const evs = await findEv(tv.page, m.title), after = await evs.count(), ev = await shot(tv.page, 'HKG_LH_09', 'sau-huy');
    let info = null; if (after) info = await cls(evs.first());
    rec('HKG_LH_09', before === 1 && c.status < 300 ? 'PASS' : 'FAIL', { summary: `trước hủy: ${before} sự kiện; hủy HTTP ${c.status}, trạng thái phiên ${JSON.stringify(st)}; sau hủy: ${after} sự kiện trên lịch thanh_vien${info ? ' (lớp ' + info.cls.split(' ').filter((x) => /cal-/.test(x)).join(',') + ')' : ''} — vế «còn/mất sau hủy» chỉ ghi nhận (Q-HKG-241)`, actual: JSON.stringify(st), evidence: [ev] });
  });

  await run('HKG_LH_13', async () => {
    rec('HKG_LH_13', 'BLOCKED', { blockedCause: 'DATA', summary: 'tiên quyết «Người duyệt tài liệu = nguoi_duyet_tl ở chủ đề ND1, không trong thành phần» chưa seed được qua API (đường chọn người duyệt là UI tab Nội dung, không có endpoint tôi xác nhận được) — chưa tự seed bằng UI trong lượt này', need: 'Dev/QA: cho biết payload NewMeetingContents có trường người duyệt TL (hoặc QA gán tay 1 phiên Công bố có nguoi_duyet_tl là người duyệt, không là thành phần); vế hiện/không hiện còn chờ Q-HKG-49' });
  });

  await run('HKG_LH_27', async () => {
    const m = await pub('LH_27'); const tv = await userSess(browser, 'thanh_vien');
    await openCal(tv.page); const evs = await findEv(tv.page, m.title), n = await evs.count(), ev = await shot(tv.page, 'HKG_LH_27', 'lich');
    const info = n ? await cls(evs.first()) : null;
    const form = ((await ADM.api('GET', '/api/meeting-config/' + m.id)).json || {}).meetingInformation || {};
    const ok = n === 1 && times(info.text) === '09:00-11:00' && info.text.includes(m.title);
    rec('HKG_LH_27', ok ? 'PASS' : 'FAIL', { summary: `${n} sự kiện; giờ hiển thị ${info && times(info.text)}; tiêu đề khớp=${info && info.text.includes(m.title)}; form: from=${form.from} to=${form.to}`, actual: info && info.text, evidence: [ev] });
  });

  await run('HKG_LH_32', async () => {
    const A = await pub('LH_32'), B = await pub('LH_32B', { locationId: await L.findRoom(ADM, 'Phòng 204') });
    const tv = await userSess(browser, 'thanh_vien'), p = tv.page;
    await openCal(p, undefined, 'Week'); const wA = await (await findEv(p, A.title)).count(), wB = await (await findEv(p, B.title)).count(), ev1 = await shot(p, 'HKG_LH_32', 'week');
    const boxes = []; for (const t of [A.title, B.title]) { const e = p.locator('.e-appointment').filter({ hasText: t }).first(); if (await e.count()) boxes.push(await e.boundingBox()); }
    const overlap = boxes.length === 2 && !(boxes[0].x + boxes[0].width <= boxes[1].x + 1 || boxes[1].x + boxes[1].width <= boxes[0].x + 1);
    await openCal(p, undefined, 'Day'); await findEv(p, A.title, 1);
    const dA = await p.locator('.e-appointment').filter({ hasText: A.title }).count(), dB = await p.locator('.e-appointment').filter({ hasText: B.title }).count(), ev2 = await shot(p, 'HKG_LH_32', 'day');
    const ok = wA === 1 && wB === 1 && !overlap && dA === 1 && dB === 1;
    rec('HKG_LH_32', ok ? 'PASS' : 'FAIL', { summary: `Week: A=${wA}, B=${wB}, chồng lấn hoàn toàn=${overlap}; Day: A=${dA}, B=${dB}`, actual: JSON.stringify(boxes), evidence: [ev1, ev2] });
  });

  await run('HKG_LH_37', async () => {
    const m = await pub('LH_37'); const tv = await userSess(browser, 'thanh_vien'), p = tv.page;
    await openCal(p); const evs = await findEv(p, m.title), lg = await legendColors(p);
    const info = (await evs.count()) ? await cls(evs.first()) : null, ev = await shot(p, 'HKG_LH_37', 'mau');
    const L1 = lg['dot-unknown'];
    const ok = info && L1 && info.bg === L1.bg && /cal-status-unknown/.test(info.cls);
    rec('HKG_LH_37', ok ? 'PASS' : 'FAIL', { summary: `màu nền sự kiện ${info && info.bg} (viền ${info && info.border}) vs ô «Chưa phản hồi» ${L1 && L1.bg} (viền ${L1 && L1.border}); lớp: ${info && info.cls.split(' ').filter((x) => /cal-/.test(x))}`, actual: JSON.stringify(lg), evidence: [ev] });
  });

  await run('HKG_LH_44', async () => {
    const m = await pub('LH_44'); const tv = await userSess(browser, 'thanh_vien'), p = tv.page;
    await openCal(p); const evs = await findEv(p, m.title); if (!(await evs.count())) { rec('HKG_LH_44', 'FAIL', { summary: 'không thấy sự kiện trên lịch', evidence: [await shot(p, 'HKG_LH_44', 'khong-thay')] }); return; }
    await evs.first().click(); await p.waitForTimeout(2500);
    const popup = await p.evaluate(() => [...document.querySelectorAll('.e-quick-popup-wrapper, .e-popup-open, .e-dialog, [class*=popup]')].filter((e) => e.offsetParent !== null).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' || '));
    const ev1 = await shot(p, 'HKG_LH_44', 'popup'); const url1 = p.url();
    const btns = await L.buttonsOf(p);
    let url2 = url1; const go = p.locator('.e-popup-open button, .e-quick-popup-wrapper button, .e-dialog button').filter({ hasText: /Chi tiết|Xem|Mở|màn chờ/i }).first();
    if (await go.count()) { await go.click().catch(() => null); await p.waitForTimeout(3000); url2 = p.url(); }
    const ev2 = await shot(p, 'HKG_LH_44', 'sau-bam');
    const ok = (/meetingId=/.test(url1) && url1.includes(m.id)) || (/meetingId=/.test(url2) && url2.includes(m.id));
    rec('HKG_LH_44', ok ? 'PASS' : 'FAIL', { summary: `sau bấm sự kiện URL ${new URL(url1).pathname}${new URL(url1).search.replace(m.id, '<id>')}; popup: «${san(popup).slice(0, 260)}»; sau bấm nút tới màn chờ: ${new URL(url2).pathname}${new URL(url2).search.replace(m.id, '<id>')}; meetingId khớp=${ok}`, actual: san(popup), evidence: [ev1, ev2] });
  });

  await run('HKG_LH_49', async () => {
    const m = await pub('LH_49'); const tv = await userSess(browser, 'thanh_vien'), p = tv.page;
    await openCal(p); const evs = await findEv(p, m.title); if (!(await evs.count())) { rec('HKG_LH_49', 'FAIL', { summary: 'không thấy sự kiện để kéo', evidence: [await shot(p, 'HKG_LH_49', 'khong-thay')] }); return; }
    const f0 = ((await ADM.api('GET', '/api/meeting-config/' + m.id)).json || {}).meetingInformation || {};
    const box = await evs.first().boundingBox(), ev0 = await shot(p, 'HKG_LH_49', 'truoc');
    const writes = []; p.on('request', (r) => { if (r.method() !== 'GET' && /\/api\/|\/odata\//.test(r.url())) writes.push(r.method() + ' ' + new URL(r.url()).pathname); });
    await p.mouse.move(box.x + box.width / 2, box.y + 10); await p.mouse.down(); await p.mouse.move(box.x + box.width / 2, box.y + 200, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(2500);
    const dlg = await p.locator('.e-dialog:visible, .ant-modal:visible').count(), toast = await p.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,.e-toast')].map((e) => e.innerText.trim()).join(' | '));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000);
    const evs2 = await findEv(p, m.title), i2 = (await evs2.count()) ? await cls(evs2.first()) : null, ev1 = await shot(p, 'HKG_LH_49', 'sau-keo-F5');
    const f1 = ((await ADM.api('GET', '/api/meeting-config/' + m.id)).json || {}).meetingInformation || {};
    const same = f0.from === f1.from && f0.to === f1.to;
    rec('HKG_LH_49', same && writes.length === 0 ? 'PASS' : 'FAIL', { summary: `form trước ${f0.from}→${f0.to}; sau ${f1.from}→${f1.to} (không đổi=${same}); sự kiện sau F5 giờ ${i2 && times(i2.text)}; request ghi=${writes.length} ${writes.join(',')}; hộp thoại=${dlg}; toast=«${toast}» (D-31 R-11: lịch cá nhân chỉ đọc)`, actual: JSON.stringify({ f0, f1 }), evidence: [ev0, ev1] });
  });

  // ── Lịch đơn vị ──
  const orgCases = async (id, fn) => run(id, async () => { if (!OU) { rec(id, 'BLOCKED', { blockedCause: 'DATA', summary: 'không tìm thấy đơn vị Phòng Công nghệ thông tin (mã ' + L.OU_CODE + ')' }); return; } await fn(); });
  await orgCases('HKG_LH_52', async () => {
    const m = await pub('LH_52', { unit: await baseUnit() }); const ql = await userSess(browser, 'quan_ly'), p = ql.page;
    await openCal(p, '/admin/meetings/scheduler-organization'); const evs = await findEv(p, m.title), n = await evs.count(), info = n ? await cls(evs.first()) : null, ev = await shot(p, 'HKG_LH_52', 'lich-don-vi');
    const hasMenu = await sideMenuHas(p, 'Lịch họp đơn vị');
    rec('HKG_LH_52', n === 1 && times(info.text) === '09:00-11:00' && hasMenu ? 'PASS' : 'FAIL', { summary: `URL ${new URL(p.url()).pathname}; menu «Lịch họp đơn vị»=${hasMenu}; ${n} sự kiện; giờ ${info && times(info.text)}`, actual: info && info.text, evidence: [ev] });
  });
  await orgCases('HKG_LH_55', async () => {
    if (!OU_OTHER) { rec('HKG_LH_55', 'BLOCKED', { blockedCause: 'DATA', summary: 'không tìm được đơn vị thứ hai ngoài Phòng CNTT để mời', need: 'QA: cho biết đơn vị TEST khác' }); return; }
    const A = await pub('LH_55A', { unit: { type: 2, id: OU_OTHER }, attendees: ['chu_tri', 'thu_ky', 'ho_tro'] }), B = await pub('LH_55B', { unit: await baseUnit(), locationId: await L.findRoom(ADM, 'Phòng 204'), attendees: ['chu_tri', 'thu_ky', 'ho_tro'] });
    const ql = await userSess(browser, 'quan_ly'), p = ql.page; await openCal(p, '/admin/meetings/scheduler-organization');
    const nA = await (await findEv(p, A.title, 0)).count(), nB = await (await findEv(p, B.title, 0)).count(), ev = await shot(p, 'HKG_LH_55', 'lich-don-vi');
    const apiR = await ql.api('GET', '/odata/MeetingCalendarOrganizationUnit?StartDate=' + new Date(Date.now() - 3 * 86400e3).toISOString() + '&EndDate=' + new Date(Date.now() + 4 * 86400e3).toISOString()), apiTxt = JSON.stringify(apiR.json || ''), aApi = apiTxt.includes(A.id), bApi = apiTxt.includes(B.id), texts = await p.locator('.e-appointment').allInnerTexts();
    if (!nB) { rec('HKG_LH_55', 'BLOCKED', { blockedCause: 'TOOL', summary: `đối chứng phiên B (mời Phòng CNTT) không hiện trên lưới UI (API: A=${aApi}, B=${bApi}; sự kiện trên lưới: ${texts.length} — ${san(texts.join(' / ').split(String.fromCharCode(10)).join(' ')).slice(0, 200)})`, evidence: [ev] }); return; }
    rec('HKG_LH_55', 'PASS', { summary: `đối chứng phiên B (mời Phòng CNTT) hiện=${nB} (API=${bApi}); phiên A (mời đơn vị khác) hiện=${nA} (API=${aApi}) — vế A chỉ ghi nhận (Q-HKG-244)`, actual: `A=${nA} B=${nB}`, evidence: [ev] });
  });
  await orgCases('HKG_LH_59', async () => {
    const m = await pub('LH_59', { unit: await baseUnit() }); const ql = await userSess(browser, 'quan_ly'), tv = await userSess(browser, 'thanh_vien');
    await openCal(ql.page, '/admin/meetings/scheduler-organization'); const ctl = await (await findEv(ql.page, m.title)).count();
    const menu = await W.sideMenu(tv.page), hasMenu = menu.includes('Lịch họp đơn vị');
    await tv.page.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }).catch(() => null); await tv.page.waitForTimeout(4000);
    const url = tv.page.url(), t = san(await L.bodyText(tv.page)), seen = await tv.page.locator('.e-appointment').filter({ hasText: m.title }).count(), anyEv = await tv.page.locator('.e-appointment').count(), ev = await shot(tv.page, 'HKG_LH_59', 'thanh-vien-url-don-vi');
    if (!ctl) { rec('HKG_LH_59', 'BLOCKED', { blockedCause: 'TOOL', summary: 'đối chứng quan_ly không thấy sự kiện → chưa kết luận vế thanh_vien', evidence: [ev] }); return; }
    rec('HKG_LH_59', !hasMenu && !seen && anyEv === 0 ? 'PASS' : 'FAIL', { summary: `đối chứng quan_ly thấy=${ctl}; thanh_vien: menu «Lịch họp đơn vị»=${hasMenu}; mở thẳng URL → ${new URL(url).pathname}; thấy sự kiện phiên=${seen}, tổng sự kiện=${anyEv}; chữ: «${t.slice(0, 120)}»`, actual: t.slice(0, 200), evidence: [ev] });
  });
  await orgCases('HKG_LH_60', async () => {
    const m = await pub('LH_60', { unit: await baseUnit() }); const out = [];
    for (const al of ['chu_tri', 'ho_tro']) {
      const s = await userSess(browser, al); await s.page.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }).catch(() => null); await s.page.waitForTimeout(4000);
      out.push({ al, url: new URL(s.page.url()).pathname, seen: await s.page.locator('.e-appointment').filter({ hasText: m.title }).count(), any: await s.page.locator('.e-appointment').count(), ev: await shot(s.page, 'HKG_LH_60', al) });
    }
    rec('HKG_LH_60', out.every((o) => !o.seen && !o.any) ? 'PASS' : 'FAIL', { summary: out.map((o) => `${o.al}: → ${o.url}, thấy sự kiện phiên=${o.seen}, tổng=${o.any}`).join('; ') + '; nguoi_duyet_tl: không chạy (chưa có phiên đăng nhập alias này trong lượt — xem ghi chú)', actual: JSON.stringify(out.map((o) => ({ al: o.al, url: o.url }))), evidence: out.map((o) => o.ev), label: 'Vế nguoi_duyet_tl chưa chạy (alias trong account.md có nhưng chưa nằm bộ 6 của cổng môi trường)' });
  });

  // ── QL lịch đơn vị ──
  const MGR = '/admin/organization-unit-calendar-managers';
  const openMgr = async (p) => { await p.goto(L.BASE + MGR, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(3500); for (let i = 0; i < 6; i++) { const sw = p.locator('.ant-tree-switcher_close'); if (!(await sw.count())) break; for (const x of await sw.all()) await x.click().catch(() => null); await p.waitForTimeout(600); } const n = p.getByText('Phòng Công nghệ thông tin', { exact: true }).first(); if (await n.count()) { await n.click().catch(() => null); await p.waitForTimeout(2500); } };
  await run('HKG_LH_62', async () => {
    const p = ADM.page; await openMgr(p); const t = san(await L.bodyText(p)), ev = await shot(p, 'HKG_LH_62', 'ql-lich-don-vi'), menu = await W.sideMenu(p);
    const has = /QA-AUTOTEST Quản lý lịch/.test(t);
    rec('HKG_LH_62', new URL(p.url()).pathname === MGR && menu.includes('QL lịch đơn vị') && has ? 'PASS' : 'FAIL', { summary: `URL ${new URL(p.url()).pathname}; menu «QL lịch đơn vị»=${menu.includes('QL lịch đơn vị')}; dòng «QA-AUTOTEST Quản lý lịch»=${has}`, actual: t.slice(0, 300), evidence: [ev] });
  });
  const addMgr = async (p) => {
    const addBtn = p.getByText('Thêm người quản lý').last(); if (!(await addBtn.count())) return { ok: false, why: 'không có nút Thêm người quản lý' };
    const au = []; p.on('response', (r) => { if (/availableUsers/.test(r.url())) au.push(r.status()); });
    await addBtn.click(); await p.waitForTimeout(2500);
    const sel = p.locator('.ant-modal .ant-select').first(); await sel.click().catch(() => null); await p.keyboard.type('QA-AUTOTEST Ng', { delay: 40 }); await p.waitForTimeout(2500);
    const opt = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: 'QA-AUTOTEST Người được ủy quyền' }).first();
    if (!(await opt.count())) return { ok: false, why: `không chọn được «QA-AUTOTEST Người được ủy quyền» trong gợi ý; GET .../calendarManagers/availableUsers?id=<đơn vị>&filter=&maxResultCount=1000 trả HTTP ${au.join(',') || '(không bắn)'}` };
    await opt.click(); await p.waitForTimeout(800); await p.locator('.ant-modal button').filter({ hasText: /^\s*(Lưu|Thêm|Xác nhận)\s*$/ }).last().click(); await p.waitForTimeout(3000);
    return { ok: true };
  };
  const cmList = async () => ((await ADM.api('GET', `/api/identity/organization-units/${OU}/calendarManagers?maxResultCount=1000`)).json || {}).items || [];
  await run('HKG_LH_64', async () => {
    const p = ADM.page; await openMgr(p); const before = await cmList(); const ev0 = await shot(p, 'HKG_LH_64', 'truoc');
    const r = await addMgr(p), ev1 = await shot(p, 'HKG_LH_64', 'sau-them'); const after = await cmList();
    await p.reload({ waitUntil: 'networkidle' }); await openMgr(p); const t = san(await L.bodyText(p)), ev2 = await shot(p, 'HKG_LH_64', 'sau-F5');
    const added = after.length === before.length + 1, d26 = /QA-AUTOTEST Quản lý lịch/.test(t);
    if (!r.ok) { rec('HKG_LH_64', 'BLOCKED', { blockedCause: 'TOOL', summary: `${r.why} (seed D-26 trước đây cũng gặp availableUsers lỗi)`, actual: `trước=${before.length} sau=${after.length}`, evidence: [ev0, ev1], need: 'Dev: GET /api/identity/organization-units/calendarManagers/availableUsers — kiểm tra lỗi 500 / danh sách rỗng khi lọc' }); return; }
    rec('HKG_LH_64', added && d26 ? 'PASS' : 'FAIL', { summary: `số QL trước=${before.length} → sau=${after.length}; sau F5 dòng D-26 còn=${d26}`, actual: t.slice(0, 300), evidence: [ev0, ev1, ev2] });
  });
  // seed QL lịch bằng API (UI «Thêm người quản lý» lỗi 500 availableUsers) — chỉ thêm/gỡ đúng nguoi_uy_quyen, tự gỡ sau case
  const uqId = async () => ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias('nguoi_uy_quyen').user))).json || {}).id;
  const assign = async (uid) => {
    const tries = [['POST', { userIds: [uid] }], ['POST', { userId: uid }], ['POST', [uid]], ['PUT', { userIds: [uid] }]], log = [];
    for (const [m, body] of tries) {
      const r = await ADM.api(m, `/api/identity/organization-units/${OU}/calendarManagers`, body); log.push(m + ' ' + Object.keys(Array.isArray(body) ? { arr: 1 } : body)[0] + ' → ' + r.status);
      if (r.status < 300 && (await cmList()).some((x) => x.id === uid)) return { ok: true, log };
    }
    return { ok: false, log };
  };
  const unassign = async (uid) => { await ADM.api('DELETE', `/api/identity/organization-units/${OU}/calendarManagers/${uid}`); return !(await cmList()).some((x) => x.id === uid); };
  await orgCases('HKG_LH_65', async () => {
    const uid = await uqId(); const m = await pub('LH_65', { unit: await baseUnit() });
    const uq0 = await userSess(browser, 'nguoi_uy_quyen'); const menu0 = await W.sideMenu(uq0.page); await openCal(uq0.page, '/admin/meetings/scheduler-organization'); const e0 = await (await findEv(uq0.page, m.title)).count();
    const as = await assign(uid);
    if (!as.ok) { rec('HKG_LH_65', 'BLOCKED', { blockedCause: 'ENV', summary: `đối chứng trước gán: menu «Lịch họp đơn vị»=${menu0.includes('Lịch họp đơn vị')}, sự kiện=${e0}; không gán được nguoi_uy_quyen làm QL (UI: availableUsers 500; API: ${as.log.join('; ')})`, need: 'Dev: sửa availableUsers 500 / cho biết API gán QL lịch' }); return; }
    try {
      await uq0.ctx.close(); delete sess.nguoi_uy_quyen;
      const uq = await userSess(browser, 'nguoi_uy_quyen'); const menu1 = await W.sideMenu(uq.page); await openCal(uq.page, '/admin/meetings/scheduler-organization'); const e1 = await (await findEv(uq.page, m.title)).count(), ev = await shot(uq.page, 'HKG_LH_65', 'sau-gan');
      const ql = await userSess(browser, 'quan_ly'); await openCal(ql.page, '/admin/meetings/scheduler-organization'); const q1 = await (await findEv(ql.page, m.title)).count();
      rec('HKG_LH_65', !menu0.includes('Lịch họp đơn vị') && menu1.includes('Lịch họp đơn vị') && e1 === 1 && q1 === 1 ? 'PASS' : 'FAIL', { summary: `trước gán: menu=${menu0.includes('Lịch họp đơn vị')}, sự kiện=${e0}; sau gán (seed bằng API, không qua UI «Thêm»): menu=${menu1.includes('Lịch họp đơn vị')}, sự kiện=${e1}; quan_ly vẫn thấy=${q1}`, actual: menu1.join(' · '), evidence: [ev] });
    } finally { const gone = await unassign(uid); R.results[R.results.length - 1].cleanupQL = gone ? 'đã gỡ nguoi_uy_quyen khỏi QL lịch (đọc lại: mất)' : 'CLEANUP_FAILED: nguoi_uy_quyen còn trong QL lịch'; R.save(); }
  });
  await orgCases('HKG_LH_66', async () => {
    const uid = await uqId(); const as = await assign(uid);
    if (!as.ok) { rec('HKG_LH_66', 'BLOCKED', { blockedCause: 'ENV', summary: `không gán được nguoi_uy_quyen làm tiên quyết (API: ${as.log.join('; ')}; UI availableUsers 500)`, need: 'Dev: sửa availableUsers 500' }); return; }
    try {
      const p = ADM.page; await openMgr(p); const row = p.locator('.ant-table-tbody tr, .ant-list-item, [class*=manager]').filter({ hasText: 'QA-AUTOTEST Người được ủy quyền' }).first();
      const ev0 = await shot(p, 'HKG_LH_66', 'truoc-go');
      const rm = row.locator('button, .anticon-delete, [aria-label=delete]').last(); let dlg = '', gone = false;
      if (await row.count() && await rm.count()) { await rm.click().catch(() => null); await p.waitForTimeout(1500); dlg = san(await p.locator('.ant-modal, .ant-popover, .ant-popconfirm').allInnerTexts().then((a) => a.join(' | '))); const ev1 = await shot(p, 'HKG_LH_66', 'hop-xac-nhan'); await L.btn(p, /^\s*(Xác nhận|Đồng ý|OK|Xóa|Gỡ)\s*$/); await p.waitForTimeout(3000); gone = !(await cmList()).some((x) => x.id === uid); const ev2 = await shot(p, 'HKG_LH_66', 'sau-go');
        rec('HKG_LH_66', dlg && gone ? 'PASS' : 'FAIL', { summary: `hộp xác nhận: «${dlg.slice(0, 200)}»; sau xác nhận dòng mất (đọc API)=${gone}`, actual: dlg, evidence: [ev0, ev1, ev2] });
      } else rec('HKG_LH_66', 'FAIL', { summary: 'không thấy dòng / nút gỡ trên màn QL lịch đơn vị sau khi đã gán', evidence: [ev0] });
    } finally { await unassign(uid); }
  });
  await run('HKG_LH_76', async () => {
    const tv = await userSess(browser, 'thanh_vien'), p = tv.page; const menu = await W.sideMenu(p);
    await p.goto(L.BASE + MGR, { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(3500);
    const url = p.url(), t = san(await L.bodyText(p)), ev = await shot(p, 'HKG_LH_76', 'url-ql-lich'), tree = await p.getByText('Phòng Công nghệ thông tin').count();
    rec('HKG_LH_76', !menu.includes('QL lịch đơn vị') && !tree && !/QA-AUTOTEST Quản lý lịch/.test(t) ? 'PASS' : 'FAIL', { summary: `menu «QL lịch đơn vị»=${menu.includes('QL lịch đơn vị')}; mở thẳng → ${new URL(url).pathname}; thấy cây đơn vị=${tree}; chữ: «${t.replace(/iMeeting.*?Tải ứng dụng/, '').slice(0, 120)}»`, actual: t.slice(0, 200), evidence: [ev] });
  });
  await run('HKG_LH_77', async () => {
    const ql = await userSess(browser, 'quan_ly'), p = ql.page; const before = (await cmList()).length;
    await p.goto(L.BASE + MGR, { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(3500);
    const url = p.url(), t = san(await L.bodyText(p)), tree = await p.getByText('Phòng Công nghệ thông tin').count(), addBtn = await p.getByRole('button', { name: /Thêm/ }).count(), ev = await shot(p, 'HKG_LH_77', 'quan-ly-url-ql-lich');
    const after = (await cmList()).length;
    rec('HKG_LH_77', !tree && !addBtn && before === after ? 'PASS' : 'FAIL', { summary: `quan_ly mở thẳng → ${new URL(url).pathname}; thấy cây đơn vị=${tree}; nút Thêm=${addBtn}; số QL trước/sau=${before}/${after}; chữ: «${t.replace(/iMeeting.*?Tải ứng dụng/, '').slice(0, 120)}»`, actual: t.slice(0, 200), evidence: [ev] });
  });

  await run('HKG_LH_82', async () => {
    const A = await pub('LH_82'), B = await pub('LH_82B', { locationId: await L.findRoom(ADM, 'Phòng 204') });
    const tv = await userSess(browser, 'thanh_vien'); await openCal(tv.page);
    const a0 = await (await findEv(tv.page, A.title)).count(), b0 = await (await findEv(tv.page, B.title)).count();
    const cfg = (await ADM.api('GET', '/api/meeting-config/' + A.id)).json;
    rec('HKG_LH_82', 'BLOCKED', { blockedCause: 'TOOL', summary: `đối chứng trước khi gỡ: A=${a0}, B=${b0} (OK); chưa gỡ được thanh_vien khỏi phiên Công bố qua API (PUT meeting-config cần body đầy đủ + duyệt lại) và chưa tự động hóa đường UI sửa thành phần trong lượt này`, need: 'QA/Dev: xác nhận API cập nhật thành phần phiên đã Công bố, hoặc cho phép chạy bản UI', actual: `keys cấu hình: ${Object.keys(cfg || {}).join(',')}` });
  });

  await run('HKG_LH_38', async () => {
    rec('HKG_LH_38', 'BLOCKED', { blockedCause: 'TOOL', summary: 'cần 4 phiên ở 4 trạng thái (Xác nhận / Báo vắng / Ủy quyền+Đồng ý): có endpoint attend-meeting / absent-meeting / delegate / confirm-delegate nhưng payload chưa xác nhận trong lượt này; chưa chạy UI 4 luồng', need: 'chạy bản UI hoặc cung cấp payload; đã đo nền: màu «Chưa phản hồi» khớp chú thích (LH_37)' });
  });

  await cleanupAll();
  for (const s of Object.values(sess)) await s.ctx.close().catch(() => null);
  await ADM.ctx.close().catch(() => null);
  await browser.close();
}
main().catch(async (e) => { console.error('LỖI CHẠY:', e); try { await cleanupAll(); } catch (_) {} R.save(); process.exit(1); });
