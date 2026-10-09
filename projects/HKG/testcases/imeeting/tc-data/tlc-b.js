// Sheet «Tài liệu phiên - Chủ đề, duyệt» — phần B: HKG_TLC_60…102 (UC-04 Người chuẩn bị & truy cập · UC-05 Công tắc chủ đề & luồng duyệt; 98–102 bổ sung sau Jordan W4)
// Luồng duyệt: thanh_vien (người chuẩn bị) tải ở màn chờ › «Tài liệu cá nhân»; người duyệt thao tác ở panel Quản trị (L-01). Tài liệu Đã duyệt làm tiền đề: chu_tri tải trong phòng (§13 câu 4).
const W = require('./_w4');
const { TIEU, TAOP, GUIDUYET, MC, THE, SC3, GHI, SAN, FX_PRE, CD, FTEN, MO_SUA, THEM_CD, UP, LUU, MO_LAI, DONG_HUY, CHON, ND_DUYET, UYQ, PRE_ND, TAT_TDD, VAO_CT, TL_CT, PRE_TLCT, QT, PRE_L01, PRE_L01_DUNG, PRE_CB, PRE_TL_CB, SC4_TV, DON_CN, GN, SPEC_MM, TD, ND2, BB, TP } = W;
const { TK, TV, HT, DVI, O_DC, O_DCD, O_CB, O_TC, DONG_DB, PB, PF, TAO, MO_CD, TRONG, F, TEN, DONG_LAI, CB_CD, CONGBO_X, TV_TLPH, ROI, PRE_84, DON, DON_F, HOAN, G_TDD, PRE_GTDD, LYDO_LOI, t } = require('./tlc-a').H;

// ───── Tiên quyết ─────
const PCB = PB.concat([PRE_CB]);
const PCBF = PCB.concat([FX_PRE]);
const PRE_TLTV = '- Đường `thanh_vien` (người chuẩn bị) thêm tài liệu vào chủ đề ở màn chờ mới quan sát một phần (KS 2026-10-08: mục «Tài liệu cá nhân» có bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt, hàng chủ đề có nút «…» (Thêm hành động)). Không tìm được lối thêm tài liệu → bước dựng hỏng, case Blocked, không Failed';
const PRE_TK_QT = '- `thu_ky` mở được panel Quản trị và Duyệt được (case gốc HKG_QTP_35). HKG_QTP_35 Failed/Blocked → case này Blocked, không Failed';
const PRE_CHO = '- Lối vào phiên Chờ duyệt (chưa Công bố) của `thanh_vien` chưa quan sát — Trang chủ / Lịch quan sát mới thấy phiên Công bố (Q-HKG-146). Không tìm thấy phiên ở Trang chủ, «Lịch họp cá nhân», «Phiên họp» → case Blocked, không Failed';
const PRE_ND_TB = '- Thông báo trong ứng dụng đọc ở biểu tượng chuông đầu trang; email không kiểm (phiên dựng với «Gửi Email» tắt)';

// ───── Thao tác ─────
const SW_SAU = ', bật công tắc «Chuẩn bị tài liệu sau khi công bố»';
const SW_SAU_TAT = ', công tắc «Chuẩn bị tài liệu sau khi công bố» để Tắt (mặc định — HKG_TSP_105)';
const CB_TV = CHON(O_CB, TV);
const TL_TV = (m, file) => MC('thanh_vien', m) + ' → menu trái «Tài liệu cá nhân» → ở hàng chủ đề ' + CD(m) + ' bấm «…» (Thêm hành động) → «Thêm tài liệu» → chọn ' + file + ' → «Xác nhận»';
const FT = (m, ten = 'TL1.pdf') => FTEN(m, ten);
const DOC_TV = (file) => 'Menu trái «Tài liệu cá nhân» (`thanh_vien`) → tải lại trang → đọc cột «Trạng thái» của dòng ' + file + ' và bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt';
const QT_DOC = (m, file) => QT(m) + ' → đọc cột «Trạng thái» của dòng ' + file + ' và bộ đếm Tổng / Đã duyệt / Từ chối / Chờ duyệt';
const QUAN_TRI = (alias, m) => 'Đăng xuất, đăng nhập `' + alias + '` → mở «Phiên họp» → tìm ' + TIEU(m) + ' → «Quản trị» → tab «Tài liệu»';
const DUYET = (alias, m, file) => QUAN_TRI(alias, m) + ' → tick dòng ' + file + ' → bấm «Duyệt» trên thanh công cụ → đọc cột «Trạng thái» của dòng';
const TUCHOI = (alias, m, file, lydo) => QUAN_TRI(alias, m) + ' → tick dòng ' + file + ' → bấm «Từ chối» trên thanh công cụ → ô lý do nhập ' + lydo + ' → bấm nút xác nhận của popup (chép nhãn) → đọc cột «Trạng thái»';
const CHUONG = (alias) => 'Đăng xuất, đăng nhập `' + alias + '` → bấm biểu tượng chuông thông báo ở đầu trang → đọc các thông báo mới';
const ND1 = (alias, m) => MC(alias, m) + ' → menu trái «Nội dung» → `ND1 QA` → đọc khối «Tài liệu thuộc nội dung»';
const VAO_LAI_CT = (m) => 'Đăng xuất, đăng nhập `chu_tri` → ' + THE(m) + ' → «Tham gia phiên họp» (đã xác nhận ở lượt trước)';
const BAT_CP = 'Gạt công tắc «Cho phép đồng bộ» sang Bật → nếu hiện ô chọn nội dung thì chọn `ND1 QA` (chép control hiện ra)';
const TL_CT_R = (file) => TL_CT(file) + ' → ' + ROI;
const NDX = (alias, m, nd) => MC(alias, m) + ' → menu trái «Nội dung» → `' + nd + '` → đọc khối «Tài liệu thuộc nội dung»';
// HKG_TLC_84 là case gốc của PRE_TLCT: ở đây trạng thái sau khi tải chính là điều đang kiểm
const PRE_TLCT_84 = PRE_TLCT.replace(', hoặc tài liệu không ở «Đã duyệt»', '') + '. Trạng thái sau khi tải là điều case này kiểm: tải được mà không «Đã duyệt» → Failed, không Blocked';
// nguoi_duyet_tl không thấy phiên (Q-HKG-49/146) → luồng duyệt chạy bằng thu_ky; vế nguoi_duyet_tl giữ Blocked
const VE_ND = (vai, buoc) => '- Vế `nguoi_duyet_tl` làm ' + vai + ' giữ Blocked Q-HKG-49 / Q-HKG-146 (`nguoi_duyet_tl` không thấy phiên — Observed 2026-10-06). Case chạy vế `thu_ky` (vào được panel Quản trị). Khi Q-HKG-49 chốt: chạy lại case, chọn «' + ND_DUYET + '» thay «' + TK + '» ở bước 2 và đăng nhập `nguoi_duyet_tl` thay `thu_ky` ở bước ' + buoc + '. Kết quả ghi hai vế: `thu_ky` chấm theo bước, `nguoi_duyet_tl` Blocked';
const TT_TC = 'nhãn trạng thái từ chối chép nguyên văn (bộ đếm Observed «Từ chối»; nhãn ở dòng chưa quan sát)';
const LYDO = (m) => TEN(m, 'thiếu chữ ký');
const TD_DT = (m, them = '') => TD(m, ' · chủ đề ' + CD(m) + ' · Cá nhân/ Đơn vị chuẩn bị = «' + TV + '»' + them + ' · file ' + F(m));

