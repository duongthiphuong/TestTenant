/**
 * Wave 3 · sheet «Trong phiên - Điều hành» · P1–P3 (trừ P0 đã chạy ở run-wave3-p0.js).
 * Phòng họp dựng bằng API admin (giờ VN) rồi chu_tri bắt đầu bằng UI. Case [security] → NOT_RUN. Case «Spec UI cũ» chấm theo UI iMeeting, chép nguyên văn.
 *   node --use-system-ca projects/HKG/run-wave3-dh.js     (ONLY=HKG_DHP_02,… để chạy lại vài case)
 * Ghi chú UI (khảo sát 2026-10-12): Esc trong phòng mở hộp «Rời phiên họp»; «Chỉnh sửa thời gian» là sửa tại chỗ (ô Ngày/Giờ kết thúc + nút Lưu thời gian / Hủy chỉnh sửa thời gian);
 * panel Thành phần mở bằng icon `team` ở thanh đáy; mỗi hàng có nút điểm danh hộ / báo vắng hộ / «···» (Chỉ định phát biểu · Xem lịch sử · Xóa).
 */
const K = require('./w3-kit');
const k = K.init('dh');
const { L } = k;
const san = K.san;

async function markRow(p, name) {
  return p.evaluate((name) => {
    document.querySelectorAll('[data-w3r]').forEach((e) => e.removeAttribute('data-w3r'));
    const el = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim() === name).pop();
    let n = el; for (let i = 0; i < 8 && n; i++) { const b = n.querySelectorAll && n.querySelectorAll('button'); if (b && b.length) { b.forEach((x, j) => x.setAttribute('data-w3r', j)); return b.length; } n = n.parentElement; }
    return 0;
  }, name);
}
const rowBtn = (p, i) => p.locator(`[data-w3r="${i}"]`).first();
async function markCard(p) { // 2 nút tay của chính mình ở «Điểm danh/Chưa điểm danh»
  return p.evaluate(() => {
    document.querySelectorAll('[data-w3c]').forEach((e) => e.removeAttribute('data-w3c'));
    const el = [...document.querySelectorAll('*')].filter((e) => (e.innerText || '').trim() === 'Điểm danh/Chưa điểm danh' || (e.innerText || '').trim() === 'Điểm danh/Đã điểm danh').pop();
    let n = el; for (let i = 0; i < 6 && n; i++) { const b = n.querySelectorAll && n.querySelectorAll('button'); if (b && b.length) { b.forEach((x, j) => x.setAttribute('data-w3c', j)); return b.length; } n = n.parentElement; }
    return 0;
  });
}
const cardBtn = (p, i) => p.locator(`[data-w3c="${i}"]`).first();
const openTeam = async (p) => { await p.locator('button:has(.anticon-team)').first().click().catch(() => null); await p.waitForTimeout(2200); };
const openDieuHanh = async (p) => { await p.locator('button:has(.anticon-solution)').first().click().catch(() => null); await p.waitForTimeout(1500); };
const t = (p) => k.text(p);
const reasonOf = (tag) => `QA-AUTOTEST ${tag} ${L.RUN_ID} lý do`;
async function absencePopup(p, reason, { cancel = null } = {}) { // báo vắng của chính mình trong phòng
  await markCard(p); await cardBtn(p, 1).click().catch(() => null); await p.waitForTimeout(1500);
  const ta = p.locator('textarea:visible').last(); const had = await ta.count();
  if (had && reason != null) await ta.fill(reason);
  if (cancel === 'huy') await L.dlgBtn(p, /^(Hủy|Huỷ)$/); else if (cancel === 'x') await p.locator('.ant-modal-close:visible').last().click().catch(() => null); else await L.dlgBtn(p, /^Gửi$/);
  await p.waitForTimeout(2000); return had;
}
const roomFlow = async (R, who) => (await R.join(who));

