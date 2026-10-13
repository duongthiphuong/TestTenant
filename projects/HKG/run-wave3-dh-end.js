/**
 * Wave 3 · Điều hành · kết thúc phiên + bắt đầu/kết thúc nội dung: DHP_16–19, 21–23, 25–27.
 * Mỗi nhóm một phòng riêng (phòng 105/101 để khỏi trùng giờ với phiên của QA khác).
 * Khảo sát 2026-10-12: PUT /api/meeting/{id}/update-status-meeting-contents trả 302 với chu_tri/thu_ky (admin_A: 200) → «Bắt đầu nội dung thất bại»;
 * phiên dựng bằng API admin (D-25) — chưa đối chứng được với phiên dựng qua UI.
 */
const K = require('./w3-kit');
const k = K.init('dh-end');
const { L } = k;
const t = (p) => k.text(p);

async function ndAction(ct, re, log) {
  await L.waitClick(ct, re); await ct.waitForTimeout(1500);
  await L.waitClick(ct, /^(Xác nhận|Đồng ý)$/, 2500); await ct.waitForTimeout(2500);
}
async function endSession(ct, { confirm = true } = {}) {
  await L.waitClick(ct, /Kết thúc phiên họp/); await ct.waitForTimeout(1500);
  await ct.waitForTimeout(800); const dlg = ((await t(ct)).match(/Bạn có chắc chắn kết thúc[^?]*?/) || [''])[0];
  if (confirm) { await L.waitClick(ct, /^Kết thúc$/, 3000); await ct.waitForTimeout(3500); } else { await L.dlgBtn(ct, /^(Hủy|Huỷ)$/); await ct.waitForTimeout(1500); }
  return dlg;
}

