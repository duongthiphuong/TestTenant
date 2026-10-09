// Hằng số + hàm dựng case wave 4 (Tài liệu). Nhóm, priority, kỹ thuật, ref lấy từ w4-plan.js theo ID — không gõ tay (R-53).
// Blueprint: ../blueprint_wave4_TaiLieu_20261007.md (QA duyệt §13 2026-10-07; khảo sát UI + duyệt sinh 2026-10-08)
// Observed khảo sát: projects/HKG/results/survey-wave4-2026-10-08T04-29-23/BAO-CAO-KHAO-SAT.md
const PLAN = require('./w4-plan');
const W3 = require('./_w3');
const C = require('./_chung');

const MAP = {};
for (const s of PLAN) {
  let i = 0;
  s.ucs.forEach((u, ui) => u.branches.forEach((b) => b.items.forEach((it) => {
    i++;
    const id = s.prefix + String(i).padStart(2, '0');
    MAP[id] = {
      sheet: s.sheet,
      leaf: it[0],
      group: `UC-${String(ui + 1).padStart(2, '0')} ${u.name} › [${b.tag}] ${b.name}`,
      p: it[1],
      tag: it[3] || b.tag.split('/')[0],
      ref: (it[2] || '').replace(/★happy\s*·?\s*/, '').trim() || 'blueprint wave 4',
    };
  })));
}

// k(id, tên, tiên quyết, test data, bước[], kỳ vọng{}, coverage)
function k(id, caseName, pre, testData, steps, expected, coverage) {
  const m = MAP[id];
  if (!m) throw new Error('ID không có trong w4-plan: ' + id);
  return C.c(m.group, id, caseName, m.p, pre, testData, steps, expected, m.tag, coverage, m.ref);
}

const { P, TIEU, BB, TP, GUIDUYET, CONGBO, PRE_CB, CB, CB_NAY, CHAY_XN, PRE_BD, THE, MC, XN, VAO, SC, SC_CHAY, SC3, SC3_CHAY, PENDING, GHI, SAN, LANE_SEC, DN, DN_ADMIN, TD_MOI, FX_PRE, GO } = W3;

// ───── Tên dữ liệu (R-54: hậu tố đứng SAU <RUN_ID>) ─────
const CD = (id, n = 1) => '`QA-AUTOTEST ' + id + ' <RUN_ID> CĐ' + n + '`';
const NHOM = (id, n = 1) => '`QA-AUTOTEST ' + id + ' <RUN_ID> Nhóm' + n + '`';
// File mẫu dùng chung (D-03): đường dẫn tương đối trong shared/upload-fixtures/data/ — đổi tên bản sao theo tiền tố trước khi tải
const FX = (rel) => '`shared/upload-fixtures/data/' + rel + '`';
const FTEN = (id, ten) => '`QA-AUTOTEST ' + id + ' <RUN_ID> ' + ten + '`';
const FX_DOI = (id, rel, ten) => 'bản sao của ' + FX(rel) + ' đổi tên thành ' + FTEN(id, ten);

// ───── Thao tác tab Tài liệu ở form phiên (Observed KS 2026-10-08) ─────
const MO_SUA = (id, hau = '') => 'Tìm ' + TIEU(id, hau) + ' → Sửa → form «Cập nhật phiên họp» → tab «Tài liệu»';
const THEM_CD = (ten) => 'Bấm «Thêm chủ đề» → chủ đề mới hiện tên mặc định «Chủ đề chưa đặt tên» → ô «Tên chủ đề *» xóa hết, nhập ' + ten;
const VUNG_KT = 'vùng kéo thả (ngay dưới chữ «Kéo file từ máy vào để xem trước…»)';
const UP = (file) => 'Trong chủ đề bấm «Thêm tài liệu» → popup «Thêm tài liệu» → bấm ' + VUNG_KT + ' → chọn ' + file + ' → khối «File chờ xác nhận (1)» hiện tên file → «Xác nhận» → file hiện ở lưới «Danh sách tài liệu» của chủ đề';
const LUU = 'Bấm «Lưu» ở chân form → toast «Cập nhật phiên họp thành công»';
const MO_LAI = (id, hau = '') => 'Đóng form → ' + MO_SUA(id, hau) + ' (mở lại để đọc giá trị đã lưu)';
// Hộp hỏi hủy thay đổi khi Đóng form còn thay đổi chưa lưu (Observed KS 2026-10-08)
const DONG_HUY = 'Bấm «Đóng» → hộp hỏi hủy thay đổi hiện → «Xác nhận»';

