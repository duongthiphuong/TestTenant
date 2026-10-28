// Sheet «Ghi chú & Tài liệu cá nhân» — HKG_GCN_58…113 (UC-05…09) · blueprint wave 4 §6 (QA duyệt sinh 2026-10-08)
// Ghi chú cá nhân trong phòng: icon Ghi chú (thứ 3), panel có nút «Gửi ghi chú» (Observed KS 2026-10-08 ở chu_tri).
// Chú thích PDF: công cụ chưa quan sát (biên bản «comment PDF chưa chạy») → không có thì Blocked. Lane security: UC-09.
const { H } = require('./gcn-a');
const {
  W, K, HT_TEN, TV_TEN, CD_CN, CD_TL, CBT, MCT, CXT, CXTP, MO_CNP, CS3, VAO_AL, GCS, F, T, TL1, UPM, UPP, GDM, GDP, QT1, DUYET, TUCHOI, DUYET_P, TUCHOI_P,
  LAI_MC, LAI_P, NHOM_P, DOI_TEN, LY, NET, PRE_CD, PRE_MC, PRE_P, PRE_DD, PRE_UIP, NHOM_PHIEN, CHU_KHAC, TDC, TDG, XOA_CN, KY_DON, DON_MC, DON_P,
  GC_XOA, GC_SAU, KY_GC, DON_GC, DON_PG, DD, DON_HT, NHOM_MOI, GIUA, CUOI,
} = H;
const {
  P, PRE_CB, PRE_BD, TIEU, CB, CB_NAY, CHAY_XN, XN_TRUOC, BATDAU, MC, QT, PRE_THAMGIA, VAO_TV, VAO_CT, ICON_TL, ICON_GC, DON_TV, SC3, SC3_CHAY,
  GN, GHI, SAN, LANE_SEC, FX_PRE, FX_DOI, GO, CD, SPEC_MM, XSS, CHUOI, TAOP, GUIDUYET, CONGBO, TL_CT, PRE_TLCT, TD_MOI,
} = W;

// ───── Xóa tài liệu cá nhân (phòng) ─────
const XOA_P = (ma, t) => 'Ở cửa sổ 2 (`thanh_vien`), tab «Cá nhân»: ở dòng ' + T(ma, t) + ' bấm «Xóa» (không có nút Xóa thì ghi lại, các bước xóa sau Blocked)';
const XOA_M = (ma, t) => 'Ở dòng ' + T(ma, t) + ' bấm «Xóa»';

// ───── Ghi chú ─────
const GT = (ma, hau) => 'QA-AUTOTEST ' + ma + ' <RUN_ID> ' + hau;
const GC = (nd, cs = 'cửa sổ 2 (`thanh_vien`)') => 'Ở ' + cs + ', panel Ghi chú: ô nội dung ghi chú nhập `' + nd + '` → bấm «Gửi ghi chú»';
const GC_SUA = (cu) => 'Ở ghi chú «' + cu + '» bấm «Chỉnh sửa»';
const TIM_GC = (kw) => 'Gõ `' + kw + '` vào ô «Tìm kiếm ghi chú» (Enter nếu ô không tìm tức thì)';
const PRE_CD_GATE = '- D-93: lượt cũ BLOCKED vì envGate «không thêm được chủ đề» (batch còn phụ thuộc dựng chủ đề). Case ghi chú trong phòng không hỏi chủ đề — chạy lại khi bước dựng không còn phụ thuộc chủ đề; không Failed sản phẩm ghi chú';
const PRE_G = P.concat([PRE_CB, PRE_BD, PRE_THAMGIA, PRE_CD_GATE, GO]);
const PRE_NETG = '- ' + NET + ' TRƯỚC bước gửi / lưu';
// Nhóm dùng chung phiên GCN_GC (Jordan W4 #104) — GCS = 8 bước dựng
const DS_GC = ['GCN_69', 'GCN_71', 'GCN_73', 'GCN_74', 'GCN_75', 'GCN_76', 'GCN_77', 'GCN_78', 'GCN_79', 'GCN_80', 'GCN_81', 'GCN_85', 'GCN_86', 'GCN_88', 'GCN_89', 'GCN_90', 'GCN_91', 'GCN_92', 'GCN_93', 'GCN_94'];
const PRE_GC = NHOM_PHIEN('GCN_GC', DS_GC, 8);
const GC_GIUA = (sau) => GIUA('GCN_GC', sau, GC_XOA('`thanh_vien`'), 'Ô tìm ghi chú trong phòng ra 0 ghi chú «QA-AUTOTEST <MÃ> <RUN_ID>…»; còn → CLEANUP_FAILED, không kết thúc phiên', GC_SAU + '. ' + SC3_CHAY);
const PRE_115 = '- Hai giá trị gom theo blueprint; tách khi Q-HKG-157 chốt (Jordan W4 #115)';

// ───── Chú thích PDF ─────
const PRE_CT = '- Công cụ chú thích PDF trong trình xem và nút «Lưu» / «Lưu và Đồng bộ» chưa quan sát (Note TL 09-08-2024: comment PDF chưa chạy; TLPH_145–147 Pending). Không có công cụ chú thích hoặc không có «Lưu và Đồng bộ» → case Blocked, không Failed';
const PRE_PDF = P.concat([PRE_CB, PRE_BD, PRE_THAMGIA, PRE_TLCT, PRE_CT, GO]);
const PDFS = (ma) => CB_NAY(ma).concat([CD_TL(ma), XN_TRUOC(ma), BATDAU(ma), TL_CT(TL1(ma)), VAO_TV(ma)]);
const TD_PDF = (ma, them = '') => TDG(ma, ' · Chủ đề ' + CD(ma) + ' (mặc định) · TL1 = ' + TL1(ma) + ', `chu_tri` tải trong phòng → «Đã duyệt» (§13 câu 4)' + them);
const MO_TL1 = (ma, cs = 'cửa sổ 2 (`thanh_vien`)') => 'Ở ' + cs + ': ' + ICON_TL + ' → tab «Phiên họp» → bấm ' + T(ma, 'TL1.pdf') + ' mở trình xem → chuyển tới trang 2';
const CT_THEM = (nd, nut = '«Lưu và Đồng bộ»') => 'Trên trang 2 dùng công cụ chú thích của trình xem → thêm chú thích nội dung `' + nd + '` → bấm ' + nut;
const MO_GC = (cs = 'cửa sổ 2 (`thanh_vien`)') => 'Đóng trình xem → ở ' + cs + ': ' + ICON_GC + ', đọc danh sách ghi chú';

// ───── API trái quyền (R-33, R-60) ─────
const API_TRAI = 'Mã 4xx (kỳ vọng 403), ghi mã thực tế; KHÔNG 2xx. Endpoint lấy từ DevTools, không bịa đường dẫn. 2xx → Failed, chụp phản hồi, hoàn nguyên ở bước sau';
const CURL = 'Copy as cURL (giữ cookie + token — R-18); trước khi gửi xác nhận id đích là bản ghi mang «QA-AUTOTEST <MÃ> <RUN_ID>» (R-33)';

// ───── chu_tri trong phòng phiên Công bố (Jordan W4 #92 — né L-02) ─────
const CT_TEN = 'QA-AUTOTEST Chủ trì';
const PRE_CB_PHONG = P.concat([PRE_CB, '- `chu_tri` vào phòng khi phiên còn Công bố (Observed KS 2026-10-08). Không vào được → case Blocked, không Failed',
  '- Case chạy bằng `chu_tri` trên phiên Công bố vì `thanh_vien` chỉ vào phòng khi phiên Đang diễn ra (vướng L-02 — Jordan W4 #92)', GO]);
const TDCB = (ma, them = '') => TD_MOI + ' · Phiên ' + TIEU(ma) + ' Công bố (Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro)' + them;
const DON_CB = (ds) => ({ b: 'Dọn — ghi chú cá nhân (§1): ' + GC_XOA(ds) + '. ' + GC_SAU + '. Bấm «Rời phòng» ở mọi tab đang trong phòng. ' + SC3_CHAY, k: KY_GC });
const GC_CT = (nd) => GC(nd, 'cửa sổ 1 (`chu_tri`)');

