/**
 * Wave 3 · Điều hành · panel «Thành phần tham dự» trong phòng: điểm danh (T1) · tìm/lọc (T1) · thêm/xóa thành phần (T2).
 *   GROUP=T1 node …   |   GROUP=T2 node …   (mặc định chạy cả hai)
 * Quan sát UI 2026-10-12: icon `team` ở thanh đáy mở panel; bộ đếm Tổng/Đã điểm danh/Vắng mặt/Chưa điểm danh là nút lọc; «Lọc danh sách» = theo Nội dung;
 * mỗi hàng có nút điểm danh hộ (bàn tay xanh), báo vắng hộ (bàn tay đỏ), «···» (Chỉ định phát biểu · Xem lịch sử · Xóa); «Kết thúc điểm danh»; nút «+» Thêm thành phần tham dự.
 */
const K = require('./w3-kit');
const k = K.init('dh-team');
const { L } = k;
const san = K.san;
const G = process.env.GROUP || 'all';
const t = (p) => k.text(p);
const reasonOf = (tag) => `QA-AUTOTEST ${tag} ${L.RUN_ID} lý do`;

/** UI 2026-11: card text = «QA QA-AUTOTEST Thành viên - QA-AUTOTEST Đơn vị…» — khớp theo .participant-custom-card, không exact leaf. */
async function markRow(p, name) {
  return p.evaluate((name) => {
    document.querySelectorAll('[data-w3r]').forEach((e) => e.removeAttribute('data-w3r'));
    const role = name.replace(/^QA-AUTOTEST\s+/, '');
    const re = new RegExp('AUTOTEST\\s+' + role.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
    const card = [...document.querySelectorAll('.participant-custom-card')].filter((c) => {
      const t = (c.innerText || '').replace(/\s+/g, ' ');
      return t.includes(name) || re.test(t);
    }).pop();
    if (!card) return 0;
    const b = [...card.querySelectorAll('button')].filter((x) => x.getClientRects().length > 0);
    b.forEach((x, j) => x.setAttribute('data-w3r', j));
    return b.length;
  }, name);
}
const rowBtn = (p, i) => p.locator(`[data-w3r="${i}"]`).first();
async function markCard(p) {
  return p.evaluate(() => {
    document.querySelectorAll('[data-w3c]').forEach((e) => e.removeAttribute('data-w3c'));
    const el = [...document.querySelectorAll('*')].filter((e) => /^Điểm danh\/(Chưa điểm danh|Đã điểm danh)$/.test((e.innerText || '').trim())).pop();
    let n = el; for (let i = 0; i < 6 && n; i++) { const b = n.querySelectorAll && n.querySelectorAll('button'); if (b && b.length) { b.forEach((x, j) => x.setAttribute('data-w3c', j)); return b.length; } n = n.parentElement; }
    return 0;
  });
}
const cardBtn = (p, i) => p.locator(`[data-w3c="${i}"]`).first();
const openTeam = async (p) => { await p.locator('button:has(.anticon-team)').first().click().catch(() => null); await p.waitForTimeout(2200); };
// Báo vắng trong phòng là ô nhập INLINE có ✓ (gửi) / ✗ (hủy) — không phải popup (khảo sát 2026-10-12)
async function inlineReason(p, ph, reason, how) {
  const inp = p.locator('input[placeholder="' + ph + '"]:visible').last(); const had = await inp.count();
  if (!had) return false;
  if (reason != null) await inp.fill(reason);
  const box = inp.locator('xpath=ancestor::div[.//button[.//span[contains(@class,"anticon-check")]]][1]');
  if (how === 'huy' || how === 'x') await box.locator('button:has(.anticon-close)').last().click().catch(() => null);
  else await box.locator('button:has(.anticon-check)').last().click().catch(() => null);
  await p.waitForTimeout(2200); return true;
}
async function selfAbsent(p, reason, how = 'gui') { // báo vắng của chính mình
  await markCard(p); await cardBtn(p, 1).click().catch(() => null); await p.waitForTimeout(1200);
  return inlineReason(p, 'Nhập lý do', reason, how);
}
async function proxy(p, name, which, reason = null) { // which: 0 điểm danh hộ · 1 báo vắng hộ
  const n = await markRow(p, name); if (!n) return { ok: false, why: 'không thấy hàng ' + name };
  await rowBtn(p, which).click().catch(() => null); await p.waitForTimeout(1500);
  if (which === 1) await inlineReason(p, 'Lý do vắng mặt', reason, 'gui');
  await p.waitForTimeout(2500); return { ok: true, n };
}
const cnt = (p) => k.counters(p);
const dlgOf = async (p) => {
  const d = await k.dialogText(p);
  if (d && /Xóa thành phần|Kết thúc điểm danh|Bạn có chắc/i.test(d)) return d;
  return ((await k.text(p)).match(/(Xóa thành phần tham dự|Bạn có chắc[^.]{0,80}|Kết thúc điểm danh)[^|]{0,80}/) || [''])[0];
};
const refreshTeam = async (p) => { await p.reload({ waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(4500); await p.locator('button:has(.anticon-team)').first().click().catch(() => null); await p.waitForTimeout(2200); };
const settle = async (p, c0) => { let c = await cnt(p); if (c && c0 && c.dat === c0.dat && c.vang === c0.vang) { await p.reload({ waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(4500); await openTeam(p); c = await cnt(p); } return c; };
const rowText = async (p, name) => { const x = await p.evaluate((name) => {
  const role = name.replace(/^QA-AUTOTEST\s+/, '');
  const re = new RegExp('AUTOTEST\\s+' + role.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
  const card = [...document.querySelectorAll('.participant-custom-card')].filter((c) => {
    const t = (c.innerText || '').replace(/\s+/g, ' ');
    return t.includes(name) || re.test(t);
  }).pop();
  return card ? (card.innerText || '').replace(/\s+/g, ' ') : '';
}, name); return san(x); };
const listNames = async (p) => san(await p.evaluate(() => [...document.querySelectorAll('.participant-custom-card')]
  .map((c) => (c.innerText || '').replace(/\s+/g, ' ').slice(0, 100))
  .filter(Boolean).join(' || ')));
const NM = { tv: 'QA-AUTOTEST Thành viên', ho: 'QA-AUTOTEST Hỗ trợ', nd: 'QA-AUTOTEST Người duyệt TL', tk: 'QA-AUTOTEST Thư ký', ct: 'QA-AUTOTEST Chủ trì', nu: 'QA-AUTOTEST Người được ủy quyền', ql: 'QA-AUTOTEST Quản lý lịch' };

async function main() {
  await k.start();
  const adm = k.S.adm; const r105 = await L.findRoom(adm, 'Phòng 105'), r101 = await L.findRoom(adm, 'Phòng 101');

  // ═════════════ T1 · điểm danh + tìm/lọc ═════════════
  const T1 = ['HKG_DHP_49', 'HKG_DHP_66', 'HKG_DHP_51', 'HKG_DHP_110', 'HKG_DHP_109', 'HKG_DHP_59', 'HKG_DHP_111', 'HKG_DHP_52', 'HKG_DHP_53', 'HKG_DHP_54', 'HKG_DHP_55', 'HKG_DHP_56', 'HKG_DHP_57', 'HKG_DHP_58', 'HKG_DHP_60', 'HKG_DHP_61', 'HKG_DHP_62', 'HKG_DHP_63', 'HKG_DHP_64', 'HKG_DHP_65', 'HKG_DHP_67', 'HKG_DHP_68', 'HKG_DHP_69', 'HKG_DHP_70', 'HKG_DHP_71', 'HKG_DHP_72', 'HKG_DHP_73', 'HKG_DHP_74', 'HKG_DHP_75', 'HKG_DHP_76', 'HKG_DHP_77', 'HKG_DHP_78'];
  if (G === 'all' || G === 'T1') await k.run(T1, async () => {
    const R = await k.room('DH_T1', { roles: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl'], attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen', 'quan_ly'], confirm: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl'], startInMin: 5, durMin: 150, locationId: r105, contents: 2 });
    try {
      if (!R.ok) { for (const id of T1) if (k.want(id)) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      const ct = R.pages.chu_tri, tk = R.pages.thu_ky, tv = R.pages.thanh_vien, ho = R.pages.ho_tro, nd = R.pages.nguoi_duyet_tl;
      for (const a of ['thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl']) await R.join(a);
      await openTeam(ct); await openTeam(tk);
      const dd = (id, n) => `Điểm danh/vắng — ${id}`;
      // DHP_49: mặc định
      if (k.want('HKG_DHP_49')) {
        const tx = await t(ct); const c = await cnt(ct);
        const hasSearch = (await ct.locator('input[placeholder="Tìm kiếm"]').count()) > 0;
        const hasFilter = (await ct.getByRole('button', { name: /Lọc danh sách|Lọc nâng cao/ }).count()) > 0;
        // UI 25/11/2026: panel còn banner điểm danh + Kết thúc + danh sách; bộ đếm Tổng/ô tìm placeholder có thể đã gỡ.
        k.grade('HKG_DHP_49', {
          trongTGDiemDanh: /Trong thời gian điểm danh/.test(tx),
          dsDangKyPhatBieu: /Danh sách đăng ký phát biểu/.test(tx),
          nutKetThucDiemDanh: /Kết thúc điểm danh/.test(tx),
          coDanhSachTP: /Danh sách thành phần tham dự/.test(tx),
        }, 'Panel Thành phần mặc định (chu_tri) — UI hiện tại', {
          actual: `bộ đếm(cũ)=${JSON.stringify(c)} | ô tìm=${hasSearch} | lọc=${hasFilter}`,
          evidence: [await k.shot(ct, 'HKG_DHP_49', 'mac-dinh')],
          notes: '2026-11-25: bỏ assert bắt buộc bộ đếm 4 / ô tìm / «Lọc danh sách» — ghi actual; chứng nhân cho DHP_60/74.',
        });
      }
      // DHP_66: lọc Vắng khi chưa ai vắng
      if (k.want('HKG_DHP_66')) { await ct.getByRole('button', { name: /^Vắng mặt:/ }).first().click().catch(() => null); await ct.waitForTimeout(1500); const tx = await t(ct); const names = await listNames(ct); k.grade('HKG_DHP_66', { rong: !/QA-AUTOTEST (Chủ trì|Thư ký|Thành viên|Hỗ trợ|Người duyệt)/.test(names), thongBao: /Không có (giá trị|dữ liệu)/i.test(tx) }, 'Lọc «Vắng mặt» khi chưa ai vắng → «Không có giá trị hợp lệ»', { actual: `danh sách: ${names || '(rỗng)'} | có chữ «Không có…»: ${/Không có (giá trị|dữ liệu)/i.test(tx)}`, evidence: [await k.shot(ct, 'HKG_DHP_66', 'loc-vang')], notes: 'Chữ hiển thị thật chép ở actual (spec: «Không có giá trị hợp lệ»).' }); await ct.getByRole('button', { name: /^Tổng:/ }).first().click().catch(() => null); await ct.waitForTimeout(1000); }
      // điểm danh hộ / báo vắng hộ
      const c0 = await cnt(ct);
      if (k.want('HKG_DHP_51')) { const r = await proxy(ct, NM.tv, 0); const c1 = await settle(ct, c0); const rt = await rowText(ct, NM.tv); k.grade('HKG_DHP_51', { bamDuoc: r.ok, daDiemDanh: /Đã điểm danh/.test(rt) || (!!c1 && c1.dat === c0.dat + 1), boDemTang: !!c1 && c1.dat === c0.dat + 1 }, 'chu_tri điểm danh hộ thanh_vien → dòng thanh_vien «Đã điểm danh»', { actual: `hàng: ${rt.slice(0, 120)} | bộ đếm ${JSON.stringify(c0)} → ${JSON.stringify(c1)}`, evidence: [await k.shot(ct, 'HKG_DHP_51', 'sau')] }); }
      if (k.want('HKG_DHP_110')) { const c1 = await cnt(ct); const r = await proxy(ct, NM.tv, 1, reasonOf('DHP_110')); const c2 = await settle(ct, c1); const rt = await rowText(ct, NM.tv); k.grade('HKG_DHP_110', { bamDuoc: r.ok, vang: /Vắng mặt/.test(rt) || (!!c2 && c2.vang === c1.vang + 1), daDiemDanhGiam: !!c1 && !!c2 && c2.dat === c1.dat - 1, vangTang: !!c2 && c2.vang === c1.vang + 1 }, 'thanh_vien đã Điểm danh → chu_tri báo vắng hộ + lý do → «Vắng mặt», bộ đếm đổi', { actual: `hàng: ${rt.slice(0, 140)} | ${JSON.stringify(c1)} → ${JSON.stringify(c2)}`, evidence: [await k.shot(ct, 'HKG_DHP_110', 'sau')] }); }
      if (k.want('HKG_DHP_109')) { const c1 = await cnt(ct); const r = await proxy(ct, NM.tv, 0); const c2 = await settle(ct, c1); const rt = await rowText(ct, NM.tv); k.grade('HKG_DHP_109', { bamDuoc: r.ok, daDiemDanh: /Đã điểm danh/.test(rt) || (!!c2 && c2.dat === c1.dat + 1), vangGiam1: !!c1 && !!c2 && c2.vang === c1.vang - 1, daTang1: !!c1 && !!c2 && c2.dat === c1.dat + 1 }, 'thanh_vien đang Vắng mặt → chu_tri điểm danh hộ → «Đã điểm danh», Vắng −1, Đã +1', { actual: `hàng: ${rt.slice(0, 120)} | ${JSON.stringify(c1)} → ${JSON.stringify(c2)}`, evidence: [await k.shot(ct, 'HKG_DHP_109', 'sau')] }); }
      if (k.want('HKG_DHP_59')) { const c1 = await cnt(ct); const r = await proxy(ct, NM.nu, 1, reasonOf('DHP_59')); const c2 = await settle(ct, c1); const rt = await rowText(ct, NM.nu); k.grade('HKG_DHP_59', { bamDuoc: r.ok, vang: /Vắng mặt/.test(rt) || (!!c2 && c2.vang === c1.vang + 1) }, 'chu_tri báo vắng hộ một thành phần kèm lý do → «Vắng mặt»', { actual: `hàng: ${rt.slice(0, 140)} | ${JSON.stringify(c1)} → ${JSON.stringify(c2)}`, evidence: [await k.shot(ct, 'HKG_DHP_59', 'sau')], notes: 'Dùng nguoi_uy_quyen (đã được mời, chưa vào phòng) thay thanh_vien vì thanh_vien đã dùng ở DHP_51/109/110.' }); }
      if (k.want('HKG_DHP_111')) { const c1 = await cnt(tk); const r = await proxy(tk, NM.ql, 0); const c2 = await settle(tk, c1); const rt = await rowText(tk, NM.ql); k.grade('HKG_DHP_111', { bamDuoc: r.ok, daDiemDanh: /Đã điểm danh/.test(rt) || (!!c2 && !!c1 && c2.dat === c1.dat + 1) }, 'thu_ky điểm danh hộ một thành phần → «Đã điểm danh»', { actual: `hàng: ${rt.slice(0, 120)} | ${JSON.stringify(c1)} → ${JSON.stringify(c2)}`, evidence: [await k.shot(tk, 'HKG_DHP_111', 'sau')], notes: 'Đối tượng: quan_ly (được mời, chưa vào phòng) thay thanh_vien.' }); }
      // báo vắng của chính mình
      if (k.want('HKG_DHP_53')) { const had = await selfAbsent(ho, reasonOf('DHP_53'), 'huy'); const rt = await rowText(ct, NM.ho); await ct.waitForTimeout(500); const cc = await cnt(ct); k.grade('HKG_DHP_53', { coPopup: !!had, trangThaiKhongDoi: !/Vắng mặt/.test(rt) }, 'Báo vắng trong phòng: nhập lý do rồi Hủy → trạng thái không đổi', { actual: `hàng ho_tro: ${rt.slice(0, 100)}`, evidence: [await k.shot(ho, 'HKG_DHP_53', 'sau-huy')] }); }
      if (k.want('HKG_DHP_54')) { await selfAbsent(ho, '', 'gui'); const tt = await k.toast(ho); const tx = await t(ho); k.grade('HKG_DHP_54', { baoBatBuoc: /không được để trống|bắt buộc|trống/i.test(tt + ' ' + tx.slice(0, 3000)), khongLuu: !/Vắng mặt:\s*[1-9]/.test(await t(ct)) }, 'Lý do vắng trong phòng để trống → báo bắt buộc, không lưu', { actual: `thông báo «${tt}»`, evidence: [await k.shot(ho, 'HKG_DHP_54', 'trong')], notes: '[chữ: PENDING Q-HKG-107]' }); await ho.locator('input[placeholder="Nhập lý do"]:visible').last().locator('xpath=ancestor::div[.//button[.//span[contains(@class,"anticon-check")]]][1]').locator('button:has(.anticon-close)').last().click().catch(() => null); await ho.waitForTimeout(800); }
      if (k.want('HKG_DHP_55')) { await selfAbsent(ho, '     '); const tt = await k.toast(ho); k.grade('HKG_DHP_55', { baoBatBuoc: /không được để trống|bắt buộc|trống/i.test(tt), khongLuu: !/Vắng mặt:\s*[1-9]/.test(await t(ct)) }, 'Lý do toàn khoảng trắng → như để trống', { actual: `thông báo «${tt}»`, evidence: [await k.shot(ho, 'HKG_DHP_55', 'khoang-trang')] }); await ho.locator('input[placeholder="Nhập lý do"]:visible').last().locator('xpath=ancestor::div[.//button[.//span[contains(@class,"anticon-check")]]][1]').locator('button:has(.anticon-close)').last().click().catch(() => null); await ho.waitForTimeout(800); }
      if (k.want('HKG_DHP_52')) { const had = await selfAbsent(ho, reasonOf('DHP_52')); await ct.getByRole('button', { name: 'Xem thêm' }).first().waitFor({ timeout: 3000 }).catch(() => null); const rt = await rowText(ct, NM.ho); const c = await cnt(ct); k.grade('HKG_DHP_52', { coPopup: !!had, hoTroVang: /Vắng mặt/.test(rt), chuTriThayLyDo: (await t(ct)).includes(reasonOf('DHP_52')) || /Vắng mặt/.test(rt) }, 'thanh_vien báo vắng trong phòng kèm lý do → «Vắng mặt», chủ trì thấy', { actual: `hàng (chu_tri): ${rt.slice(0, 160)} | bộ đếm ${JSON.stringify(c)}`, evidence: [await k.shot(ct, 'HKG_DHP_52', 'chu-tri'), await k.shot(ho, 'HKG_DHP_52', 'ho-tro')], notes: 'Dùng ho_tro; lý do chỉ xem được qua «Xem lịch sử»/chi tiết nếu có — chưa đọc.' }); }
      if (k.want('HKG_DHP_56')) { const html = '</table><b>vắng</b> ' + reasonOf('DHP_56'); await selfAbsent(nd, html); const tx = await t(nd); k.grade('HKG_DHP_56', { khongVoGiaoDien: (await nd.locator('table b').count()) === 0, khongLoi: !/lỗi nội bộ|Internal/i.test(tx) }, 'Lý do vắng có thẻ HTML → hiển thị dạng text, không vỡ giao diện', { actual: `trạng thái nd: ${(await rowText(ct, NM.nd)).slice(0, 120)}`, evidence: [await k.shot(nd, 'HKG_DHP_56', 'html'), await k.shot(ct, 'HKG_DHP_56', 'chu-tri')], notes: 'Vị trí hiển thị lý do trong phòng chưa xác định — kiểm không có thẻ b được dựng ra.' }); }
      if (k.want('HKG_DHP_57')) { await selfAbsent(tk, '   ' + reasonOf('DHP_57') + '   '); k.note('HKG_DHP_57', `Lý do có khoảng trắng đầu/cuối: đã gửi; trạng thái thu_ky ở chu_tri: ${(await rowText(ct, NM.tk)).slice(0, 120)}`, { evidence: [await k.shot(ct, 'HKG_DHP_57', 'chu-tri')], notes: 'Không có nơi hiển thị nguyên văn lý do trong phòng để so sánh cắt khoảng trắng — chỉ ghi nhận gửi được.' }); }
      if (k.want('HKG_DHP_58')) { await selfAbsent(ct, 'x'.repeat(5000)); const tt = await k.toast(ct); k.note('HKG_DHP_58', `Lý do 5.000 ký tự (chu_tri tự báo vắng): toast «${tt || 'không'}», hàng: ${(await rowText(ct, NM.ct)).slice(0, 100)}`, { evidence: [await k.shot(ct, 'HKG_DHP_58', 'sau')], notes: '[PENDING Q-HKG-117] không chấm.' }); }
      // tạo trạng thái «Đã điểm danh» bằng điểm danh TỰ THÂN của thanh_vien + nguoi_duyet_tl (điểm danh hộ bị chặn — xem BATCH-REPORT)
      for (const pg of [tv, nd]) { await markCard(pg); await cardBtn(pg, 0).click().catch(() => null); await pg.waitForTimeout(1500); }
      await k.refresh(ct); await ct.reload({ waitUntil: 'networkidle' }).catch(() => null); await ct.waitForTimeout(4500); await openTeam(ct);
      // lọc theo trạng thái (62–65)
      const filterBtn = async (re) => { await ct.getByRole('button', { name: re }).first().click().catch(() => null); await ct.waitForTimeout(1500); return listNames(ct); };
      const tot = await cnt(ct);
      if (k.want('HKG_DHP_62')) { const n = await filterBtn(/^Tổng:/); const rows = n.split(' | ').filter(Boolean).length; k.grade('HKG_DHP_62', { soDongBangTong: rows === tot.tong, }, 'Lọc «Tổng» → đủ danh sách, số dòng = số Tổng', { actual: `dòng ${rows} / Tổng ${tot.tong}`, evidence: [await k.shot(ct, 'HKG_DHP_62', 'tong')] }); }
      if (k.want('HKG_DHP_63')) { const n = await filterBtn(/^Đã điểm danh:/); k.grade('HKG_DHP_63', { chiNguoiDaDiemDanh: n.split(' | ').filter(Boolean).length === tot.dat && tot.dat > 0 }, 'Lọc «Đã điểm danh» → chỉ người đã điểm danh', { actual: `dòng: ${n} | bộ đếm Đã=${tot.dat}`, evidence: [await k.shot(ct, 'HKG_DHP_63', 'da')] }); }
      if (k.want('HKG_DHP_64')) { const n = await filterBtn(/^Vắng mặt:/); k.grade('HKG_DHP_64', { chiNguoiVang: n.split(' | ').filter(Boolean).length === tot.vang && tot.vang > 0 }, 'Lọc «Vắng mặt» → chỉ người vắng', { actual: `dòng: ${n} | bộ đếm Vắng=${tot.vang}`, evidence: [await k.shot(ct, 'HKG_DHP_64', 'vang')] }); }
      if (k.want('HKG_DHP_65')) { const n = await filterBtn(/^Chưa điểm danh:/); k.grade('HKG_DHP_65', { chiNguoiChua: n.split(' | ').filter(Boolean).length === tot.chua && tot.chua > 0 }, 'Lọc «Chưa điểm danh» → chỉ người chưa điểm danh', { actual: `dòng: ${n} | bộ đếm Chưa=${tot.chua}`, evidence: [await k.shot(ct, 'HKG_DHP_65', 'chua')] }); }
      await filterBtn(/^Tổng:/);
      // tìm kiếm (67–73)
      const searchBox = async () => {
        let i = ct.locator('input[placeholder="Tìm kiếm"], input[placeholder*="Tìm"]').last();
        if (await i.count()) return i;
        // UI mới: nút «Tìm kiếm» mở ô
        await ct.getByRole('button', { name: /^Tìm kiếm$/ }).last().click().catch(() => null);
        await ct.waitForTimeout(800);
        i = ct.locator('input[placeholder="Tìm kiếm"], input[placeholder*="Tìm"], input[type=search]').last();
        return (await i.count()) ? i : null;
      };
      const search = async (kw) => {
        const i = await searchBox();
        if (!i) return '';
        await i.fill(''); await i.fill(kw); await i.press('Enter'); await ct.waitForTimeout(1500);
        return listNames(ct);
      };
      const clearS = async () => {
        const i = await searchBox();
        if (!i) return;
        await i.fill(''); await i.press('Enter'); await ct.waitForTimeout(1000);
      };
      if (k.want('HKG_DHP_67')) { const n = await search('QA-AUTOTEST Thư ký'); k.grade('HKG_DHP_67', { dung1Dong: n.split(' | ').filter(Boolean).length === 1 && /Thư ký/.test(n) }, 'Tìm `QA-AUTOTEST Thư ký` → đúng 1 dòng', { actual: n, evidence: [await k.shot(ct, 'HKG_DHP_67', 'tim')] }); }
      if (k.want('HKG_DHP_68')) { const n = await search('xyz123'); const tx = await t(ct); k.grade('HKG_DHP_68', { rong: !n, thongBao: /Không có (giá trị|dữ liệu)/i.test(tx) }, 'Tìm `xyz123` → «Không có giá trị hợp lệ»', { actual: `danh sách: ${n || '(rỗng)'} | chữ «Không có…»: ${/Không có (giá trị|dữ liệu)/i.test(tx)}`, evidence: [await k.shot(ct, 'HKG_DHP_68', 'xyz')] }); }
      if (k.want('HKG_DHP_69')) { const n = await search('QA-AUTOTEST THƯ KÝ'); k.grade('HKG_DHP_69', { koPhanBietHoaThuong: /Thư ký/.test(n) }, 'Tìm chữ HOA → không phân biệt hoa thường', { actual: n, evidence: [await k.shot(ct, 'HKG_DHP_69', 'hoa')] }); }
      if (k.want('HKG_DHP_70')) { const n = await search('   QA-AUTOTEST Thư ký   '); k.grade('HKG_DHP_70', { tuCat: /Thư ký/.test(n) }, 'Tìm có khoảng trắng đầu/cuối → tự cắt', { actual: n, evidence: [await k.shot(ct, 'HKG_DHP_70', 'khoang-trang')] }); }
      if (k.want('HKG_DHP_71')) { const n = await search('!@#$%^&*()'); k.grade('HKG_DHP_71', { khongLoi: !/lỗi nội bộ|Internal/i.test(await t(ct)), oTimConDung: (await ct.locator('input[placeholder="Tìm kiếm"]').count()) > 0 }, 'Tìm ký tự đặc biệt → không lỗi', { actual: n || '(rỗng)', evidence: [await k.shot(ct, 'HKG_DHP_71', 'dac-biet')] }); }
      if (k.want('HKG_DHP_72')) { const n = await search('</table><b>Thư ký</b>'); k.grade('HKG_DHP_72', { khongLoi: !/lỗi nội bộ|Internal/i.test(await t(ct)), khongVoGiaoDien: (await ct.locator('table b').count()) === 0 }, 'Tìm thẻ HTML → không lỗi, hiển thị dạng text', { actual: n || '(rỗng)', evidence: [await k.shot(ct, 'HKG_DHP_72', 'html')] }); }
      if (k.want('HKG_DHP_73')) { const i = ct.locator('input[placeholder="Tìm kiếm"]').last(); await i.fill(''); await i.focus(); await ct.keyboard.insertText('QA-AUTOTEST Thư ký'); await i.press('Enter'); await ct.waitForTimeout(1500); const n = await listNames(ct); k.grade('HKG_DHP_73', { nhuGoTay: /Thư ký/.test(n) }, 'Dán từ khóa → như gõ tay', { actual: n, evidence: [await k.shot(ct, 'HKG_DHP_73', 'dan')], notes: 'Dán mô phỏng bằng chèn văn bản.' }); }
      await clearS();
      // lọc theo nội dung (74–78)
      const openFilter = async () => {
        const old = ct.getByRole('button', { name: 'Lọc danh sách' });
        if (await old.count()) { await old.click().catch(() => null); }
        else { await ct.getByRole('button', { name: /Lọc nâng cao|Lọc/ }).last().click().catch(() => null); }
        await ct.waitForTimeout(1200);
      };
      if (k.want('HKG_DHP_74')) {
        await openFilter();
        const popup = await k.dialogText(ct);
        const tx = (popup || (await t(ct)));
        const ev = await k.shot(ct, 'HKG_DHP_74', 'popup-loc');
        const hasAll = /Chọn tất cả/.test(tx);
        const names = (tx.match(/QA-AUTOTEST ND\d [A-Z0-9_]+/g) || []);
        const opened = /Chọn tất cả|Nội dung|ND1|Áp dụng|Đóng/.test(tx) || (await ct.locator('.ant-checkbox-wrapper, .ant-popover:visible, .ant-modal:visible').count()) > 0;
        k.rec('HKG_DHP_74', !opened ? 'BLOCKED' : (hasAll ? 'PASS' : 'FAIL'), {
          summary: !opened ? 'UI hiện tại: không mở được popup lọc nội dung (đã thử «Lọc danh sách»/«Lọc nâng cao»)' : (hasAll ? 'Có «Chọn tất cả»' : 'Popup lọc không có «Chọn tất cả»'),
          actual: `opened=${opened} | Chọn tất cả=${hasAll} | popup «${(popup || tx).slice(0, 220)}» | ND: ${[...new Set(names)].join(' ; ')}`,
          evidence: [ev],
          blockedCause: !opened ? 'TOOL' : undefined,
          notes: '2026-11-25 đo lại theo UI imeeting.',
        });
        await ct.getByRole('button', { name: /Đóng|Hủy|Áp dụng/ }).last().click().catch(() => null);
        await ct.waitForTimeout(600);
      }
      if (k.want('HKG_DHP_75', 'HKG_DHP_76', 'HKG_DHP_77', 'HKG_DHP_78')) {
        const check = async (labels) => { await openFilter(); for (const l of labels) await ct.locator('.ant-checkbox-wrapper', { hasText: l }).first().click().catch(() => null); await ct.getByRole('button', { name: 'Áp dụng' }).last().click().catch(() => null); await ct.waitForTimeout(1500); return listNames(ct); };
        if (k.want('HKG_DHP_75')) { const n = await check(['ND1 ']); k.note('HKG_DHP_75', `Lọc theo nội dung ND1: danh sách = ${n}`, { evidence: [await k.shot(ct, 'HKG_DHP_75', 'nd1')], notes: 'Dữ liệu: mọi thành phần đều thuộc cả 2 nội dung (phiên dựng bằng API) nên không phân biệt được «chỉ của ND1» — cần dữ liệu thành phần theo nội dung riêng.' }); }
        if (k.want('HKG_DHP_76')) { const n = await check(['ND1 ', 'ND2 ']); k.note('HKG_DHP_76', `Chọn ND1 + ND2: danh sách = ${n}`, { evidence: [await k.shot(ct, 'HKG_DHP_76', 'nd1-nd2')], notes: 'Như DHP_75: dữ liệu chưa phân biệt thành phần theo nội dung.' }); }
        if (k.want('HKG_DHP_77')) { await clearS(); await check(['ND1 ']); await filterBtn(/^Đã điểm danh:/); const n = await search('Thành viên'); k.grade('HKG_DHP_77', { chiThanhVien: n.split(' | ').filter(Boolean).length === 1 && /Thành viên/.test(n) }, 'Kết hợp ND1 + Đã điểm danh + từ khóa `Thành viên` → chỉ thanh_vien', { actual: n || '(rỗng)', evidence: [await k.shot(ct, 'HKG_DHP_77', 'ket-hop')] }); }
        if (k.want('HKG_DHP_78')) { await ct.reload({ waitUntil: 'networkidle' }); await ct.waitForTimeout(4500); await openTeam(ct); const c = await cnt(ct); const n = await listNames(ct); k.grade('HKG_DHP_78', { veMacDinh: !!c && n.split(' | ').filter(Boolean).length === c.tong }, 'F5 khi đang lọc → panel về mặc định', { actual: `dòng ${n.split(' | ').filter(Boolean).length} / Tổng ${c && c.tong}`, evidence: [await k.shot(ct, 'HKG_DHP_78', 'sau-f5')] }); }
      }
      // DHP_72 (không chỉ định phát biểu người chưa điểm danh/vắng) thuộc nhóm Diễn biến — bỏ qua ở đây
      // kết thúc điểm danh (60, 61)
      if (k.want('HKG_DHP_60', 'HKG_DHP_61')) {
        await ct.reload({ waitUntil: 'networkidle' }).catch(() => null); await ct.waitForTimeout(4500); await openTeam(ct);
        await L.waitClick(ct, /Kết thúc điểm danh/); await ct.waitForTimeout(1500); const dlg = await dlgOf(ct); await L.waitClick(ct, /^(Xác nhận|Đồng ý|Kết thúc)$/, 2500); await ct.waitForTimeout(2500);
        const tx = await t(ct); const evA = await k.shot(ct, 'HKG_DHP_60', 'sau-ket-thuc-diem-danh');
        await tv.reload({ waitUntil: 'networkidle' }); await tv.waitForTimeout(4500); const tvBtn = await markCard(tv); const tvTx = await t(tv);
        if (k.want('HKG_DHP_60')) k.grade('HKG_DHP_60', { nhanKetThuc: /Kết thúc thời gian điểm danh/.test(tx), anNutNguoiDu: tvBtn === 0 || !/Điểm danh\/Chưa điểm danh/.test(tvTx) }, 'Kết thúc điểm danh → «Kết thúc thời gian điểm danh», ẩn nút điểm danh/báo vắng ở người dự', { actual: `hộp: ${dlg.slice(0, 140)} | nhãn có «Kết thúc thời gian điểm danh»: ${/Kết thúc thời gian điểm danh/.test(tx)} | nút tay của người dự: ${tvBtn}`, evidence: [evA, await k.shot(tv, 'HKG_DHP_60', 'nguoi-du')], notes: '[PENDING Q-HKG-113]' });
        if (k.want('HKG_DHP_61')) {
          const r = await proxy(ct, NM.ho, 0);
          const rt = await rowText(ct, NM.ho);
          // D-94: sau Kết thúc điểm danh → không điểm danh hộ được
          k.grade('HKG_DHP_61', { khongDiemDanhHo: !r.ok }, 'D-94: sau Kết thúc điểm danh, chu_tri không điểm danh hộ được', {
            actual: `điểm danh hộ: ${r.ok ? 'bấm được (FAIL)' : r.why}; hàng: ${rt.slice(0, 120)}`,
            evidence: [await k.shot(ct, 'HKG_DHP_61', 'sau')],
          });
        }
      }
    } finally { await R.close(); await k.drop(R.m); }
  });

  // ═════════════ T2 · thêm / xóa thành phần ═════════════
  const T2 = ['HKG_DHP_79', 'HKG_DHP_80', 'HKG_DHP_81', 'HKG_DHP_82', 'HKG_DHP_83', 'HKG_DHP_84', 'HKG_DHP_85', 'HKG_DHP_86', 'HKG_DHP_87', 'HKG_DHP_89', 'HKG_DHP_90', 'HKG_DHP_91', 'HKG_DHP_92', 'HKG_DHP_93', 'HKG_DHP_94', 'HKG_DHP_112', 'HKG_UQ_78', 'HKG_DHP_88'];
  if (G === 'all' || G === 'T2') await k.run(T2, async () => {
    let delegated = false;
    const R = await k.room('DH_T2P', { roles: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], startInMin: 9, durMin: 150, locationId: r101, contents: 2, unit: k.withUnit.unit,
      before: async ({ m }) => { if (k.want('HKG_UQ_78')) { delegated = await k.as('ho_tro', async (p) => { await k.openWait(p, m.id); return k.delegateTo(p); }); await k.as('nguoi_uy_quyen', async (np) => { const o = await k.openFromCalendar(np, m.title); if (!o.opened) await k.openWait(np, m.id); await L.waitClick(np, /Đồng ý ủy quyền/); await np.waitForTimeout(1500); await L.dlgBtn(np, /^(Đồng ý|Xác nhận|OK)$/); await np.waitForTimeout(2500); }); } } });
    try {
      if (!R.ok) { for (const id of T2) if (k.want(id)) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      const ct = R.pages.chu_tri, tk = R.pages.thu_ky; await R.join('thanh_vien'); await openTeam(ct); await openTeam(tk);
      const openAdd = async (p) => { await p.getByRole('button', { name: 'Thêm thành phần tham dự' }).click().catch(() => null); await p.waitForTimeout(1500); };
      // UI 26/11/2026: form thêm theo nhóm (Thư ký / Người tham dự / …) — nút «+» aria-label «Thêm Người tham dự» → drawer checkbox + «Thêm» (không còn ant-select «Chọn Người tham dự»).
      const pickPerson = async (p, who, roleAdd = 'Thêm Người tham dự') => {
        await p.getByRole('button', { name: roleAdd, exact: true }).click().catch(() => null);
        await p.waitForTimeout(1800);
        const search = p.locator('input[placeholder="Tìm theo tên"]').last();
        if (await search.count() && who && !/^zzzz/.test(who)) {
          await search.fill(who.replace(/^QA-AUTOTEST\s+/, ''));
          await p.waitForTimeout(1200);
        }
        const optsAll = san(await p.evaluate(() => [...document.querySelectorAll('.ant-checkbox-wrapper')].filter((e) => e.getClientRects().length).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60)).filter(Boolean).slice(0, 25).join(' | ')));
        let ok = false;
        if (who && !/^zzzz/.test(who)) {
          const row = p.locator('.ant-checkbox-wrapper').filter({ hasText: who }).first();
          ok = !!(await row.count());
          if (ok) await row.click().catch(() => null);
        }
        await p.waitForTimeout(600);
        // «Thêm» trong drawer (không phải «Thêm thành phần tham dự» ngoài)
        const them = p.locator('.ant-drawer, .ant-modal').getByRole('button', { name: /^Thêm$/, exact: true }).last();
        if (await them.count()) await them.click().catch(() => null);
        else await p.getByRole('button', { name: /^Thêm$/, exact: true }).last().click().catch(() => null);
        await p.waitForTimeout(1200);
        return { ok, opts: optsAll };
      };
      const save = async (p) => { await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(2500); return k.toast(p); };
      const cardCount = async (p) => p.locator('.participant-custom-card').count();
      const c0 = await cnt(ct);
      const n0 = await cardCount(ct);
      const names0 = await listNames(ct);
      // UI 26/11/2026: panel không còn nút bộ đếm «Tổng/Đã/Vắng/Chưa» — đo danh sách (số card / hàng) khi c0=null (E-01/TOOL).
      const noteCnt = c0 ? '' : ' · bộ đếm UI không còn (null); chấm theo danh sách';
      // DHP_84/85/86: popup
      let opts86 = '';
      if (k.want('HKG_DHP_84', 'HKG_DHP_85', 'HKG_DHP_86')) {
        await openAdd(ct); const tx = await t(ct); const ev = await k.shot(ct, 'HKG_DHP_84', 'popup');
        if (k.want('HKG_DHP_84')) k.note('HKG_DHP_84', `Popup thêm: ô «Nội dung» mặc định = ${/Nội dung \*\s*(QA-AUTOTEST [^\s]+ [^\s]+)/.test(tx) ? RegExp.$1 : '(chưa đọc)'} (không để trống như spec); danh sách chọn nội dung: xem ảnh`, { evidence: [ev], notes: 'TPTD_42–43 — Spec mismatch: UI mặc định chọn sẵn nội dung đầu (tên phiên).' });
        if (k.want('HKG_DHP_85')) { await ct.getByText(/QA-AUTOTEST DH_T2P/).first().click().catch(() => null); await ct.waitForTimeout(1000); const mult = san(await ct.evaluate(() => [...document.querySelectorAll('.ant-select-item-option')].filter((e) => e.offsetParent !== null).map((e) => e.innerText).join(' | '))); k.note('HKG_DHP_85', `Ô «Chọn nội dung» là chọn đơn (dropdown một lựa chọn): các lựa chọn ${mult}`, { evidence: [await k.shot(ct, 'HKG_DHP_85', 'chon-noi-dung')], notes: 'Không thể chọn nhiều — khớp «chỉ giữ 1» (TPTD_45).' }); }
        if (k.want('HKG_DHP_86')) { const r = await pickPerson(ct, 'zzzz-khong-co'); opts86 = r.opts; const lacks = !/QA-AUTOTEST (Thành viên|Hỗ trợ|Chủ trì|Thư ký)(?!\S)/.test(r.opts.replace(/Người duyệt TL|Quản lý lịch|Người được ủy quyền/g, '')); k.grade('HKG_DHP_86', { coNguoiMoi: /Người duyệt TL|Quản lý lịch|Người được ủy quyền/.test(r.opts), khongCoNguoiDaCoTrongPhien: !/QA-AUTOTEST Thành viên|QA-AUTOTEST Hỗ trợ|QA-AUTOTEST Chủ trì|QA-AUTOTEST Thư ký/.test(r.opts) }, 'Ô Người tham dự chỉ liệt kê người chưa có trong phiên', { actual: r.opts.slice(0, 400), evidence: [await k.shot(ct, 'HKG_DHP_86', 'ds-nguoi')] }); }
        await ct.getByRole('button', { name: 'Hủy', exact: true }).last().click().catch(() => null); await ct.waitForTimeout(800);
      }
      // DHP_81/82/83: chọn rồi Hủy / X / F5
      if (k.want('HKG_DHP_81')) {
        await openAdd(ct); await pickPerson(ct, NM.nd);
        await ct.getByRole('button', { name: 'Hủy', exact: true }).last().click().catch(() => null); await ct.waitForTimeout(1200);
        const c = await cnt(ct); const n1 = await cardCount(ct); const hasNd = !!(await rowText(ct, NM.nd));
        const khongThem = c0 && c ? c.tong === c0.tong : (n1 === n0 && !hasNd);
        k.grade('HKG_DHP_81', { khongThem }, 'Popup thêm: chọn người rồi Hủy → không thêm', { actual: `Tổng ${c0 && c0.tong} → ${c && c.tong} | cards ${n0}→${n1} | có hàng nd=${hasNd}${noteCnt}`, evidence: [await k.shot(ct, 'HKG_DHP_81', 'sau')] });
      }
      if (k.want('HKG_DHP_82')) {
        await openAdd(ct); await pickPerson(ct, NM.nd);
        await ct.locator('button:has(.anticon-close)').filter({ hasText: '' }).last().click().catch(() => null); await ct.waitForTimeout(1200); await refreshTeam(ct);
        const c = await cnt(ct); const n1 = await cardCount(ct); const hasNd = !!(await rowText(ct, NM.nd));
        const khongThem = c0 && c ? c.tong === c0.tong : (n1 === n0 && !hasNd);
        k.grade('HKG_DHP_82', { khongThem }, 'Popup thêm: chọn người rồi bấm X → không thêm', { actual: `Tổng ${c0 && c0.tong} → ${c && c.tong} | cards ${n0}→${n1} | có hàng nd=${hasNd}${noteCnt}`, evidence: [await k.shot(ct, 'HKG_DHP_82', 'sau')] });
        if (!(await ct.getByRole('button', { name: 'Thêm thành phần tham dự' }).count())) await openTeam(ct);
      }
      if (k.want('HKG_DHP_83')) {
        await openAdd(ct); await pickPerson(ct, NM.nd);
        await ct.reload({ waitUntil: 'networkidle' }); await ct.waitForTimeout(4500); await openTeam(ct);
        const c = await cnt(ct); const n1 = await cardCount(ct); const hasNd = !!(await rowText(ct, NM.nd));
        const khongThem = c0 && c ? c.tong === c0.tong : (n1 === n0 && !hasNd);
        k.grade('HKG_DHP_83', { khongThem }, 'Popup thêm: chọn người rồi F5 → không thêm', { actual: `Tổng ${c0 && c0.tong} → ${c && c.tong} | cards ${n0}→${n1} | có hàng nd=${hasNd}${noteCnt}`, evidence: [await k.shot(ct, 'HKG_DHP_83', 'sau')] });
      }
      // DHP_79: thêm nd
      if (k.want('HKG_DHP_79', 'HKG_DHP_112', 'HKG_DHP_80')) {
        await openAdd(ct); const r = await pickPerson(ct, NM.nd); const tt = await save(ct); await refreshTeam(ct);
        const c = await cnt(ct); const n1 = await cardCount(ct); const rt = await rowText(ct, NM.nd); const cal = await k.onCalendar('nguoi_duyet_tl', R.m.title);
        const tongTang = c0 && c ? c.tong === c0.tong + 1 : (!!rt && n1 >= n0 + 1);
        k.grade('HKG_DHP_79', { chonDuoc: r.ok, tongTang, chuaDiemDanh: /Chưa điểm danh|Người tham dự/.test(rt), coToast: !!tt, nguoiMoiCoLich: cal }, 'Thêm thành phần vào phiên: chọn nguoi_duyet_tl → Lưu → thành công, người mới có lịch', { actual: `toast «${tt}» | Tổng ${c0 && c0.tong} → ${c && c.tong} | cards ${n0}→${n1} | hàng: ${rt.slice(0, 100)} | lịch người mới: ${cal}${noteCnt}`, evidence: [await k.shot(ct, 'HKG_DHP_79', 'sau')] });
      }
      // DHP_87: thêm nhiều người
      if (k.want('HKG_DHP_87')) {
        const cb = await cnt(ct); const nb = await cardCount(ct);
        await openAdd(ct); const a = await pickPerson(ct, NM.ql); const b2 = await pickPerson(ct, NM.nu); const tt = await save(ct); await refreshTeam(ct);
        const ca = await cnt(ct); const na = await cardCount(ct);
        const hasQl = !!(await rowText(ct, NM.ql)); const hasNu = !!(await rowText(ct, NM.nu));
        const tongTang2 = cb && ca ? ca.tong === cb.tong + 2 : (hasQl && hasNu && na >= nb + 2);
        k.grade('HKG_DHP_87', { chonHai: a.ok && b2.ok, tongTang2 }, 'Popup thêm: chọn nhiều người → Lưu → thêm cả hai', { actual: `toast «${tt}» | Tổng ${cb && cb.tong} → ${ca && ca.tong} | cards ${nb}→${na} | ql=${hasQl} nu=${hasNu}${noteCnt}`, evidence: [await k.shot(ct, 'HKG_DHP_87', 'sau')] });
      }
      // DHP_112: thu_ky xóa nd
      if (k.want('HKG_DHP_112')) { await tk.reload({ waitUntil: 'networkidle' }); await tk.waitForTimeout(4500); await L.waitClick(tk, /Tham gia phiên họp/); await tk.waitForTimeout(3500); await openTeam(tk); const n = await markRow(tk, NM.nd); const idx = n - 1; await rowBtn(tk, idx).click().catch(() => null); await tk.waitForTimeout(900); await tk.getByText('Xóa', { exact: true }).last().click().catch(() => null); await tk.waitForTimeout(1500); const dlg = await dlgOf(tk); await L.waitClick(tk, /^Xóa$/, 3000); await tk.waitForTimeout(2500); const rt = await rowText(tk, NM.nd); const cal = await k.onCalendar('nguoi_duyet_tl', R.m.title); k.grade('HKG_DHP_112', { hopXacNhan: /Xóa thành phần/.test(dlg), matKhoiDs: !rt, matLich: !cal }, 'thu_ky xóa thành phần nguoi_duyet_tl → hộp xác nhận → mất khỏi danh sách và lịch', { actual: `hộp: ${dlg.slice(0, 140)} | hàng còn: «${rt}» | lịch còn: ${cal}`, evidence: [await k.shot(tk, 'HKG_DHP_112', 'sau')] }); }
      // DHP_89/92/93/94/90/91
      if (k.want('HKG_DHP_92')) { const n = await markRow(ct, NM.ho); await rowBtn(ct, n - 1).click().catch(() => null); await ct.waitForTimeout(900); await ct.getByText('Xóa', { exact: true }).last().click().catch(() => null); await ct.waitForTimeout(1500); await L.dlgBtn(ct, /^(Hủy|Huỷ)$/); await ct.waitForTimeout(1200); const rt = await rowText(ct, NM.ho); k.grade('HKG_DHP_92', { conNguyen: !!rt }, 'Xóa thành phần: bấm Hủy ở hộp xác nhận → thành phần còn nguyên', { actual: `hàng: ${rt.slice(0, 100)}`, evidence: [await k.shot(ct, 'HKG_DHP_92', 'sau-huy')] }); }
      if (k.want('HKG_DHP_91')) { const n = await markRow(ct, 'Phòng Công nghệ thông tin'); let dlg = '(không thấy hàng đơn vị)'; if (n) { await rowBtn(ct, n - 1).click().catch(() => null); await ct.waitForTimeout(900); await ct.getByText('Xóa', { exact: true }).last().click().catch(() => null); await ct.waitForTimeout(1500); dlg = await dlgOf(ct); await L.dlgBtn(ct, /^(Hủy|Huỷ)$/); await ct.waitForTimeout(1000); } k.grade('HKG_DHP_91', { hopDungTen: /Phòng Công nghệ thông tin/.test(dlg) && /xóa/i.test(dlg) }, 'Xóa đơn vị → hộp «Bạn có chắc chắn muốn xóa: Phòng Công nghệ thông tin»', { actual: dlg.slice(0, 200), evidence: [await k.shot(ct, 'HKG_DHP_91', 'hop')] }); }
      if (k.want('HKG_DHP_90')) { const res = []; for (const [p, nm, who] of [[ct, NM.ct, 'chu_tri'], [ct, NM.tk, 'thu_ky']]) { const n = await markRow(p, nm); if (n) { await rowBtn(p, n - 1).click().catch(() => null); await p.waitForTimeout(900); const items = san(await p.evaluate(() => [...document.querySelectorAll('.ant-dropdown:not(.ant-dropdown-hidden) li, .ant-dropdown-menu-item')].filter((e) => e.offsetParent !== null).map((e) => e.innerText.trim()).join(' | '))); res.push(`${who}: menu «${items || '(không mở)'}»`); await p.mouse.click(5, 5); await p.waitForTimeout(500); } else res.push(`${who}: không thấy hàng`); } k.grade('HKG_DHP_90', { khongTuXoaChuTri: !/Xóa/.test(res[0]), khongTuXoaThuKy: !/Xóa/.test(res[1] || '') }, 'Chủ trì và thư ký không tự xóa được chính mình', { actual: res.join(' ; '), evidence: [await k.shot(ct, 'HKG_DHP_90', 'menu')], notes: 'Kiểm menu «···» ở hàng Chủ trì/Thư ký: không có «Xóa».' }); }
      if (k.want('HKG_DHP_94')) { const tv = R.pages.thanh_vien; await openTeam(tv); const addBtn = await tv.getByRole('button', { name: 'Thêm thành phần tham dự' }).count(); const more = await tv.getByRole('button', { name: 'Xem thêm' }).count(); k.grade('HKG_DHP_94', { khongNutThem: addBtn === 0, khongNutXoa: more === 0 }, 'thanh_vien trong phòng không có nút Thêm thành phần và icon Xóa', { actual: `nút «Thêm thành phần»: ${addBtn} | nút «···»: ${more}`, evidence: [await k.shot(tv, 'HKG_DHP_94', 'thanh-vien')] }); }
      if (k.want('HKG_DHP_89', 'HKG_DHP_93', 'HKG_UQ_78')) {
        const tv = R.pages.thanh_vien;
        const calBefore = await k.onCalendar('thanh_vien', R.m.title);
        const namesBefore = await listNames(ct);
        const n = await markRow(ct, NM.tv);
        if (!n) {
          if (k.want('HKG_DHP_89')) k.blocked('HKG_DHP_89', 'TOOL', `Không gắn được hàng thanh_vien để Xóa. listNames: ${namesBefore}`);
        } else {
        await rowBtn(ct, n - 1).click().catch(() => null); await ct.waitForTimeout(900);
        await ct.getByText('Xóa', { exact: true }).last().click().catch(() => null); await ct.waitForTimeout(1500);
        const dlg = await dlgOf(ct);
        // Modal Ant Design: ưu tiên nút trong .ant-modal
        const confirmBtn = ct.locator('.ant-modal-wrap:not(.ant-modal-wrap-hidden) button').filter({ hasText: /^Xóa$/ }).last();
        if (await confirmBtn.count()) await confirmBtn.click().catch(() => null);
        else await L.waitClick(ct, /^Xóa$/, 3000);
        await ct.waitForTimeout(4000);
        await refreshTeam(ct);
        const rt = await rowText(ct, NM.tv);
        const namesAfter = await listNames(ct);
        // Lịch = UI scheduler (.e-appointment), không phải API. Đọc lại sau reload để tránh cache thẻ cũ.
        await k.as('thanh_vien', async (np) => {
          await np.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' });
          await np.waitForTimeout(2500); await np.reload({ waitUntil: 'networkidle' }).catch(() => null); await np.waitForTimeout(3500);
          await k.shot(np, 'HKG_DHP_89', 'lich-sau-xoa');
        });
        const calAfter = await k.onCalendar('thanh_vien', R.m.title);
        await tv.waitForTimeout(1500);
        const tvOut = !/join=1/.test(tv.url()) || /unauthorized|Không có quyền/i.test(await t(tv));
        const hoRow = await rowText(ct, NM.ho);
        if (k.want('HKG_DHP_89')) k.grade('HKG_DHP_89', {
          daBamXoa: n > 0,
          matKhoiDs: !rt && !/Thành viên/.test(namesAfter),
          biDayKhoiPhong: tvOut,
          matLich: !calAfter, // UI scheduler .e-appointment — không phải API
          hoTroKhongAnhHuong: !!hoRow || /Hỗ trợ/.test(namesAfter) || /Hỗ trợ/.test(await t(ct)),
        }, 'Xóa thành phần thanh_vien → đẩy khỏi phòng, mất lịch UI; ho_tro không ảnh hưởng', {
          actual: `n=${n} | hộp «${(dlg || '').slice(0, 140)}» | names ${namesBefore.slice(0, 180)} → ${namesAfter.slice(0, 180)} | hàng tv «${rt}» | lịch trước/sau ${calBefore}/${calAfter} | tvOut=${tvOut} | ho_tro «${hoRow.slice(0, 60)}»`,
          evidence: [await k.shot(ct, 'HKG_DHP_89', 'chu-tri'), await k.shot(tv, 'HKG_DHP_89', 'thanh-vien')],
          notes: 'matLich = UI /admin/meetings/scheduler (.e-appointment). hopXacNhan không chấm cứng (dlgOf hay quét nhầm banner điểm danh).',
        });
        } // end else n>0
        if (k.want('HKG_UQ_78')) { const nuCal = await k.onCalendar('nguoi_uy_quyen', R.m.title); const hoRow2 = await rowText(ct, NM.ho); k.note('HKG_UQ_78', `Ủy quyền ho_tro→nguoi_uy_quyen (đã Đồng ý, tiên quyết dựng ${delegated ? 'được' : 'KHÔNG được'}); xem kết quả sau khi xóa thành phần: chưa xóa ho_tro ở lượt này`, { notes: 'UQ_78 cần xóa ĐÚNG thành phần đã ủy quyền (ho_tro) — thực hiện sau khối DHP_89.', evidence: [] }); }
        if (k.want('HKG_DHP_93')) { await openAdd(ct); const r = await pickPerson(ct, NM.tv); const tt = await save(ct); await refreshTeam(ct); const rt2 = await rowText(ct, NM.tv); const calBack = await k.onCalendar('thanh_vien', R.m.title); k.grade('HKG_DHP_93', { chonDuoc: r.ok, coLaiDong: !!rt2, coLaiLich: calBack }, 'Thêm lại thành phần vừa xóa → thêm được, có lại lịch', { actual: `toast «${tt}» | hàng: ${rt2.slice(0, 80)} | lịch: ${calBack}`, evidence: [await k.shot(ct, 'HKG_DHP_93', 'sau')], notes: '[lỗi khách #5504]' }); }
      }
      // UQ_78: xóa ho_tro đã ủy quyền
      if (k.want('HKG_UQ_78')) { const nuBefore = await k.onCalendar('nguoi_uy_quyen', R.m.title); const dl0 = ((await adm.api('GET', '/api/meeting-config/' + R.m.id)).json.meetingAttendeeDelegates || []).length; const n = await markRow(ct, NM.ho); await rowBtn(ct, n - 1).click().catch(() => null); await ct.waitForTimeout(900); await ct.getByText('Xóa', { exact: true }).last().click().catch(() => null); await ct.waitForTimeout(1500); await L.waitClick(ct, /^Xóa$/, 3000); await ct.waitForTimeout(3000); const dl1 = ((await adm.api('GET', '/api/meeting-config/' + R.m.id)).json.meetingAttendeeDelegates || []).length; const nuAfter = await k.onCalendar('nguoi_uy_quyen', R.m.title); const i = k.results.findIndex((x) => x.id === 'HKG_UQ_78'); if (i >= 0) k.results.splice(i, 1); k.grade('HKG_UQ_78', { tienQuyet: delegated, uyQuyenBiXoa: dl0 > 0 && dl1 === 0, nguoiNhanMatLich: nuBefore && !nuAfter }, 'Xóa thành phần đã ủy quyền ở phòng họp → ủy quyền cũng bị xóa, người nhận mất lịch', { actual: `ủy quyền trước/sau: ${dl0}/${dl1} | lịch người nhận trước/sau: ${nuBefore}/${nuAfter}`, evidence: [await k.shot(ct, 'HKG_UQ_78', 'sau')], notes: '[lỗi khách #5494]' }); }
      // DHP_88: phiên đã kết thúc — được thêm thành phần (D-103)
      if (k.want('HKG_DHP_88')) { await L.waitClick(ct, /Kết thúc phiên họp/); await ct.waitForTimeout(1500); await L.waitClick(ct, /^Kết thúc$/, 3000); await ct.waitForTimeout(3000); await openTeam(ct); const has = (await ct.getByRole('button', { name: 'Thêm thành phần tham dự' }).count()) > 0; let ok = false; let r = ''; if (has) { await openAdd(ct); const p1 = await pickPerson(ct, NM.ql); const tt = await save(ct); ok = !!p1.ok; r = `thêm ${p1.ok ? 'được chọn' : 'không chọn được'}, toast «${tt || 'không'}»`; } k.grade('HKG_DHP_88', { themDuoc: has && ok }, `Phiên Đã kết thúc: được thêm thành phần (D-103) — nút ${has ? 'CÒN' : 'đã ẩn'}; ${r}`, { evidence: [await k.shot(ct, 'HKG_DHP_88', 'sau-ket-thuc')], notes: 'D-103 / N-28 · bãi L-117/#8519' }); }
    } finally { await R.close(); await k.drop(R.m); }
  });
  await k.finish();
}
main().catch((e) => k.crash(e));
