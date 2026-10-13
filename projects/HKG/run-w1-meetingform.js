/**
 * Wave 1 · P1/P2 — nhóm case «Loại phiên họp × form Thêm/Sửa phiên» (LPH_138, 139, 140, 141, 155, 156).
 * Dữ liệu nền (phòng/loại/khách) tạo bằng UI; form phiên là modal 5 tab, thao tác bằng UI thật.
 */
const { makeRun, L } = require('./run-w1-lib.js');
const X = makeRun('w1-meetingform'); const { T, rec, guard } = X; const left = {};
const ID = (n) => `HKG_LPH_${String(n).padStart(2, '0')}`; const NM = (n, s = '') => T(`LPH_${String(n).padStart(2, '0')}`, s);
const people = { chair: 'QA-AUTOTEST Chủ trì', sec: 'QA-AUTOTEST Thư ký', mem: 'QA-AUTOTEST Thành viên', sup: 'QA-AUTOTEST Hỗ trợ' };
const sel = (p, prefix) => p.locator(`input[id^="${prefix}"]`).first().locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," ant-select ")][1]');
async function mPick(p, prefix, text) {
  const s = sel(p, prefix); await s.scrollIntoViewIfNeeded(); await s.click({ timeout: 8000 }); await p.waitForTimeout(500);
  await p.locator(`input[id^="${prefix}"]`).first().fill(text).catch(() => {});
  await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).first().waitFor({ timeout: 10000 }).catch(() => {});
  const opt = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).first();
  if (!(await opt.count())) throw new Error(`NOOPT: không có lựa chọn «${text}» trong ô ${prefix}`);
  await opt.click(); await p.waitForTimeout(800); await p.locator('.ant-modal-title, .ant-modal-header').first().click({ force: true }).catch(() => {}); await p.waitForTimeout(300);
}
const hasOption = async (p, prefix, text) => { const s = sel(p, prefix); await s.scrollIntoViewIfNeeded(); await s.click(); await p.waitForTimeout(500); await p.locator(`input[id^="${prefix}"]`).first().fill(text).catch(() => {}); await p.waitForTimeout(2500); const c = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).count(); await p.keyboard.press('Escape'); await p.waitForTimeout(300); return c; };
const selText = async (p, prefix) => (await sel(p, prefix).innerText()).replace(/\s+/g, ' ').trim();
const openMeeting = async (p) => { await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); await p.locator('button:has-text("Thêm mới")').last().click(); await p.locator('.ant-modal:visible').first().waitFor({ timeout: 15000 }); await p.waitForTimeout(2500); };
async function fillDates(p) {
  const d = new Date(Date.now() + 24 * 3600 * 1000); const dd = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  for (const [id, v] of [['from', dd], ['from-time', '09:00'], ['to', dd], ['to-time', '11:00']]) { const el = p.locator(`input[id^="${id}"]`).first(); await el.click(); await el.fill(v); await el.press('Enter'); await p.waitForTimeout(400); }
  await p.locator('.ant-modal-title, .ant-modal-header').first().click({ force: true }).catch(() => {}); await p.waitForTimeout(300);
}
const DOCX = require('path').join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid', 'valid_docx_50KB.docx');
async function addInvite(p) { await p.locator('button:has-text("Tải lên giấy mời")').click(); await p.waitForTimeout(1500); await p.locator('.ant-modal:visible input[type=file]').last().setInputFiles(DOCX); await p.waitForTimeout(2500); await p.locator('.ant-modal:visible button:has-text("Xác nhận")').last().click(); await p.waitForTimeout(3500); }
const saveMeeting = async (p) => { const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(2500); return t; };
async function seedTypeRooms(p, n, o = {}) {
  const ra = NM(n, ' PH-A'); const rb = NM(n, ' PH-B'); const km = NM(n, ' KM'); await X.create(p, 'rooms', ra); await X.create(p, 'rooms', rb); if (o.guest) await X.create(p, 'guests', km);
  const A = NM(n, ' A'); const B = NM(n, ' B');
  // Loại A: Địa điểm PH-A · Chủ trì · Thư ký (bắt buộc để lưu phiên) · Người tham gia · (Khách mời · Hỗ trợ nếu o.full)
  await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(A); await X.pick(p, 'Địa điểm mặc định', ra); await X.pick(p, 'Chủ trì', people.chair); await X.pick(p, 'Thư ký', people.sec); await X.pick(p, 'Người tham gia', people.mem); if (o.full) { await X.pick(p, 'Khách mời', km); await X.pick(p, 'Người hỗ trợ', people.sup); } if (o.inactiveB) { } await X.save(p);
  // Loại B: Địa điểm PH-B · Chủ trì = Thư ký · Thư ký = Hỗ trợ · KHÔNG có Người tham gia
  await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(B); await X.pick(p, 'Địa điểm mặc định', rb); await X.pick(p, 'Chủ trì', people.sec); await X.pick(p, 'Thư ký', people.sup);
  if (o.inactiveB) { await p.locator('.ant-modal .ant-select:visible').nth(1).click(); await p.waitForTimeout(500); await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: 'Không hoạt động' }).first().click(); await p.waitForTimeout(500); } await X.save(p);
  return { ra, rb, A, B, km };
}
const createMeetingFromType = async (p, n, A) => { const title = NM(n, ' PHIEN'); await openMeeting(p); await p.locator('input[id^="title"]').first().fill(title); await mPick(p, 'typeId', A); await p.waitForTimeout(1500); await fillDates(p); await addInvite(p); const t = await saveMeeting(p); return { title, t }; };
const openEditMeeting = async (p, title) => { await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); const i = p.locator('input[placeholder="Tìm kiếm theo tiêu đề phiên họp"]'); await i.fill(title); await i.press('Enter'); await p.waitForTimeout(2500); await p.locator('.ant-table-tbody tr.ant-table-row', { hasText: title }).first().getByRole('button', { name: 'Sửa' }).click(); await p.locator('.ant-modal:visible').first().waitFor({ timeout: 15000 }); await p.waitForTimeout(3000); };
async function run(n, fn, clean) {
  await guard(ID(n), async () => { const mids = []; try { await fn(mids); } finally {
    // phiên tạo bằng form → xóa theo tiêu đề qua API (chỉ tiêu đề chứa mã case + Run ID của mình)
    const r = await X.api(X.P, 'GET', `/odata/Meetings?$filter=contains(Title,'${NM(n)}')&$select=Id,Title&$top=20`); for (const m of ((r.json && r.json.value) || [])) if (m.title.includes(NM(n))) left[`${n}_meeting_${m.id.slice(0, 6)}`] = await X.delMeeting(X.P, m.id);
    for (const k of Object.keys(clean || { types: [NM(n)], rooms: [NM(n)] })) for (const nd of (clean || { types: [NM(n)], rooms: [NM(n)] })[k]) { const c = await X.sweep(X.P, k, nd); if (c) left[`${n}_${k}`] = c; } } });
}

