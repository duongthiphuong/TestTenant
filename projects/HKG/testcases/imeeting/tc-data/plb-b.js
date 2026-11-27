// Sheet «Phiếu - Biểu quyết & kết quả» — phần B: HKG_PLB_39…79 (UC-05 Kết quả & chi tiết · UC-06 Kết thúc · UC-07 Công bố · UC-08 Cho phép xem thông tin · UC-09 Đơn vị / nhóm · UC-10 An toàn thông tin & đồng thời)
// Blueprint wave 5 §4 · nhãn theo khảo sát results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md
const W = require('./_w5');
const { t, DN, DN_ADMIN, TD_MOI, GO, GHI, LANE_SEC, TEN, TV, CT, TK, HT: HO_TRO, DVI, PA,
  MO_PL, P_PL, TIM_PL, CHON, O_BQ, MO_TAO_PL, DIEN_PL, TAO_PL, DONG_PL, CHAY_PL, KQ_PL, KT_PL, CBO_PL, DON_PL,
  PL_DANG, PL_KT, PCT, MO_BQ, GUI_BQ, VE_ADMIN, DONG_KQ, BEARER, LAY_MAU_REQ, PHAT_LAI, KV_403, GN, SPEC_MM, CHINH_TA, PRE_00,
  PRE_GOC, CT_GOC } = W;

const P = P_PL.concat([GO, PRE_GOC]);
const TD = (m, them = '') => TD_MOI + ' · phiếu ' + TEN(m) + them;
const TDS = (m, ...ds) => TD_MOI + ' · phiếu ' + ds.map(([h, g]) => TEN(m, h) + (g ? ' ' + g : '')).join(', ');
const CHAY_OK = 'Toast «Chạy phiếu thành công», trạng thái «Đang biểu quyết» (Observed)';
const HT_OK = 'Toast «Tạo phiếu biểu quyết thành công», nhãn «Hoạt động» (Observed)';
const DONG_Y = 'Vấn đề 1 chọn «Đồng ý»';
const KHONG_DY = 'Vấn đề 1 chọn «Không đồng ý»';
const NUT = (ten) => TIM_PL(ten) + '; đọc cột Hành động của dòng';
const BA_NGUOI = { them: CHON(O_BQ, TK) + ' → ' + CHON(O_BQ, HO_TRO) };
const HAI_NGUOI = { them: CHON(O_BQ, TK) };
const NHIEU3 = { them: 'Vấn đề 1 đổi radio «Chọn nhiều phương án», phương án ' + PA(1) + ', ' + PA(2) + ' → «Thêm phương án» → ' + PA(3) };
const PRE_CHO = (phut) => '- Case phải chờ khoảng ' + phut + ' phút theo đồng hồ thật; ghi giờ máy ở từng bước';
// Thời điểm kết thúc chọn SAU CÙNG để không hết giờ trong lúc điền form (Jordan W5 #54)
const DIEN_KT = (m, phut) => DIEN_PL(m).replace(/ → radio «Chọn thời gian biểu quyết» → ô giờ = `1`, ô phút = `0`/, '') + ' → SAU CÙNG chọn radio «Chọn thời điểm kết thúc biểu quyết» → chọn hôm nay, giờ máy +' + phut + ' phút (ghi giá trị)';
const PRE_DVQ = '- Chỉ dùng đơn vị riêng tên `QA-AUTOTEST …` (không dùng đơn vị thật). Chưa có đơn vị này → case Blocked';
const DVQ = '<đơn vị QA-AUTOTEST riêng>';
const XEM_CT = 'Trong modal kết quả bấm «Xem chi tiết» → modal «Xem chi tiết cá nhân/đơn vị/nhóm biểu quyết»';
const XEM_NG = (ten) => 'Ở dòng «' + ten + '» bấm «Xem»';
// Công tắc «Cho phép xem thông tin biểu quyết» ở đầu form phiếu
const TAO_SW = (m, bat) => MO_TAO_PL + ' → gạt «Cho phép xem thông tin biểu quyết» sang ' + (bat ? 'Bật' : 'Tắt') + ' → ' + DIEN_PL(m, '', HAI_NGUOI) + ' → «Hoàn thành» → ' + DONG_PL;
const PRE_DV = '- Cần đơn vị QA có **trưởng đơn vị** (D-105, tab Cấu hình) và ≥2 thành viên được cử đi họp khi phiếu gắn phiên mời ĐV. QL lịch (`quan_ly`) ≠ mặc định người biểu quyết thay cả ĐV (D-105 E22). Thiếu cấu hình → Blocked, không Failed';

