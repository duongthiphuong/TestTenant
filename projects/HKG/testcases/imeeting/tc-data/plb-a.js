// Sheet «Phiếu - Biểu quyết & kết quả» — phần A: HKG_PLB_01…38 (UC-01 Chạy · UC-02 Phiếu của tôi · UC-03 Tham gia biểu quyết · UC-04 Sửa phiếu đã gửi)
// Blueprint wave 5 §4 (QA duyệt sinh 2026-10-08) · nhãn theo khảo sát results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md
// Phiếu độc lập do admin_A tạo trong case: điều hành `chu_tri` (QA-AUTOTEST Chủ trì), biểu quyết `thanh_vien` (+ `thu_ky` khi cần 2 người). Dọn: Kết thúc nếu đang chạy → Xóa → tìm lại 0 dòng.
const W = require('./_w5');
const { t, DN_ADMIN, TD_MOI, GO, GHI, LANE_SEC, TEN, TV, CT, TK, HT: HO_TRO, PA, VD,
  MO_PL, P_PL, TIM_PL, CHON, O_BQ, MO_TAO_PL, DIEN_PL, TAO_PL, NHAP_PL, DONG_PL, CHAY_PL, KQ_PL, KT_PL, CBO_PL, DON_PL,
  PL_DANG, PL_KT, PL_CB, PCT, MO_BQ, GUI_BQ, VE_ADMIN, DONG_KQ, BEARER, LAY_MAU_REQ, PHAT_LAI, KV_403, GN, SPEC_MM,
  NET, PRE_GOC, NHAN_KHAC } = W;

const P = P_PL.concat([GO, PRE_GOC]);
const PN = P.concat([NET]);
const TD = (m, them = '') => TD_MOI + ' · phiếu ' + TEN(m) + them;
// Nhiều phiếu: mỗi phần [hậu tố, ghi chú] — hậu tố nằm trong backtick của TEN
const TDS = (m, ...ds) => TD_MOI + ' · phiếu ' + ds.map(([h, g]) => TEN(m, h) + (g ? ' ' + g : '')).join(', ');
// Thời điểm kết thúc chọn SAU CÙNG (giờ máy +5 phút) để không hết giờ trong lúc điền form
const DIEN_TD5 = (m, hau = '') => DIEN_PL(m, hau).replace(/ → radio «Chọn thời gian biểu quyết» → ô giờ = `1`, ô phút = `0`/, '') + ' → SAU CÙNG chọn radio «Chọn thời điểm kết thúc biểu quyết» → chọn hôm nay, giờ máy +5 phút (ghi giá trị)';
const CHAY_OK = 'Toast «Chạy phiếu thành công», trạng thái «Đang biểu quyết» (Observed)';
const HT_OK = 'Toast «Tạo phiếu biểu quyết thành công», nhãn «Hoạt động» (Observed)';
const NUT = (ten) => TIM_PL(ten) + '; đọc cột Hành động của dòng';
const DONG_Y = 'Vấn đề 1 chọn «Đồng ý»';
const KHONG_DY = 'Vấn đề 1 chọn «Không đồng ý»';
const THEM_TK = { them: CHON(O_BQ, TK) };
const CHON1 = { them: 'Vấn đề 1 đổi radio «Chọn 1 phương án», phương án ' + PA(1) + ', ' + PA(2) };
const NHIEU3 = { them: 'Vấn đề 1 đổi radio «Chọn nhiều phương án», phương án ' + PA(1) + ', ' + PA(2) + ' → «Thêm phương án» → ' + PA(3) };
const BA_VD = { them: '«Thêm vấn đề» → Vấn đề 2 = `QA vấn đề 2` → «Thêm vấn đề» → Vấn đề 3 = `QA vấn đề 3` (cả 3 loại Biểu quyết)' };
const PRE_CHO = (phut) => '- Case phải chờ khoảng ' + phut + ' phút theo đồng hồ thật; ghi giờ máy ở từng bước';

