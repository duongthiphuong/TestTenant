// Sheet «Phiếu trong phiên» — phần B: HKG_PLP_34…65 (UC-05 Panel Quản trị · UC-06 Biểu quyết ở màn chờ & phòng họp · UC-07 Vòng đời phiên × phiếu · UC-08 An toàn thông tin)
// Blueprint wave 5 §5 · bảng quyết định D-04 §5.1 · D-27 (chấm theo D-04 mục 3) · Q-HKG-184: cách chặn (ẩn nút / cảnh báo) chỉ ghi nhận
const W = require('./_w5');
const { t, GO, GHI, LANE_SEC, PRE_BD, PRE_UQ, CB, CB_NAY, ND2, BATDAU, XN_TRUOC, VAO, BV, UQ, MC, TEN, TV,
  MO_PL, TIM_PL, KQ_PL, DONG_KQ, PCT, MO_BQ, GUI_BQ, BEARER, PHAT_LAI, KV_403, GN, SPEC_MM } = W;
const S = require('./plp-chung');
const { H, PH, P, TD, TD_ND, MO_TAB, MO_TAB_AS, DIEN_DB, LUU_PHIEN, PL_P, DONG_FORM, VE_PL, MO_ND1,
  QTP_, XN_, CHAY_P, DANG_OK, DANG, MC_PL, BQ_MC, DON, DON_CHAY } = S;

const { PD, PRE_37, PRE_UI, DON_UI, UI_GOC, PRE_NHAN, MCN, DONG_Y_UQ, PL_ND1, TAO_DL, DUNG_PH } = S;
const NET = W.NET;
const PU = P.concat([PRE_UI]);
const TD_UI = 'Không tạo dữ liệu mới — dùng phiên chung ' + PH(UI_GOC) + ' của HKG_PLP_34';
const DONG_Y = 'Vấn đề 1 chọn «Đồng ý»';
const KHONG_DY = 'Vấn đề 1 chọn «Không đồng ý»';
const NUT_DONG = (ten) => 'Đọc các nút ở dòng ' + ten;
const CHAN = (q) => 'Không gửi / chạy được phiếu (D-04 mục 3); ' + GHI(q, 'cách chặn: ẩn nút (Observed) hay hiện nút rồi cảnh báo (spec QLPLYK_240, PLYKCT_57)');
const KQ_P = (ten) => 'Ở dòng ' + ten + ' bấm «Xem kết quả» → modal «Kết quả phiếu biểu quyết»';
const DONG_P = (ten) => 'Ở dòng ' + ten + ' bấm «Đóng phiếu» (không có hộp xác nhận — Observed) → trạng thái «Kết thúc»';
const CONG_BO_P = (ten) => 'Ở dòng ' + ten + ' bấm «Công bố» → trạng thái «Đã công bố» (D-28)';
const P1 = (m) => TEN(m, 'P1');
const PRE_L02 = '- Cần phiên Đang diễn ra: L-02 (ADO #7982 «Bắt đầu phiên họp không sinh request») còn → case Blocked, không Failed (Q-HKG-42)';
const NG_UQ = 'QA-AUTOTEST Người ủy quyền';
const PRE_NGOAI = '- `nguoi_duyet_tl` KHÔNG được mời vào phiên (D-22) — dùng làm người ngoài phiên';
// Phiên hôm nay (vào phòng được) + phiếu P1 + xác nhận trước giờ + chu_tri bắt đầu phiên
const DANG_PHONG = (m, ds) => [
  [W.MO_PHIEN + ' → ' + CB_NAY(m, '', H).join(' → '), 'Phiên «Công bố», hôm nay'],
  [PL_P(m), 'Phiếu P1 Hoạt động'],
  [XN_TRUOC(m, ds, H), 'Đã xác nhận tham gia'],
  [BATDAU(m, H), 'Phiên «Đang diễn ra» (không sang → Blocked theo L-02)'],
];