const CASES = [
  // ───────── UC-05 Xem kết quả & chi tiết ─────────
  t('HKG_PLB_39', 'Modal «Kết quả phiếu biểu quyết» khi Đang biểu quyết: đủ trường, biểu đồ, nút Xem chi tiết · Kết thúc · Đóng', P, TD('PLB_39'),
    [[PL_DANG('PLB_39').join(' → '), CHAY_OK],
      [KQ_PL(TEN('PLB_39')), 'Nhãn «Đang biểu quyết»; «Tổng thành phần», «Đã biểu quyết x/y %», «Chưa biểu quyết x/y %»; Tiêu đề, «Thời gian bắt đầu biểu quyết», «Thời gian biểu quyết», Người tạo, Người điều hành = ' + CT + ', «Cá nhân / Đơn vị / Nhóm lấy ý kiến» = ' + TV + '; khối Kết quả từng vấn đề dạng «x/y — %»; radio biểu đồ «Cột» / «Tròn»; nút «Xem chi tiết», «Kết thúc», «Đóng» (Observed; QLPLYK_234)'],
      DONG_KQ, DON_PL], 'UI'),

  t('HKG_PLB_40', '1 người biểu quyết Đồng ý trên 1 thành phần → «1/1 — 100%», Đã biểu quyết 1 (100%)', P, TD('PLB_40'),
    [[PL_DANG('PLB_40').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_40'), DONG_Y), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_40')), 'Tổng thành phần 1; Đã biểu quyết 1/1 100%; Chưa biểu quyết 0/1 0%; Đồng ý «1/1 — 100.0%», Không đồng ý «0/1 — 0%» (Observed; QLPLYK_234)'],
      DONG_KQ, DON_PL], 'Happy path'),

  t('HKG_PLB_41', '3 thành phần, 2 người gửi (Đồng ý, Không đồng ý) → ghi nhận cách tính % và làm tròn', P, TD('PLB_41', ' (biểu quyết: Thành viên, Thư ký, Hỗ trợ)'),
    [[PL_DANG('PLB_41', '', BA_NGUOI).join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_41'), DONG_Y), 'Gửi thành công'],
      [PCT('thu_ky') + ' → ' + GUI_BQ(TEN('PLB_41'), KHONG_DY), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_41')), 'Tổng thành phần 3; Đã biểu quyết 2/3; ' + GHI('Q-HKG-186', '% tính trên 3 hay trên 2; cách làm tròn (33,33 / 33,3 / 33) — chép nguyên văn từng con số')],
      DONG_KQ, DON_PL], 'Boundary'),

  t('HKG_PLB_42', 'Phiếu Kết thúc: modal kết quả có Công bố thay cho Kết thúc', P, TD('PLB_42'),
    [[PL_KT('PLB_42').join(' → '), 'Kết thúc'],
      [KQ_PL(TEN('PLB_42')), 'Nhãn «Kết thúc»; nút «Xem chi tiết», «Công bố», «Đóng»; không có «Kết thúc» (Observed; QLPLYK_242)'],
      DONG_KQ, DON_PL], 'UI'),

  t('HKG_PLB_43', 'Phiếu Đã công bố: modal chỉ còn Xem chi tiết · Đóng', P, TD('PLB_43'),
    [[PL_KT('PLB_43').join(' → ') + ' → ' + CBO_PL(TEN('PLB_43')), 'Đã công bố'],
      [KQ_PL(TEN('PLB_43')), 'Nhãn «Đã công bố»; chỉ «Xem chi tiết», «Đóng» (Observed; QLPLYK_252, QLPLYK_250)'],
      DONG_KQ, DON_PL], 'UI'),

  t('HKG_PLB_44', 'Biểu đồ Cột ↔ Tròn → cùng số liệu', P, TD('PLB_44'),
    [[PL_DANG('PLB_44').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_44'), DONG_Y), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_44')) + ' → chọn «Cột»; chụp', 'Đồng ý 1 (100%), Không đồng ý 0 (0%)'],
      ['Chọn «Tròn»; chụp', 'Cùng số liệu như biểu đồ Cột'],
      DONG_KQ, DON_PL], 'UI'),

  t('HKG_PLB_45', 'Chọn nhiều: tổng % có thể vượt 100%, mỗi phương án hiện đúng số người chọn', P, TD('PLB_45', ' · Chọn nhiều 3 phương án · biểu quyết: Thành viên, Thư ký'),
    [[PL_DANG('PLB_45', '', { them: NHIEU3.them + ' → ' + CHON(O_BQ, TK) }).join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_45'), 'tick ' + PA(1) + ' và ' + PA(2)), 'Gửi thành công'],
      [PCT('thu_ky') + ' → ' + GUI_BQ(TEN('PLB_45'), 'tick ' + PA(1)), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_45')), PA(1) + ' 2/2, ' + PA(2) + ' 1/2, ' + PA(3) + ' 0/2; chép % từng phương án (tổng % > 100% là đúng với chọn nhiều — MPLYK_21)'],
      DONG_KQ, DON_PL], 'Positive'),

  t('HKG_PLB_46', '«Xem chi tiết»: modal có Tổng, Đã / Chưa biểu quyết, ô tìm, «Lọc theo trạng thái», cột STT · Người biểu quyết · Trạng thái · Hành động', P, TD('PLB_46'),
    [[PL_DANG('PLB_46').join(' → '), CHAY_OK],
      [KQ_PL(TEN('PLB_46')) + ' → ' + XEM_CT, '«Tổng: 1», «Đã biểu quyết 0/1», «Chưa biểu quyết 1/1»; ô «Tìm theo tên người biểu quyết»; ô «Lọc theo trạng thái»; cột «STT · Người biểu quyết · Trạng thái · Hành động» (Observed §1.6; QLPLYK_235). Riêng tiêu đề modal khác spec «Danh sách cá nhân/đơn vị/nhóm biểu quyết» → ' + SPEC_MM],
      'Đóng 2 modal', DON_PL], 'UI'),

  t('HKG_PLB_47', 'Xem chi tiết: lọc «Đã biểu quyết» / «Chưa biểu quyết» → đúng người', P, TD('PLB_47', ' (biểu quyết: Thành viên, Thư ký)'),
    [[PL_DANG('PLB_47', '', HAI_NGUOI).join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_47'), DONG_Y), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_47')) + ' → ' + XEM_CT + ' → «Lọc theo trạng thái» = «Đã biểu quyết»', 'Chỉ ' + TV + ' (QLPLYK_235)'],
      ['Lọc «Chưa biểu quyết»', 'Chỉ ' + TK],
      'Đóng 2 modal', DON_PL], 'Positive'),

  t('HKG_PLB_48', 'Xem một người đã gửi → tiêu đề phiếu, người biểu quyết (Tên — Chức vụ — Đơn vị), thời gian gửi, phương án đã chọn', P, TD('PLB_48'),
    [[PL_DANG('PLB_48').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_48'), DONG_Y) + '; ghi giờ gửi', 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_48')) + ' → ' + XEM_CT + ' → ' + XEM_NG(TV), 'Tiêu đề phiếu; người biểu quyết dạng Tên — Chức vụ — Đơn vị; thời gian gửi ≈ giờ đã ghi; Vấn đề 1 đánh dấu «Đồng ý» (QLPLYK_236). Không chép email vào evidence'],
      'Đóng các modal', DON_PL], 'Positive'),

  t('HKG_PLB_49', 'Xem người chưa biểu quyết → ghi nhận hiện gì', P, TD('PLB_49'),
    [[PL_DANG('PLB_49').join(' → '), CHAY_OK],
      [KQ_PL(TEN('PLB_49')) + ' → ' + XEM_CT + ' → ' + XEM_NG(TV) + ' (nếu có nút)', GN('nút Xem có / không; nếu có thì hiện gì (QLPLYK_236)')],
      'Đóng các modal', DON_PL], 'UI'),

  // ───────── UC-06 Kết thúc ─────────
  t('HKG_PLB_50', 'admin_A Kết thúc: không hỏi xác nhận, toast «Đóng phiếu biểu quyết thành công», «Kết thúc»; thanh_vien hết «Tham gia biểu quyết»', P.concat([W.NET]), TD('PLB_50'),
    [[PL_DANG('PLB_50').join(' → '), CHAY_OK],
      ['F12 › Network → ' + KQ_PL(TEN('PLB_50')) + ' → «Kết thúc»', 'Không có hộp xác nhận (Observed — Q-HKG-185); toast «Đóng phiếu biểu quyết thành công»; `PUT /api/survey/close/<id>` 200; nhãn modal «Kết thúc» (QLPLYK_245)'],
      [DONG_KQ + ' → ' + TIM_PL(TEN('PLB_50')), 'Trạng thái «Kết thúc»'],
      [PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_50')), 'Không có «Tham gia biểu quyết»'],
      DON_PL], 'Happy path'),

  t('HKG_PLB_51', 'chu_tri (người điều hành) Kết thúc từ «Phiếu của tôi»', P, TD('PLB_51'),
    [[PL_DANG('PLB_51').join(' → '), CHAY_OK],
      [PCT('chu_tri') + ' → ' + KQ_PL(TEN('PLB_51')) + ' → «Kết thúc»', 'Toast «Đóng phiếu biểu quyết thành công»; «Kết thúc» (QLPLYK_246, PLYKCT_68)'],
      DONG_KQ, DON_PL], 'Positive'),

  t('HKG_PLB_52', 'Người biểu quyết không có Xem kết quả / Kết thúc khi phiếu Đang biểu quyết', P, TD('PLB_52'),
    [[PL_DANG('PLB_52').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_52')), 'Không có «Xem kết quả», không có «Kết thúc» (QLPLYK_239, PLYKCT_61)'],
      [GUI_BQ(TEN('PLB_52'), DONG_Y) + ' → ' + NUT(TEN('PLB_52')), 'Vẫn không có «Xem kết quả» / «Kết thúc»'],
      DON_PL], 'Negative'),

  t('HKG_PLB_53', 'Tự kết thúc khi hết «Thời gian biểu quyết» → «Kết thúc» không cần thao tác; F5 vẫn Kết thúc', P.concat(['- [PENDING Q-HKG-175] riêng thời lượng ngắn nhất: dùng 0 giờ 1 phút làm dữ liệu dựng; UI chặn giá trị này → case Blocked, không thử giá trị khác. Vế tự Kết thúc và F5 vẫn chấm', PRE_CHO(2)]), TD('PLB_53') + ' · thời lượng 0 giờ 1 phút',
    [[MO_TAO_PL + ' → ' + DIEN_PL('PLB_53').replace('ô giờ = `1`', 'ô giờ = `0`').replace('ô phút = `0`', 'ô phút = `1`') + ' → «Hoàn thành» → ' + DONG_PL + ' → ' + CHAY_PL(TEN('PLB_53')) + '; ghi giờ Chạy', CHAY_OK + '; «Hoàn thành» bị chặn với 0 giờ 1 phút → Blocked'],
      'Chờ tới giờ Chạy + 1 phút + 1 phút, không thao tác gì trên phiếu',
      [TIM_PL(TEN('PLB_53')), 'Trạng thái «Kết thúc» (QLPLYK_247, #3351)'],
      ['F5 → tìm lại', 'Vẫn «Kết thúc»'],
      DON_PL], 'Positive'),

  t('HKG_PLB_54', 'Tự kết thúc khi tới «Thời điểm kết thúc» (hiện tại +5 phút)', P.concat([PRE_CHO(6)]), TD('PLB_54') + ' · thời điểm kết thúc = giờ máy +5 phút (chọn sau cùng)',
    [[MO_TAO_PL + ' → ' + DIEN_KT('PLB_54', 5) + ' → «Hoàn thành» → ' + DONG_PL + ' → ' + CHAY_PL(TEN('PLB_54')), CHAY_OK],
      'Chờ tới thời điểm kết thúc + 1 phút',
      ['F5 → ' + TIM_PL(TEN('PLB_54')), '«Kết thúc» (QLPLYK_248)'],
      DON_PL], 'Positive'),

  t('HKG_PLB_55', '«Thời gian còn lại» ở modal biểu quyết về 0 cùng lúc phiếu chuyển Kết thúc', P.concat([PRE_CHO(6), '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) đăng nhập sẵn `thanh_vien` ở «Phiếu của tôi»']), TD('PLB_55') + ' · thời điểm kết thúc = giờ máy +5 phút (chọn sau cùng)',
    [[MO_TAO_PL + ' → ' + DIEN_KT('PLB_55', 5) + ' → «Hoàn thành» → ' + DONG_PL + ' → ' + CHAY_PL(TEN('PLB_55')), CHAY_OK],
      'Cửa sổ 2: «Làm mới» → ' + MO_BQ(TEN('PLB_55')) + '; để modal mở',
      ['Theo dõi tới khi «Thời gian còn lại» = 00:00:00; ghi giờ máy', 'Đồng hồ dừng ở 0, không âm (PLYKCT_69); modal báo hết giờ hoặc «Gửi phiếu» bị khóa — chép'],
      ['Đóng modal → F5 → ' + TIM_PL(TEN('PLB_55')), '«Kết thúc», không còn «Tham gia biểu quyết»'],
      DON_PL], 'Negative'),

  t('HKG_PLB_56', 'Phiếu Kết thúc không chạy lại được (không có Chạy phiếu)', P, TD('PLB_56'),
    [[PL_KT('PLB_56').join(' → '), 'Kết thúc'],
      [NUT(TEN('PLB_56')), 'Không có «Chạy phiếu» (QLPLYK_231)'],
      [PCT('chu_tri') + ' → ' + NUT(TEN('PLB_56')), 'Không có «Chạy phiếu»; ' + GHI('Q-HKG-185', 'có cách mở lại phiếu nào khác không')],
      DON_PL], 'Negative'),

  t('HKG_PLB_57', 'Kết thúc khi chưa ai gửi → kết quả 0/… — 0%, không lỗi chia cho 0', P, TD('PLB_57'),
    [[PL_KT('PLB_57').join(' → '), 'Kết thúc'],
      [KQ_PL(TEN('PLB_57')), 'Đã biểu quyết 0/1 0%; Đồng ý «0/1 — 0%», Không đồng ý «0/1 — 0%»; không «NaN», «Infinity», không lỗi (QLPLYK_242)'],
      DONG_KQ, DON_PL], 'Boundary'),

  // ───────── UC-07 Công bố ─────────
  t('HKG_PLB_58', 'Phiếu Kết thúc → Công bố → «Đã công bố»; toast phải đúng chính tả', P.concat([W.NET]), TD('PLB_58'),
    [[PL_KT('PLB_58').join(' → '), 'Kết thúc'],
      ['F12 › Network → ' + KQ_PL(TEN('PLB_58')) + ' → «Công bố»', 'Không hộp xác nhận; `PUT /api/survey/publish/<id>` 200; nhãn «Đã công bố» (D-28; QLPLYK_255); toast chép nguyên văn — ' + CHINH_TA + ' (Observed đang hiện «Công bố kết của của…»). Câu khác «Công bố kết quả của phiếu biểu quyết thành công» nhưng đúng chính tả → đạt, chữ ghi nhận theo Q-HKG-173'],
      [DONG_KQ + ' → ' + TIM_PL(TEN('PLB_58')), '«Đã công bố»'],
      DON_PL], 'Happy path'),

  t('HKG_PLB_59', 'Sau công bố: thanh_vien thấy «Xem kết quả», số liệu khớp với admin_A', P, TD('PLB_59'),
    [[PL_DANG('PLB_59').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_59'), DONG_Y), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KT_PL(TEN('PLB_59')) + ' → ' + CBO_PL(TEN('PLB_59')) + ' → ' + KQ_PL(TEN('PLB_59')) + '; chụp', 'Đồng ý «1/1 — 100.0%»'],
      [DONG_KQ + ' → ' + PCT('thanh_vien') + ' → ' + TIM_PL(TEN('PLB_59')) + ' → «Xem kết quả»', 'Có nút (Observed); số liệu giống ảnh của admin_A (PLYKCT_6)'],
      'Đóng modal', DON_PL], 'Positive'),

  t('HKG_PLB_60', 'chu_tri (người điều hành) Công bố từ «Phiếu của tôi»', P, TD('PLB_60'),
    [[PL_KT('PLB_60').join(' → '), 'Kết thúc'],
      [PCT('chu_tri') + ' → ' + KQ_PL(TEN('PLB_60')) + ' → «Công bố»', '«Đã công bố» (QLPLYK_256, PLYKCT_78); toast — ' + CT_GOC('HKG_PLB_58')],
      DONG_KQ, DON_PL], 'Positive'),

  t('HKG_PLB_61', 'Phiếu Đang biểu quyết không có nút Công bố trong modal kết quả', P, TD('PLB_61'),
    [[PL_DANG('PLB_61').join(' → '), CHAY_OK],
      [KQ_PL(TEN('PLB_61')), 'Không có «Công bố» (QLPLYK_250; Observed ở `/admin/votings/surveys`: Xem chi tiết · Kết thúc · Đóng)'],
      [DONG_KQ + ' → ' + PCT('chu_tri') + ' → ' + KQ_PL(TEN('PLB_61')), 'Không có «Công bố»'],
      DONG_KQ, DON_PL], 'Negative'),

  t('HKG_PLB_62', 'Người biểu quyết không có Công bố', P, TD('PLB_62'),
    [[PL_KT('PLB_62').join(' → '), 'Kết thúc'],
      [PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_62')), 'Không có «Công bố», không có «Xem kết quả» (QLPLYK_249, PLYKCT_71)'],
      DON_PL], 'Negative'),

  t('HKG_PLB_63', 'Công bố không hỏi xác nhận và không hoàn tác được — ghi nhận', P, TD('PLB_63'),
    [[PL_KT('PLB_63').join(' → '), 'Kết thúc'],
      [KQ_PL(TEN('PLB_63')) + ' → «Công bố»', GHI('Q-HKG-185', 'có hộp xác nhận không (Observed: không)')],
      [DONG_KQ + ' → ' + NUT(TEN('PLB_63')) + ' → ' + KQ_PL(TEN('PLB_63')), GHI('Q-HKG-185', 'có nút hủy công bố / hoàn tác không')],
      DONG_KQ, DON_PL], 'UI'),

  // ───────── UC-08 Cho phép xem thông tin biểu quyết ─────────
  t('HKG_PLB_64', 'Công tắc Bật: chu_tri Xem chi tiết → Xem từng người thấy phương án đã chọn', P, TD('PLB_64', ' (công tắc Bật)'),
    [[TAO_SW('PLB_64', true) + ' → ' + CHAY_PL(TEN('PLB_64')), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_64'), DONG_Y), 'Gửi thành công'],
      [PCT('chu_tri') + ' → ' + KQ_PL(TEN('PLB_64')) + ' → ' + XEM_CT + ' → ' + XEM_NG(TV), 'Thấy Vấn đề 1 «Đồng ý» của ' + TV + ' (QLPLYK_49, PBQCHPH_16)'],
      'Đóng các modal', DON_PL], 'Positive'),

  t('HKG_PLB_65', 'Công tắc Tắt: chu_tri Xem chi tiết → chỉ thấy đã / chưa biểu quyết, không thấy ai chọn gì', P, TD('PLB_65', ' (công tắc Tắt)'),
    [[TAO_SW('PLB_65', false) + ' → ' + CHAY_PL(TEN('PLB_65')), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_65'), DONG_Y), 'Gửi thành công'],
      [PCT('chu_tri') + ' → ' + KQ_PL(TEN('PLB_65')) + ' → ' + XEM_CT, 'Thấy ' + TV + ' «Đã biểu quyết»'],
      [XEM_NG(TV) + ' (nếu có nút)', 'Không thấy phương án ' + TV + ' đã chọn (QLPLYK_50); thấy → Failed'],
      'Đóng các modal', DON_PL], 'Negative'),

  t('HKG_PLB_66', 'Công tắc Tắt: admin_A (người tạo) → ghi nhận thấy lựa chọn từng người hay không', P, TD('PLB_66', ' (công tắc Tắt)'),
    [[TAO_SW('PLB_66', false) + ' → ' + CHAY_PL(TEN('PLB_66')), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_66'), DONG_Y), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_66')) + ' → ' + XEM_CT + ' → ' + XEM_NG(TV), GHI('Q-HKG-186', 'admin_A có thấy «Đồng ý» của ' + TV + ' không (QLPLYK_108 «không được xem» ≠ PBQCHPH_16 «Người tạo được xem»)')],
      'Đóng các modal', DON_PL], 'Negative'),

  t('HKG_PLB_67', 'Công tắc Tắt: thanh_vien sau Công bố thấy kết quả tổng, không thấy lựa chọn của người khác', P, TD('PLB_67', ' (công tắc Tắt; biểu quyết: Thành viên, Thư ký)'),
    [[TAO_SW('PLB_67', false) + ' → ' + CHAY_PL(TEN('PLB_67')), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_67'), DONG_Y), 'Gửi thành công'],
      [PCT('thu_ky') + ' → ' + GUI_BQ(TEN('PLB_67'), KHONG_DY), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KT_PL(TEN('PLB_67')) + ' → ' + CBO_PL(TEN('PLB_67')), 'Đã công bố'],
      [PCT('thanh_vien') + ' → ' + TIM_PL(TEN('PLB_67')) + ' → «Xem kết quả»', 'Thấy kết quả tổng (Đồng ý 1/2, Không đồng ý 1/2)'],
      ['Tìm «Xem chi tiết» / danh sách người', 'Không có, hoặc có nhưng không hiện ai chọn gì (QLPLYK_50); thấy lựa chọn của ' + TK + ' → Failed'],
      'Đóng modal', DON_PL], 'Negative'),

  // ───────── UC-09 Đơn vị / nhóm ─────────
  t('HKG_PLB_68', 'Phiếu gắn phiên mời ĐV: người được cử biểu quyết; cử 2 người → 2 phiếu (D-105; không còn «đại diện/QL lịch 1 phiếu thay ĐV»)', P.concat([PRE_DV, PRE_DVQ]), TD('PLB_68', ' (biểu quyết: ' + DVQ + ' · đã phân công A+B)'),
    [[PL_DANG('PLB_68', '', { bq: DVQ }).join(' → '), CHAY_OK + ' (chọn đơn vị trong cây ô «' + O_BQ + '» nếu UI còn)'],
      [KQ_PL(TEN('PLB_68')), 'Ghi nhận «Tổng thành phần» (số đơn vị vs số người được cử) — không chấm sai nếu chỉ lệch cách đếm UI; D-105 chấm số phiếu gửi'],
      [PCT('A (được cử)') + ' → ' + GUI_BQ(TEN('PLB_68'), DONG_Y), 'A gửi được (D-105 E22)'],
      [PCT('B (được cử)') + ' → ' + GUI_BQ(TEN('PLB_68'), DONG_Y), 'B gửi được; đã biểu quyết đếm +2 so với trước A'],
      [PCT('quan_ly hoặc trưởng chưa cử') + ' → ' + TIM_PL(TEN('PLB_68')), 'Không mặc định gửi 1 phiếu nuốt quyền A+B (D-105). Chỉ QL lịch gửi được mà A+B không → Failed'],
      DON_PL], 'Positive'),

  t('HKG_PLB_69', 'Một người là trưởng của 2 đơn vị được gán → biểu quyết 1 lần, ghi nhận cho cả 2 đơn vị', P.concat([PRE_DV]), TD('PLB_69', ' (biểu quyết: 2 đơn vị cùng trưởng)'),
    [[PL_DANG('PLB_69', '', { bq: '<đơn vị 1>', them: CHON(O_BQ, '<đơn vị 2>') }).join(' → '), CHAY_OK],
      [PCT('<trưởng 2 đơn vị>') + ' → ' + GUI_BQ(TEN('PLB_69'), DONG_Y), 'Biểu quyết 1 lần (PLYKCT_59)'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_69')), GHI('Q-HKG-181', 'Đã biểu quyết 2/2 hay 1/2')],
      DONG_KQ, DON_PL], 'Positive'),

  t('HKG_PLB_70', 'Đổi trưởng đơn vị sau khi đã biểu quyết → người cũ không thấy phiếu, người mới thấy phiếu kèm lựa chọn đã gửi', P.concat([PRE_DV, PRE_DVQ, '- Đổi trưởng đơn vị ở màn quản trị đơn vị; trả lại nằm trong «Sau case» (D-01)']), TD('PLB_70', ' (biểu quyết: ' + DVQ + ')'),
    [[PL_DANG('PLB_70', '', { bq: DVQ }).join(' → '), CHAY_OK],
      [PCT('<trưởng cũ>') + ' → ' + GUI_BQ(TEN('PLB_70'), DONG_Y), 'Gửi được'],
      'Admin ghi cấu hình trưởng hiện tại của ' + DVQ + ' rồi đổi sang <trưởng mới>',
      [PCT('<trưởng cũ>') + ' → ' + TIM_PL(TEN('PLB_70')), GHI('Q-HKG-181', 'còn thấy phiếu không (spec PLYKCT_58: không)')],
      [PCT('<trưởng mới>') + ' → ' + TIM_PL(TEN('PLB_70')), GHI('Q-HKG-181', 'thấy phiếu kèm «Đồng ý» đã gửi không')],
      'Sau case (chạy bất kể kết quả): đổi trưởng ' + DVQ + ' về như cũ → đọc lại cấu hình khớp ghi chép; lệch → CLEANUP_FAILED + cảnh báo môi trường. Rồi ' + DON_PL.replace('Sau case: ', '')], 'Positive'),

  t('HKG_PLB_71', 'Thành viên của Nhóm được gán biểu quyết → biểu quyết được', P.concat([PRE_DV]), TD('PLB_71', ' (biểu quyết: một Nhóm có thanh_vien)'),
    [[PL_DANG('PLB_71', '', { bq: '<nhóm có thanh_vien>' }).join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_71'), DONG_Y), GHI('Q-HKG-181', 'thấy phiếu và gửi được không (PLYKCT_55)')],
      DON_PL], 'Positive'),

  // ───────── UC-10 An toàn thông tin & đồng thời ─────────
  t('HKG_PLB_72', 'thanh_vien gọi `PUT /api/survey/close/<id>` → 4xx (kỳ vọng 403), phiếu vẫn Đang biểu quyết', [DN_ADMIN, '- ' + MO_PL, GO, PRE_GOC, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`'], TDS('PLB_72', ['A', '(bị phát lại)'], ['B', '(lấy mẫu request)']),
    [[PL_DANG('PLB_72', 'A').join(' → ') + '; ghi `surveyId` của A = ID_A', CHAY_OK],
      [PL_DANG('PLB_72', 'B').join(' → '), CHAY_OK],
      [LAY_MAU_REQ(KT_PL(TEN('PLB_72', 'B')), 'PUT /api/survey/close/…'), 'Đã chép lệnh fetch; B Kết thúc'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'PUT /api/survey/close/…', 'thay ID trong đường dẫn bằng ID_A'), KV_403],
      ['Cửa sổ 1: F5 → ' + TIM_PL(TEN('PLB_72', 'A')), 'A vẫn «Đang biểu quyết»; thành Kết thúc → Failed'],
      DON_PL], 'Security'),

  t('HKG_PLB_73', 'thanh_vien gọi `PUT /api/survey/publish/<id>` phiếu Kết thúc → 4xx (kỳ vọng 403), vẫn Kết thúc', [DN_ADMIN, '- ' + MO_PL, GO, PRE_GOC, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`'], TDS('PLB_73', ['A', '(bị phát lại)'], ['B', '(lấy mẫu request)']),
    [[PL_KT('PLB_73', 'A').join(' → ') + '; ghi `surveyId` của A = ID_A', 'A Kết thúc'],
      [PL_KT('PLB_73', 'B').join(' → '), 'B Kết thúc'],
      [LAY_MAU_REQ(CBO_PL(TEN('PLB_73', 'B')), 'PUT /api/survey/publish/…'), 'Đã chép lệnh fetch; B Đã công bố'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'PUT /api/survey/publish/…', 'thay ID trong đường dẫn bằng ID_A'), KV_403],
      ['Cửa sổ 1: F5 → ' + TIM_PL(TEN('PLB_73', 'A')), 'A vẫn «Kết thúc»; thành Đã công bố → Failed'],
      DON_PL], 'Security'),

  t('HKG_PLB_74', 'thanh_vien gọi API đọc kết quả chi tiết phiếu chưa công bố → 4xx, không lộ lựa chọn của người khác', [DN_ADMIN, '- ' + MO_PL, GO, PRE_GOC, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`'], TD('PLB_74', ' (biểu quyết: Thành viên, Thư ký)'),
    [[PL_DANG('PLB_74', '', HAI_NGUOI).join(' → '), CHAY_OK],
      [PCT('thu_ky') + ' → ' + GUI_BQ(TEN('PLB_74'), KHONG_DY), 'Gửi thành công'],
      [VE_ADMIN + ' → F12 › Network → ' + KQ_PL(TEN('PLB_74')) + ' → ' + XEM_CT + ' → ' + XEM_NG(TK) + ' → chuột phải request đọc chi tiết lựa chọn của Thư ký (`GET …`) → «Copy as fetch» (ghi đúng đường dẫn). Bấm «Xem» không sinh request riêng → dùng request `GET` nạp modal kết quả', 'Đã chép lệnh fetch; admin_A thấy «Không đồng ý»'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'GET … (chi tiết lựa chọn)'), '4xx (kỳ vọng 403). 2xx mà thân phản hồi có lựa chọn của Thư ký → Failed; 2xx không có → chép thân phản hồi, Blocked chờ QA (R-60)'],
      'Đóng các modal ở cửa sổ 1', DON_PL], 'Security'),

  t('HKG_PLB_75', 'Gửi `POST /api/survey-response` 2 lần song song cùng người → chỉ 1 bản ghi, Đã biểu quyết vẫn 1', P.concat(['- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`']), TD('PLB_75'),
    [[PL_DANG('PLB_75').join(' → '), CHAY_OK],
      ['Cửa sổ 2: đăng nhập `thanh_vien` → F12 › Network → «Phiếu của tôi» → ' + GUI_BQ(TEN('PLB_75'), DONG_Y) + ' → chuột phải `POST /api/survey-response` → «Copy as fetch» (mẫu request thật trên chính phiếu này)', 'Gửi thành công; đã chép lệnh fetch'],
      ['Ở Console cửa sổ 2: giữ nguyên lệnh, bọc thành `Promise.all([fetch(...), fetch(...)])` (2 bản giống hệt) → chạy; ghi 2 mã HTTP', 'Không 5xx; chép 2 mã'],
      ['Cửa sổ 1: ' + KQ_PL(TEN('PLB_75')) + ' → «Xem chi tiết»', 'Đã biểu quyết 1/1; Đồng ý 1/1 (không thành 2); danh sách chỉ 1 dòng ' + TV + ' (PLYKCT_60)'],
      DONG_KQ, DON_PL], 'Negative'),

  t('HKG_PLB_76', 'Hai tab admin_A cùng mở kết quả; tab A Kết thúc, tab B bấm Kết thúc → báo hợp lý, không 5xx', P, TD('PLB_76'),
    [[PL_DANG('PLB_76').join(' → '), CHAY_OK],
      'Tab A và tab B (cùng phiên đăng nhập) đều: ' + MO_PL + ' → ' + KQ_PL(TEN('PLB_76')),
      ['Tab A: «Kết thúc»', 'Toast «Đóng phiếu biểu quyết thành công»'],
      ['Tab B: «Kết thúc»', GHI('Q-HKG-81', 'chữ báo') + '; không 5xx, phiếu vẫn «Kết thúc» một lần'],
      'Đóng modal ở 2 tab', DON_PL], 'Negative'),

  // ───────── Bổ sung sau review Jordan W5 (R-64) ─────────
  t('HKG_PLB_77', 'Xem chi tiết: ô «Tìm theo tên người biểu quyết» — tên đúng → chỉ dòng đó; chuỗi không tồn tại → trống, không lỗi', P, TD('PLB_77', ' (biểu quyết: Thành viên, Thư ký)'),
    [[PL_DANG('PLB_77', '', HAI_NGUOI).join(' → '), CHAY_OK],
      [KQ_PL(TEN('PLB_77')) + ' → ' + XEM_CT, 'Có 2 dòng ' + TV + ', ' + TK + ' (đối chứng)'],
      ['Ô «Tìm theo tên người biểu quyết» gõ «QA-AUTOTEST Thành» → Enter (nếu cần)', 'Chỉ dòng ' + TV + ' (QLPLYK_235; Observed §1.6)'],
      ['Xóa ô, gõ `QA-KHONG-CO-<RUN_ID>`', 'Danh sách trống, không lỗi — chép chữ trạng thái trống'],
      'Đóng 2 modal', DON_PL], 'Positive'),

  t('HKG_PLB_78', 'Chọn 1 phương án: thanh_vien chọn phương án 2 → Gửi phiếu → kết quả phương án 1 0/1, phương án 2 1/1', P, TD('PLB_78', ' · Chọn 1: ' + PA(1) + ', ' + PA(2)),
    [[PL_DANG('PLB_78', '', { them: 'Vấn đề 1 đổi radio «Chọn 1 phương án», phương án ' + PA(1) + ', ' + PA(2) }).join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_78'), 'chọn ' + PA(2)), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_78')), PA(1) + ' «0/1 — 0%», ' + PA(2) + ' «1/1 — 100.0%»; Đã biểu quyết 1/1 (PLYKCT_54, MPLYK_20)'],
      DONG_KQ, DON_PL], 'Positive'),

  t('HKG_PLB_79', 'Đã gửi «Đồng ý» → «Xem / sửa phiếu đã gửi» → chọn «Không đồng ý» → «Hủy» → kết quả vẫn Đồng ý 1/1', P.concat([W.NET]), TD('PLB_79'),
    [[PL_DANG('PLB_79').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_79'), DONG_Y), 'Gửi thành công'],
      [TIM_PL(TEN('PLB_79')) + ' → «Xem / sửa phiếu đã gửi» → chọn «Không đồng ý» → «Hủy»', 'Modal đóng; Network không có `POST /api/survey-response` mới sau lúc bấm «Hủy»'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_79')), 'Đồng ý «1/1 — 100.0%», Không đồng ý 0/1; Đã biểu quyết 1/1 (PLYKCT_60)'],
      DONG_KQ, DON_PL], 'Negative'),
];

module.exports = CASES;
