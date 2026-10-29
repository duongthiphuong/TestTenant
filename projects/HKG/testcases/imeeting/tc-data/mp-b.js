// Sheet «Mẫu phiếu» — phần B: HKG_MP_47…89 (UC-05 Lưu/Hủy · UC-06 Sửa · UC-07 Sao chép · UC-08 Xóa · UC-09 Dropdown ở form phiếu · UC-10 An toàn thông tin)
// Blueprint wave 5 §2 · nhãn theo khảo sát results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md
const W = require('./_w5');
const { t, DN, DN_ADMIN, TD_MOI, LANE_SEC, GO, GHI, TEN, MO_MP, P_MP, TIM_MP, VD, PA, THEM_MAU, LUU_MAU_OK, SUA_MAU, XOA_MAU, DON_MP,
  MO_PL, TIM_PL, NHAP_PL, MO_TAO_PL, DONG_PL, DON_PL_MP, BEARER, LAY_MAU_REQ, PHAT_LAI, KV_403, GN, SPEC_MM, XSS, XSS2,
  XOA_MAU_OK, NET, NHAN_KHAC } = W;

const P = P_MP.concat([GO]);
const PN = P.concat([NET]);
const LOI_TD = 'Lỗi bắt buộc dưới ô Tiêu đề, không lưu; ' + GHI('Q-HKG-173', 'chữ lỗi — Observed «Tiêu đề của mẫu không được để trống» chỉ ở Thêm mới, spec form Sửa / Sao chép «Tiêu đề không được để trống»');
const TD = (m, them = '') => TD_MOI + ' · mẫu ' + TEN(m) + them;
const LOAI = (l) => 'ở Vấn đề đang sửa chọn radio «' + l + '»';
const MO_THEM = 'Bấm «Thêm mới» → modal «Tạo mới mẫu phiếu biểu quyết»';
const LUU = 'Bấm «Lưu»';
const MO_LAI = (m, hau = '') => SUA_MAU(m, hau) + ' (mở lại để đọc giá trị đã lưu)';
const HUY_FORM = 'Bấm «Hủy» đóng modal';
const LUU_SUA_OK = 'Toast cập nhật thành công — ' + GHI('Q-HKG-173', 'chữ toast (spec MPLYK_68 «Cập nhật mẫu phiếu thành công»)') + '; modal đóng';
const SAO = (m, hau = '') => TIM_MP(TEN(m, hau)) + ' → ở dòng đó bấm icon «Sao chép» → modal «Tạo mới mẫu phiếu biểu quyết» (Observed)';
const MAU_CHON = (m, hau = '') => 'mẫu ' + TEN(m, hau);
const DD_MAU = 'ô «Mẫu phiếu» ở đầu form';
const TICK = (ten) => 'tick ô đầu dòng ' + ten;
const XOA_CHON = 'Bấm «Xóa mẫu phiếu đã chọn»';
const PRE_PL = (goc) => '- Bước dựng phiếu ở `/admin/votings/surveys` dùng form «Tạo mới phiếu biểu quyết» (Observed KS 2026-10-08). Đã chạy ' + goc + ' PASS; case gốc Failed / Blocked → case này Blocked, không Failed (R-55)';

