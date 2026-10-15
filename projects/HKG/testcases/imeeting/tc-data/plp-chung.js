// Helper riêng sheet «Phiếu trong phiên» (PLP). Không phải file case — plp.js chỉ gom plp-a, plp-b.
// Nhãn theo khảo sát results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md §1.5 · panel Quản trị theo _w4.QT · màn chờ theo _w3.MC · người nhận ủy quyền theo uq.js MCN
const W = require('./_w5');
const { DN_ADMIN, GO, PRE_CB, TD_MOI, TIEU, TEN, VD, TV, CT, TK, HT, MO_PHIEN, MO_PL, MC, XN, THE, CB, DON_PL_PHIEN, DON_PL_PHIEN_F } = W;

const H = ' Phiên';
const PH = (m, hp = H) => TIEU(m, hp);
const P = [DN_ADMIN, '- ' + MO_PHIEN, GO, PRE_CB];
// D-39 đã chốt: phiên Công bố cho phép chạy phiếu trước khi Bắt đầu.
const PRE_37 = '- Theo D-39 (Q-HKG-182), phiên còn Công bố được chạy phiếu. Chạy case gốc HKG_PLP_37 trước; nếu tiền điều kiện chạy phiếu của case gốc Failed/Blocked, case phụ thuộc này Blocked do tiền điều kiện (E-05), không tự suy ra rule chưa rõ';
const PD = P.concat([PRE_37]);
const TD = (m, them = '') => TD_MOI + ' · phiên ' + PH(m) + ' Công bố (Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro) · phiếu gắn phiên tên `QA-AUTOTEST <MÃ> <RUN_ID> <hậu tố>`' + them;
const TD_ND = (m, them = '') => TD(m, ' · tab Nội dung ND1 `ND1 QA`, ND2 `ND2 QA` (ngày mai)' + them);

// Đổi tài khoản: da = đang ở đúng tài khoản thì bỏ đăng xuất / đăng nhập (Jordan W5 #83)
const DN_AS = (ai, da) => (da ? '(đang ở `' + ai + '`) ' : 'Đăng xuất, đăng nhập `' + ai + '` → ');

// Form phiên → tab Phiếu lấy ý kiến (admin_A)
const MO_TAB = (m, hp = H) => MO_PHIEN + ' → tìm ' + PH(m, hp) + ' → Sửa → form «Cập nhật phiên họp» → tab «Phiếu lấy ý kiến»';
const MO_TAB_AS = (ai, m) => 'Đăng xuất, đăng nhập `' + ai + '` → ' + MO_TAB(m);
const DIEN_DB = (m, hau) => 'Tiêu đề = ' + TEN(m, hau) + ' → radio «Chọn thời gian biểu quyết» → ô giờ = `1`, ô phút = `0` → bật «Tự động đồng bộ từ Phiên họp» (Người điều hành = ' + CT + ', ' + TK + '; người biểu quyết = ' + TV + ', ' + HT + ' — Observed) → Nội dung phiếu: Vấn đề 1 giữ radio «Biểu quyết», Nội dung biểu quyết = ' + VD(m);
const TAO_TAB = (m, hau = 'P1') => '«Tạo phiếu mới» → ' + DIEN_DB(m, hau) + ' → «Hoàn thành» → toast «Tạo phiếu biểu quyết thành công» → đóng form phiếu';
const LUU_PHIEN = '«Lưu» ở form phiên → toast «Cập nhật phiên họp thành công» → đóng form phiên';
const PL_P = (m, hau = 'P1', hp = H) => MO_TAB(m, hp) + ' → ' + TAO_TAB(m, hau) + ' → ' + LUU_PHIEN;
const DONG_FORM = 'Đóng form phiên (X / «Hủy»), không Lưu thêm';
const VE_PL = 'Đăng xuất, đăng nhập `admin_A` (đang ở `admin_A` thì bỏ qua) → ' + MO_PL;
// Phiếu độc lập tạo ở /admin/votings/surveys — tiên quyết P đứng ở /admin/meetings (Jordan W5 #73)
const TAO_DL = (m, hau = 'DL') => MO_PL + ' → ' + W.TAO_PL(m, hau);
// Dựng phiên Công bố bắt đầu từ màn Phiên họp (Jordan W5 #73)
const DUNG_PH = (m, extra = '', hp = H) => MO_PHIEN + ' → ' + CB(m, extra, hp).join(' → ');
const NOI_SD = (m) => 'Cột Nơi sử dụng «Phiên họp: …» chứa tên phiên ' + PH(m) + ' (PBQCHPH_11; Observed)';
const NGAN_KEO = 'bấm «Chọn từ danh sách phiếu» → ngăn kéo «Chọn từ danh sách phiếu» mở';
const MO_ND1 = (m) => MO_PHIEN + ' → tìm ' + PH(m) + ' → Sửa → form «Cập nhật phiên họp» → tab «Nội dung phiên họp» → mở ND1 `ND1 QA` → khối phiếu của nội dung (khảo sát chưa chụp khối này: nhãn khác → làm theo nhãn thật, chép lại; không có khối → Blocked, Spec mismatch)';
const PL_ND1 = (m) => MO_ND1(m) + ' → «Tạo phiếu mới» → ' + DIEN_DB(m, 'ND1') + ' → «Hoàn thành» → đóng form phiếu → ' + LUU_PHIEN;