// Tài liệu tải ở form phiên mất sau Lưu (KS 2026-10-08, 3/3 lượt — FAIL tiềm năng, chưa log bug): case gốc HKG_TLT_01
const PRE_TL = '- Đã chạy HKG_TLT_01 và PASS (tài liệu tải ở form phiên còn sau Lưu). Khảo sát 2026-10-08: file mất sau Lưu 3/3 lượt — HKG_TLT_01 Failed/Blocked → case này Blocked, gắn HKG_TLT_01, không Failed (E-05)';
// Khảo sát chỉ tái hiện lỗi ở phiên Công bố — case tải file sau khi Công bố trỏ về case gốc riêng
const PRE_TL_CB = '- Đã chạy HKG_TLT_103 và PASS (tài liệu tải ở form phiên **Công bố** còn sau Lưu). Khảo sát 2026-10-08: file mất sau Lưu 3/3 lượt ở phiên Công bố — HKG_TLT_103 Failed/Blocked → case này Blocked, gắn HKG_TLT_103, không Failed (E-05)';
// Chủ đề có trên iMeeting (Observed KS 2026-10-08) — Q-HKG-148 chỉ còn phần Nhóm tài liệu ở panel / trong phòng
const PRE_NHOM = '- Nhóm tài liệu chưa quan sát ở panel Quản trị / trong phòng (Q-HKG-148 phần Nhóm). Không thấy nhóm ở màn đang kiểm → vế nhóm Blocked, không Failed';

// ───── Người duyệt / chuẩn bị / truy cập ─────
const CHON = (o, ten) => 'Ô «' + o + '» gõ «' + ten + '» → chọn đúng dòng «' + ten + '»';
// Tên hiển thị theo seed-users-imeeting.js (D-22)
const ND_DUYET = 'QA-AUTOTEST Người duyệt TL';
const UYQ = 'QA-AUTOTEST Người được ủy quyền';
const PRE_ND = '- `nguoi_duyet_tl` không thấy phiên ở Trang chủ / Lịch (Observed 2026-10-06, Q-HKG-49 · Q-HKG-146). Vế cần `nguoi_duyet_tl` thao tác mà không vào được phiên → Blocked, không Failed';
const TAT_TDD = 'Gạt công tắc «Tự động duyệt» của chủ đề sang Tắt → ô «Người duyệt tài liệu của chủ đề» mở';

// ───── Tài liệu Đã duyệt làm tiền đề: chu_tri tải lên trong phòng (§13 câu 4 — né L-01) ─────
const VAO_CT = (id, hau = '') => 'Đăng xuất, đăng nhập `chu_tri` → ' + THE(id, hau) + ' → «Xác nhận tham gia» (chưa xác nhận) → «Tham gia phiên họp» (URL có `&join=1`; Observed KS 2026-10-08: chu_tri vào được khi phiên còn Công bố)';
const TL_CT = (file) => 'Trong phòng bấm icon Tài liệu (icon thư mục, thứ 2 từ trái ở thanh công cụ đáy) → tab «Phiên họp» → ở chủ đề cần thêm bấm «Thêm hành động» / «Thêm tài liệu» → chọn ' + file + ' → Xác nhận → tài liệu hiện kèm nhãn «Đã duyệt»';
const PRE_TLCT = '- Đường `chu_tri` thêm tài liệu trong phòng mới quan sát một phần (KS 2026-10-08: panel Tài liệu có tab Phiên họp / Cá nhân, «Thêm chủ đề», «Thêm hành động», ô chọn file). Không tìm được nút thêm, hoặc tài liệu không ở «Đã duyệt» → bước dựng hỏng, case Blocked, không Failed';

// ───── Panel Quản trị (chu_tri) ─────
const QT = (id, hau = '') => 'Đăng xuất, đăng nhập `chu_tri` → mở «Phiên họp» → tìm ' + TIEU(id, hau) + ' → «Quản trị» (URL `?administrationMeetingId=…`) → tab «Tài liệu»';
const QT_TP = (id, hau = '') => QT(id, hau).replace('tab «Tài liệu»', 'tab «Thành phần tham dự»');
const PRE_L01 = '- L-01 (ADO #7981): Duyệt / Từ chối ở panel không có tác dụng. Ghi vào dấu vân tay build đã gồm fix L-01 chưa (Q-HKG-42). Thao tác duyệt / từ chối không đổi trạng thái → Failed, gắn L-01, không log bug mới';
// Case chỉ dùng Duyệt / Từ chối làm bước dựng, hoặc kiểm vế «trạng thái giữ nguyên» — không được Failed theo L-01 (R-32, R-59)
const PRE_L01_DUNG = '- L-01 (ADO #7981): ở case này Duyệt / Từ chối chỉ là bước dựng hoặc vế «trạng thái giữ nguyên». Ghi build đã gồm fix L-01 chưa (Q-HKG-42). Vế «giữ nguyên» chỉ chấm khi HKG_QTP_32 (Duyệt) / HKG_QTP_44 (Từ chối) PASS trên cùng build; bước dựng không đổi trạng thái → các vế phụ thuộc Blocked theo HKG_QTP_32 / HKG_QTP_44 (L-01), không Failed. Các vế khác (popup, chữ lỗi, mã HTTP) vẫn chấm';
// Khảo sát 2026-10-08 chỉ thấy «Duyệt · Từ chối» trên thanh công cụ panel Quản trị; icon trên dòng là spec UI cũ
const DUYET_TB = (ten, ai = 'chu_tri') => 'Ở panel Quản trị (`' + ai + '`), tab «Tài liệu»: tick ô chọn đầu dòng ' + ten + ' → bấm «Duyệt» trên thanh công cụ (Observed KS 2026-10-08; dòng có tích xanh ở cột Hành động thì có thể bấm thẳng — ghi đường đã dùng vào evidence)';
const TUCHOI_TB = (ten, ly, ai = 'chu_tri') => 'Ở panel Quản trị (`' + ai + '`), tab «Tài liệu»: tick ô chọn đầu dòng ' + ten + ' → bấm «Từ chối» trên thanh công cụ (Observed KS 2026-10-08) → popup lý do → nhập ' + ly + ' → bấm «Từ chối» (ghi đường đã dùng)';

