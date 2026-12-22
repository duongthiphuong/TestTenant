/**
 * Wave 3 · Điều hành · «Chỉnh sửa thời gian» (gia hạn / giờ kết thúc): DHP_29–48, 105–108.
 * «Chỉnh sửa thời gian» là sửa tại chỗ: ô Ngày kết thúc (dd-mm-yyyy, name=DateEnd-<id>), ô Giờ kết thúc (HH:mm, name=newToTime), nút «Lưu thời gian» / «Hủy chỉnh sửa thời gian».
 * Phòng 101 (ít bị phiên khác chiếm). Case PENDING Q-HKG-116 (duyệt thêm giờ) → BLOCKED SPEC sau khi quan sát phần đo được.
 */
const K = require('./w3-kit');
const k = K.init('dh-time');
const { L } = k;
const san = K.san;
const pad = (n) => String(n).padStart(2, '0');
const vnWall = (iso) => new Date(new Date(iso).getTime() + 7 * 3600e3); // UTC thật → giờ VN (biểu diễn bằng getUTC*)
const hhmm = (d) => `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
const ddmmyyyy = (d, sep = '-') => `${pad(d.getUTCDate())}${sep}${pad(d.getUTCMonth() + 1)}${sep}${d.getUTCFullYear()}`;

async function endOf(m) { const mi = (await k.S.adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation; return { to: mi.to, newTo: mi.newTo, subStatus: mi.subStatus, status: mi.status }; }
const effEnd = (e) => e.to; // giờ kết thúc hiệu lực lưu ở `to` (newTo = yêu cầu chờ duyệt — quan sát)
async function reopen(ct, id) { await k.openWait(ct, id, true); await ct.waitForTimeout(2500); await L.waitClick(ct, /Chỉnh sửa thời gian/); await ct.waitForTimeout(900); }
async function setField(ct, which, val) {
  const loc = which === 'date' ? ct.locator('input[name^="DateEnd"]').first() : ct.locator('input[name="newToTime"]').first();
  await loc.click(); await loc.press('Control+a');
  if (val === '') await loc.press('Backspace'); else await loc.type(val, { delay: 25 });
  await loc.press('Tab'); await ct.waitForTimeout(500);
}
async function errs(ct) { return san(await ct.evaluate(() => [...document.querySelectorAll('.e-error,.e-tooltip-wrap,.ant-form-item-explain-error,.ant-message-notice,.ant-notification-notice,[class*=error]')].filter((e) => e.offsetParent !== null).map((e) => e.innerText.trim()).filter(Boolean).join(' | ').slice(0, 300))); }
async function trySave(ct) {
  const b = ct.getByRole('button', { name: 'Lưu thời gian' }).first(); const dis = (await b.count()) ? await b.isDisabled().catch(() => false) : true;
  if (!dis) await b.click().catch(() => null); await ct.waitForTimeout(2200); return { disabled: dis, msg: await errs(ct) };
}

async function main() {
  await k.start();
  const adm = k.S.adm; const r101 = await L.findRoom(adm, 'Phòng 101');
  const IDS = [29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 105, 106, 107, 108].map((n) => `HKG_DHP_${n}`);
  await k.run(IDS, async () => {
    const R = await k.room('DH_T2', { roles: ['chu_tri'], attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], startInMin: 3, durMin: 90, locationId: r101, contents: 1 });
    try {
      if (!R.ok) { for (const id of IDS) if (k.want(id)) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      const ct = R.pages.chu_tri; const m = R.m;
      const e0 = await endOf(m); const end0 = vnWall(effEnd(e0)); const start0 = vnWall((await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.from);
      const invalid = async (id, { date, time }, okMsg, note = '') => {
        if (!k.want(id)) return;
        await reopen(ct, m.id); if (date != null) await setField(ct, 'date', date); if (time != null) await setField(ct, 'time', time);
        const before = await errs(ct); const s = await trySave(ct); const e = await endOf(m); const same = effEnd(e) === effEnd(e0);
        const ev = await k.shot(ct, id, 'sau-luu');
        const hasErr = s.disabled || !!s.msg || !!before;
        k.rec(id, same && hasErr ? 'PASS' : (same ? 'FAIL' : 'FAIL'), { summary: same && hasErr ? okMsg : (!same ? 'Giờ kết thúc ĐÃ bị đổi dù giá trị không hợp lệ' : 'Không thấy báo lỗi / nút Lưu không bị khóa'), actual: `giá trị nhập: ngày=${date ?? '(giữ)'} giờ=${time ?? '(giữ)'} | lỗi trước Lưu: «${before}» | Lưu: ${s.disabled ? 'nút bị khóa' : 'đã bấm'}, thông báo «${s.msg}» | giờ kết thúc server ${same ? 'không đổi' : 'ĐỔI → ' + hhmm(vnWall(effEnd(e)))}`, evidence: [ev], notes: note });
      };
      // ── DHP_29: mặc định ──
      if (k.want('HKG_DHP_29')) { await reopen(ct, m.id); const dv = await ct.locator('input[name^="DateEnd"]').first().inputValue(); const tv = await ct.locator('input[name="newToTime"]').first().inputValue(); k.grade('HKG_DHP_29', { ngay: dv === ddmmyyyy(end0) || dv === ddmmyyyy(end0, '/'), gio: tv === hhmm(end0) }, 'Mở «Chỉnh sửa thời gian» → ô Ngày / Giờ kết thúc hiện giá trị hiện tại', { actual: `ngày «${dv}» (cấu hình ${ddmmyyyy(end0)}), giờ «${tv}» (cấu hình ${hhmm(end0)})`, evidence: [await k.shot(ct, 'HKG_DHP_29', 'mac-dinh')], notes: '[PENDING Q-HKG-113 — Observed biểu tượng bánh răng]' }); }
      // ── DHP_31: sửa rồi Hủy ──
      if (k.want('HKG_DHP_31')) { await reopen(ct, m.id); await setField(ct, 'time', hhmm(new Date(end0.getTime() + 30 * 60e3))); await ct.getByRole('button', { name: 'Hủy chỉnh sửa thời gian' }).first().click().catch(() => null); await ct.waitForTimeout(1200); const e = await endOf(m); const hdr = await k.text(ct); k.grade('HKG_DHP_31', { giuGioCu: effEnd(e) === effEnd(e0), headerGioCu: hdr.includes(`${hhmm(start0)} - ${hhmm(end0)}`) }, 'Sửa giờ kết thúc rồi bấm Hủy (X) → giữ giờ kết thúc cũ', { evidence: [await k.shot(ct, 'HKG_DHP_31', 'sau-huy')] }); }
      // ── giá trị không hợp lệ ──
      await invalid('HKG_DHP_36', { time: '' }, 'Giờ kết thúc để trống → báo lỗi, không lưu', '[chữ: PENDING Q-HKG-107]');
      await invalid('HKG_DHP_37', { time: '25:00' }, 'Giờ 25:00 → báo giờ không hợp lệ, không lưu');
      await invalid('HKG_DHP_38', { time: '10:60' }, 'Giờ 10:60 → báo phút không hợp lệ, không lưu');
      await invalid('HKG_DHP_39', { time: '11:0' }, 'Giờ 11:0 → báo sai định dạng, không lưu');
      await invalid('HKG_DHP_43', { time: 'abcd' }, 'Giờ «abcd» → báo lỗi định dạng, không lưu');
      await invalid('HKG_DHP_106', { time: '11-00' }, 'Giờ «11-00» → báo sai định dạng, không lưu');
      await invalid('HKG_DHP_107', { time: '11:xx' }, 'Giờ «11:xx» → báo lỗi, không lưu');
      await invalid('HKG_DHP_46', { date: '2026/10/15' }, 'Ngày gõ sai định dạng → báo lỗi, không xóa im lặng');
      await invalid('HKG_DHP_47', { date: '31/04/2027' }, 'Ngày không tồn tại 31/04/2027 → báo lỗi');
      await invalid('HKG_DHP_108', { date: '12/31/2026' }, 'Ngày dạng MM/DD/YYYY → báo lỗi, không đổi im lặng');
      await invalid('HKG_DHP_40', { time: hhmm(start0) }, 'Giờ kết thúc = giờ bắt đầu → báo «Giờ kết thúc phải lớn hơn giờ bắt đầu»', '[PENDING Q-HKG-124] biên');
      await invalid('HKG_DHP_41', { time: hhmm(new Date(start0.getTime() - 60e3)) }, 'Giờ kết thúc = giờ bắt đầu − 1 phút → báo lỗi', '[PENDING Q-HKG-124] biên');
      // ── DHP_45: chọn ngày trên lịch ──
      if (k.want('HKG_DHP_45')) { await reopen(ct, m.id); await ct.locator('input[name^="DateEnd"]').first().click(); await ct.waitForTimeout(1000); const cal = (await ct.locator('.e-calendar:visible, .e-datepicker.e-popup:visible').count()) > 0; const ev1 = await k.shot(ct, 'HKG_DHP_45', 'lich'); await ct.locator('.e-calendar td.e-today:visible, .e-calendar td.e-selected:visible').first().click().catch(() => null); await ct.waitForTimeout(800); const dv = await ct.locator('input[name^="DateEnd"]').first().inputValue(); const closed = (await ct.locator('.e-calendar:visible').count()) === 0; k.grade('HKG_DHP_45', { moLich: cal, tuDong: closed, dinhDang: /^\d{2}[-/]\d{2}[-/]\d{4}$/.test(dv) }, 'Chọn ngày trên lịch → lịch tự đóng, ô hiện dd/mm/yyyy', { actual: `giá trị ô: «${dv}»`, evidence: [ev1, await k.shot(ct, 'HKG_DHP_45', 'sau-chon')], notes: 'Ô hiển thị dạng dd-mm-yyyy (dấu «-»), spec ghi dd/mm/yyyy — Spec mismatch nhẹ, chép nguyên văn.' }); await ct.getByRole('button', { name: 'Hủy chỉnh sửa thời gian' }).first().click().catch(() => null); }
      // ── DHP_105: bảng chọn giờ ──
      if (k.want('HKG_DHP_105')) { await reopen(ct, m.id); await ct.locator('input[name="newToTime"]').first().click(); await ct.waitForTimeout(1000); const pop = (await ct.locator('.e-timepicker.e-popup:visible, .e-popup.e-time-popup:visible, .e-list-parent:visible').count()) > 0; const ev1 = await k.shot(ct, 'HKG_DHP_105', 'bang-chon-gio'); await ct.locator('.e-list-item:visible').nth(2).click().catch(() => null); await ct.waitForTimeout(700); const tv = await ct.locator('input[name="newToTime"]').first().inputValue(); await ct.getByRole('button', { name: 'Hủy chỉnh sửa thời gian' }).first().click().catch(() => null); await ct.waitForTimeout(800); const hdr = await k.text(ct); k.grade('HKG_DHP_105', { moBang: pop, oTuDien: /^\d{2}:\d{2}$/.test(tv), huyKhongDoi: hdr.includes(`${hhmm(start0)} - ${hhmm(end0)}`) }, 'Giờ kết thúc chọn bằng bảng chọn giờ → ô tự điền HH:MM; X → header không đổi', { actual: `ô sau chọn: «${tv}»`, evidence: [ev1], notes: 'DHPH_18' }); }
      // ── DHP_44: 00:00 ──
      if (k.want('HKG_DHP_44')) { await reopen(ct, m.id); await setField(ct, 'time', '00:00'); const s = await trySave(ct); const e = await endOf(m); k.note('HKG_DHP_44', `Giờ kết thúc 00:00 (cùng ngày với ngày kết thúc hiện tại): ${s.disabled ? 'nút Lưu bị khóa' : 'đã Lưu'}, thông báo «${s.msg}», giờ kết thúc server ${effEnd(e) === effEnd(e0) ? 'không đổi' : 'ĐỔI → ' + hhmm(vnWall(effEnd(e)))}`, { evidence: [await k.shot(ct, 'HKG_DHP_44', 'sau')], notes: '[PENDING Q-HKG-125] (DHPH_20 qua ngày / DHPH_21 cùng ngày). Chưa thử ngày kết thúc +1 ngày.' }); }
      // ── DHP_48: giảm giờ kết thúc < hiện tại (vẫn > bắt đầu) ──
      // ── DHP_42 / DHP_30 / DHP_48: hợp lệ (đổi giờ kết thúc) — chạy sau cùng ──
      if (k.want('HKG_DHP_42')) { await reopen(ct, m.id); const nt = new Date(start0.getTime() + 60e3); await setField(ct, 'time', hhmm(nt)); const s = await trySave(ct); const e = await endOf(m); k.grade('HKG_DHP_42', { luuDuoc: effEnd(e) !== effEnd(e0) || !!e.newTo, khongBaoLoiGioBatDau: !/lớn hơn/.test(s.msg) }, 'Giờ kết thúc = giờ bắt đầu + 1 phút (biên hợp lệ) → lưu được', { actual: `Lưu: ${s.disabled ? 'khóa' : 'đã bấm'} «${s.msg}» | to=${hhmm(vnWall(effEnd(e)))} newTo=${e.newTo ? hhmm(vnWall(e.newTo)) : 'null'}`, evidence: [await k.shot(ct, 'HKG_DHP_42', 'sau')], notes: '[PENDING Q-HKG-124] biên' }); }
      const e1 = await endOf(m); const end1 = vnWall(effEnd(e1));
      if (k.want('HKG_DHP_48')) { await reopen(ct, m.id); const nt = new Date(Math.max(start0.getTime() + 5 * 60e3, Date.now() + 7 * 3600e3 - 10 * 60e3)); await setField(ct, 'time', hhmm(nt)); const s = await trySave(ct); const e = await endOf(m); k.note('HKG_DHP_48', `Giảm giờ kết thúc xuống ${hhmm(nt)} (< thời điểm hiện tại, > giờ bắt đầu): ${s.disabled ? 'nút Lưu khóa' : 'đã Lưu'}, thông báo «${s.msg}», to=${hhmm(vnWall(effEnd(e)))}`, { evidence: [await k.shot(ct, 'HKG_DHP_48', 'sau')], notes: 'mục 7 — ghi nhận; phiên còn Đang diễn ra.' }); }
      // DHP_30: gia hạn +30 phút không trùng — đặt lại giờ kết thúc ban đầu +30
      if (k.want('HKG_DHP_30')) {
        const cur = vnWall(effEnd(await endOf(m))); const target = new Date(Math.max(cur.getTime(), end0.getTime()) + 30 * 60e3);
        await reopen(ct, m.id); await setField(ct, 'time', hhmm(target)); const s = await trySave(ct); const e = await endOf(m); const hdr = await k.text(ct);
        const nt = vnWall(effEnd(e)); k.grade('HKG_DHP_30', { luuNgay: hhmm(nt) === hhmm(target), khongChoDuyet: !e.newTo, headerDoi: hdr.includes(hhmm(target)) }, 'Gia hạn không trùng phiên khác → lưu ngay không cần duyệt, giờ mới hiện ở header', { actual: `mục tiêu ${hhmm(target)} → to=${hhmm(nt)} newTo=${e.newTo ? hhmm(vnWall(e.newTo)) : 'null'} | thông báo «${s.msg}»`, evidence: [await k.shot(ct, 'HKG_DHP_30', 'sau')], notes: 'Vế thông báo «Thời gian kết thúc mới là …» cho người dự: chưa đo (cần mở chuông người dự).' });
      }
      // DHP_32: gia hạn trùng phiên khác cùng phòng
      if (k.want('HKG_DHP_32', 'HKG_DHP_33', 'HKG_DHP_34', 'HKG_DHP_35')) {
        const cur = vnWall(effEnd(await endOf(m)));
        const B = await k.seed('DH_T2B', { tomorrow: null, startInMin: Math.round((cur.getTime() + 10 * 60e3 - (Date.now() + 7 * 3600e3)) / 60e3), durMin: 60, attendees: ['chu_tri', 'thu_ky'], locationId: r101, contents: 1 });
        await reopen(ct, m.id); const target = new Date(cur.getTime() + 30 * 60e3); await setField(ct, 'time', hhmm(target)); const pre = await errs(ct); const s = await trySave(ct); const e = await endOf(m); const tx = await k.text(ct);
        const ev = [await k.shot(ct, 'HKG_DHP_32', 'trung-phien')];
        if (k.want('HKG_DHP_32')) k.grade('HKG_DHP_32', { canhBaoTrung: /trùng/i.test(pre + s.msg + tx.slice(tx.indexOf('Điều hành'), tx.indexOf('Điều hành') + 400)), choDuyet: /Đang chờ duyệt|chờ duyệt/i.test(tx) || !!e.newTo }, 'Gia hạn trùng phiên B cùng phòng → cảnh báo trùng, «(Đang chờ duyệt)», người duyệt nhận yêu cầu', { actual: `cảnh báo: «${pre}» | Lưu «${s.msg}» | to=${hhmm(vnWall(effEnd(e)))} newTo=${e.newTo ? hhmm(vnWall(e.newTo)) : 'null'} | màn có «chờ duyệt»: ${/chờ duyệt/i.test(tx)}`, evidence: ev, notes: '[PENDING Q-HKG-116 · Q-HKG-101] vế «người duyệt nhận yêu cầu» chưa đo (chưa biết nơi hiển thị yêu cầu).' });
        for (const id of ['HKG_DHP_33', 'HKG_DHP_34', 'HKG_DHP_35']) if (k.want(id)) k.blocked(id, 'SPEC', 'Phụ thuộc quy trình duyệt thêm giờ chưa chốt (Q-HKG-116): chưa biết người có quyền Duyệt xử lý yêu cầu ở màn nào. Đã dựng yêu cầu ở DHP_32 (xem actual của DHP_32).', { evidence: ev });
        await k.drop(B);
      }
    } finally { await R.close(); await k.drop(R.m); }
  });
  await k.finish();
}
main().catch((e) => k.crash(e));
