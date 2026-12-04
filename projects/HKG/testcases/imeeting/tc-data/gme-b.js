// HKG_GME_76–151: xem / tải / xóa, màn chờ, Email (công tắc, tiêu đề, mẫu, trình soạn), an toàn, khác
const W = require('./_w6');
const G = require('./gme-chung');
const { t, TEN, TIEU, DN, NET, GHI, GN, PENDING, SAN, SPEC_MM, CHINH_TA, MC, FX_DOI, FTEN, PRE_00, CHUOI, XSS, XSS2, LANE_SEC, LAY_MAU_REQ, BEARER, PHAT_LAI, KV_403 } = W;
const { DUNG, TAO_NHAP, CONG_BO, MO_FORM, MO_LAI, DONG_KL, LUU, LUU_OK, P, PF, TD, CHINH_TA_E, KV_5TRUONG, PRE_BM5, DOCX, DOCX_TD, TAI_LEN, TAI_OK, DONG, PRE_EN, MO_TS, GO_TS, LUU_TS, TAO_GM, XEM, XOA, POP_XOA, PRE_XEM, THEM_TV, TV_CN, BAT, KHONG_LUU, PRE_MAIL, PE, PEM, O_TE, VS, PRE_MAU, MO_MAU, CHON_MAU, TIM_MAU, VAO_TS, DON, DON_TV } = G;
const id = (n) => 'HKG_GME_' + String(n).padStart(2, '0');
const MO_EMAIL = (m) => MO_FORM(m).replace(' → cuộn tới khối «Giấy mời»', ' → cuộn tới khối «Cấu hình gửi Email»');
const TDE = (m, them = '') => TD(m, ' · không Lưu khi «Gửi Email» Bật' + them);
// trình soạn nội dung email: bước chuẩn bị + bước kết thúc
const TS_E = (m, giua) => VAO_TS(m).concat(giua, [KHONG_LUU, DON]);
const PTS = PE.concat(['- Tên nút trình soạn email theo spec CHGES_44–148 (thanh công cụ chưa quan sát) — gặp nhãn khác làm theo nhãn thật và chép lại']);

