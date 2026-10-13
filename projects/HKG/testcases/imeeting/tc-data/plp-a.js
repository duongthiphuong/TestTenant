// Sheet «Phiếu trong phiên» — phần A: HKG_PLP_01…33 (UC-01 Tab Phiếu lấy ý kiến · UC-02 Chọn từ danh sách · UC-03 Tạo phiếu mới trong phiên · UC-04 Sửa / Sao chép / Xóa)
// Blueprint wave 5 §5 · D-27 (chấm theo D-04 mục 3) · nhãn theo khảo sát results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md §1.5
const W = require('./_w5');
const { t, DN_ADMIN, TD_MOI, GO, GHI, PRE_CB, CB, ND2, TIEU, TEN, TV, CT, TK, HT: HO_TRO, VD, CHON, O_DH, O_BQ,
  MO_PL, TIM_PL, TAO_PL, NHAP_PL, CHAY_PL, KT_PL, MO_PHIEN, PCT, GUI_BQ, DON_PL_PHIEN, GN, SPEC_MM, NHAN_KHAC } = W;
const S = require('./plp-chung');
const { H, PH, P, TD, MO_TAB, MO_TAB_AS, DIEN_DB, TAO_TAB, LUU_PHIEN, PL_P, DONG_FORM, VE_PL, NOI_SD, NGAN_KEO, MO_ND1, TD_ND } = S;

const PU = P.concat([S.PRE_UI]);
const TD_UI = 'Không tạo dữ liệu mới — dùng phiên chung ' + PH(S.UI_GOC) + ' của HKG_PLP_34';
const PRE_QUYEN = '- Cần tài khoản không có quyền Sửa phiếu và không phải người tạo. Chưa có tài khoản chia quyền (Q-HKG-167) → case Blocked, không Failed';