async function main() {
  await k.start();
  const adm = k.S.adm;
  const MAIN = ['HKG_DHP_02', 'HKG_DHP_03', 'HKG_DHP_04', 'HKG_DHP_05', 'HKG_DHP_06', 'HKG_DHP_07', 'HKG_DHP_09', 'HKG_DHP_10', 'HKG_DHP_11', 'HKG_DHP_12', 'HKG_DHP_13', 'HKG_DHP_14', 'HKG_DHP_15', 'HKG_DHP_24', 'HKG_DHP_102', 'HKG_DHP_103', 'HKG_DHP_104'];

  // ═════════ Phòng A: trước/sau khi bắt đầu, giao diện chung ═════════
  await k.run(MAIN, async () => {
    const pre = {};
    const R = await k.room('DH_A', { roles: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen'], attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen'], confirm: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], startInMin: 6, startDouble: true,
      before: async ({ m, pages }) => {
        // nguoi_uy_quyen báo vắng trước giờ (DHP_03); nguoi_duyet_tl giữ nguyên «Chưa phản hồi» (DHP_02)
        await k.sendAbsence(pages.nguoi_uy_quyen, reasonOf('DHP_03'));
        // DHP_04: thành viên đã xác nhận, phiên chưa bắt đầu
        const tv = pages.thanh_vien; await tv.reload({ waitUntil: 'networkidle' }); await tv.waitForTimeout(3000);
        const btn = tv.getByRole('button', { name: /Tham gia phiên họp/ }).first();
        pre.tvJoin = { count: await btn.count(), enabled: (await btn.count()) ? await btn.isEnabled().catch(() => false) : false, shot: await k.shot(tv, 'HKG_DHP_04', 'truoc-gio') };
        // DHP_05/24/102: chu_tri vào phòng chưa bắt đầu
        const ct = pages.chu_tri; await L.waitClick(ct, /Tham gia phiên họp/); await ct.waitForTimeout(4000);
        const tx = await t(ct); const b = await L.buttonsOf(ct);
        pre.ct = { dieuHanh: /Điều hành/.test(tx), nutBatDauPhien: b.some((x) => /Bắt đầu phiên họp/.test(x)), ndChuaDienRa: /Chưa diễn ra/.test(tx), nutBatDauND: b.filter((x) => /^Bắt đầu$/.test(x)).length, shot: await k.shot(ct, 'HKG_DHP_05', 'ct-truoc-gio') };
        await L.waitClick(ct, /Bắt đầu phiên họp/); await ct.waitForTimeout(1800); pre.early = { toast: await k.toast(ct), shot: await k.shot(ct, 'HKG_DHP_102', 'bat-dau-som'), status: (await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.status };
        // DHP_06: thu_ky vào phòng
        const tk = pages.thu_ky; await L.waitClick(tk, /Tham gia phiên họp/); await tk.waitForTimeout(4000); const tkT = await t(tk);
        pre.tk = { dieuHanh: /Điều hành/.test(tkT), nutBatDau: (await L.buttonsOf(tk)).some((x) => /Bắt đầu phiên họp/.test(x)), shot: await k.shot(tk, 'HKG_DHP_06', 'thu-ky') };
      } });
    try {
      // ── kết quả trước giờ ──
      if (k.want('HKG_DHP_04')) k.note('HKG_DHP_04', `Phiên Công bố chưa Bắt đầu, thanh_vien đã Xác nhận: nút «Tham gia phiên họp» ${pre.tvJoin.count ? (pre.tvJoin.enabled ? 'BẤM ĐƯỢC' : 'có nhưng bị khóa (disabled)') : 'KHÔNG hiện'}`, { evidence: [pre.tvJoin.shot], notes: '[Spec UI cũ] spec: chỉ sau khi chủ trì bắt đầu mới vào được.' });
      if (k.want('HKG_DHP_05')) k.grade('HKG_DHP_05', { coDieuHanh: pre.ct.dieuHanh, coNutBatDau: pre.ct.nutBatDauPhien }, 'chu_tri vào phòng chưa bắt đầu: có panel Điều hành + nút «Bắt đầu phiên họp»', { actual: JSON.stringify(pre.ct), evidence: [pre.ct.shot] });
      if (k.want('HKG_DHP_24')) k.grade('HKG_DHP_24', { chuaDienRa: pre.ct.ndChuaDienRa, khongNutBatDauND: pre.ct.nutBatDauND === 0 }, 'Phiên chưa bắt đầu → nội dung «Chưa diễn ra», không có nút Bắt đầu nội dung', { actual: JSON.stringify(pre.ct), evidence: [pre.ct.shot] });
      if (k.want('HKG_DHP_102')) k.grade('HKG_DHP_102', { khongBatDau: pre.early.status !== 2, baoNgoaiKhung: /ngoài khung thời gian/i.test(pre.early.toast) }, 'Bấm Bắt đầu trước giờ → không bắt đầu, báo ngoài khung thời gian', { actual: `toast «${pre.early.toast}» | status=${pre.early.status}`, evidence: [pre.early.shot], notes: '[Spec UI cũ] DHPH_23' });
      if (k.want('HKG_DHP_06')) k.grade('HKG_DHP_06', { coDieuHanh: pre.tk.dieuHanh, coNutBatDau: pre.tk.nutBatDau }, 'thu_ky vào phòng → có panel Điều hành + nút «Bắt đầu phiên họp»', { actual: JSON.stringify(pre.tk), evidence: [pre.tk.shot] });
      if (!R.ok) { for (const id of MAIN) if (k.want(id) && !k.has(id)) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      const ct = R.pages.chu_tri;
      // DHP_15 + 103: bắt đầu bằng bấm đúp
      const tx = await t(ct); const fd = await k.feed(ct); const cnt = (fd.match(/Bắt đầu phiên họp/g) || []).length; const b = await L.buttonsOf(ct);
      const clock1 = (tx.match(/\b00:\d{2}:\d{2}\b/) || [''])[0]; await ct.waitForTimeout(3000); const clock2 = ((await t(ct)).match(/\b00:\d{2}:\d{2}\b/) || [''])[0];
      const ev15 = await k.shot(ct, 'HKG_DHP_15', 'sau-bat-dau');
      if (k.want('HKG_DHP_15')) k.grade('HKG_DHP_15', { nutKetThuc: b.some((x) => /Kết thúc phiên họp/.test(x)), ndCoBatDau: b.some((x) => /^Bắt đầu$/.test(x)), dongHoChay: !!clock1 && clock2 > clock1, dienBienBatDau: /Bắt đầu phiên họp/.test(fd) }, 'Bắt đầu phiên: nút «Kết thúc phiên họp», nội dung có Bắt đầu, đồng hồ chạy, diễn biến «Bắt đầu phiên họp»', { actual: `đồng hồ ${clock1}→${clock2} | nút: ${b.filter((x) => /Kết thúc|Bắt đầu/.test(x)).join('/')}`, evidence: [ev15] });
      if (k.want('HKG_DHP_103')) k.grade('HKG_DHP_103', { dungMotDienBien: cnt === 1 }, 'Bấm đúp «Bắt đầu phiên họp» → chỉ một lần, đúng 1 diễn biến «Bắt đầu phiên họp»', { actual: `số diễn biến «Bắt đầu phiên họp»: ${cnt}`, evidence: [ev15] });
      // DHP_02: nguoi_duyet_tl chưa xác nhận
      if (k.want('HKG_DHP_02')) { const nd = R.pages.nguoi_duyet_tl; await nd.reload({ waitUntil: 'networkidle' }); await nd.waitForTimeout(3500); const nb = await k.btnsOf(nd); k.grade('HKG_DHP_02', { khongCoNutThamGia: !nb.includes('Tham gia phiên họp') }, 'Chưa Xác nhận tham gia → màn chờ không có nút «Tham gia phiên họp» dù phiên đã Bắt đầu', { actual: `nút: ${nb.join('/')}`, evidence: [await k.shot(nd, 'HKG_DHP_02', 'chua-xac-nhan')] }); }
      // DHP_03: nguoi_uy_quyen đã báo vắng
      if (k.want('HKG_DHP_03')) { const nu = R.pages.nguoi_uy_quyen; await nu.reload({ waitUntil: 'networkidle' }); await nu.waitForTimeout(3500); const nb = await k.btnsOf(nu); let r = 'không có nút Tham gia phiên họp'; if (nb.includes('Tham gia phiên họp')) { await L.waitClick(nu, /Tham gia phiên họp/); await nu.waitForTimeout(4500); r = /join=1/.test(nu.url()) ? 'VÀO được phòng' : 'bấm nhưng không vào phòng'; } k.note('HKG_DHP_03', `thanh viên đã Báo vắng, phiên Đang diễn ra: ${r} (nút: ${nb.join('/')})`, { evidence: [await k.shot(nu, 'HKG_DHP_03', 'da-bao-vang')], notes: '[PENDING Q-HKG-111]' }); }
      // DHP_07: thanh_vien + ho_tro trong phòng
      if (k.want('HKG_DHP_07')) {
        const j1 = await R.join('thanh_vien'); const j2 = await R.join('ho_tro');
        const chk = async (a) => { const p = R.pages[a]; const tx2 = await t(p); const bs = await L.buttonsOf(p); return { vao: /join=1/.test(p.url()), khongDieuHanh: !/Điều hành/.test(tx2), khongKetThuc: !bs.some((x) => /Kết thúc phiên họp|Chỉnh sửa thời gian|Bắt đầu$/.test(x)) }; };
        const a1 = await chk('thanh_vien'), a2 = await chk('ho_tro');
        k.grade('HKG_DHP_07', { tvVao: a1.vao, tvKhongPanel: a1.khongDieuHanh, tvKhongNut: a1.khongKetThuc, htVao: a2.vao, htKhongPanel: a2.khongDieuHanh, htKhongNut: a2.khongKetThuc }, 'thanh_vien và ho_tro trong phòng: không có panel Điều hành, không có nút điều hành', { actual: JSON.stringify({ a1, a2 }), evidence: [await k.shot(R.pages.thanh_vien, 'HKG_DHP_07', 'thanh-vien'), await k.shot(R.pages.ho_tro, 'HKG_DHP_07', 'ho-tro')] });
      }
      // DHP_09: thanh công cụ đáy
      if (k.want('HKG_DHP_09')) {
        const icons = await ct.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.getBoundingClientRect().top > 820 && e.offsetParent).map((e) => ({ ic: [...e.querySelectorAll('.anticon')].map((x) => x.getAttribute('aria-label')).join(','), tx: (e.innerText || '').trim(), tip: e.title || e.getAttribute('aria-label') || '' })));
        const rows = []; for (let i = 0; i < icons.length; i++) { const bt = ct.locator('button').filter({ has: ct.locator(icons[i].ic ? `.anticon-${icons[i].ic.split(',')[0]}` : 'span') }).last(); if (/logout/.test(icons[i].ic) && i === icons.length - 1) { rows.push(`${icons[i].ic}: (không bấm — Rời phòng)`); continue; } await bt.click().catch(() => null); await ct.waitForTimeout(1200); rows.push(`${icons[i].ic || icons[i].tx}: ${(await k.dialogText(ct)).slice(0, 60) || 'panel đổi'}`); }
        k.note('HKG_DHP_09', `Thanh đáy ${icons.length} icon; icon không có tooltip/nhãn: ${icons.filter((x) => !x.tip && !x.tx).map((x) => x.ic).join(', ') || 'không'}`, { actual: rows.join(' | '), evidence: [await k.shot(ct, 'HKG_DHP_09', 'thanh-day')], notes: '[Observed P3] ghi nhận.' });
        await ct.reload({ waitUntil: 'networkidle' }); await ct.waitForTimeout(4000);
      }
      // DHP_11: F5
      if (k.want('HKG_DHP_11')) { await ct.reload({ waitUntil: 'networkidle' }); await ct.waitForTimeout(4500); const tx2 = await t(ct); const fd2 = await k.feed(ct); k.grade('HKG_DHP_11', { vanOPhong: /join=1/.test(ct.url()) && /Điều hành/.test(tx2), dangDienRa: /Đang diễn ra/.test(tx2), giuDienBien: /Bắt đầu phiên họp/.test(fd2) }, 'F5 trong phòng → vẫn ở phòng, giữ Đang diễn ra và diễn biến', { actual: `${ct.url().replace(L.BASE, '').slice(0, 90)}`, evidence: [await k.shot(ct, 'HKG_DHP_11', 'sau-f5')] }); }
      // DHP_14: panel Diễn biến — Mở rộng, Đóng, mở lại
      if (k.want('HKG_DHP_14')) {
        const fullBtn = ct.getByRole('button', { name: 'Mở rộng' }).first(); const e0 = await k.shot(ct, 'HKG_DHP_14', 'mac-dinh'); await fullBtn.click().catch(() => null); await ct.waitForTimeout(1200); const e1 = await k.shot(ct, 'HKG_DHP_14', 'mo-rong');
        await fullBtn.click().catch(() => null); await ct.waitForTimeout(800);
        const closeX = ct.locator('button:has(.anticon-close)').nth(3); const before = /Diễn biến\s*12/.test(await t(ct));
        await ct.getByRole('button', { name: 'Đóng' }).nth(1).click().catch(() => null); await ct.waitForTimeout(1200); const e2 = await k.shot(ct, 'HKG_DHP_14', 'sau-dong');
        await ct.locator('button:has(.anticon-profile)').first().click().catch(() => null); await ct.waitForTimeout(1200); const e3 = await k.shot(ct, 'HKG_DHP_14', 'mo-lai');
        k.note('HKG_DHP_14', 'Panel Diễn biến: Mở rộng · Đóng (X) · mở lại bằng icon «Diễn biến» — xem ảnh', { evidence: [e0, e1, e2, e3], notes: '«Trình chiếu» chưa thấy nút riêng ở panel (chỉ «Mở rộng»).' });
      }
      // DHP_10: Rời phòng rồi vào lại
      if (k.want('HKG_DHP_10')) {
        const leave = ct.locator('button:has(.anticon-logout)').last(); await leave.click().catch(() => null); await ct.waitForTimeout(1500); const dlg = await k.dialogText(ct); const e0 = await k.shot(ct, 'HKG_DHP_10', 'hop-roi');
        await L.waitClick(ct, /^Xác nhận$/, 3000); await ct.waitForTimeout(3500); const urlOut = ct.url(); const bs = await k.btnsOf(ct); const e1 = await k.shot(ct, 'HKG_DHP_10', 'ra-man-cho');
        const back = await L.waitClick(ct, /Tham gia phiên họp/); await ct.waitForTimeout(4500); const tx2 = await t(ct); const e2 = await k.shot(ct, 'HKG_DHP_10', 'vao-lai');
        k.grade('HKG_DHP_10', { hopXacNhan: /Rời phiên họp/.test(dlg), raManCho: !/join=1/.test(urlOut), vaoLai: back && /join=1/.test(ct.url()), giuTrangThai: /Đang diễn ra/.test(tx2) }, 'Rời phòng bằng icon đỏ → ra màn chờ; vào lại được, phiên giữ trạng thái', { actual: `hộp: ${dlg.slice(0, 120)} | nút ở màn chờ: ${bs.join('/')}`, evidence: [e0, e1, e2] });
      }
      if (k.want('HKG_DHP_104')) { await ct.goBack().catch(() => null); await ct.waitForTimeout(3000); const urlB = ct.url(); const st = (await adm.api('GET', '/api/meeting-config/' + R.m.id)).json.meetingInformation.status; const evB = await k.shot(ct, 'HKG_DHP_104', 'sau-back'); await ct.goto(k.sched(R.m.id) + '&join=1', { waitUntil: 'networkidle' }).catch(() => null); await ct.waitForTimeout(4500); const tx2 = await t(ct); k.grade('HKG_DHP_104', { phienKhongKetThuc: st === 2, vaoLaiDuoc: /Đang diễn ra/.test(tx2) && /Điều hành/.test(tx2) }, 'Back của trình duyệt trong phòng → rời phòng, phiên không bị kết thúc, vào lại được', { actual: `sau Back url=${urlB.replace(L.BASE, '').slice(0, 70)} status=${st}`, evidence: [evB, await k.shot(ct, 'HKG_DHP_104', 'vao-lai')] }); }
      // DHP_12 / 13: giao diện, zoom 200%
      if (k.want('HKG_DHP_12')) k.note('HKG_DHP_12', 'Tổng thể giao diện phòng họp (1440×900) — xem ảnh: bố cục 2 cột (Diễn biến | Điểm danh + Điều hành), thanh đáy, header giờ/đồng hồ/badge', { evidence: [await k.shot(ct, 'HKG_DHP_12', 'tong-the'), await k.shot(R.pages.thanh_vien, 'HKG_DHP_12', 'thanh-vien')], notes: 'Chính tả/font đánh giá bằng mắt trên ảnh — không tự chấm.' });
      if (k.want('HKG_DHP_13')) {
        await ct.setViewportSize({ width: 720, height: 450 }); await ct.waitForTimeout(1500); const e = await k.shot(ct, 'HKG_DHP_13', 'tuong-duong-zoom-200');
        const direct = await ct.getByRole('button', { name: /Kết thúc phiên họp/ }).first().isVisible().catch(() => false); const fits = await ct.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 4);
        let viaMenu = false; if (!direct) { await ct.locator('button:has(.anticon-menu)').last().click().catch(() => null); await ct.waitForTimeout(1200); viaMenu = (await t(ct)).includes('Kết thúc phiên họp'); }
        const e2 = await k.shot(ct, 'HKG_DHP_13', 'menu-thu-gon'); await ct.setViewportSize({ width: 1440, height: 900 }); await ct.waitForTimeout(800);
        k.grade('HKG_DHP_13', { khongTranNgang: fits, nutVanTruyCapDuoc: direct || viaMenu }, 'Zoom 200% (mô phỏng viewport 720×450) → không vỡ, nút còn truy cập được', { actual: `bố cục thu gọn (mobile): nút «Kết thúc phiên họp» ${direct ? 'hiện trực tiếp' : viaMenu ? 'nằm trong menu ☰ ở thanh đáy' : 'KHÔNG tìm thấy'}`, evidence: [e, e2], notes: 'Zoom 200% mô phỏng bằng viewport 720×450; ở độ rộng này panel Điều hành/Điểm danh thu vào menu ☰ — thiết kế đáp ứng, không phải lỗi vỡ.' });
      }
    } finally { await R.close(); await k.drop(R.m); }
  });

  await k.finish();
}
main().catch((e) => k.crash(e));