const CASES = [
  // ───────── UC-01 Chạy phiếu ─────────
  t('HKG_PLB_01', 'admin_A bấm Chạy phiếu trên phiếu Hoạt động độc lập → không hỏi xác nhận, toast, Đang biểu quyết, nút đổi Xem kết quả; `PUT /api/survey/run/:id` 200', P, TD('PLB_01'),
    [[TAO_PL('PLB_01'), HT_OK],
      ['F12 › Network mở → ' + TIM_PL(TEN('PLB_01')) + ' → bấm «Chạy phiếu»', 'Không có hộp xác nhận; ' + CHAY_OK + '; `PUT /api/survey/run/<id>` 200 (QLPLYK_237)'],
      [NUT(TEN('PLB_01')), 'Có «Xem kết quả», không còn «Chạy phiếu»'],
      DON_PL], 'Happy path'),

  t('HKG_PLB_02', 'Sau khi chạy: thanh_vien thấy phiếu ở «Phiếu của tôi» với «Tham gia biểu quyết»', P, TD('PLB_02'),
    [[PL_DANG('PLB_02').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_02')), 'Có dòng, Trạng thái «Đang biểu quyết», nút «Tham gia biểu quyết» (Observed; QLPLYK_237)'],
      DON_PL], 'Positive'),

  t('HKG_PLB_03', 'chu_tri (người điều hành) bấm «Chạy phiếu» ở «Phiếu của tôi» → Đang biểu quyết', P, TD('PLB_03'),
    [[TAO_PL('PLB_03'), HT_OK],
      [PCT('chu_tri') + ' → ' + NUT(TEN('PLB_03')), 'Có «Chạy phiếu» (PLYKCT_51; chưa quan sát chu_tri ở phiếu Hoạt động — khảo sát chỉ thấy phiếu Đang biểu quyết). ' + NHAN_KHAC],
      ['Bấm «Chạy phiếu»', CHAY_OK],
      DON_PL], 'Positive'),

  t('HKG_PLB_04', 'Người không điều hành không có Chạy phiếu (thanh_vien ở «Phiếu của tôi» chỉ có «Xem phiếu»)', P, TD('PLB_04'),
    [[TAO_PL('PLB_04'), HT_OK],
      [PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_04')), 'Không có «Chạy phiếu» (QLPLYK_229, #3342); nút còn lại theo spec PLYKCT_6 là «Xem phiếu» (chưa quan sát thanh_vien ở phiếu Hoạt động — ' + NHAN_KHAC + ')'],
      DON_PL], 'Negative'),

  t('HKG_PLB_05', 'Phiếu Bản nháp không có Chạy phiếu', P, TD('PLB_05'),
    [[NHAP_PL('PLB_05'), 'Bản nháp'],
      [NUT(TEN('PLB_05')), 'Không có «Chạy phiếu» (QLPLYK_232)'],
      [PCT('chu_tri') + ' → ' + TIM_PL(TEN('PLB_05')), 'Không có dòng, hoặc có nhưng không có «Chạy phiếu» — chép'],
      DON_PL], 'Negative'),

  t('HKG_PLB_06', 'Phiếu Hoạt động có Thời điểm kết thúc = hiện tại +5 phút, chờ quá giờ rồi Chạy → chuyển thẳng «Kết thúc»', P.concat([PRE_CHO(6)]), TD('PLB_06') + ' · thời điểm kết thúc = giờ máy +5 phút (chọn sau cùng)',
    [[MO_TAO_PL + ' → ' + DIEN_TD5('PLB_06') + ' → «Hoàn thành» → ' + DONG_PL, HT_OK + '; «Hoàn thành» bị chặn → Blocked (dựng hỏng)'],
      'Chờ tới khi quá thời điểm kết thúc 1 phút',
      [TIM_PL(TEN('PLB_06')) + ' → «Chạy phiếu» (nếu còn nút)', 'Phiếu chuyển thẳng «Kết thúc», không vào Đang biểu quyết (QLPLYK_233, #3351); chép toast'],
      DON_PL], 'Boundary'),

  t('HKG_PLB_07', 'Tick 2 phiếu Hoạt động → ghi nhận có chạy hàng loạt không', P, TDS('PLB_07', ['A'], ['B']),
    [[TAO_PL('PLB_07', 'A'), HT_OK], [TAO_PL('PLB_07', 'B'), HT_OK],
      [TIM_PL('`PLB_07 <RUN_ID>`') + ' → tick A và B; đọc thanh nút', GN('có nút chạy hàng loạt không (spec UI cũ QLPLYK_238)')],
      DON_PL], 'UI'),

  t('HKG_PLB_08', 'Thời gian bắt đầu ở modal kết quả = lúc bấm Chạy (không phải lúc Hoàn thành)', P.concat([PRE_CHO(2)]), TD('PLB_08'),
    [[TAO_PL('PLB_08') + '; ghi giờ máy lúc Hoàn thành = T1', HT_OK],
      'Chờ ≥ 2 phút',
      [CHAY_PL(TEN('PLB_08')) + '; ghi giờ máy lúc Chạy = T2', CHAY_OK],
      [KQ_PL(TEN('PLB_08')), '«Thời gian bắt đầu biểu quyết» = T2 (±1 phút), không phải T1; ' + GHI('Q-HKG-176', 'nếu = T1')],
      DONG_KQ, DON_PL], 'Positive'),

  t('HKG_PLB_09', 'Bấm Chạy 2 lần thật nhanh → chuyển 1 lần, không lỗi', P, TD('PLB_09'),
    [[TAO_PL('PLB_09'), HT_OK],
      ['F12 › Network → ' + TIM_PL(TEN('PLB_09')) + ' → double-click «Chạy phiếu»', 'Đúng 1 toast thành công, không toast lỗi / 5xx; chép số request `PUT /api/survey/run`. Lần bấm thứ hai mở modal kết quả (nút đã đổi «Xem kết quả») là chấp nhận được — đóng modal rồi làm bước sau'],
      [TIM_PL(TEN('PLB_09')), '«Đang biểu quyết»'],
      DON_PL], 'Negative'),

  // ───────── UC-02 Phiếu của tôi — danh sách ─────────
  t('HKG_PLB_10', 'thanh_vien mở «Phiếu của tôi»: đủ cột, chỉ phiếu mình được gán', P, TDS('PLB_10', ['', '(gán thanh_vien)'], ['Khác', '(gán thu_ky)']),
    [[TAO_PL('PLB_10'), HT_OK], [TAO_PL('PLB_10', 'Khác', { bq: TK }), HT_OK],
      [PCT('thanh_vien'), 'Tiêu đề «Phiếu của tôi»; cột «Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Vai trò · Trạng thái · Hành động» (Observed; PLYKCT_4)'],
      [TIM_PL('`PLB_10 <RUN_ID>`'), 'Chỉ ' + TEN('PLB_10') + '; không có «Khác» (PLYKCT_1)'],
      DON_PL], 'Positive'),

  t('HKG_PLB_11', 'Cùng một phiếu: Vai trò «Tham dự biểu quyết» ở thanh_vien, «Điều hành» ở chu_tri', P, TD('PLB_11'),
    [[TAO_PL('PLB_11'), HT_OK],
      [PCT('thanh_vien') + ' → ' + TIM_PL(TEN('PLB_11')), 'Cột Vai trò «Tham dự biểu quyết» (Observed)'],
      [PCT('chu_tri') + ' → ' + TIM_PL(TEN('PLB_11')), 'Cột Vai trò «Điều hành» (Observed)'],
      DON_PL], 'Positive'),

  t('HKG_PLB_12', 'Phiếu không gán cho mình không hiện ở «Phiếu của tôi»', P, TDS('PLB_12', ['', '(điều hành Thư ký, biểu quyết Hỗ trợ — không gán thanh_vien)'], ['Đối chứng', '(gán thanh_vien)']),
    [[PL_DANG('PLB_12', '', { dh: TK, bq: HO_TRO }).join(' → '), CHAY_OK],
      [PL_DANG('PLB_12', 'Đối chứng').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + TIM_PL('`PLB_12 <RUN_ID>`'), 'Chỉ có dòng «Đối chứng»; không có ' + TEN('PLB_12') + ' (PLYKCT_1) — có → Failed. Không thấy cả «Đối chứng» → Blocked (R-59)'],
      DON_PL], 'Negative'),

  t('HKG_PLB_13', '«Phiếu của tôi»: tìm tiêu đề đầy đủ / chuỗi con / không tồn tại', P, TDS('PLB_13', ['A'], ['B']),
    [[TAO_PL('PLB_13', 'A'), HT_OK], [TAO_PL('PLB_13', 'B'), HT_OK],
      [PCT('thanh_vien') + ' → ' + TIM_PL(TEN('PLB_13', 'A')), 'Chỉ A (PLYKCT_7)'],
      [TIM_PL('`PLB_13 <RUN_ID>`'), 'A và B (PLYKCT_8)'],
      [TIM_PL('`QA-KHONG-TON-TAI-<RUN_ID>`'), 'Trống, không lỗi — chép chữ (PLYKCT_9)'],
      DON_PL], 'Positive'),

  t('HKG_PLB_14', '«Phiếu của tôi»: lọc Trạng thái «Đang biểu quyết» → đúng phiếu', P, TDS('PLB_14', ['A', '(Hoạt động)'], ['B', '(Đang biểu quyết)']),
    [[TAO_PL('PLB_14', 'A'), HT_OK], [PL_DANG('PLB_14', 'B').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + TIM_PL('`PLB_14 <RUN_ID>`') + ' → ô «Trạng thái» chọn «Đang biểu quyết»', 'Chỉ B (PLYKCT_22)'],
      DON_PL], 'Positive'),

  t('HKG_PLB_15', '«Phiếu của tôi»: Tìm kiếm nâng cao Vai trò = Điều hành → chỉ phiếu mình điều hành; ghi nhận có trường Vai trò', P, TDS('PLB_15', ['A', '(chu_tri điều hành)'], ['B', '(chu_tri biểu quyết)']),
    [[TAO_PL('PLB_15', 'A'), HT_OK], [TAO_PL('PLB_15', 'B', { dh: TK, bq: CT }), HT_OK],
      [PCT('chu_tri') + ' → «Tìm kiếm nâng cao»', GN('có trường Vai trò không')],
      ['Nếu có: Vai trò = «Điều hành» → ' + TIM_PL('`PLB_15 <RUN_ID>`'), 'Chỉ A (PLYKCT_26)'],
      DON_PL], 'Positive'),

  t('HKG_PLB_16', '«Phiếu của tôi»: Người tạo + Nơi sử dụng + Ngày tạo kết hợp → giao điều kiện; Xóa bộ lọc → về đủ', P, TD('PLB_16'),
    [[TAO_PL('PLB_16'), HT_OK],
      [PCT('thanh_vien') + ' → «Tìm kiếm nâng cao»', 'Có đủ ô Người tạo · Nơi sử dụng · Ngày tạo Từ/Đến (D-97). Thiếu Người tạo → Failed'],
      ['Người tạo = admin_A, Nơi sử dụng «Độc lập», Ngày tạo Từ = Đến = hôm nay → ' + TIM_PL('`PLB_16 <RUN_ID>`'), 'Có ' + TEN('PLB_16')],
      ['Đổi Ngày tạo Từ = Đến = hôm qua', 'Không có dòng (PLYKCT_17–42)'],
      ['Bấm «Xóa bộ lọc»', 'Mọi ô lọc trống, danh sách về đủ'],
      DON_PL], 'Positive'),

  t('HKG_PLB_17', '«Phiếu của tôi»: F5 → ghi nhận giữ bộ lọc và từ khóa', P, TD('PLB_17'),
    [[TAO_PL('PLB_17'), HT_OK],
      PCT('thanh_vien') + ' → ' + TIM_PL(TEN('PLB_17')) + ' → ô «Trạng thái» chọn «Hoạt động»',
      ['Nhấn F5', GHI('Q-HKG-55', 'giữ từ khóa và lọc không (spec PLYKCT_44, 45 giữ)')],
      DON_PL], 'UI'),

  t('HKG_PLB_18', 'Nút của người biểu quyết theo trạng thái: Hoạt động · Đang biểu quyết (chưa gửi / đã gửi) · Kết thúc · Đã công bố', P, TD('PLB_18'),
    [[TAO_PL('PLB_18'), HT_OK],
      [PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_18')), 'Hoạt động: «Xem phiếu» (PLYKCT_6)'],
      [VE_ADMIN + ' → ' + CHAY_PL(TEN('PLB_18')) + ' → ' + PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_18')), 'Đang biểu quyết, chưa gửi: «Tham gia biểu quyết» (Observed)'],
      [GUI_BQ(TEN('PLB_18'), DONG_Y), 'Đã gửi: «Xem / sửa phiếu đã gửi» (Observed)'],
      [VE_ADMIN + ' → ' + KT_PL(TEN('PLB_18')) + ' → ' + PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_18')), GN('nút ở trạng thái Kết thúc')],
      [VE_ADMIN + ' → ' + CBO_PL(TEN('PLB_18')) + ' → ' + PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_18')), 'Đã công bố: «Xem kết quả», «Xem phiếu đã gửi» (Observed)'],
      DON_PL], 'Positive'),

  t('HKG_PLB_19', 'Nút của người điều hành theo trạng thái: Hoạt động · Đang biểu quyết · Kết thúc · Đã công bố', P, TD('PLB_19'),
    [[TAO_PL('PLB_19'), HT_OK],
      [PCT('chu_tri') + ' → ' + NUT(TEN('PLB_19')), 'Hoạt động: «Chạy phiếu», «Xem phiếu» (PLYKCT_5)'],
      [VE_ADMIN + ' → ' + CHAY_PL(TEN('PLB_19')) + ' → ' + PCT('chu_tri') + ' → ' + NUT(TEN('PLB_19')), 'Đang biểu quyết: «Xem kết quả», «Xem phiếu» (Observed)'],
      [VE_ADMIN + ' → ' + KT_PL(TEN('PLB_19')) + ' → ' + PCT('chu_tri') + ' → ' + NUT(TEN('PLB_19')), 'Kết thúc: «Xem kết quả»'],
      [VE_ADMIN + ' → ' + CBO_PL(TEN('PLB_19')) + ' → ' + PCT('chu_tri') + ' → ' + NUT(TEN('PLB_19')), 'Đã công bố: «Xem kết quả»'],
      DON_PL], 'Positive'),

  t('HKG_PLB_20', '«Xem phiếu» → chỉ đọc, đủ thông tin, không sửa được', P, TD('PLB_20'),
    [[TAO_PL('PLB_20'), HT_OK],
      [PCT('thanh_vien') + ' → ' + TIM_PL(TEN('PLB_20')) + ' → «Xem phiếu»', 'Hiện tiêu đề, thời gian biểu quyết, nội dung vấn đề và phương án (PLYKCT_46)'],
      ['Bấm thử vào phương án / ô chữ', 'Không chọn / sửa được; không có «Gửi phiếu»'],
      'Đóng màn xem', DON_PL], 'Positive'),

  t('HKG_PLB_21', 'Người biểu quyết ở phiếu Kết thúc chưa công bố không thấy kết quả', P, TD('PLB_21'),
    [[PL_DANG('PLB_21').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_21'), DONG_Y), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KT_PL(TEN('PLB_21')), 'Kết thúc'],
      [PCT('thanh_vien') + ' → ' + NUT(TEN('PLB_21')), 'Không có «Xem kết quả» (PLYKCT_71)'],
      DON_PL], 'Negative'),

  // ───────── UC-03 Tham gia biểu quyết ─────────
  t('HKG_PLB_22', 'Modal «Tham gia biểu quyết»: tiêu đề, trạng thái, thời gian, «Thời gian còn lại», gợi ý, Gửi phiếu · Hủy', P, TD('PLB_22'),
    [[PL_DANG('PLB_22').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + MO_BQ(TEN('PLB_22')), 'Modal «Tham gia biểu quyết» nhãn «Đang biểu quyết»; tiêu đề phiếu; «Thời gian bắt đầu biểu quyết», «Thời gian biểu quyết» «1 giờ 0 phút», «Thời gian còn lại» dạng `hh:mm:ss`; gợi ý «Chọn phương án cho từng vấn đề, rồi bấm Gửi phiếu.»; nút «Gửi phiếu», «Hủy» (Observed; spec PLYKCT_53 nút «Gửi» → ' + SPEC_MM + ')'],
      'Bấm «Hủy»', DON_PL], 'UI'),

  t('HKG_PLB_23', '«Thời gian còn lại» giảm theo thời gian thực, khớp bắt đầu + thời lượng', P, TD('PLB_23'),
    [[PL_DANG('PLB_23').join(' → ') + '; ghi giờ Chạy = T0', CHAY_OK],
      [PCT('thanh_vien') + ' → ' + MO_BQ(TEN('PLB_23')) + '; ghi «Thời gian còn lại» = R1 và giờ máy = T1', '0 < R1 < 01:00:00 (PLYKCT_53); ghi 1 giờ − (T1 − T0) cạnh R1, không chấm độ lệch (K-01)'],
      ['Chờ 60 giây, đọc lại = R2', 'R2 < R1, không âm; ghi R1 − R2, không chấm độ chính xác'],
      'Bấm «Hủy»', DON_PL], 'Positive'),

  t('HKG_PLB_24', 'Loại Biểu quyết: chọn «Đồng ý» → Gửi phiếu → `POST /api/survey-response` 200, nút đổi «Xem / sửa phiếu đã gửi»; ghi chữ toast', P, TD('PLB_24'),
    [[PL_DANG('PLB_24').join(' → '), CHAY_OK],
      PCT('thanh_vien') + ' → F12 › Network → ' + MO_BQ(TEN('PLB_24')),
      ['Chọn «Đồng ý» → «Gửi phiếu»', 'Không có hộp xác nhận; `POST /api/survey-response` 200 (Observed); toast — chép chữ (KS chưa ghi được)'],
      [TIM_PL(TEN('PLB_24')), 'Nút «Xem / sửa phiếu đã gửi» (PLYKCT_54)'],
      DON_PL], 'Happy path'),

  t('HKG_PLB_25', 'Loại Biểu quyết: chỉ chọn được 1 trong Đồng ý / Không đồng ý', P, TD('PLB_25'),
    [[PL_DANG('PLB_25').join(' → '), CHAY_OK],
      PCT('thanh_vien') + ' → ' + MO_BQ(TEN('PLB_25')),
      ['Chọn «Đồng ý» rồi chọn «Không đồng ý»', 'Chỉ «Không đồng ý» được chọn (radio — Observed; MPLYK_19)'],
      'Bấm «Hủy»', DON_PL], 'UI'),

  t('HKG_PLB_26', 'Loại Chọn 1 phương án: chỉ chọn được đúng 1', P, TD('PLB_26', ' · Chọn 1: ' + PA(1) + ', ' + PA(2)),
    [[PL_DANG('PLB_26', '', CHON1).join(' → '), CHAY_OK],
      PCT('thanh_vien') + ' → ' + MO_BQ(TEN('PLB_26')),
      ['Chọn ' + PA(1) + ' rồi ' + PA(2), 'Chỉ ' + PA(2) + ' được chọn (MPLYK_20)'],
      'Bấm «Hủy»', DON_PL], 'UI'),

  t('HKG_PLB_27', 'Loại Chọn nhiều: chọn 2 trong 3 → Gửi → kết quả ghi đủ 2 lựa chọn', P, TD('PLB_27', ' · Chọn nhiều: ' + PA(1) + ', ' + PA(2) + ', ' + PA(3)),
    [[PL_DANG('PLB_27', '', NHIEU3).join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_27'), 'tick ' + PA(1) + ' và ' + PA(3)), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_27')), PA(1) + ' 1/1, ' + PA(3) + ' 1/1, ' + PA(2) + ' 0/1 (MPLYK_21)'],
      DONG_KQ, DON_PL], 'Positive'),

  t('HKG_PLB_28', 'Chọn nhiều: không chọn phương án nào → ghi nhận chặn hay cho gửi', P, TD('PLB_28', ' · Chọn nhiều 3 phương án'),
    [[PL_DANG('PLB_28', '', NHIEU3).join(' → '), CHAY_OK],
      PCT('thanh_vien') + ' → ' + MO_BQ(TEN('PLB_28')),
      ['Không tick gì → «Gửi phiếu»', GHI('Q-HKG-170', 'chặn (chép chữ) hay cho gửi')],
      'Bấm «Hủy» nếu modal còn', DON_PL], 'Negative'),

  t('HKG_PLB_29', 'Phiếu 3 vấn đề, bỏ trống vấn đề 2 → Gửi → ghi nhận chặn hay cho gửi thiếu', P, TD('PLB_29', ' · 3 vấn đề Biểu quyết'),
    [[PL_DANG('PLB_29', '', BA_VD).join(' → '), CHAY_OK],
      PCT('thanh_vien') + ' → ' + MO_BQ(TEN('PLB_29')) + ' → Vấn đề 1 «Đồng ý», Vấn đề 3 «Đồng ý» (Vấn đề 2 bỏ trống)',
      ['«Gửi phiếu»', GHI('Q-HKG-170', 'chặn hay cho gửi thiếu; chép chữ')],
      'Bấm «Hủy» nếu modal còn', DON_PL], 'Negative'),

  t('HKG_PLB_30', 'Đã chọn rồi bấm Hủy → không gửi, kết quả không đổi', PN, TD('PLB_30'),
    [[PL_DANG('PLB_30').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + MO_BQ(TEN('PLB_30')) + ' → chọn «Đồng ý» → «Hủy»', 'Modal đóng; nút vẫn «Tham gia biểu quyết»; không có `POST /api/survey-response` (PLYKCT_53)'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_30')), 'Đã biểu quyết 0/1'],
      DONG_KQ, DON_PL], 'Negative'),

  t('HKG_PLB_31', 'Phiếu Hoạt động (chưa chạy): thanh_vien mở thẳng URL `command=Take` → không gửi được, Đã biểu quyết 0/1', PN, TD('PLB_31'),
    [[MO_TAO_PL + ' → ' + DIEN_PL('PLB_31') + ' → «Hoàn thành» → ghi `surveyId` trên URL = ID → ' + DONG_PL, HT_OK],
      [PCT('thanh_vien') + ' → gõ thẳng URL `https://hopkhonggiay.ddns.net/admin/votings/my?surveyId=<ID>&command=Take` → Enter', 'Không mở được modal biểu quyết, hoặc mở nhưng không gửi được (PLYKCT_6; D-97 đúng). Chép màn hiện ra. ' + NHAN_KHAC],
      ['Nếu modal mở và có «Gửi phiếu»: chọn «Đồng ý» → «Gửi phiếu»; đọc Network', 'Bị từ chối, không 2xx; 2xx → Failed'],
      [VE_ADMIN + ' → ' + CHAY_PL(TEN('PLB_31')) + ' → ' + KQ_PL(TEN('PLB_31')), 'Đã biểu quyết 0/1'],
      DONG_KQ, DON_PL], 'Negative'),

  t('HKG_PLB_32', 'Phiếu hết giờ khi modal đang mở → Gửi phiếu → báo hết hạn, không ghi nhận', PN.concat([PRE_CHO(6), '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) đăng nhập sẵn `thanh_vien` ở «Phiếu của tôi»']), TD('PLB_32') + ' · thời điểm kết thúc = giờ máy +5 phút (chọn sau cùng)',
    [[MO_TAO_PL + ' → ' + DIEN_TD5('PLB_32') + ' → «Hoàn thành» → ' + DONG_PL + ' → ' + CHAY_PL(TEN('PLB_32')), CHAY_OK],
      'Cửa sổ 2: «Làm mới» → ' + MO_BQ(TEN('PLB_32')) + ' → chọn «Đồng ý» (chưa gửi)',
      'Chờ tới khi quá thời điểm kết thúc 30 giây',
      ['Cửa sổ 2: «Gửi phiếu»', 'Báo hết hạn (D-97 / QLPLYK_247); không 2xx. Gửi được sau hết hạn → Failed. «Thời gian còn lại» về 0 mà nút khóa / modal tự đóng kèm báo hết hạn → cũng đạt'],
      ['Cửa sổ 1: ' + KQ_PL(TEN('PLB_32')), 'Đã biểu quyết 0/1'],
      DONG_KQ, DON_PL], 'Negative'),

  t('HKG_PLB_33', 'admin_A Kết thúc phiếu khi thanh_vien đang mở modal → thanh_vien Gửi → bị từ chối', PN.concat(['- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`']), TD('PLB_33'),
    [[PL_DANG('PLB_33').join(' → '), CHAY_OK],
      'Cửa sổ 2: đăng nhập `thanh_vien` → «Phiếu của tôi» → ' + MO_BQ(TEN('PLB_33')) + ' → chọn «Đồng ý» (chưa gửi)',
      ['Cửa sổ 1: ' + KT_PL(TEN('PLB_33')), 'Kết thúc'],
      ['Cửa sổ 2: «Gửi phiếu»', 'Bị từ chối, báo phiếu đã kết thúc (chép chữ); không 2xx (QLPLYK_245)'],
      ['Cửa sổ 1: ' + KQ_PL(TEN('PLB_33')), 'Đã biểu quyết 0/1'],
      DONG_KQ, DON_PL], 'Negative'),

  t('HKG_PLB_34', 'Người không có trong danh sách biểu quyết gọi `POST /api/survey-response` → 4xx (kỳ vọng 403), kết quả không đổi', [DN_ADMIN, '- ' + MO_PL, GO, LANE_SEC, PRE_GOC, '- Hai cửa sổ: cửa sổ 1 `thanh_vien`, cửa sổ 2 (ẩn danh) `thu_ky`'], TD('PLB_34', ' (chỉ thanh_vien biểu quyết)'),
    [[PL_DANG('PLB_34').join(' → '), CHAY_OK],
      ['Cửa sổ 1: đăng nhập `thanh_vien` → F12 › Network → «Phiếu của tôi» → ' + GUI_BQ(TEN('PLB_34'), DONG_Y) + ' → chuột phải `POST /api/survey-response` → «Copy as fetch» (mẫu request thật trên chính phiếu này, R-72)', 'Gửi thành công; đã chép lệnh fetch'],
      BEARER('thu_ky') + ' (cửa sổ 2)',
      [PHAT_LAI('thu_ky', 'POST /api/survey-response', 'giữ nguyên body và đường dẫn, chỉ đổi Bearer'), KV_403 + '; 400 kèm lỗi dữ liệu (không phải lỗi quyền) → Blocked, chép thân phản hồi'],
      ['Cửa sổ 1: đăng xuất, đăng nhập `admin_A` → ' + MO_PL + ' → ' + KQ_PL(TEN('PLB_34')) + ' → «Xem chi tiết»', 'Đã biểu quyết 1/1 (chỉ thanh_vien); danh sách không có QA-AUTOTEST Thư ký — có → Failed'],
      'Đóng modal chi tiết → ' + DONG_KQ, DON_PL], 'Security'),

  // ───────── UC-04 Sửa phiếu đã gửi ─────────
  t('HKG_PLB_35', 'Đã gửi «Đồng ý» → sửa sang «Không đồng ý» → kết quả chỉ tính lần cuối, Đã biểu quyết vẫn 1', P, TD('PLB_35'),
    [[PL_DANG('PLB_35').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_35'), DONG_Y), 'Gửi thành công'],
      [TIM_PL(TEN('PLB_35')) + ' → «Xem / sửa phiếu đã gửi» → chọn «Không đồng ý» → «Gửi phiếu»', 'Gửi thành công; chép toast'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_35')), 'Chỉ tính lần cuối: Không đồng ý 1/1, Đồng ý 0/1; Đã biểu quyết vẫn 1/1 (D-97 / PLYKCT_60). Đếm 2 hoặc giữ Đồng ý → Failed'],
      DONG_KQ, DON_PL], 'Happy path'),

  t('HKG_PLB_36', 'Gửi lại không đổi gì → kết quả không nhân đôi', P, TD('PLB_36'),
    [[PL_DANG('PLB_36').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_36'), DONG_Y), 'Gửi thành công'],
      [TIM_PL(TEN('PLB_36')) + ' → «Xem / sửa phiếu đã gửi» → giữ «Đồng ý» → «Gửi phiếu»', 'Không lỗi'],
      [VE_ADMIN + ' → ' + KQ_PL(TEN('PLB_36')), 'Chỉ tính lần cuối / không nhân đôi: Đồng ý 1/1; Đã biểu quyết 1/1 (D-97, cùng PLB_35). Thành 2 → Failed'],
      DONG_KQ, DON_PL], 'Negative'),

  t('HKG_PLB_37', 'Phiếu Kết thúc → «Xem phiếu đã gửi» chỉ đọc, không sửa được', P, TD('PLB_37'),
    [[PL_DANG('PLB_37').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_37'), DONG_Y), 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KT_PL(TEN('PLB_37')), 'Kết thúc'],
      [PCT('thanh_vien') + ' → ' + TIM_PL(TEN('PLB_37')) + ' → nút xem phiếu đã gửi (chép nhãn)', 'Hiện «Đồng ý» đã chọn; không đổi được, không có «Gửi phiếu» (PLYKCT_60)'],
      'Đóng modal', DON_PL], 'Negative'),

  t('HKG_PLB_38', 'Phiếu Đã công bố → «Xem phiếu đã gửi» hiện đúng lựa chọn cuối', P, TD('PLB_38'),
    [[PL_DANG('PLB_38').join(' → '), CHAY_OK],
      [PCT('thanh_vien') + ' → ' + GUI_BQ(TEN('PLB_38'), DONG_Y) + ' → «Xem / sửa phiếu đã gửi» → «Không đồng ý» → «Gửi phiếu»', 'Gửi thành công'],
      [VE_ADMIN + ' → ' + KT_PL(TEN('PLB_38')) + ' → ' + CBO_PL(TEN('PLB_38')), 'Đã công bố'],
      [PCT('thanh_vien') + ' → ' + TIM_PL(TEN('PLB_38')) + ' → «Xem phiếu đã gửi»', 'Hiện «Không đồng ý» (lựa chọn cuối) (D-97 đúng; Observed có nút). Hiện lần gửi đầu → Failed'],
      'Đóng modal', DON_PL], 'Positive'),
];

module.exports = CASES;