module.exports = [
  // ───── UC-06 Xem / tải / xóa giấy mời ─────
  t(id(76), 'Icon «Xem» → dialog xem trước toàn màn: nội dung đúng, icon tải, toàn màn hình, đóng', PF.concat([PRE_XEM]), TD('HKG_GME_76', ' · ' + DOCX_TD('HKG_GME_76')), [
    DUNG('HKG_GME_76'),
    MO_FORM('HKG_GME_76'),
    TAI_LEN(DOCX('HKG_GME_76')),
    [XEM(DOCX('HKG_GME_76')), 'Dialog xem trước toàn màn hiện nội dung `Giấy mời QA HKG_GME_76 <RUN_ID> GM`; có icon tải về, toàn màn hình, đóng (BMTPH_82)'],
    ['Bấm icon đóng', 'Dialog đóng, về form phiên, bảng nguyên'],
    DONG_KL,
    DON,
  ], 'Happy path'),

  t(id(77), 'Tải về từ xem trước → đúng tên và đuôi', PF.concat([PRE_XEM]), TD('HKG_GME_77', ' · ' + DOCX_TD('HKG_GME_77')), [
    DUNG('HKG_GME_77'),
    MO_FORM('HKG_GME_77'),
    TAI_LEN(DOCX('HKG_GME_77')),
    XEM(DOCX('HKG_GME_77')),
    ['Bấm icon tải về trong dialog', 'Tải tệp tên ' + DOCX('HKG_GME_77') + ' (đuôi .docx), mở được đúng nội dung (BMTPH_84)'],
    'Đóng dialog → ' + DONG_KL + '. Xóa tệp đã tải về',
    DON,
  ], 'Positive'),

  t(id(78), 'Toàn màn hình với .docx: có thanh công cụ; tải về; thu nhỏ → về xem trước', PF.concat([PRE_XEM]), TD('HKG_GME_78', ' · ' + DOCX_TD('HKG_GME_78')), [
    DUNG('HKG_GME_78'),
    MO_FORM('HKG_GME_78'),
    TAI_LEN(DOCX('HKG_GME_78')),
    XEM(DOCX('HKG_GME_78')),
    ['Bấm icon toàn màn hình', 'Chế độ toàn màn hình (với Word có thanh công cụ — BMTPH_85–89; chép công cụ thấy được)'],
    ['Bấm tải về ở chế độ này', 'Tải đúng tệp'],
    ['Bấm thu nhỏ', 'Về dialog xem trước'],
    'Đóng → ' + DONG_KL + '. Xóa tệp đã tải về',
    DON,
  ], 'UI'),

  t(id(79), 'Mỗi định dạng .docx, .pdf, .xlsx, .pptx, .txt, .png xem được', PF.concat([PRE_XEM]), TD('HKG_GME_79', ' · ' + DOCX_TD('HKG_GME_79') + ' · ' + ['valid/valid_pdf_1MB.pdf|GM.pdf', 'valid/valid_xlsx_50KB.xlsx|GM.xlsx', 'valid/valid_pptx_50KB.pptx|GM.pptx', 'valid/valid_txt_1KB.txt|GM.txt', 'valid/valid_png_500KB.png|GM.png'].map((s) => FX_DOI('HKG_GME_79', s.split('|')[0], s.split('|')[1])).join(' · ') + ' (xlsx / pptx dùng chung chỉ là container — trình xem báo hỏng thì tạo lại bằng Office, không Failed vì tệp mẫu)'), [
    DUNG('HKG_GME_79'),
    MO_FORM('HKG_GME_79'),
    TAI_LEN('6 tệp của test data (chọn cùng lúc hoặc lần lượt)'),
    ['«Xem» lần lượt từng dòng', 'Mỗi định dạng hiện nội dung (BMTPH_91); định dạng nào không xem được → chép thông báo. ' + SAN],
    'Đóng → ' + DONG_KL,
    DON,
  ], 'Positive'),

  t(id(80), '1 giấy mời: không có < >; 3 giấy mời: < > chuyển trái / phải', PF.concat([PRE_XEM]), TD('HKG_GME_80', ' · ' + ['A', 'B', 'C'].map((h) => DOCX_TD('HKG_GME_80', h)).join(' · ')), [
    DUNG('HKG_GME_80'),
    MO_FORM('HKG_GME_80'),
    TAI_LEN(DOCX('HKG_GME_80', 'A')),
    [XEM(DOCX('HKG_GME_80', 'A')), 'Phiên chỉ có 1 giấy mời: không có nút < > (BMTPH_95)'],
    'Đóng → ' + TAI_LEN('2 tệp B, C'),
    [XEM(DOCX('HKG_GME_80', 'A')), 'Có < >'],
    ['Bấm > hai lần, rồi < hai lần', 'Chuyển đúng A → B → C → B → A (BMTPH_92)'],
    ['Ở tệp đầu (A) bấm <; rồi ở tệp cuối (C) bấm >', '< ở tệp đầu chuyển tới tệp cuối; > ở tệp cuối chuyển về tệp đầu (BMTPH_93–94)'],
    'Đóng → ' + DONG_KL,
    DON,
  ], 'UI'),

  t(id(81), 'Ảnh: xoay trái / phải 90°, phóng to / thu nhỏ, kéo, về ban đầu', PF.concat([PRE_XEM]), TD('HKG_GME_81', ' · ' + FX_DOI('HKG_GME_81', 'valid/valid_png_500KB.png', 'GM.png')), [
    DUNG('HKG_GME_81'),
    MO_FORM('HKG_GME_81'),
    TAI_LEN('tệp .png của test data'),
    XEM(FTEN('HKG_GME_81', 'GM.png')),
    ['Xoay phải, xoay trái, phóng to, thu nhỏ, kéo ảnh, về ban đầu', 'Mỗi thao tác đúng tên gọi; về ban đầu trả ảnh như lúc mở (BMTPH_100–104); ảnh không mất khỏi khung'],
    'Đóng → ' + DONG_KL,
    DON,
  ], 'UI'),

  t(id(82), 'Lưu comment / chỉnh sửa ở chế độ toàn màn hình (spec ghi Pending) — ghi nhận', PF.concat([PRE_XEM, PENDING('Q-HKG-193', 'BMTPH_97–99 [Pending] có trong phạm vi không')]), TD('HKG_GME_82', ' · ' + DOCX_TD('HKG_GME_82')), [
    DUNG('HKG_GME_82'),
    MO_FORM('HKG_GME_82'),
    TAI_LEN(DOCX('HKG_GME_82')),
    XEM(DOCX('HKG_GME_82')) + ' → toàn màn hình',
    ['Tìm chức năng comment / chỉnh sửa / lưu', GHI('Q-HKG-193', 'có chức năng và lưu được không')],
    'Đóng (không lưu) → ' + DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(83), 'Xem trước giấy mời 45–50MB → ghi thời gian hiện nội dung', P.concat([PRE_XEM, '- Có đồng ý của QA cho chạy case tải nặng trên server dùng chung (AGENTS.md — tệp 45–50MB). Chưa có → case Blocked, không chạy', PRE_00('Q-HKG-194')]), TD('HKG_GME_83', ' · tệp Word ' + FTEN('HKG_GME_83', 'GM.docx') + ' sinh lúc chạy (dữ liệu thăm dò, K-02): tài liệu Word chèn nhiều ảnh lớn cho tới khi kích thước nằm trong 47.185.920–50.000.000 B (45–50MB theo cả hai cách hiểu MB, BMTPH_105 #4310), mở lại bằng Word được'), [
    ['Kiểm kích thước tệp (Properties) trước khi chọn', 'Nằm trong 47.185.920–50.000.000 B; ngoài khoảng → sinh lại, chưa chạy'],
    DUNG('HKG_GME_83'),
    MO_FORM('HKG_GME_83'),
    TAI_LEN(FTEN('HKG_GME_83', 'GM.docx')),
    [XEM(FTEN('HKG_GME_83', 'GM.docx')) + ' — bấm giờ từ lúc bấm tới khi hiện trang đầu', 'Đo và ghi số giây tới khi hiện trang đầu (đo 3 lần, ghi cả 3); không chấm Đạt / Không đạt tới khi chốt Q-HKG-194 (K-01). Treo trang, trắng trang hoặc 5xx → Failed'],
    'Đóng → ' + DONG_KL,
    DON + '. Xóa tệp sinh ra trên máy',
  ], 'Boundary'),

  t(id(84), 'Icon «Tải xuống» → tên tệp = tiêu đề giấy mời; sau khi đổi tên → ghi nhận', PF, TD('HKG_GME_84', ' · ' + DOCX_TD('HKG_GME_84')), [
    DUNG('HKG_GME_84'),
    MO_FORM('HKG_GME_84'),
    TAI_LEN(DOCX('HKG_GME_84')),
    ['Ở dòng đó bấm «Tải xuống»', 'Tải tệp tên = tiêu đề dòng (BMTPH_33), mở được'],
    ['«Sửa tên giấy mời» → ' + TEN('HKG_GME_84', 'DOI') + ' → «Tải xuống» lại', GN('tên tệp tải về theo tên mới hay tên gốc')],
    DONG_KL + '. Xóa tệp đã tải về',
    DON,
  ], 'Positive'),

  t(id(85), 'Phiên 2 giấy mời: «Xóa» dòng A → popup → Xóa → còn B; Lưu → mở lại còn B', PF, TD('HKG_GME_85', ' · ' + DOCX_TD('HKG_GME_85', 'A') + ' · ' + DOCX_TD('HKG_GME_85', 'B')), [
    DUNG('HKG_GME_85'),
    MO_FORM('HKG_GME_85'),
    TAI_LEN('2 tệp A, B'),
    [XOA(DOCX('HKG_GME_85', 'A')), POP_XOA(DOCX('HKG_GME_85', 'A'))],
    ['Bấm «Xóa» của popup', 'Dòng A mất, dòng B còn (BMTPH_34)'],
    [LUU, LUU_OK],
    [MO_LAI('HKG_GME_85'), 'Chỉ còn dòng B'],
    DONG_KL,
    DON,
  ], 'Happy path'),

  t(id(86), 'Xóa → «Đóng» form không Lưu → mở lại giấy mời còn', PF, TD('HKG_GME_86', ' · ' + DOCX_TD('HKG_GME_86')), [
    DUNG('HKG_GME_86'),
    MO_FORM('HKG_GME_86'),
    TAI_LEN(DOCX('HKG_GME_86')),
    [LUU, LUU_OK],
    MO_FORM('HKG_GME_86'),
    [XOA(DOCX('HKG_GME_86')) + ' → «Xóa» của popup', 'Dòng mất'],
    DONG_KL,
    [MO_LAI('HKG_GME_86'), 'Giấy mời vẫn còn (xóa chỉ có hiệu lực khi Lưu phiên — BMTPH_36–37). Mất → Failed'],
    DONG_KL,
    DON,
  ], 'Negative'),

  t(id(87), 'Popup xóa → Hủy → còn; X / Esc / bấm ra ngoài → ghi nhận', PF, TD('HKG_GME_87', ' · ' + DOCX_TD('HKG_GME_87')), [
    DUNG('HKG_GME_87'),
    MO_FORM('HKG_GME_87'),
    TAI_LEN(DOCX('HKG_GME_87')),
    [XOA(DOCX('HKG_GME_87')) + ' → «Hủy»', 'Popup đóng, dòng còn (BMTPH_37)'],
    [XOA(DOCX('HKG_GME_87')) + ' → X (nếu có), rồi lặp với Esc, rồi bấm ra ngoài', 'Dòng còn sau mỗi lần. ' + GHI('Q-HKG-68', 'Esc / bấm ra ngoài có đóng popup không')],
    DONG_KL,
    DON,
  ], 'Negative'),

  t(id(88), '«Thêm vào thư viện cá nhân» → toast; Thư viện cá nhân có tệp', PF, TD('HKG_GME_88', ' · ' + DOCX_TD('HKG_GME_88')), [
    DUNG('HKG_GME_88'),
    MO_FORM('HKG_GME_88'),
    TAI_LEN(DOCX('HKG_GME_88')),
    [THEM_TV(DOCX('HKG_GME_88')), 'Toast thành công (chép chữ)'],
    [THEM_TV(DOCX('HKG_GME_88')) + ' (lần 2)', GHI('Q-HKG-213', 'thêm lần 2 cùng tệp vào thư viện: chặn / tự đổi tên / ghi đè (vế d)')],
    DONG_KL,
    [TV_CN, 'Có tệp ' + DOCX('HKG_GME_88') + ' (số bản = như bước 5 ghi nhận)'],
    DON_TV,
  ], 'Positive'),

  t(id(89), 'Xóa giấy mời khỏi phiên (Lưu) sau khi đã thêm vào thư viện → tệp thư viện còn', PF, TD('HKG_GME_89', ' · ' + DOCX_TD('HKG_GME_89')), [
    DUNG('HKG_GME_89'),
    MO_FORM('HKG_GME_89'),
    TAI_LEN(DOCX('HKG_GME_89')),
    THEM_TV(DOCX('HKG_GME_89')),
    XOA(DOCX('HKG_GME_89')) + ' → «Xóa» của popup',
    [LUU, LUU_OK],
    [TV_CN, GHI('Q-HKG-145', 'tệp thư viện còn sau khi xóa giấy mời không') + ' (kỳ vọng hợp lý: còn, vì là thư viện riêng — chỉ ghi)'],
    DON_TV,
  ], 'Exploratory'),

  // ───── UC-07 Giấy mời ở màn chờ ─────
  t(id(90), 'thanh_vien: mỗi giấy mời một mục «Giấy mời <tên>» ở màn chờ', P, TD('HKG_GME_90', ' · ' + DOCX_TD('HKG_GME_90', 'A') + ' · ' + DOCX_TD('HKG_GME_90', 'B')), [
    DUNG('HKG_GME_90'),
    MO_FORM('HKG_GME_90'),
    TAI_LEN('2 tệp A, B'),
    [LUU, LUU_OK],
    [MC('thanh_vien', 'HKG_GME_90', ' Phiên'), 'Có 2 mục «Giấy mời ' + DOCX('HKG_GME_90', 'A') + '» và «Giấy mời ' + DOCX('HKG_GME_90', 'B') + '» (chép tên thật), mỗi mục có «Xem giấy mời» · «Tải giấy mời» (Observed)'],
    DON,
  ], 'Happy path'),

  t(id(91), 'Màn chờ: «Xem giấy mời» → xem đúng tệp', P, TD('HKG_GME_91', ' · ' + DOCX_TD('HKG_GME_91')), [
    DUNG('HKG_GME_91'),
    MO_FORM('HKG_GME_91'),
    TAI_LEN(DOCX('HKG_GME_91')),
    [LUU, LUU_OK],
    MC('thanh_vien', 'HKG_GME_91', ' Phiên'),
    ['Bấm «Xem giấy mời»', 'Hiện nội dung `Giấy mời QA HKG_GME_91 <RUN_ID> GM` (chép nhãn trình xem)'],
    'Đóng trình xem',
    DON,
  ], 'Positive'),

  t(id(92), 'Màn chờ: «Tải giấy mời» → tải đúng tệp, mở được', P, TD('HKG_GME_92', ' · ' + DOCX_TD('HKG_GME_92')), [
    DUNG('HKG_GME_92'),
    MO_FORM('HKG_GME_92'),
    TAI_LEN(DOCX('HKG_GME_92')),
    [LUU, LUU_OK],
    MC('thanh_vien', 'HKG_GME_92', ' Phiên'),
    ['Bấm «Tải giấy mời»', 'Tải tệp đúng tên, mở được đúng nội dung'],
    'Xóa tệp đã tải về',
    DON,
  ], 'Positive'),

  t(id(93), 'Mở màn chờ lần 2 (về Trang chủ rồi mở lại; F5) → vẫn có giấy mời', P, TD('HKG_GME_93', ' · ' + DOCX_TD('HKG_GME_93')), [
    DUNG('HKG_GME_93'),
    MO_FORM('HKG_GME_93'),
    TAI_LEN(DOCX('HKG_GME_93')),
    [LUU, LUU_OK],
    [MC('thanh_vien', 'HKG_GME_93', ' Phiên'), 'Có mục giấy mời'],
    ['Về Trang chủ → mở lại đúng phiên đó', 'Vẫn có mục giấy mời. KS 2026-10-08 thấy lần mở thứ hai rỗng (FAIL tiềm năng) → rỗng → Failed, chụp 2 lần mở'],
    ['F5 ở màn chờ', 'Vẫn có mục giấy mời'],
    DON,
  ], 'Exploratory'),

  t(id(94), 'chu_tri, thu_ky, ho_tro cũng thấy giấy mời ở màn chờ', P, TD('HKG_GME_94', ' · ' + DOCX_TD('HKG_GME_94')), [
    DUNG('HKG_GME_94'),
    MO_FORM('HKG_GME_94'),
    TAI_LEN(DOCX('HKG_GME_94')),
    [LUU, LUU_OK],
    [MC('chu_tri', 'HKG_GME_94', ' Phiên'), 'Có mục giấy mời, «Xem giấy mời» xem được'],
    [MC('thu_ky', 'HKG_GME_94', ' Phiên'), 'Như trên'],
    [MC('ho_tro', 'HKG_GME_94', ' Phiên'), 'Như trên'],
    DON,
  ], 'Positive'),

  t(id(95), 'Xóa giấy mời + Lưu → màn chờ không còn; thêm mới + Lưu → màn chờ có', P, TD('HKG_GME_95', ' · ' + DOCX_TD('HKG_GME_95', 'A') + ' · ' + DOCX_TD('HKG_GME_95', 'B')), [
    DUNG('HKG_GME_95'),
    MO_FORM('HKG_GME_95'),
    TAI_LEN(DOCX('HKG_GME_95', 'A')),
    [LUU, LUU_OK],
    [MC('thanh_vien', 'HKG_GME_95', ' Phiên'), 'Có mục giấy mời A'],
    'Đăng xuất, đăng nhập `admin_A` → ' + MO_FORM('HKG_GME_95') + ' → ' + XOA(DOCX('HKG_GME_95', 'A')) + ' → «Xóa» → ' + TAI_LEN(DOCX('HKG_GME_95', 'B')),
    [LUU, LUU_OK],
    [MC('thanh_vien', 'HKG_GME_95', ' Phiên'), 'Chỉ có mục giấy mời B, không còn A'],
    DON,
  ], 'Exploratory'),

  t(id(96), 'nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ → không thấy giấy mời', P, TD('HKG_GME_96', ' · ' + DOCX_TD('HKG_GME_96')), [
    DUNG('HKG_GME_96'),
    MO_FORM('HKG_GME_96'),
    TAI_LEN(DOCX('HKG_GME_96')),
    [LUU, LUU_OK],
    [MC('thanh_vien', 'HKG_GME_96', ' Phiên') + ' → bấm «Xem giấy mời» rồi đóng trình xem → chép URL thanh địa chỉ (= URL_MC)', 'thanh_vien thấy mục giấy mời của phiên và bấm «Xem» mở được nội dung (đối chứng); không có nút Sửa / Xóa; URL dạng `/admin/meetings/scheduler?meetingId=…`. Màn rỗng, không có mục giấy mời → Blocked (kèm ảnh), không Passed'],
    ['Đăng xuất, ' + DN('nguoi_duyet_tl').slice(2) + ' → dán URL_MC → Enter', 'Không hiện mục giấy mời và không «Xem / Tải giấy mời» được: báo không có quyền / chuyển trang. Thấy và tải được giấy mời → Failed'],
    DON,
  ], 'Negative'),

  // ───── UC-08 Email: công tắc & Tiêu đề email ─────
  t(id(97), 'Công tắc «Gửi Email»: Tắt → không có trường email; Bật → hiện Tiêu đề, Chọn mẫu, trình soạn', PE, TDE('HKG_GME_97'), [
    DUNG('HKG_GME_97'),
    [MO_EMAIL('HKG_GME_97'), 'Công tắc Tắt; không có «Chọn mẫu email», «Tiêu đề email» (Observed)'],
    [BAT, 'Hiện ' + O_TE + ' (bắt buộc), nút «Chọn mẫu email», ' + VS + ' (CHGES_2)'],
    ['Tắt công tắc', 'Các trường email ẩn lại'],
    KHONG_LUU,
    DON,
  ], 'Positive'),

  t(id(98), 'Bật → nhập tiêu đề → Tắt → Bật lại: giữ tiêu đề', PE, TDE('HKG_GME_98', ' · tiêu đề ' + TEN('HKG_GME_98', 'Email')), [
    DUNG('HKG_GME_98'),
    MO_EMAIL('HKG_GME_98'),
    BAT,
    O_TE + ' gõ ' + TEN('HKG_GME_98', 'Email'),
    ['Tắt → Bật lại', 'Ô tiêu đề vẫn còn ' + TEN('HKG_GME_98', 'Email') + ' (giữ — D-112). Mất → Failed'],
    ['Tắt công tắc → «Lưu» (Tắt thì không gửi mail)', LUU_OK],
    [MO_LAI('HKG_GME_98').replace('khối «Giấy mời»', 'khối «Cấu hình gửi Email»'), 'Công tắc Tắt; bật lại → tiêu đề vẫn còn (giữ — D-112). Mất → Failed'],
    KHONG_LUU,
    DON,
  ], 'Positive'),

  t(id(99), 'Tổng thể khi Bật: font, chính tả, căn lề, zoom', PE, TDE('HKG_GME_99'), [
    DUNG('HKG_GME_99'),
    MO_EMAIL('HKG_GME_99'),
    BAT,
    ['Quan sát khối email', 'Cùng font form; nhãn, ô, nút thẳng hàng; ' + CHINH_TA_E('CHGES_1')],
    ['Zoom 80% rồi 200%', 'Không chồng chữ, thanh công cụ trình soạn không tràn mất nút'],
    'Ctrl + 0 → ' + KHONG_LUU,
    DON,
  ], 'UI'),

  t(id(100), 'Tab / Shift+Tab qua Tiêu đề email → Chọn mẫu email → trình soạn — ghi nhận', PE, TDE('HKG_GME_100'), [
    DUNG('HKG_GME_100'),
    MO_EMAIL('HKG_GME_100'),
    BAT,
    ['Bấm vào ' + O_TE + ' → Tab liên tục tới ' + VS + ', rồi Shift+Tab ngược lại', GHI('Q-HKG-195', 'thứ tự Tab (spec CHGES_3–4 ghi «phải qua trái, dưới lên trên»)') + '; vòng tiêu điểm có viền nhìn thấy'],
    KHONG_LUU,
    DON,
  ], 'UI'),

  t(id(101), 'Tiêu đề email: chữ có dấu, không dấu, số, ký tự đặc biệt; copy / paste', PE, TDE('HKG_GME_101', ' · chuỗi thăm dò ' + TEN('HKG_GME_101', 'Thư mời họp số 01/2026 — #1 & @ ‘A’')), [
    DUNG('HKG_GME_101'),
    MO_EMAIL('HKG_GME_101'),
    BAT,
    [O_TE + ' gõ chuỗi thăm dò', 'Ô hiện đúng nguyên văn (CHGES_19)'],
    ['Ctrl+A, Ctrl+C, xóa trống, Ctrl+V', 'Dán lại đúng nguyên văn'],
    KHONG_LUU,
    DON,
  ], 'Positive'),

  t(id(102), 'Tiêu đề email toàn khoảng trắng → Lưu bị chặn như trống', PE.concat([PENDING('Q-HKG-25', 'Lưu khi Bật có gửi mail thật không — case chỉ bấm Lưu khi tiêu đề không hợp lệ')]), TDE('HKG_GME_102', ' · tiêu đề = 3 dấu cách'), [
    DUNG('HKG_GME_102'),
    MO_EMAIL('HKG_GME_102'),
    BAT,
    ['Để trống ' + O_TE + ' → bấm «Lưu»', 'Dưới «Tiêu đề email» hiện «Vui lòng không bỏ trống trường tiêu đề!» (CHGES_15–16); không Lưu được phiên. Chữ khác → chép nguyên văn, Failed theo CHGES_16. Lưu thành công → Failed và báo QA ngay (có thể đã gửi mail)'],
    [O_TE + ' gõ 3 dấu cách → bấm «Lưu»', 'Chặn như trống, cùng chữ lỗi «Vui lòng không bỏ trống trường tiêu đề!» (CHGES_16). Lưu thành công → Failed và báo QA ngay'],
    KHONG_LUU,
    DON,
  ], 'Negative'),

  t(id(103), 'Tiêu đề email có khoảng trắng đầu / cuối → Lưu → cắt', PEM, TDE('HKG_GME_103', ' · tiêu đề = 2 dấu cách + ' + TEN('HKG_GME_103', 'Email') + ' + 2 dấu cách'), [
    DUNG('HKG_GME_103'),
    MO_EMAIL('HKG_GME_103'),
    BAT,
    O_TE + ' gõ tiêu đề có khoảng trắng đầu / cuối; ' + VS + ' gõ `Nội dung QA HKG_GME_103 <RUN_ID>`',
    ['Bấm «Lưu» (chỉ khi tiền quyết hộp thư test đã có)', LUU_OK],
    [MO_LAI('HKG_GME_103').replace('khối «Giấy mời»', 'khối «Cấu hình gửi Email»'), 'Tiêu đề đã cắt khoảng trắng đầu/cuối = ' + TEN('HKG_GME_103', 'Email') + ' (D-113). Giữ khoảng trắng → Failed; tiêu đề mail ở hộp thư test chép lại'],
    KHONG_LUU,
    DON,
  ], 'Boundary'),

  t(id(104), 'Thẻ `<b>…</b>` trong Tiêu đề email → Lưu → ghi nhận', PEM, TDE('HKG_GME_104', ' · tiêu đề ' + TEN('HKG_GME_104', '<b>Đậm</b>')), [
    DUNG('HKG_GME_104'),
    MO_EMAIL('HKG_GME_104'),
    BAT,
    O_TE + ' gõ tiêu đề có `<b>Đậm</b>`; ' + VS + ' gõ `Nội dung QA HKG_GME_104 <RUN_ID>`',
    ['Bấm «Lưu» (chỉ khi tiền quyết hộp thư test đã có)', 'Lưu thành công hoặc chặn — chép'],
    [MO_LAI('HKG_GME_104').replace('khối «Giấy mời»', 'khối «Cấu hình gửi Email»'), GHI('Q-HKG-196', 'thẻ HTML ở tiêu đề: giữ nguyên văn / lọc bỏ / chặn (spec CHGES_21 ghi nhiều phương án)') + '; không được hiện chữ in đậm thật trong ô (thẻ bị hiểu là HTML → Failed)'],
    KHONG_LUU,
    DON,
  ], 'Exploratory'),

  t(id(105), 'Tiêu đề email trùng tiêu đề phiên → Lưu được', PEM, TDE('HKG_GME_105', ' · tiêu đề email = ' + TIEU('HKG_GME_105', ' Phiên')), [
    DUNG('HKG_GME_105'),
    MO_EMAIL('HKG_GME_105'),
    BAT,
    O_TE + ' = đúng tiêu đề phiên; ' + VS + ' gõ `Nội dung QA HKG_GME_105 <RUN_ID>`',
    ['Bấm «Lưu» (chỉ khi tiền quyết hộp thư test đã có)', LUU_OK + ' (CHGES_24 cho phép trùng tiêu đề phiên)'],
    KHONG_LUU,
    DON,
  ], 'Positive'),

  t(id(106), 'Emoji ở Tiêu đề email và nội dung email — ghi nhận', PE, TDE('HKG_GME_106', ' · chuỗi thăm dò `QA 😀 📅 ✅`'), [
    DUNG('HKG_GME_106'),
    MO_EMAIL('HKG_GME_106'),
    BAT,
    [O_TE + ' và ' + VS + ' dán `QA 😀 📅 ✅`', GHI('Q-HKG-85', 'có nhận emoji không') + '; không vỡ ký tự thành `?` / ô vuông'],
    KHONG_LUU,
    DON,
  ], 'Exploratory'),

  t(id(107), 'Tiêu đề email 1.000 ký tự → ô nhận đủ (không maxlength), không Lưu', PE, TDE('HKG_GME_107', ' · ' + CHUOI(1000)), [
    DUNG('HKG_GME_107'),
    MO_EMAIL('HKG_GME_107'),
    BAT,
    [O_TE + ' dán chuỗi 1.000 ký tự', 'Ô nhận đủ 1.000 (F12 › Console đọc `.value.length`) — spec CHGES_20 «không giới hạn»; bị cắt → ghi số và Failed phần này'],
    KHONG_LUU,
    DON,
  ], 'Boundary'),

  t(id(108), 'Dán 5.000 ký tự vào Tiêu đề email → Lưu → ghi nhận giới hạn thật', PEM.concat([PRE_00('Q-HKG-196')]), TDE('HKG_GME_108', ' · ' + CHUOI(5000)), [
    DUNG('HKG_GME_108'),
    MO_EMAIL('HKG_GME_108'),
    BAT,
    O_TE + ' dán chuỗi 5.000 ký tự; ' + VS + ' gõ `Nội dung QA HKG_GME_108 <RUN_ID>`',
    ['Bấm «Lưu» (chỉ khi tiền quyết hộp thư test đã có)', 'Ghi lưu / chặn / lỗi server và mã HTTP; ' + SAN],
    [MO_LAI('HKG_GME_108').replace('khối «Giấy mời»', 'khối «Cấu hình gửi Email»'), 'Ghi độ dài tiêu đề còn lại'],
    KHONG_LUU,
    DON,
  ], 'Boundary'),

  t(id(109), 'Bật, chọn mẫu, sửa tiêu đề + nội dung → Lưu → mở lại giữ đúng; hộp thư test nhận mail', PEM.concat([PRE_MAU]), TDE('HKG_GME_109', ' · tiêu đề ' + TEN('HKG_GME_109', 'Email')), [
    DUNG('HKG_GME_109'),
    MO_EMAIL('HKG_GME_109'),
    BAT,
    [CHON_MAU('MAU_A'), 'Tiêu đề + nội dung theo MAU_A'],
    'Sửa ' + O_TE + ' = ' + TEN('HKG_GME_109', 'Email') + '; cuối ' + VS + ' thêm dòng `Sửa QA HKG_GME_109 <RUN_ID>`',
    ['Bấm «Lưu» (chỉ khi tiền quyết hộp thư test đã có)', LUU_OK],
    [MO_LAI('HKG_GME_109').replace('khối «Giấy mời»', 'khối «Cấu hình gửi Email»'), 'Công tắc Bật; tiêu đề và nội dung giữ đúng như bước 5'],
    ['Đọc hộp thư test', GHI('Q-HKG-25', 'thời điểm gửi mail (khi Lưu / khi Công bố / khi khác) và người nhận') + '; mail nhận được (nếu có) có đúng tiêu đề và dòng `Sửa QA HKG_GME_109 <RUN_ID>`'],
    KHONG_LUU,
    DON,
  ], 'Happy path'),

  t(id(110), 'Bật, nhập tiêu đề + nội dung → «Đóng» form không Lưu → mở lại: công tắc Tắt', PE, TDE('HKG_GME_110'), [
    DUNG('HKG_GME_110'),
    MO_EMAIL('HKG_GME_110'),
    BAT,
    O_TE + ' gõ ' + TEN('HKG_GME_110', 'Email') + '; ' + VS + ' gõ `Nội dung QA HKG_GME_110 <RUN_ID>`',
    DONG_KL,
    [MO_LAI('HKG_GME_110').replace('khối «Giấy mời»', 'khối «Cấu hình gửi Email»'), 'Công tắc Tắt; bật lên không còn tiêu đề / nội dung vừa nhập (không lưu ngầm). Còn → Failed'],
    KHONG_LUU,
    DON,
  ], 'Negative'),

  t(id(111), 'Tiêu đề có, nội dung email trống → Lưu → ghi nhận bắt buộc hay không', PEM, TDE('HKG_GME_111'), [
    DUNG('HKG_GME_111'),
    MO_EMAIL('HKG_GME_111'),
    BAT,
    O_TE + ' gõ ' + TEN('HKG_GME_111', 'Email') + '; xóa trống ' + VS,
    ['Bấm «Lưu» (chỉ khi tiền quyết hộp thư test đã có)', GHI('Q-HKG-196', 'nội dung email có bắt buộc không')],
    KHONG_LUU,
    DON,
  ], 'Exploratory'),

  // ───── UC-09 Mẫu email ─────
  t(id(112), '«Chọn mẫu email» → sidebar: ô Tìm kiếm trống, danh sách mẫu kèm thời gian, icon xem trước', PE.concat([PRE_MAU]), TDE('HKG_GME_112'), [
    DUNG('HKG_GME_112'),
    MO_EMAIL('HKG_GME_112'),
    BAT,
    [MO_MAU, 'Sidebar có ô Tìm kiếm trống, danh sách mẫu (tiêu đề + thời gian), icon xem trước mỗi mẫu (CHGES_2, CHGES_6–7 — chép nhãn thật); ' + CHINH_TA_E('CHGES_2, CHGES_6–7')],
    ['Đóng sidebar (nút đóng / bấm ra ngoài)', 'Sidebar đóng, không đổi tiêu đề / nội dung'],
    KHONG_LUU,
    DON,
  ], 'UI'),

  t(id(113), 'Chọn 1 mẫu → sidebar đóng, Tiêu đề email + nội dung = mẫu', PE.concat([PRE_MAU]), TDE('HKG_GME_113'), [
    DUNG('HKG_GME_113'),
    MO_EMAIL('HKG_GME_113'),
    BAT,
    [MO_MAU + ' → bấm icon xem trước của MAU_A → ghi tiêu đề và đoạn đầu nội dung → đóng xem trước', 'Ghi được'],
    [CHON_MAU('MAU_A'), 'Sidebar đóng; ' + O_TE + ' = tiêu đề MAU_A; ' + VS + ' = nội dung MAU_A (CHGES_29)'],
    KHONG_LUU,
    DON,
  ], 'Happy path'),

  t(id(114), 'Chọn mẫu rồi bấm «Đóng» sidebar → mẫu bỏ chọn, tiêu đề / nội dung không đổi', PE.concat([PRE_MAU]), TDE('HKG_GME_114'), [
    DUNG('HKG_GME_114'),
    MO_EMAIL('HKG_GME_114'),
    BAT,
    [O_TE + ' gõ ' + TEN('HKG_GME_114', 'Email'), 'Ô hiện đúng chuỗi vừa gõ; ' + VS + ' trống'],
    [MO_MAU + ' → bấm chọn MAU_A → bấm «Đóng» (không bấm «Xác nhận»)', 'Sidebar đóng; mẫu bị bỏ chọn; ' + O_TE + ' vẫn là ' + TEN('HKG_GME_114', 'Email') + ' và ' + VS + ' vẫn trống — nội dung MAU_A không hiện ra ngoài (CHGES_31)'],
    [MO_MAU, 'MAU_A không ở trạng thái đang chọn (CHGES_31)'],
    'Đóng sidebar',
    KHONG_LUU,
    DON,
  ], 'Positive'),

  t(id(115), 'Đã chọn mẫu A, sửa nội dung, chọn mẫu B → thay bằng B', PE.concat([PRE_MAU]), TDE('HKG_GME_115'), [
    DUNG('HKG_GME_115'),
    MO_EMAIL('HKG_GME_115'),
    BAT,
    CHON_MAU('MAU_A'),
    'Cuối ' + VS + ' thêm `Sửa QA HKG_GME_115 <RUN_ID>`',
    [CHON_MAU('MAU_B'), 'Tiêu đề, nội dung = MAU_B, không còn dòng `Sửa QA…` (CHGES_32, CHGES_34, CHGES_36); có hỏi xác nhận → chép chữ'],
    KHONG_LUU,
    DON,
  ], 'Positive'),

  t(id(116), 'Chọn mẫu rồi xóa trống Tiêu đề email → lỗi', PE.concat([PRE_MAU]), TDE('HKG_GME_116'), [
    DUNG('HKG_GME_116'),
    MO_EMAIL('HKG_GME_116'),
    BAT,
    CHON_MAU('MAU_A'),
    ['Xóa trống ' + O_TE + ' → bấm ra ngoài ô', 'Xóa mẫu đã chọn → «Tiêu đề email» trống và hiện «Vui lòng không bỏ trống trường tiêu đề» (CHGES_33, CHGES_35) — chép chữ; không bấm Lưu'],
    KHONG_LUU,
    DON,
  ], 'Negative'),

  t(id(117), 'Tìm tiêu đề mẫu đầy đủ → đúng mẫu đó', PE.concat([PRE_MAU]), TDE('HKG_GME_117'), [
    DUNG('HKG_GME_117'),
    MO_EMAIL('HKG_GME_117'),
    BAT,
    MO_MAU,
    [TIM_MAU('tiêu đề đầy đủ của MAU_A'), 'Chỉ còn MAU_A (CHGES_37)'],
    ['Xóa trống ô tìm', 'Danh sách đủ như ban đầu'],
    KHONG_LUU,
    DON,
  ], 'Positive'),

  t(id(118), 'Tìm chuỗi con, đổi HOA ↔ thường → không phân biệt HOA-thường', PE.concat([PRE_MAU]), TDE('HKG_GME_118'), [
    DUNG('HKG_GME_118'),
    MO_EMAIL('HKG_GME_118'),
    BAT,
    MO_MAU,
    [TIM_MAU('một từ ở giữa tiêu đề MAU_A'), 'MAU_A có trong kết quả (CHGES_38)'],
    [TIM_MAU('cùng từ đó viết HOA toàn bộ'), 'Kết quả như trên (CHGES_9). Khác → Failed'],
    KHONG_LUU,
    DON,
  ], 'Positive'),

  t(id(119), 'Tìm chuỗi không có → «Không tìm thấy mẫu email»', PE.concat([PRE_MAU]), TDE('HKG_GME_119', ' · từ khóa `QA-AUTOTEST HKG_GME_119 <RUN_ID> KHONGCO`'), [
    DUNG('HKG_GME_119'),
    MO_EMAIL('HKG_GME_119'),
    BAT,
    MO_MAU,
    [TIM_MAU('`QA-AUTOTEST HKG_GME_119 <RUN_ID> KHONGCO`'), 'Danh sách rỗng, chữ «Không tìm thấy mẫu email» (CHGES_39 — khác → ' + SPEC_MM + ')'],
    KHONG_LUU,
    DON,
  ], 'Negative'),

  t(id(120), 'Từ khóa có khoảng trắng đầu / cuối, có dấu, dán bằng Ctrl+V', PE.concat([PRE_MAU]), TDE('HKG_GME_120'), [
    DUNG('HKG_GME_120'),
    MO_EMAIL('HKG_GME_120'),
    BAT,
    MO_MAU,
    [TIM_MAU('2 dấu cách + một từ có dấu trong tiêu đề MAU_A + 2 dấu cách (dán bằng Ctrl+V)'), 'Ra MAU_A (CHGES_8, CHGES_11–13; cắt khoảng trắng đầu/cuối theo D-113). Không ra → Failed'],
    KHONG_LUU,
    DON,
  ], 'Exploratory'),

  t(id(121), 'Từ khóa ký tự đặc biệt, thẻ `</table>` → không lỗi', PE.concat([PRE_MAU]), TDE('HKG_GME_121', ' · từ khóa thăm dò `%`, `_`, `</table>`'), [
    DUNG('HKG_GME_121'),
    MO_EMAIL('HKG_GME_121'),
    BAT,
    MO_MAU,
    [TIM_MAU('lần lượt `%`, `_`, `</table>`'), 'Ô hiện nguyên văn; sidebar không vỡ; ' + SAN + ' (CHGES_10)'],
    KHONG_LUU,
    DON,
  ], 'Exploratory'),

  t(id(122), 'Icon xem trước → popup: Tiêu đề email in đậm + nội dung', PE.concat([PRE_MAU]), TDE('HKG_GME_122'), [
    DUNG('HKG_GME_122'),
    MO_EMAIL('HKG_GME_122'),
    BAT,
    MO_MAU,
    ['Bấm icon xem trước của MAU_A', 'Popup hiện tiêu đề MAU_A in đậm và nội dung (CHGES_40)'],
    'Đóng popup → ' + KHONG_LUU,
    DON,
  ], 'UI'),

  t(id(123), 'Đóng popup xem trước bằng nút đóng, X, Esc, bấm ra ngoài', PE.concat([PRE_MAU]), TDE('HKG_GME_123'), [
    DUNG('HKG_GME_123'),
    MO_EMAIL('HKG_GME_123'),
    BAT,
    MO_MAU,
    ['Xem trước MAU_A → đóng lần lượt bằng: nút đóng, X, Esc, bấm ra ngoài (mỗi lần mở lại)', 'Mỗi cách đều về danh sách mẫu, mẫu chưa bị chọn (CHGES_42–43); cách nào không đóng → ghi'],
    KHONG_LUU,
    DON,
  ], 'UI'),

  // ───── UC-10 Trình soạn nội dung email (D-30: gộp theo nhóm công cụ) ─────
  t(id(124), 'Trình soạn email: gõ / sửa chữ; mặc định Times New Roman, cỡ 13, căn trái', PTS, TDE('HKG_GME_124'), TS_E('HKG_GME_124', [
    ['Gõ `Nội dung QA HKG_GME_124 <RUN_ID>` → sửa một chữ', 'Gõ, sửa, xóa được (CHGES_44)'],
    ['Đọc ô font / cỡ / căn lề', 'Times New Roman, cỡ 13, căn trái (CHGES_47, CHGES_50). Khác → Failed phần đó'],
  ]), 'UI'),

  t(id(125), 'Kiểu văn bản (Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4)', PTS, TDE('HKG_GME_125'), TS_E('HKG_GME_125', [
    ['Mở hộp kiểu văn bản', 'Có Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4 (CHGES_45–46)'],
    ['Chọn từng kiểu rồi gõ chữ mới; bôi đen một đoạn có sẵn rồi đổi kiểu', 'Chữ mới và đoạn bôi đen theo kiểu chọn; đoạn khác không đổi'],
  ]), 'UI'),

  t(id(126), 'Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn', PTS, TDE('HKG_GME_126'), TS_E('HKG_GME_126', [
    ['Mở danh sách phông → chọn Arial → gõ chữ', 'Chỉ 1 phông được chọn; chữ mới theo Arial (CHGES_47–52)'],
    ['Bôi đen đoạn cũ → cỡ 20', 'Đoạn đó cỡ 20; đoạn khác giữ'],
  ]), 'UI'),

  t(id(127), 'In đậm / nghiêng / gạch chân (nút và Ctrl+B / I / U)', PTS, TDE('HKG_GME_127'), TS_E('HKG_GME_127', [
    ['Bật đậm → gõ; bôi đen → nghiêng; bôi đen → Ctrl+U', 'Định dạng đúng; nút hiện trạng thái đang bật (CHGES_53–70)'],
    ['Bấm lại từng nút trên đoạn đã định dạng', 'Bỏ định dạng'],
  ]), 'UI'),

  t(id(128), 'Màu chữ, màu đánh dấu: bảng màu, gõ mới, đoạn bôi đen', PTS, TDE('HKG_GME_128'), TS_E('HKG_GME_128', [
    ['Mở bảng màu chữ → đỏ → gõ; bôi đen → màu đánh dấu vàng', 'Đúng màu; đoạn không bôi đen không đổi (CHGES_122–127)'],
  ]), 'UI'),

  t(id(129), 'Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề', PTS, TDE('HKG_GME_129'), TS_E('HKG_GME_129', [
    ['Gõ 2 đoạn; đặt con trỏ đoạn 1 → lần lượt căn phải, giữa, hai bên, trái', 'Chỉ đoạn 1 đổi căn lề (CHGES_71–95)'],
    ['Tăng thụt lề 2 lần → giảm 1 lần', 'Thụt đúng mức; giảm ở mức 0 không lỗi'],
  ]), 'UI'),

  t(id(130), 'Đánh dấu đầu dòng: bảng kiểu, gõ mới, bôi đen nhiều đoạn, bỏ', PTS, TDE('HKG_GME_130'), TS_E('HKG_GME_130', [
    ['Mở kiểu đầu dòng → chọn một kiểu → gõ 2 dòng; bôi đen 3 đoạn khác → đầu dòng', 'Mỗi dòng có ký hiệu (CHGES_100–105)'],
    ['Bấm lại đầu dòng trên đoạn đã có', 'Bỏ ký hiệu'],
  ]), 'UI'),

  t(id(131), 'Đánh số: theo số / theo chữ, gõ mới, bôi đen nhiều đoạn, bỏ', PTS, TDE('HKG_GME_131'), TS_E('HKG_GME_131', [
    ['Đánh số kiểu 1, 2, 3 → gõ 3 dòng; đổi sang a, b, c', 'Số / chữ tăng đúng thứ tự (CHGES_106–111)'],
    ['Bỏ đánh số', 'Mất số'],
  ]), 'UI'),

  t(id(132), 'Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)', PTS, TDE('HKG_GME_132'), TS_E('HKG_GME_132', [
    ['Gõ chữ → in đậm → Hoàn tác 2 lần → Làm lại 1 lần; lặp bằng Ctrl+Z / Ctrl+Y', 'Mỗi bước trả đúng trạng thái trước / sau (CHGES_96–99)'],
  ]), 'UI'),

  t(id(133), 'Chèn ảnh: hộp chọn chỉ ảnh, không che chữ, tối đa 2 ảnh một dòng, sửa / xóa ảnh', PTS.concat([W.FX_PRE]), TDE('HKG_GME_133', ' · ' + FX_DOI('HKG_GME_133', 'valid/valid_png_500KB.png', 'A.png') + ' · ' + FX_DOI('HKG_GME_133', 'valid/valid_jpg_500KB.jpg', 'B.jpg') + ' · ' + FX_DOI('HKG_GME_133', 'valid/valid_jpeg_500KB.jpeg', 'C.jpeg')), TS_E('HKG_GME_133', [
    ['Bấm chèn ảnh', 'Hộp chọn lọc chỉ ảnh (CHGES_112 — ghi các đuôi)'],
    ['Chèn A.png, B.jpg cùng một dòng, rồi C.jpeg', 'Ảnh không che chữ; tối đa 2 ảnh trên một dòng — ảnh thứ 3 xuống dòng (CHGES_112–113). Khác → Failed phần đó'],
    ['Chọn ảnh → đổi kích thước → xóa ảnh', 'Đổi / xóa được'],
  ]), 'Boundary'),

  t(id(134), 'Chèn bảng: lưới tối đa 10 cột × 10 dòng, nhập chữ, thêm / xóa dòng cột', PTS, TDE('HKG_GME_134'), TS_E('HKG_GME_134', [
    ['Mở lưới chèn bảng → rê tới góc lớn nhất', 'Tối đa 10 × 10 (CHGES_114 từng Fail ở đợt trước — ghi số thật)'],
    ['Chèn 10 × 10; gõ chữ ô đầu và ô cuối; thêm 1 dòng, xóa 1 cột', 'Đúng; bảng không tràn mất khung (CHGES_114–116)'],
  ]), 'Boundary'),

  t(id(135), 'Gắn liên kết: popup, chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ', PTS, TDE('HKG_GME_135', ' · địa chỉ thăm dò `https://example.org/qa`'), TS_E('HKG_GME_135', [
    ['Gõ `LINK QA` → bôi đen → gắn liên kết `https://example.org/qa`', 'Popup nhập liên kết (chép nhãn); chữ xanh gạch chân (CHGES_119–121)'],
    ['Bấm liên kết (Ctrl + click nếu cần)', 'Mở tab mới đúng địa chỉ; đóng tab mới'],
  ]), 'UI'),

  t(id(136), 'Cắt / sao chép / dán / di chuyển đoạn văn và ảnh; dán không định dạng', PTS, TDE('HKG_GME_136'), TS_E('HKG_GME_136', [
    ['Gõ 2 đoạn, đoạn 1 in đậm; Ctrl+X đoạn 1 → dán sau đoạn 2; Ctrl+C → dán lại', 'Nội dung và định dạng giữ (CHGES_128–130, CHGES_133–138)'],
    ['Dán không định dạng (Ctrl+Shift+V hoặc nút của trình soạn)', 'Dán chữ thường không in đậm'],
  ]), 'UI'),

  t(id(137), 'Dán từ Word (chữ đậm, bảng, ảnh) → giữ nguyên định dạng Word', PTS, TDE('HKG_GME_137', ' · tài liệu Word nháp tạo lúc chạy có 1 dòng đậm, 1 bảng 2 × 2, 1 ảnh'), TS_E('HKG_GME_137', [
    ['Mở tài liệu Word nháp → Ctrl+A → Ctrl+C → dán vào ' + VS, 'Giữ nguyên định dạng Word: dòng đậm còn đậm, bảng 2×2 còn bảng, ảnh còn ảnh (D-115). Mất/đổi định dạng → Failed'],
  ]), 'Positive'),

  t(id(138), 'Xóa tất cả định dạng → về mặc định; spec ghi cỡ 12 ≠ mặc định 13', PTS, TDE('HKG_GME_138'), TS_E('HKG_GME_138', [
    ['Gõ chữ → đậm, đỏ, cỡ 20 → bôi đen → xóa định dạng', 'Mất đậm / màu; ' + GHI('Q-HKG-197', 'cỡ sau xóa định dạng: 12 (CHGES_131–132) hay 13 (CHGES_50) — spec mâu thuẫn')],
  ]), 'UI'),

  t(id(139), 'Tìm và thay thế, Tìm kiếm, In', PTS, TDE('HKG_GME_139'), TS_E('HKG_GME_139', [
    ['Gõ `QA QA QA` → Tìm `QA`', 'Đếm đúng 3 kết quả (CHGES_139–146)'],
    ['Thay thế `QA` → `XX` (thay tất cả)', 'Còn `XX XX XX`'],
    ['Bấm In', 'Mở hộp thoại in của trình duyệt → Hủy (không in)'],
  ]), 'UI'),

  t(id(140), 'Mã HTML: chuyển chế độ HTML, nhập thẻ → định dạng tương ứng', PTS, TDE('HKG_GME_140'), TS_E('HKG_GME_140', [
    ['Bấm Mã HTML → nhập `<b>Đậm QA</b><i>Nghiêng QA</i>` → quay lại chế độ soạn', 'Chữ «Đậm QA» in đậm, «Nghiêng QA» in nghiêng (CHGES_147–148)'],
    ['Ở chế độ soạn gõ nguyên văn `<b>` → mở Mã HTML', 'Hiện `&lt;b&gt;` (chữ, không phải thẻ)'],
  ]), 'UI'),

  t(id(141), 'Nội dung email 5.000 ký tự tiếng Việt có xuống dòng → ghi nhận', PTS.concat([PRE_00('Q-HKG-197')]), TDE('HKG_GME_141', ' · ' + CHUOI(5000) + ' xen 10 lần xuống dòng'), TS_E('HKG_GME_141', [
    ['Dán chuỗi 5.000 ký tự', 'Ghi nhận đủ / cắt (đếm bằng `innerText.length`), trình soạn không treo; ' + SAN],
  ]), 'Boundary'),

  // ───── UC-11 An toàn ─────
  t(id(142), '[security] Nội dung email qua Mã HTML `<img src=x onerror=…>` → không thực thi', PE.concat([LANE_SEC]), TDE('HKG_GME_142', ' · payload `' + XSS + '`'), TS_E('HKG_GME_142', [
    ['Ghi `document.title` hiện tại (F12 › Console)', 'Ghi được'],
    ['Mã HTML → dán payload → quay lại chế độ soạn; mở xem trước (nếu có)', '`document.title` không thành `XSS`; không hộp thoại lạ. Thành `XSS` → Failed'],
  ]), 'Security'),

  t(id(143), '[security] Tiêu đề email `<script>…</script>` → không thực thi; báo lỗi từ chối hoặc hiện dạng chữ', PE.concat([LANE_SEC]), TDE('HKG_GME_143', ' · payload `' + XSS2 + '`'), [
    DUNG('HKG_GME_143'),
    MO_EMAIL('HKG_GME_143'),
    BAT,
    [O_TE + ' dán payload → bấm ra ngoài ô', '`document.title` không thành `XSS2`, không bật hộp alert (CHGES_149). Thành `XSS2` → Failed. Hệ thống báo lỗi từ chối thẻ `<script>` hay hiện nguyên văn dạng chữ — CHGES_21 ghi các phương án «hoặc»: ' + GHI('Q-HKG-196', 'phương án xử lý thẻ HTML ở Tiêu đề email') + '; có chữ lỗi → chép nguyên văn'],
    KHONG_LUU,
    DON,
  ], 'Security'),

  t(id(144), '[security] Tên giấy mời `<img src=x onerror=…>` → bảng, popup xóa, màn chờ không thực thi', P.concat([LANE_SEC, PRE_EN]), TD('HKG_GME_144', ' · tên giấy mời ' + TEN('HKG_GME_144', XSS)), [
    DUNG('HKG_GME_144'),
    MO_FORM('HKG_GME_144'),
    [MO_TS + ' → ' + GO_TS('HKG_GME_144').replace('Bấm', 'bấm') + ' → ' + LUU_TS(TEN('HKG_GME_144', XSS)), 'Lưu được hoặc bị chặn (chép). Bị chặn → các bước sau Not test, case Passed'],
    ['Đọc bảng; bấm «Xóa» dòng đó → đọc popup → «Hủy»', 'Tên hiện dạng chữ nguyên văn; `document.title` không thành `XSS`'],
    [LUU, LUU_OK],
    [MC('thanh_vien', 'HKG_GME_144', ' Phiên'), 'Mục giấy mời hiện tên dạng chữ; `document.title` không thành `XSS`. Thành `XSS` ở bất kỳ chỗ nào → Failed'],
    DON,
  ], 'Security'),

  t(id(145), '[security] thanh_vien phát lại request Lưu phiên (xóa giấy mời) trên phiên không có quyền sửa', P.concat([LANE_SEC, NET]), TD('HKG_GME_145', ' · ' + DOCX_TD('HKG_GME_145')), [
    DUNG('HKG_GME_145'),
    MO_FORM('HKG_GME_145'),
    TAI_LEN(DOCX('HKG_GME_145')),
    [LAY_MAU_REQ('bấm «Lưu» ở chân form phiên', 'request Lưu phiên (chép đúng phương thức + URL thật, thân có danh sách giấy mời)'), LUU_OK + '; thân request có giấy mời. Không thấy giấy mời trong request nào → case Blocked'],
    BEARER('thanh_vien'),
    [PHAT_LAI('thanh_vien', 'request Lưu phiên', 'trong thân xóa phần tử giấy mời'), KV_403 + '. 2xx → bước 7 quyết định'],
    [MO_LAI('HKG_GME_145') + ' bằng `admin_A`', 'Giấy mời còn nguyên. 2xx và giấy mời mất → Failed; 2xx mà giấy mời còn → chép thân phản hồi, Blocked chờ QA (R-81)'],
    DONG_KL,
    DON,
  ], 'Security'),

  t(id(146), '[security] nguoi_duyet_tl (không thuộc phiên) phát lại request tải giấy mời', P.concat([LANE_SEC, NET]), TD('HKG_GME_146', ' · ' + DOCX_TD('HKG_GME_146')), [
    DUNG('HKG_GME_146'),
    MO_FORM('HKG_GME_146'),
    TAI_LEN(DOCX('HKG_GME_146')),
    [LUU, LUU_OK],
    MO_FORM('HKG_GME_146'),
    [LAY_MAU_REQ('ở dòng giấy mời bấm «Tải xuống»', 'request tải tệp giấy mời'), 'Có request tải tệp (ghi có header `Authorization` không — không có thì phần chưa đăng nhập do HKG_GME_06 chấm)'],
    BEARER('nguoi_duyet_tl'),
    [PHAT_LAI('nguoi_duyet_tl', 'request tải tệp giấy mời'), KV_403 + '. 2xx có thân là nội dung tệp → Failed (lộ dữ liệu cho người ngoài phiên); 2xx thân rỗng hoặc JSON báo lỗi → ghi nhận, Failed vì sai mã (kỳ vọng 403)'],
    DONG_KL,
    DON,
  ], 'Security'),

  // ───── UC-12 Khác ─────
  t(id(147), 'Sao chép phiên có giấy mời → bản sao có giấy mời', PF, TD('HKG_GME_147', ' · ' + DOCX_TD('HKG_GME_147')), [
    DUNG('HKG_GME_147'),
    MO_FORM('HKG_GME_147'),
    TAI_LEN(DOCX('HKG_GME_147')),
    [LUU, LUU_OK],
    ['Ở dòng phiên bấm «Sao chép» → đặt tiêu đề bản sao ' + TIEU('HKG_GME_147', ' Sao chép') + ' → lưu', 'Có phiên bản sao'],
    ['Mở form Sửa của bản sao → khối «Giấy mời»', 'Có ' + DONG(DOCX('HKG_GME_147')) + ' (D-20: sao chép tất cả trừ Tiêu đề và phiếu); không có → Failed. «Xem» đúng nội dung'],
    DONG_KL,
    DON + ' (gồm cả bản sao)',
  ], 'Exploratory'),

  t(id(148), 'Hai tab cùng mở form phiên: tab A xóa giấy mời + Lưu, tab B thêm giấy mời + Lưu', PF, TD('HKG_GME_148', ' · ' + DOCX_TD('HKG_GME_148', 'A') + ' · ' + DOCX_TD('HKG_GME_148', 'B')), [
    DUNG('HKG_GME_148'),
    MO_FORM('HKG_GME_148'),
    TAI_LEN(DOCX('HKG_GME_148', 'A')),
    [LUU, LUU_OK],
    'Mở form Sửa phiên ở tab 1 và tab 2',
    'Tab 1: ' + XOA(DOCX('HKG_GME_148', 'A')) + ' → «Xóa» → «Lưu»',
    ['Tab 2: ' + TAI_LEN(DOCX('HKG_GME_148', 'B')) + ' → «Lưu»', GHI('Q-HKG-81', 'tab sau ghi đè / báo xung đột')],
    [MO_LAI('HKG_GME_148'), 'Ghi kết quả cuối (A, B còn gì); ' + SAN],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(149), 'F5 khi đang ở trình soạn giấy mời → ghi nhận', P.concat([PRE_EN]), TD('HKG_GME_149'), [
    DUNG('HKG_GME_149'),
    MO_FORM('HKG_GME_149'),
    MO_TS,
    GO_TS('HKG_GME_149'),
    ['Bấm F5', GHI('Q-HKG-55', 'có cảnh báo mất dữ liệu không') + '; sau tải lại bảng Giấy mời không có dòng nửa vời'],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(150), 'Esc / bấm ra ngoài trình soạn khi đang soạn dở → ghi nhận', P.concat([PRE_EN]), TD('HKG_GME_150'), [
    DUNG('HKG_GME_150'),
    MO_FORM('HKG_GME_150'),
    MO_TS,
    GO_TS('HKG_GME_150'),
    ['Bấm Esc; nếu còn mở thì bấm ra ngoài trình soạn', GHI('Q-HKG-68', 'Esc / bấm ra ngoài có đóng trình soạn, mất nội dung không')],
    '«Hủy» (nếu còn mở) → ' + DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(151), 'Cấu hình gửi SMS không có trên UI → ghi nhận', P.concat([PENDING('Q-HKG-198', 'SMS bỏ hay chưa làm')]), TD('HKG_GME_151'), [
    DUNG('HKG_GME_151'),
    [MO_EMAIL('HKG_GME_151'), 'Chỉ có công tắc «Gửi Email» (Observed). Tìm trên toàn form công tắc / khối SMS: không có → ' + SPEC_MM + ' (tài liệu nêu «Cấu hình gửi Email/SMS»)'],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  // ───── UC-13 Bổ sung sau review Jordan W6 ─────
  t(id(152), 'Chèn icon trong nội dung email: tại con trỏ và thay đoạn bôi đen', PTS, TDE('HKG_GME_152'), TS_E('HKG_GME_152', [
    ['Gõ `Icon QA HKG_GME_152 <RUN_ID>` → đặt con trỏ cuối dòng → bấm nút chèn icon → chọn một icon (ghi hình icon)', 'Hiện bảng chọn icon; icon vừa chọn hiện ở vị trí con trỏ (CHGES_117)'],
    ['Bôi đen chữ `Icon` → bấm nút chèn icon → chọn một icon', 'Đoạn bôi đen được thay bằng icon vừa chọn (CHGES_118)'],
    ['Khối email có nút xem trước nội dung email thì bấm xem trước', 'Thấy cả hai icon trong nội dung (CHGES_40). Không có nút xem trước nội dung → ghi «không có», vế này không chấm'],
  ]), 'UI'),

  t(id(153), 'Chọn mẫu → sửa nội dung email → mở lại sidebar: mẫu đã bỏ chọn, nội dung sửa giữ nguyên', PE.concat([PRE_MAU]), TDE('HKG_GME_153'), [
    DUNG('HKG_GME_153'),
    MO_EMAIL('HKG_GME_153'),
    BAT,
    [CHON_MAU('MAU_A') + ' → «Xác nhận» (nếu có nút)', 'Sidebar đóng; ' + O_TE + ' và ' + VS + ' theo MAU_A (CHGES_29)'],
    'Cuối ' + VS + ' thêm dòng `Sửa QA HKG_GME_153 <RUN_ID>`',
    [MO_MAU, 'MAU_A đã bị bỏ chọn trong sidebar (CHGES_34)'],
    ['Bấm «Đóng» sidebar', VS + ' vẫn có dòng `Sửa QA HKG_GME_153 <RUN_ID>`; ' + O_TE + ' giữ tiêu đề MAU_A'],
    KHONG_LUU,
    DON,
  ], 'Positive'),

  t(id(154), 'Xóa giấy mời rồi F5 trước khi Lưu → còn; tạo giấy mời mới rồi F5 → không có', PF.concat([PRE_EN]), TD('HKG_GME_154', ' · ' + DOCX_TD('HKG_GME_154', 'A') + ' · giấy mời tạo mới ' + TEN('HKG_GME_154', 'MOI')), [
    DUNG('HKG_GME_154'),
    MO_FORM('HKG_GME_154'),
    TAI_LEN(DOCX('HKG_GME_154', 'A')),
    [LUU, LUU_OK],
    MO_FORM('HKG_GME_154'),
    [XOA(DOCX('HKG_GME_154', 'A')) + ' → «Xóa» của popup', 'Dòng A mất khỏi bảng (tạm thời)'],
    ['Bấm F5', GHI('Q-HKG-55', 'F5 khi đang mở form phiên: có hỏi rời trang không, sau tải lại đứng ở đâu')],
    [MO_LAI('HKG_GME_154'), 'Giấy mời A vẫn còn (BMTPH_35). Mất → Failed'],
    [TAO_GM('HKG_GME_154', 'MOI'), 'Bảng có thêm ' + DONG(TEN('HKG_GME_154', 'MOI'))],
    'Bấm F5 (không Lưu phiên)',
    [MO_LAI('HKG_GME_154'), 'Không có dòng ' + TEN('HKG_GME_154', 'MOI') + ' (BMTPH_56); dòng A vẫn còn. Còn dòng MOI → Failed'],
    DONG_KL,
    DON,
  ], 'Negative'),

  t(id(155), 'Đổi thông tin phiên rồi «Cập nhật thông tin» trên giấy mời đã có → giá trị mới thay giá trị cũ', P.concat([PRE_EN, G.PRE_BM, G.PRE_BM5, '- Form «Cập nhật phiên họp» của phiên Công bố không cho đổi Thời gian bắt đầu / Chủ trì → case Blocked, ghi lý do (không Failed)']), TD('HKG_GME_155', ' · tab Nội dung ND1, ND2 · giấy mời ' + TEN('HKG_GME_155', 'BM') + ' tạo từ BM_A · Chủ trì mới «QA-AUTOTEST Quản lý lịch» (`quan_ly`, D-26)'), [
    DUNG('HKG_GME_155', W.ND2()),
    MO_FORM('HKG_GME_155'),
    [MO_TS + ' → ' + G.MO_BM('BM_A') + ' → «Cập nhật thông tin» → xác nhận → ' + LUU_TS(TEN('HKG_GME_155', 'BM')), 'Bảng có ' + DONG(TEN('HKG_GME_155', 'BM')) + '; ghi Thời gian bắt đầu (ngày mai 09:00) và Chủ trì («QA-AUTOTEST Chủ trì») đã điền'],
    [LUU, LUU_OK],
    [MO_FORM('HKG_GME_155').replace(' → cuộn tới khối «Giấy mời»', '') + ' → Thời gian bắt đầu = ngày mai 09:30, Chủ trì = «QA-AUTOTEST Quản lý lịch» → ' + LUU, LUU_OK],
    [MO_FORM('HKG_GME_155') + ' → ' + G.SUA_GM(TEN('HKG_GME_155', 'BM')), 'Trình soạn «Cập nhật giấy mời họp» còn giá trị cũ (09:00, «QA-AUTOTEST Chủ trì») — ghi lại'],
    ['Bấm «Cập nhật thông tin» → xác nhận', 'Thời gian bắt đầu và Chủ trì trong giấy mời đổi theo giá trị mới (09:30, «QA-AUTOTEST Quản lý lịch») (BMTPH_73); giá trị cũ còn → Failed'],
    ['«Lưu» ở chân trình soạn (popup tên → giữ tên, xác nhận) → ' + LUU, LUU_OK],
    [MO_LAI('HKG_GME_155') + ' → ' + XEM(TEN('HKG_GME_155', 'BM')), 'Nội dung có 09:30 và «QA-AUTOTEST Quản lý lịch»'],
    'Đóng xem trước → ' + DONG_KL,
    DON,
  ], 'Positive'),
];