// Panel Quản trị → tab Phiếu biểu quyết (Observed KS 2026-10-08: bảng theo phiên + bảng theo ND1)
const QTP_ = (ai, m, da) => DN_AS(ai, da) + 'mở «Phiên họp» → tìm ' + PH(m) + ' → «Quản trị» (URL `?administrationMeetingId=…`) → tab «Phiếu biểu quyết»';
const XN_ = (ai, m) => XN(ai, m, H) + ' (ở mục «Thông tin»; có hộp xác nhận thì đồng ý)';
const CHAY_P = (ai, m, hau = 'P1', da) => QTP_(ai, m, da) + ' → ở dòng ' + TEN(m, hau) + ' bấm «Chạy phiếu» (không có hộp xác nhận — Observed) → trạng thái «Đang biểu quyết»';
// «Công bố» khi đang biểu quyết là ứng viên bug — chấm ở HKG_PLP_42, không chấm ở đây (Jordan W5 #75)
const DANG_OK = 'P1 «Đang biểu quyết»; dòng có «Đóng phiếu» và «Xem kết quả»; chép mọi nút khác (vd «Công bố» — chấm ở HKG_PLP_42, không chấm ở đây)';
// Phiên Công bố + phiếu P1 đồng bộ + chu_tri xác nhận và chạy phiếu
const DANG = (m, extra = '') => [
  [DUNG_PH(m, extra), 'Phiên «Công bố»'],
  [PL_P(m), 'Phiếu P1 Hoạt động ở lưới tab'],
  [XN_('chu_tri', m), 'chu_tri đã xác nhận tham gia'],
  [CHAY_P('chu_tri', m, 'P1', true), DANG_OK],
];

// Màn chờ → mục «Phiếu lấy ý kiến» (khảo sát: mục có phiếu; nhãn bảng chưa chụp)
const MC_PL = (ai, m, da) => (da ? '(đang ở `' + ai + '`) về Trang chủ → ' + THE(m, H) + ' (màn chờ mở)' : MC(ai, m, H)) + ' → mục «Phiếu lấy ý kiến»';
// Đường dự phòng khi đã xác nhận mà màn chờ không có nút (Jordan W5 #91)
const BQ_MC = (ai, m, chon, hau = 'P1', da) => MC_PL(ai, m, da) + ' → ở dòng ' + TEN(m, hau) + ' bấm nút biểu quyết (khảo sát chưa thấy nút khi đã xác nhận: nhãn theo màn thật, chép lại; đã xác nhận mà màn chờ không có nút → thử «Phiếu của tôi» → «Tham gia biểu quyết»; cả hai không có → Failed theo D-04 mục 3, chụp màn) → ' + chon + ' → «Gửi phiếu»';

// Người nhận ủy quyền chưa được mời — vào màn chờ qua Lịch họp cá nhân (uq.js MCN, Jordan W5 #78)
const PRE_NHAN = '- Đã chạy HKG_UQ_24 và PASS vế 8–9 (người nhận chưa được mời thấy phiên ở Lịch họp cá nhân và mở được màn chờ). HKG_UQ_24 Failed/Blocked → case này Blocked, không Failed (E-05)';
const MCN = (ai, m) => 'Đăng xuất, đăng nhập `' + ai + '` → mở «Lịch họp cá nhân», chuyển tới ngày mai → bấm sự kiện ' + PH(m) + ' (màn chờ mở)';
const DONG_Y_UQ = (ai, m) => MCN(ai, m) + ' → «Đồng ý ủy quyền»';

// Nhóm PLP_UI (R-69, Jordan W5 #82): case chỉ đọc UI dùng chung phiên do HKG_PLP_34 dựng, HKG_PLP_45 dọn cuối
const UI_GOC = 'PLP_34';
const UI_THU_TU = 'HKG_PLP_34 → HKG_PLP_01, 02, 15, 17, 18, 25, 44 → HKG_PLP_45';
const PRE_UI = '- Nhóm PLP_UI: dùng phiên chung ' + PH(UI_GOC) + ' do HKG_PLP_34 dựng (ND1 `ND1 QA`, phiếu ' + TEN(UI_GOC, 'P1') + ' của phiên, phiếu ' + TEN(UI_GOC, 'ND1') + ' của ND1). Thứ tự chạy: ' + UI_THU_TU + '. HKG_PLP_34 chưa chạy hoặc dựng hỏng → case này Blocked. Không Lưu thay đổi nào vào phiên chung';
const DON_UI = 'Sau case: không dọn — phiên chung dọn ở HKG_PLP_45. Lỡ Lưu thay đổi vào phiên chung → ghi lại để HKG_PLP_45 biết';
const DON = DON_PL_PHIEN;
// Phiên đã Bắt đầu: chu_tri kết thúc phiên trước, rồi dọn như DON
const DON_CHAY = DON_PL_PHIEN_F(true);

module.exports = { H, PH, P, PD, PRE_37, TD, TD_ND, DN_AS, MO_TAB, MO_TAB_AS, DIEN_DB, TAO_TAB, LUU_PHIEN, PL_P, DONG_FORM, VE_PL, TAO_DL, DUNG_PH, NOI_SD, NGAN_KEO, MO_ND1, PL_ND1,
  QTP_, XN_, CHAY_P, DANG_OK, DANG, MC_PL, BQ_MC, PRE_NHAN, MCN, DONG_Y_UQ, UI_GOC, UI_THU_TU, PRE_UI, DON_UI, DON, DON_CHAY };