const CASES = [
  // ───────── UC-01 Tab Phiếu lấy ý kiến ở form phiên ─────────
  t('HKG_PLP_01', 'Tab «Phiếu lấy ý kiến» ở form «Cập nhật phiên họp»: ô Tìm kiếm, Tạo phiếu mới, Chọn từ danh sách phiếu, lưới đủ cột, Thêm phiếu lấy ý kiến', PU, TD_UI,
    [[MO_TAB(S.UI_GOC), 'Có ô «Tìm kiếm», nút «Tạo phiếu mới», «Chọn từ danh sách phiếu», «Thêm phiếu lấy ý kiến»; lưới cột Tiêu đề · Người tạo · Thời gian tạo · Trạng thái · Hành động; dòng ' + TEN(S.UI_GOC, 'P1') + ' có Sao chép · Chỉnh sửa · Xóa (PBQCHPH_2; Observed §1.6). ' + NHAN_KHAC],
      DONG_FORM, S.DON_UI], 'UI'),

  t('HKG_PLP_02', 'Tổng thể tab Phiếu lấy ý kiến: bố cục, chính tả', PU, TD_UI,
    [[MO_TAB(S.UI_GOC) + '; chụp toàn tab', 'Nhãn tiếng Việt có dấu, không lỗi chính tả, không chữ tràn / chồng (PBQCHPH_1). ' + SPEC_MM],
      DONG_FORM, S.DON_UI], 'UI'),

  t('HKG_PLP_03', 'Tìm trong tab: tiêu đề đầy đủ / chuỗi con / không tồn tại', P, TD('PLP_03', ' · 2 phiếu P1, P2'),
    [[S.DUNG_PH('PLP_03'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_03') + ' → ' + TAO_TAB('PLP_03', 'P1') + ' → ' + TAO_TAB('PLP_03', 'P2') + ' → ' + LUU_PHIEN, '2 phiếu ở lưới'],
      [MO_TAB('PLP_03') + ' → ô «Tìm kiếm» gõ ' + TEN('PLP_03', 'P1'), 'Chỉ dòng P1 (PBQCHPH_3)'],
      ['Xóa ô, gõ chuỗi con `PLP_03 <RUN_ID>`', 'Cả P1 và P2 (PBQCHPH_4)'],
      ['Xóa ô, gõ `QA-KHONG-CO-<RUN_ID>`', 'Lưới trống, không lỗi (PBQCHPH_5)'],
      DONG_FORM, DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_04', 'Form Tạo mới phiên (chưa lưu lần nào) → ghi nhận có tab Phiếu không, thêm phiếu trước khi lưu phiên được không', [DN_ADMIN, '- ' + MO_PHIEN, GO], TD_MOI + ' · phiên ' + PH('PLP_04') + ' (chỉ mở form, chưa lưu)',
    [['Bấm «Thêm mới» → form tạo phiên → tìm tab «Phiếu lấy ý kiến»', GN('có tab không (PBQCHPH_2)')],
      ['Có tab → «Tạo phiếu mới» → ' + DIEN_DB('PLP_04', 'P1') + ' → «Hoàn thành»', GN('cho tạo phiếu trước khi phiên có id không; chữ báo nếu bị chặn')],
      'Đóng form phiên không Lưu',
      [MO_PL + ' → ' + TIM_PL('`QA-AUTOTEST PLP_04 <RUN_ID>`'), GN('phiếu mồ côi có được tạo không (có → ghi Nơi sử dụng)')],
      DON_PL_PHIEN], 'UI'),

  t('HKG_PLP_05', 'Nội dung ND1 có khối phiếu riêng (tạo, chọn, tìm) tách với phiếu của phiên', P, TD_ND('PLP_05'),
    [[S.DUNG_PH('PLP_05', ND2()), 'Phiên «Công bố» có ND1, ND2'],
      [MO_ND1('PLP_05'), 'ND1 có khối phiếu riêng với «Tạo phiếu mới», «Chọn từ danh sách phiếu», ô tìm (PBQCHPH_108–112). ' + NHAN_KHAC],
      ['Ở khối phiếu ND1: «Tạo phiếu mới» → ' + DIEN_DB('PLP_05', 'ND1') + ' → «Hoàn thành» → đóng form phiếu → ' + LUU_PHIEN, 'Cập nhật phiên thành công'],
      [MO_TAB('PLP_05'), 'Lưới phiếu của phiên KHÔNG có ' + TEN('PLP_05', 'ND1')],
      [VE_PL + ' → ' + TIM_PL(TEN('PLP_05', 'ND1')), 'Cột Nơi sử dụng chứa tên phiên ' + PH('PLP_05') + ' và «ND1 QA» (Observed §1.6 dạng «Phiên họp / Nội dung») — chép nguyên văn'],
      DON_PL_PHIEN], 'Positive'),

  // ───────── UC-02 Chọn từ danh sách phiếu ─────────
  t('HKG_PLP_06', 'Ngăn kéo «Chọn từ danh sách phiếu»: ô Tìm kiếm, thẻ có ô tick, nút Xác nhận · Hủy', P, TD('PLP_06', ' · phiếu độc lập ' + TEN('PLP_06', 'DL')),
    [[S.TAO_DL('PLP_06', 'DL'), 'Phiếu độc lập Hoạt động'],
      [S.DUNG_PH('PLP_06'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_06') + ' → ' + NGAN_KEO, 'Ngăn kéo «Chọn từ danh sách phiếu»: ô Tìm kiếm; mỗi thẻ có ô tick, Tiêu đề, «Thời gian chỉnh sửa – Người tạo»; nút «Xác nhận», «Hủy» (Observed §1.6; spec PBQCHPH_7 ghi «Đóng» → ' + SPEC_MM + '). ' + NHAN_KHAC],
      ['Bấm «Hủy»', 'Ngăn kéo đóng'], DONG_FORM, DON_PL_PHIEN], 'UI'),

  t('HKG_PLP_07', 'Danh sách chọn: có phiếu Hoạt động độc lập; không có phiếu Đang biểu quyết, Kết thúc, đã gắn phiên khác; ghi nhận phiếu Bản nháp', P, TD('PLP_07', ' · phiếu độc lập HD (Hoạt động), NH (Bản nháp), DB (Đang biểu quyết), KT (Kết thúc); phiên thứ hai ' + TIEU('PLP_07', ' Phien2') + ' có phiếu G2'),
    [[S.TAO_DL('PLP_07', 'HD') + ' → ' + NHAP_PL('PLP_07', 'NH') + ' → ' + S.TAO_DL('PLP_07', 'DB') + ' → ' + CHAY_PL(TEN('PLP_07', 'DB')) + ' → ' + S.TAO_DL('PLP_07', 'KT') + ' → ' + CHAY_PL(TEN('PLP_07', 'KT')) + ' → ' + KT_PL(TEN('PLP_07', 'KT')), '4 phiếu đúng trạng thái'],
      [S.DUNG_PH('PLP_07', '', ' Phien2') + ' → ' + PL_P('PLP_07', 'G2', ' Phien2'), 'Phiên thứ hai có phiếu G2'],
      [S.DUNG_PH('PLP_07'), 'Phiên chính «Công bố»'],
      [MO_TAB('PLP_07') + ' → ' + NGAN_KEO + ' → ô Tìm kiếm gõ `PLP_07 <RUN_ID>`', 'Có HD (Observed); KHÔNG có DB, KT, G2 (PBQCHPH_11); ' + GHI('Q-HKG-183', 'NH (Bản nháp) có trong danh sách không')],
      ['Bấm «Hủy»', ''], DONG_FORM, DON_PL_PHIEN + ' Dọn cả phiên ' + TIEU('PLP_07', ' Phien2') + ' cùng cách'], 'Negative'),

  t('HKG_PLP_08', 'Tick phiếu độc lập → Xác nhận → Lưu phiên → `/admin/votings/surveys` Nơi sử dụng «Phiên họp: <tên>»', P, TD('PLP_08', ' · phiếu độc lập ' + TEN('PLP_08', 'DL')),
    [[S.TAO_DL('PLP_08', 'DL'), 'Phiếu độc lập, Nơi sử dụng «Độc lập»'],
      [S.DUNG_PH('PLP_08'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_08') + ' → ' + NGAN_KEO + ' → tick thẻ ' + TEN('PLP_08', 'DL') + ' → «Xác nhận»', 'Ngăn kéo đóng; DL hiện ở lưới tab (PBQCHPH_11)'],
      [LUU_PHIEN, 'Toast «Cập nhật phiên họp thành công»'],
      [VE_PL + ' → ' + TIM_PL(TEN('PLP_08', 'DL')), NOI_SD('PLP_08')],
      DON_PL_PHIEN], 'Happy path'),

  t('HKG_PLP_09', 'Bấm vào tiêu đề thẻ → ô tick được chọn', P, TD('PLP_09', ' · phiếu độc lập ' + TEN('PLP_09', 'DL')),
    [[S.TAO_DL('PLP_09', 'DL'), ''], [S.DUNG_PH('PLP_09'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_09') + ' → ' + NGAN_KEO + ' → bấm vào chữ tiêu đề thẻ ' + TEN('PLP_09', 'DL') + ' (không bấm ô tick)', 'Ô tick của thẻ được chọn (PBQCHPH_7)'],
      ['Bấm lại vào tiêu đề', 'Ô tick bỏ chọn'],
      ['Bấm «Hủy»', ''], DONG_FORM, DON_PL_PHIEN], 'UI'),

  t('HKG_PLP_10', 'Tick 2 phiếu → Xác nhận → cả 2 vào lưới', P, TD('PLP_10', ' · phiếu độc lập DL1, DL2'),
    [[S.TAO_DL('PLP_10', 'DL1') + ' → ' + S.TAO_DL('PLP_10', 'DL2'), '2 phiếu độc lập'],
      [S.DUNG_PH('PLP_10'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_10') + ' → ' + NGAN_KEO + ' → tick DL1 và DL2 → «Xác nhận»', GHI('Q-HKG-183', 'cho tick nhiều không') + '; tick được → cả 2 hiện ở lưới (PBQCHPH_11)'],
      [LUU_PHIEN + ' → ' + VE_PL + ' → ' + TIM_PL('`PLP_10 <RUN_ID> DL`'), 'Những phiếu đã vào lưới có Nơi sử dụng «Phiên họp: …»'],
      DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_11', 'Tìm trong ngăn kéo: tiêu đề đầy đủ / chuỗi con / không có', P, TD('PLP_11', ' · phiếu độc lập DL1, DL2'),
    [[S.TAO_DL('PLP_11', 'DL1') + ' → ' + S.TAO_DL('PLP_11', 'DL2'), ''], [S.DUNG_PH('PLP_11'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_11') + ' → ' + NGAN_KEO + ' → ô Tìm kiếm gõ ' + TEN('PLP_11', 'DL1'), 'Chỉ thẻ DL1 (PBQCHPH_8)'],
      ['Xóa ô, gõ `PLP_11 <RUN_ID>`', 'Thẻ DL1 và DL2 (PBQCHPH_9)'],
      ['Xóa ô, gõ `QA-KHONG-CO-<RUN_ID>`', 'Không thẻ nào, có chữ trống, không lỗi (PBQCHPH_10)'],
      ['Bấm «Hủy»', ''], DONG_FORM, DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_12', 'Tick → Hủy / X → không thêm phiếu nào', P, TD('PLP_12', ' · phiếu độc lập ' + TEN('PLP_12', 'DL')),
    [[S.TAO_DL('PLP_12', 'DL'), ''], [S.DUNG_PH('PLP_12'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_12') + ' → ' + NGAN_KEO + ' → tick DL → «Hủy»', 'Ngăn kéo đóng; lưới tab không có DL (PBQCHPH_12)'],
      [NGAN_KEO + ' → tick DL → bấm X góc ngăn kéo', 'Lưới tab không có DL (PBQCHPH_13)'],
      DONG_FORM, [VE_PL + ' → ' + TIM_PL(TEN('PLP_12', 'DL')), 'Nơi sử dụng «Độc lập»'],
      DON_PL_PHIEN], 'Negative'),

  t('HKG_PLP_13', 'Xác nhận phiếu nhưng đóng form phiên không Lưu → phiếu vẫn «Độc lập»', P, TD('PLP_13', ' · phiếu độc lập ' + TEN('PLP_13', 'DL')),
    [[S.TAO_DL('PLP_13', 'DL'), ''], [S.DUNG_PH('PLP_13'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_13') + ' → ' + NGAN_KEO + ' → tick DL → «Xác nhận»', 'DL hiện ở lưới tab'],
      ['Đóng form phiên bằng X / «Hủy» (không bấm Lưu); có hộp hỏi bỏ thay đổi thì chọn bỏ', ''],
      [VE_PL + ' → ' + TIM_PL(TEN('PLP_13', 'DL')), 'Nơi sử dụng vẫn «Độc lập» (PBQCHPH_11: Lưu phiên mới ghi)'],
      [MO_TAB('PLP_13'), 'Lưới tab không có DL'],
      DONG_FORM, DON_PL_PHIEN], 'Negative'),

  t('HKG_PLP_14', 'Chọn phiếu cho nội dung ND1 → Lưu phiên → Nơi sử dụng ghi ND1', P, TD_ND('PLP_14', ' · phiếu độc lập ' + TEN('PLP_14', 'DL')),
    [[S.TAO_DL('PLP_14', 'DL'), ''], [S.DUNG_PH('PLP_14', ND2()), 'Phiên «Công bố» có ND1, ND2'],
      [MO_ND1('PLP_14') + ' → ở khối phiếu ND1 bấm «Chọn từ danh sách phiếu» → tick DL → «Xác nhận»', 'DL hiện ở khối phiếu ND1 (PBQCHPH_118)'],
      [LUU_PHIEN + ' → ' + VE_PL + ' → ' + TIM_PL(TEN('PLP_14', 'DL')), 'Nơi sử dụng ghi phiên và ND1 (dạng «Phiên họp / Nội dung: ND1 …») — chép nguyên văn'],
      DON_PL_PHIEN], 'Positive'),

  // ───────── UC-03 Tạo phiếu mới trong phiên ─────────
  t('HKG_PLP_15', '«Tạo phiếu mới» và «Thêm phiếu lấy ý kiến» mở cùng form; công tắc đổi tên «Tự động đồng bộ từ Phiên họp»', PU, TD_UI,
    [[MO_TAB(S.UI_GOC) + ' → «Tạo phiếu mới»; chụp', 'Form «Tạo mới phiếu biểu quyết»; công tắc tên «Tự động đồng bộ từ Phiên họp» (PBQCHPH_15; Observed)'],
      ['Đóng form phiếu → «Thêm phiếu lấy ý kiến»; chụp', 'Cùng form, cùng trường với ảnh trước'],
      'Đóng form phiếu', DONG_FORM, S.DON_UI], 'UI'),

  t('HKG_PLP_16', 'Bật đồng bộ → Người điều hành = Chủ trì + Thư ký, biểu quyết = Thành viên + Hỗ trợ; Hoàn thành; Lưu phiên; lưới có phiếu Hoạt động', P, TD('PLP_16'),
    [[S.DUNG_PH('PLP_16'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_16') + ' → «Tạo phiếu mới» → Tiêu đề = ' + TEN('PLP_16', 'P1') + ' → bật «Tự động đồng bộ từ Phiên họp»', 'Người điều hành = ' + CT + ', ' + TK + '; «' + O_BQ + '» = ' + TV + ', ' + HO_TRO + ' (PBQCHPH_39; Observed). Spec QLPLYK_74 ghi Chủ trì, Thư ký vào «Người theo dõi» → ' + SPEC_MM],
      ['Radio «Chọn thời gian biểu quyết» 1 giờ 0 phút → Nội dung phiếu: Vấn đề 1 = ' + VD('PLP_16') + ' → «Hoàn thành»', 'Toast «Tạo phiếu biểu quyết thành công» (PBQCHPH_54)'],
      ['Đóng form phiếu → ' + LUU_PHIEN, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_TAB('PLP_16'), 'Dòng P1 trạng thái «Hoạt động» (D-27)'],
      DONG_FORM, DON_PL_PHIEN], 'Happy path'),

  t('HKG_PLP_17', 'Thành phần đồng bộ không xóa được (thẻ không có X)', PU, TD_UI,
    [[MO_TAB(S.UI_GOC) + ' → «Tạo phiếu mới» → bật «Tự động đồng bộ từ Phiên họp»', 'Thành phần được điền'],
      ['Soi thẻ ' + CT + ' ở «' + O_DH + '» và ' + TV + ' ở «' + O_BQ + '»; thử Backspace trong ô', 'Không có X trên thẻ; Backspace không gỡ được (PBQCHPH_39); gỡ được → Failed'],
      'Đóng form phiếu (không Hoàn thành)', DONG_FORM, S.DON_UI], 'Negative'),

  t('HKG_PLP_18', 'Người hỗ trợ nằm trong người biểu quyết khi đồng bộ — ghi nhận', PU, TD_UI,
    [[MO_TAB(S.UI_GOC) + ' → «Tạo phiếu mới» → bật «Tự động đồng bộ từ Phiên họp»', GHI('Q-HKG-178', HO_TRO + ' nằm ở «' + O_BQ + '» (Observed) hay chỗ khác')],
      'Đóng form phiếu (không Hoàn thành)', DONG_FORM, S.DON_UI], 'UI'),

  t('HKG_PLP_19', 'Thêm thành viên vào phiên sau khi tạo phiếu → người đó tự vào danh sách biểu quyết', P, TD('PLP_19', ' · thêm Người tham gia «QA-AUTOTEST Người ủy quyền» (`nguoi_uy_quyen`) sau khi tạo phiếu'),
    [[S.DUNG_PH('PLP_19'), 'Phiên «Công bố»'],
      [PL_P('PLP_19'), 'Phiếu P1 Hoạt động, đồng bộ bật'],
      [MO_PHIEN + ' → tìm ' + PH('PLP_19') + ' → Sửa → ô «Người tham gia» thêm «QA-AUTOTEST Người ủy quyền» → ' + LUU_PHIEN, 'Cập nhật phiên thành công'],
      [MO_TAB('PLP_19') + ' → ở dòng P1 bấm «Chỉnh sửa»', GHI('Q-HKG-178', '«' + O_BQ + '» có thêm «QA-AUTOTEST Người ủy quyền» không (QLPLYK_74 «tự động»)')],
      'Đóng form phiếu', DONG_FORM, DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_20', 'Bỏ Người hỗ trợ khỏi phiên → ghi nhận có bị gỡ khỏi danh sách biểu quyết', P, TD('PLP_20'),
    [[S.DUNG_PH('PLP_20'), 'Phiên «Công bố»'],
      [PL_P('PLP_20'), 'Phiếu P1 Hoạt động, biểu quyết có ' + HO_TRO],
      [MO_PHIEN + ' → tìm ' + PH('PLP_20') + ' → Sửa → ô «Người hỗ trợ» gỡ ' + HO_TRO + ' → ' + LUU_PHIEN, 'Cập nhật phiên thành công'],
      [MO_TAB('PLP_20') + ' → dòng P1 «Chỉnh sửa»', GHI('Q-HKG-178', HO_TRO + ' còn ở «' + O_BQ + '» không')],
      'Đóng form phiếu', DONG_FORM, DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_21', 'Tắt đồng bộ → thành phần đồng bộ bị gỡ, thêm tay được', P, TD('PLP_21'),
    [[S.DUNG_PH('PLP_21'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_21') + ' → «Tạo phiếu mới» → bật «Tự động đồng bộ từ Phiên họp»', 'Thành phần được điền'],
      ['Tắt công tắc', 'Thành phần đồng bộ bị gỡ khỏi 2 ô (PBQCHPH_39)'],
      ['Tiêu đề = ' + TEN('PLP_21', 'P1') + ' → 1 giờ 0 phút → ' + CHON(O_DH, CT) + ' → ' + CHON(O_BQ, TV) + ' → Vấn đề 1 = ' + VD('PLP_21') + ' → «Hoàn thành»', 'Thẻ thêm tay có X; toast «Tạo phiếu biểu quyết thành công»'],
      'Đóng form phiếu → ' + LUU_PHIEN, DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_22', 'Lưu nháp phiếu trong phiên: thành phần trống, Tắt đồng bộ → «Bản nháp»', P, TD('PLP_22'),
    [[S.DUNG_PH('PLP_22'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_22') + ' → «Tạo phiếu mới» → Tiêu đề = ' + TEN('PLP_22', 'P1') + ' → để Tắt đồng bộ, không chọn Người điều hành / người biểu quyết → «Lưu nháp»', GHI('Q-HKG-178', 'chặn hay cho lưu (PBQCHPH_55 cho; QLPLYK_64 chặn) — chép chữ báo')],
      ['Lưu được → đóng form phiếu → ' + LUU_PHIEN + ' → ' + MO_TAB('PLP_22'), 'Dòng P1 «Bản nháp» (khi đã lưu được)'],
      DONG_FORM, DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_23', 'Phiếu của ND1 bật đồng bộ → người biểu quyết = thành phần của ND1, không phải cả phiên', P.concat(['- Thành phần riêng của ND1 đặt ở tab Nội dung (chỉ Thành viên); không đặt được thành phần riêng cho nội dung → Blocked']), TD_ND('PLP_23', ' · ND1 chỉ có Thành viên'),
    [[S.DUNG_PH('PLP_23', ND2()), 'Phiên «Công bố» có ND1, ND2'],
      [MO_ND1('PLP_23') + ' → đặt thành phần ND1 chỉ ' + TV + ' → ' + LUU_PHIEN, ''],
      [MO_ND1('PLP_23') + ' → ở khối phiếu ND1 «Tạo phiếu mới» → bật «Tự động đồng bộ từ Phiên họp»', GHI('Q-HKG-154', '«' + O_BQ + '» chỉ ' + TV + ' (PBQCHPH_146) hay cả ' + HO_TRO)],
      'Đóng form phiếu', DONG_FORM, DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_24', 'Hủy form tạo phiếu → không thêm phiếu', P, TD('PLP_24'),
    [[S.DUNG_PH('PLP_24'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_24') + ' → «Tạo phiếu mới» → ' + DIEN_DB('PLP_24', 'P1') + ' → «Hủy»', 'Form phiếu đóng; lưới tab không có P1 (PBQCHPH_56)'],
      ['«Tạo phiếu mới» → Tiêu đề = ' + TEN('PLP_24', 'P2') + ' → bấm X góc form', 'Lưới không có P2 (PBQCHPH_57)'],
      [LUU_PHIEN + ' → ' + VE_PL + ' → ' + TIM_PL('`PLP_24 <RUN_ID>`'), 'Không có phiếu P1, P2'],
      DON_PL_PHIEN], 'Negative'),

  t('HKG_PLP_25', 'Hoàn thành khi trống → báo bắt buộc', PU, TD_UI,
    [[MO_TAB(S.UI_GOC) + ' → «Tạo phiếu mới» → để trống → «Hoàn thành»', 'Không tạo; lỗi dưới ô «Tiêu đề không được bỏ trống», «Người điều hành không được bỏ trống», «Người lấy biểu quyết không được bỏ trống» (Observed ở form độc lập; PBQCHPH_20, PBQCHPH_47). Từng trường kiểm đủ ở sheet «Phiếu - Danh sách & form» (R-13)'],
      'Đóng form phiếu', DONG_FORM, S.DON_UI], 'Negative'),

  // ───────── UC-04 Sửa / Sao chép / Xóa phiếu khỏi phiên ─────────
  t('HKG_PLP_26', 'Chỉnh sửa phiếu Hoạt động từ tab → đổi tiêu đề → Lưu phiên → lưới đổi', P, TD('PLP_26'),
    [[S.DUNG_PH('PLP_26'), 'Phiên «Công bố»'], [PL_P('PLP_26'), 'P1 Hoạt động'],
      [MO_TAB('PLP_26') + ' → dòng P1 «Chỉnh sửa» → Tiêu đề = ' + TEN('PLP_26', 'P1 Sua') + ' → lưu form phiếu (nút theo màn thật)', 'Lưu thành công (PBQCHPH_98)'],
      [LUU_PHIEN + ' → ' + MO_TAB('PLP_26'), 'Lưới hiện «P1 Sua» (PBQCHPH_99)'],
      DONG_FORM, DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_27', 'Phiếu Đang biểu quyết → Chỉnh sửa → modal giới hạn như phiếu độc lập', S.PD, TD('PLP_27'),
    [...S.DANG('PLP_27'),
      [MO_TAB_AS('admin_A', 'PLP_27') + ' → dòng P1 «Chỉnh sửa»', 'Form nhãn «Đang biểu quyết»; các trường bị khóa như phiếu độc lập Đang biểu quyết, chỉ «Lưu» / «Hủy» (PBQCHPH_101, QLPLYK_215) — chép trường còn sửa được'],
      'Đóng form phiếu', DONG_FORM, DON_PL_PHIEN], 'Negative'),

  t('HKG_PLP_28', 'Phiếu Kết thúc / Đã công bố → không có Chỉnh sửa', S.PD, TD('PLP_28', ' · phiếu P1 (Kết thúc), P2 (Đã công bố)'),
    [[S.DUNG_PH('PLP_28'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_28') + ' → ' + TAO_TAB('PLP_28', 'P1') + ' → ' + TAO_TAB('PLP_28', 'P2') + ' → ' + LUU_PHIEN, '2 phiếu Hoạt động'],
      [S.XN_('chu_tri', 'PLP_28') + ' → ' + S.CHAY_P('chu_tri', 'PLP_28', 'P1', true) + ' → ở dòng ' + TEN('PLP_28', 'P2') + ' bấm «Chạy phiếu»', '2 phiếu Đang biểu quyết'],
      ['Ở panel: dòng P1 «Đóng phiếu»; dòng P2 «Đóng phiếu» rồi «Công bố»', 'P1 Kết thúc, P2 Đã công bố'],
      [MO_TAB_AS('admin_A', 'PLP_28'), 'Dòng P1 và P2 không có «Chỉnh sửa» (PBQCHPH_102, PBQCHPH_103)'],
      DONG_FORM, DON_PL_PHIEN], 'Negative'),

  t('HKG_PLP_29', 'Sao chép phiếu trong tab → phiếu mới thuộc cùng phiên', P, TD('PLP_29'),
    [[S.DUNG_PH('PLP_29'), 'Phiên «Công bố»'], [PL_P('PLP_29'), 'P1 Hoạt động'],
      [MO_TAB('PLP_29') + ' → dòng P1 «Sao chép» (Observed §1.6; nhãn khác → làm theo nhãn thật, chép lại; không có nút sao chép → Blocked)', 'Mở form tạo phiếu, các trường chép từ P1 — chép nguyên văn tiêu đề gợi ý'],
      ['Tiêu đề = ' + TEN('PLP_29', 'P1 Sao') + ' → «Hoàn thành» → đóng form phiếu → ' + LUU_PHIEN, 'Thành công'],
      [MO_TAB('PLP_29'), 'Lưới tab có P1 và «P1 Sao»'],
      [DONG_FORM + ' → ' + VE_PL + ' → ' + TIM_PL(TEN('PLP_29', 'P1 Sao')), 'Nơi sử dụng «Phiên họp: …» cùng phiên'],
      DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_30', 'Xóa phiếu khỏi phiên → mất khỏi tab; ở `/admin/votings/surveys` phiếu còn, Nơi sử dụng «Độc lập»', P, TD('PLP_30'),
    [[S.DUNG_PH('PLP_30'), 'Phiên «Công bố»'], [PL_P('PLP_30'), 'P1 Hoạt động'],
      [MO_TAB('PLP_30') + ' → dòng P1 «Xóa»', 'Có hộp xác nhận (PBQCHPH_107) — chép chữ'],
      ['Xác nhận → ' + LUU_PHIEN, 'P1 mất khỏi lưới tab'],
      [VE_PL + ' → ' + TIM_PL(TEN('PLP_30', 'P1')), 'P1 còn; Nơi sử dụng «Độc lập» (PBQCHPH_107)'],
      DON_PL_PHIEN], 'Happy path'),

  t('HKG_PLP_31', 'Xóa phiếu Đang biểu quyết khỏi phiên → ghi nhận chặn hay cho gỡ', S.PD, TD('PLP_31'),
    [...S.DANG('PLP_31'),
      [MO_TAB_AS('admin_A', 'PLP_31') + ' → dòng P1 «Xóa» → xác nhận', GN('chặn hay cho gỡ; chữ báo (độc lập Observed «Phiếu đang biểu quyết. Vui lòng thử lại khi phiếu đã kết thúc»; QLPLYK_228)')],
      [LUU_PHIEN + ' → ' + VE_PL + ' → ' + TIM_PL(TEN('PLP_31', 'P1')), 'Ghi trạng thái và Nơi sử dụng của P1'],
      DON_PL_PHIEN], 'Negative'),

  t('HKG_PLP_32', 'Xóa phiếu khỏi ND1 → «Độc lập»', P, TD_ND('PLP_32'),
    [[S.DUNG_PH('PLP_32', ND2()), 'Phiên «Công bố» có ND1, ND2'],
      [MO_ND1('PLP_32') + ' → khối phiếu ND1 «Tạo phiếu mới» → ' + DIEN_DB('PLP_32', 'ND1') + ' → «Hoàn thành» → đóng form phiếu → ' + LUU_PHIEN, 'Phiếu ND1 tạo'],
      [MO_ND1('PLP_32') + ' → dòng ND1 «Xóa» → xác nhận → ' + LUU_PHIEN, 'Phiếu mất khỏi khối ND1'],
      [VE_PL + ' → ' + TIM_PL(TEN('PLP_32', 'ND1')), 'Phiếu còn, Nơi sử dụng «Độc lập» (PBQCHPH_214)'],
      DON_PL_PHIEN], 'Positive'),

  t('HKG_PLP_33', 'Người không có quyền sửa phiếu và không phải người tạo → không có Chỉnh sửa trong tab', P.concat([PRE_QUYEN]), TD('PLP_33'),
    [[S.DUNG_PH('PLP_33'), 'Phiên «Công bố»'], [PL_P('PLP_33'), 'P1 do admin_A tạo'],
      [MO_TAB_AS('<tài khoản không quyền Sửa phiếu>', 'PLP_33'), 'Dòng P1 không có «Chỉnh sửa» (PBQCHPH_106)'],
      DONG_FORM, DON_PL_PHIEN], 'Negative'),
];

module.exports = CASES;