const cases = [
  // ───────── UC-05 Tài liệu cá nhân — xóa ─────────
  K('HKG_GCN_58', 'Màn chờ: xóa CN1 chưa gửi → popup «Bạn có chắc chắc muốn xóa: <tên>» → Xóa → CN1 mất khỏi Tài liệu cá nhân',
    PRE_MC, TDC('GCN_58', ' · CN1 = ' + F.pdf('GCN_58')),
    MCT('GCN_58'),
    [UPM('GCN_58', F.pdf('GCN_58')), XOA_M('GCN_58', 'CN1.pdf'), 'Bấm «Xóa» trên popup', 'Đọc danh sách và bộ đếm; nhấn F5 → «Tài liệu cá nhân», đọc lại'],
    { 2: 'Popup «Bạn có chắc chắc muốn xóa: QA-AUTOTEST GCN_58 <RUN_ID> CN1.pdf» (TLCN_124; chữ chép nguyên văn — chính tả xem HKG_GCN_66)',
      4: 'CN1 không còn, Tổng giảm 1, F5 vẫn không còn (TLCNc_144–151)' },
    'Happy path', DON_MC),

  K('HKG_GCN_59', 'Trong phòng: xóa CN1 đang Chờ duyệt → spec: mất khỏi Tài liệu cá nhân, CÒN ở panel phiên — đối chiếu README «phải thu hồi trước»',
    PRE_P, TDC('GCN_59', ' · CN1 = ' + F.pdf('GCN_59')),
    CXTP('GCN_59'),
    [UPP('GCN_59', F.pdf('GCN_59')), GDP('GCN_59', 'CN1.pdf'), XOA_P('GCN_59', 'CN1.pdf'), 'Bấm «Xóa» trên popup', 'Đọc tab «Cá nhân»', QT1('GCN_59') + ', đọc tài liệu của ' + CD('GCN_59')],
    { 6: 'Theo TLCN_125: CN1 mất khỏi Tài liệu cá nhân, vẫn «Chờ duyệt» ở panel phiên. ' + GHI('Q-HKG-161', 'xóa khi Chờ duyệt theo spec (cho xóa) hay README §4.2 (khóa, phải thu hồi trước) — nút Xóa bị khóa cũng ghi vào đây') },
    'Business rule', DON_P),

  K('HKG_GCN_60', 'Trong phòng: xóa CN1 Đã duyệt → spec: mất khỏi Tài liệu cá nhân, còn ở phiên',
    PRE_P.concat(PRE_DD), TDC('GCN_60', ' · CN1 = ' + F.pdf('GCN_60')),
    CXTP('GCN_60'),
    [UPP('GCN_60', F.pdf('GCN_60')), GDP('GCN_60', 'CN1.pdf'), DUYET_P('GCN_60', 'CN1.pdf'), LAI_P + ', đọc trạng thái CN1', XOA_P('GCN_60', 'CN1.pdf') + ' → bấm «Xóa» trên popup', 'Đọc tab «Cá nhân»', QT1('GCN_60') + ', đọc dòng CN1'],
    { 4: 'CN1 «Đã duyệt»',
      7: 'Theo TLCN_126: CN1 mất khỏi Tài liệu cá nhân, vẫn «Đã duyệt» trong phiên. ' + GHI('Q-HKG-161', 'xóa tài liệu Đã duyệt được hay phải thu hồi trước (README §4.2)') },
    'Business rule', DD(DON_P)),

  K('HKG_GCN_61', 'Trong phòng: xóa CN1 Bị từ chối → CN1 mất khỏi Tài liệu cá nhân',
    PRE_P.concat(PRE_DD).concat([GO]), TDC('GCN_61', ' · CN1 = ' + F.pdf('GCN_61') + ' · lý do `' + LY('GCN_61') + '`'),
    CXTP('GCN_61'),
    [UPP('GCN_61', F.pdf('GCN_61')), GDP('GCN_61', 'CN1.pdf'), TUCHOI_P('GCN_61', 'CN1.pdf', LY('GCN_61')), LAI_P + ', đọc trạng thái CN1', XOA_P('GCN_61', 'CN1.pdf') + ' → bấm «Xóa» trên popup', 'Đọc tab «Cá nhân»', QT1('GCN_61') + ', đọc tài liệu của ' + CD('GCN_61')],
    { 4: 'CN1 «Bị từ chối»', 6: 'CN1 không còn (TLCN_127, README §4.2 cho xóa khi bị từ chối)', 7: GN('CN1 Bị từ chối còn ở panel phiên không') },
    'Business rule', DON_P),

  K('HKG_GCN_62', 'Trong phòng: xóa nhóm tài liệu cá nhân có 2 file chưa gửi → nhóm và cả 2 file mất',
    PRE_P, TDC('GCN_62', ' · CN1 = ' + F.pdf('GCN_62') + ' · CN2 = ' + F.docx('GCN_62')),
    CXTP('GCN_62'),
    [NHOM_P('GCN_62'), 'Ở nhóm vừa tạo: «Thêm hành động» → «Thêm tài liệu» → chọn cùng lúc CN1.pdf và CN2.docx → «Xác nhận»', 'Ở dòng nhóm bấm «Xóa» → bấm «Xóa» trên popup', 'Đọc tab «Cá nhân»; gõ «QA-AUTOTEST GCN_62 <RUN_ID>» vào ô tìm'],
    { 4: 'Không còn nhóm, không còn CN1, CN2 (TLCN_124–131); tìm ra 0 dòng' },
    'Business rule', NHOM_MOI(DON_P)),

  K('HKG_GCN_63', 'Trong phòng: popup xác nhận xóa tài liệu cá nhân → Hủy → tài liệu còn nguyên',
    PRE_P, TDC('GCN_63', ' · CN1 = ' + F.pdf('GCN_63')),
    CXTP('GCN_63'),
    [UPP('GCN_63', F.pdf('GCN_63')), XOA_P('GCN_63', 'CN1.pdf'), 'Bấm «Hủy» trên popup', 'Đọc tab «Cá nhân»'],
    { 3: 'Popup đóng', 4: 'CN1 còn nguyên tên, trạng thái (TLCN_130)' },
    'Negative', DON_P),

  K('HKG_GCN_64', 'Trong phòng: popup xác nhận xóa tài liệu cá nhân → X → tài liệu còn nguyên',
    PRE_P, TDC('GCN_64', ' · CN1 = ' + F.pdf('GCN_64')),
    CXTP('GCN_64'),
    [UPP('GCN_64', F.pdf('GCN_64')), XOA_P('GCN_64', 'CN1.pdf'), 'Bấm X góc popup', 'Đọc tab «Cá nhân»'],
    { 3: 'Popup đóng', 4: 'CN1 còn nguyên (TLCN_131)' },
    'Negative', DON_P),

  K('HKG_GCN_65', 'Trong phòng: popup xác nhận xóa tài liệu cá nhân → Esc / bấm ra ngoài — ghi nhận',
    PRE_P, TDC('GCN_65', ' · CN1 = ' + F.pdf('GCN_65')),
    CXTP('GCN_65'),
    [UPP('GCN_65', F.pdf('GCN_65')), XOA_P('GCN_65', 'CN1.pdf') + ' → nhấn Esc', 'Mở lại popup xóa CN1 → bấm vùng tối ngoài popup', 'Đọc tab «Cá nhân»'],
    { 4: 'CN1 còn (không lần nào xóa nhầm). ' + GHI('Q-HKG-68', 'Esc / bấm ngoài có đóng popup không') },
    'Negative', DON_P),

  K('HKG_GCN_66', 'Trong phòng: nội dung popup xóa nêu đúng tên tài liệu đang xóa; ghi nhận chính tả «chắc chắc»',
    PRE_P, TDC('GCN_66', ' · CN1 = ' + F.pdf('GCN_66') + ' · CN2 = ' + F.docx('GCN_66')),
    CXTP('GCN_66'),
    [UPP('GCN_66', F.pdf('GCN_66')), UPP('GCN_66', F.docx('GCN_66')), XOA_P('GCN_66', 'CN2.docx') + ', chép nguyên văn nội dung popup', 'Bấm «Hủy»'],
    { 3: 'Popup nêu đúng «QA-AUTOTEST GCN_66 <RUN_ID> CN2.docx» (không phải CN1). ' + GN('chính tả «chắc chắc» (TLCN_124, mục 20 #11) — chép nguyên văn') },
    'UI', DON_P),

  // ───────── UC-06 Ghi chú cá nhân — thêm, sửa, xóa ─────────
  K('HKG_GCN_67', 'thanh_vien trong phòng mở panel «Ghi chú»: chép nguyên văn ô tìm, Tiêu đề, Nội dung, nút gửi và hành động Xem · Chỉnh sửa · Xóa của ghi chú',
    PRE_P.concat([PRE_UIP, GO]), TDC('GCN_UIP', ' · Đang diễn ra · ghi chú `' + GT('GCN_UIP', 'GC1') + '`'),
    CXT('GCN_UIP').concat([VAO_TV('GCN_UIP')]),
    ['Ở cửa sổ 2 (`thanh_vien`): ' + ICON_GC, 'Chép nguyên văn ô tìm, ô tiêu đề, ô nội dung, nút gửi', GC(GT('GCN_UIP', 'GC1')), 'Ở ghi chú vừa thêm chép mọi icon / hành động'],
    { 2: 'Có nút «Gửi ghi chú» [Observed KS 2026-10-08]. Theo GC_3, GC_5 [Spec UI cũ] có ô «Tìm kiếm ghi chú», «Tiêu đề ghi chú», «Nội dung ghi chú» — thiếu / khác nhãn → ' + SPEC_MM,
      4: 'Có Xem · Chỉnh sửa · Xóa (GC_5) — ' + SPEC_MM + '; ' + SAN },
    'Happy path', DON_PG()),

  K('HKG_GCN_68', 'Trong phòng: thêm ghi chú «… ghi chú 1» bằng nút Gửi → hiện ở danh sách; F5 vẫn còn',
    PRE_G, TDG('GCN_68', ' · ghi chú `' + GT('GCN_68', 'ghi chú 1') + '`'),
    GCS('GCN_68'),
    [GC(GT('GCN_68', 'ghi chú 1')), 'Ở cửa sổ 2 nhấn F5 → ' + ICON_GC],
    { 1: 'Ghi chú hiện ở danh sách đúng nội dung «' + GT('GCN_68', 'ghi chú 1') + '» (ghi vị trí đầu / cuối), ô nội dung được xóa trống (GC_25)', 2: 'Ghi chú vẫn còn' },
    'Happy path', DON_GC()),

  K('HKG_GCN_69', 'Trong phòng: nhập nội dung ghi chú rồi nhấn Enter → thêm như bấm Gửi',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · ghi chú `' + GT('GCN_69', 'enter') + '`'),
    GCS('GCN_GC'),
    ['Ô nội dung ghi chú nhập `' + GT('GCN_69', 'enter') + '` → nhấn Enter (không bấm nút)'],
    { 1: 'Ghi chú «' + GT('GCN_69', 'enter') + '» hiện ở danh sách như bấm «Gửi ghi chú» (GC_25)' },
    'Positive', GC_GIUA('HKG_GCN_71')),

  K('HKG_GCN_70', 'chu_tri, thu_ky, ho_tro mỗi người thêm 1 ghi chú → mỗi người chỉ thấy ghi chú của mình',
    PRE_G, TDG('GCN_70', ' · `' + GT('GCN_70', 'GC-chủ-trì') + '`, `' + GT('GCN_70', 'GC-thư-ký') + '`, `' + GT('GCN_70', 'GC-hỗ-trợ') + '`'),
    CHAY_XN('GCN_70'),
    ['Ở cửa sổ 1 (`chu_tri`, đang trong phòng): ' + ICON_GC + ' → ' + GC(GT('GCN_70', 'GC-chủ-trì'), 'cửa sổ 1').replace('Ở cửa sổ 1, ', ''),
      VAO_AL('thu_ky', 'GCN_70', 'cửa sổ 2 (ẩn danh)') + ' → ' + ICON_GC + ' → ' + GC(GT('GCN_70', 'GC-thư-ký'), 'cửa sổ 2').replace('Ở cửa sổ 2, ', ''),
      VAO_AL('ho_tro', 'GCN_70', CS3) + ' → ' + ICON_GC + ' → ' + GC(GT('GCN_70', 'GC-hỗ-trợ'), 'cửa sổ 3').replace('Ở cửa sổ 3, ', ''),
      'Ở cửa sổ 1 (`chu_tri`): đóng rồi mở lại panel Ghi chú → ' + TIM_GC('QA-AUTOTEST GCN_70 <RUN_ID>'),
      'Ở cửa sổ 2 (`thu_ky`): làm như bước trên', 'Ở cửa sổ 3 (`ho_tro`): làm như bước trên'],
    { 4: 'chu_tri chỉ thấy «GC-chủ-trì» (GC_1, README «chỉ mình thấy»)', 5: 'thu_ky chỉ thấy «GC-thư-ký»', 6: 'ho_tro chỉ thấy «GC-hỗ-trợ»' },
    'Permission', DON_GC('`chu_tri` (cửa sổ 1), `thu_ky` (cửa sổ 2), `ho_tro` (cửa sổ 3)')),

  K('HKG_GCN_71', 'Trong phòng: ghi chú 1.000 ký tự → danh sách rút gọn kèm «Xem thêm», bấm hiện đủ',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · nội dung = ' + CHUOI(1000)),
    GCS('GCN_GC'),
    ['Dán chuỗi 1.000 ký tự vào ô nội dung ghi chú → «Gửi ghi chú»', 'Đọc ghi chú ở danh sách: đếm độ dài phần hiển thị (`innerText.length` trong DevTools Console), ghi có / không có «Xem thêm»',
      'Có «Xem thêm» thì bấm → đếm lại độ dài phần hiển thị. Không có «Xem thêm» → bỏ bước này'],
    { 2: 'Có «Xem thêm» và nội dung rút gọn (GC_45). Spec không ghi rút gọn ở bao nhiêu ký tự → không rút gọn thì ghi độ dài đo được, KHÔNG Failed (K-01, Jordan W4 #100)',
      3: 'Hiện đủ 1.000 ký tự. Bước 10 không có «Xem thêm» → vế này Blocked' },
    'Positive', GC_GIUA('HKG_GCN_73')),

  K('HKG_GCN_72', 'Ghi chú còn khi rời phòng rồi vào lại; mở phòng phiên khác không thấy ghi chú phiên này — ghi nhận phạm vi',
    PRE_G, TDG('GCN_72', ' · phiên B ' + TIEU('GCN_72', ' B') + ' Đang diễn ra (phòng còn trống còn lại) · ghi chú `' + GT('GCN_72', 'GC-A') + '`'),
    GCS('GCN_72'),
    [GC(GT('GCN_72', 'GC-A')), 'Ở cửa sổ 2 bấm «Rời phòng» → ' + VAO_TV('GCN_72').replace('Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien` → ', '') + ' → ' + ICON_GC + ', đọc danh sách',
      'Đóng cửa sổ 1, 2. Đăng nhập `admin_A`: dựng phiên B — ' + CB_NAY('GCN_72', '', ' B').join(' → ') + '. Phiên A vẫn Đang diễn ra và chiếm phòng của nó; không còn phòng trống cho phiên B → bước 11–14 Blocked, ghi lý do (Jordan W4 #103)',
      XN_TRUOC('GCN_72', ['thanh_vien'], ' B'), BATDAU('GCN_72', ' B'),
      VAO_TV('GCN_72', 'cửa sổ 2 (ẩn danh)', ' B') + ' → ' + ICON_GC + ', đọc danh sách'],
    { 2: 'Ghi chú «GC-A» vẫn còn sau khi vào lại (GC_1)',
      6: GHI('Q-HKG-157', 'ghi chú gắn theo phiên hay theo người dùng: phòng phiên B có thấy «GC-A» không') },
    'Positive', { b: 'Ghi chú «GC-A» thuộc phòng phiên A — dọn ở phòng A, không dọn ở phiên B: ' + VAO_TV('GCN_72') + ' → ' + ICON_GC + ' → '
      + DON_GC().b.replace('Dọn — ghi chú cá nhân (§1): ', '').replace(SC3_CHAY, SC3_CHAY + ' (làm cho cả phiên A và phiên B, nếu đã dựng)'), k: DON_GC().k }),

  K('HKG_GCN_73', 'Trong phòng: để trống nội dung ghi chú → ghi nhận GC_14 «không bắt buộc» ↔ GC_26 «Gửi mờ + Nội dung ghi chú không được để trống»',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · nội dung = rỗng'),
    GCS('GCN_GC'),
    ['Để trống ô nội dung, đọc trạng thái nút «Gửi ghi chú»', 'Bấm «Gửi ghi chú» (nếu bấm được)', 'Đọc danh sách ghi chú'],
    { 3: GHI('Q-HKG-156', 'nội dung bắt buộc không; nút mờ hay báo «Nội dung ghi chú không được để trống»; có tạo ghi chú rỗng không') },
    'Negative', GC_GIUA('HKG_GCN_74')),

  K('HKG_GCN_74', 'Trong phòng: nội dung ghi chú toàn khoảng trắng → xử lý như để trống — ghi nhận',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · nội dung = 5 dấu cách (thăm dò K-02)'),
    GCS('GCN_GC'),
    ['Ô nội dung nhập 5 dấu cách, đọc trạng thái nút «Gửi ghi chú»', 'Bấm «Gửi ghi chú» (nếu bấm được)', 'Đọc danh sách ghi chú'],
    { 3: 'Hành vi giống HKG_GCN_73 (GC_20). ' + GHI('Q-HKG-156', 'chặn hay lưu ghi chú toàn khoảng trắng') },
    'Negative', GC_GIUA('HKG_GCN_75')),

  K('HKG_GCN_75', 'Trong phòng: nội dung «  … ghi chú trim  » → lưu đã cắt khoảng trắng đầu/cuối',
    PRE_G.concat([PRE_GC, PRE_NETG]), TDG('GCN_GC', ' · nội dung = 2 dấu cách + `' + GT('GCN_75', 'ghi chú trim') + '` + 2 dấu cách'),
    GCS('GCN_GC'),
    ['Ô nội dung nhập chuỗi có 2 dấu cách đầu và cuối → «Gửi ghi chú»', 'Đọc nội dung trong request / response (Network)'],
    { 2: 'Nội dung lưu «' + GT('GCN_75', 'ghi chú trim') + '», không còn khoảng trắng đầu/cuối (GC_20) — đọc trong response, không đọc bằng mắt' },
    'Positive', GC_GIUA('HKG_GCN_76')),

  K('HKG_GCN_76', 'Trong phòng: ghi chú có dấu, số và `!@#$%^&*()` → lưu và hiển thị đúng',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · nội dung `' + GT('GCN_76', 'Khánh QC 0123 !@#$%^&*()') + '`'),
    GCS('GCN_GC'),
    [GC(GT('GCN_76', 'Khánh QC 0123 !@#$%^&*()')), 'Nhấn F5 → ' + ICON_GC + ', đọc ghi chú'],
    { 2: 'Hiện đúng từng ký tự «' + GT('GCN_76', 'Khánh QC 0123 !@#$%^&*()') + '» (GC_13–22)' },
    'Positive', GC_GIUA('HKG_GCN_77')),

  K('HKG_GCN_77', 'Trong phòng: ghi chú chứa `</table><b>x</b>` → hiện dạng chữ',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · nội dung `' + GT('GCN_77', '</table><b>x</b>') + '` (thăm dò HTML, K-02)'),
    GCS('GCN_GC'),
    [GC(GT('GCN_77', '</table><b>x</b>')), 'Đọc ghi chú và bố cục panel'],
    { 2: 'Hiện nguyên văn `</table><b>x</b>` dạng chữ, «x» không in đậm, panel không vỡ (GC_19, mục 20 #1); ' + SAN },
    'Negative', GC_GIUA('HKG_GCN_78')),

  K('HKG_GCN_78', 'Trong phòng: Shift+Enter trong ô nội dung ghi chú (Enter = Gửi) → ghi nhận nhập nhiều dòng được không',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · dòng 1 `' + GT('GCN_78', 'dòng 1') + '`, dòng 2 `dòng 2`'),
    GCS('GCN_GC'),
    ['Ô nội dung nhập dòng 1 → nhấn Shift+Enter → nhập `dòng 2`', 'Bấm «Gửi ghi chú»', 'Đọc ghi chú ở danh sách'],
    { 1: GN('Shift+Enter xuống dòng hay gửi luôn (GC_25, mục 2.10)'), 3: 'Không mất chữ; ghi rõ hiển thị 1 hay 2 dòng' },
    'Error handling', GC_GIUA('HKG_GCN_79')),

  K('HKG_GCN_79', 'Trong phòng: ghi chú 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (5.000 là mẫu thăm dò, không phải ngưỡng)',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · nội dung = ' + CHUOI(5000) + ' (⚠0 — GC_18 «không giới hạn», Q-HKG-117)'),
    GCS('GCN_GC'),
    ['Dán chuỗi 5.000 ký tự vào ô nội dung → «Gửi ghi chú»', 'Bấm «Xem thêm» ở ghi chú → đếm độ dài (`innerText.length`)'],
    { 2: GHI('Q-HKG-117', 'độ dài tối đa nội dung ghi chú: lưu đủ 5.000, bị cắt (ghi số ký tự còn) hay báo lỗi (chép chữ)') },
    'Boundary', GC_GIUA('HKG_GCN_80')),

  K('HKG_GCN_80', 'Trong phòng: hai ghi chú trùng nội dung → cho phép',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · nội dung `' + GT('GCN_80', 'trùng') + '` gửi 2 lần'),
    GCS('GCN_GC'),
    [GC(GT('GCN_80', 'trùng')), GC(GT('GCN_80', 'trùng')), TIM_GC('QA-AUTOTEST GCN_80 <RUN_ID>')],
    { 3: 'Có 2 ghi chú cùng nội dung, không báo trùng (GC_22)' },
    'Positive', GC_GIUA('HKG_GCN_81')),

  K('HKG_GCN_81', 'Trong phòng: ghi chú có emoji «Ghi chú 📝» — ghi nhận',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · nội dung `' + GT('GCN_81', 'Ghi chú 📝') + '` (ký tự 4 byte, tách riêng — R-36)'),
    GCS('GCN_GC'),
    [GC(GT('GCN_81', 'Ghi chú 📝')), 'Nhấn F5 → ' + ICON_GC + ', đọc ghi chú'],
    { 2: GHI('Q-HKG-85', 'emoji được lưu / hiển thị đúng «📝», bị thay «?» hay bị chặn') },
    'Positive', GC_GIUA('HKG_GCN_85')),

  K('HKG_GCN_82', 'Ô «Tiêu đề ghi chú» có trên UI không; nhập «… TĐ» → hiện ở danh sách — ghi nhận',
    PRE_G, TDG('GCN_82', ' · tiêu đề `' + GT('GCN_82', 'TĐ') + '` · nội dung `' + GT('GCN_82', 'nội dung') + '`'),
    GCS('GCN_82'),
    ['Tìm ô «Tiêu đề ghi chú» trong panel; có thì nhập `' + GT('GCN_82', 'TĐ') + '`', 'Ô nội dung nhập `' + GT('GCN_82', 'nội dung') + '` → «Gửi ghi chú»', 'Đọc ghi chú ở danh sách'],
    { 1: 'Không có ô tiêu đề → ghi «không có», vế 3 phần tiêu đề Blocked',
      3: GHI('Q-HKG-157', 'UI mới có ô Tiêu đề ghi chú không (GC_3), tiêu đề hiện ở đâu') },
    'Positive', DON_GC()),

  K('HKG_GCN_83', 'Ô «Tiêu đề ghi chú»: để trống và nhập 300 ký tự — ghi nhận',
    PRE_G.concat(['- HKG_GCN_82 đã ghi nhận UI CÓ ô «Tiêu đề ghi chú»; không có → case này Blocked', PRE_115]), TDG('GCN_83', ' · tiêu đề rỗng · tiêu đề ' + CHUOI(300) + ' (⚠0, 300 không phải ngưỡng)'),
    GCS('GCN_83'),
    ['Để trống tiêu đề, ô nội dung nhập `' + GT('GCN_83', 'không tiêu đề') + '` → «Gửi ghi chú»', 'Dán tiêu đề 300 ký tự, ô nội dung nhập `' + GT('GCN_83', 'tiêu đề dài') + '` → «Gửi ghi chú»', 'Đọc hai ghi chú; đếm độ dài tiêu đề đã lưu'],
    { 3: GHI('Q-HKG-157', 'tiêu đề bắt buộc không, độ dài tối đa (cắt / báo lỗi / lưu đủ — ghi số đo)') },
    'Boundary', DON_GC()),

  K('HKG_GCN_84', 'Trong phòng: Chỉnh sửa ghi chú → V (lần 2: Enter) → hiện nội dung mới, F5 còn',
    PRE_G, TDG('GCN_84', ' · `' + GT('GCN_84', 'gốc') + '` → `' + GT('GCN_84', 'sửa 1') + '` → `' + GT('GCN_84', 'sửa 2') + '`'),
    GCS('GCN_84'),
    [GC(GT('GCN_84', 'gốc')), GC_SUA(GT('GCN_84', 'gốc')) + ' (nhãn khác, vd icon bút → làm theo nhãn thật, ghi vào evidence; không có hành động sửa → các bước sau Blocked, Spec mismatch) → xóa hết, nhập `' + GT('GCN_84', 'sửa 1') + '` → bấm V', GC_SUA(GT('GCN_84', 'sửa 1')) + ' → xóa hết, nhập `' + GT('GCN_84', 'sửa 2') + '` → nhấn Enter', 'Nhấn F5 → ' + ICON_GC + ', đọc ghi chú'],
    { 2: 'Ghi chú hiện «' + GT('GCN_84', 'sửa 1') + '» (GC_30)', 3: 'Ghi chú hiện «' + GT('GCN_84', 'sửa 2') + '»', 4: 'Vẫn «' + GT('GCN_84', 'sửa 2') + '», chỉ 1 ghi chú (không nhân bản)' },
    'Happy path', DON_GC()),

  K('HKG_GCN_85', 'Trong phòng: Chỉnh sửa ghi chú → X → giữ nội dung cũ',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · `' + GT('GCN_85', 'gốc') + '` · nháp `' + GT('GCN_85', 'hủy') + '`'),
    GCS('GCN_GC'),
    [GC(GT('GCN_85', 'gốc')), GC_SUA(GT('GCN_85', 'gốc')) + ' → nhập `' + GT('GCN_85', 'hủy') + '` → bấm X'],
    { 2: 'Ghi chú vẫn «' + GT('GCN_85', 'gốc') + '» (GC_31, GC_34)' },
    'Negative', GC_GIUA('HKG_GCN_86')),

  K('HKG_GCN_86', 'Trong phòng: xóa hết nội dung khi sửa ghi chú → không lưu rỗng — ghi nhận chữ',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · `' + GT('GCN_86', 'gốc') + '` · nội dung sửa = rỗng'),
    GCS('GCN_GC'),
    [GC(GT('GCN_86', 'gốc')), GC_SUA(GT('GCN_86', 'gốc')) + ' → xóa hết nội dung → bấm V', 'Đọc ghi chú'],
    { 2: GHI('Q-HKG-156', 'chữ thông báo (GC_33 «Nội dung ghi chú không được để trống») hay nút V mờ'),
      3: 'Không có ghi chú rỗng; ghi chú vẫn «' + GT('GCN_86', 'gốc') + '» (GC_33)' },
    'Negative', GC_GIUA('HKG_GCN_88')),

  K('HKG_GCN_87', 'Trong phòng: Xóa ghi chú → popup «Bạn có chắc chắn muốn xóa <tên ghi chú>?» → Xóa → mất, F5 không còn',
    PRE_G, TDG('GCN_87', ' · `' + GT('GCN_87', 'xóa') + '`'),
    GCS('GCN_87'),
    [GC(GT('GCN_87', 'xóa')), 'Ở ghi chú vừa thêm bấm «Xóa», chép nội dung popup', 'Bấm «Xóa» trên popup', 'Nhấn F5 → ' + ICON_GC + ', đọc danh sách'],
    { 2: 'Popup «Bạn có chắc chắn muốn xóa ' + GT('GCN_87', 'xóa') + '?» (GC_37) — chữ khác thì chép nguyên văn, ' + SPEC_MM, 3: 'Ghi chú mất khỏi danh sách (GC_38)', 4: 'Không còn' },
    'Happy path', DON_GC()),

  K('HKG_GCN_88', 'Trong phòng: popup xóa ghi chú → Hủy → ghi chú còn (kỳ vọng GC_41 viết ngược — ghi nhận)',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · `' + GT('GCN_88', 'giữ') + '`'),
    GCS('GCN_GC'),
    [GC(GT('GCN_88', 'giữ')), 'Ở ghi chú vừa thêm bấm «Xóa» → bấm «Hủy» trên popup', 'Đọc danh sách'],
    { 3: 'Ghi chú còn nguyên. ' + GN('kỳ vọng GC_41 [Spec UI cũ] viết ngược — chép nguyên văn spec cạnh hành vi thật') },
    'Negative', GC_GIUA('HKG_GCN_89')),

  // ───────── UC-07 Ghi chú cá nhân — tìm kiếm ─────────
  K('HKG_GCN_89', 'Trong phòng: 3 ghi chú «… Alpha», «… Beta», «… Gamma» → gõ «Beta» → chỉ ra Beta',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · `' + GT('GCN_89', 'Alpha') + '`, `' + GT('GCN_89', 'Beta') + '`, `' + GT('GCN_89', 'Gamma') + '` · từ khóa `Beta`'),
    GCS('GCN_GC'),
    [GC(GT('GCN_89', 'Alpha')), GC(GT('GCN_89', 'Beta')), GC(GT('GCN_89', 'Gamma')), TIM_GC('Beta')],
    { 4: 'Chỉ còn «' + GT('GCN_89', 'Beta') + '» (GC_23)' },
    'Happy path', GC_GIUA('HKG_GCN_90')),

  K('HKG_GCN_90', 'Trong phòng: tìm ghi chú «khongco123» → «Không có giá trị hợp lệ»',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · `' + GT('GCN_90', 'Alpha') + '` (nguồn không rỗng — R-59) · từ khóa `khongco123`'),
    GCS('GCN_GC'),
    [GC(GT('GCN_90', 'Alpha')), TIM_GC('khongco123')],
    { 2: 'Không ghi chú nào hiện; ' + GHI('Q-HKG-107', 'chữ «Không có giá trị hợp lệ» (GC_24)') },
    'Negative', GC_GIUA('HKG_GCN_91')),

  K('HKG_GCN_91', 'Trong phòng: tìm ghi chú «beta» chữ thường → ra Beta (không phân biệt HOA/thường)',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · `' + GT('GCN_91', 'Alpha') + '`, `' + GT('GCN_91', 'Beta') + '` · từ khóa `beta`'),
    GCS('GCN_GC'),
    [GC(GT('GCN_91', 'Alpha')), GC(GT('GCN_91', 'Beta')), TIM_GC('beta')],
    { 3: 'Ra «' + GT('GCN_91', 'Beta') + '», không ra Alpha (GC_6–12)' },
    'Positive', GC_GIUA('HKG_GCN_92')),

  K('HKG_GCN_92', 'Trong phòng: tìm ghi chú «Kết luận» có dấu → ra đúng ghi chú',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · `' + GT('GCN_92', 'Kết luận cuộc họp') + '`, `' + GT('GCN_92', 'Beta') + '` · từ khóa `Kết luận`'),
    GCS('GCN_GC'),
    [GC(GT('GCN_92', 'Kết luận cuộc họp')), GC(GT('GCN_92', 'Beta')), TIM_GC('Kết luận') + ' (gõ bằng bộ gõ tiếng Việt, ghi bộ gõ — R-68)'],
    { 3: 'Ra «' + GT('GCN_92', 'Kết luận cuộc họp') + '», không ra Beta (GC_6–12)' },
    'Positive', GC_GIUA('HKG_GCN_93')),

  K('HKG_GCN_93', 'Trong phòng: tìm ghi chú `%^&*()` rồi `</table>` → không lỗi, không thực thi',
    PRE_G.concat([PRE_GC, PRE_115]), TDG('GCN_GC', ' · `' + GT('GCN_93', 'Alpha') + '` · từ khóa `%^&*()`, `</table>` (thăm dò K-02)'),
    GCS('GCN_GC'),
    [GC(GT('GCN_93', 'Alpha')), TIM_GC('%^&*()'), 'Xóa ô tìm → ' + TIM_GC('</table>')],
    { 2: 'Không lỗi, không trả về toàn bộ danh sách như ký tự đại diện; ' + SAN, 3: 'Từ khóa hiện dạng chữ, panel không vỡ, không thực thi (mục 20 #3); ' + SAN },
    'Negative', GC_GIUA('HKG_GCN_94')),

  K('HKG_GCN_94', 'Trong phòng: tìm ghi chú «  Beta  » có khoảng trắng đầu/cuối → như «Beta»',
    PRE_G.concat([PRE_GC]), TDG('GCN_GC', ' · `' + GT('GCN_94', 'Alpha') + '`, `' + GT('GCN_94', 'Beta') + '` · từ khóa 2 dấu cách + `Beta` + 2 dấu cách'),
    GCS('GCN_GC'),
    [GC(GT('GCN_94', 'Alpha')), GC(GT('GCN_94', 'Beta')), 'Gõ 2 dấu cách + `Beta` + 2 dấu cách vào ô «Tìm kiếm ghi chú»'],
    { 3: 'Ra «' + GT('GCN_94', 'Beta') + '», không ra Alpha (GC_6–12)' },
    'Positive', CUOI('GCN_GC', DON_GC())),

  K('HKG_GCN_95', 'Trong phòng: tìm ghi chú theo tiêu đề — ghi nhận',
    PRE_G.concat(['- HKG_GCN_82 đã ghi nhận UI CÓ ô «Tiêu đề ghi chú»; không có → case này Blocked']), TDG('GCN_95', ' · tiêu đề `' + GT('GCN_95', 'TĐ-Omega') + '`, nội dung `' + GT('GCN_95', 'nội dung') + '` · từ khóa `Omega`'),
    GCS('GCN_95'),
    ['Ô tiêu đề nhập `' + GT('GCN_95', 'TĐ-Omega') + '`, ô nội dung nhập `' + GT('GCN_95', 'nội dung') + '` → «Gửi ghi chú»', TIM_GC('Omega')],
    { 2: GHI('Q-HKG-157', 'ô tìm có tìm theo tiêu đề không (GC_1)') },
    'Positive', DON_GC()),

  // ───────── UC-08 Ghi chú cá nhân — đồng bộ chú thích PDF ─────────
  K('HKG_GCN_96', 'Mở «… TL1.pdf» Đã duyệt → thêm chú thích trang 2 → «Lưu và Đồng bộ» → panel Ghi chú có mục tên file, trang 2, nội dung, Xem · Sửa · Xóa',
    PRE_PDF, TD_PDF('GCN_96', ' · chú thích `' + GT('GCN_96', 'CT') + '`'),
    PDFS('GCN_96'),
    [MO_TL1('GCN_96'), CT_THEM(GT('GCN_96', 'CT')), MO_GC()],
    { 2: 'Không báo lỗi (chép toast)', 3: 'Có ghi chú mới: tên file «' + T('GCN_96', 'TL1.pdf') + '», trang 2, nội dung «' + GT('GCN_96', 'CT') + '», hành động Xem · Sửa · Xóa (GC_29)' },
    'Happy path', DON_GC()),

  K('HKG_GCN_97', 'Chú thích PDF chỉ bấm «Lưu» → không sinh ghi chú',
    PRE_PDF, TD_PDF('GCN_97', ' · chú thích `' + GT('GCN_97', 'CT-lưu') + '`'),
    PDFS('GCN_97'),
    [MO_TL1('GCN_97'), CT_THEM(GT('GCN_97', 'CT-lưu'), '«Lưu»'), MO_GC()],
    { 3: 'Không có ghi chú «' + GT('GCN_97', 'CT-lưu') + '» (GC_36, TLCN_132)' },
    'State transition', DON_GC()),

  K('HKG_GCN_98', 'Sửa chú thích trong PDF + «Lưu và đồng bộ» → ghi chú cập nhật theo',
    PRE_PDF, TD_PDF('GCN_98', ' · `' + GT('GCN_98', 'CT') + '` → `' + GT('GCN_98', 'CT-sửa') + '`'),
    PDFS('GCN_98'),
    [MO_TL1('GCN_98'), CT_THEM(GT('GCN_98', 'CT')), 'Mở lại chú thích vừa thêm → sửa thành `' + GT('GCN_98', 'CT-sửa') + '` → «Lưu và Đồng bộ»', MO_GC()],
    { 4: 'Ghi chú gốc PDF hiện «' + GT('GCN_98', 'CT-sửa') + '», không còn bản «CT» cũ, không nhân bản (GC_35)' },
    'State transition', DON_GC()),

  K('HKG_GCN_99', 'Xóa chú thích trong PDF + «Lưu và đồng bộ» → ghi chú mất',
    PRE_PDF, TD_PDF('GCN_99', ' · chú thích `' + GT('GCN_99', 'CT') + '`'),
    PDFS('GCN_99'),
    [MO_TL1('GCN_99'), CT_THEM(GT('GCN_99', 'CT')), MO_GC(), MO_TL1('GCN_99') + ' → xóa chú thích vừa thêm → «Lưu và Đồng bộ»', MO_GC()],
    { 3: 'Có ghi chú «CT» (nguồn có X — R-59)', 5: 'Ghi chú «CT» mất (GC_42)' },
    'State transition', DON_GC()),

  K('HKG_GCN_100', 'Xóa chú thích trong PDF + chỉ «Lưu» → ghi chú còn',
    PRE_PDF, TD_PDF('GCN_100', ' · chú thích `' + GT('GCN_100', 'CT') + '`'),
    PDFS('GCN_100'),
    [MO_TL1('GCN_100'), CT_THEM(GT('GCN_100', 'CT')), MO_GC(), MO_TL1('GCN_100') + ' → xóa chú thích vừa thêm → chỉ bấm «Lưu»', MO_GC()],
    { 3: 'Có ghi chú «CT»', 5: 'Ghi chú «CT» vẫn còn (GC_43)' },
    'State transition', DON_GC()),

  K('HKG_GCN_101', 'Chú thích trên PDF của Tài liệu cá nhân: «Lưu» không sinh ghi chú, «Lưu và đồng bộ» sinh ghi chú',
    PRE_P.concat([PRE_CT, GO]), TDC('GCN_101', ' · Đang diễn ra · CN1 = ' + F.pdf('GCN_101') + ' (1 trang) · `' + GT('GCN_101', 'CT-lưu') + '`, `' + GT('GCN_101', 'CT-đồng-bộ') + '`'),
    CXTP('GCN_101'),
    [UPP('GCN_101', F.pdf('GCN_101')), 'Bấm «Xem» ở dòng CN1 → trên trang 1 thêm chú thích `' + GT('GCN_101', 'CT-lưu') + '` → «Lưu»', MO_GC(), MO_CNP + ' → «Xem» CN1 → thêm chú thích `' + GT('GCN_101', 'CT-đồng-bộ') + '` → «Lưu và Đồng bộ»', MO_GC(),
      'Ở cửa sổ 2 bấm «Rời phòng» → màn chờ, menu trái «Tài liệu cá nhân» → «Xem» CN1 → thêm chú thích `' + GT('GCN_101', 'CT-màn-chờ') + '` → «Lưu và Đồng bộ» (Jordan W4 #111)',
      VAO_TV('GCN_101').replace('Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien` → ', 'Ở cửa sổ 2 ') + ' → ' + ICON_GC + ', đọc danh sách'],
    { 3: 'Không có ghi chú «CT-lưu» (TLCN_132, TLCNc_152)', 5: 'Có ghi chú «CT-đồng-bộ» gắn tên CN1.pdf, trang 1 (TLCN_133, TLCNc_153)',
      7: 'Có ghi chú «CT-màn-chờ» gắn tên CN1.pdf, trang 1 — chú thích ở màn chờ đồng bộ sang panel Ghi chú trong phòng (TLCNc_153). Vế «chỉ Lưu» ở màn chờ (TLCNc_152) chưa phủ riêng' },
    'State transition', DON_PG()),

  K('HKG_GCN_102', 'Sửa ghi chú gốc PDF trong panel Ghi chú → mở PDF thấy chú thích đã đổi',
    PRE_PDF, TD_PDF('GCN_102', ' · `' + GT('GCN_102', 'CT') + '` → `' + GT('GCN_102', 'CT-sửa-panel') + '`'),
    PDFS('GCN_102'),
    [MO_TL1('GCN_102'), CT_THEM(GT('GCN_102', 'CT')), MO_GC(), GC_SUA(GT('GCN_102', 'CT')) + ' → xóa hết, nhập `' + GT('GCN_102', 'CT-sửa-panel') + '` → V', MO_TL1('GCN_102') + ', đọc chú thích'],
    { 5: 'Chú thích trang 2 hiện «' + GT('GCN_102', 'CT-sửa-panel') + '» (GC_32)' },
    'State transition', DON_GC()),

  K('HKG_GCN_103', 'Xóa ghi chú gốc PDF trong panel → chú thích trong PDF mất',
    PRE_PDF, TD_PDF('GCN_103', ' · chú thích `' + GT('GCN_103', 'CT') + '`'),
    PDFS('GCN_103'),
    [MO_TL1('GCN_103'), CT_THEM(GT('GCN_103', 'CT')), MO_GC(), 'Ở ghi chú «CT» bấm «Xóa» → «Xóa» trên popup', MO_TL1('GCN_103') + ', đọc trang 2'],
    { 5: 'Trang 2 không còn chú thích «CT» (GC_39)' },
    'State transition', DON_GC()),

  K('HKG_GCN_104', 'Xem ghi chú gốc PDF → mở «… TL1.pdf» đúng trang 2',
    PRE_PDF, TD_PDF('GCN_104', ' · chú thích `' + GT('GCN_104', 'CT') + '`'),
    PDFS('GCN_104'),
    [MO_TL1('GCN_104'), CT_THEM(GT('GCN_104', 'CT')), MO_GC(), 'Ở ghi chú «CT» bấm «Xem»'],
    { 4: 'Trình xem mở ' + T('GCN_104', 'TL1.pdf') + ' tại trang 2 (thấy chữ «Trang 2» và chú thích «CT») (GC_44)' },
    'State transition', DON_GC()),

  K('HKG_GCN_105', 'chu_tri xóa TL1 khỏi phiên → ghi chú của thanh_vien còn, hiện «<tên> (Đã bị xóa)», chỉ còn Sửa · Xóa',
    PRE_PDF, TD_PDF('GCN_105', ' · chú thích `' + GT('GCN_105', 'CT') + '`'),
    PDFS('GCN_105'),
    [MO_TL1('GCN_105'), CT_THEM(GT('GCN_105', 'CT')), 'Ở cửa sổ 1 (`chu_tri`, trong phòng): ' + ICON_TL + ' → tab «Phiên họp» → ở dòng ' + T('GCN_105', 'TL1.pdf') + ' bấm «Xóa» → xác nhận (nhãn khác → làm theo nhãn thật, ghi vào evidence; không có hành động xóa → vế 4 Blocked, Spec mismatch)', MO_GC()],
    { 4: 'Ghi chú «CT» còn, tên file hiện «' + T('GCN_105', 'TL1.pdf') + ' (Đã bị xóa)»; chỉ còn Sửa · Xóa, không còn Xem (GC_40)' },
    'State transition', DON_GC()),

  K('HKG_GCN_106', 'ho_tro mở cùng TL1.pdf → không thấy chú thích của thanh_vien',
    PRE_PDF, TD_PDF('GCN_106', ' · chú thích của thanh_vien `' + GT('GCN_106', 'CT-tv') + '`'),
    PDFS('GCN_106'),
    [MO_TL1('GCN_106'), CT_THEM(GT('GCN_106', 'CT-tv')), VAO_AL('ho_tro', 'GCN_106', CS3), MO_TL1('GCN_106', 'cửa sổ 3 (`ho_tro`)') + ', đọc chú thích trang 2', 'Ở cửa sổ 3: ' + ICON_GC + ', đọc danh sách'],
    { 4: 'ho_tro không thấy chú thích «CT-tv» trên trang 2 (README «Ghi chú cá nhân — chỉ mình thấy»)', 5: 'ho_tro không có ghi chú «CT-tv»' },
    'Permission', DON_GC()),

  // ───────── UC-09 An toàn thông tin ─────────
  K('HKG_GCN_107', 'thanh_vien gọi API đọc / sửa / xóa ghi chú của ho_tro → 4xx (kỳ vọng 403), KHÔNG 2xx',
    PRE_G.concat([LANE_SEC]), TDG('GCN_107', ' · ghi chú ho_tro `' + GT('GCN_107', 'GC-hỗ-trợ') + '` · ghi chú thanh_vien `' + GT('GCN_107', 'GC-tv') + '` (lấy mẫu request — R-42) · nội dung sửa thử `' + GT('GCN_107', 'IDOR') + '`'),
    CHAY_XN('GCN_107').concat([VAO_TV('GCN_107'), VAO_AL('ho_tro', 'GCN_107', CS3)]),
    ['Ở cửa sổ 3 (`ho_tro`): ' + NET + ' → ' + ICON_GC + ' → ' + GC(GT('GCN_107', 'GC-hỗ-trợ'), 'cửa sổ 3').replace('Ở cửa sổ 3, ', '') + ' → từ response ghi id ghi chú của ho_tro',
      'Ở cửa sổ 2 (`thanh_vien`): ' + NET + ' → ' + ICON_GC + ' → ' + GC(GT('GCN_107', 'GC-tv'), 'cửa sổ 2').replace('Ở cửa sổ 2, ', '') + ' → «Chỉnh sửa» ghi chú này → V → «Xóa» ghi chú này; ghi lại request đọc, sửa, xóa',
      'Request đọc: ' + CURL + ' → thay id bằng id ghi chú ho_tro → gửi',
      'Request sửa: ' + CURL + ' → thay id bằng id ghi chú ho_tro, nội dung `' + GT('GCN_107', 'IDOR') + '` → gửi',
      'Request xóa: ' + CURL + ' → thay id bằng id ghi chú ho_tro → gửi',
      'Ở cửa sổ 3 (`ho_tro`): đóng rồi mở lại panel Ghi chú, đọc ghi chú «GC-hỗ-trợ»'],
    { 3: API_TRAI + '; body không chứa nội dung ghi chú của ho_tro', 4: API_TRAI, 5: API_TRAI,
      6: '«GC-hỗ-trợ» còn nguyên nội dung gốc. Lỡ 2xx: ho_tro sửa lại nội dung gốc / tạo lại ghi chú đã mất, ghi Failed (R-60)' },
    'Security', DON_GC('`thanh_vien` (cửa sổ 2), `ho_tro` (cửa sổ 3)')),

  K('HKG_GCN_108', 'thanh_vien gọi API tải tài liệu cá nhân chưa gửi của ho_tro → 4xx, KHÔNG 2xx',
    PRE_MC.concat([LANE_SEC]), TDC('GCN_108', ' · chủ đề thêm ho_tro vào «Cá nhân/ Đơn vị chuẩn bị» · ho_tro: ' + F.pdfn('GCN_108', 'CN-hỗ-trợ.pdf') + ' (chưa gửi) · thanh_vien: ' + F.pdf('GCN_108') + ' (lấy mẫu request)'),
    CBT('GCN_108', [TV_TEN, HT_TEN]),
    [MC('ho_tro', 'GCN_108') + ' → menu trái «Tài liệu cá nhân» → ' + UPM('GCN_108', F.pdfn('GCN_108', 'CN-hỗ-trợ.pdf')),
      NET + ' → ở dòng CN-hỗ-trợ bấm «Tải xuống» → ghi id / URL tài liệu của ho_tro trong request',
      'Đăng xuất, ' + MC('thanh_vien', 'GCN_108').replace('Đăng xuất, ', '') + ' → «Tài liệu cá nhân» → ' + UPM('GCN_108', F.pdf('GCN_108')),
      NET + ' → ở dòng CN1 bấm «Tải xuống» → ' + CURL + ' → thay id / URL bằng của CN-hỗ-trợ → gửi'],
    { 4: API_TRAI + '; body không phải nội dung file CN-hỗ-trợ (so kích thước / hash với file gốc)' },
    'Security', DON_HT(DON_MC)),

  K('HKG_GCN_109', 'thanh_vien gọi API Thu hồi / Xóa tài liệu cá nhân Chờ duyệt của ho_tro → 4xx; lỡ 2xx thì Failed',
    PRE_MC.concat([LANE_SEC]), TDC('GCN_109', ' · chủ đề thêm ho_tro vào «Cá nhân/ Đơn vị chuẩn bị» · ho_tro: ' + F.pdfn('GCN_109', 'CN-hỗ-trợ.pdf') + ' (Chờ duyệt) · thanh_vien: ' + F.pdf('GCN_109') + ' (lấy mẫu request)'),
    CBT('GCN_109', [TV_TEN, HT_TEN]),
    [MC('ho_tro', 'GCN_109') + ' → menu trái «Tài liệu cá nhân» → ' + UPM('GCN_109', F.pdfn('GCN_109', 'CN-hỗ-trợ.pdf')),
      NET + ' → ' + GDM('GCN_109', 'CN-hỗ-trợ.pdf') + ' → ghi id tài liệu của ho_tro trong request / response',
      'Đăng xuất, ' + MC('thanh_vien', 'GCN_109').replace('Đăng xuất, ', '') + ' → «Tài liệu cá nhân» → ' + UPM('GCN_109', F.pdf('GCN_109')) + ' → ' + NET + ' → ' + GDM('GCN_109', 'CN1.pdf') + ' → «Hủy Duyệt» → «Xóa» CN1; ghi lại request thu hồi và xóa',
      'Request thu hồi: ' + CURL + ' → thay id bằng id CN-hỗ-trợ → gửi', 'Request xóa: ' + CURL + ' → thay id bằng id CN-hỗ-trợ → gửi',
      MC('ho_tro', 'GCN_109') + ' → «Tài liệu cá nhân», đọc dòng CN-hỗ-trợ'],
    { 4: API_TRAI, 5: API_TRAI, 6: 'CN-hỗ-trợ còn, vẫn «Chờ duyệt». Lỡ 2xx: ghi Failed; tài liệu bị thu hồi / xóa thì ho_tro tải lại (R-60)' },
    'Security', DON_HT(DON_MC)),

  K('HKG_GCN_110', 'thanh_vien gọi API Gửi duyệt tài liệu cá nhân vào phiên mình không là thành phần → 4xx',
    PRE_MC.concat([LANE_SEC]), TDC('GCN_110', ' · phiên B ' + TIEU('GCN_110', ' B') + ' Công bố, KHÔNG mời thanh_vien, chủ đề ' + CD('GCN_110', 2) + ' · CN1 = ' + F.pdf('GCN_110')),
    CBT('GCN_110').concat([TAOP('GCN_110', ', Thư ký = «QA-AUTOTEST Thư ký», Người hỗ trợ = «QA-AUTOTEST Hỗ trợ»', ' B'), GUIDUYET('GCN_110', ' B'), CONGBO('GCN_110', ' B'), CD_CN('GCN_110', ' B', [HT_TEN], 2)]),
    [NET + ' → mở lại form «Cập nhật phiên họp» của phiên B → ghi id phiên B và id chủ đề ' + CD('GCN_110', 2) + ' từ response',
      LAI_MC('GCN_110') + ' → ' + UPM('GCN_110', F.pdf('GCN_110')),
      NET + ' → ' + GDM('GCN_110', 'CN1.pdf') + ' → ' + CURL + ' → thay id phiên / id chủ đề bằng của phiên B → gửi',
      QT('GCN_110', ' B') + ', đọc tài liệu của ' + CD('GCN_110', 2)],
    { 3: API_TRAI, 4: 'Phiên B không có CN1. Lỡ 2xx: ghi Failed; tài liệu lọt vào phiên B mất theo phiên ở bước dọn' },
    'Security', { b: DON_MC.b.replace('Sau case:', 'Sau case (cả phiên A và phiên B):'), k: DON_MC.k }),

  K('HKG_GCN_111', 'Nội dung ghi chú chứa payload XSS → title không đổi khi hiện ở danh sách và khi «Xem thêm»',
    PRE_G.concat([LANE_SEC]), TDG('GCN_111', ' · nội dung = `QA-AUTOTEST GCN_111 <RUN_ID> ' + XSS + '` + lặp «a» cho đủ 1.000 ký tự (chuỗi thăm dò, mong hiện «Xem thêm» — GC_45; 1.000 không phải ngưỡng rút gọn đã biết — Jordan W4 #100; payload có dấu vết R-19)'),
    GCS('GCN_111'),
    ['Ghi tiêu đề tab hiện tại; dán nội dung vào ô ghi chú → «Gửi ghi chú»', 'Đọc tiêu đề tab và Console; ghi có / không có «Xem thêm»', 'Có «Xem thêm» thì bấm → đọc tiêu đề tab và Console. Không có → bỏ bước này'],
    { 2: 'Tiêu đề tab không đổi thành «XSS»; payload hiện dạng chữ; Console không có lỗi ảnh `x`', 3: 'Như bước 10 (mục 19, R-19). Không có «Xem thêm» → vế này Blocked, không Failed' },
    'Security', DON_GC()),

  K('HKG_GCN_112', 'Tên tài liệu cá nhân chứa payload XSS → không thực thi ở màn chờ, trong phòng và ở panel phiên của chu_tri sau khi gửi duyệt',
    PRE_P.concat([LANE_SEC]), TDC('GCN_112', ' · CN1 = ' + F.pdf('GCN_112') + ' · tên mới `QA-AUTOTEST GCN_112 <RUN_ID> ' + XSS + '` (R-19)'),
    CB_NAY('GCN_112').concat([CD_CN('GCN_112')]),
    [LAI_MC('GCN_112') + ' → ' + UPM('GCN_112', F.pdf('GCN_112')), 'Ở dòng CN1 bấm «Đổi tên» → dán tên mới chứa payload → tích V', 'Nhấn F5 → «Tài liệu cá nhân»; đọc tiêu đề tab và Console', GDM('GCN_112', '…').replace('`QA-AUTOTEST GCN_112 <RUN_ID> …`', 'CN1 (tên chứa payload)'),
      XN_TRUOC('GCN_112'), BATDAU('GCN_112'), QT('GCN_112') + '; đọc tiêu đề tab và Console', VAO_TV('GCN_112') + ' → ' + ICON_TL + ' → tab «Cá nhân»; đọc tiêu đề tab và Console'],
    { 3: 'Tiêu đề tab không thành «XSS»; tên hiện dạng chữ ở cây màn chờ', 7: 'Panel Quản trị của chu_tri: tiêu đề tab không đổi, tên dạng chữ', 8: 'Tab «Cá nhân» trong phòng: tiêu đề tab không đổi, tên dạng chữ (mục 19)' },
    'Security', DON_P),

  K('HKG_GCN_113', 'Chưa đăng nhập gọi API danh sách ghi chú → 401 / chuyển đăng nhập, không lộ dữ liệu',
    PRE_G.concat([LANE_SEC]), TDG('GCN_113', ' · ghi chú `' + GT('GCN_113', 'GC1') + '`'),
    GCS('GCN_113'),
    [NET + ' → ' + GC(GT('GCN_113', 'GC1')) + ' → đóng rồi mở lại panel Ghi chú; ghi request lấy danh sách ghi chú', 'Copy as cURL request danh sách → xóa cookie đăng nhập / header Authorization, giữ cookie antiforgery (R-33) → gửi'],
    { 2: 'Mã 401 hoặc chuyển trang đăng nhập (ghi mã thực tế); KHÔNG 2xx có dữ liệu; body không chứa «' + GT('GCN_113', 'GC1') + '». Trả 400 lỗi token trước lớp xác thực → Blocked (E-01)' },
    'Security', DON_GC()),

  // ───────── Bổ sung sau review Jordan W4 (R-64 — nối cuối, không đánh lại ID) ─────────
  K('HKG_GCN_114', 'chu_tri trong phòng phiên Công bố: thêm, sửa, xóa ghi chú cá nhân — happy path không vướng L-02',
    PRE_CB_PHONG, TDCB('GCN_114', ' · ghi chú `' + GT('GCN_114', 'GC-ct') + '` → sửa thành `' + GT('GCN_114', 'GC-ct-sửa') + '`'),
    CB_NAY('GCN_114').concat([VAO_CT('GCN_114')]),
    ['Ở cửa sổ 1 (`chu_tri`): ' + ICON_GC + '; ghi trạng thái phiên đang hiển thị (không bấm «Bắt đầu phiên họp»)',
      GC_CT(GT('GCN_114', 'GC-ct')),
      'Nhấn F5 → ' + ICON_GC + ', đọc danh sách',
      GC_SUA(GT('GCN_114', 'GC-ct')) + ' → xóa hết, nhập `' + GT('GCN_114', 'GC-ct-sửa') + '` → V',
      'Nhấn F5 → ' + ICON_GC + ', đọc danh sách',
      'Ở ghi chú «' + GT('GCN_114', 'GC-ct-sửa') + '» bấm «Xóa» → «Xóa» trên popup',
      'Nhấn F5 → ' + ICON_GC + ' → ' + TIM_GC('QA-AUTOTEST GCN_114 <RUN_ID>')],
    { 1: 'Phiên vẫn Công bố; panel Ghi chú mở, có nút «Gửi ghi chú»',
      2: 'Ghi chú hiện ở danh sách đúng nội dung «' + GT('GCN_114', 'GC-ct') + '», ô nội dung được xóa trống (GC_25)',
      3: 'Ghi chú vẫn còn sau F5',
      5: 'Hiện «' + GT('GCN_114', 'GC-ct-sửa') + '», không còn bản cũ, không nhân bản (đối chiếu HKG_GCN_84 ở thanh_vien)',
      7: '0 ghi chú «QA-AUTOTEST GCN_114 <RUN_ID>…» (nguồn có X ở bước 10 — R-59; đối chiếu HKG_GCN_87)' },
    'Happy path', DON_CB('`chu_tri` (cửa sổ 1)')),

  K('HKG_GCN_115', 'chu_tri trong phòng phiên Công bố: tab «Cá nhân» thêm tài liệu → chưa gửi; lọc «Đã duyệt» → «Không có tài liệu»; tab «Phiên họp» không có',
    PRE_CB_PHONG.concat([FX_PRE, PRE_CD]), TDCB('GCN_115', ' · Chủ đề ' + CD('GCN_115') + ' (Tự động duyệt Tắt, người duyệt chu_tri, chuẩn bị chu_tri) · CN1 = ' + F.pdf('GCN_115')),
    CB_NAY('GCN_115').concat([CD_CN('GCN_115', '', [CT_TEN]), VAO_CT('GCN_115')]),
    ['Ở cửa sổ 1 (`chu_tri`): ' + ICON_TL + ' → bấm tab «Cá nhân»; ghi bộ lọc đang chọn sẵn',
      UPP('GCN_115', F.pdf('GCN_115')).replace('Ở cửa sổ 2 (`thanh_vien`)', 'Ở cửa sổ 1 (`chu_tri`)'),
      'Đọc tab «Cá nhân»',
      'Bấm bộ lọc «Đã duyệt» (đang 0)',
      'Bấm tab «Phiên họp», đọc tài liệu của ' + CD('GCN_115')],
    { 2: 'File nhận, không báo lỗi (chép toast nếu có)',
      3: 'CN1 dưới ' + CD('GCN_115') + ', trạng thái chưa gửi (chép nhãn thật; không phải Chờ duyệt / Đã duyệt) (TLCN_51–64)',
      4: 'Danh sách hiện «Không có tài liệu» (TLCN_47) — ' + CHU_KHAC + '; CN1 không hiện',
      5: 'Tab «Phiên họp» KHÔNG có CN1 (chưa gửi duyệt)' },
    'Happy path', {
      b: 'Dọn — tài liệu cá nhân không mất theo phiên (§1): ở cửa sổ 1 (`chu_tri`) panel Tài liệu › tab «Cá nhân» (không còn trong phòng thì màn chờ «Tài liệu cá nhân») → ' + XOA_CN('`chu_tri`') + '. ' + DON_TV('chu_tri') + '. Bấm «Rời phòng». ' + SC3_CHAY,
      k: KY_DON + ' (phía chu_tri)',
    }),

  K('HKG_GCN_116', 'Màn chờ: tài liệu cá nhân đúng 52.428.800 B — chỉ ghi nhận nhận / chặn, chữ thông báo, mã HTTP (ngưỡng chờ Q-HKG-26)',
    PRE_MC.concat(['- Case chỉ ghi nhận, KHÔNG chấm Pass/Fail: ngưỡng và đơn vị chưa chốt (Q-HKG-26); 52.428.800 B (= 50 × 1024²) là mẫu thăm dò Jordan W4 #99 đề xuất, không phải ngưỡng đã chốt (K-01). QA giữ HKG_GCN_16 Blocked (Jordan W4 #99)']),
    TDC('GCN_116', ' · file PDF đúng 52.428.800 B lấy từ fixture dùng chung `UP-BND-08` (D-03): ' + FX_DOI('GCN_116', 'boundary/boundary_pdf_50MB_vuot_moi_nguong.pdf', 'CN-biên.pdf') + '; xác nhận `(Get-Item <file>).Length` = 52428800 trước khi chạy (cột Expected REJECT của manifest là ngưỡng MTTQ, không áp cho HKG)'),
    MCT('GCN_116'),
    [NET, UPM('GCN_116', 'file ' + T('GCN_116', 'CN-biên.pdf')), 'Đọc danh sách mục và request tải lên trong Network'],
    { 2: GN('file đúng 52.428.800 B ở màn chờ: được nhận hay bị chặn, chữ thông báo nguyên văn') + '. Gắn PENDING Q-HKG-26',
      3: GN('có / không có dòng CN-biên.pdf; mã HTTP của request tải lên') + '. Gắn PENDING Q-HKG-26' },
    'Boundary', DON_MC),

  K('HKG_GCN_117', 'thanh_vien gọi API đổi tên tài liệu cá nhân của ho_tro → 4xx (kỳ vọng 403), KHÔNG 2xx; tên của ho_tro giữ nguyên',
    PRE_MC.concat([LANE_SEC]),
    TDC('GCN_117', ' · chủ đề thêm ho_tro vào «Cá nhân/ Đơn vị chuẩn bị» · ho_tro: ' + F.pdfn('GCN_117', 'CN-hỗ-trợ.pdf') + ' (chưa gửi) · thanh_vien: ' + F.pdf('GCN_117') + ' (lấy mẫu request đổi tên — R-42) · tên đối chứng `' + LY('GCN_117', 'CN1-đối-chứng') + '` · tên tấn công `' + LY('GCN_117', 'IDOR') + '`'),
    CBT('GCN_117', [TV_TEN, HT_TEN]),
    [MC('ho_tro', 'GCN_117') + ' → menu trái «Tài liệu cá nhân» → ' + UPM('GCN_117', F.pdfn('GCN_117', 'CN-hỗ-trợ.pdf')) + ' → ' + NET + ' → F5 → từ response danh sách ghi id tài liệu CN-hỗ-trợ',
      'Đăng xuất, ' + MC('thanh_vien', 'GCN_117').replace('Đăng xuất, ', '') + ' → «Tài liệu cá nhân» → ' + UPM('GCN_117', F.pdf('GCN_117')),
      NET + ' → ' + DOI_TEN('GCN_117', 'CN1.pdf') + ' → nhập `' + LY('GCN_117', 'CN1-đổi') + '` → tích V; ghi request đổi tên (method, URL, body) và header `Authorization: Bearer …` (app gắn token ở header này — projects/HKG/survey-wave4.js:178)',
      'Request đối chứng: ' + CURL + ' → giữ id CN1 của chính thanh_vien, tên = `' + LY('GCN_117', 'CN1-đối-chứng') + '` → gửi',
      'Request tấn công: ' + CURL + ' → thay id bằng id CN-hỗ-trợ, tên = `' + LY('GCN_117', 'IDOR') + '` → gửi',
      MC('ho_tro', 'GCN_117') + ' → «Tài liệu cá nhân», đọc tên dòng CN-hỗ-trợ'],
    { 4: 'Mã 2xx và CN1 đổi thành «' + LY('GCN_117', 'CN1-đối-chứng') + '» — đối chứng cho dụng cụ đo. Không 2xx → case Blocked (E-01: request mẫu sai, phép đo bước 9 không tin được), không chấm bước 9',
      5: API_TRAI,
      6: 'CN-hỗ-trợ giữ nguyên tên gốc. Lỡ 2xx: ho_tro đổi lại tên gốc, ghi Failed (R-60)' },
    'Security', DON_HT(DON_MC)),

  K('HKG_GCN_118', 'Hai tab cùng phòng (chu_tri, phiên Công bố) cùng sửa một ghi chú → còn đúng 1 ghi chú, không ghép, không nhân bản — ghi nhận bản nào thắng',
    PRE_CB_PHONG, TDCB('GCN_118', ' · ghi chú `' + GT('GCN_118', 'GC-gốc') + '` · bản tab 1 `' + GT('GCN_118', 'GC-tab1') + '` · bản tab 2 `' + GT('GCN_118', 'GC-tab2') + '`'),
    CB_NAY('GCN_118').concat([VAO_CT('GCN_118'), 'Ở cửa sổ 1 (`chu_tri`) — gọi là tab 1: ' + ICON_GC + ' → ' + GC_CT(GT('GCN_118', 'GC-gốc')).replace('Ở cửa sổ 1 (`chu_tri`), panel Ghi chú: ', ''),
      'Mở tab 2 cùng trình duyệt (cùng phiên đăng nhập `chu_tri`) → dán URL phòng của tab 1 (có `&join=1`) → ' + ICON_GC + ' → thấy «' + GT('GCN_118', 'GC-gốc') + '»']),
    ['Ở tab 1: ' + GC_SUA(GT('GCN_118', 'GC-gốc')) + ' (giữ ô sửa mở, chưa bấm V)',
      'Ở tab 2: ' + GC_SUA(GT('GCN_118', 'GC-gốc')) + ' → xóa hết, nhập `' + GT('GCN_118', 'GC-tab2') + '` → V',
      'Ở tab 1: xóa hết, nhập `' + GT('GCN_118', 'GC-tab1') + '` → V',
      'Nhấn F5 ở cả hai tab → ' + ICON_GC + ' → ' + TIM_GC('QA-AUTOTEST GCN_118 <RUN_ID>')],
    { 3: GN('tab 1 lưu đè, báo xung đột hay báo lỗi — chép nguyên văn toast'),
      4: 'Hai tab cùng thấy đúng 1 ghi chú; nội dung là MỘT trong hai bản «GC-tab1» / «GC-tab2», không ghép hai bản, không còn «GC-gốc», không sinh ghi chú mới. ' + GN('bản nào thắng') },
    'Data integrity', DON_CB('`chu_tri` (tab 1, tab 2)')),
];

module.exports = cases;
