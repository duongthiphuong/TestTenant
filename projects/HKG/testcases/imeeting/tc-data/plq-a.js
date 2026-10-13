// Sheet «Phiếu - Danh sách & form» — phần A: HKG_PLQ_01…60 (UC-01 Quyền · UC-02 Lưới & nút · UC-03 Tìm/lọc · UC-04 Form, Mẫu, Tiêu đề · UC-05 Thời gian — tới PLQ_60)
// Blueprint wave 5 §3 (QA duyệt sinh 2026-10-08) · nhãn theo khảo sát results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md
// Mỗi case tự tạo phiếu `QA-AUTOTEST <MÃ> <RUN_ID>…` bằng admin_A rồi dọn ngay sau case (R-38, D-01). Phiếu Đang biểu quyết phải Kết thúc rồi mới Xóa.
const W = require('./_w5');
const { t, DN, DN_ADMIN, TD_MOI, GO, GHI, SAN, TEN, TV, CT, TK, P_MP, MO_MP, THEM_MAU, VD, PA,
  MO_PL, P_PL, TIM_PL, CHON, O_DH, O_BQ, DIEN_PL, MO_TAO_PL, TAO_PL, NHAP_PL, DONG_PL, CHAY_PL, KT_PL, CBO_PL, DON_PL, DON_PL_MP,
  PL_HD, PL_DANG, PL_KT, PL_CB, SUA_PL, TAO_PHIEN, PL_PHIEN, PRE_PHIEN, DON_PL_PHIEN, PRE_00,
  GN, SPEC_MM, CHUOI, CHINH_TA, NET, PRE_GOC, NHAN_KHAC } = W;

const P = P_PL.concat([GO]);
const PN = P.concat([NET]);
const PG = P.concat([PRE_GOC]);
const CHUA_KS = (nhan) => nhan + ' (blueprint — chưa có trong báo cáo khảo sát; ' + NHAN_KHAC + ')';
const TD = (m, them = '') => TD_MOI + ' · phiếu ' + TEN(m) + them;
const PRE_QUYEN = '- Cần tài khoản bị bỏ riêng một quyền phiếu. Chưa có màn phân quyền / tài khoản chia quyền (Q-HKG-167) → case Blocked, không Failed';
const NUT = (ten) => TIM_PL(ten) + '; đọc cột Hành động của dòng (rê chuột lên từng icon để đọc tooltip)';
const NUT_CHI = (ds, khong) => 'Dòng có đúng: ' + ds + (khong ? '; không có ' + khong : '') + ' (Observed KS 2026-10-08)';
const DANG_KHAC = (alias) => 'Đăng xuất, đăng nhập `' + alias + '` → ' + MO_PL;
const ABN = (m) => 'Tạo 3 phiếu: ' + TAO_PL(m, 'A') + '; ' + TAO_PL(m, 'B') + '; ' + NHAP_PL(m, 'C') + ' (C ở Bản nháp)';
const LOC_TT = (tt) => 'Ô lọc «Trạng thái» chọn «' + tt + '»';
const NC = 'Bấm «Tìm kiếm nâng cao» → hiện ô Người tạo, Nơi sử dụng, Ngày tạo «Từ» – «Đến» (Observed KS 2026-10-08)';
const LOI_TOAST = 'toast «Vui lòng điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu» — ' + CHINH_TA + ' (Observed đang hiện «Vui điền…», thiếu «lòng»)';
const KHONG_POST = 'F12 › Network không có request tạo phiếu (REQ_TAO — phương thức + URL chép ở HKG_PLQ_88) trả 2xx';
const DU = (m, hau = '') => DIEN_PL(m, hau);
const MO_LAI = (ten) => SUA_PL(ten) + ' (mở lại để đọc giá trị đã lưu)';
const HT_OK = 'Toast «Tạo phiếu biểu quyết thành công», form ở lại (URL có `?surveyId=…&command=Edit`), nhãn «Hoạt động» (Observed)';
const RADIO_TG = 'radio «Chọn thời gian biểu quyết»';
const RADIO_TD = 'radio «Chọn thời điểm kết thúc biểu quyết»';
const O_TD = 'ô «Thời điểm kết thúc biểu quyết» (`DD/MM/YYYY HH:mm`)';
// Form tạo phiếu đã đủ trường, chỉ để trống phần thời gian để case tự điền
const DU_TRU_TG = (m, hau = '') => 'Tiêu đề = ' + TEN(m, hau) + ' → ' + CHON(O_DH, CT) + ' → ' + CHON(O_BQ, TV) + ' → Vấn đề 1 giữ «Biểu quyết», Nội dung biểu quyết = ' + VD(m);
const TG = (gio, phut) => RADIO_TG + ' → ô giờ = `' + gio + '`, ô phút = `' + phut + '`';
const HT = 'Bấm «Hoàn thành»';