module.exports = [
  // ───────── UC-04 Người chuẩn bị › Cá nhân/đơn vị chuẩn bị ─────────
  t('HKG_TLC_60', 'Chọn thanh_vien làm người chuẩn bị CĐ1 → Lưu → mở lại còn', PB, TD('TLC_60', ' · chủ đề ' + CD('TLC_60') + ' · Cá nhân/ Đơn vị chuẩn bị = «' + TV + '»'),
    [TAO('TLC_60'),
      [MO_CD('TLC_60') + ' → ' + TRONG('TLC_60') + CB_TV, 'Thẻ «' + TV + '» ở ô «' + O_CB + '» (TLPH_60)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_60'), 'Thẻ «' + TV + '» còn'],
      DON], 'Positive'),

  t('HKG_TLC_61', 'Để trống người chuẩn bị → người tạo phiên (admin_A) là người chuẩn bị: kiểm bằng hành vi — thanh_vien (thành phần, không chuẩn bị) không thêm được tài liệu, người tạo phiên thêm được', PCBF.concat([PRE_TL_CB, '- Đã chạy HKG_TLC_95 và PASS (đối chứng R-59: `thanh_vien` là người chuẩn bị thì thêm được tài liệu ở phiên Công bố qua «Tài liệu cá nhân»). HKG_TLC_95 Failed/Blocked → vế `thanh_vien` (bước 5) Blocked, không Failed', '- Cột «Thành phần chuẩn bị» lấy theo người tải (Observed) nên đọc cột không chứng minh được người chuẩn bị mặc định (R-59) — chấm bằng hành vi ở bước 5–6']), TD('TLC_61', ' · chủ đề ' + CD('TLC_61') + ' · Cá nhân/ Đơn vị chuẩn bị để trống · file ' + F('TLC_61') + ' (admin_A tải), ' + F('TLC_61', 'TL-tv.pdf') + ' (thanh_vien thử tải)'),
    CB_CD('TLC_61', 'để trống ô «' + O_CB + '»').concat([
      [MC('thanh_vien', 'TLC_61') + ' → menu trái «Tài liệu cá nhân» → tìm hàng chủ đề ' + CD('TLC_61') + ' → có nút «…» (Thêm hành động) thì bấm, chép các mục; có «Thêm tài liệu» thì bấm → chọn ' + F('TLC_61', 'TL-tv.pdf') + ' → «Xác nhận»', 'Không thêm được tài liệu vào CĐ1: không có hàng CĐ1, hoặc «…» không có «Thêm tài liệu», hoặc bấm bị chặn (chép nguyên văn) — người chuẩn bị mặc định là người tạo phiên, không phải thành phần khác (TLPH_7, TLPH_12). Thêm được → Failed (dọn ở bước cuối)'],
      ['Đăng xuất, đăng nhập `admin_A` → ' + MO_SUA('TLC_61') + ' → trong CĐ1 đọc ô «' + O_CB + '» → ' + UP(F('TLC_61')), 'Ô «' + O_CB + '» trống; người tạo phiên thêm được: TL1 hiện ở lưới, cột «Thành phần chuẩn bị» = tên hiển thị của `admin_A` (TLPH_7, TLPH_12)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [QUAN_TRI('chu_tri', 'TLC_61') + ' → đọc cột «Thành phần chuẩn bị» của dòng TL1', 'Cột = tên hiển thị của `admin_A`; không có dòng TL1 → Blocked theo HKG_TLT_103 (file mất sau Lưu ở phiên Công bố)'],
      DON_CN('thanh_vien') + '. ' + DON_F]), 'Business rule'),

  t('HKG_TLC_62', 'Chọn đơn vị «Phòng Công nghệ thông tin» làm người chuẩn bị → thẻ đơn vị', PB, TD('TLC_62', ' · chủ đề ' + CD('TLC_62') + ' · Cá nhân/ Đơn vị chuẩn bị = «' + DVI + '»'),
    [TAO('TLC_62'),
      [MO_CD('TLC_62') + ' → ' + TRONG('TLC_62') + 'ô «' + O_CB + '» gõ «Phòng Công nghệ» → chọn dòng «' + DVI + '»', 'Thẻ đơn vị «' + DVI + '» (TLPH_62–63)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_62'), 'Thẻ đơn vị còn'],
      DON], 'Positive'),

  t('HKG_TLC_63', 'Chọn nhiều người chuẩn bị (thanh_vien, ho_tro)', PB, TD('TLC_63', ' · chủ đề ' + CD('TLC_63') + ' · Cá nhân/ Đơn vị chuẩn bị = «' + TV + '», «' + HT + '»'),
    [TAO('TLC_63'),
      [MO_CD('TLC_63') + ' → ' + TRONG('TLC_63') + CB_TV + ' → ' + CHON(O_CB, HT), 'Ô có 2 thẻ (TLPH_64)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_63'), 'Còn đủ 2 thẻ'],
      DON], 'Positive'),

  t('HKG_TLC_64', 'Người chuẩn bị: không chọn trùng; gõ tên không có → «Không tìm thấy kết quả»', PB, TD('TLC_64', ' · «' + TV + '» chọn 2 lần · từ khóa ' + TEN('TLC_64', 'khongtontai')),
    [TAO('TLC_64'),
      [MO_CD('TLC_64') + ' → ' + TRONG('TLC_64') + CB_TV, 'Thẻ «' + TV + '»'],
      ['Ô «' + O_CB + '» gõ lại «' + TV + '» → bấm dòng nếu có', 'Không chọn được lần hai; ô chỉ 1 thẻ (TLPH_61)'],
      ['Ô «' + O_CB + '» xóa chữ, gõ ' + TEN('TLC_64', 'khongtontai'), 'Danh sách rỗng; spec chữ «Không tìm thấy kết quả» (TLPH_65 — ' + LYDO_LOI + ')'],
      DONG_HUY, DON], 'Negative'),

  t('HKG_TLC_65', 'Người chuẩn bị (cá nhân thanh_vien / đơn vị Phòng CNTT) nhận thông báo khi được gán — ghi nhận kênh và chữ', PCB.concat([PRE_ND_TB]), TD('TLC_65', ' · CĐ1 chuẩn bị «' + TV + '» · CĐ2 chuẩn bị đơn vị «' + DVI + '»'),
    [TAO('TLC_65'),
      [MO_CD('TLC_65') + ' → ' + TRONG('TLC_65', 1) + CB_TV + ' → ' + THEM_CD(CD('TLC_65', 2)) + ' → ' + TRONG('TLC_65', 2) + 'ô «' + O_CB + '» gõ «Phòng Công nghệ» → chọn «' + DVI + '» → ' + LUU + ' → Đóng form', 'Toast «Cập nhật phiên họp thành công»'],
      [CHUONG('thanh_vien'), GHI('Q-HKG-134', 'có thông báo được gán chuẩn bị khi phiên mới Lưu (Bản nháp) không; chữ')],
      [CHUONG('quan_ly') + ' (QL lịch Phòng CNTT — D-26)', GHI('Q-HKG-134', '«người chuẩn bị của đơn vị» là ai, có nhận thông báo không')],
      'Đăng xuất, đăng nhập lại `admin_A` → ' + GUIDUYET('TLC_65'),
      CONGBO_X('TLC_65'),
      [CHUONG('thanh_vien') + '; rồi ' + CHUONG('quan_ly'), GHI('Q-HKG-134', 'thông báo có gửi lúc Công bố không, chữ chính xác (TLPH_15, TLPH_63)')],
      DON], 'Business rule'),

  // ───────── UC-04 › Cá nhân/đơn vị/nhóm truy cập chủ đề ─────────
  t('HKG_TLC_66', 'Truy cập CĐ1 = thanh_vien → thanh_vien thấy tài liệu Đã duyệt của CĐ1, ho_tro (thành phần phiên) không thấy', PCBF.concat([PRE_TLCT, PRE_84]), TD('TLC_66', ' · chủ đề ' + CD('TLC_66') + ' · Đồng bộ từ phiên họp Tắt, truy cập = «' + TV + '» · file ' + F('TLC_66') + ' do chu_tri tải'),
    CB_CD('TLC_66', DONG_DB + ' → ' + CHON(O_TC, TV)).concat([VAO_CT('TLC_66'),
      [TL_CT_R(F('TLC_66')), 'TL1 hiện ở CĐ1 kèm «Đã duyệt»; rời phòng về màn chờ'],
      [TV_TLPH('thanh_vien', 'TLC_66'), '`thanh_vien` thấy TL1 dưới CĐ1 (TLPH_67)'],
      [TV_TLPH('ho_tro', 'TLC_66'), '`ho_tro` không thấy TL1 (TLPH_68); thấy → Failed'],
      SC4_TV('chu_tri')]), 'Permission'),

  t('HKG_TLC_67', 'Để trống truy cập CĐ1 → mọi thành phần phiên thấy tài liệu Đã duyệt', PCBF.concat([PRE_TLCT, PRE_84]), TD('TLC_67', ' · chủ đề ' + CD('TLC_67') + ' · Đồng bộ từ phiên họp Tắt, ô truy cập trống · file ' + F('TLC_67') + ' do chu_tri tải'),
    CB_CD('TLC_67', DONG_DB + ' → xóa hết thẻ còn lại ở ô «' + O_TC + '» (ô trống)').concat([VAO_CT('TLC_67'),
      [TL_CT_R(F('TLC_67')), 'TL1 «Đã duyệt»; rời phòng về màn chờ'],
      [TV_TLPH('thanh_vien', 'TLC_67'), '`thanh_vien` thấy TL1 (TLPH_12, TLPH_67)'],
      [TV_TLPH('ho_tro', 'TLC_67'), '`ho_tro` thấy TL1'],
      [TV_TLPH('thu_ky', 'TLC_67'), '`thu_ky` thấy TL1; một thành phần không thấy → Failed'],
      SC4_TV('chu_tri')]), 'Business rule'),

  t('HKG_TLC_68', 'Truy cập chủ đề: chọn nhiều (thanh_vien, ho_tro), không chọn trùng', PB, TD('TLC_68', ' · chủ đề ' + CD('TLC_68') + ' · Đồng bộ Tắt · truy cập «' + TV + '», «' + HT + '»'),
    [TAO('TLC_68'),
      [MO_CD('TLC_68') + ' → ' + TRONG('TLC_68') + DONG_DB + ' → ' + CHON(O_TC, TV) + ' → ' + CHON(O_TC, HT), 'Ô truy cập có 2 thẻ (TLPH_70–72)'],
      ['Ô «' + O_TC + '» gõ lại «' + TV + '» → bấm dòng nếu có', 'Không chọn được lần hai; vẫn 2 thẻ (TLPH_73)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_68'), 'Đồng bộ Tắt; ô truy cập đúng 2 thẻ'],
      DON], 'Positive'),

  t('HKG_TLC_69', '«Đồng bộ từ phiên họp» Bật (mặc định) → chủ trì, thư ký, người tham gia, khách mời, hỗ trợ tự vào ô truy cập, không xóa được', PB.concat(['- Có quyền thêm khách mời ở «Khách mời» (case gốc HKG_TSP_09)']), TD('TLC_69', ' · khách mời ' + TEN('TLC_69', 'KM') + ' · chủ đề ' + CD('TLC_69')),
    [['Mở «Khách mời» → thêm khách ' + TEN('TLC_69', 'KM') + ' → Lưu', 'Khách có trong danh sách'],
      'Mở «Phiên họp» → ' + TAOP('TLC_69', W.TP + ', Khách mời = ' + TEN('TLC_69', 'KM')),
      [MO_CD('TLC_69'), '«Đồng bộ từ phiên họp» Bật; ô «' + O_TC + '» tự có 5 thẻ: «QA-AUTOTEST Chủ trì», «' + TK + '», «' + TV + '», «' + HT + '», khách ' + TEN('TLC_69', 'KM') + ' (TLPH_44; KS 2026-10-08 thấy 4 thành phần khi không có khách)'],
      ['Thử gỡ thẻ «' + TV + '» (bấm x nếu có, hoặc đặt con trỏ cuối ô bấm Backspace)', 'Không gỡ được: thẻ không có x hoặc bấm không mất (TLPH_44)'],
      [LUU + ' → ' + MO_LAI('TLC_69'), 'Vẫn đủ 5 thẻ'],
      SC3 + ' Sau đó mở «Khách mời» → xóa khách ' + TEN('TLC_69', 'KM') + ' → tìm lại «QA-AUTOTEST TLC_69 <RUN_ID>» → 0 dòng; còn → CLEANUP_FAILED'], 'Business rule'),

  t('HKG_TLC_70', 'Thêm tay nguoi_uy_quyen (ngoài thành phần) vào truy cập → Tắt «Đồng bộ từ phiên họp» → thành phần bị gỡ, nguoi_uy_quyen còn', PB, TD('TLC_70', ' · chủ đề ' + CD('TLC_70') + ' · truy cập thêm tay «' + UYQ + '» (không trong thành phần)'),
    [TAO('TLC_70'),
      [MO_CD('TLC_70'), 'Ô truy cập có 4 thành phần (Đồng bộ Bật)'],
      [TRONG('TLC_70') + CHON(O_TC, UYQ), 'Ô có 4 thành phần + «' + UYQ + '»'],
      [DONG_DB, 'Gỡ 4 thẻ thành phần; còn «' + UYQ + '» (TLPH_45–46)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_70'), 'Đồng bộ Tắt; ô chỉ còn «' + UYQ + '»'],
      DON], 'Business rule'),

  t('HKG_TLC_71', 'Đồng bộ đang Bật, thêm ho_tro ở tab «Thông tin phiên họp» → ô truy cập chủ đề tự có ho_tro', PB, TD('TLC_71', ' · phiên tạo không có Người hỗ trợ, thêm «' + HT + '» sau · chủ đề ' + CD('TLC_71')),
    [TAOP('TLC_71', ', Thư ký = «' + TK + '», Người tham gia = «' + TV + '»'),
      [MO_CD('TLC_71'), 'Ô truy cập có Chủ trì, Thư ký, Thành viên; không có «' + HT + '»'],
      ['Bấm tab «Thông tin phiên họp» → Người hỗ trợ = «' + HT + '» → bấm tab «Tài liệu»', GHI('Q-HKG-102', 'ô truy cập cập nhật ngay khi chưa Lưu hay chỉ sau Lưu') + '; ghi có / không thẻ «' + HT + '»'],
      [LUU + ' → ' + MO_LAI('TLC_71'), 'Ô truy cập CĐ1 có thẻ «' + HT + '» (TLPH_44, Note TL 09-08-2024); không có → Failed'],
      DON], 'Business rule'),

  t('HKG_TLC_72', 'Truy cập chủ đề (thanh_vien) đồng bộ xuống truy cập của nhóm / tài liệu thêm sau', PF, TD('TLC_72', ' · chủ đề ' + CD('TLC_72') + ' · Đồng bộ Tắt, truy cập = «' + TV + '» · file ' + F('TLC_72')),
    [TAO('TLC_72'),
      [MO_CD('TLC_72') + ' → ' + TRONG('TLC_72') + DONG_DB + ' → ' + CHON(O_TC, TV), 'Ô truy cập chỉ «' + TV + '»'],
      ['Bấm «Thêm nhóm tài liệu» → popup «Nhóm tài liệu» → đọc công tắc «Đồng bộ từ chủ đề» và ô «Cá nhân/ Đơn vị/ Nhóm truy cập»', 'Ô truy cập nhóm có sẵn «' + TV + '» (kế thừa — TLPH_87, Note meeting 02/08/2024); ghi trạng thái công tắc «Đồng bộ từ chủ đề»'],
      ['Bấm «Hủy» ở popup → ' + UP(F('TLC_72')), 'TL1 ở lưới'],
      ['Ở dòng TL1 bấm «Thêm hành động» → tìm mục cấu hình truy cập của tài liệu → mở', 'Truy cập tài liệu có sẵn «' + TV + '»; không có mục cấu hình truy cập → chép danh sách mục, riêng vế tài liệu Blocked, không Failed'],
      DONG_HUY, DON_F], 'Business rule'),

  // ───────── UC-05 › Toggle «Tự động duyệt» ─────────
  // Nhóm TLC_TDD (73 → 74 → 77): bước 1 dựng phiên; mỗi case thêm chủ đề mới không Lưu rồi hủy thay đổi
  t('HKG_TLC_73', '«Tự động duyệt» mặc định Bật → ô «Người duyệt tài liệu của chủ đề» bị vô hiệu', PB.concat([PRE_GTDD]), TD(G_TDD, ' · chủ đề ' + CD(G_TDD) + ' (không Lưu)'),
    [TAO(G_TDD),
      [MO_CD(G_TDD), '«Tự động duyệt» Bật'],
      ['Bấm vào ô «' + O_DCD + '», gõ «QA»; nhấn Tab từ ô trước tới ô này', 'Ô bị vô hiệu: không mở danh sách, không nhận chữ (Observed «bị khóa»; TLPH_47, Note TL 09-08-2024)'],
      DONG_HUY, HOAN(G_TDD, 'HKG_TLC_77')], 'Business rule'),

  t('HKG_TLC_74', 'Tắt «Tự động duyệt» → ô Người duyệt chủ đề mở', PB.concat([PRE_GTDD]), TD(G_TDD, ' · chủ đề ' + CD(G_TDD) + ' (không Lưu)'),
    [TAO(G_TDD), MO_CD(G_TDD),
      [TAT_TDD, 'Công tắc Tắt'],
      ['Bấm vào ô «' + O_DCD + '» → gõ «QA-AUTOTEST»', 'Mở danh sách người, lọc theo chữ gõ (TLPH_48)'],
      'Nhấn Esc → ' + DONG_HUY, HOAN(G_TDD, 'HKG_TLC_77')], 'Business rule'),

  t('HKG_TLC_75', 'Đã chọn người duyệt chủ đề → Bật lại «Tự động duyệt» → ghi nhận người đã chọn bị xóa hay giữ (mờ), lưu ra sao', PB, TD('TLC_75', ' · chủ đề ' + CD('TLC_75') + ' · người duyệt chủ đề «' + ND_DUYET + '»'),
    [TAO('TLC_75'), MO_CD('TLC_75') + ' → ' + TAT_TDD,
      [CHON(O_DCD, ND_DUYET), 'Thẻ «' + ND_DUYET + '»'],
      ['Gạt «Tự động duyệt» sang Bật', 'Ô người duyệt chủ đề bị khóa; ' + GHI('Q-HKG-136', 'thẻ đã chọn bị xóa hay giữ (mờ)')],
      [LUU + ' → ' + MO_LAI('TLC_75'), '«Tự động duyệt» Bật; ' + GHI('Q-HKG-136', 'sau Lưu ô người duyệt chủ đề còn thẻ không')],
      DON], 'Business rule'),

  t('HKG_TLC_76', 'Tắt «Tự động duyệt» → Lưu → mở lại vẫn Tắt', PB, TD('TLC_76', ' · chủ đề ' + CD('TLC_76')),
    [TAO('TLC_76'), MO_CD('TLC_76') + ' → ' + TAT_TDD,
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_76'), '«Tự động duyệt» Tắt; ô người duyệt chủ đề mở'],
      DON], 'Positive'),

  t('HKG_TLC_77', 'Bấm nhanh 2 lần «Tự động duyệt» → về trạng thái ban đầu; focus + Space đổi trạng thái', PB.concat([PRE_GTDD]), TD(G_TDD, ' · chủ đề ' + CD(G_TDD) + ' (không Lưu)'),
    [TAO(G_TDD), MO_CD(G_TDD),
      ['Bấm công tắc «Tự động duyệt» 2 lần liên tiếp thật nhanh (dưới 0,5 giây)', 'Về Bật; ô người duyệt chủ đề vẫn khóa'],
      ['Nhấn Tab tới công tắc «Tự động duyệt» (có viền focus) → nhấn Space', 'Công tắc sang Tắt; ô người duyệt chủ đề mở'],
      ['Nhấn Space lần nữa', 'Về Bật'],
      DONG_HUY, DON], 'UI'),

  // ───────── UC-05 › [DT] Tự động duyệt × người duyệt chung × người duyệt chủ đề ─────────
  t('HKG_TLC_78', 'R1 · Tự động duyệt Bật, không người duyệt chung → tài liệu thanh_vien (người chuẩn bị) tải lên ở «Đã duyệt»', PCBF.concat([PRE_TLTV]), TD_DT('TLC_78', ' · Tự động duyệt Bật · không người duyệt chung'),
    CB_CD('TLC_78', CB_TV).concat([
      [TL_TV('TLC_78', F('TLC_78')), 'TL1 hiện ở hàng CĐ1'],
      [DOC_TV(FT('TLC_78')), 'Trạng thái «Đã duyệt»; bộ đếm Đã duyệt 1, Chờ duyệt 0 (TLPH_12, TLPH_47)'],
      [QT_DOC('TLC_78', 'TL1'), 'Dòng TL1 «Đã duyệt»; cột «Thành phần chuẩn bị» = «' + TV + '»'],
      SC4_TV('thanh_vien')]), 'Happy path'),

  t('HKG_TLC_79', 'R2 · Tự động duyệt Bật, có người duyệt chung → tài liệu có qua người duyệt chung không — ghi nhận', PCBF.concat([PRE_TLTV]), TD_DT('TLC_79', ' · Tự động duyệt Bật · Người duyệt tài liệu chung = «' + ND_DUYET + '»'),
    CB_CD('TLC_79', CB_TV, '', ND_DUYET).concat([
      [TL_TV('TLC_79', F('TLC_79')), 'TL1 hiện ở hàng CĐ1'],
      [DOC_TV(FT('TLC_79')), GHI('Q-HKG-136', 'Đã duyệt (Note meeting 02/08/2024, TLPH_47) hay Chờ duyệt người duyệt chung (TLPH_13)')],
      [QT_DOC('TLC_79', 'TL1'), 'Trạng thái ở panel khớp màn chờ; lệch → Failed (dữ liệu hai màn không khớp)'],
      SC4_TV('thanh_vien')]), 'Business rule'),

  t('HKG_TLC_80', 'R3 · Tự động duyệt Tắt, chỉ có người duyệt chung → «Chờ duyệt»; người duyệt chung (thu_ky) duyệt → «Đã duyệt»', PCBF.concat([PRE_TLTV, PRE_L01, PRE_TK_QT, VE_ND('người duyệt chung', 7)]), TD_DT('TLC_80', ' · Tự động duyệt Tắt · không người duyệt chủ đề · Người duyệt tài liệu chung = «' + TK + '» (vế «' + ND_DUYET + '» Blocked Q-HKG-49)'),
    CB_CD('TLC_80', CB_TV + ' → ' + TAT_TDD, '', TK).concat([
      [TL_TV('TLC_80', F('TLC_80')), 'TL1 hiện ở hàng CĐ1'],
      [DOC_TV(FT('TLC_80')), 'Trạng thái «Chờ duyệt»; bộ đếm Chờ duyệt 1 (TLPH_13)'],
      [DUYET('thu_ky', 'TLC_80', 'TL1'), 'Dòng TL1 «Đã duyệt»'],
      [MC('thanh_vien', 'TLC_80') + ' → ' + DOC_TV(FT('TLC_80')), '«Đã duyệt»; Đã duyệt 1, Chờ duyệt 0'],
      SC4_TV('thanh_vien')]), 'Business rule'),

  t('HKG_TLC_81', 'R4 · Tự động duyệt Tắt, chỉ có người duyệt chủ đề → người duyệt chủ đề (thu_ky) duyệt → «Đã duyệt»', PCBF.concat([PRE_TLTV, PRE_L01, PRE_TK_QT, VE_ND('người duyệt chủ đề', 7)]), TD_DT('TLC_81', ' · Tự động duyệt Tắt · người duyệt chủ đề «' + TK + '» (vế «' + ND_DUYET + '» Blocked Q-HKG-49) · không người duyệt chung'),
    CB_CD('TLC_81', CB_TV + ' → ' + TAT_TDD + ' → ' + CHON(O_DCD, TK)).concat([
      [TL_TV('TLC_81', F('TLC_81')), 'TL1 hiện ở hàng CĐ1'],
      [DOC_TV(FT('TLC_81')), '«Chờ duyệt»; Chờ duyệt 1'],
      [DUYET('thu_ky', 'TLC_81', 'TL1'), 'Dòng TL1 «Đã duyệt» (TLPH_14)'],
      [MC('thanh_vien', 'TLC_81') + ' → ' + DOC_TV(FT('TLC_81')), '«Đã duyệt»'],
      SC4_TV('thanh_vien')]), 'Business rule'),

  t('HKG_TLC_82', 'R5 · Tự động duyệt Tắt, có cả hai → người duyệt chủ đề (thu_ky) duyệt trước, người duyệt chung (nguoi_duyet_tl) duyệt sau mới «Đã duyệt»', PCBF.concat([PRE_TLTV, PRE_L01, PRE_L01_DUNG, PRE_ND, PRE_TK_QT]), TD_DT('TLC_82', ' · Tự động duyệt Tắt · người duyệt chủ đề «' + TK + '» · Người duyệt tài liệu chung = «' + ND_DUYET + '»'),
    CB_CD('TLC_82', CB_TV + ' → ' + TAT_TDD + ' → ' + CHON(O_DCD, TK), '', ND_DUYET).concat([
      [TL_TV('TLC_82', F('TLC_82')), 'TL1 hiện ở hàng CĐ1'],
      [DOC_TV(FT('TLC_82')), '«Chờ duyệt»'],
      [DUYET('thu_ky', 'TLC_82', 'TL1'), 'Có dấu hiệu tầng chủ đề đã ghi nhận (nhãn trung gian ở cột «Trạng thái», dòng ghi người đã duyệt, hoặc toast duyệt thành công — chép nguyên văn) VÀ TL1 CHƯA «Đã duyệt» (còn chờ người duyệt chung) → đạt; đã «Đã duyệt» → Failed (TLPH_15). Không có dấu hiệu nào (trạng thái, nhãn, toast đều không đổi) → vế này Blocked theo L-01 (PRE_L01_DUNG), không PASS, không Failed'],
      [DUYET('nguoi_duyet_tl', 'TLC_82', 'TL1'), 'TL1 «Đã duyệt» (TLPH_15, TLPH_48)'],
      [MC('thanh_vien', 'TLC_82') + ' → ' + DOC_TV(FT('TLC_82')), '«Đã duyệt»'],
      SC4_TV('thanh_vien')]), 'Business rule'),

  t('HKG_TLC_83', 'R6 · Tự động duyệt Tắt, không người duyệt nào → ghi nhận trạng thái tài liệu', PCBF.concat([PRE_TLTV]), TD_DT('TLC_83', ' · Tự động duyệt Tắt · không người duyệt chủ đề · không người duyệt chung'),
    CB_CD('TLC_83', CB_TV + ' → ' + TAT_TDD).concat([
      [TL_TV('TLC_83', F('TLC_83')), 'TL1 hiện ở hàng CĐ1; ' + SAN],
      [DOC_TV(FT('TLC_83')), GHI('Q-HKG-136', 'trạng thái tài liệu khi Tắt mà không chọn người duyệt nào')],
      [QT_DOC('TLC_83', 'TL1'), 'Trạng thái ở panel khớp màn chờ; lệch → Failed'],
      SC4_TV('thanh_vien')]), 'Business rule'),

  t('HKG_TLC_84', 'R7 · chu_tri tải tài liệu lên khi chủ đề có người duyệt chủ đề và người duyệt chung → mặc định «Đã duyệt»', PCBF.concat([PRE_TLCT_84]), TD('TLC_84', ' · chủ đề ' + CD('TLC_84') + ' · Tự động duyệt Tắt · người duyệt chủ đề «' + TK + '» · Người duyệt tài liệu chung = «' + ND_DUYET + '» · file ' + F('TLC_84') + ' do chu_tri tải'),
    CB_CD('TLC_84', TAT_TDD + ' → ' + CHON(O_DCD, TK), '', ND_DUYET).concat([VAO_CT('TLC_84'),
      [TL_CT_R(F('TLC_84')), 'TL1 «Đã duyệt» ngay khi tải dù có người duyệt (Note demo QTTL 04.10.2024, README §4.2); «Chờ duyệt» → Failed; rời phòng về màn chờ'],
      [QT_DOC('TLC_84', 'TL1'), 'Dòng TL1 «Đã duyệt»; Chờ duyệt 0'],
      SC4_TV('chu_tri')]), 'Business rule'),

  // ───────── UC-05 › [ST] Vòng đời tài liệu ─────────
  t('HKG_TLC_85', 'Chờ duyệt → người duyệt chủ đề (thu_ky) Từ chối kèm lý do → trạng thái từ chối, người chuẩn bị thấy lý do', PCBF.concat([PRE_TLTV, PRE_L01, PRE_TK_QT, VE_ND('người duyệt chủ đề', 7)]), TD_DT('TLC_85', ' · Tự động duyệt Tắt · người duyệt chủ đề «' + TK + '» (vế «' + ND_DUYET + '» Blocked Q-HKG-49) · lý do ' + LYDO('TLC_85')),
    CB_CD('TLC_85', CB_TV + ' → ' + TAT_TDD + ' → ' + CHON(O_DCD, TK)).concat([
      [TL_TV('TLC_85', F('TLC_85')), 'TL1 hiện ở hàng CĐ1'],
      [DOC_TV(FT('TLC_85')), '«Chờ duyệt»'],
      [TUCHOI('thu_ky', 'TLC_85', 'TL1', LYDO('TLC_85')), 'TL1 sang trạng thái từ chối (' + TT_TC + '); bộ đếm Từ chối 1, Chờ duyệt 0'],
      [MC('thanh_vien', 'TLC_85') + ' → «Tài liệu cá nhân» → ở dòng TL1 mở xem lý do (nút «?» / «Xem lý do» / di chuột — chép cách mở)', 'Trạng thái từ chối; lý do hiện đúng nguyên văn ' + LYDO('TLC_85') + ' (README §4.2, TLPH_2)'],
      SC4_TV('thanh_vien')]), 'State transition'),

  t('HKG_TLC_86', 'Tài liệu bị từ chối → người chuẩn bị sửa / tải lại → về «Chờ duyệt» — ghi nhận', PCBF.concat([PRE_TLTV, PRE_L01, PRE_TK_QT, VE_ND('người duyệt chủ đề', 6), '- Đã chạy HKG_TLC_85 và PASS (Từ chối có tác dụng); Failed/Blocked → case này Blocked, không Failed']), TD_DT('TLC_86', ' · Tự động duyệt Tắt · người duyệt chủ đề «' + TK + '» (vế «' + ND_DUYET + '» Blocked Q-HKG-49) · lý do ' + LYDO('TLC_86') + ' · file thay thế ' + F('TLC_86', 'TL1-sua.pdf')),
    CB_CD('TLC_86', CB_TV + ' → ' + TAT_TDD + ' → ' + CHON(O_DCD, TK)).concat([
      TL_TV('TLC_86', F('TLC_86')),
      [TUCHOI('thu_ky', 'TLC_86', 'TL1', LYDO('TLC_86')), 'TL1 sang trạng thái từ chối (' + TT_TC + ')'],
      [MC('thanh_vien', 'TLC_86') + ' → «Tài liệu cá nhân» → ở dòng TL1 bấm «…» / «Thêm hành động» → chép các mục; có sửa / tải lại thì dùng ' + F('TLC_86', 'TL1-sua.pdf'), GHI('Q-HKG-143', 'có thao tác sửa / tải lại tài liệu bị từ chối nào')],
      [DOC_TV(FT('TLC_86', 'TL1-sua.pdf')), GHI('Q-HKG-143', 'sau khi sửa / tải lại tài liệu về «Chờ duyệt» không')],
      [QT_DOC('TLC_86', 'TL1'), 'Trạng thái ở panel khớp màn chờ; lệch → Failed'],
      SC4_TV('thanh_vien')]), 'State transition'),

  t('HKG_TLC_87', 'Tài liệu Đã duyệt → người chuẩn bị (thanh_vien) không sửa / xóa được', PCBF.concat([PRE_TLTV, '- Đã chạy HKG_TLC_78 và PASS (Tự động duyệt Bật cho tài liệu người chuẩn bị ở «Đã duyệt»); Failed/Blocked → case này Blocked, không Failed']), TD_DT('TLC_87', ' · Tự động duyệt Bật (tài liệu tự Đã duyệt)'),
    CB_CD('TLC_87', CB_TV).concat([
      TL_TV('TLC_87', F('TLC_87')),
      [DOC_TV(FT('TLC_87')), '«Đã duyệt» (không → dừng, Blocked theo HKG_TLC_78)'],
      ['Ở dòng TL1 bấm «…» / «Thêm hành động» → chép danh sách mục', 'Không có mục sửa (Đổi tên / Sửa / Tải lại) và Xóa, hoặc có nhưng mờ (TLPH_4 «chỉ TL chưa duyệt»)'],
      ['Nếu có mục «Xóa» đang bật: bấm → xác nhận', 'Bị chặn: TL1 còn, vẫn «Đã duyệt»; xóa được → Failed'],
      [QT_DOC('TLC_87', 'TL1'), 'TL1 còn, «Đã duyệt»'],
      SC4_TV('thanh_vien')]), 'State transition'),

  t('HKG_TLC_88', 'Tài liệu gửi lên chờ duyệt → nguoi_duyet_tl nhận «Bạn có tài liệu mới cần duyệt!» — ghi nhận', PCBF.concat([PRE_TLTV, PRE_ND_TB]), TD_DT('TLC_88', ' · Tự động duyệt Tắt · người duyệt chủ đề «' + ND_DUYET + '»'),
    CB_CD('TLC_88', CB_TV + ' → ' + TAT_TDD + ' → ' + CHON(O_DCD, ND_DUYET)).concat([
      TL_TV('TLC_88', F('TLC_88')),
      [DOC_TV(FT('TLC_88')), '«Chờ duyệt»'],
      [CHUONG('nguoi_duyet_tl'), GHI('Q-HKG-134', 'có thông báo «Bạn có tài liệu mới cần duyệt!» (Note demo QTTL 04.10.2024) không, kênh, chữ')],
      ['Có thông báo thì bấm vào', GN('thông báo dẫn tới màn nào (panel Quản trị / màn chờ) — liên quan Q-HKG-146')],
      SC4_TV('thanh_vien')]), 'Business rule'),

  // ───────── UC-05 › Toggle «Cho phép đồng bộ» ─────────
  t('HKG_TLC_89', 'Bật «Cho phép đồng bộ» cho CĐ1 có 1 tài liệu → tài liệu hiện ở «Tài liệu thuộc nội dung» của `ND1 QA`, người truy cập đồng bộ theo', PCBF.concat([PRE_TLCT, PRE_84, '- Khối «Tài liệu thuộc nội dung» ở màn chờ mục Nội dung (case gốc HKG_MC_90)']), TD('TLC_89', ' · 2 nội dung `ND1 QA`, `ND2 QA` ngày mai · chủ đề ' + CD('TLC_89') + ' · Đồng bộ từ phiên họp Tắt, truy cập = «' + TV + '» · Cho phép đồng bộ Bật · file ' + F('TLC_89') + ' do chu_tri tải'),
    CB_CD('TLC_89', DONG_DB + ' → ' + CHON(O_TC, TV) + ' → ' + BAT_CP, ND2()).concat([VAO_CT('TLC_89'),
      [TL_CT_R(F('TLC_89')), 'TL1 «Đã duyệt» ở CĐ1; rời phòng về màn chờ'],
      [ND1('thanh_vien', 'TLC_89'), 'Có TL1 (TLPH_41). Không có TL1: bước 2 có ô chọn nội dung (đã chọn `ND1 QA`) → Failed; bước 2 không có ô chọn nội dung → vế này Blocked (Q-HKG-102, chưa biết đồng bộ xuống nội dung nào), không Failed'],
      [NDX('thanh_vien', 'TLC_89', 'ND2 QA'), GN('TL1 có ở `ND2 QA` không — «Cho phép đồng bộ» đồng bộ xuống `ND1 QA`, `ND2 QA` hay cả hai; chép kết quả kèm việc bước 2 có / không có ô chọn nội dung')],
      [ND1('ho_tro', 'TLC_89'), GHI('Q-HKG-102', 'người truy cập ở nội dung có đồng bộ theo chủ đề không (ho_tro ngoài truy cập CĐ1 — thấy TL1 không)')],
      SC4_TV('chu_tri')]), 'Business rule'),

  t('HKG_TLC_90', 'Tắt «Cho phép đồng bộ» → tài liệu gỡ khỏi nội dung `ND1 QA`', PCBF.concat([PRE_TLCT, PRE_84, '- Đã chạy HKG_TLC_89 (vế thanh_vien thấy TL1 ở ND1 PASS); Failed/Blocked → case này Blocked']), TD('TLC_90', ' · 2 nội dung `ND1 QA`, `ND2 QA` ngày mai · chủ đề ' + CD('TLC_90') + ' · Cho phép đồng bộ Bật rồi Tắt · file ' + F('TLC_90') + ' do chu_tri tải'),
    CB_CD('TLC_90', BAT_CP, ND2()).concat([VAO_CT('TLC_90'), TL_CT_R(F('TLC_90')),
      [ND1('thanh_vien', 'TLC_90'), 'Có TL1 (đối chứng trước khi Tắt — R-59)'],
      [NDX('thanh_vien', 'TLC_90', 'ND2 QA'), GN('TL1 có ở `ND2 QA` không trước khi Tắt (đối chứng cho bước 11)')],
      ['Đăng xuất, đăng nhập `admin_A` → ' + MO_SUA('TLC_90') + ' → trong CĐ1 gạt «Cho phép đồng bộ» sang Tắt → ' + LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [ND1('thanh_vien', 'TLC_90'), 'Không còn TL1 trong «Tài liệu thuộc nội dung» (TLPH_42); TL1 vẫn ở mục «Tài liệu phiên họp» › CĐ1'],
      [NDX('thanh_vien', 'TLC_90', 'ND2 QA'), 'Bước 8 có TL1 ở `ND2 QA` thì giờ không còn (TLPH_42); bước 8 không có thì chỉ chép kết quả'],
      SC4_TV('chu_tri')]), 'Positive'),

  t('HKG_TLC_91', '«Cho phép đồng bộ» đang Bật, thêm tài liệu mới vào chủ đề → nội dung `ND1 QA` tự cập nhật', PCBF.concat([PRE_TLCT, PRE_84]), TD('TLC_91', ' · 2 nội dung `ND1 QA`, `ND2 QA` ngày mai · chủ đề ' + CD('TLC_91') + ' · Cho phép đồng bộ Bật · file ' + F('TLC_91', 'TL1.pdf') + ', ' + F('TLC_91', 'TL2.pdf') + ' do chu_tri tải'),
    CB_CD('TLC_91', BAT_CP, ND2()).concat([VAO_CT('TLC_91'), TL_CT_R(F('TLC_91', 'TL1.pdf')),
      [ND1('thanh_vien', 'TLC_91'), 'Có TL1'],
      [VAO_LAI_CT('TLC_91') + ' → ' + TL_CT_R(F('TLC_91', 'TL2.pdf')), 'TL2 «Đã duyệt» ở CĐ1; rời phòng về màn chờ'],
      [ND1('thanh_vien', 'TLC_91'), 'Có cả TL1 và TL2, không cần admin sửa lại cấu hình (TLPH_43)'],
      [NDX('thanh_vien', 'TLC_91', 'ND2 QA'), GN('TL1, TL2 có ở `ND2 QA` không — chép kết quả (bước 2 không có ô chọn nội dung thì chưa biết đồng bộ xuống đâu, Q-HKG-102)')],
      SC4_TV('chu_tri')]), 'Positive'),

  t('HKG_TLC_92', '[Spec UI cũ] Form Chỉnh sửa: nút «Đồng bộ chủ đề» → «Đồng bộ chủ đề thành công»', PB.concat(['- Nút «Đồng bộ chủ đề» chưa quan sát (HKG_TLC_02 ghi nhận). Không có → ghi «Spec mismatch», case Blocked, không Failed']), TD('TLC_92', ' · 2 nội dung `ND1 QA`, `ND2 QA` ngày mai · chủ đề ' + CD('TLC_92') + ' · Cho phép đồng bộ Bật'),
    [TAO('TLC_92', ND2()),
      [MO_CD('TLC_92') + ' → ' + TRONG('TLC_92') + BAT_CP + ' → ' + LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_92'), 'CĐ1 «Cho phép đồng bộ» Bật'],
      ['Tìm nút «Đồng bộ chủ đề» trên tab / trong CĐ1 → bấm', 'Toast «Đồng bộ chủ đề thành công» (TLPH_190 — ' + LYDO_LOI + '); không có nút → ' + SPEC_MM + ', Blocked'],
      DON], 'Positive'),

  t('HKG_TLC_93', 'Hai hàng không mã TLPH R65, R66 (kỳ vọng trống trong report) — làm theo bước của hàng, ghi nhận hành vi', PB.concat(['- Có file report khách «Test report - Meeting Cấu hình phiên họp», sheet «Tài liệu phiên họp» để đọc hàng R65, R66. Hàng không có bước thao tác → case Blocked (Q-HKG-140)']), TD('TLC_93', ' · chủ đề ' + CD('TLC_93') + ' · thao tác theo hàng R65, R66'),
    [TAO('TLC_93'),
      ['Mở report, chép nguyên văn nội dung hàng R65 và R66 của sheet «Tài liệu phiên họp» vào evidence', 'Có nội dung bước để làm'],
      [MO_CD('TLC_93') + ' → làm đúng thao tác ghi ở hàng R65 trên CĐ1', GHI('Q-HKG-140', 'kỳ vọng của hàng R65 (report bỏ trống)')],
      ['Làm đúng thao tác ghi ở hàng R66 trên CĐ1', GHI('Q-HKG-140', 'kỳ vọng của hàng R66')],
      'Bấm «Đóng» (có hộp hỏi hủy thay đổi thì «Xác nhận»)',
      DON], 'UI'),

  // ───────── UC-05 › [DT] Công tắc «Chuẩn bị tài liệu sau khi công bố» ─────────
  t('HKG_TLC_94', 'Công tắc «Chuẩn bị tài liệu sau khi công bố» Tắt → thanh_vien (người chuẩn bị) thêm tài liệu khi phiên Chờ duyệt (chưa Công bố) → được', PF.concat([PRE_TLTV, PRE_CHO]), TD_DT('TLC_94', ' · công tắc «Chuẩn bị tài liệu sau khi công bố» Tắt · phiên ở Chờ duyệt'),
    [TAO('TLC_94', SW_SAU_TAT),
      [MO_CD('TLC_94') + ' → ' + TRONG('TLC_94') + CB_TV + ' → ' + LUU + ' → Đóng form', 'Toast «Cập nhật phiên họp thành công»'],
      [GUIDUYET('TLC_94'), 'Phiên sang Chờ duyệt'],
      ['Đăng xuất, đăng nhập `thanh_vien` → tìm phiên ' + TIEU('TLC_94') + ' ở Trang chủ, rồi «Lịch họp cá nhân» ngày mai; chép nơi thấy', 'Thấy phiên ở ít nhất một nơi (không thấy → Blocked theo tiên quyết)'],
      ['Mở màn chờ phiên → menu trái «Tài liệu cá nhân» → ở hàng chủ đề ' + CD('TLC_94') + ' bấm «…» → «Thêm tài liệu» → chọn ' + F('TLC_94') + ' → «Xác nhận»', 'Thêm được: TL1 hiện ở hàng CĐ1 (TSP-BR11, README §4.1); bị chặn → Failed'],
      SC4_TV('thanh_vien')], 'Business rule'),

  t('HKG_TLC_95', 'Công tắc «Chuẩn bị tài liệu sau khi công bố» Tắt → sau Công bố thanh_vien vẫn thêm được tài liệu', PCBF.concat([PRE_TLTV, '- Gần trùng HKG_TLC_78 (R-63): HKG_TLC_78 dựng đúng điều kiện này (phiên Công bố, công tắc «Chuẩn bị tài liệu sau khi công bố» để mặc định Tắt — HKG_TSP_105, `thanh_vien` là người chuẩn bị) và bước 5 của nó là thao tác thêm tài liệu. Cùng lượt chạy, cùng build → lấy kết quả bước 5 của HKG_TLC_78, không dựng lại (bước 1). Chỉ chạy bước 2–6 khi HKG_TLC_78 chưa chạy hoặc dừng trước bước 5']), TD_DT('TLC_95', ' · công tắc «Chuẩn bị tài liệu sau khi công bố» Tắt · phiên Công bố'),
    [['Mở kết quả HKG_TLC_78 cùng lượt chạy (cùng build) → đọc bước 5 và evidence', 'Bước 5 của HKG_TLC_78 thêm được TL1 → case này PASS, ghi «dùng lại kết quả HKG_TLC_78 bước 5» + đường dẫn evidence, bỏ qua bước 2–6; bị chặn → Failed (TSP-BR11); HKG_TLC_78 chưa chạy / dừng trước bước 5 → làm bước 2–6']].concat(CB_CD('TLC_95', CB_TV, SW_SAU_TAT), [
      [TL_TV('TLC_95', F('TLC_95')), 'Thêm được: TL1 hiện ở hàng CĐ1 (TSP-BR11); bị chặn → Failed'],
      SC4_TV('thanh_vien') + ' (dùng lại kết quả ở bước 1 thì không tạo gì — vẫn tìm lại, kỳ vọng 0 dòng)']), 'Business rule'),

  t('HKG_TLC_96', 'Công tắc «Chuẩn bị tài liệu sau khi công bố» Bật → trước Công bố thanh_vien bị chặn thêm tài liệu — ghi nhận cách chặn', PF.concat([PRE_TLTV, PRE_CHO, '- Đã chạy HKG_TLC_94 và PASS (đối chứng: khi Tắt, thanh_vien vào được phiên Chờ duyệt và thêm được — R-59). HKG_TLC_94 Failed/Blocked → case này Blocked, không Failed']), TD_DT('TLC_96', ' · công tắc «Chuẩn bị tài liệu sau khi công bố» Bật · phiên ở Chờ duyệt'),
    [TAO('TLC_96', SW_SAU),
      [MO_CD('TLC_96') + ' → ' + TRONG('TLC_96') + CB_TV + ' → ' + LUU + ' → Đóng form', 'Toast «Cập nhật phiên họp thành công»'],
      [GUIDUYET('TLC_96'), 'Phiên sang Chờ duyệt'],
      ['Đăng xuất, đăng nhập `thanh_vien` → mở phiên ' + TIEU('TLC_96') + ' theo đúng lối đã dùng ở HKG_TLC_94; mở DevTools → Network, tick «Preserve log» (R-17)', 'Mở được màn chờ (không mở được → chép, đó là cách chặn)'],
      ['Menu trái «Tài liệu cá nhân» → ở hàng chủ đề ' + CD('TLC_96') + ' bấm «…» → «Thêm tài liệu» → chọn ' + F('TLC_96') + ' → «Xác nhận»', 'Không thêm được tài liệu (TSP-BR11); thêm được → Failed. ' + GHI('Q-HKG-141', 'cách chặn: ẩn nút / báo lỗi / API 4xx (chép mã ở Network)')],
      SC4_TV('thanh_vien')], 'Business rule'),

  t('HKG_TLC_97', 'Công tắc «Chuẩn bị tài liệu sau khi công bố» Bật → sau Công bố thanh_vien thêm được tài liệu', PCBF.concat([PRE_TLTV]), TD_DT('TLC_97', ' · công tắc «Chuẩn bị tài liệu sau khi công bố» Bật · phiên Công bố'),
    CB_CD('TLC_97', CB_TV, SW_SAU).concat([
      [TL_TV('TLC_97', F('TLC_97')), 'Thêm được: TL1 hiện ở hàng CĐ1 (TSP-BR11, README §4.1); bị chặn → Failed'],
      [DOC_TV(FT('TLC_97')), '«Đã duyệt», bộ đếm Đã duyệt = 1 (Tự động duyệt Bật — như HKG_TLC_78); khác → Failed'],
      SC4_TV('thanh_vien')]), 'Business rule'),

  // ───────── UC-05 › Bổ sung sau Jordan review 2026-10-08 (nối cuối — R-64) ─────────
  t('HKG_TLC_98', '«Đồng bộ từ phiên họp» Tắt → gỡ thẻ «Hỗ trợ» → Lưu → Bật lại → ô truy cập tự có lại đủ 4 thành phần → Lưu → mở lại', PB, TD('TLC_98', ' · chủ đề ' + CD('TLC_98') + ' · thành phần: Chủ trì, Thư ký, Thành viên, Hỗ trợ (không khách mời)'),
    [TAO('TLC_98'),
      [MO_CD('TLC_98'), '«Đồng bộ từ phiên họp» Bật; ô «' + O_TC + '» có 4 thẻ «QA-AUTOTEST Chủ trì», «' + TK + '», «' + TV + '», «' + HT + '» (TLPH_44; Observed KS 2026-10-08)'],
      [TRONG('TLC_98') + DONG_DB + ' → ô «' + O_TC + '» còn thẻ «' + HT + '» thì bấm x xóa', 'Ô truy cập không còn thẻ «' + HT + '» (thành phần bị gỡ khi Tắt — TLPH_45–46, như HKG_TLC_70); còn mà không xóa được → chép, case Blocked (không dựng được trạng thái thiếu thành phần — R-59), không Failed'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_98'), '«Đồng bộ từ phiên họp» Tắt; ô truy cập không có «' + HT + '» (đối chứng trước khi Bật — R-59)'],
      ['Gạt «Đồng bộ từ phiên họp» sang Bật', 'Ô truy cập tự có lại đủ 4 thẻ thành phần, có «' + HT + '», không thẻ trùng (TLPH_44 — chiều Tắt → Bật, R-46); thiếu → Failed'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_98'), '«Đồng bộ từ phiên họp» Bật; ô truy cập đủ 4 thẻ như bước 6'],
      DON], 'State transition'),

  t('HKG_TLC_99', 'Form «Tạo mới phiên họp»: thêm chủ đề `QA-AUTOTEST TLC_99 <RUN_ID> CĐ1` (Tự động duyệt Tắt, người chuẩn bị thanh_vien) rồi Lưu một lần → mở lại đủ', PB.concat(['- Form «Tạo mới phiên họp» chưa quan sát (HKG_TLC_01). Tab «Tài liệu» ở form Tạo mới không có «Thêm chủ đề» → case Blocked (Q-HKG-148), không Failed', '- Khác vế Tạo mới của HKG_TLC_08 (R-63): HKG_TLC_08 chỉ kiểm tên chủ đề; case này kiểm cả cấu hình chủ đề (công tắc, người chuẩn bị) được lưu cùng phiên trong một lần Lưu']), TD('TLC_99', ' · chủ đề ' + CD('TLC_99') + ' · Tự động duyệt Tắt · Cá nhân/ Đơn vị chuẩn bị = «' + TV + '»'),
    [['Bấm «Thêm mới» → Tiêu đề = ' + TIEU('TLC_99') + ', ' + BB + TP + ' (chưa Lưu) → bấm tab «Tài liệu»', 'Tab «Tài liệu» mở, có nút «Thêm chủ đề» (không có → dừng, Blocked theo tiên quyết)'],
      [THEM_CD(CD('TLC_99')) + ' → ' + TAT_TDD + ' → ' + CHON(O_CB, TV), 'CĐ1: tên đúng, «Tự động duyệt» Tắt, ô «' + O_CB + '» có thẻ «' + TV + '»'],
      ['Bấm «Lưu» một lần', 'Lưu được, phiên mới ở Bản nháp; chép nguyên văn toast (form Tạo mới chưa quan sát)'],
      ['Ở danh sách «Phiên họp» gõ «QA-AUTOTEST TLC_99 <RUN_ID>» vào ô tìm → Enter', 'Đúng 1 dòng (một lần Lưu không tạo phiên đôi)'],
      [MO_SUA('TLC_99'), 'Có đúng 1 chủ đề ' + CD('TLC_99') + ', tên khớp từng ký tự; «Tự động duyệt» Tắt; thẻ «' + TV + '» còn ở ô «' + O_CB + '». Mất bất kỳ giá trị nào → Failed'],
      DON], 'Positive'),

  t('HKG_TLC_100', 'Hai chủ đề cùng tên mặc định «Chủ đề chưa đặt tên» (không đổi tên) → Lưu → báo trùng tên', PB, TD('TLC_100', ' · 2 chủ đề giữ tên mặc định «Chủ đề chưa đặt tên» (tên do hệ đặt, không mang tiền tố — mất theo phiên khi dọn)'),
    [TAO('TLC_100'),
      [MO_SUA('TLC_100') + ' → bấm «Thêm chủ đề» 2 lần, không sửa tên', 'Hai chủ đề cùng tên «Chủ đề chưa đặt tên» (Observed KS 2026-10-08: chủ đề mới có tên mặc định)'],
      ['Bấm «Lưu»', 'Không lưu; báo trùng — spec «Tên chủ đề đã tồn tại!» (TLPH_50 — ' + LYDO_LOI + '); không có toast «Cập nhật phiên họp thành công». Lưu được 2 chủ đề cùng tên → Failed'],
      [DONG_LAI('TLC_100'), 'Không có chủ đề nào; có → chép số chủ đề và tên'],
      DON], 'Negative'),

  t('HKG_TLC_101', 'Giữ tên mặc định «Chủ đề chưa đặt tên» → Lưu → mở lại — ghi nhận lưu tên mặc định hay bắt đặt tên', PB, TD('TLC_101', ' · 1 chủ đề giữ tên mặc định «Chủ đề chưa đặt tên» (mất theo phiên khi dọn)'),
    [TAO('TLC_101'),
      [MO_SUA('TLC_101') + ' → bấm «Thêm chủ đề», không sửa tên', 'Chủ đề tên «Chủ đề chưa đặt tên»'],
      ['Bấm «Lưu»', GN('lưu được với tên mặc định, hay báo lỗi bắt đặt tên (chép chữ)')],
      [MO_LAI('TLC_101'), 'Nếu bước 3 lưu được: đúng 1 chủ đề, tên khớp «Chủ đề chưa đặt tên» (không rỗng, không đổi sang tên khác); khác → Failed (dữ liệu đã lưu không khớp). Bước 3 không lưu: không có chủ đề nào'],
      DON], 'Boundary'),

  t('HKG_TLC_102', 'Tự động duyệt Tắt, có cả hai người duyệt → người duyệt chung (thu_ky) duyệt trước tầng chủ đề → tài liệu chưa «Đã duyệt»', PCBF.concat([PRE_TLTV, PRE_L01_DUNG, PRE_ND, PRE_TK_QT, '- Thứ tự duyệt theo TLPH_15: người duyệt chủ đề trước, người duyệt chung sau. Cách hệ chặn khi người duyệt chung bấm trước (ẩn nút, báo lỗi, hay nhận rồi chờ tầng chủ đề) chưa có trong spec → chỉ ghi nhận; vế chấm là «chưa Đã duyệt»']), TD_DT('TLC_102', ' · Tự động duyệt Tắt · người duyệt chủ đề «' + ND_DUYET + '» · Người duyệt tài liệu chung = «' + TK + '»'),
    CB_CD('TLC_102', CB_TV + ' → ' + TAT_TDD + ' → ' + CHON(O_DCD, ND_DUYET), '', TK).concat([
      [TL_TV('TLC_102', F('TLC_102')), 'TL1 hiện ở hàng CĐ1'],
      [DOC_TV(FT('TLC_102')), '«Chờ duyệt»; bộ đếm Chờ duyệt 1'],
      [DUYET('thu_ky', 'TLC_102', 'TL1'), 'TL1 KHÔNG «Đã duyệt» (tầng chủ đề chưa duyệt — TLPH_15); đã «Đã duyệt» → Failed. Vế «chưa Đã duyệt» chỉ chấm khi HKG_QTP_32 PASS cùng build (PRE_L01_DUNG); không → Blocked theo L-01, không PASS. ' + GN('hệ xử lý ra sao: nút «Duyệt» ẩn / mờ, báo lỗi, hay nhận và chờ tầng chủ đề — chép nhãn trạng thái')],
      [DUYET('nguoi_duyet_tl', 'TLC_102', 'TL1'), 'Tầng chủ đề duyệt được → chép nhãn trạng thái. `nguoi_duyet_tl` không thấy phiên / panel → bước 8–9 Blocked (Q-HKG-49, Q-HKG-146), không Failed'],
      [QUAN_TRI('thu_ky', 'TLC_102') + ' → dòng TL1 còn chờ người duyệt chung thì tick → bấm «Duyệt» trên thanh công cụ → đọc cột «Trạng thái»', 'TL1 «Đã duyệt» sau khi đủ hai tầng (TLPH_15); bước 8 Blocked → bước này Blocked'],
      DON_CN('thanh_vien') + '. ' + SC3]), 'State transition'),
];
