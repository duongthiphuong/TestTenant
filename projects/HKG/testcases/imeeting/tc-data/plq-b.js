// Sheet «Phiếu - Danh sách & form» — phần B: HKG_PLQ_61…123 (UC-05 cuối · UC-06 Thành phần · UC-07 Tệp · UC-08 Nội dung · UC-09 Lưu/Hủy · UC-10 Sửa · UC-11 Sao chép · UC-12 Xóa · UC-13 An toàn thông tin)
// Blueprint wave 5 §3 · nhãn theo khảo sát results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md
const W = require('./_w5');
const { t, DN, DN_ADMIN, TD_MOI, GO, GHI, LANE_SEC, TEN, TV, CT, TK, HT: HO_TRO, DVI, VD, PA,
  MO_PL, P_PL, TIM_PL, CHON, O_DH, O_BQ, DIEN_PL, MO_TAO_PL, TAO_PL, NHAP_PL, DONG_PL, CHAY_PL, KQ_PL, KT_PL, DON_PL,
  PL_DANG, PL_KT, PL_CB, SUA_PL, XOA_PL, TAO_PHIEN, PL_PHIEN, PRE_PHIEN, DON_PL_PHIEN,
  FX, FTEN, FX_DOI, THEM_TEP, PRE_TEP, PRE_TEP_LUU, PRE_50, PRE_00, BEARER, LAY_MAU_REQ, PHAT_LAI, KV_403,
  GN, SPEC_MM, XSS, CHINH_TA, FX_PRE, NET, PRE_GOC, CT_GOC, DON_TEP } = W;

const P = P_PL.concat([GO]);
const PN = P.concat([NET]);
const PG = P.concat([PRE_GOC]);
const PF = P.concat([FX_PRE, PRE_TEP]);
const DON_TEP_C = 'Sau case: ' + DON_TEP.replace('Sau đó ', '');
const DON_PL_TEP = DON_PL + '. ' + DON_TEP;
const TD = (m, them = '') => TD_MOI + ' · phiếu ' + TEN(m) + them;
const HT = 'Bấm «Hoàn thành»';
const HT_OK = 'Toast «Tạo phiếu biểu quyết thành công», form ở lại (URL có `?surveyId=…&command=Edit`), nhãn «Hoạt động» (Observed)';
const MO_LAI = (ten) => SUA_PL(ten) + ' (mở lại để đọc giá trị đã lưu)';
const KHONG_POST = 'F12 › Network không có request tạo phiếu (REQ_TAO — phương thức + URL chép ở HKG_PLQ_88) trả 2xx';
const LOI_TOAST = 'có toast lỗi — ' + CT_GOC('HKG_PLQ_42');
const TG1 = 'radio «Chọn thời gian biểu quyết» → ô giờ = `1`, ô phút = `0`';
const ND = (m) => 'Vấn đề 1 giữ «Biểu quyết», Nội dung biểu quyết = ' + VD(m);
// Form đủ trừ khối thành phần — case tự chọn người
const DU_TRU_TP = (m, hau = '') => 'Tiêu đề = ' + TEN(m, hau) + ' → ' + TG1 + ' → ' + ND(m);
const DU_TRU_BQ = (m, hau = '') => DU_TRU_TP(m, hau) + ' → ' + CHON(O_DH, CT);
const MO_CAY = 'Ở ô «' + O_BQ + '» mở cây đơn vị (bấm vào ô / biểu tượng chọn)';
const LUU_SUA = 'Toast cập nhật thành công — chép chữ';
const TEP_LUU = (m, ten) => 'dòng tệp ' + FTEN(m, ten);
const XEM_TEP = (m, ten) => 'Bấm vào tên tệp ' + FTEN(m, ten) + ' (hoặc icon Xem) → trình xem';
const TV_PL = (ten) => 'Đăng xuất, đăng nhập `thanh_vien` → menu «Quản lý phiếu» → «Phiếu của tôi» → ' + TIM_PL(ten);