const CASES = [
  // ───────── UC-05 Lưu / Hủy thêm mới ─────────
  t('HKG_MP_47', 'Tiêu đề + 2 vấn đề (Biểu quyết; Chọn 1 có 2 phương án), Mô tả trống → Lưu: toast thành công, modal đóng, dòng mới ở lưới; mở Sửa đúng nội dung', PN, TD('MP_47') + ' · Vấn đề 2 phương án ' + PA(1) + ', ' + PA(2),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_47') + ' → Vấn đề 1 giữ «Biểu quyết», Nội dung biểu quyết = ' + VD('MP_47', 1),
      '«Thêm vấn đề» → Vấn đề 2: ' + LOAI('Chọn 1 phương án') + ', Nội dung biểu quyết = ' + VD('MP_47', 2) + ', phương án ' + PA(1) + ', ' + PA(2),
      [LUU, 'Toast «Tạo mới mẫu phiếu biểu quyết thành công.»; F12 › Network `POST /api/voting` 200 (Observed); modal đóng'],
      [TIM_MP(TEN('MP_47')), 'Đúng 1 dòng, Người tạo = admin_A'],
      [MO_LAI('MP_47'), 'Tiêu đề đúng; Mô tả trống; Vấn đề 1 «Biểu quyết» + ' + VD('MP_47', 1) + '; Vấn đề 2 «Chọn 1 phương án» + ' + VD('MP_47', 2) + ' + 2 phương án đúng thứ tự'],
      HUY_FORM, DON_MP], 'Happy path'),

  t('HKG_MP_48', 'Đủ Tiêu đề + Mô tả + 3 vấn đề 3 loại → Lưu, mở Sửa thấy Mô tả và đủ 3 vấn đề', P, TD('MP_48') + ' · Mô tả `QA mô tả MP_48`',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_48') + ' → Mô tả = `QA mô tả MP_48` → Vấn đề 1 «Biểu quyết» = ' + VD('MP_48', 1),
      '«Thêm vấn đề» → Vấn đề 2 ' + LOAI('Chọn 1 phương án') + ' = ' + VD('MP_48', 2) + ', phương án ' + PA(1) + ', ' + PA(2),
      '«Thêm vấn đề» → Vấn đề 3 ' + LOAI('Chọn nhiều phương án') + ' = ' + VD('MP_48', 3) + ', phương án ' + PA(1) + ', ' + PA(2),
      [LUU, LUU_MAU_OK],
      [MO_LAI('MP_48'), 'Mô tả = `QA mô tả MP_48`; đủ 3 vấn đề đúng loại, nội dung, phương án (MPLYK_26)'],
      HUY_FORM, DON_MP], 'Positive'),

  t('HKG_MP_49', 'Tạo 3 mẫu liên tiếp (mở Thêm mới ngay sau khi lưu) → cả 3 lưu được, form mới không giữ dữ liệu cũ', P, TD('MP_49', ' 1, 2, 3'),
    [[THEM_MAU('MP_49', '1'), LUU_MAU_OK],
      ['Ngay sau toast bấm «Thêm mới»; đọc các ô', 'Tiêu đề, Mô tả trống; chỉ có Vấn đề 1 trống (không giữ dữ liệu mẫu 1)'],
      [HUY_FORM + ' → ' + THEM_MAU('MP_49', '2'), LUU_MAU_OK + ' (không báo lỗi — #3322)'],
      [THEM_MAU('MP_49', '3'), LUU_MAU_OK],
      [TIM_MP('`MP_49 <RUN_ID>`'), 'Đủ 3 dòng 1, 2, 3'],
      DON_MP], 'Positive'),

  t('HKG_MP_50', 'Bấm Lưu 2 lần thật nhanh → chỉ 1 mẫu được tạo', P, TD('MP_50'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_50') + ' → Nội dung biểu quyết = ' + VD('MP_50'),
      ['F12 › Network mở; double-click nút «Lưu»', 'Nút mờ / khóa sau lần bấm đầu, hoặc lần 2 bị 403 trùng tiêu đề; ghi số request `POST /api/voting` và mã HTTP từng cái'],
      [TIM_MP(TEN('MP_50')), 'Đúng 1 dòng; 2 dòng → Failed'],
      DON_MP], 'Negative'),

  t('HKG_MP_51', 'Nhập dở → Hủy → modal đóng, không thêm mẫu', PN, TD('MP_51') + ' (không được tạo)',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_51') + ' → Nội dung biểu quyết = ' + VD('MP_51'),
      ['Bấm «Hủy»', 'Modal đóng (MPLYK_27); không có `POST /api/voting`'],
      [TIM_MP(TEN('MP_51')), '0 dòng'],
      DON_MP], 'Negative'),

  t('HKG_MP_52', 'Nhập dở → X → phải hỏi xác nhận; đồng ý đóng thì không thêm mẫu', P, TD('MP_52') + ' (không được tạo)',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_52') + ' → Nội dung biểu quyết = ' + VD('MP_52'),
      ['Bấm X góc phải modal', 'Có hộp hỏi bỏ thay đổi (D-97 / Q-HKG-68 / L-77); không hỏi → Failed. Đồng ý đóng'],
      [TIM_MP(TEN('MP_52')), '0 dòng (MPLYK_28)'],
      DON_MP], 'Negative'),

  t('HKG_MP_53', 'Nhập dở → Esc / bấm ra ngoài modal → phải hỏi xác nhận; không mất dữ liệu im lặng', P, TD('MP_53') + ' (không được tạo)',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_53') + ' → Nội dung biểu quyết = ' + VD('MP_53'),
      ['Nhấn Esc', 'Có hộp hỏi bỏ thay đổi (D-97 / Q-HKG-68 / L-77#8443). Không hỏi mà đóng mất dữ liệu → Failed'],
      ['Nếu còn mở: bấm vùng tối ngoài modal', 'Cũng phải hỏi xác nhận; đồng ý đóng thì không tạo mẫu'],
      [HUY_FORM + ' (nếu còn mở) → ' + TIM_MP(TEN('MP_53')), '0 dòng'],
      DON_MP], 'UI'),

  // ───────── UC-06 Sửa mẫu phiếu ─────────
  t('HKG_MP_54', 'Sửa → modal «Cập nhật mẫu phiếu biểu quyết» điền sẵn Tiêu đề, Mô tả, đủ vấn đề / loại / phương án như lúc lưu', P, TD('MP_54') + ' · Mô tả `QA mô tả MP_54`',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_54') + ' → Mô tả = `QA mô tả MP_54` → Vấn đề 1 «Biểu quyết» = ' + VD('MP_54', 1) + ' → «Thêm vấn đề» → Vấn đề 2 ' + LOAI('Chọn 1 phương án') + ' = ' + VD('MP_54', 2) + ', phương án ' + PA(1) + ', ' + PA(2) + ' → «Lưu»',
      [SUA_MAU('MP_54'), 'Tiêu đề modal «Cập nhật mẫu phiếu biểu quyết», URL có `?votingId=` (Observed); Tiêu đề, Mô tả, 2 vấn đề, loại, phương án khớp lúc tạo (MPLYK_53)'],
      HUY_FORM, DON_MP], 'Positive'),

  t('HKG_MP_55', 'Sửa tiêu đề + thêm vấn đề Chọn nhiều → Lưu: toast thành công, lưới đổi tiêu đề, Thời gian sửa cập nhật', P, TD('MP_55') + ' → đổi thành ' + TEN('MP_55', 'Sửa'),
    [[THEM_MAU('MP_55'), LUU_MAU_OK],
      'Ghi cột Thời gian sửa của dòng (trước sửa); chờ đồng hồ máy sang phút mới (cột chỉ hiện tới phút) rồi mới làm bước sau',
      SUA_MAU('MP_55') + ' → Tiêu đề = ' + TEN('MP_55', 'Sửa') + ' → «Thêm vấn đề» → Vấn đề 2 ' + LOAI('Chọn nhiều phương án') + ' = ' + VD('MP_55', 2) + ', phương án ' + PA(1) + ', ' + PA(2),
      [LUU, LUU_SUA_OK],
      [TIM_MP('`MP_55 <RUN_ID>`'), 'Đúng 1 dòng, tiêu đề ' + TEN('MP_55', 'Sửa') + '; Thời gian sửa = lúc Lưu, khác giá trị đã ghi (MPLYK_68)'],
      [MO_LAI('MP_55', 'Sửa'), 'Có 2 vấn đề, Vấn đề 2 «Chọn nhiều phương án» đủ phương án'],
      HUY_FORM, DON_MP], 'Happy path'),

  t('HKG_MP_56', 'Không đổi gì → Lưu → thành công, dữ liệu giữ nguyên; ghi nhận Thời gian sửa có đổi', P, TD('MP_56'),
    [[THEM_MAU('MP_56'), LUU_MAU_OK],
      'Ghi cột Thời gian sửa của dòng',
      [SUA_MAU('MP_56') + ' → không sửa gì → «Lưu»', 'Lưu thành công (MPLYK_67), không báo trùng tiêu đề với chính nó'],
      [TIM_MP(TEN('MP_56')), 'Tiêu đề giữ nguyên; ' + GN('Thời gian sửa có đổi không')],
      DON_MP], 'Positive'),

  t('HKG_MP_57', 'Xóa trống Tiêu đề (hoặc chỉ khoảng trắng) khi Sửa → Lưu bị chặn với lỗi bắt buộc', P, TD('MP_57'),
    [[THEM_MAU('MP_57'), LUU_MAU_OK],
      [SUA_MAU('MP_57') + ' → xóa hết Tiêu đề → «Lưu»', LOI_TD + ' (MPLYK_54)'],
      ['Tiêu đề = 3 dấu cách → «Lưu»', 'Bị chặn như trên (MPLYK_55)'],
      [HUY_FORM + ' → ' + TIM_MP(TEN('MP_57')), 'Dòng còn, tiêu đề cũ'],
      DON_MP], 'Negative'),

  t('HKG_MP_58', 'Đổi tiêu đề trùng mẫu khác → báo tiêu đề đã tồn tại, không lưu', PN, TD('MP_58', ' A, ' + TEN('MP_58', 'B')),
    [[THEM_MAU('MP_58', 'A'), LUU_MAU_OK], [THEM_MAU('MP_58', 'B'), LUU_MAU_OK],
      [SUA_MAU('MP_58', 'B') + ' → Tiêu đề = ' + TEN('MP_58', 'A') + ' → «Lưu»', 'Toast báo tiêu đề đã tồn tại (MPLYK_56; chép nguyên văn); không 2xx; modal vẫn mở'],
      [HUY_FORM + ' → ' + TIM_MP('`MP_58 <RUN_ID>`'), 'Vẫn 2 dòng A và B, tên không đổi'],
      DON_MP], 'Negative'),

  t('HKG_MP_59', 'Giữ nguyên tiêu đề, chỉ sửa Mô tả → Lưu được, không bị báo trùng với chính nó', P, TD('MP_59'),
    [[THEM_MAU('MP_59'), LUU_MAU_OK],
      [SUA_MAU('MP_59') + ' → Mô tả = `QA sửa mô tả` → «Lưu»', 'Lưu thành công, không toast «Tiêu đề đã tồn tại»; ' + GHI('Q-HKG-169', 'quy tắc so trùng khi sửa')],
      [MO_LAI('MP_59'), 'Mô tả = `QA sửa mô tả`'],
      HUY_FORM, DON_MP], 'Negative'),

  t('HKG_MP_60', 'Đổi vấn đề Chọn nhiều → Biểu quyết và xóa 1 vấn đề → Lưu, mở lại đúng', P, TD('MP_60'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_60') + ' → Vấn đề 1 «Biểu quyết» = ' + VD('MP_60', 1) + ' → «Thêm vấn đề» → Vấn đề 2 ' + LOAI('Chọn nhiều phương án') + ' = ' + VD('MP_60', 2) + ', phương án ' + PA(1) + ', ' + PA(2) + ' → «Lưu»',
      SUA_MAU('MP_60') + ' → Vấn đề 2 đổi radio «Biểu quyết» → icon «Xóa» ở Vấn đề 1',
      [LUU, LUU_SUA_OK],
      [MO_LAI('MP_60'), 'Còn 1 vấn đề (' + VD('MP_60', 2) + '), loại «Biểu quyết», phương án Đồng ý / Không đồng ý (MPLYK_61–66)'],
      HUY_FORM, DON_MP], 'Positive'),

  t('HKG_MP_61', 'Sửa rồi Hủy / X → lưới và nội dung mẫu như cũ', P, TD('MP_61'),
    [[THEM_MAU('MP_61'), LUU_MAU_OK],
      [SUA_MAU('MP_61') + ' → Tiêu đề = ' + TEN('MP_61', 'Sửa') + ' → «Hủy»', 'Modal đóng (MPLYK_69)'],
      [SUA_MAU('MP_61') + ' → Mô tả = `QA bỏ` → X (có hộp hỏi thì đồng ý đóng)', 'Modal đóng (MPLYK_70)'],
      [MO_LAI('MP_61'), 'Tiêu đề ' + TEN('MP_61') + ', Mô tả trống — như lúc tạo'],
      HUY_FORM, DON_MP], 'Negative'),

  t('HKG_MP_62', 'Sửa mẫu đã dùng → phiếu Bản nháp tạo từ mẫu không đổi nội dung', P.concat([PRE_PL('HKG_PLQ_37, HKG_PLQ_89')]), TD('MP_62') + ' · phiếu nháp ' + TEN('MP_62', 'Phiếu') + ' tạo từ mẫu',
    [[THEM_MAU('MP_62'), LUU_MAU_OK],
      [MO_PL + ' → ' + NHAP_PL('MP_62', 'Phiếu', { mau: MAU_CHON('MP_62') }), 'Phiếu lưu nháp, nội dung Vấn đề 1 = ' + VD('MP_62')],
      [MO_MP + ' → ' + SUA_MAU('MP_62') + ' → Vấn đề 1 Nội dung = `QA đã sửa MP_62` → «Lưu»', LUU_SUA_OK],
      [MO_PL + ' → ' + TIM_PL(TEN('MP_62', 'Phiếu')) + ' → Sửa phiếu; đọc Nội dung phiếu', 'Phiếu Bản nháp vẫn = ' + VD('MP_62') + ', không thành `QA đã sửa MP_62` (D-97 / Q-HKG-172 — áp phiếu nháp)'],
      DONG_PL, DON_PL_MP], 'Positive'),

  // ───────── UC-07 Sao chép ─────────
  t('HKG_MP_63', 'Sao chép → form tạo mới: Tiêu đề trống, Mô tả và nội dung giữ như bản gốc', P, TD('MP_63') + ' · Mô tả `QA mô tả MP_63`',
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_63') + ' → Mô tả = `QA mô tả MP_63` → Vấn đề 1 ' + LOAI('Chọn 1 phương án') + ' = ' + VD('MP_63') + ', phương án ' + PA(1) + ', ' + PA(2) + ' → «Lưu»',
      [SAO('MP_63'), 'Tiêu đề trống; Mô tả = `QA mô tả MP_63`; Vấn đề 1 «Chọn 1 phương án» + ' + VD('MP_63') + ' + 2 phương án (MPLYK_46); Tiêu đề không trống → ' + SPEC_MM],
      HUY_FORM, DON_MP], 'Positive'),

  t('HKG_MP_64', 'Sao chép, nhập tiêu đề mới, giữ nội dung → Lưu → mẫu mới ở lưới, bản gốc không đổi', P, TD('MP_64', ' Gốc → bản sao ' + TEN('MP_64', 'Sao')),
    [[THEM_MAU('MP_64', 'Gốc'), LUU_MAU_OK],
      [SAO('MP_64', 'Gốc') + ' → Tiêu đề = ' + TEN('MP_64', 'Sao') + ' → «Lưu»', LUU_MAU_OK],
      [TIM_MP('`MP_64 <RUN_ID>`'), '2 dòng Gốc và Sao'],
      [MO_LAI('MP_64', 'Sao'), 'Nội dung giống bản gốc (' + VD('MP_64') + ')'],
      HUY_FORM, DON_MP], 'Happy path'),

  t('HKG_MP_65', 'Sao chép, thêm vấn đề → Lưu → bản mới có thay đổi, bản gốc giữ nguyên', P, TD('MP_65', ' Gốc → bản sao ' + TEN('MP_65', 'Sao')),
    [[THEM_MAU('MP_65', 'Gốc'), LUU_MAU_OK],
      [SAO('MP_65', 'Gốc') + ' → Tiêu đề = ' + TEN('MP_65', 'Sao') + ' → «Thêm vấn đề» → Vấn đề 2 = ' + VD('MP_65', 2) + ' → «Lưu»', LUU_MAU_OK],
      [MO_LAI('MP_65', 'Sao'), '2 vấn đề (MPLYK_47)'],
      [HUY_FORM + ' → ' + MO_LAI('MP_65', 'Gốc'), 'Chỉ 1 vấn đề — bản gốc không đổi'],
      HUY_FORM, DON_MP], 'Positive'),

  t('HKG_MP_66', 'Sao chép rồi nhập lại đúng tiêu đề bản gốc → báo tiêu đề đã tồn tại', PN, TD('MP_66'),
    [[THEM_MAU('MP_66'), LUU_MAU_OK],
      [SAO('MP_66') + ' → Tiêu đề = ' + TEN('MP_66') + ' → «Lưu»', 'Toast báo tiêu đề đã tồn tại, chép nguyên văn (khảo sát chỉ thấy toast trùng ở luồng Thêm mới: «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn tại. Vui lòng kiểm tra lại!»; ' + NHAN_KHAC + '); Network `POST /api/voting` không 2xx (MPLYK_35); modal vẫn mở'],
      [HUY_FORM + ' → ' + TIM_MP(TEN('MP_66')), 'Đúng 1 dòng'],
      DON_MP], 'Negative'),

  t('HKG_MP_67', 'Sao chép → Lưu ngay khi Tiêu đề trống → báo bắt buộc', PN, TD('MP_67'),
    [[THEM_MAU('MP_67'), LUU_MAU_OK],
      [SAO('MP_67') + ' → để Tiêu đề trống → «Lưu»', LOI_TD + '; không có `POST /api/voting` 2xx (MPLYK_33)'],
      [HUY_FORM + ' → ' + TIM_MP('`MP_67 <RUN_ID>`'), 'Đúng 1 dòng (bản gốc)'],
      DON_MP], 'Negative'),

  t('HKG_MP_68', 'Sao chép → Hủy / X → không thêm mẫu', P, TD('MP_68'),
    [[THEM_MAU('MP_68'), LUU_MAU_OK],
      [SAO('MP_68') + ' → Tiêu đề = ' + TEN('MP_68', 'Sao') + ' → «Hủy»', 'Modal đóng (MPLYK_48)'],
      [SAO('MP_68') + ' → Tiêu đề = ' + TEN('MP_68', 'Sao') + ' → X (có hộp hỏi thì đồng ý đóng)', 'Modal đóng (MPLYK_49)'],
      [TIM_MP('`MP_68 <RUN_ID>`'), 'Đúng 1 dòng (bản gốc), không có «Sao»'],
      DON_MP], 'Negative'),

  // ───────── UC-08 Xóa ─────────
  t('HKG_MP_69', 'Icon Xóa trên dòng → popconfirm «Xóa mẫu phiếu — Bạn có chắc chắn muốn xóa <tên>?» (Hủy / Xóa), tên đúng dòng đã bấm', P, TD('MP_69', ' A, ' + TEN('MP_69', 'B')),
    [[THEM_MAU('MP_69', 'A'), LUU_MAU_OK], [THEM_MAU('MP_69', 'B'), LUU_MAU_OK],
      [TIM_MP('`MP_69 <RUN_ID>`') + ' → icon «Xóa» trên dòng B', 'Popconfirm tiêu đề «Xóa mẫu phiếu», chữ «Bạn có chắc chắn muốn xóa QA-AUTOTEST MP_69 <RUN_ID> B?», nút «Hủy» · «Xóa» (MPLYK_74; Observed); tên là B, không phải A'],
      ['Bấm «Hủy»', 'Popconfirm đóng, 2 dòng còn'],
      DON_MP], 'UI'),

  t('HKG_MP_70', 'Popconfirm → Xóa → toast, dòng biến mất; tìm lại → 0 dòng; F5 vẫn không có', P, TD('MP_70'),
    [[THEM_MAU('MP_70'), LUU_MAU_OK],
      [XOA_MAU(TEN('MP_70')), XOA_MAU_OK + '; toast tiếng Anh → Failed (#3975)'],
      [TIM_MP(TEN('MP_70')), 'Lưới «Trống»'],
      ['F5 → ' + TIM_MP(TEN('MP_70')), 'Vẫn 0 dòng'],
      DON_MP], 'Happy path'),

  t('HKG_MP_71', 'Popconfirm → Hủy → không xóa, dòng còn', PN, TD('MP_71'),
    [[THEM_MAU('MP_71'), LUU_MAU_OK],
      [TIM_MP(TEN('MP_71')) + ' → icon «Xóa» → popconfirm → «Hủy»', 'Popconfirm đóng, dòng còn (MPLYK_80); không có request xóa trong Network'],
      DON_MP], 'Negative'),

  t('HKG_MP_72', 'Tick 2 mẫu → «Xóa mẫu phiếu đã chọn» → xác nhận → cả 2 mất, mẫu không tick còn', P, TD('MP_72', ' A, B, C'),
    [[THEM_MAU('MP_72', 'A'), LUU_MAU_OK], [THEM_MAU('MP_72', 'B'), LUU_MAU_OK], [THEM_MAU('MP_72', 'C'), LUU_MAU_OK],
      TIM_MP('`MP_72 <RUN_ID>`') + ' → ' + TICK('A') + ' và ' + TICK('B'),
      [XOA_CHON, 'Hiện hộp xác nhận (chép chữ)'],
      ['Xác nhận xóa', 'Toast thành công; A và B biến mất, C còn (MPLYK_76)'],
      DON_MP], 'Positive'),

  t('HKG_MP_73', 'Tick 1 mẫu → «Xóa mẫu phiếu đã chọn» → xóa đúng mẫu đó', P, TD('MP_73', ' A, B'),
    [[THEM_MAU('MP_73', 'A'), LUU_MAU_OK], [THEM_MAU('MP_73', 'B'), LUU_MAU_OK],
      TIM_MP('`MP_73 <RUN_ID>`') + ' → ' + TICK('A'),
      [XOA_CHON + ' → xác nhận', 'A biến mất, B còn (MPLYK_75)'],
      DON_MP], 'Positive'),

  t('HKG_MP_74', 'Tick 2 mẫu → «Xóa mẫu phiếu đã chọn» → Hủy → còn đủ', P, TD('MP_74', ' A, B'),
    [[THEM_MAU('MP_74', 'A'), LUU_MAU_OK], [THEM_MAU('MP_74', 'B'), LUU_MAU_OK],
      TIM_MP('`MP_74 <RUN_ID>`') + ' → ' + TICK('A') + ' và ' + TICK('B'),
      [XOA_CHON + ' → ở hộp xác nhận bấm «Hủy»', 'Hộp đóng; A và B còn (MPLYK_78, MPLYK_79)'],
      DON_MP], 'Negative'),

  t('HKG_MP_75', 'Không tick dòng nào → «Xóa mẫu phiếu đã chọn» mờ hoặc báo — ghi nhận', P_MP, 'Không tạo dữ liệu',
    [['Bỏ mọi tick; đọc trạng thái nút «Xóa mẫu phiếu đã chọn»', GN('nút mờ hay bấm được')],
      ['Nếu bấm được: bấm', 'Không xóa mẫu nào; ' + GN('chữ báo') + '; không có dữ liệu để dọn']], 'UI'),

  t('HKG_MP_76', 'Xóa mẫu đã dùng để tạo phiếu → bị chặn; phiếu đã tạo còn nguyên nội dung', P.concat([PRE_PL('HKG_PLQ_37, HKG_PLQ_89')]), TD('MP_76') + ' · phiếu ' + TEN('MP_76', 'Phiếu') + ' tạo từ mẫu',
    [[THEM_MAU('MP_76'), LUU_MAU_OK],
      [MO_PL + ' → ' + NHAP_PL('MP_76', 'Phiếu', { mau: MAU_CHON('MP_76') }), 'Phiếu lưu nháp'],
      [MO_MP + ' → ' + XOA_MAU(TEN('MP_76')), 'Chặn xóa (D-97 / Q-HKG-172); mẫu còn trên lưới; chép toast. Xóa được → Failed'],
      [MO_PL + ' → ' + TIM_PL(TEN('MP_76', 'Phiếu')) + ' → Sửa phiếu; đọc Nội dung phiếu', 'Phiếu còn, Nội dung phiếu = ' + VD('MP_76')],
      DONG_PL, DON_PL_MP], 'Negative'),

  t('HKG_MP_77', 'Tab A xóa mẫu; tab B đang mở Sửa mẫu đó → Lưu → báo lỗi rõ ràng, không tạo lại mẫu', P, TD('MP_77'),
    [[THEM_MAU('MP_77'), LUU_MAU_OK],
      'Mở tab B (cùng phiên đăng nhập) → ' + MO_MP + ' → ' + SUA_MAU('MP_77') + ' → Mô tả = `QA tab B`',
      ['Ở tab A: ' + XOA_MAU(TEN('MP_77')), XOA_MAU_OK],
      ['Ở tab B: bấm «Lưu»', GHI('Q-HKG-81', 'chữ lỗi') + '; không 5xx trắng trang'],
      ['Ở tab A: ' + TIM_MP(TEN('MP_77')), '0 dòng — mẫu không bị tạo lại; có dòng → Failed'],
      DON_MP], 'Negative'),

  // ───────── UC-09 Dropdown «Mẫu phiếu» ở form phiếu ─────────
  t('HKG_MP_78', 'Mẫu vừa tạo có trong dropdown «Mẫu phiếu» ở form Tạo mới phiếu; chọn → nội dung phiếu = nội dung mẫu', P.concat([PRE_PL('HKG_PLQ_35')]), TD('MP_78') + ' · Vấn đề 1 ' + VD('MP_78') + ' loại Chọn 1, phương án ' + PA(1) + ', ' + PA(2),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_78') + ' → Vấn đề 1 ' + LOAI('Chọn 1 phương án') + ' = ' + VD('MP_78') + ', phương án ' + PA(1) + ', ' + PA(2) + ' → «Lưu»',
      [MO_PL + ' → ' + MO_TAO_PL + ' → mở ' + DD_MAU + ', gõ `MP_78 <RUN_ID>`', 'Có dòng ' + TEN('MP_78') + ' (QLPLYK_51; Observed: dropdown liệt kê cả mẫu và phiếu)'],
      ['Chọn ' + TEN('MP_78') + '; đọc Nội dung phiếu', 'Vấn đề 1 «Chọn 1 phương án», ' + VD('MP_78') + ', 2 phương án đúng thứ tự (chi tiết kiểm ở sheet «Phiếu - Danh sách & form»)'],
      [DONG_PL + ' (không lưu)', 'Không tạo phiếu'],
      DON_MP], 'Positive'),

  t('HKG_MP_79', 'Mẫu đã xóa không còn trong dropdown «Mẫu phiếu»', P.concat([PRE_PL('HKG_PLQ_35')]), TD('MP_79'),
    [[THEM_MAU('MP_79'), LUU_MAU_OK],
      [XOA_MAU(TEN('MP_79')), XOA_MAU_OK],
      [MO_PL + ' → ' + MO_TAO_PL + ' → mở ' + DD_MAU + ', gõ `MP_79 <RUN_ID>`', 'Không có ' + TEN('MP_79') + ' (QLPLYK_52)'],
      DONG_PL, DON_MP], 'Negative'),

  t('HKG_MP_80', 'Đổi tiêu đề mẫu → dropdown hiện tiêu đề mới', P.concat([PRE_PL('HKG_PLQ_35')]), TD('MP_80') + ' → đổi thành ' + TEN('MP_80', 'Mới'),
    [[THEM_MAU('MP_80'), LUU_MAU_OK],
      [SUA_MAU('MP_80') + ' → Tiêu đề = ' + TEN('MP_80', 'Mới') + ' → «Lưu»', LUU_SUA_OK],
      [MO_PL + ' → ' + MO_TAO_PL + ' → mở ' + DD_MAU + ', gõ `MP_80 <RUN_ID>`', 'Có ' + TEN('MP_80', 'Mới') + '; không còn dòng tiêu đề cũ (QLPLYK_51)'],
      DONG_PL, DON_MP], 'Positive'),

  // ───────── UC-10 An toàn thông tin ─────────
  t('HKG_MP_81', 'Tiêu đề chứa thẻ HTML có onerror → lưu, hiện dạng text ở lưới, popconfirm xóa và dropdown Mẫu phiếu; không chạy script', P.concat([LANE_SEC, PRE_PL('HKG_PLQ_35')]), TD('MP_81') + ' · Tiêu đề = ' + TEN('MP_81') + ' + ` ' + XSS + '`',
    [[MO_THEM + ' → Tiêu đề = `QA-AUTOTEST MP_81 <RUN_ID> ' + XSS + '` → Nội dung biểu quyết = ' + VD('MP_81') + ' → «Lưu»', 'Lưu thành công hoặc bị chặn có thông báo; không 5xx'],
      [TIM_MP('`MP_81 <RUN_ID>`'), 'Cột Tiêu đề hiện nguyên văn chuỗi `<img …>` dạng chữ, không có ảnh vỡ; Console `document.title` không phải «XSS»'],
      ['Icon «Xóa» trên dòng → đọc popconfirm → «Hủy»', 'Tên trong popconfirm hiện dạng chữ; `document.title` không phải «XSS»'],
      [MO_PL + ' → ' + MO_TAO_PL + ' → mở ' + DD_MAU + ', gõ `MP_81 <RUN_ID>`', 'Dòng hiện dạng chữ; `document.title` không phải «XSS» (mục 19 checklist)'],
      DONG_PL, DON_MP], 'Security'),

  t('HKG_MP_82', 'Nội dung biểu quyết / phương án chứa `<script>` → hiện dạng text khi mở Sửa và khi phiếu tạo từ mẫu được biểu quyết', P.concat([LANE_SEC, PRE_PL('HKG_PLQ_88, HKG_PLB_01, HKG_PLB_22')]), TD('MP_82') + ' · Nội dung biểu quyết = `QA ' + XSS2 + '` · phương án `QA ' + XSS2 + '`, ' + PA(2) + ' · phiếu ' + TEN('MP_82', 'Phiếu'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_82') + ' → Vấn đề 1 ' + LOAI('Chọn 1 phương án') + ', Nội dung biểu quyết = `QA ' + XSS2 + '`, phương án 1 = `QA ' + XSS2 + '`, phương án 2 = ' + PA(2) + ' → «Lưu»',
      [MO_LAI('MP_82'), 'Hai ô hiện nguyên văn `<script>…`; Console `document.title` không phải «XSS2»'],
      [HUY_FORM + ' → ' + MO_PL + ' → ' + MO_TAO_PL + ' → «Mẫu phiếu» chọn ' + MAU_CHON('MP_82') + ' → Tiêu đề = ' + TEN('MP_82', 'Phiếu') + ' → radio «Chọn thời gian biểu quyết» 1 giờ → Người điều hành «QA-AUTOTEST Chủ trì» → biểu quyết «QA-AUTOTEST Thành viên» → «Hoàn thành» → đóng form → ở dòng phiếu bấm «Chạy phiếu»', 'Toast «Chạy phiếu thành công» (Observed)'],
      ['Đăng xuất, đăng nhập `thanh_vien` → menu «Quản lý phiếu» → «Phiếu của tôi» → dòng ' + TEN('MP_82', 'Phiếu') + ' → «Tham gia biểu quyết»', 'Nội dung vấn đề và phương án hiện dạng chữ; `document.title` không phải «XSS2» (mục 19 checklist)'],
      'Đóng modal không gửi phiếu', DON_PL_MP], 'Security'),

  t('HKG_MP_83', 'thanh_vien gọi `POST /api/voting` bằng phiên đăng nhập của mình → 4xx (kỳ vọng 403), không tạo mẫu', [DN_ADMIN, '- ' + MO_MP, GO, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`'], TD('MP_83', ' (admin_A tạo để lấy mẫu request) · mẫu phát lại ' + TEN('MP_83', 'TV')),
    [[LAY_MAU_REQ(THEM_MAU('MP_83'), 'POST /api/voting'), LUU_MAU_OK + '; đã chép lệnh fetch'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'POST /api/voting', 'trong body đổi tiêu đề thành `QA-AUTOTEST MP_83 <RUN_ID> TV`'), KV_403],
      ['Cửa sổ 1 (`admin_A`): ' + TIM_MP(TEN('MP_83', 'TV')), '0 dòng. Nếu server lỡ trả 2xx: có dòng → Failed, xóa ngay dòng đó ở bước Sau case'],
      DON_MP], 'Security'),

  t('HKG_MP_84', 'thanh_vien gọi `DELETE /api/voting/<id mẫu của admin_A>` → 4xx (kỳ vọng 403), mẫu còn', [DN_ADMIN, '- ' + MO_MP, GO, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`'], TD('MP_84', ' A (bị phát lại lệnh xóa), ' + TEN('MP_84', 'B') + ' (dùng để lấy mẫu request)'),
    [[THEM_MAU('MP_84', 'A'), LUU_MAU_OK], [THEM_MAU('MP_84', 'B'), LUU_MAU_OK],
      [SUA_MAU('MP_84', 'A') + ' → ghi giá trị `votingId` trên URL = ID_A → «Hủy»', 'Có ID_A'],
      [LAY_MAU_REQ(XOA_MAU(TEN('MP_84', 'B')), 'DELETE /api/voting/…') + ' (ghi đúng đường dẫn và phương thức của request thật)', 'Đã chép lệnh fetch; B đã xóa'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'DELETE /api/voting/…', 'thay ID trong đường dẫn bằng ID_A'), KV_403],
      ['Cửa sổ 1 (`admin_A`): ' + TIM_MP(TEN('MP_84', 'A')), 'Dòng A còn; mất → Failed'],
      DON_MP], 'Security'),

  t('HKG_MP_85', 'Tiêu đề có emoji «Mẫu 📊» → lưu và hiện đúng như đã nhập', P, TD('MP_85', ' Mẫu 📊'),
    [[THEM_MAU('MP_85', 'Mẫu 📊'), LUU_MAU_OK + ' (D-97 / Q-HKG-85: lưu như đã nhập, không báo lỗi vì emoji)'],
      [TIM_MP('`MP_85 <RUN_ID>`'), 'Tiêu đề hiện đúng «Mẫu 📊», không thành «?» / ô vuông'],
      DON_MP], 'Positive'),

  // ───────── Bổ sung sau review Jordan W5 (R-64) ─────────
  t('HKG_MP_86', 'Chưa đăng nhập mở thẳng `/admin/votings` → về `/auth/login`, không thấy lưới, không có response 200 chứa danh sách mẫu', ['- Trình duyệt ẩn danh mới, chưa đăng nhập', NET], 'Không tạo dữ liệu — case chỉ mở URL',
    [['Mở F12 › Network (tick «Preserve log») → gõ thẳng URL `https://hopkhonggiay.ddns.net/admin/votings` → Enter', 'URL chuyển về `/auth/login` (hoặc trang đăng nhập); không thấy lưới «Danh sách mẫu phiếu»'],
      ['Ở Network lọc `voting`; đọc các request đọc danh sách mẫu', 'Không có request trả 200 kèm danh sách mẫu; có → chép URL + mã HTTP + đoạn đầu thân phản hồi, Failed'],
      ['Đóng cửa sổ ẩn danh', 'Không có dữ liệu để dọn']], 'Negative'),

  t('HKG_MP_87', 'thanh_vien phát lại request Sửa mẫu (ID mẫu A) bằng phiên của mình → 4xx (kỳ vọng 403), mẫu A giữ tiêu đề', [DN_ADMIN, '- ' + MO_MP, GO, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`'], TD('MP_87', ' A · tiêu đề phát lại ' + TEN('MP_87', 'TV')),
    [[THEM_MAU('MP_87', 'A'), LUU_MAU_OK],
      [LAY_MAU_REQ(SUA_MAU('MP_87', 'A') + ' → Mô tả = `QA sửa MP_87` → «Lưu»', 'request Lưu của form Sửa') + ' (ghi đúng phương thức + URL của request thật)', LUU_SUA_OK + '; đã chép lệnh fetch'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'request Lưu của form Sửa', 'trong body đổi tiêu đề thành `QA-AUTOTEST MP_87 <RUN_ID> TV`'), KV_403],
      ['Cửa sổ 1 (`admin_A`): ' + TIM_MP('`MP_87 <RUN_ID>`'), 'Đúng 1 dòng, tiêu đề ' + TEN('MP_87', 'A') + '; đổi thành «TV» → Failed'],
      DON_MP], 'Security'),

  t('HKG_MP_88', 'thanh_vien phát lại request đọc danh sách / chi tiết mẫu → 4xx, không trả dữ liệu mẫu', [DN_ADMIN, '- ' + MO_MP, GO, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`'], TD('MP_88'),
    [[THEM_MAU('MP_88'), LUU_MAU_OK],
      [LAY_MAU_REQ('bấm «Làm mới» ở lưới mẫu', 'request đọc danh sách mẫu') + ' (ghi đúng phương thức + URL)', 'Đã chép lệnh fetch danh sách'],
      [LAY_MAU_REQ(SUA_MAU('MP_88'), 'request đọc chi tiết mẫu khi mở Sửa') + ' → «Hủy»', 'Đã chép lệnh fetch chi tiết'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'request đọc danh sách mẫu'), '4xx (kỳ vọng 403), KHÔNG 2xx; thân phản hồi không chứa ' + TEN('MP_88') + ' (R-60)'],
      [PHAT_LAI('thanh_vien', 'request đọc chi tiết mẫu'), '4xx (kỳ vọng 403), KHÔNG 2xx; thân phản hồi không chứa nội dung ' + VD('MP_88') + ' (R-60)'],
      DON_MP], 'Security'),

  t('HKG_MP_89', 'Nhân bản vấn đề loại «Biểu quyết» → vấn đề mới vẫn khóa Đồng ý / Không đồng ý, không có «Thêm phương án»', P, TD('MP_89'),
    [MO_THEM + ' → Tiêu đề = ' + TEN('MP_89') + ' → Vấn đề 1 giữ radio «Biểu quyết», Nội dung biểu quyết = ' + VD('MP_89'),
      ['Bấm icon «Nhân bản» của Vấn đề 1', '«Vấn đề 2» xuất hiện, radio «Biểu quyết», cùng Nội dung biểu quyết (MPLYK_24)'],
      ['Đọc phần «Phương án» của Vấn đề 2; bấm vào ô phương án 1, thử gõ «x»', '2 phương án Đồng ý / Không đồng ý như Vấn đề 1, không sửa được; không có nút «Thêm phương án», không có icon xóa phương án (MPLYK_19)'],
      ['Sửa Vấn đề 2 Nội dung = ' + VD('MP_89', 2) + ' → «Lưu»', LUU_MAU_OK],
      [MO_LAI('MP_89'), 'Đủ 2 vấn đề, cả hai loại «Biểu quyết»'],
      HUY_FORM, DON_MP], 'UI'),
];

module.exports = CASES;