// ───── Trong phòng / màn chờ người dự ─────
const PRE_THAMGIA = '- Phiên phải Đang diễn ra để `thanh_vien` vào phòng (Observed KS 2026-10-08: nút «Tham gia phiên họp» mờ khi phiên Công bố). Dựng bằng CHAY_XN — tiền đề HKG_VDP_38: chưa Bắt đầu được (L-02 / ADO #7982, KS 2026-10-08 bấm không sinh request) → case Blocked, không Failed';
const VAO_TV = (id, cs = 'cửa sổ 2 (ẩn danh)', hau = '') => 'Ở ' + cs + ' đăng nhập `thanh_vien` → ' + THE(id, hau) + ' → «Tham gia phiên họp» (URL có `&join=1`)';
const MC_TV = (id, muc, hau = '') => MC('thanh_vien', id, hau) + ' → menu trái «' + muc + '»';
const ICON = (ten) => 'Bấm icon ' + ten + ' ở thanh công cụ đáy';
// Thứ tự icon Observed (KS 2026-10-08, chu_tri): 1 Điều hành · 2 Tài liệu · 3 Ghi chú · 4 Biểu quyết · 5 Thành phần · 6 Nhắn tin · 7 Hỗ trợ · Rời phòng (đỏ)
const ICON_TL = 'Bấm icon Tài liệu (icon thư mục, thứ 2 từ trái ở thanh công cụ đáy)';
const ICON_GC = 'Bấm icon Ghi chú (icon bút, thứ 3 từ trái ở thanh công cụ đáy)';

// ───── Dọn ─────
// Thư viện cá nhân không mất theo phiên (§1, Q-HKG-145)
const DON_TV = (alias = 'thanh_vien') => 'Đăng nhập `' + alias + '` → «Thư viện tài liệu» → Thư viện cá nhân › Thư mục gốc → xóa mọi file «QA-AUTOTEST <MÃ> <RUN_ID>…» → tìm lại → 0 file; còn → CLEANUP_FAILED';
// Tài liệu cá nhân của phiên không mất theo phiên (§1) — dọn trước khi xóa phiên; không xóa được thì không xóa phiên
const DON_CN = (alias = 'thanh_vien') => 'Trước khi xóa phiên: `' + alias + '` mở «Tài liệu cá nhân» của phiên → xóa / thu hồi mọi file và nhóm «QA-AUTOTEST <MÃ> <RUN_ID>…» → tìm lại → 0 dòng; Thư viện tài liệu › Thư viện cá nhân (tick cờ «đã xóa» / thùng rác + Lọc nếu có) → 0 file. Còn → CLEANUP_FAILED, KHÔNG xóa phiên, báo QA (D-02)';
const SC4 = SC3;
const SC4_CHAY = SC3_CHAY;
const SC4_TV = (alias = 'thanh_vien') => DON_TV(alias) + '. ' + SC3;

// Ghi nhận phần chưa có kỳ vọng (R-28, R-58)
const GN = (viec) => 'Ghi nhận riêng phần «' + viec + '»: chép nguyên văn hành vi vào evidence, chưa chấm Pass/Fail phần này. Các vế còn lại vẫn chấm; ' + SAN;
const SPEC_MM = 'lệch spec → ghi «Spec mismatch», chép nguyên văn, không kết luận bug';
const XSS = '<img src=x onerror="document.title=\'XSS\'">';
const CHUOI = (n) => 'chuỗi ' + n + ' ký tự sinh lúc chạy (`"QA-AUTOTEST <MÃ> <RUN_ID> "` + lặp «a» cho đủ ' + n + ', đếm bằng `.length`)';

module.exports = {
  ...W3, k, MAP,
  CD, NHOM, FX, FTEN, FX_DOI, MO_SUA, THEM_CD, VUNG_KT, UP, LUU, MO_LAI, DONG_HUY, PRE_TL, PRE_TL_CB, PRE_NHOM,
  CHON, ND_DUYET, UYQ, PRE_ND, TAT_TDD, VAO_CT, TL_CT, PRE_TLCT, QT, QT_TP, PRE_L01, PRE_L01_DUNG, DUYET_TB, TUCHOI_TB,
  PRE_THAMGIA, VAO_TV, MC_TV, ICON, ICON_TL, ICON_GC, DON_TV, DON_CN, SC4, SC4_CHAY, SC4_TV, GN, SPEC_MM, XSS, CHUOI,
};