(async () => {
  const b = await L.chromium.launch({ headless: true }); const p = await X.login(b, 'admin_A'); await X.open(p, 'types'); if (!X.bearer) throw new Error('admin_A không lấy được token');

  await run(138, async () => { const t = NM(138); await X.create(p, 'types', t, async () => { await p.locator('.ant-modal .ant-select:visible').nth(1).click(); await p.waitForTimeout(500); await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: 'Không hoạt động' }).first().click(); await p.waitForTimeout(500); });
    await openMeeting(p); const c = await hasOption(p, 'typeId', 'LPH_138'); const ev = await L.shot(p, X.OUT, ID(138), 'ket-qua'); await p.keyboard.press('Escape'); rec(ID(138), c === 0 ? 'PASS' : 'FAIL', `ô Loại phiên họp (Thêm phiên) gõ «LPH_138» (loại Không hoạt động) → ${c} kết quả`, ev); }, { types: [NM(138)] });

  await run(139, async () => { const { ra, A, km } = await seedTypeRooms(p, 139, { guest: true, full: true }); const title = NM(139, ' PHIEN'); await openMeeting(p); await p.locator('input[id^="title"]').first().fill(title); await mPick(p, 'typeId', A); await p.waitForTimeout(1500);
    const loc = await selText(p, 'locationId'); const chair = await selText(p, 'id-meeting-chair'); const mem = await selText(p, 'id-meeting-participant'); const sec = await selText(p, 'id-meeting-secretary'); const gst = await selText(p, 'id-meeting-guest'); const sup = await selText(p, 'id-meeting-supporter'); const ev1 = await L.shot(p, X.OUT, ID(139), 'tu-dien');
    await fillDates(p); await addInvite(p); const t = await saveMeeting(p); const m = await X.odataFind(p, 'Meetings', title); const cfg = m ? (await X.api(p, 'GET', '/api/meeting-config/' + (m.id || m.Id))).json : null; const types = cfg ? (cfg.meetingAttendees || []).map((a) => a.participantType + ':' + (a.participantName || '').trim()) : []; const ev = await L.shot(p, X.OUT, ID(139), 'ket-qua');
    const ok = loc.includes(ra) && chair.includes(people.chair) && sec.includes(people.sec) && mem.includes(people.mem) && gst.includes(km) && sup.includes(people.sup) && !!cfg && types.some((x) => x.startsWith('4:') && x.includes(people.chair)); rec(ID(139), ok ? 'PASS' : 'FAIL', `chọn loại có mặc định → Địa điểm="${loc}" · Chủ trì="${chair}" · Thư ký="${sec}" · Người tham gia="${mem}" · Khách mời="${gst}" · Hỗ trợ="${sup}" · lưu toast="${t}" · phiên lưu có chủ trì mặc định=${types.some((x) => x.startsWith('4:'))} (${JSON.stringify(types)})`, ev, { evidenceAuto: ev1 }); }, { types: [NM(139)], rooms: [NM(139)] });

  await run(141, async () => { const { rb, A, B } = await seedTypeRooms(p, 141); await openMeeting(p); await p.locator('input[id^="title"]').first().fill(NM(141, ' PHIEN')); await mPick(p, 'typeId', A); await p.waitForTimeout(1500); await mPick(p, 'typeId', B); await p.waitForTimeout(1500);
    const loc = await selText(p, 'locationId'); const chair = await selText(p, 'id-meeting-chair'); const ev = await L.shot(p, X.OUT, ID(141), 'ket-qua'); await p.keyboard.press('Escape'); rec(ID(141), loc.includes(rb) && chair.includes(people.sec) && !chair.includes(people.chair) ? 'PASS' : 'FAIL', `chọn loại A rồi B trước khi lưu → Địa điểm="${loc}" · Chủ trì="${chair}"`, ev); }, { types: [NM(141)], rooms: [NM(141)] });

  await run(156, async () => { const { rb, B } = await seedTypeRooms(p, 156); const ra = NM(156, ' PH-A'); await openMeeting(p); await p.locator('input[id^="title"]').first().fill(NM(156, ' PHIEN')); await mPick(p, 'locationId', ra); await mPick(p, 'id-meeting-chair', people.chair); await mPick(p, 'typeId', B); await p.waitForTimeout(1500);
    const loc = await selText(p, 'locationId'); const chair = await selText(p, 'id-meeting-chair'); const ev = await L.shot(p, X.OUT, ID(156), 'ket-qua'); await p.keyboard.press('Escape'); rec(ID(156), loc.includes(rb) && chair.includes(people.sec) ? 'PASS' : 'FAIL', `nhập tay PH-A + Chủ trì, rồi chọn loại có mặc định → Địa điểm="${loc}" · Chủ trì="${chair}" (kỳ vọng theo loại: PH-B, Thư ký)`, ev); }, { types: [NM(156)], rooms: [NM(156)] });

  await run(140, async () => { const { rb, A, B } = await seedTypeRooms(p, 140); const { title } = await createMeetingFromType(p, 140, A); await openEditMeeting(p, title); await mPick(p, 'typeId', B); await p.waitForTimeout(1800);
    const loc = await selText(p, 'locationId'); const chair = await selText(p, 'id-meeting-chair'); const mem = await selText(p, 'id-meeting-participant'); const ev1 = await L.shot(p, X.OUT, ID(140), 'sau-doi-loai'); const t = await saveMeeting(p); const m = await X.odataFind(p, 'Meetings', title); const cfg = m ? (await X.api(p, 'GET', '/api/meeting-config/' + (m.id || m.Id))).json : null; const memSaved = cfg ? (cfg.meetingAttendees || []).some((a) => a.participantType === 1 && (a.participantName || '').includes(people.mem)) : false; const ev = await L.shot(p, X.OUT, ID(140), 'ket-qua');
    rec(ID(140), loc.includes(rb) && chair.includes(people.sec) && mem.includes(people.mem) && memSaved ? 'PASS' : 'FAIL', `Bản nháp đổi loại A→B → Địa điểm="${loc}" · Chủ trì="${chair}" · Người tham gia="${mem}" (giữ vì loại B không có) · lưu toast="${t}" · phiên lưu giữ Người tham gia=${memSaved}`, ev, { evidenceAuto: ev1 }); }, { types: [NM(140)], rooms: [NM(140)] });
  await run(155, async () => { const { A, B } = await seedTypeRooms(p, 155, { inactiveB: true }); const { title } = await createMeetingFromType(p, 155, A); await openEditMeeting(p, title); const hasA = await hasOption(p, 'typeId', NM(155, ' A')); const hasB = await hasOption(p, 'typeId', NM(155, ' B')); const ev = await L.shot(p, X.OUT, ID(155), 'ket-qua'); await p.keyboard.press('Escape'); rec(ID(155), hasB === 0 ? 'PASS' : 'FAIL', `Sửa phiên: ô Loại có loại A (Hoạt động)=${hasA} · có loại B (Không hoạt động)=${hasB}`, ev); }, { types: [NM(155)], rooms: [NM(155)] });
  // HKG_KM_148: xóa khách đang có trong phiên (Bản nháp) → D-31 R-7: chặn kèm thông báo; phiên không mất thành phần im lặng
  await guard('HKG_KM_148', async () => { const T148 = (sfx = '') => T('KM_148', sfx); const g = T148(); const room = T148(' PH-A'); const type = T148(' LPH'); const title = T148(' PHIEN');
    try {
      await X.create(p, 'guests', g); await X.create(p, 'rooms', room); await X.create(p, 'types', type, async () => { await X.pick(p, 'Thư ký', people.sec); await X.pick(p, 'Chủ trì', people.chair); });
      await openMeeting(p); await p.locator('input[id^="title"]').first().fill(title); await mPick(p, 'typeId', type); await p.waitForTimeout(1500); await mPick(p, 'locationId', room); for (const [pre, who] of [['id-meeting-chair', people.chair], ['id-meeting-secretary', people.sec]]) { if (!(await selText(p, pre)).includes(who)) await mPick(p, pre, who); } await mPick(p, 'id-meeting-guest', g); await fillDates(p); await addInvite(p); const t0 = await saveMeeting(p);
      const m = await X.odataFind(p, 'Meetings', title); if (!m) throw new Error('DATA: không tạo được phiên Bản nháp có khách mời qua form (toast="' + t0 + '")');
      await X.open(p, 'guests'); await X.search(p, 'guests', g); await X.rows(p, g).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(800); const pop = (await p.locator('.ant-popover, .ant-modal').last().innerText()).replace(/s+/g, ' '); const w = L.toastWatch(p); await X.confirm(p); const t = await w; await p.waitForTimeout(2000);
      const bad = /stack|exception|internal server/i.test((await p.locator('body').innerText()).slice(0, 3000)); await X.open(p, 'guests'); await X.search(p, 'guests', g); const still = await X.rows(p, g).count();
      const cfg = (await X.api(p, 'GET', '/api/meeting-config/' + (m.id || m.Id))).json; const hasGuest = ((cfg && cfg.meetingAttendees) || []).some((a) => (a.participantName || '').includes(g)); const ev = await L.shot(p, X.OUT, 'HKG_KM_148', 'ket-qua');
      rec('HKG_KM_148', !bad && (still === 1 || hasGuest) ? 'PASS' : 'FAIL', 'D-31 R-7 (chặn kèm thông báo, phiên không mất thành phần im lặng): popup="' + pop + '" · thông báo="' + t + '" · khách còn=' + still + ' · phiên còn khách=' + hasGuest + ' · lộ lỗi hệ thống=' + bad, ev);
    } finally { const r = await X.api(p, 'GET', "/odata/Meetings?$filter=contains(Title,'" + T148() + "')&$select=Id,Title&$top=20"); for (const mm of ((r.json && r.json.value) || [])) if (mm.title.includes(T148())) left['148_meeting'] = await X.delMeeting(p, mm.id); for (const [k, nd] of [['guests', T148()], ['types', T148()], ['rooms', T148()]]) { const c = await X.sweep(p, k, nd); if (c) left['148_' + k] = c; } }
  });
  await b.close(); X.finish({ cleanupLeft: left });
})();