async function main() {
  await k.start();
  const adm = k.S.adm;
  const r105 = await L.findRoom(adm, 'Phòng 105'), r101 = await L.findRoom(adm, 'Phòng 101');
  const stOf = async (id) => (await adm.api('GET', '/api/meeting-config/' + id)).json;

  // ═════════ C: phiên không có nội dung — DHP_19 (Hủy) → DHP_16 / 21 / 22 (kết thúc) ═════════
  await k.run(['HKG_DHP_16', 'HKG_DHP_19', 'HKG_DHP_21', 'HKG_DHP_22'], async () => {
    const R = await k.room('DH_C', { roles: ['chu_tri', 'thanh_vien', 'thu_ky'], attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], startInMin: 3, locationId: r105, contents: 0 });
    try {
      if (!R.ok) { for (const id of ['HKG_DHP_16', 'HKG_DHP_19', 'HKG_DHP_21', 'HKG_DHP_22']) if (k.want(id)) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      const ct = R.pages.chu_tri, tv = R.pages.thanh_vien; await R.join('thanh_vien');
      if (k.want('HKG_DHP_19')) { const dlg = await endSession(ct, { confirm: false }); const s = (await stOf(R.m.id)).meetingInformation.status; k.grade('HKG_DHP_19', { hopXacNhan: /Bạn có chắc chắn kết thúc/.test(dlg), vanDangDienRa: s === 2 }, 'Hộp xác nhận kết thúc: Hủy → phiên vẫn Đang diễn ra', { actual: `hộp: ${dlg.slice(0, 160)} | status=${s}`, evidence: [await k.shot(ct, 'HKG_DHP_19', 'sau-huy')] }); }
      const tEnd = new Date();
      const dlg = await endSession(ct, { confirm: true }); const cfg = await stOf(R.m.id); const s = cfg.meetingInformation.status;
      const fd = await k.feed(ct); const tx = await t(ct); const evC = await k.shot(ct, 'HKG_DHP_16', 'sau-ket-thuc');
      const tvTx = await t(tv); const tvStill = /join=1/.test(tv.url());
      const bs = await L.buttonsOf(ct);
      if (k.want('HKG_DHP_16')) k.grade('HKG_DHP_16', { hopXacNhan: /Bạn có chắc chắn kết thúc/.test(dlg), daKetThuc: s !== 2 && s !== 4, nhanDaKetThuc: /Đã kết thúc|Hoàn thành/.test(tx), nguoiDuKhongBiDay: tvStill }, 'Kết thúc phiên không có nội dung → hộp xác nhận → trạng thái kết thúc, người dự không bị đẩy ra', { actual: `status=${s} | badge: ${(tx.match(/Hoàn thành|Đã kết thúc|Kết thúc/) || [''])[0]} | thanh_vien còn trong phòng: ${tvStill}`, evidence: [evC, await k.shot(tv, 'HKG_DHP_16', 'thanh-vien')], notes: '[nhãn trạng thái: Q-HKG-… chép nguyên văn]' });
      if (k.want('HKG_DHP_21')) k.grade('HKG_DHP_21', { hienNgay: /Kết thúc phiên họp/.test(fd.replace(/Kết thúc phiên họp\s*$/, '') + ' ' + fd) && (fd.match(/Kết thúc phiên họp/g) || []).length >= 1 }, 'Diễn biến «Kết thúc phiên họp» hiện ngay sau khi kết thúc, không cần tải lại', { actual: fd.slice(-220), evidence: [evC], notes: '[lỗi khách #5515]' });
      if (k.want('HKG_DHP_22')) k.grade('HKG_DHP_22', { khongKetThuc: !bs.some((x) => /Kết thúc phiên họp/.test(x)), khongChinhSuaTG: !bs.some((x) => /Chỉnh sửa thời gian/.test(x)) }, 'Sau kết thúc → panel Điều hành không còn «Chỉnh sửa thời gian» và «Kết thúc phiên họp»', { actual: `nút còn: ${bs.filter((x) => /Kết thúc|Chỉnh|Bắt đầu/.test(x)).join('/') || '(không)'}`, evidence: [evC] });
    } finally { await R.close(); await k.drop(R.m); }
  });

  // ═════════ D: có nội dung, chưa nội dung nào bắt đầu → kết thúc phiên (DHP_17) ═════════
  await k.run(['HKG_DHP_17'], async () => {
    const R = await k.room('DH_D', { roles: ['chu_tri'], attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], startInMin: 3, locationId: r101, contents: 2 });
    try {
      if (!R.ok) return k.blocked('HKG_DHP_17', 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`);
      const before = (await stOf(R.m.id)).meetingContents.map((c) => ({ s: c.meetingContentInformation.status, f: c.meetingContentInformation.from, to: c.meetingContentInformation.to }));
      await endSession(R.pages.chu_tri, { confirm: true });
      const after = (await stOf(R.m.id)).meetingContents.map((c) => ({ s: c.meetingContentInformation.status, f: c.meetingContentInformation.from, to: c.meetingContentInformation.to }));
      const tx = await t(R.pages.chu_tri);
      k.grade('HKG_DHP_17', { moiNoiDungKetThuc: after.every((c) => c.s === 2 || c.s === 3), gioGiuNguyen: after.every((c, i) => c.f === before[i].f && c.to === before[i].to) }, 'Kết thúc phiên khi chưa nội dung nào bắt đầu → mọi nội dung «Đã kết thúc», giờ giữ như cấu hình', { actual: `trạng thái nội dung trước ${JSON.stringify(before.map((c) => c.s))} → sau ${JSON.stringify(after.map((c) => c.s))} | màn: ${(tx.match(/Đã kết thúc/g) || []).length} nhãn «Đã kết thúc»`, evidence: [await k.shot(R.pages.chu_tri, 'HKG_DHP_17', 'sau')], notes: 'Mã trạng thái nội dung (0=chưa diễn ra, 1=đang diễn ra) suy từ quan sát; mã «đã kết thúc» chưa xác nhận bằng tài liệu.' });
    } finally { await R.close(); await k.drop(R.m); }
  });

  // ═════════ B: nội dung — DHP_23 · 25 · 26 · 27 · 18 ═════════
  await k.run(['HKG_DHP_23', 'HKG_DHP_25', 'HKG_DHP_26', 'HKG_DHP_27', 'HKG_DHP_18'], async () => {
    const R = await k.room('DH_B', { roles: ['chu_tri', 'thanh_vien'], attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], startInMin: 3, locationId: r105, contents: 2 });
    try {
      const all = ['HKG_DHP_23', 'HKG_DHP_25', 'HKG_DHP_26', 'HKG_DHP_27', 'HKG_DHP_18'];
      if (!R.ok) { for (const id of all) if (k.want(id)) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      const ct = R.pages.chu_tri; const net = [];
      ct.on('response', (r) => { if (r.request().method() !== 'GET' && /\/api\//.test(r.url())) net.push(`${r.request().method()} ${r.url().replace(L.BASE, '').replace(/[0-9a-f-]{36}/g, '<id>')} → ${r.status()}`); });
      const ndBtns = ct.getByRole('button', { name: /^Bắt đầu$/ });
      await ct.locator('button:has(.anticon-solution)').first().click().catch(() => null); await ct.waitForTimeout(1200);
      const first = ct.locator('button').filter({ hasText: /^Bắt đầu$/ }).first();
      await first.click().catch(() => null); await ct.waitForTimeout(2500); await L.waitClick(ct, /^(Xác nhận|Đồng ý)$/, 1500); await ct.waitForTimeout(1500);
      const toast = await k.toast(ct); const fd = await k.feed(ct); const cfg = await stOf(R.m.id); const ndS = cfg.meetingContents.map((c) => c.meetingContentInformation.status);
      const ev = [await k.shot(ct, 'HKG_DHP_23', 'sau-bat-dau-nd1')];
      const started = ndS[0] === 1 || /Bắt đầu nội dung/.test(fd);
      if (k.want('HKG_DHP_23')) k.grade('HKG_DHP_23', { nd1DangDienRa: started, dienBienBatDauNoiDung: /Bắt đầu nội dung/.test(fd) }, 'Bắt đầu ND1 → ND1 đang diễn ra, diễn biến «Bắt đầu nội dung ND1»', { actual: `toast «${toast}» | mạng: ${net.slice(-3).join(' ; ')} | trạng thái ND (server): ${JSON.stringify(ndS)} | diễn biến: ${fd.slice(-150)}`, evidence: ev, notes: started ? '' : 'LƯU Ý: PUT /api/meeting/{id}/update-status-meeting-contents trả 302 (bị chuyển hướng) với chu_tri và thu_ky, trả 200 với admin_A (khảo sát 2026-10-12, probe-w3-nd2.js). Phiên dựng bằng API (D-25) — chưa đối chứng được với phiên dựng qua UI nên CHƯA kết luận lỗi sản phẩm; chờ QA (H-02).' });
      if (!started) { for (const id of ['HKG_DHP_25', 'HKG_DHP_26', 'HKG_DHP_27', 'HKG_DHP_18']) if (k.want(id)) k.blocked(id, 'ENV', 'Tiên quyết lỗi: chu_tri không bắt đầu được nội dung (DHP_23 — «Bắt đầu nội dung thất bại», PUT update-status-meeting-contents → 302). Không phải lỗi của chức năng đang test.'); return; }
      // Chuỗi đầy đủ chỉ chạy khi bắt đầu nội dung được
      if (k.want('HKG_DHP_27')) { await ct.locator('button').filter({ hasText: /^Bắt đầu$/ }).first().click().catch(() => null); await ct.waitForTimeout(2000); const tt = await k.toast(ct); const nd2 = (await stOf(R.m.id)).meetingContents.map((c) => c.meetingContentInformation.status); k.note('HKG_DHP_27', `Bắt đầu ND2 khi ND1 đang diễn ra: toast «${tt || 'không'}», trạng thái ND ${JSON.stringify(nd2)}`, { evidence: [await k.shot(ct, 'HKG_DHP_27', 'nd2')], notes: '[PENDING Q-HKG-102]' }); }
      if (k.want('HKG_DHP_18')) { await endSession(ct); const cf = await stOf(R.m.id); k.note('HKG_DHP_18', `Kết thúc phiên khi ND1 đang diễn ra: trạng thái ND ${JSON.stringify(cf.meetingContents.map((c) => c.meetingContentInformation.status))}`, { evidence: [await k.shot(ct, 'HKG_DHP_18', 'sau')], notes: 'Giờ ND1/ND2 cần so với giờ bấm — đọc ảnh/diễn biến.' }); }
      if (k.want('HKG_DHP_25', 'HKG_DHP_26')) k.rec('HKG_DHP_25', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Chuỗi kết thúc nội dung chưa dựng (cần bắt đầu được nội dung trước).' });
    } finally { await R.close(); await k.drop(R.m); }
  });

  await k.finish();
}
main().catch((e) => k.crash(e));