const CASES = [
  // ───────── UC-05 Panel Quản trị — tab Phiếu biểu quyết ─────────
  t('HKG_PLP_34', 'chu_tri mở panel Quản trị → tab «Phiếu biểu quyết»: bảng cho phiên, bảng cho ND1; phiếu Hoạt động', P.concat(['- Case đầu của nhóm PLP_UI (R-69): phiên dựng ở đây được giữ cho ' + S.UI_THU_TU + '; HKG_PLP_45 dọn cuối']), TD_ND('PLP_34', ' · phiếu P1 (phiên), ND1 (nội dung)'),
    [[DUNG_PH('PLP_34', ND2()), 'Phiên «Công bố» có ND1, ND2'],
      [PL_P('PLP_34'), 'P1 tạo'],
      [PL_ND1('PLP_34'), 'Phiếu ND1 tạo'],
      [QTP_('chu_tri', 'PLP_34'), 'Một bảng phiếu của phiên có P1; một bảng cho ND1 có phiếu ND1; cả hai «Hoạt động» (Observed §1.6; thay chỗ giữ HKG_QTP_92)'],
      'Sau case: KHÔNG dọn — giữ phiên cho nhóm PLP_UI. Nhóm bị bỏ dở (không chạy tới HKG_PLP_45) → chạy câu dọn của HKG_PLP_45 ngay'], 'UI'),

  t('HKG_PLP_35', 'chu_tri chưa xác nhận tham gia → không chạy được phiếu; ghi nhận cách chặn', P, TD('PLP_35'),
    [[S.DUNG_PH('PLP_35'), 'Phiên «Công bố»'], [PL_P('PLP_35'), 'P1 Hoạt động'],
      [QTP_('chu_tri', 'PLP_35') + ' (chưa xác nhận tham gia) → ' + NUT_DONG(P1('PLP_35')), CHAN('Q-HKG-184') + '. Có nút «Chạy phiếu» → bấm thử: phiếu vẫn «Hoạt động», không `PUT /api/survey/run` 200; chạy được → Failed'],
      DON], 'Negative'),

  t('HKG_PLP_36', 'chu_tri xác nhận tham gia → «Chạy phiếu» → Đang biểu quyết; dòng có «Đóng phiếu» · «Xem kết quả»', PD.concat([NET]), TD('PLP_36'),
    [[S.DUNG_PH('PLP_36'), 'Phiên «Công bố»'], [PL_P('PLP_36'), 'P1 Hoạt động'],
      [XN_('chu_tri', 'PLP_36'), 'Xác nhận thành công'],
      [QTP_('chu_tri', 'PLP_36', true) + ' → ở dòng ' + P1('PLP_36') + ' bấm «Chạy phiếu»', '`PUT /api/survey/run/<id>` 200; ' + DANG_OK + ' (D-04, TDHPBQ_4)'],
      DON], 'Happy path'),

  t('HKG_PLP_37', 'Chạy phiếu khi phiên còn Công bố (chưa Bắt đầu) → phiếu Đang biểu quyết', P, TD('PLP_37'),
    [...DANG('PLP_37').slice(0, 3),
      [CHAY_P('chu_tri', 'PLP_37') + '; ghi trạng thái phiên lúc bấm', 'Phiên vẫn «Công bố»; phiếu chuyển «Đang biểu quyết» và có thể tham gia biểu quyết (D-39)'],
      DON], 'Positive'),

  t('HKG_PLP_38', 'thu_ky (người điều hành qua đồng bộ) xác nhận tham gia → Chạy phiếu được', PD, TD('PLP_38'),
    [[S.DUNG_PH('PLP_38'), 'Phiên «Công bố»'], [PL_P('PLP_38'), 'P1, Người điều hành có Thư ký'],
      [XN_('thu_ky', 'PLP_38'), 'Xác nhận thành công'],
      [CHAY_P('thu_ky', 'PLP_38', 'P1', true), 'P1 «Đang biểu quyết» (D-04, PBQCHPH_39)'],
      DON], 'Positive'),

  t('HKG_PLP_39', 'chu_tri ủy quyền, người nhận đã đồng ý → ghi nhận ai chạy được phiếu', P.concat([PRE_UQ, PRE_NHAN]), TD('PLP_39', ' · người nhận ủy quyền `nguoi_uy_quyen` («' + NG_UQ + '», không được mời vào phiên)'),
    [[S.DUNG_PH('PLP_39'), 'Phiên «Công bố»'], [PL_P('PLP_39'), 'P1 Hoạt động'],
      [UQ('chu_tri', 'PLP_39', NG_UQ, H), 'Ủy quyền gửi'],
      [DONG_Y_UQ('nguoi_uy_quyen', 'PLP_39'), 'Đã đồng ý (nhãn theo màn thật, chép lại)'],
      [QTP_('nguoi_uy_quyen', 'PLP_39') + ' → ' + NUT_DONG(P1('PLP_39')), GHI('Q-HKG-112', 'người nhận có mở được panel / có «Chạy phiếu» không')],
      [QTP_('chu_tri', 'PLP_39') + ' → ' + NUT_DONG(P1('PLP_39')), GHI('Q-HKG-112', 'chu_tri (đã ủy quyền) còn «Chạy phiếu» không')],
      DON], 'Positive'),

  t('HKG_PLP_40', 'thanh_vien không có Chạy phiếu / Đóng phiếu / Công bố', PD.concat(['- Mở thẳng URL panel bằng tài khoản không phải người điều hành đã kiểm ở lá MHQT_2 (wave 4) — không lặp ở đây']), TD('PLP_40'),
    [[S.DUNG_PH('PLP_40'), 'Phiên «Công bố»'], [PL_P('PLP_40'), 'P1 Hoạt động'],
      [XN_('thanh_vien', 'PLP_40') + ' → ' + MC_PL('thanh_vien', 'PLP_40', true) + ' → ' + NUT_DONG(P1('PLP_40')), 'Không có «Chạy phiếu» (TDHPBQ_9)'],
      [XN_('chu_tri', 'PLP_40') + ' → ' + CHAY_P('chu_tri', 'PLP_40', 'P1', true), 'P1 Đang biểu quyết'],
      [MC_PL('thanh_vien', 'PLP_40') + ' → ' + NUT_DONG(P1('PLP_40')), 'Không có «Đóng phiếu», «Công bố»'],
      DON], 'Negative'),

  t('HKG_PLP_41', 'Panel: «Đóng phiếu» → Kết thúc; «Công bố» → Đã công bố; «Xem kết quả» mở modal như ở `/admin/votings/surveys`', PD, TD('PLP_41'),
    [...DANG('PLP_41'),
      [KQ_P(P1('PLP_41')), 'Modal «Kết quả phiếu biểu quyết» cùng trường như ở `/admin/votings/surveys` (TDHPBQ_1)'],
      [DONG_KQ + ' → ' + DONG_P(P1('PLP_41')), '«Kết thúc» (TDHPBQ_15); chép nguyên văn toast (toast ở panel chưa khảo sát)'],
      [CONG_BO_P(P1('PLP_41')), '«Đã công bố» (TDHPBQ_24); chép nguyên văn toast. ' + W.CT_GOC('HKG_PLB_58') + '; sai chính tả cùng chuỗi → ghi «trùng HKG_PLB_58»'],
      DON], 'Positive'),

  t('HKG_PLP_42', 'Nút «Công bố» hiện ngay khi Đang biểu quyết → ghi nhận lệch spec', PD, TD('PLP_42'),
    [...DANG('PLP_42'),
      [NUT_DONG(P1('PLP_42')) + '; chụp (không bấm Công bố)', 'Spec TDHPBQ_19, QLPLYK_250: «Công bố» chỉ có sau Kết thúc. Thấy «Công bố» cùng «Đóng phiếu» (Observed) → ' + SPEC_MM + ' (ứng viên bug, QA quyết — H-02)'],
      DON], 'UI'),

  t('HKG_PLP_43', 'Chạy phiếu của ND1 khi ND1 chưa bắt đầu → phiếu Đang biểu quyết', P, TD_ND('PLP_43'),
    [[S.DUNG_PH('PLP_43', ND2()), 'Phiên «Công bố» có ND1, ND2'],
      [PL_ND1('PLP_43'), 'Phiếu ND1 tạo'],
      [XN_('chu_tri', 'PLP_43') + ' → ' + QTP_('chu_tri', 'PLP_43', true) + ' → ở bảng ND1, dòng ' + TEN('PLP_43', 'ND1') + ' bấm «Chạy phiếu»', 'Có nút «Chạy phiếu»; phiếu ND1 chuyển «Đang biểu quyết» dù phiên còn «Công bố» và ND1 chưa diễn ra (D-39)'],
      DON], 'Positive'),

  t('HKG_PLP_44', 'Phiếu gắn phiên không có «Chạy phiếu» ở `/admin/votings/surveys` (chỉ chạy qua panel)', PU, TD_UI + ' · đối chứng: phiếu độc lập ' + TEN('PLP_44', 'DL'),
    [[TAO_DL('PLP_44') + ' → ' + TIM_PL(TEN('PLP_44', 'DL')) + ' → ' + NUT_DONG(TEN('PLP_44', 'DL')), 'Phiếu độc lập Hoạt động có «Chạy phiếu» (đối chứng; không có → Blocked)'],
      [TIM_PL(P1(UI_GOC)) + ' → ' + NUT_DONG(P1(UI_GOC)), 'Không có «Chạy phiếu» (QLPLYK_230); có → Failed. HKG_PLQ_13 trỏ phép đo này sang đây'],
      W.DON_PL + ' (chỉ phiếu `PLP_44`; phiên chung dọn ở HKG_PLP_45)'], 'Negative'),

  // ───────── UC-06 Biểu quyết ở màn chờ & phòng họp ─────────
  t('HKG_PLP_45', 'Màn chờ thanh_vien: mục «Phiếu lấy ý kiến» có 2 bảng (phiên, nội dung)', PU.concat(['- Case cuối của nhóm PLP_UI: dọn phiên chung sau case']), TD_UI,
    [[MC_PL('thanh_vien', UI_GOC), 'Phiếu ' + P1(UI_GOC) + ' ở phần của phiên, phiếu ' + TEN(UI_GOC, 'ND1') + ' ở phần của nội dung — chép nhãn hai phần (Observed §1.6: 2 bảng). Nhãn khác → theo nhãn thật; không có phần nội dung → Blocked'],
      'Dọn phiên chung (<MÃ> = PLP_34, kể cả mọi phiếu `PLP_34`): ' + DON], 'UI'),

  t('HKG_PLP_46', 'thanh_vien chưa xác nhận tham gia, phiếu Đang biểu quyết → không biểu quyết được; ghi nhận cách chặn', PD, TD('PLP_46'),
    [...DANG('PLP_46'),
      [MC_PL('thanh_vien', 'PLP_46') + ' (chưa xác nhận) → ' + NUT_DONG(P1('PLP_46')), CHAN('Q-HKG-184') + '. Có nút → bấm thử: không gửi được phiếu; gửi được → Failed'],
      DON], 'Negative'),

  t('HKG_PLP_47', 'thanh_vien xác nhận tham gia → Đồng ý → Gửi phiếu → panel chu_tri hiện Đã biểu quyết 1', PD.concat([NET]), TD('PLP_47'),
    [...DANG('PLP_47'),
      [KQ_P(P1('PLP_47')) + ' → «Xem chi tiết»; chép danh sách người biểu quyết, đếm = N → ' + DONG_KQ, 'Đã biểu quyết 0/N'],
      [XN_('thanh_vien', 'PLP_47'), 'Xác nhận thành công'],
      [BQ_MC('thanh_vien', 'PLP_47', DONG_Y, 'P1', true), 'Gửi thành công (`POST /api/survey-response` 200) (TDHPBQ_7)'],
      [QTP_('chu_tri', 'PLP_47') + ' → ' + KQ_P(P1('PLP_47')), 'Đã biểu quyết 1, mẫu số = N; Đồng ý 1 — chép nguyên văn %. [PENDING Q-HKG-178] riêng Người hỗ trợ có tính vào mẫu số không: chỉ ghi nhận'],
      DONG_KQ, DON], 'Happy path'),

  t('HKG_PLP_48', 'thanh_vien chưa xác nhận: thử «Tham gia biểu quyết» từ «Phiếu của tôi» → phải bị chặn như ở màn chờ', PD, TD('PLP_48'),
    [...DANG('PLP_48'),
      [PCT('thanh_vien') + ' → ' + TIM_PL(P1('PLP_48')), 'Phiếu của phiên có hiện ở danh sách — chép nút ở dòng'],
      [MO_BQ(P1('PLP_48')) + ' (nếu có nút) → ' + DONG_Y + ' → «Gửi phiếu»', 'Không gửi được (D-04 mục 3); ' + GHI('Q-HKG-184', 'cách chặn ở «Phiếu của tôi»') + '. Gửi được → Failed'],
      [QTP_('chu_tri', 'PLP_48') + ' → ' + KQ_P(P1('PLP_48')), 'Đã biểu quyết 0'],
      DONG_KQ, DON], 'Negative'),

  t('HKG_PLP_49', 'thanh_vien báo vắng → không biểu quyết được phiếu của phiên', PD, TD('PLP_49'),
    [...DANG('PLP_49'),
      [BV('thanh_vien', 'PLP_49', 'QA-AUTOTEST PLP_49 bận', H), 'Báo vắng thành công'],
      [MC_PL('thanh_vien', 'PLP_49') + ' → ' + NUT_DONG(P1('PLP_49')), 'Không gửi được phiếu (D-04)'],
      [PCT('thanh_vien') + ' → ' + TIM_PL(P1('PLP_49')) + ' → «Tham gia biểu quyết» nếu có → ' + DONG_Y + ' → «Gửi phiếu»', 'Không gửi được; gửi được → Failed'],
      DON], 'Negative'),

  t('HKG_PLP_50', 'Người nhận ủy quyền (đã đồng ý) biểu quyết thay → ghi nhận kết quả ghi cho ai', PD.concat([PRE_UQ, PRE_NHAN]), TD('PLP_50', ' · thanh_vien ủy quyền cho `nguoi_uy_quyen` (không được mời vào phiên)'),
    [...DANG('PLP_50'),
      [UQ('thanh_vien', 'PLP_50', NG_UQ, H), 'Ủy quyền gửi'],
      [DONG_Y_UQ('nguoi_uy_quyen', 'PLP_50'), 'Đã đồng ý (nhãn theo màn thật, chép lại)'],
      ['(đang ở `nguoi_uy_quyen`, màn chờ mở) → mục «Phiếu lấy ý kiến» → ở dòng ' + P1('PLP_50') + ' bấm nút biểu quyết (nhãn theo màn thật; không có → thử «Phiếu của tôi» → «Tham gia biểu quyết»; cả hai không có → Failed theo D-04 mục 3, chụp màn) → ' + DONG_Y + ' → «Gửi phiếu»', 'Gửi được (D-04 «đồng ý ủy quyền»; case gốc HKG_UQ_75)'],
      [QTP_('chu_tri', 'PLP_50') + ' → ' + KQ_P(P1('PLP_50')) + ' → «Xem chi tiết»', GHI('Q-HKG-184', 'dòng đã biểu quyết ghi tên ' + TV + ' hay ' + NG_UQ)],
      'Đóng các modal', DON], 'Positive'),

  t('HKG_PLP_51', 'Trong phòng họp (phiên Đang diễn ra): icon Biểu quyết → danh sách phiếu → biểu quyết được', P.concat([PRE_BD, PRE_L02]), TD('PLP_51', ' · phiên hôm nay'),
    [...DANG_PHONG('PLP_51', ['thanh_vien']),
      [CHAY_P('chu_tri', 'PLP_51'), DANG_OK],
      [VAO('thanh_vien', 'PLP_51', H) + ' → bấm icon «Biểu quyết»', 'Danh sách phiếu có P1 (TDHPBQ_7)'],
      ['Mở P1 → ' + DONG_Y + ' → «Gửi phiếu»', 'Gửi thành công; ' + GHI('Q-HKG-42', 'đường vào phòng khi L-02 còn')],
      DON_CHAY], 'Positive'),

  t('HKG_PLP_52', 'Sửa phiếu đã gửi trong phiên → kết quả tính lần cuối', PD, TD('PLP_52'),
    [...DANG('PLP_52'),
      [XN_('thanh_vien', 'PLP_52') + ' → ' + BQ_MC('thanh_vien', 'PLP_52', DONG_Y, 'P1', true), 'Gửi thành công'],
      [MC_PL('thanh_vien', 'PLP_52', true) + ' → ở dòng P1 mở lại phiếu đã gửi (nhãn theo màn thật; ở «Phiếu của tôi» là «Xem / sửa phiếu đã gửi») → ' + KHONG_DY + ' → «Gửi phiếu»', 'Gửi lại thành công (TDHPBQ_8)'],
      [QTP_('chu_tri', 'PLP_52') + ' → ' + KQ_P(P1('PLP_52')), 'Đã biểu quyết 1 (không thành 2); Không đồng ý 1, Đồng ý 0'],
      DONG_KQ, DON], 'Positive'),

  t('HKG_PLP_53', 'thanh_vien chưa xác nhận tham gia không mở được Xem kết quả phiếu của phiên (kể cả sau Công bố)', PD, TD('PLP_53'),
    [...DANG('PLP_53'),
      [MC_PL('thanh_vien', 'PLP_53') + ' (chưa xác nhận) → ' + NUT_DONG(P1('PLP_53')), 'Không mở được «Xem kết quả» (TDHPBQ_10)'],
      [QTP_('chu_tri', 'PLP_53') + ' → ' + DONG_P(P1('PLP_53')) + ' → ' + CONG_BO_P(P1('PLP_53')), 'Đã công bố'],
      [MC_PL('thanh_vien', 'PLP_53') + ' → ' + NUT_DONG(P1('PLP_53')), 'Vẫn không xem được kết quả (D-04 mục 3); ' + GHI('Q-HKG-184', 'ẩn nút hay cảnh báo')],
      [PCT('thanh_vien') + ' → ' + TIM_PL(P1('PLP_53')) + ' → «Xem kết quả» nếu có', 'Không hiện số liệu kết quả; hiện → Failed'],
      DON], 'Negative'),

  t('HKG_PLP_54', 'Sau Công bố, thanh_vien đã xác nhận xem kết quả ở màn chờ → khớp panel chu_tri', PD, TD('PLP_54'),
    [...DANG('PLP_54'),
      [XN_('thanh_vien', 'PLP_54') + ' → ' + BQ_MC('thanh_vien', 'PLP_54', DONG_Y, 'P1', true), 'Gửi thành công'],
      [QTP_('chu_tri', 'PLP_54') + ' → ' + DONG_P(P1('PLP_54')) + ' → ' + CONG_BO_P(P1('PLP_54')) + ' → ' + KQ_P(P1('PLP_54')) + '; chụp, ghi N = mẫu số «Đã biểu quyết»', 'Đã công bố; Đồng ý 1, Không đồng ý 0, Đã biểu quyết 1/N'],
      [DONG_KQ + ' → ' + MC_PL('thanh_vien', 'PLP_54') + ' → dòng P1 «Xem kết quả» (màn chờ không có nút → «Phiếu của tôi» → ' + TIM_PL(P1('PLP_54')) + ' → «Xem kết quả»; ghi đường đã dùng)', 'Đồng ý 1, Không đồng ý 0, Đã biểu quyết 1/N — trùng từng số với ảnh panel chu_tri (TDHPBQ_21)'],
      'Đóng modal', DON], 'Positive'),

  // ───────── UC-07 Vòng đời phiên × phiếu ─────────
  t('HKG_PLP_55', 'Xóa phiên có phiếu Hoạt động → phiếu còn ở `/admin/votings/surveys`, Nơi sử dụng «Độc lập»', P, TD('PLP_55'),
    [[S.DUNG_PH('PLP_55'), 'Phiên «Công bố»'], [PL_P('PLP_55'), 'P1 Hoạt động'],
      ['Mở «Phiên họp» → tìm ' + PH('PLP_55') + ' → Sửa → «Hủy phiên họp» → xác nhận → Xóa phiên (UI không xóa được → API như SC_CHAY, ghi đường đã dùng)', 'Phiên mất khỏi danh sách'],
      [VE_PL + ' → ' + TIM_PL(P1('PLP_55')), 'P1 còn; cột Nơi sử dụng đọc đầy đủ (rê chuột / mở rộng cột) = «Độc lập» (PBQCHPH_215). Khảo sát mới thấy «Ph…» bị cắt — chưa xác nhận'],
      DON], 'Positive'),

  t('HKG_PLP_56', 'Hủy rồi xóa phiên có phiếu Đang biểu quyết → kiểm tra sau Hủy, ghi nhận sau Xóa', PD, TD('PLP_56'),
    [...DANG('PLP_56'),
      ['Đăng xuất, đăng nhập `admin_A` → mở «Phiên họp» → tìm ' + PH('PLP_56') + ' → Sửa → «Hủy phiên họp» → xác nhận cảnh báo theo HKG_PLP_57 (Hướng 1)', 'Phiên «Đã hủy»; cảnh báo có 2 hướng xử lý (D-39)'],
      [MO_PL + ' → ' + TIM_PL(P1('PLP_56')), 'Sau Hủy, phiếu P1 vẫn «Đang biểu quyết» (D-39); bước này chỉ đọc trạng thái, chưa đo khả năng gửi biểu quyết'],
      ['Trở lại «Phiên họp» → tìm ' + PH('PLP_56') + ' → Xóa phiên; ghi nhận thông báo và kết quả', 'Ghi nguyên văn có xóa được không và thông báo hệ thống; D-39 không chốt hệ quả của thao tác Xóa'],
      [MO_PL + ' → ' + TIM_PL(P1('PLP_56')), 'Ghi nguyên văn trạng thái phiếu P1 (hoặc việc không còn thấy phiếu) và cột «Nơi sử dụng»; không chấm theo D-39 cho trạng thái sau Xóa'],
      DON], 'Negative'),

  t('HKG_PLP_57', 'Hủy phiên khi phiếu đang chạy → hiện cảnh báo, chọn «Bỏ qua» thì phiên hủy và phiếu vẫn tiếp tục chạy', PD, TD('PLP_57'),
    [...DANG('PLP_57'),
      ['Đăng xuất, đăng nhập `admin_A` → mở «Phiên họp» → tìm ' + PH('PLP_57') + ' → Sửa → «Hủy phiên họp»', 'Hệ thống hiển thị cảnh báo «Phiếu biểu quyết vẫn đang chạy» kèm 2 hướng: (1) Bỏ qua / Chỉ hủy phiên; (2) Đi đến màn phiếu (D-39)'],
      ['Chọn hướng 1 («Bỏ qua / Chỉ hủy phiên») → xác nhận', 'Phiên «Đã hủy»'],
      [MO_PL + ' → ' + TIM_PL(P1('PLP_57')), 'Phiếu P1 vẫn ở trạng thái «Đang biểu quyết» (chạy độc lập, không bị hủy theo phiên — D-39)'],
      [PCT('thanh_vien') + ' → ' + TIM_PL(P1('PLP_57')), 'Vẫn hiện phiếu và «Tham gia biểu quyết» được; user muốn kết thúc thì vào chính phiếu để bấm Kết thúc thủ công (D-39)'],
      DON], 'Negative'),

  t('HKG_PLP_57b', 'Hủy phiên khi phiếu đang chạy → chọn «Đi đến màn phiếu» → mở danh sách phiếu', PD, TD('PLP_57b'),
    [...DANG('PLP_57b'),
      ['Đăng xuất, đăng nhập `admin_A` → mở «Phiên họp» → tìm ' + PH('PLP_57b') + ' → Sửa → «Hủy phiên họp»', 'Hệ thống hiển thị cảnh báo «Phiếu biểu quyết vẫn đang chạy» kèm 2 hướng xử lý (D-39)'],
      ['Chọn hướng 2 «Đi đến màn phiếu»', 'Điều hướng đến danh sách phiếu biểu quyết `/admin/votings/surveys` để người dùng chọn phiếu cần dừng thủ công (D-39)'],
      ['Tìm ' + P1('PLP_57b') + ' trong danh sách phiếu; ghi trạng thái phiếu và phiên', 'Ghi nguyên văn trạng thái phiếu và phiên sau điều hướng; D-39 chốt hướng điều hướng, chưa chốt trạng thái sau khi chọn hướng này'],
      DON], 'Negative'),

  t('HKG_PLP_58', 'Kết thúc phiên khi phiếu Đang biểu quyết → phiên Hoàn thành, phiếu vẫn tiếp tục chạy độc lập', P.concat([PRE_BD, PRE_L02]), TD('PLP_58', ' · phiên hôm nay'),
    [...DANG_PHONG('PLP_58', ['thanh_vien']),
      [CHAY_P('chu_tri', 'PLP_58'), DANG_OK],
      [VAO('chu_tri', 'PLP_58', H) + ' → «Kết thúc phiên họp» → xác nhận', 'Phiên «Hoàn thành»'],
      [MO_PL + ' → ' + TIM_PL(P1('PLP_58')), 'Phiếu P1 vẫn giữ trạng thái «Đang biểu quyết» (không tự kết thúc theo phiên — D-39); user muốn kết thúc thì vào chính phiếu bấm Kết thúc thủ công'],
      DON_CHAY], 'Negative'),

  // ───────── UC-08 An toàn thông tin ─────────
  t('HKG_PLP_59', 'thanh_vien gọi `PUT /api/survey/run/<id phiếu của phiên>` → 4xx (kỳ vọng 403), phiếu vẫn Hoạt động', P.concat([PRE_37, NET, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `chu_tri`, cửa sổ 2 (ẩn danh) `thanh_vien`']), TD('PLP_59', ' · phiếu A (bị phát lại), B (lấy mẫu request)'),
    [[S.DUNG_PH('PLP_59'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_59') + ' → ' + S.TAO_TAB('PLP_59', 'A') + ' → ' + S.TAO_TAB('PLP_59', 'B') + ' → ' + LUU_PHIEN, '2 phiếu Hoạt động'],
      [VE_PL + ' → ' + TIM_PL(TEN('PLP_59', 'A')) + ' → mở dòng A (Sửa / Xem) → ghi `surveyId` trong URL = ID_A', ''],
      [XN_('chu_tri', 'PLP_59') + ' → ' + QTP_('chu_tri', 'PLP_59', true) + ' → ở dòng ' + TEN('PLP_59', 'B') + ' bấm «Chạy phiếu» → chuột phải `PUT /api/survey/run/…` → «Copy as fetch» (mẫu request thật, R-72)', 'B Đang biểu quyết; đã chép lệnh'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'PUT /api/survey/run/…', 'thay ID trong đường dẫn bằng ID_A'), KV_403],
      ['Cửa sổ 1: F5 panel', 'A vẫn «Hoạt động»; thành Đang biểu quyết → Failed'],
      DON], 'Security'),

  t('HKG_PLP_60', 'Người không thuộc phiên gọi `POST /api/survey-response` cho phiếu của phiên → 4xx', PD.concat([NET, LANE_SEC, PRE_NGOAI, '- Hai cửa sổ: cửa sổ 1 `thanh_vien`, cửa sổ 2 (ẩn danh) `nguoi_duyet_tl`']), TD('PLP_60', ' · phiếu P1 Đang biểu quyết'),
    [...DANG('PLP_60'),
      [XN_('thanh_vien', 'PLP_60') + ' → (Network đã mở, Preserve log) ' + BQ_MC('thanh_vien', 'PLP_60', DONG_Y, 'P1', true) + ' → chuột phải `POST /api/survey-response` → «Copy as fetch»', 'Đã chép lệnh; Đã biểu quyết 1'],
      BEARER('nguoi_duyet_tl') + ' (cửa sổ 2)',
      [PHAT_LAI('nguoi_duyet_tl', 'POST /api/survey-response', 'đổi lựa chọn trong thân thành «Không đồng ý»'), KV_403],
      [QTP_('chu_tri', 'PLP_60') + ' → ' + KQ_P(P1('PLP_60')), 'Vẫn Đồng ý 1, Không đồng ý 0; Không đồng ý tăng → Failed'],
      DONG_KQ, DON], 'Security'),

  t('HKG_PLP_61', 'Người không thuộc phiên mở «Phiếu của tôi» không thấy phiếu của phiên', PD.concat([PRE_NGOAI]), TD('PLP_61', ' · phiếu P1 Đang biểu quyết'),
    [...DANG('PLP_61'),
      [PCT('thanh_vien') + ' → ' + TIM_PL(P1('PLP_61')), 'Có P1 (đối chứng: từ khóa đúng; không có → Blocked)'],
      [PCT('nguoi_duyet_tl') + ' → ' + TIM_PL(P1('PLP_61')), 'Không có P1 (PLYKCT_1)'],
      DON], 'Negative'),

  // ───────── Bổ sung sau review Jordan W5 (R-64) ─────────
  t('HKG_PLP_62', 'chu_tri chưa xác nhận tham gia gọi `PUT /api/survey/run/<id>` bằng Bearer của mình → 4xx (kỳ vọng 403), phiếu vẫn Hoạt động', PD.concat([NET, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `thu_ky` (lấy mẫu request), cửa sổ 2 (ẩn danh) `chu_tri` — chu_tri KHÔNG xác nhận tham gia trong cả case']), TD('PLP_62', ' · phiếu A (bị phát lại), B (lấy mẫu request)'),
    [[S.DUNG_PH('PLP_62'), 'Phiên «Công bố»'],
      [MO_TAB('PLP_62') + ' → ' + S.TAO_TAB('PLP_62', 'A') + ' → ' + S.TAO_TAB('PLP_62', 'B') + ' → ' + LUU_PHIEN, '2 phiếu Hoạt động'],
      [VE_PL + ' → ' + TIM_PL(TEN('PLP_62', 'A')) + ' → mở dòng A (Sửa / Xem) → ghi `surveyId` trong URL = ID_A', ''],
      [XN_('thu_ky', 'PLP_62') + ' (cửa sổ 1) → ' + QTP_('thu_ky', 'PLP_62', true) + ' → ở dòng ' + TEN('PLP_62', 'B') + ' bấm «Chạy phiếu» → chuột phải `PUT /api/survey/run/…` → «Copy as fetch» (R-72)', 'B Đang biểu quyết; đã chép lệnh'],
      BEARER('chu_tri') + ' (cửa sổ 2)',
      [PHAT_LAI('chu_tri', 'PUT /api/survey/run/…', 'thay ID trong đường dẫn bằng ID_A'), KV_403 + ' (D-04 mục 3: server phải chặn, không chỉ ẩn nút)'],
      ['Cửa sổ 1: F5 panel', 'A vẫn «Hoạt động»; thành Đang biểu quyết → Failed'],
      DON], 'Security'),

  t('HKG_PLP_63', 'thanh_vien chưa xác nhận tham gia phát lại `POST /api/survey-response` → 4xx (kỳ vọng 403), Đã biểu quyết không tăng', PD.concat([NET, LANE_SEC, '- Hai cửa sổ: cửa sổ 1 `ho_tro` (lấy mẫu request), cửa sổ 2 (ẩn danh) `thanh_vien` — thanh_vien KHÔNG xác nhận tham gia trong cả case']), TD('PLP_63'),
    [...DANG('PLP_63'),
      [XN_('ho_tro', 'PLP_63') + ' (cửa sổ 1) → ' + BQ_MC('ho_tro', 'PLP_63', DONG_Y, 'P1', true) + ' → chuột phải `POST /api/survey-response` → «Copy as fetch» (R-72)', 'Gửi thành công; đã chép lệnh'],
      BEARER('thanh_vien') + ' (cửa sổ 2)',
      [PHAT_LAI('thanh_vien', 'POST /api/survey-response', 'đổi lựa chọn trong thân thành «Không đồng ý»'), KV_403 + ' (D-04 mục 3)'],
      [QTP_('chu_tri', 'PLP_63') + ' → ' + KQ_P(P1('PLP_63')), 'Đã biểu quyết 1 (chỉ ' + W.HT + '); Không đồng ý 0; tăng → Failed'],
      DONG_KQ, DON], 'Security'),

  t('HKG_PLP_64', 'Luồng chính phiếu của nội dung ND1: chạy ở bảng ND1 → thanh_vien gửi → Đã biểu quyết 1, Đồng ý 1', P.concat([PRE_37]), TD_ND('PLP_64', ' · phiếu ND1 của nội dung ND1'),
    [[S.DUNG_PH('PLP_64', ND2()), 'Phiên «Công bố» có ND1, ND2'],
      [PL_ND1('PLP_64'), 'Phiếu ND1 tạo'],
      [XN_('chu_tri', 'PLP_64') + ' → ' + QTP_('chu_tri', 'PLP_64', true) + ' → ở bảng ND1, dòng ' + TEN('PLP_64', 'ND1') + ' bấm «Chạy phiếu»', 'Phiếu ND1 chuyển «Đang biểu quyết» dù ND1 chưa bắt đầu (D-39); nếu bị chặn sau khi đã xác minh tiền điều kiện → Failed'],
      [XN_('thanh_vien', 'PLP_64') + ' → ' + BQ_MC('thanh_vien', 'PLP_64', DONG_Y, 'ND1', true), 'Gửi thành công (PBQCHPH_118, TDHPBQ_7)'],
      [QTP_('chu_tri', 'PLP_64') + ' → ở bảng ND1 ' + KQ_P(TEN('PLP_64', 'ND1')), 'Đã biểu quyết 1; Đồng ý 1 — chép nguyên văn mẫu số và %'],
      DONG_KQ, DON], 'Positive'),

  t('HKG_PLP_65', 'thanh_vien đã gửi phiếu rồi Báo vắng → ghi nhận phiếu đã gửi còn được tính không', PD, TD('PLP_65'),
    [...DANG('PLP_65'),
      [XN_('thanh_vien', 'PLP_65') + ' → ' + BQ_MC('thanh_vien', 'PLP_65', DONG_Y, 'P1', true), 'Gửi thành công'],
      [BV('thanh_vien', 'PLP_65', 'QA-AUTOTEST PLP_65 bận', H), GN('cho Báo vắng sau khi đã xác nhận và đã gửi phiếu không; chữ báo')],
      [QTP_('chu_tri', 'PLP_65') + ' → ' + KQ_P(P1('PLP_65')) + ' → «Xem chi tiết»', GHI('Q-HKG-187', 'Đã biểu quyết còn 1 hay về 0; dòng ' + TV + ' còn «Đã biểu quyết» không; Đồng ý còn 1 không')],
      'Đóng các modal', DON], 'Positive'),

  // ───────── Bổ sung sau miss bug QA manual 29/10/2026 (L-128) ─────────
  t('HKG_PLP_66', 'Phiên Đang diễn ra: chu_tri tạo thêm mới một biểu quyết (điền đủ) → thành công, không báo «xem lại nội dung»', P.concat([PRE_L02]), TD('PLP_66', ' · phiếu thêm ' + TEN('PLP_66', 'P2')),
    [...DANG_PHONG('PLP_66', ['chu_tri', 'thanh_vien']),
      [VAO('chu_tri', 'PLP_66') + ' → panel Quản trị / Phiếu biểu quyết (hoặc lối «Tạo phiếu mới» / «Thêm» trong phòng) → tạo thêm phiếu mới', 'Mở form tạo phiếu'],
      ['Điền đủ hợp lệ: Tiêu đề = ' + TEN('PLP_66', 'P2') + ' → bật đồng bộ hoặc chọn Người điều hành + người biểu quyết → nội dung vấn đề → «Hoàn thành»', 'Toast tạo thành công; **không** báo «xem lại nội dung» / lỗi nội dung khi đã điền đủ (L-128/#8540). Báo xem lại nội dung → Failed'],
      [QTP_('chu_tri', 'PLP_66', true) + ' → tìm dòng ' + TEN('PLP_66', 'P2'), 'Có phiếu P2 trên bảng'],
      DON], 'Positive'),
];

module.exports = CASES;