const CASES = [
  // ───────── UC-01 Quyền truy cập & menu ─────────
  t('HKG_PLQ_01', 'admin_A mở «Phiếu lấy ý kiến»: đúng URL, tiêu đề, có Thêm mới · Xóa; thấy phiếu do người khác tạo', P.concat(['- Vế «thấy phiếu người khác» cần tài khoản khác admin_A có quyền tạo phiếu, tạo trước `QA-AUTOTEST PLQ_01 <RUN_ID> Khác` (R-38). Chưa có tài khoản (Q-HKG-167) → vế này Blocked, các vế còn lại vẫn chấm']), TD('PLQ_01') + ' · phiếu ' + TEN('PLQ_01', 'Khác') + ' do tài khoản khác tạo (khi Q-HKG-167 có tài khoản)',
    [['Menu trái «Quản lý phiếu» → «Phiếu lấy ý kiến»', 'URL `/admin/votings/surveys`, tiêu đề «Danh sách phiếu lấy ý kiến»; nút «Làm mới», «Thêm mới», «Xóa», «Tìm kiếm nâng cao» (Observed)'],
      [TAO_PL('PLQ_01'), HT_OK],
      [TIM_PL(TEN('PLQ_01')), 'Có dòng, Người tạo = admin_A'],
      [TIM_PL(TEN('PLQ_01', 'Khác')), 'Có dòng «Khác», Người tạo ≠ admin_A (QLPLYK_2) — chép alias người tạo, không chép email. Chưa có phiếu «Khác» (Q-HKG-167) → vế này Blocked'],
      DON_PL + ' (phiếu «Khác» do tài khoản tạo nó xóa, tìm lại 0 dòng)'], 'Happy path'),

  t('HKG_PLQ_02', 'chu_tri xem «Phiếu lấy ý kiến» chỉ đọc: không Thêm mới / Xóa, nút dòng chỉ «Xem»; ghi nhận phạm vi phiếu', P, TD('PLQ_02', ' (chu_tri điều hành) và ' + TEN('PLQ_02', 'Khác') + ' (người điều hành khác)'),
    [[TAO_PL('PLQ_02'), HT_OK],
      [TAO_PL('PLQ_02', 'Khác', { dh: TK }), HT_OK],
      [DANG_KHAC('chu_tri'), 'Menu «Quản lý phiếu» có «Phiếu lấy ý kiến», «Phiếu của tôi» (Observed); vào được `/admin/votings/surveys`'],
      ['Đọc thanh nút', 'Không có «Thêm mới», không có «Xóa» (QLPLYK_46; Observed)'],
      [NUT(TEN('PLQ_02')), 'Chép các nút trên dòng; phần nút của người điều hành chấm ở HKG_PLQ_17 (Q-HKG-180), không chấm ở case này'],
      [TIM_PL('`PLQ_02 <RUN_ID>`'), GHI('Q-HKG-167', 'chu_tri thấy cả phiếu «Khác» không (phạm vi: của mình điều hành hay tất cả)')],
      DON_PL], 'Negative'),

  t('HKG_PLQ_03', 'thanh_vien: menu chỉ có «Phiếu của tôi»; mở thẳng `/admin/votings/surveys` bị chặn, không thấy dòng phiếu', [DN_ADMIN, '- ' + MO_PL, GO, NET], TD('PLQ_03', ' (thanh_vien là người biểu quyết)'),
    [[TAO_PL('PLQ_03'), HT_OK],
      [DANG_KHAC('thanh_vien').replace(' → ' + MO_PL, '') + ' → menu trái «Quản lý phiếu»', 'Chỉ có «Phiếu của tôi» (Observed)'],
      ['Mở F12 › Network (tick «Preserve log») → gõ thẳng URL `https://hopkhonggiay.ddns.net/admin/votings/surveys` → Enter', 'Chuyển `/auth/unauthorized` «Không đủ quyền truy cập» (Observed); không có dòng ' + TEN('PLQ_03')],
      ['Ở Network đọc các request vừa ghi: tìm request đọc danh sách phiếu', 'Không có request 200 trả danh sách phiếu; có → chép URL + mã, Failed'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_04', 'Người tạo phiếu không có quyền Xem tất cả → chỉ thấy phiếu mình tạo hoặc được gán điều hành', [DN('<tài khoản có Tạo phiếu, không có Xem tất cả>'), PRE_QUYEN, GO], 'Tài khoản chia quyền theo Q-HKG-167 · phiếu ' + TEN('PLQ_04', 'Admin') + ' do admin_A tạo (điều hành Thư ký) · phiếu ' + TEN('PLQ_04', 'Gán') + ' do admin_A tạo (điều hành = tài khoản ở tiên quyết) · phiếu ' + TEN('PLQ_04', 'Riêng') + ' do tài khoản này tạo',
    [[DN_ADMIN.slice(2) + ' → ' + MO_PL + ' → ' + TAO_PL('PLQ_04', 'Admin', { dh: TK }), HT_OK],
      [TAO_PL('PLQ_04', 'Gán', { dh: '<tài khoản ở tiên quyết>' }), HT_OK],
      [DANG_KHAC('<tài khoản ở tiên quyết>') + ' → ' + TAO_PL('PLQ_04', 'Riêng'), HT_OK],
      [TIM_PL('`PLQ_04 <RUN_ID>`'), 'Có «Riêng» (mình tạo) và «Gán» (được gán điều hành); không có «Admin» (QLPLYK_1, #5283, #3325)'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_05', 'Không có quyền Tạo phiếu → không có Thêm mới / Sao chép', [DN('<tài khoản không có Tạo phiếu>'), PRE_QUYEN, GO], 'Tài khoản chia quyền theo Q-HKG-167 · phiếu ' + TEN('PLQ_05') + ' do admin_A tạo',
    [[DN_ADMIN.slice(2) + ' → ' + MO_PL + ' → ' + TAO_PL('PLQ_05'), HT_OK],
      [DANG_KHAC('<tài khoản ở tiên quyết>'), 'Không có «Thêm mới» (QLPLYK_46)'],
      [TIM_PL(TEN('PLQ_05')), 'Thấy dòng ' + TEN('PLQ_05') + ' (đối chứng, R-59); không thấy → vế «không có Sao chép» Blocked'],
      [NUT(TEN('PLQ_05')), 'Không có «Sao chép» (QLPLYK_104)'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_06', 'Không có quyền Sửa và không phải người tạo → không có icon Sửa ở mọi trạng thái', [DN('<tài khoản không có Sửa phiếu>'), PRE_QUYEN, GO, PRE_GOC], 'Tài khoản chia quyền theo Q-HKG-167 · phiếu ' + TEN('PLQ_06', 'HĐ') + ' (Hoạt động), ' + TEN('PLQ_06', 'Đang') + ' (Đang biểu quyết) do admin_A tạo',
    [[DN_ADMIN.slice(2) + ' → ' + MO_PL + ' → ' + TAO_PL('PLQ_06', 'HĐ'), HT_OK],
      [PL_DANG('PLQ_06', 'Đang').join(' → '), 'Phiếu «Đang» ở Đang biểu quyết'],
      [DANG_KHAC('<tài khoản ở tiên quyết>') + ' → ' + TIM_PL('`PLQ_06 <RUN_ID>`'), 'Thấy 2 dòng'],
      ['Đọc cột Hành động cả 2 dòng', 'Không dòng nào có «Sửa» (QLPLYK_159, PBQCHPH_106, #5347)'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_07', 'Không có quyền Xóa phiếu → không có icon Xóa và nút Xóa', [DN('<tài khoản không có Xóa phiếu>'), PRE_QUYEN, GO], 'Tài khoản chia quyền theo Q-HKG-167 · phiếu ' + TEN('PLQ_07') + ' do admin_A tạo',
    [[DN_ADMIN.slice(2) + ' → ' + MO_PL + ' → ' + TAO_PL('PLQ_07'), HT_OK],
      [DANG_KHAC('<tài khoản ở tiên quyết>') + ' → ' + TIM_PL(TEN('PLQ_07')), 'Thấy dòng'],
      ['Đọc thanh nút và cột Hành động', 'Không có nút «Xóa» trên thanh, không có icon «Xóa» trên dòng (QLPLYK_221)'],
      DON_PL], 'Negative'),

  // ───────── UC-02 Lưới & nút theo trạng thái ─────────
  t('HKG_PLQ_08', 'Mặc định lưới: cột, nút, ô «Tìm theo tiêu đề phiếu», lọc Trạng thái, «Tìm kiếm nâng cao»', P, TD('PLQ_08'),
    [[TAO_PL('PLQ_08'), HT_OK],
      ['Bấm «Làm mới»; đọc tiêu đề trang và tiêu đề cột', 'Tiêu đề «Danh sách phiếu lấy ý kiến» (spec «Danh sách phiếu biểu quyết» → ' + SPEC_MM + '); cột «Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Trạng thái · Hành động» (Observed)'],
      ['Đọc thanh nút và ô lọc', 'Nút «Làm mới», «Thêm mới», «Xóa», «Tìm kiếm nâng cao»; ô «Tìm theo tiêu đề phiếu»; ô lọc «Trạng thái» (Observed §1.6) — ' + CHUA_KS('cho chọn nhiều giá trị') + ' (QLPLYK_5)'],
      DON_PL], 'UI'),

  t('HKG_PLQ_09', 'Cột Nơi sử dụng: «Độc lập» cho phiếu độc lập, «Phiên họp: <tên>» cho phiếu gắn phiên (dạng «Phiên họp / Nội dung» chấm ở HKG_PLP_14)', P.concat([PRE_PHIEN, '- Dạng «Phiên họp / Nội dung: …» (phiếu gắn nội dung phiên) chấm ở HKG_PLP_14, case này không dựng']), TD('PLQ_09', ' (độc lập) · phiên ' + W.TEN('PLQ_09', 'Phiên') + ' Công bố có phiếu ' + TEN('PLQ_09', 'Phiếu')),
    [[TAO_PL('PLQ_09'), HT_OK],
      [TAO_PHIEN('PLQ_09'), 'Phiên Công bố được tạo'],
      [PL_PHIEN('PLQ_09'), 'Toast «Tạo phiếu biểu quyết thành công» và «Cập nhật phiên họp thành công»'],
      [MO_PL + ' → ' + TIM_PL('`PLQ_09 <RUN_ID>`') + '; đọc cột Nơi sử dụng', 'Dòng ' + TEN('PLQ_09') + ': «Độc lập»; dòng ' + TEN('PLQ_09', 'Phiếu') + ': «Phiên họp: QA-AUTOTEST PLQ_09 <RUN_ID> Phiên» (Observed)'],
      DON_PL_PHIEN], 'Positive'),

  t('HKG_PLQ_10', 'Tổng thể màn danh sách phiếu: bố cục, chính tả; zoom 80% / 200%', P, TD('PLQ_10'),
    [[TAO_PL('PLQ_10'), HT_OK],
      ['Chụp màn ở 100%; đọc mọi nhãn, nút, cột', 'Không chữ chồng; ' + CHINH_TA],
      ['Zoom 80% chụp, 200% chụp, về 100%', 'Lưới không vỡ, nút không bị che'],
      DON_PL], 'UI'),

  t('HKG_PLQ_11', 'Phiếu Bản nháp: ghi nhận nút dòng (spec người tạo: Sửa · Sao chép · Xóa); không có Chạy phiếu', P, TD('PLQ_11'),
    [[NHAP_PL('PLQ_11'), 'Phiếu lưu ở «Bản nháp»'],
      [NUT(TEN('PLQ_11')), 'Không có «Chạy phiếu» (QLPLYK_232); ' + GHI('Q-HKG-180', 'các nút còn lại (spec QLPLYK_8: Sửa · Sao chép · Xóa)')],
      DON_PL], 'Positive'),

  t('HKG_PLQ_12', 'Phiếu Hoạt động, độc lập: Chạy phiếu · Sao chép · Sửa · Xóa', P, TD('PLQ_12'),
    [[TAO_PL('PLQ_12'), HT_OK],
      [NUT(TEN('PLQ_12')), NUT_CHI('Chạy phiếu · Sao chép · Sửa · Xóa', 'Xem kết quả') + ' (QLPLYK_8)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_13', 'Phiếu Hoạt động gắn phiên: không có Chạy phiếu ở lưới `/admin/votings/surveys`', P.concat([PRE_PHIEN]), TD('PLQ_13') + ' · phiên ' + W.TEN('PLQ_13', 'Phiên') + ' có phiếu ' + TEN('PLQ_13', 'Phiếu'),
    [[TAO_PHIEN('PLQ_13'), 'Phiên Công bố được tạo'],
      [PL_PHIEN('PLQ_13'), 'Phiếu tạo ở trạng thái Hoạt động'],
      [MO_PL + ' → ' + NUT(TEN('PLQ_13', 'Phiếu')), 'Chép các nút đang có. Phép đo «không có Chạy phiếu» (QLPLYK_230) kiểm ở HKG_PLP_44 (có đối chứng phiếu độc lập) — không chấm lại ở đây'],
      DON_PL_PHIEN], 'Negative'),

  t('HKG_PLQ_14', 'Phiếu Đang biểu quyết: Xem kết quả · Sao chép · Sửa · Xóa; không có Chạy phiếu', PG, TD('PLQ_14'),
    [[PL_DANG('PLQ_14').join(' → '), 'Toast «Chạy phiếu thành công», trạng thái «Đang biểu quyết»'],
      [NUT(TEN('PLQ_14')), NUT_CHI('Xem kết quả · Sao chép · Sửa · Xóa', 'Chạy phiếu') + ' (QLPLYK_231)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_15', 'Phiếu Kết thúc: Xem kết quả · Xem · Sao chép · Xóa; không có Sửa', PG, TD('PLQ_15'),
    [[PL_KT('PLQ_15').join(' → '), 'Trạng thái «Kết thúc»'],
      [NUT(TEN('PLQ_15')), NUT_CHI('Xem kết quả · Xem · Sao chép · Xóa', 'Sửa, Chạy phiếu') + ' (QLPLYK_216)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_16', 'Phiếu Đã công bố: Xem kết quả · Xem · Sao chép · Xóa; không có Sửa', PG, TD('PLQ_16'),
    [[PL_CB('PLQ_16').join(' → '), 'Trạng thái «Đã công bố» (D-28)'],
      [NUT(TEN('PLQ_16')), NUT_CHI('Xem kết quả · Xem · Sao chép · Xóa', 'Sửa') + ' (QLPLYK_217; D-10)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_17', 'chu_tri là người điều hành phiếu Hoạt động độc lập do admin_A tạo: ghi nhận nút ở lưới của chu_tri (spec: Xem chi tiết · Chạy · Sao chép)', P, TD('PLQ_17', ' (điều hành = QA-AUTOTEST Chủ trì)'),
    [[TAO_PL('PLQ_17'), HT_OK],
      [DANG_KHAC('chu_tri') + ' → ' + NUT(TEN('PLQ_17')), GHI('Q-HKG-180', 'nút người điều hành thấy (Observed KS: chỉ «Xem»; spec QLPLYK_6: Xem chi tiết · Chạy · Sao chép)') + '; khác spec → ' + SPEC_MM],
      DON_PL], 'Positive'),

  t('HKG_PLQ_18', 'Icon Xem → màn chi tiết chỉ đọc, đủ thông tin, không ô nào sửa được; mở ngay không cần tải lại trang', PG, TD('PLQ_18', ' · Vấn đề 1 Chọn 1, phương án ' + PA(1) + ', ' + PA(2)),
    [[PL_KT('PLQ_18', '', { them: 'Vấn đề 1 đổi radio «Chọn 1 phương án», phương án ' + PA(1) + ', ' + PA(2) }).join(' → '), 'Trạng thái «Kết thúc»'],
      [TIM_PL(TEN('PLQ_18')) + ' → icon «Xem» (lần đầu, không F5)', 'Mở ngay màn / modal chi tiết (QLPLYK_44, #5485, #4550); không cần tải lại trang'],
      ['Đọc nội dung', 'Có Tiêu đề, thời gian, Người điều hành = QA-AUTOTEST Chủ trì, người biểu quyết = QA-AUTOTEST Thành viên, Vấn đề 1 + 2 phương án'],
      ['Bấm thử vào ô Tiêu đề và phương án, gõ «x»', 'Không ô nào sửa được; không có nút Lưu / Hoàn thành'],
      'Đóng màn chi tiết', DON_PL], 'Positive'),

  // ───────── UC-03 Tìm kiếm & lọc ─────────
  t('HKG_PLQ_19', 'Tìm tiêu đề đầy đủ + Enter → đúng phiếu; ghi nhận nhãn dán «Tiêu đề: …» / «Bỏ chọn tất cả»', P, TD('PLQ_19', ' A, ' + TEN('PLQ_19', 'B')),
    [[TAO_PL('PLQ_19', 'A'), HT_OK], [TAO_PL('PLQ_19', 'B'), HT_OK],
      [TIM_PL(TEN('PLQ_19', 'A')), 'Đúng 1 dòng A (QLPLYK_10)'],
      ['Đọc vùng trên lưới', GN('có nhãn «Tiêu đề: …» và «Bỏ chọn tất cả» như spec UI cũ không')],
      DON_PL], 'Happy path'),

  t('HKG_PLQ_20', 'Tìm chuỗi con «<RUN_ID>» → mọi phiếu chứa chuỗi', P, TD('PLQ_20', ' A, ' + TEN('PLQ_20', 'B')),
    [[TAO_PL('PLQ_20', 'A'), HT_OK], [TAO_PL('PLQ_20', 'B'), HT_OK],
      [TIM_PL('`PLQ_20 <RUN_ID>`'), 'Có A và B; mọi dòng chứa «PLQ_20 <RUN_ID>» (QLPLYK_11)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_21', 'Tìm tiêu đề không tồn tại → trống, không lỗi; ghi chữ thật', P_PL, 'Từ khóa `QA-KHONG-TON-TAI-<RUN_ID>` — không tạo dữ liệu',
    [[TIM_PL('`QA-KHONG-TON-TAI-<RUN_ID>`'), 'Lưới 0 dòng, không 5xx; ' + GHI('Q-HKG-173', 'chữ trạng thái trống (spec QLPLYK_12 «Không có dữ liệu nào để hiển thị»)')],
      ['Xóa từ khóa → Enter', 'Lưới hiện lại; không có dữ liệu để dọn']], 'Negative'),

  t('HKG_PLQ_22', 'Xóa từ khóa (X ở ô hoặc ở nhãn) → về danh sách theo điều kiện còn lại', P, TD('PLQ_22', ' A (Hoạt động), ' + TEN('PLQ_22', 'B') + ' (Bản nháp)'),
    [[TAO_PL('PLQ_22', 'A'), HT_OK], [NHAP_PL('PLQ_22', 'B'), 'B ở Bản nháp'],
      LOC_TT('Hoạt động') + ' → ' + TIM_PL(TEN('PLQ_22', 'A')),
      ['Bấm X (icon xóa) trong ô tìm', 'Ô tìm trống; lưới vẫn lọc «Hoạt động»: có A, không có B (QLPLYK_13, QLPLYK_14)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_23', 'Từ khóa «%», «_», «</td>» → không lỗi, không trả toàn bộ, hiện dạng text', P, TD('PLQ_23'),
    [[TAO_PL('PLQ_23'), HT_OK],
      [TIM_PL('`%`'), 'Không 5xx; ' + GHI('Q-HKG-85', 'trả gì (toàn bộ hay chỉ phiếu có «%»)')],
      [TIM_PL('`_`'), 'Như trên'],
      [TIM_PL('`</td>`'), 'Lưới không vỡ, ô tìm hiện nguyên văn'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_24', 'Lọc Trạng thái «Đang biểu quyết» → chỉ phiếu đang biểu quyết; thêm «Hoạt động» → hợp hai trạng thái', PG, TD('PLQ_24', ' A (Hoạt động), ' + TEN('PLQ_24', 'B') + ' (Đang biểu quyết), ' + TEN('PLQ_24', 'C') + ' (Bản nháp)'),
    [[TAO_PL('PLQ_24', 'A'), HT_OK], [PL_DANG('PLQ_24', 'B').join(' → '), 'B Đang biểu quyết'], [NHAP_PL('PLQ_24', 'C'), 'C Bản nháp'],
      [TIM_PL('`PLQ_24 <RUN_ID>`') + ' → ' + LOC_TT('Đang biểu quyết'), 'Chỉ B (QLPLYK_25)'],
      ['Ô «Trạng thái» chọn thêm «Hoạt động»', 'A và B; không có C — ' + CHUA_KS('lọc nhiều lựa chọn')],
      DON_PL], 'Positive'),

  t('HKG_PLQ_25', 'Danh sách lọc Trạng thái đủ trạng thái phiếu — ghi chữ thật', P_PL, 'Không tạo dữ liệu',
    [['Mở ô lọc «Trạng thái»; chép mọi lựa chọn theo thứ tự', 'Có đủ 5 trạng thái theo D-10 / D-28: «Bản nháp», «Hoạt động», «Đang biểu quyết», «Kết thúc» (hoặc «Đã kết thúc», D-10), «Đã công bố» (D-28: «Đã công bố» = Công bố). Thiếu trạng thái → Failed'],
      ['Đóng ô lọc', 'Không có dữ liệu để dọn']], 'UI'),

  t('HKG_PLQ_26', 'Tìm kiếm nâng cao: Người tạo = admin_A → chỉ phiếu admin_A tạo', P, TD('PLQ_26'),
    [[TAO_PL('PLQ_26'), HT_OK],
      [NC, 'Có ô Người tạo'],
      ['Ô Người tạo chọn admin_A → áp dụng', 'Có ' + TEN('PLQ_26') + '; mọi dòng Người tạo = admin_A (QLPLYK_20)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_27', 'Người tạo gõ tên không có → báo không có dữ liệu', P_PL, 'Từ khóa `QA-KHONG-CO-<RUN_ID>` — không tạo dữ liệu',
    [NC,
      ['Ô Người tạo gõ `QA-KHONG-CO-<RUN_ID>`', 'Danh sách gợi ý trống / «Không có dữ liệu» (QLPLYK_21) — chép chữ'],
      ['Xóa bộ lọc', 'Không có dữ liệu để dọn']], 'Negative'),

  t('HKG_PLQ_28', 'Nơi sử dụng «Độc lập» / theo tên phiên → đúng phiếu; ghi nhận kiểu control', P.concat([PRE_PHIEN]), TD('PLQ_28', ' (độc lập) · phiên ' + W.TEN('PLQ_28', 'Phiên') + ' có phiếu ' + TEN('PLQ_28', 'Phiếu')),
    [[TAO_PL('PLQ_28'), HT_OK], [TAO_PHIEN('PLQ_28'), 'Phiên Công bố được tạo'], [PL_PHIEN('PLQ_28'), 'Phiếu gắn phiên tạo'],
      [MO_PL + ' → ' + NC + ' → ' + TIM_PL('`PLQ_28 <RUN_ID>`'), 'Thấy 2 dòng'],
      ['Ô Nơi sử dụng chọn / gõ «Độc lập»', 'Chỉ ' + TEN('PLQ_28') + ' (QLPLYK_29); ' + GN('kiểu control: ô chọn hay ô gõ')],
      ['Ô Nơi sử dụng chọn / gõ tên phiên `QA-AUTOTEST PLQ_28 <RUN_ID> Phiên`', 'Chỉ ' + TEN('PLQ_28', 'Phiếu') + ' (QLPLYK_30)'],
      DON_PL_PHIEN], 'Positive'),

  t('HKG_PLQ_29', 'Ngày tạo Từ = Đến = hôm nay → có phiếu vừa tạo; khoảng không có phiếu → trống', P, TD('PLQ_29'),
    [[TAO_PL('PLQ_29'), HT_OK],
      NC + ' → ' + TIM_PL(TEN('PLQ_29')),
      ['Ngày tạo «Từ» = hôm nay, «Đến» = hôm nay → áp dụng', 'Có dòng (QLPLYK_34)'],
      ['«Từ» = «Đến» = hôm qua', 'Không có dòng (QLPLYK_35)'],
      DON_PL], 'Boundary'),

  t('HKG_PLQ_30', 'Ngày tạo Từ > Đến → ghi nhận chặn hay báo', P_PL, 'Không tạo dữ liệu',
    [NC,
      ['«Từ» = ngày mai, «Đến» = hôm nay', GN('lịch chặn chọn / báo lỗi / trả 0 dòng')],
      ['Xóa bộ lọc', 'Không có dữ liệu để dọn']], 'Boundary'),

  t('HKG_PLQ_31', 'Kết hợp Tiêu đề + Trạng thái + Nơi sử dụng + Ngày tạo → giao các điều kiện', P, TD('PLQ_31', ' A (Hoạt động), ' + TEN('PLQ_31', 'B') + ' (Bản nháp)'),
    [[TAO_PL('PLQ_31', 'A'), HT_OK], [NHAP_PL('PLQ_31', 'B'), 'B Bản nháp'],
      [NC + ' → ' + TIM_PL('`PLQ_31 <RUN_ID>`') + ' → ' + LOC_TT('Hoạt động') + ' → Nơi sử dụng «Độc lập» → Ngày tạo Từ = Đến = hôm nay', 'Chỉ A (QLPLYK_39)'],
      ['Đổi Trạng thái sang «Bản nháp»', 'Chỉ B'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_32', 'Xóa bộ lọc → về toàn bộ danh sách được xem', P, TD('PLQ_32'),
    [[TAO_PL('PLQ_32'), HT_OK],
      'Bấm «Làm mới», ghi số tổng ở phân trang (vd «1-10 / N»)',
      NC + ' → ' + TIM_PL(TEN('PLQ_32')) + ' → ' + LOC_TT('Hoạt động'),
      ['Bấm «Xóa bộ lọc»', 'Mọi ô lọc trống; tổng về N như bước 2 (QLPLYK_17, QLPLYK_40)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_33', 'F5 / đăng xuất rồi vào lại → ghi nhận giữ bộ lọc và từ khóa', P, TD('PLQ_33'),
    [[TAO_PL('PLQ_33'), HT_OK],
      TIM_PL(TEN('PLQ_33')) + ' → ' + LOC_TT('Hoạt động'),
      ['Nhấn F5', GHI('Q-HKG-55', 'giữ từ khóa và lọc không (spec QLPLYK_42 giữ)')],
      ['Đăng xuất, đăng nhập lại `admin_A` → ' + MO_PL, GHI('Q-HKG-55', 'giữ không (spec QLPLYK_43)')],
      DON_PL], 'UI'),

  t('HKG_PLQ_34', 'Đổi số dòng mỗi trang → đúng số dòng, số trang; chuyển trang đúng dữ liệu', P, TD('PLQ_34', ' 01 … ' + TEN('PLQ_34', '11') + ' — 11 phiếu Bản nháp tự tạo (R-50)'),
    [['Tạo 11 phiếu: ' + NHAP_PL('PLQ_34', '01') + '; lặp với hậu tố 02 … 11', '11 phiếu ở «Bản nháp»'],
      [TIM_PL('`PLQ_34 <RUN_ID>`') + ' → chọn «10 / trang»', 'Đúng 10 dòng, phân trang 2 trang, tổng 11'],
      ['Bấm trang 2', 'Đúng 1 dòng, khác mọi dòng trang 1; ' + GHI('Q-HKG-72', 'thứ tự sắp xếp')],
      ['Chọn «20 / trang» (hoặc mức kế tiếp có)', 'Đủ 11 dòng trên 1 trang'],
      ['Đặt lại «10 / trang»', 'Về 10 dòng / trang'],
      DON_PL], 'UI'),

  // ───────── UC-04 Form tạo phiếu ─────────
  t('HKG_PLQ_35', 'Mặc định form «Tạo mới phiếu biểu quyết»: nhãn, công tắc, các ô, nút', P_PL, 'Form Thêm mới, không lưu',
    [[MO_TAO_PL, 'Tiêu đề form «Tạo mới phiếu biểu quyết», nhãn «Bản nháp» (Observed)'],
      ['Đọc phần đầu', 'Công tắc «Cho phép xem thông tin biểu quyết» — ghi trạng thái mặc định; ô «Mẫu phiếu» trống; «Tiêu đề *» trống, maxlength 256'],
      ['Đọc phần thời gian', '2 radio «Chọn thời gian biểu quyết» (ô giờ, phút) / «Chọn thời điểm kết thúc biểu quyết» (`DD/MM/YYYY HH:mm`) — ghi radio nào chọn sẵn, ô nào bị khóa (Observed §1.6: chưa radio nào chọn, cả 3 ô khóa); ô «Thời điểm kết thúc biểu quyết» trống'],
      ['Đọc khối «Thành phần tham gia»', 'Công tắc «Tự động đồng bộ từ nơi sử dụng» — ghi trạng thái mặc định; «Người điều hành *» trống, không có thẻ; «Cá nhân/Đơn vị/Nhóm biểu quyết *» trống, không có thẻ'],
      ['Đọc phần dưới', '«Tệp đính kèm»: «Thêm tài liệu», «Chưa có tệp nào.»; «Nội dung phiếu» + «Xóa nội dung phiếu», Vấn đề 1; nút «Lưu nháp», «Hoàn thành», «Hủy» (QLPLYK_48)'],
      [DONG_PL, 'Form đóng; không có dữ liệu để dọn']], 'UI'),

  t('HKG_PLQ_36', 'Tổng thể form phiếu: dấu * đúng trường bắt buộc, chính tả', P_PL, 'Form Thêm mới, không lưu',
    [MO_TAO_PL,
      ['Đọc nhãn có *', 'Có * ở Tiêu đề, Người điều hành, Cá nhân/Đơn vị/Nhóm biểu quyết, Loại biểu quyết, Nội dung biểu quyết'],
      ['Đọc mọi chữ', CHINH_TA + ' (QLPLYK_47)'],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'UI'),

  t('HKG_PLQ_37', 'Chọn mẫu `… MAU` → Nội dung phiếu = nội dung mẫu; sửa được sau khi chọn', P_MP.concat([GO]), TD('PLQ_37') + ' · mẫu ' + TEN('PLQ_37', 'MAU') + ' 2 vấn đề (Biểu quyết; Chọn 1 có ' + PA(1) + ', ' + PA(2) + ')',
    [[ 'Bấm «Thêm mới» → Tiêu đề = ' + TEN('PLQ_37', 'MAU') + ' → Vấn đề 1 «Biểu quyết» = ' + VD('PLQ_37', 1) + ' → «Thêm vấn đề» → Vấn đề 2 radio «Chọn 1 phương án» = ' + VD('PLQ_37', 2) + ', phương án ' + PA(1) + ', ' + PA(2) + ' → «Lưu»', 'Toast «Tạo mới mẫu phiếu biểu quyết thành công.»'],
      [MO_PL + ' → ' + MO_TAO_PL + ' → ô «Mẫu phiếu» chọn ' + TEN('PLQ_37', 'MAU'), 'Nội dung phiếu có 2 vấn đề đúng loại, nội dung, phương án như mẫu (QLPLYK_51)'],
      ['Sửa Vấn đề 1 Nội dung = `QA sửa sau chọn mẫu`', 'Ô nhận chữ'],
      ['Điền phần còn lại: ' + DIEN_PL('PLQ_37').split(' → Nội dung phiếu')[0] + ' → «Hoàn thành»', HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_37')), 'Vấn đề 1 = `QA sửa sau chọn mẫu`; Vấn đề 2 như mẫu'],
      DONG_PL, DON_PL_MP], 'Happy path'),

  t('HKG_PLQ_38', 'Dropdown «Mẫu phiếu» liệt kê cả mẫu và phiếu → ghi nhận cách phân biệt', P_MP.concat([GO]), TD('PLQ_38') + ' · mẫu ' + TEN('PLQ_38', 'MAU'),
    [[THEM_MAU('PLQ_38', 'MAU'), 'Toast tạo mẫu thành công'],
      [MO_PL + ' → ' + TAO_PL('PLQ_38'), HT_OK],
      [MO_TAO_PL + ' → mở ô «Mẫu phiếu», gõ `PLQ_38 <RUN_ID>`', 'Có cả ' + TEN('PLQ_38', 'MAU') + ' và ' + TEN('PLQ_38') + ' (Observed); ' + GN('cách phân biệt mẫu với phiếu (nhóm, nhãn, biểu tượng hay không phân biệt)')],
      DONG_PL, DON_PL_MP], 'UI'),

  t('HKG_PLQ_39', 'Gõ tên mẫu không có → báo không có dữ liệu', P_PL, 'Từ khóa `QA-KHONG-CO-<RUN_ID>` — không tạo dữ liệu',
    [MO_TAO_PL,
      ['Ô «Mẫu phiếu» gõ `QA-KHONG-CO-<RUN_ID>`', 'Danh sách trống / «Không có dữ liệu» (QLPLYK_52) — chép chữ'],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'Negative'),

  t('HKG_PLQ_40', 'Đã nhập nội dung tay rồi chọn mẫu → ghi nhận hỏi ghi đè không, nội dung tay mất hay giữ', P_MP.concat([GO]), 'Mẫu ' + TEN('PLQ_40', 'MAU') + ' · nội dung tay `QA nội dung tay PLQ_40` — form phiếu không lưu',
    [[THEM_MAU('PLQ_40', 'MAU'), 'Toast tạo mẫu thành công'],
      MO_PL + ' → ' + MO_TAO_PL + ' → Vấn đề 1 Nội dung biểu quyết = `QA nội dung tay PLQ_40`',
      ['Ô «Mẫu phiếu» chọn ' + TEN('PLQ_40', 'MAU'), GN('có hộp hỏi ghi đè không; nội dung tay bị thay, bị nối thêm hay giữ')],
      DONG_PL + ' (không lưu)', DON_PL_MP], 'Negative'),

  t('HKG_PLQ_41', '«Xóa nội dung phiếu» → nội dung về trống — ghi nhận có hộp xác nhận không', P_PL.concat([GO]), 'Form phiếu không lưu · 2 vấn đề nhập tay',
    [MO_TAO_PL + ' → Vấn đề 1 = ' + VD('PLQ_41', 1) + ' → «Thêm vấn đề» → Vấn đề 2 = ' + VD('PLQ_41', 2),
      ['Bấm «Xóa nội dung phiếu»', GN('có hộp xác nhận không') + '; có thì đồng ý'],
      ['Đọc khối Nội dung phiếu', 'Về trạng thái trống: còn 1 «Vấn đề 1» trống, hoặc không còn vấn đề — chép'],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'UI'),

  t('HKG_PLQ_42', 'Tiêu đề trống / chỉ khoảng trắng → Hoàn thành: lỗi «Tiêu đề không được bỏ trống», toast đúng chính tả', PN, TD('PLQ_42') + ' (không được tạo)',
    [MO_TAO_PL + ' → ' + TG(1, 0) + ' → ' + CHON(O_DH, CT) + ' → ' + CHON(O_BQ, TV) + ' → Vấn đề 1 = ' + VD('PLQ_42') + ' (Tiêu đề để trống)',
      [HT, 'Dưới Tiêu đề «Tiêu đề không được bỏ trống» (Observed); ' + LOI_TOAST + '; ' + KHONG_POST],
      ['Tiêu đề = 3 dấu cách → «Hoàn thành»', 'Bị chặn như trên (QLPLYK_54)'],
      [DONG_PL + ' → ' + TIM_PL('`PLQ_42 <RUN_ID>`'), '0 dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_43', 'Tiêu đề có khoảng trắng đầu / cuối → lưu đã cắt', P, TD('PLQ_43'),
    [[MO_TAO_PL + ' → ' + DU('PLQ_43').replace('Tiêu đề = ' + TEN('PLQ_43'), 'Tiêu đề = 2 dấu cách + `QA-AUTOTEST PLQ_43 <RUN_ID>` + 2 dấu cách') + ' → «Hoàn thành»', HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_43')) + '; Console đọc `.value` ô Tiêu đề', 'Không còn khoảng trắng đầu / cuối (QLPLYK_55)'],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_44', 'Tiêu đề 256 ký tự → lưu đủ; gõ ký tự 257 → ô giữ 256', P, TD('PLQ_44') + ' · Tiêu đề = ' + CHUOI(256),
    [MO_TAO_PL + ' → ' + DU('PLQ_44').replace('Tiêu đề = ' + TEN('PLQ_44'), 'dán Tiêu đề = ' + CHUOI(256)),
      ['Đặt con trỏ cuối Tiêu đề, gõ thêm «b»; Console đọc `.length`', '`.length` = 256 (maxlength 256 — Observed); ' + GHI('Q-HKG-168', 'có thông báo kèm không')],
      [HT, HT_OK],
      [DONG_PL + ' → ' + TIM_PL('`PLQ_44 <RUN_ID>`') + ' → Sửa; đọc `.length` Tiêu đề', '= 256 (QLPLYK_56)'],
      DONG_PL, DON_PL], 'Boundary'),

  t('HKG_PLQ_45', 'Tiêu đề trùng phiếu khác → ghi nhận chặn hay cho lưu', P, TD('PLQ_45'),
    [[TAO_PL('PLQ_45'), HT_OK],
      [MO_TAO_PL + ' → ' + DU('PLQ_45') + ' → «Hoàn thành»', GHI('Q-HKG-169', 'chặn trùng tiêu đề hay cho lưu')],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_45')), 'Đếm số dòng, chép'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_46', 'Công tắc «Cho phép xem thông tin biểu quyết»: Bật → lưu Bật; Tắt → lưu Tắt', P, TD('PLQ_46', ' Bật, ' + TEN('PLQ_46', 'Tắt')),
    [[MO_TAO_PL + ' → gạt «Cho phép xem thông tin biểu quyết» sang Bật → ' + DU('PLQ_46', 'Bật') + ' → «Hoàn thành»', HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_46', 'Bật')), 'Công tắc Bật (QLPLYK_49)'],
      [DONG_PL + ' → ' + MO_TAO_PL + ' → gạt công tắc sang Tắt → ' + DU('PLQ_46', 'Tắt') + ' → «Hoàn thành»', HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_46', 'Tắt')), 'Công tắc Tắt (QLPLYK_50); hiệu lực kiểm ở sheet «Phiếu - Biểu quyết & kết quả»'],
      DONG_PL, DON_PL], 'Positive'),

  // ───────── UC-05 Thời gian biểu quyết ─────────
  t('HKG_PLQ_47', '«Chọn thời gian biểu quyết» 1 giờ 0 phút → Hoàn thành → mở lại thấy 1 giờ 0 phút', P, TD('PLQ_47'),
    [[MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_47') + ' → ' + TG(1, 0) + ' → «Hoàn thành»', HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_47')), RADIO_TG + ' đang chọn; giờ = 1, phút = 0'],
      DONG_PL, DON_PL], 'Happy path'),

  t('HKG_PLQ_48', 'Gõ «a», «-», «1.5» vào ô giờ, phút → không nhận ký tự khác số', P_PL, 'Form phiếu không lưu',
    [MO_TAO_PL + ' → chọn ' + RADIO_TG,
      ['Ô giờ gõ lần lượt `a`, `-`, `1.5` (xóa ô giữa mỗi lần); đọc giá trị ô', 'Ô không nhận «a», «-»; «1.5» → ô chỉ còn số nguyên (1 hoặc 15) — chép (QLPLYK_57)'],
      ['Lặp với ô phút', 'Như trên'],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'Negative'),

  t('HKG_PLQ_49', 'Đổi radio: chọn thời điểm → ô giờ / phút khóa; chọn lại thời gian → ô thời điểm khóa; chỉ 1 radio được chọn', P_PL, 'Form phiếu không lưu',
    [MO_TAO_PL,
      ['Chọn ' + RADIO_TD, 'Ô giờ / phút bị khóa (disabled); ' + O_TD + ' mở (QLPLYK_58)'],
      ['Chọn ' + RADIO_TG, 'Ô thời điểm bị khóa (Observed `survey-datetime` disabled); ô giờ / phút mở; radio thời điểm bỏ chọn (QLPLYK_59)'],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'UI'),

  t('HKG_PLQ_50', 'Không chọn radio thời gian nào → Hoàn thành → ghi nhận chặn hay phiếu không giới hạn thời gian', P, TD('PLQ_50'),
    [MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_50') + ' (không bấm radio thời gian nào; nếu form chọn sẵn một radio thì ghi lại và để nguyên ô trống)',
      [HT, GHI('Q-HKG-175', 'bị chặn (chép lỗi) hay lưu được phiếu không giới hạn thời gian (QLPLYK_59 «hoặc để trống»)')],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_50')), 'Chép có dòng hay không'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_51', '0 giờ 0 phút → Hoàn thành → ghi nhận thông báo «…từ 1 đến 99999» (⚠0)', P.concat([PRE_00('Q-HKG-175')]), TD('PLQ_51') + ' (dự kiến không được tạo)',
    [MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_51') + ' → ' + TG(0, 0),
      [HT, GHI('Q-HKG-175', 'thông báo (Observed «Thời gian biểu quyết không hợp lệ, vui lòng nhập số từ 1 đến 99999») và có lưu không')],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_51')), 'Chép có dòng hay không'],
      DON_PL], 'Boundary'),

  t('HKG_PLQ_52', '0 giờ 1 phút → ghi nhận lưu được không (⚠0)', P.concat([PRE_00('Q-HKG-175')]), TD('PLQ_52'),
    [MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_52') + ' → ' + TG(0, 1),
      [HT, GHI('Q-HKG-175', 'lưu được hay báo lỗi; chép chữ')],
      [DONG_PL + ' (nếu còn mở) → ' + TIM_PL(TEN('PLQ_52')), 'Chép có dòng hay không'],
      DON_PL], 'Boundary'),

  t('HKG_PLQ_53', '99999 giờ → ghi nhận lưu được; 100000 giờ → ghi nhận báo lỗi (⚠0)', P.concat([PRE_00('Q-HKG-175')]), TD('PLQ_53', ' 99999, ' + TEN('PLQ_53', '100000')),
    [MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_53', '99999') + ' → ' + TG(99999, 0),
      [HT, GHI('Q-HKG-175', 'lưu được không')],
      DONG_PL + ' → ' + MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_53', '100000') + ' → ' + TG(100000, 0),
      ['Đọc giá trị ô giờ sau khi gõ', GN('ô có nhận đủ 6 chữ số không')],
      [HT, GHI('Q-HKG-175', 'chữ báo lỗi / có lưu không')],
      DONG_PL + ' → ' + TIM_PL('`PLQ_53 <RUN_ID>`') + ' → chép số dòng', DON_PL], 'Boundary'),

  t('HKG_PLQ_54', '0 giờ 60 phút, 0 giờ 75 phút → ghi nhận chặn hay quy đổi ra giờ (⚠0)', P.concat([PRE_00('Q-HKG-175')]), TD('PLQ_54', ' 60, ' + TEN('PLQ_54', '75')),
    [MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_54', '60') + ' → ' + TG(0, 60),
      [HT, GHI('Q-HKG-175', 'chặn, hay lưu và khi mở lại hiện 1 giờ 0 phút / 0 giờ 60 phút')],
      DONG_PL + ' → ' + MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_54', '75') + ' → ' + TG(0, 75),
      [HT, GHI('Q-HKG-175', 'như trên với 75 phút')],
      [DONG_PL + ' → mở lại từng phiếu đã lưu (nếu có), đọc giờ / phút', 'Chép giá trị'],
      DON_PL], 'Boundary'),

  t('HKG_PLQ_55', 'Chọn radio thời điểm mà để trống → lỗi «Thời điểm kết thúc biểu quyết không được để trống»', PN, TD('PLQ_55') + ' (không được tạo)',
    [MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_55') + ' → chọn ' + RADIO_TD + ' (để trống ô)',
      [HT, 'Dưới ô: «Thời điểm kết thúc biểu quyết không được để trống» (Observed); ' + KHONG_POST],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_55')), '0 dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_56', 'Chọn hôm nay +1 giờ từ lịch → lưu, mở lại đúng «DD/MM/YYYY HH:mm»', P, TD('PLQ_56') + ' · thời điểm = hôm nay, giờ hiện tại +1 giờ (làm tròn phút) — ghi giá trị đã chọn',
    [[MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_56') + ' → chọn ' + RADIO_TD + ' → mở lịch ở ' + O_TD + ' → chọn hôm nay, giờ = hiện tại +1 → OK', 'Ô hiện đúng dạng `DD/MM/YYYY HH:mm`'],
      [HT, HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_56')), RADIO_TD + ' đang chọn; ô thời điểm đúng giá trị đã chọn (QLPLYK_62)'],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_57', 'Lịch không cho chọn ngày quá khứ', P_PL, 'Form phiếu không lưu',
    [MO_TAO_PL + ' → chọn ' + RADIO_TD,
      ['Mở lịch ở ' + O_TD + '; bấm thử ngày hôm qua', 'Ngày hôm qua mờ, không chọn được (QLPLYK_62); chọn được → Failed'],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'Negative'),

  t('HKG_PLQ_58', 'Hôm nay, giờ nhỏ hơn hiện tại → báo «Thời điểm kết thúc không được nhỏ hơn thời điểm hiện tại. Vui lòng kiểm tra lại!»', P, TD('PLQ_58') + ' (không được tạo) · thời điểm = hôm nay, giờ hiện tại −1 giờ',
    [MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_58') + ' → chọn ' + RADIO_TD + ' → chọn hôm nay, giờ = hiện tại −1 (lịch không cho thì gõ tay `DD/MM/YYYY HH:mm`)',
      [HT, 'Báo «Thời điểm kết thúc không được nhỏ hơn thời điểm hiện tại. Vui lòng kiểm tra lại!» (QLPLYK_63); không lưu. Chữ khác → chép, ' + SPEC_MM],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_58')), '0 dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_59', 'Gõ tay sai định dạng «<ngày mai YYYY-MM-DD> 10:00» → ô đỏ hoặc bị xóa, không lưu', P, TD('PLQ_59') + ' (không được tạo)',
    [MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_59') + ' → chọn ' + RADIO_TD,
      ['Gõ tay `<ngày mai YYYY-MM-DD> 10:00` (vd hôm nay 08/10/2026 → `2026-10-09 10:00`) vào ô thời điểm → Tab', 'Ô đỏ hoặc bị xóa (QLPLYK_60, #3333); ' + GHI('Q-HKG-176', 'hành vi cụ thể')],
      [HT, 'Không lưu được với giá trị sai'],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_59')), '0 dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_60', 'Gõ ngày không tồn tại «32/12/2026 10:00», «29/02/2027 10:00» → ô về trống, báo lỗi khi lưu', P, TD('PLQ_60') + ' (không được tạo)',
    [MO_TAO_PL + ' → ' + DU_TRU_TG('PLQ_60') + ' → chọn ' + RADIO_TD,
      ['Gõ `32/12/2026 10:00` → Tab', 'Ô về trống (QLPLYK_61)'],
      ['Gõ `29/02/2027 10:00` → Tab', 'Ô về trống'],
      [HT, 'Lỗi «Thời điểm kết thúc biểu quyết không được để trống» hoặc lỗi định dạng; không lưu'],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_60')), '0 dòng'],
      DON_PL], 'Negative'),
];

module.exports = CASES;