const CASES = [
  // ───────── UC-05 (cuối) ─────────
  t('HKG_PLQ_61', 'Hôm nay, thời điểm = phút hiện tại +1 → ghi nhận lưu được (biên sát hiện tại)', P, TD('PLQ_61') + ' · thời điểm = hôm nay, phút hiện tại +1',
    [MO_TAO_PL + ' → Tiêu đề = ' + TEN('PLQ_61') + ' → ' + CHON(O_DH, CT) + ' → ' + CHON(O_BQ, TV) + ' → ' + ND('PLQ_61') + ' → chọn radio «Chọn thời điểm kết thúc biểu quyết» → chọn / gõ hôm nay, phút hiện tại +1',
      [HT + ' ngay (trong vòng 30 giây)', GHI('Q-HKG-176', 'lưu được hay báo nhỏ hơn hiện tại; chép thời điểm máy lúc bấm')],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_61')), 'Chép có dòng hay không'],
      DON_PL], 'Boundary'),

  // ───────── UC-06 Thành phần tham gia ─────────
  t('HKG_PLQ_62', 'Người điều hành để trống → lỗi «Người điều hành không được bỏ trống»', PN, TD('PLQ_62') + ' (không được tạo)',
    [MO_TAO_PL + ' → ' + DU_TRU_TP('PLQ_62') + ' → ' + CHON(O_BQ, TV) + ' (Người điều hành để trống)',
      [HT, 'Dưới ô: «Người điều hành không được bỏ trống» (Observed); ' + LOI_TOAST + '; ' + KHONG_POST],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_62')), '0 dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_63', 'Gõ họ tên chu_tri ở Người điều hành → danh sách lọc, chọn → hiện thẻ', P, TD('PLQ_63'),
    [MO_TAO_PL + ' → ' + DU_TRU_TP('PLQ_63'),
      ['Ô «' + O_DH + '» gõ «QA-AUTOTEST Chủ»', 'Danh sách gợi ý chỉ còn tên chứa chuỗi gõ, có «' + CT + '» (QLPLYK_65)'],
      ['Chọn «' + CT + '»', 'Hiện thẻ «' + CT + ' ×» (Observed)'],
      [CHON(O_BQ, TV) + ' → «Hoàn thành» → ' + DONG_PL + ' → ' + MO_LAI(TEN('PLQ_63')), 'Người điều hành = ' + CT],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_64', 'Người điều hành gõ tên không có → báo không có dữ liệu', P_PL, 'Từ khóa `QA-KHONG-CO-<RUN_ID>` — form không lưu',
    [MO_TAO_PL,
      ['Ô «' + O_DH + '» gõ `QA-KHONG-CO-<RUN_ID>`', 'Danh sách trống / «Không có dữ liệu» (QLPLYK_66) — chép chữ'],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'Negative'),

  t('HKG_PLQ_65', 'Chọn 2 Người điều hành, bỏ 1 bằng X → còn 1, Lưu đúng 1', P, TD('PLQ_65'),
    [MO_TAO_PL + ' → ' + DU_TRU_TP('PLQ_65') + ' → ' + CHON(O_DH, CT) + ' → ' + CHON(O_DH, TK),
      ['Bấm × trên thẻ «' + TK + '»', 'Còn thẻ «' + CT + '» (QLPLYK_67)'],
      [CHON(O_BQ, TV) + ' → «Hoàn thành»', HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_65')), 'Người điều hành chỉ có ' + CT],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_66', 'Cá nhân/Đơn vị/Nhóm biểu quyết để trống → lỗi «Người lấy biểu quyết không được bỏ trống»', PN, TD('PLQ_66') + ' (không được tạo)',
    [MO_TAO_PL + ' → ' + DU_TRU_BQ('PLQ_66') + ' (ô biểu quyết để trống)',
      [HT, 'Dưới ô: «Người lấy biểu quyết không được bỏ trống» (Observed; nhãn lỗi khác nhãn trường → ' + SPEC_MM + '); ' + LOI_TOAST + '; ' + KHONG_POST],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_66')), '0 dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_67', 'Mở cây đơn vị, chọn cá nhân thanh_vien → hiện thẻ; lưu đúng', P, TD('PLQ_67'),
    [MO_TAO_PL + ' → ' + DU_TRU_BQ('PLQ_67'),
      [MO_CAY + ' → tìm / mở đơn vị chứa thanh_vien → tick «' + TV + '»', 'Hiện thẻ «' + TV + ' ×» (QLPLYK_69; Observed)'],
      [HT, HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_67')), 'Người biểu quyết = ' + TV],
      DONG_PL, DON_PL], 'Happy path'),

  t('HKG_PLQ_68', 'Chọn cả đơn vị «Phòng Công nghệ thông tin» → ghi nhận thẻ đơn vị hay bung từng người', P, TD('PLQ_68'),
    [MO_TAO_PL + ' → ' + DU_TRU_BQ('PLQ_68'),
      [MO_CAY + ' → tick cả đơn vị «' + DVI + '»', GHI('Q-HKG-181', 'hiện 1 thẻ đơn vị hay bung thành từng người (QLPLYK_70)')],
      [HT, 'Lưu được; không 5xx'],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_68')), 'Chép danh sách biểu quyết sau khi lưu'],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_69', 'Chọn Nhóm → ghi nhận cây có Nhóm không; có thì thành viên nhóm vào danh sách biểu quyết', P, TD('PLQ_69'),
    [MO_TAO_PL + ' → ' + DU_TRU_BQ('PLQ_69'),
      [MO_CAY + '; tìm mục / tab «Nhóm»', GHI('Q-HKG-181', 'cây có Nhóm không')],
      ['Nếu có: chọn một nhóm có sẵn → «Hoàn thành» → mở lại', 'Thành viên nhóm vào danh sách biểu quyết (QLPLYK_71, QLPLYK_156, #4553); không có Nhóm → vế này Blocked'],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_70', 'Bỏ thẻ người biểu quyết bằng X → mất khỏi danh sách', P, 'Form phiếu không lưu',
    [MO_TAO_PL + ' → ' + CHON(O_BQ, TV) + ' → ' + CHON(O_BQ, HO_TRO),
      ['Bấm × trên thẻ «' + HO_TRO + '»', 'Thẻ mất, còn «' + TV + '» (QLPLYK_73); mở lại cây thì «' + HO_TRO + '» bỏ tick'],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'UI'),

  t('HKG_PLQ_71', 'Một người vừa là Người điều hành vừa là người biểu quyết → ghi nhận cho phép không, kết quả đếm thế nào', P, TD('PLQ_71', ' (Chủ trì vừa điều hành vừa biểu quyết)'),
    [MO_TAO_PL + ' → ' + DU_TRU_BQ('PLQ_71') + ' → ' + CHON(O_BQ, CT) + ' → ' + CHON(O_BQ, TV),
      [HT, GHI('Q-HKG-178', 'cho lưu hay chặn; chép chữ')],
      ['Nếu lưu được: ' + DONG_PL + ' → ' + CHAY_PL(TEN('PLQ_71')) + ' → ' + KQ_PL(TEN('PLQ_71')), GHI('Q-HKG-178', '«Tổng thành phần» = 1 hay 2')],
      '«Đóng» modal (nếu mở)', DON_PL], 'Negative'),

  t('HKG_PLQ_72', 'Phiếu độc lập bật «Tự động đồng bộ từ nơi sử dụng» → ghi nhận công tắc làm gì khi chưa có nơi sử dụng', P_PL, 'Form phiếu không lưu',
    [MO_TAO_PL,
      ['Gạt «Tự động đồng bộ từ nơi sử dụng» sang Bật', GHI('Q-HKG-178', 'ô Người điều hành / biểu quyết có tự điền, bị khóa, hay báo gì (QLPLYK_74)')],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'UI'),

  // ───────── UC-07 Tệp đính kèm ─────────
  t('HKG_PLQ_73', 'Thêm tài liệu PDF 1MB từ máy → hiện ở danh sách; Hoàn thành → mở lại còn file', PF, TD('PLQ_73') + ' · tệp ' + FX_DOI('PLQ_73', 'valid/valid_pdf_1MB.pdf', 'TL1.pdf'),
    [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_73'),
      [THEM_TEP(FTEN('PLQ_73', 'TL1.pdf')), 'Tên tệp hiện ở danh sách, mất chữ «Chưa có tệp nào.»'],
      [HT, HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_73')), 'Còn ' + TEP_LUU('PLQ_73', 'TL1.pdf') + ' (QLPLYK_78); mất → Failed (khảo sát wave 4 thấy tài liệu form phiên mất sau Lưu — đây là case gốc của form phiếu)'],
      DONG_PL, DON_PL_TEP], 'Happy path'),

  t('HKG_PLQ_74', 'Chọn tệp từ Thư viện cá nhân → thêm vào danh sách', PF.concat(['- Thư viện cá nhân của admin_A có tệp ' + FTEN('PLQ_74', 'TV.pdf') + ' (bước 1 tải lên). Đường chọn thư viện ở form phiếu chưa quan sát (Q-HKG-145) → không thấy nút → Blocked']), TD('PLQ_74') + ' · tệp ' + FX_DOI('PLQ_74', 'valid/valid_pdf_1KB.pdf', 'TV.pdf'),
    [['Menu «Thư viện tài liệu» → Thư viện cá nhân › Thư mục gốc → tải lên ' + FTEN('PLQ_74', 'TV.pdf'), 'Tệp hiện trong thư viện'],
      MO_PL + ' → ' + MO_TAO_PL + ' → ' + DIEN_PL('PLQ_74'),
      ['«Thêm tài liệu» → chọn đường «Chọn từ thư viện» → tick ' + FTEN('PLQ_74', 'TV.pdf') + ' → xác nhận', 'Tệp vào danh sách (QLPLYK_75)'],
      [HT + ' → ' + DONG_PL + ' → ' + MO_LAI(TEN('PLQ_74')), 'Còn tệp'],
      DONG_PL, DON_PL + '. Sau đó xóa ' + FTEN('PLQ_74', 'TV.pdf') + ' khỏi Thư viện cá nhân → tìm lại 0 tệp; còn → CLEANUP_FAILED'], 'Positive'),

  // HKG_PLQ_75 đã nghỉ (D-97): bỏ case kéo thả; đính kèm chỉ kiểm qua chọn file (PLQ_73/74/82…).

  t('HKG_PLQ_76', 'File .exe → báo không đúng định dạng, không thêm', PF, 'Form phiếu không lưu · tệp ' + FX_DOI('PLQ_76', 'invalid/invalid_exe_10KB.exe', 'X.exe'),
    [MO_TAO_PL + ' → «Thêm tài liệu»',
      ['Chọn ' + FTEN('PLQ_76', 'X.exe') + ' (hộp chọn file lọc đuôi thì đổi sang «All files»)', 'Báo không đúng định dạng, tệp không vào danh sách (QLPLYK_77); ' + GHI('Q-HKG-177', 'chữ thông báo')],
      [DONG_PL, 'Form đóng, không có phiếu'], DON_TEP_C], 'Negative'),

  t('HKG_PLQ_77', 'File .mp4 trên form phiếu → bị chặn, không thêm vào danh sách', PF.concat(['- Máy chạy có `ffmpeg` để sinh video 10 giây (manifest không có mp4 — K-02). Không có → Blocked (thiếu dụng cụ)']), 'Form phiếu không lưu · ' + FTEN('PLQ_77', 'V.mp4') + ' 10 giây sinh bằng `ffmpeg -f lavfi -i testsrc=duration=10:size=320x240 -pix_fmt yuv420p`',
    ['Sinh file theo Test Data',
      MO_TAO_PL + ' → «Thêm tài liệu»',
      ['Chọn ' + FTEN('PLQ_77', 'V.mp4'), 'Chặn (D-97 / Q-HKG-177); tệp không vào danh sách; chép chữ báo. Nhận vào danh sách → Failed'],
      [DONG_PL + ' (không lưu)', 'Form đóng; xóa file sinh ở máy'], DON_TEP_C], 'Negative'),

  t('HKG_PLQ_78', 'File vượt 50MB → ghi nhận thông báo vượt dung lượng (⚠0)', P.concat([PRE_TEP, PRE_50, PRE_00('Q-HKG-26 / Q-HKG-177')]), 'Form phiếu không lưu · ' + FTEN('PLQ_78', '50MB+1.pdf') + ' = bản sao ' + FX('boundary/boundary_pdf_50MB_vuot_moi_nguong.pdf') + ' (52.428.800 byte) nối thêm 1 byte (PowerShell `Add-Content -NoNewline -Value "x"`) — ghi kích thước byte thật',
    ['Sinh file theo Test Data, ghi kích thước',
      MO_TAO_PL + ' → «Thêm tài liệu»',
      ['Chọn ' + FTEN('PLQ_78', '50MB+1.pdf'), GHI('Q-HKG-177', 'nhận hay chặn; chữ thông báo («Tài liệu không được quá 50MB» QLPLYK_76 ≠ «Tài liệu vượt quá 50MB. Vui lòng kiểm tra lại!» PBQCHPH_41)')],
      [DONG_PL + ' (không lưu)', 'Form đóng; xóa file sinh ở máy'], DON_TEP_C], 'Boundary'),

  t('HKG_PLQ_79', 'File đúng 50MB theo 1024² (52.428.800 byte) và theo 10⁶ (50.000.000 byte) → ghi nhận nhận hay chặn (⚠0)', P.concat([PRE_TEP, PRE_50, PRE_00('Q-HKG-26')]), TD('PLQ_79') + ' · tệp ' + FX_DOI('PLQ_79', 'boundary/boundary_pdf_50MB_vuot_moi_nguong.pdf', '50MB.pdf') + ' (52.428.800 byte = 50 × 1024²) · tệp ' + FTEN('PLQ_79', '50e6.pdf') + ' = bản sao ' + FX('valid/valid_pdf_1MB.pdf') + ' nới độ dài lên đúng 50.000.000 byte (PowerShell `$s=[IO.File]::Open("<đường dẫn>","Open"); $s.SetLength(50000000); $s.Close()`) — ghi kích thước byte thật',
    ['Sinh ' + FTEN('PLQ_79', '50e6.pdf') + ' theo Test Data, ghi kích thước',
      MO_TAO_PL + ' → ' + DIEN_PL('PLQ_79') + ' → «Thêm tài liệu»',
      ['Chọn ' + FTEN('PLQ_79', '50MB.pdf') + '; ghi thời gian tải', GHI('Q-HKG-26', 'mốc 1024²: nhận hay chặn; chép chữ')],
      ['«Thêm tài liệu» → chọn ' + FTEN('PLQ_79', '50e6.pdf'), GHI('Q-HKG-26', 'mốc 10⁶: nhận hay chặn; chép chữ')],
      ['Nếu nhận tệp nào: «Hoàn thành» → mở lại', 'Chép tệp nào còn'],
      DONG_PL, DON_PL_TEP + '. Xóa file sinh ở máy'], 'Boundary'),

  t('HKG_PLQ_80', 'File 0 byte không nhận; PE đổi đuôi .pdf cho nhận theo đuôi', PF, 'Form phiếu không lưu · ' + FX_DOI('PLQ_80', 'empty/empty_pdf_0B.pdf', 'Rong.pdf') + ' · ' + FX_DOI('PLQ_80', 'security/security_double_ext_hoa-don.exe.pdf', 'Gia.pdf'),
    [MO_TAO_PL + ' → «Thêm tài liệu»',
      ['Chọn ' + FTEN('PLQ_80', 'Rong.pdf') + ' (0 byte)', 'Không upload được (D-97/D-99); tệp không vào danh sách; chép chữ. Nhận vào danh sách → Failed'],
      ['Chọn ' + FTEN('PLQ_80', 'Gia.pdf') + ' (nội dung PE, đuôi .pdf)', 'Cho nhận theo đuôi .pdf (D-99 / N-24 / #8515 Done); vào danh sách / File chờ. Chặn → Failed'],
      [DONG_PL + ' (không lưu)', 'Form đóng, không có phiếu'], DON_TEP_C], 'Negative'),

  t('HKG_PLQ_81', 'Xem file gốc → trình xem mở đúng nội dung; không bắt buộc nút < >', PF, TD('PLQ_81') + ' · ' + FX_DOI('PLQ_81', 'valid/valid_pdf_1KB.pdf', 'A.pdf') + ' · ' + FX_DOI('PLQ_81', 'valid/valid_jpg_500KB.jpg', 'B.jpg'),
    [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_81') + ' → ' + THEM_TEP(FTEN('PLQ_81', 'A.pdf')),
      [XEM_TEP('PLQ_81', 'A.pdf'), 'Trình xem mở nội dung PDF (D-97: không bắt buộc nút < >)'],
      ['Đóng trình xem → ' + THEM_TEP(FTEN('PLQ_81', 'B.jpg')) + ' → ' + XEM_TEP('PLQ_81', 'B.jpg'), 'Trình xem mở đúng B.jpg; có/không nút < > đều đạt (không chấm FAIL vì thiếu < >)'],
      'Đóng trình xem → ' + DONG_PL + ' (không lưu)', DON_PL_TEP], 'UI'),

  t('HKG_PLQ_82', 'Vừa tải file là xem/tải được; tải từ danh sách và trình xem → đúng tên, mở được', PF, TD('PLQ_82') + ' · ' + FX_DOI('PLQ_82', 'valid/valid_pdf_1KB.pdf', 'Tai.pdf'),
    [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_82') + ' → ' + THEM_TEP(FTEN('PLQ_82', 'Tai.pdf')),
      [XEM_TEP('PLQ_82', 'Tai.pdf'), 'Vừa thêm tệp là mở trình xem được (D-97); đóng trình xem'],
      ['«Hoàn thành» → ở danh sách tệp bấm icon Tải', HT_OK + '; file tải về tên `QA-AUTOTEST PLQ_82 <RUN_ID> Tai.pdf`, mở được (QLPLYK_79)'],
      [XEM_TEP('PLQ_82', 'Tai.pdf') + ' → bấm Tải trong trình xem', 'Như trên (QLPLYK_85, QLPLYK_87, #4573)'],
      'Đóng trình xem → ' + DONG_PL, DON_PL_TEP + '. Xóa file đã tải ở máy'], 'Positive'),

  t('HKG_PLQ_83', 'Trình xem có nút X; Toàn màn hình → Thu nhỏ → X đóng được', PF, 'Form phiếu không lưu · ' + FX_DOI('PLQ_83', 'valid/valid_pdf_1KB.pdf', 'Xem.pdf'),
    [MO_TAO_PL + ' → ' + THEM_TEP(FTEN('PLQ_83', 'Xem.pdf')) + ' → ' + XEM_TEP('PLQ_83', 'Xem.pdf'),
      ['Đọc chân trình xem', 'Có nút X (D-97); thiếu X → Failed'],
      ['Bấm «Toàn màn hình»', 'Trình xem phủ toàn màn hình (QLPLYK_86)'],
      ['Bấm «Thu nhỏ»', 'Về kích thước cũ (QLPLYK_89)'],
      ['Bấm X', 'Trình xem đóng, về form (QLPLYK_90)'],
      [DONG_PL + ' (không lưu)', 'Form đóng, không có phiếu'], DON_TEP_C], 'UI'),

  t('HKG_PLQ_84', 'Xóa file khỏi danh sách → Hoàn thành → mở lại không còn file', PF, TD('PLQ_84') + ' · ' + FX_DOI('PLQ_84', 'valid/valid_pdf_1KB.pdf', 'Xoa.pdf'),
    [[MO_TAO_PL + ' → ' + DIEN_PL('PLQ_84') + ' → ' + THEM_TEP(FTEN('PLQ_84', 'Xoa.pdf')) + ' → «Hoàn thành»', HT_OK],
      ['Ở danh sách tệp bấm icon Xóa của ' + FTEN('PLQ_84', 'Xoa.pdf') + ' (có hỏi thì đồng ý)', 'Tệp mất khỏi danh sách (QLPLYK_80)'],
      [HT + ' → ' + DONG_PL + ' → ' + MO_LAI(TEN('PLQ_84')), '«Chưa có tệp nào.»'],
      DONG_PL, DON_PL_TEP], 'Positive'),

  // ───────── UC-08 Nội dung phiếu ─────────
  t('HKG_PLQ_85', 'Nội dung biểu quyết trống → Hoàn thành: lỗi, không tạo phiếu', PN, TD('PLQ_85') + ' (không được tạo)',
    [MO_TAO_PL + ' → Tiêu đề = ' + TEN('PLQ_85') + ' → ' + TG1 + ' → ' + CHON(O_DH, CT) + ' → ' + CHON(O_BQ, TV) + ' (Nội dung biểu quyết để trống)',
      [HT, '«Nội dung biểu quyết không được để trống» dưới ô (QLPLYK_91; Observed); ' + KHONG_POST],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_85')), '0 dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_86', 'Phiếu 3 vấn đề 3 loại → Hoàn thành → mở Sửa hiện đúng', P, TD('PLQ_86'),
    [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_86').replace(' → Nội dung phiếu: Vấn đề 1 giữ radio «Biểu quyết», Nội dung biểu quyết = ' + VD('PLQ_86'), '') + ' → Vấn đề 1 «Biểu quyết» = ' + VD('PLQ_86', 1) + ' → «Thêm vấn đề» → Vấn đề 2 radio «Chọn 1 phương án» = ' + VD('PLQ_86', 2) + ', ' + PA(1) + ', ' + PA(2) + ' → «Thêm vấn đề» → Vấn đề 3 radio «Chọn nhiều phương án» = ' + VD('PLQ_86', 3) + ', ' + PA(1) + ', ' + PA(2),
      [HT, HT_OK],
      [DONG_PL + ' → ' + MO_LAI(TEN('PLQ_86')), 'Đủ 3 vấn đề đúng loại, nội dung, phương án (QLPLYK_92–97)'],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_87', 'Thêm / nhân bản / xóa vấn đề trong form phiếu được như form mẫu (smoke)', P_PL.concat([GO]), 'Form phiếu không lưu',
    [MO_TAO_PL + ' → Vấn đề 1 = ' + VD('PLQ_87', 1),
      ['«Thêm vấn đề»', 'Có «Vấn đề 2» (D-97)'],
      ['Icon «Nhân bản» ở Vấn đề 1', 'Có «Vấn đề 3» (QLPLYK_95–97); không nhân bản được → Failed'],
      ['Icon «Xóa» ở Vấn đề 2', 'Còn 2 vấn đề, đánh số 1, 2'],
      [DONG_PL, 'Không có dữ liệu để dọn']], 'UI'),

  // ───────── UC-09 Lưu nháp / Hoàn thành / Hủy ─────────
  t('HKG_PLQ_88', 'Đủ thông tin → Hoàn thành một lần: toast, form ở lại `command=Edit` nhãn «Hoạt động»; lưới có dòng «Độc lập» · Hoạt động; không HTTP 500', PN, TD('PLQ_88'),
    [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_88'),
      [HT, HT_OK + '; spec gọi trạng thái «Hoàn thành» — D-28: «Hoạt động» là đúng; bấm một lần (không đúp). HTTP 500 / toast lỗi nội bộ → Failed (L-112/#8511; khác HKG_PLQ_94 bấm đúp)'],
      ['Ở Network chép phương thức + URL của request tạo phiếu vừa gửi = REQ_TAO (các case khác dùng tên này)', 'REQ_TAO trả 2xx (không 5xx); chép vào evidence'],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_88')), 'Đúng 1 dòng: Người tạo admin_A, Nơi sử dụng «Độc lập», Trạng thái «Hoạt động» (QLPLYK_98)'],
      [MO_LAI(TEN('PLQ_88')), 'Tiêu đề = ' + TEN('PLQ_88') + '; radio «Chọn thời gian biểu quyết» 1 giờ 0 phút; Người điều hành = ' + CT + '; người biểu quyết = ' + TV + '; Vấn đề 1 «Biểu quyết» = ' + VD('PLQ_88')],
      DONG_PL, DON_PL], 'Happy path'),

  t('HKG_PLQ_89', 'Đủ thông tin → Lưu nháp → «Bản nháp», không có Chạy phiếu', P, TD('PLQ_89'),
    [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_89'),
      ['Bấm «Lưu nháp»', 'Toast lưu thành công (chép chữ); nhãn vẫn «Bản nháp»'],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_89')), 'Trạng thái «Bản nháp»; không có «Chạy phiếu» (QLPLYK_156, QLPLYK_232)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_90', 'Lưu nháp khi thiếu Người điều hành / người biểu quyết → ghi nhận chặn hay cho lưu nháp', P, TD('PLQ_90', ' A (thiếu điều hành), ' + TEN('PLQ_90', 'B') + ' (thiếu biểu quyết)'),
    [MO_TAO_PL + ' → ' + DU_TRU_TP('PLQ_90', 'A') + ' → ' + CHON(O_BQ, TV) + ' (Người điều hành trống)',
      ['Bấm «Lưu nháp»', GHI('Q-HKG-178', 'chặn hay cho lưu nháp (QLPLYK_64 chặn ≠ PBQCHPH_55 cho); chép chữ') + '; toast nếu có: ' + CT_GOC('HKG_PLQ_42')],
      DONG_PL + ' → ' + MO_TAO_PL + ' → ' + DU_TRU_BQ('PLQ_90', 'B') + ' (ô biểu quyết trống)',
      ['Bấm «Lưu nháp»', GHI('Q-HKG-178', 'như trên')],
      [DONG_PL + ' → ' + TIM_PL('`PLQ_90 <RUN_ID>`'), 'Chép số dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_91', 'Bản nháp → Sửa → Hoàn thành → «Hoạt động», có Chạy phiếu', P, TD('PLQ_91'),
    [[NHAP_PL('PLQ_91'), 'Bản nháp'],
      [SUA_PL(TEN('PLQ_91')) + ' → «Hoàn thành»', 'Toast thành công, nhãn «Hoạt động»'],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_91')), 'Trạng thái «Hoạt động», có «Chạy phiếu» (QLPLYK_212)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_92', 'Hoạt động → Sửa → Lưu nháp → ghi nhận quay về Bản nháp được không', P, TD('PLQ_92'),
    [[TAO_PL('PLQ_92'), HT_OK],
      [SUA_PL(TEN('PLQ_92')) + '; tìm nút «Lưu nháp»', GN('còn nút «Lưu nháp» không')],
      ['Nếu có: bấm «Lưu nháp» → ' + DONG_PL + ' → ' + TIM_PL(TEN('PLQ_92')), GN('trạng thái sau đó (QLPLYK_211)')],
      DON_PL], 'Positive'),

  t('HKG_PLQ_93', 'Sau Hoàn thành (form còn mở ở command=Edit) sửa tiếp → Hoàn thành lần 2 → không sinh phiếu thứ hai', P, TD('PLQ_93') + ' → đổi thành ' + TEN('PLQ_93', 'Lần2'),
    [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_93'),
      [HT, HT_OK],
      ['Không đóng form: Tiêu đề = ' + TEN('PLQ_93', 'Lần2') + ' → «Hoàn thành»; ở Network chép phương thức + URL request lần 2', 'Chép nguyên văn; phần chấm ở bước 4'],
      [DONG_PL + ' → ' + TIM_PL('`PLQ_93 <RUN_ID>`'), 'Đúng 1 dòng, tiêu đề «Lần2»; 2 dòng → Failed'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_94', 'Bấm Hoàn thành 2 lần thật nhanh → chỉ 1 phiếu', PN, TD('PLQ_94'),
    [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_94'),
      ['Double-click «Hoàn thành»; F12 › Network đếm số request REQ_TAO (HKG_PLQ_88)', 'Nút khóa sau lần đầu hoặc lần 2 không tạo bản ghi mới; chép số request'],
      [DONG_PL + ' → ' + TIM_PL(TEN('PLQ_94')), 'Đúng 1 dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_95', 'Nhập dở → Hủy → không có phiếu mới', PN, TD('PLQ_95') + ' (không được tạo)',
    [MO_TAO_PL + ' → Tiêu đề = ' + TEN('PLQ_95') + ' → ' + ND('PLQ_95'),
      ['Bấm «Hủy» (có hộp hỏi thì đồng ý)', 'Form đóng (QLPLYK_101); ' + KHONG_POST],
      [TIM_PL(TEN('PLQ_95')), '0 dòng'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_96', 'Nhập dở → X / Esc → phải hỏi xác nhận; đồng ý đóng thì không có phiếu mới', P, TD('PLQ_96') + ' (không được tạo)',
    [MO_TAO_PL + ' → Tiêu đề = ' + TEN('PLQ_96') + ' → ' + ND('PLQ_96'),
      ['Nhấn Esc', 'Có hộp hỏi bỏ thay đổi (D-97 / Q-HKG-68 / L-77). Không hỏi → Failed'],
      ['Nếu form còn: bấm X', 'Cũng phải hỏi; đồng ý đóng'],
      [TIM_PL(TEN('PLQ_96')), '0 dòng (QLPLYK_102)'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_97', 'F5 khi đang ở `?surveyId=…&command=Edit` → mở lại đúng phiếu, không mất dữ liệu đã lưu', P, TD('PLQ_97'),
    [[MO_TAO_PL + ' → ' + DIEN_PL('PLQ_97') + ' → «Hoàn thành»', HT_OK],
      ['Nhấn F5', GHI('Q-HKG-55', 'mở lại form cùng phiếu hay về lưới')],
      ['Nếu form mở lại: đọc Tiêu đề, thời gian, người', 'Khớp dữ liệu đã lưu'],
      DONG_PL, DON_PL], 'UI'),

  // ───────── UC-10 Sửa phiếu theo trạng thái ─────────
  t('HKG_PLQ_98', 'Sửa phiếu Hoạt động: đổi tiêu đề, thời gian, người biểu quyết, thêm vấn đề → lưu → lưới và chi tiết đổi đúng', P, TD('PLQ_98') + ' → ' + TEN('PLQ_98', 'Sửa'),
    [[TAO_PL('PLQ_98'), HT_OK],
      SUA_PL(TEN('PLQ_98')) + ' → Tiêu đề = ' + TEN('PLQ_98', 'Sửa') + ' → ô giờ = `2` → ' + CHON(O_BQ, HO_TRO) + ' → «Thêm vấn đề» → Vấn đề 2 = ' + VD('PLQ_98', 2),
      [HT, LUU_SUA],
      [DONG_PL + ' → ' + TIM_PL('`PLQ_98 <RUN_ID>`'), 'Đúng 1 dòng tiêu đề «Sửa», vẫn «Hoạt động»'],
      [MO_LAI(TEN('PLQ_98', 'Sửa')), 'Giờ = 2; người biểu quyết có ' + TV + ' và ' + HO_TRO + '; 2 vấn đề (QLPLYK_212)'],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_99', 'Sửa phiếu Đang biểu quyết: chỉ Lưu / Hủy, không Thêm vấn đề / Nhân bản; đổi Tiêu đề → lưới đổi, vẫn Đang biểu quyết', PG, TD('PLQ_99') + ' → ' + TEN('PLQ_99', 'Sửa'),
    [[PL_DANG('PLQ_99').join(' → '), 'Đang biểu quyết'],
      [SUA_PL(TEN('PLQ_99')), 'Form «Cập nhật phiếu biểu quyết» nhãn «Đang biểu quyết»; nút chỉ «Lưu», «Hủy»; không có «Thêm vấn đề», «Nhân bản» (Observed; QLPLYK_214)'],
      ['Tiêu đề = ' + TEN('PLQ_99', 'Sửa') + ' → «Lưu»', LUU_SUA],
      [DONG_PL + ' → ' + TIM_PL('`PLQ_99 <RUN_ID>`'), 'Tiêu đề «Sửa», trạng thái «Đang biểu quyết»'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_100', 'Đang biểu quyết: thêm người biểu quyết mới → người đó thấy phiếu ở «Phiếu của tôi» với «Tham gia biểu quyết»', PG.concat(['- Người thêm mới là `thu_ky` (QA-AUTOTEST Thư ký) — tài khoản có trong account.md']), TD('PLQ_100'),
    [[PL_DANG('PLQ_100').join(' → '), 'Đang biểu quyết'],
      [SUA_PL(TEN('PLQ_100')) + ' → ' + CHON(O_BQ, TK) + ' → «Lưu»', LUU_SUA],
      ['Đăng xuất, đăng nhập `thu_ky` → «Quản lý phiếu» → «Phiếu của tôi» → ' + TIM_PL(TEN('PLQ_100')), 'Có dòng, nút «Tham gia biểu quyết» (QLPLYK_214)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_101', 'Đang biểu quyết: bỏ người đã gửi phiếu khỏi danh sách → ghi nhận kết quả còn tính phiếu của họ không', PG, TD('PLQ_101', ' (biểu quyết: Thành viên, Hỗ trợ)'),
    [[PL_DANG('PLQ_101', '', { them: CHON(O_BQ, HO_TRO) }).join(' → '), 'Đang biểu quyết'],
      [TV_PL(TEN('PLQ_101')) + ' → «Tham gia biểu quyết» → chọn «Đồng ý» → «Gửi phiếu»', 'Nút đổi «Xem / sửa phiếu đã gửi» (Observed)'],
      'Đăng xuất, đăng nhập `admin_A` → ' + MO_PL + ' → ' + SUA_PL(TEN('PLQ_101')) + ' → bấm × trên thẻ «' + TV + '» → «Lưu»',
      [KQ_PL(TEN('PLQ_101')), GHI('Q-HKG-179', '«Tổng thành phần», «Đã biểu quyết» còn tính phiếu của Thành viên không')],
      '«Đóng» modal', DON_PL], 'Negative'),

  t('HKG_PLQ_102', 'Đang biểu quyết: rút ngắn thời gian xuống dưới thời gian đã trôi → ghi nhận chặn hay tự Kết thúc', PG, TD('PLQ_102', ' (thời gian 1 giờ)'),
    [[PL_DANG('PLQ_102').join(' → '), 'Đang biểu quyết; ghi giờ chạy'],
      'Chờ ≥ 2 phút',
      [SUA_PL(TEN('PLQ_102')) + ' → ô giờ = `0`, ô phút = `1` → «Lưu»', GHI('Q-HKG-179', 'chặn (chép chữ) hay lưu')],
      [DONG_PL + ' → F5 → ' + TIM_PL(TEN('PLQ_102')), GHI('Q-HKG-179', 'trạng thái sau đó: vẫn Đang biểu quyết hay tự Kết thúc')],
      DON_PL], 'Negative'),

  t('HKG_PLQ_103', 'Đang biểu quyết: ghi nhận nội dung vấn đề / phương án còn sửa được không', PG, TD('PLQ_103'),
    [[PL_DANG('PLQ_103').join(' → '), 'Đang biểu quyết'],
      [SUA_PL(TEN('PLQ_103')) + ' → bấm vào ô Nội dung biểu quyết, gõ thêm « sửa»', GHI('Q-HKG-179', 'ô còn sửa được không (spec QLPLYK_214 chỉ liệt kê Tiêu đề, thời gian, người, tệp)')],
      ['Nếu sửa được: «Lưu» → mở lại', 'Chép nội dung sau lưu'],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_104', 'Kết thúc / Đã công bố: không có icon Sửa; mở thẳng URL `?surveyId=…&command=Edit` → chỉ đọc hoặc bị chặn', PG, TD('PLQ_104', ' KT, ' + TEN('PLQ_104', 'CB')),
    [[MO_TAO_PL + ' → ' + DIEN_PL('PLQ_104', 'KT') + ' → «Hoàn thành» → chép URL `?surveyId=…&command=Edit` = URL_KT → ' + DONG_PL, 'Có URL_KT'],
      [CHAY_PL(TEN('PLQ_104', 'KT')) + ' → ' + KT_PL(TEN('PLQ_104', 'KT')), 'Kết thúc'],
      [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_104', 'CB') + ' → «Hoàn thành» → chép URL `?surveyId=…&command=Edit` = URL_CB → ' + DONG_PL + ' → ' + CHAY_PL(TEN('PLQ_104', 'CB')) + ' → ' + KT_PL(TEN('PLQ_104', 'CB')) + ' → ' + W.CBO_PL(TEN('PLQ_104', 'CB')), 'Có URL_CB; Đã công bố'],
      [TIM_PL('`PLQ_104 <RUN_ID>`') + '; đọc cột Hành động 2 dòng', 'Không dòng nào có «Sửa» (QLPLYK_216, QLPLYK_217)'],
      ['Dán URL_KT vào thanh địa chỉ → Enter; thử sửa Tiêu đề và bấm Lưu / Hoàn thành nếu có', 'Form chỉ đọc hoặc bị chặn; lưu được → Failed'],
      ['Lặp bước 5 với URL_CB', 'Form chỉ đọc hoặc bị chặn; lưu được → Failed'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_105', 'Sửa rồi Hủy / X → dữ liệu như cũ', P, TD('PLQ_105'),
    [[TAO_PL('PLQ_105'), HT_OK],
      [SUA_PL(TEN('PLQ_105')) + ' → Tiêu đề = ' + TEN('PLQ_105', 'Bỏ') + ' → «Hủy» (có hỏi thì đồng ý)', 'Form đóng (QLPLYK_218)'],
      [SUA_PL(TEN('PLQ_105')) + ' → ô giờ = `5` → X (có hỏi thì đồng ý)', 'Form đóng (QLPLYK_219)'],
      [MO_LAI(TEN('PLQ_105')), 'Tiêu đề và giờ như lúc tạo'],
      DONG_PL, DON_PL], 'Negative'),

  // ───────── UC-11 Sao chép ─────────
  t('HKG_PLQ_106', 'Sao chép phiếu Đã công bố → form tạo mới điền sẵn nội dung; ghi nhận Tiêu đề, thành phần, tệp', PF.concat([PRE_GOC]), TD('PLQ_106', ' (có tệp ' + FTEN('PLQ_106', 'TL.pdf') + ')'),
    [[MO_TAO_PL + ' → ' + DIEN_PL('PLQ_106') + ' → ' + THEM_TEP(FX_DOI('PLQ_106', 'valid/valid_pdf_1KB.pdf', 'TL.pdf')) + ' → «Hoàn thành» → ' + DONG_PL, HT_OK],
      [CHAY_PL(TEN('PLQ_106')) + ' → ' + KT_PL(TEN('PLQ_106')) + ' → ' + W.CBO_PL(TEN('PLQ_106')), 'Đã công bố'],
      [TIM_PL(TEN('PLQ_106')) + ' → icon «Sao chép»', 'Form «Tạo mới phiếu biểu quyết»; Nội dung phiếu = ' + VD('PLQ_106') + ' (QLPLYK_156)'],
      ['Đọc Tiêu đề, Người điều hành, người biểu quyết, tệp', GN('Tiêu đề trống hay giữ; thành phần, tệp có được chép (QLPLYK_157)')],
      DONG_PL + ' (không lưu)', DON_PL_TEP], 'Positive'),

  t('HKG_PLQ_107', 'Sao chép giữ nguyên → Lưu nháp → phiếu mới «Bản nháp», phiếu gốc không đổi', P, TD('PLQ_107', ' Gốc → bản sao ' + TEN('PLQ_107', 'Sao')),
    [[TAO_PL('PLQ_107', 'Gốc'), HT_OK],
      [TIM_PL(TEN('PLQ_107', 'Gốc')) + ' → «Sao chép» → nếu Tiêu đề trống / trùng thì nhập ' + TEN('PLQ_107', 'Sao') + ' → điền thành phần nếu trống → «Lưu nháp»', 'Toast lưu thành công'],
      [DONG_PL + ' → ' + TIM_PL('`PLQ_107 <RUN_ID>`'), 'Bản sao «Bản nháp»; bản gốc vẫn «Hoạt động», tiêu đề không đổi (QLPLYK_156, #4553)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_108', 'Sao chép, đổi nội dung → Hoàn thành → «Hoạt động», chạy được', PG, TD('PLQ_108', ' Gốc → ' + TEN('PLQ_108', 'Sao')),
    [[TAO_PL('PLQ_108', 'Gốc'), HT_OK],
      [TIM_PL(TEN('PLQ_108', 'Gốc')) + ' → «Sao chép» → Tiêu đề = ' + TEN('PLQ_108', 'Sao') + ' → Vấn đề 1 = `QA nội dung sao PLQ_108` → điền thành phần nếu trống → «Hoàn thành»', HT_OK],
      [DONG_PL + ' → ' + CHAY_PL(TEN('PLQ_108', 'Sao')), 'Toast «Chạy phiếu thành công», «Đang biểu quyết» (QLPLYK_157)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_109', 'Sao chép phiếu gắn phiên → ghi nhận Nơi sử dụng của bản sao', P.concat([PRE_PHIEN]), TD('PLQ_109') + ' · phiên ' + TEN('PLQ_109', 'Phiên') + ' có phiếu ' + TEN('PLQ_109', 'Phiếu') + ' → bản sao ' + TEN('PLQ_109', 'Sao'),
    [[TAO_PHIEN('PLQ_109'), 'Phiên Công bố được tạo'], [PL_PHIEN('PLQ_109'), 'Phiếu gắn phiên tạo'],
      [MO_PL + ' → ' + TIM_PL(TEN('PLQ_109', 'Phiếu')) + ' → «Sao chép» → Tiêu đề = ' + TEN('PLQ_109', 'Sao') + ' → điền thành phần nếu trống → «Hoàn thành» → ' + DONG_PL, 'Lưu được'],
      [TIM_PL(TEN('PLQ_109', 'Sao')), GN('Nơi sử dụng của bản sao: «Độc lập» hay giữ phiên')],
      DON_PL_PHIEN], 'Positive'),

  // ───────── UC-12 Xóa phiếu ─────────
  t('HKG_PLQ_110', 'Xóa phiếu Hoạt động: popconfirm «Xóa phiếu — Bạn có chắc chắn muốn xóa …?» → Xóa → dòng mất, tìm lại 0 dòng', P, TD('PLQ_110'),
    [[TAO_PL('PLQ_110'), HT_OK],
      [TIM_PL(TEN('PLQ_110')) + ' → icon «Xóa» trên dòng', 'Popconfirm có tên phiếu, nút «Hủy» · «Xóa» (QLPLYK_223; tiêu đề spec «Xóa phiếu biểu quyết» khác → ' + SPEC_MM + ')'],
      ['Bấm «Xóa»', 'Toast thành công (chép chữ); dòng mất (QLPLYK_224)'],
      [TIM_PL(TEN('PLQ_110')) + ' → F5 → tìm lại', '0 dòng'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_111', 'Xóa phiếu Đang biểu quyết → không xóa được, phiếu còn; ghi chữ thật', PG, TD('PLQ_111'),
    [[PL_DANG('PLQ_111').join(' → '), 'Đang biểu quyết'],
      [XOA_PL(TEN('PLQ_111')), 'Không xóa được (QLPLYK_228, #3354); ' + GHI('Q-HKG-173', 'chữ toast — Observed «Phiếu đang biểu quyết. Vui lòng thử lại khi phiếu đã kết thúc» ≠ spec «Không thể xóa phiếu đang chạy. Vui lòng thử lại khi phiếu đã được đóng»')],
      [TIM_PL(TEN('PLQ_111')), 'Phiếu còn, vẫn «Đang biểu quyết»; mất → Failed'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_112', 'Xóa phiếu Kết thúc / Đã công bố → xóa được; mất khỏi «Phiếu của tôi» của thanh_vien', PG, TD('PLQ_112', ' KT, ' + TEN('PLQ_112', 'CB')),
    [[PL_KT('PLQ_112', 'KT').join(' → '), 'Kết thúc'], [PL_CB('PLQ_112', 'CB').join(' → '), 'Đã công bố'],
      [TV_PL('`PLQ_112 <RUN_ID>`'), 'Thấy 2 dòng KT và CB (đối chứng, R-59); không thấy → vế «mất khỏi Phiếu của tôi» Blocked'],
      ['Đăng xuất, đăng nhập `admin_A` → ' + MO_PL + ' → ' + XOA_PL(TEN('PLQ_112', 'KT')), 'Xóa thành công (QLPLYK_225)'],
      [XOA_PL(TEN('PLQ_112', 'CB')), 'Xóa thành công (QLPLYK_226)'],
      [TIM_PL('`PLQ_112 <RUN_ID>`'), '0 dòng'],
      [TV_PL('`PLQ_112 <RUN_ID>`'), '0 dòng ở «Phiếu của tôi»'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_113', 'Xóa phiếu Bản nháp → xóa được', P, TD('PLQ_113'),
    [[NHAP_PL('PLQ_113'), 'Bản nháp'],
      [XOA_PL(TEN('PLQ_113')), 'Xóa thành công (QLPLYK_224)'],
      [TIM_PL(TEN('PLQ_113')), '0 dòng'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_114', 'Tick nhiều phiếu (Hoạt động + Kết thúc) → nút Xóa → cả hai mất', PG, TD('PLQ_114', ' A (Hoạt động), ' + TEN('PLQ_114', 'B') + ' (Kết thúc), ' + TEN('PLQ_114', 'C') + ' (Hoạt động, không tick)'),
    [[TAO_PL('PLQ_114', 'A'), HT_OK], [PL_KT('PLQ_114', 'B').join(' → '), 'B Kết thúc'], [TAO_PL('PLQ_114', 'C'), HT_OK],
      TIM_PL('`PLQ_114 <RUN_ID>`') + ' → tick ô đầu dòng A và B',
      ['Bấm nút «Xóa» trên thanh → xác nhận', 'A và B mất; C còn (QLPLYK_225)'],
      DON_PL], 'Positive'),

  t('HKG_PLQ_115', 'Tick lẫn phiếu Đang biểu quyết với Hoạt động → Xóa → ghi nhận xử lý cả lô', PG, TD('PLQ_115', ' A (Hoạt động), ' + TEN('PLQ_115', 'B') + ' (Đang biểu quyết)'),
    [[TAO_PL('PLQ_115', 'A'), HT_OK], [PL_DANG('PLQ_115', 'B').join(' → '), 'B Đang biểu quyết'],
      TIM_PL('`PLQ_115 <RUN_ID>`') + ' → tick A và B',
      ['Bấm «Xóa» → xác nhận', GN('xóa A và báo B, hay chặn cả lô; chép toast') + '; B phải còn (QLPLYK_228) — B mất → Failed'],
      DON_PL], 'Negative'),

  t('HKG_PLQ_116', 'Popconfirm → Hủy → phiếu còn', PN, TD('PLQ_116'),
    [[TAO_PL('PLQ_116'), HT_OK],
      [TIM_PL(TEN('PLQ_116')) + ' → icon «Xóa» → «Hủy»', 'Popconfirm đóng, dòng còn (QLPLYK_227); không có request xóa'],
      DON_PL], 'Negative'),

  // ───────── UC-13 An toàn thông tin ─────────
  t('HKG_PLQ_117', 'thanh_vien gọi `POST /api/survey` bằng phiên của mình → 4xx (kỳ vọng 403), không tạo phiếu', [DN_ADMIN, '- ' + MO_PL, GO, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`'], TD('PLQ_117', ' (admin_A tạo để lấy mẫu request) · phiếu phát lại ' + TEN('PLQ_117', 'TV')),
    [[LAY_MAU_REQ(MO_TAO_PL + ' → ' + DIEN_PL('PLQ_117') + ' → «Hoàn thành»', 'POST /api/survey'), HT_OK + '; đã chép lệnh fetch'],
      DONG_PL,
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'POST /api/survey', 'trong body đổi tiêu đề thành `QA-AUTOTEST PLQ_117 <RUN_ID> TV`'), KV_403],
      ['Cửa sổ 1: ' + TIM_PL(TEN('PLQ_117', 'TV')), '0 dòng. Nếu server lỡ trả 2xx: có dòng → Failed, dọn ở bước Sau case'],
      DON_PL], 'Security'),

  t('HKG_PLQ_118', 'thanh_vien gọi `PUT /api/survey/run/<id>` phiếu mình không điều hành → 4xx (kỳ vọng 403), trạng thái không đổi', [DN_ADMIN, '- ' + MO_PL, GO, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `thanh_vien`'], TD('PLQ_118', ' A (bị phát lại), ' + TEN('PLQ_118', 'B') + ' (lấy mẫu request)'),
    [[TAO_PL('PLQ_118', 'A'), HT_OK + '; ghi `surveyId` trên URL = ID_A'],
      [TAO_PL('PLQ_118', 'B'), HT_OK],
      [LAY_MAU_REQ(CHAY_PL(TEN('PLQ_118', 'B')), 'PUT /api/survey/run/…'), 'Đã chép lệnh fetch; B Đang biểu quyết'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'PUT /api/survey/run/…', 'thay ID trong đường dẫn bằng ID_A'), KV_403],
      ['Cửa sổ 1: F5 → ' + TIM_PL(TEN('PLQ_118', 'A')), 'A vẫn «Hoạt động»; đổi sang Đang biểu quyết → Failed'],
      DON_PL], 'Security'),

  t('HKG_PLQ_119', 'chu_tri gọi `DELETE` phiếu do admin_A tạo → 4xx (kỳ vọng 403), phiếu còn', [DN_ADMIN, '- ' + MO_PL, GO, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `admin_A`, cửa sổ 2 (ẩn danh) `chu_tri`'], TD('PLQ_119', ' A (bị phát lại), ' + TEN('PLQ_119', 'B') + ' (lấy mẫu request)'),
    [[TAO_PL('PLQ_119', 'A', { dh: TK }), HT_OK + '; ghi `surveyId` = ID_A (Người điều hành = Thư ký, để chu_tri không có quan hệ nào với phiếu A)'],
      [TAO_PL('PLQ_119', 'B'), HT_OK],
      [LAY_MAU_REQ(XOA_PL(TEN('PLQ_119', 'B')), 'DELETE …/survey…') + ' (ghi đúng đường dẫn và phương thức thật)', 'Đã chép lệnh fetch; B đã xóa'],
      BEARER('chu_tri') + ' (cửa sổ 2)',
      [PHAT_LAI('chu_tri', 'DELETE …/survey…', 'thay ID trong đường dẫn bằng ID_A'), KV_403],
      ['Cửa sổ 1: ' + TIM_PL(TEN('PLQ_119', 'A')), 'A còn; mất → Failed'],
      DON_PL], 'Security'),

  t('HKG_PLQ_120', 'Tiêu đề phiếu chứa thẻ HTML onerror → hiện dạng text ở lưới, popconfirm, «Phiếu của tôi», modal kết quả', PG.concat([LANE_SEC]), TD('PLQ_120') + ' · Tiêu đề = `QA-AUTOTEST PLQ_120 <RUN_ID> ' + XSS + '`',
    [[MO_TAO_PL + ' → ' + DIEN_PL('PLQ_120').replace('Tiêu đề = ' + TEN('PLQ_120'), 'Tiêu đề = `QA-AUTOTEST PLQ_120 <RUN_ID> ' + XSS + '`') + ' → «Hoàn thành» → ' + DONG_PL, 'Lưu được hoặc chặn có thông báo; không 5xx'],
      [TIM_PL('`PLQ_120 <RUN_ID>`'), 'Tiêu đề hiện nguyên văn dạng chữ; Console `document.title` không phải «XSS»'],
      ['Icon «Xóa» → đọc popconfirm → «Hủy»', 'Dạng chữ; `document.title` không phải «XSS»'],
      [CHAY_PL('`PLQ_120 <RUN_ID>`') + ' → ' + KQ_PL('`PLQ_120 <RUN_ID>`'), 'Tiêu đề trong modal dạng chữ; `document.title` không phải «XSS»'],
      ['«Đóng» modal → ' + TV_PL('`PLQ_120 <RUN_ID>`'), 'Dạng chữ ở «Phiếu của tôi»; `document.title` không phải «XSS» (mục 19 checklist)'],
      DON_PL], 'Security'),

  // ───────── Bổ sung sau review Jordan W5 (R-64) ─────────
  t('HKG_PLQ_121', 'Sau Hoàn thành (form ở `command=Edit`) bấm «Hủy» → form đóng, phiếu vẫn «Hoạt động», dữ liệu giữ nguyên', PN, TD('PLQ_121'),
    [MO_TAO_PL + ' → ' + DIEN_PL('PLQ_121'),
      [HT, HT_OK],
      ['Không sửa gì, bấm «Hủy» (có hộp hỏi thì đồng ý)', 'Form đóng; Network không có request xóa / cập nhật phiếu sau lúc bấm «Hủy»'],
      [TIM_PL(TEN('PLQ_121')), 'Đúng 1 dòng, «Độc lập» · «Hoạt động» (case gốc của bước đóng form sau Hoàn thành, R-55)'],
      [MO_LAI(TEN('PLQ_121')), 'Tiêu đề, 1 giờ 0 phút, Người điều hành ' + CT + ', người biểu quyết ' + TV + ', Vấn đề 1 như lúc tạo'],
      DONG_PL, DON_PL], 'Positive'),

  t('HKG_PLQ_122', 'Phát lại request tạo phiếu với tiêu đề 300 ký tự → 4xx hoặc lưu đã cắt — ghi nhận; KHÔNG được lưu đủ 300', [DN_ADMIN, '- ' + MO_PL, GO, LANE_SEC, NET], TD('PLQ_122') + ' (lấy mẫu request) · tiêu đề phát lại = `QA-AUTOTEST PLQ_122 <RUN_ID> L` + lặp «a» cho đủ 300 ký tự',
    [[LAY_MAU_REQ(MO_TAO_PL + ' → ' + DIEN_PL('PLQ_122') + ' → «Hoàn thành»', 'REQ_TAO (request tạo phiếu, HKG_PLQ_88)'), HT_OK + '; đã chép lệnh fetch'],
      DONG_PL,
      ['Ở Console cửa sổ `admin_A` dán lệnh vừa chép, trong body đổi tiêu đề thành chuỗi 300 ký tự ở Test Data → chạy → ghi mã HTTP và thân phản hồi', 'Ghi nhận: 4xx, hoặc 2xx — ' + GHI('Q-HKG-168', 'server chặn hay cắt')],
      [TIM_PL('`PLQ_122 <RUN_ID> L`') + '; mở Sửa dòng đó (nếu có), bấm vào ô Tiêu đề, Console gõ `document.activeElement.value.length`', 'Không có dòng, hoặc `.length` ≤ 256; `.length` = 300 → Failed (vượt maxlength 256 của form — Observed §1.6)'],
      DONG_PL + ' (nếu mở)', DON_PL], 'Security'),

  t('HKG_PLQ_123', 'Tìm phiếu bằng chữ thường / không dấu với tiêu đề có dấu → ghi nhận', P, TD('PLQ_123', ' Phiếu Đợt Một'),
    [[TAO_PL('PLQ_123', 'Phiếu Đợt Một'), HT_OK],
      [TIM_PL('`plq_123 <RUN_ID> phiếu đợt một`'), GHI('Q-HKG-76', 'tìm chữ thường có ra dòng không')],
      [TIM_PL('`PLQ_123 <RUN_ID> Phieu Dot Mot`'), GHI('Q-HKG-76', 'tìm không dấu có ra dòng không')],
      DON_PL], 'Negative'),
];

module.exports = CASES;
