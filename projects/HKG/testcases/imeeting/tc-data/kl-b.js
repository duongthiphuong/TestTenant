// Sheet «Kết luận» — phần B: HKG_KL_49…96 (UC-07 Lọc theo nội dung · UC-08 Văn bản kết luận · UC-09 Trình soạn văn bản · UC-10 Kết luận × trạng thái phiên · UC-11 An toàn thông tin)
// Popup «Tạo văn bản kết luận» chưa quan sát → nhãn kèm câu dự phòng (R-75); case gốc HKG_KL_56 / HKG_KL_57.
// Nhóm KL_RT (HKG_KL_71…87) dùng chung một phiên — HKG_KL_71 dựng, HKG_KL_87 dọn (R-69).
// HKG_KL_97…103: UC-12 bổ sung sau review Jordan W6 (R-64 — nối cuối, không đánh số lại).
const { t, NET, GHI, GN, SAN, SPEC_MM, LANE_SEC, XSS, XSS2, BEARER, PHAT_LAI, KV_403, THE, PL_PHIEN, DON_PL, DON_THU_VIEN, TEN, FX, FX_PRE, CB_NAY, ND2_NAY, XN, MO_PHIEN } = require('./_w6');
const {
  PH, P, TD, KL, DUNG, OK_CB, MO_TAB, VAO, VAO_LAI, OK_VAO, TAO, OK_TAO, SUA, XOA, TIM, CHON_ND, MO_VB, LUU_VB, CT_KL,
  PRE_TAO, PRE_SUA, PRE_XOA, PRE_VB, PRE_LUU_VB, PRE_TV2, PRE_L02, DUNG_CHAY, VAO2, DON, DON_VB, DON_CHAY, LAY_MAU, KT_2XX,
  RT, TD_RT, PRE_RT, PRE_CU, VAO_RT, SOAN, HUY_RT, DON_RT,
} = require('./kl-chung');

const S2 = (m) => [[DUNG(m), OK_CB(m)], [VAO('chu_tri', m), OK_VAO]];
const PT = P.concat([PRE_TAO]);
const PV = P.concat([PRE_VB]);
const PLV = PV.concat([PRE_LUU_VB]);
const T = (m, hau) => [TAO(KL(m, hau)), OK_TAO(KL(m, hau))];
const F5 = 'Nhấn F5 → ' + MO_TAB;
const HUY_VB = ['Bấm «Hủy» / X đóng popup, không Lưu', 'Popup đóng; danh sách văn bản không thêm dòng'];
const MO = [MO_VB, 'Popup văn bản kết luận mở'];
const LUU = (m, hau) => [MO_VB + ' → ' + LUU_VB(KL(m, hau)), 'Văn bản ' + KL(m, hau) + ' hiện ở danh sách văn bản tab «Kết luận»'];
const TIEUDE = 'kiểm `document.title` ở Console';
const DON_PL_KL = DON.replace('. (2) ', '. (2) ' + DON_PL.replace('Sau case: ', '') + '. (3) ');
const DON_CHAY_VB = DON_CHAY.replace('. (2) ', '. (2) Văn bản có thể đã vào thư viện (R-74): ' + DON_THU_VIEN.replace('Sau đó ', '') + '. (3) ');
const SEC = (them = []) => P.concat([PRE_TAO, LANE_SEC, PRE_TV2, NET]).concat(them);
const VB_RT = [VAO_RT, OK_VAO];
const PRT = P.concat([PRE_RT, PRE_VB, PRE_CU]);
const KHONG_SCRIPT = '`document.title` không đổi thành «XSS» / «XSS2», không có hộp thoại lạ (' + TIEUDE + ')';
const TK_L02 = '; thu_ky không vào được phòng khi phiên Công bố → Blocked (L-02), dừng case, vẫn dọn';
const VAO_TK2 = (m) => 'Ở cửa sổ 2 (ẩn danh) đăng nhập `thu_ky` → ' + THE(m, ' Phiên') + ' → «Xác nhận tham gia» → «Tham gia phiên họp» → ' + MO_TAB;
const DON_KT = DON_CHAY.replace(' — làm trước khi kết thúc phiên', ' — phiên đã kết thúc ở bước 5: xóa qua màn bước 6 tìm được; không có chỗ xóa → chép nội dung còn lại vào evidence');

const CASES = [
  // ───────── UC-07 Lọc theo nội dung ─────────
  t('HKG_KL_49', 'Mở select «Nội dung»: liệt kê phiên + ND1, ND2; bấm «Lọc kết luận» → ghi nhận mở gì', P, TD('KL_49', ' (case không tạo kết luận)'),
    S2('KL_49').concat([
      ['Bấm select «Nội dung: …»; đọc danh sách', 'Có mục của phiên, `ND1 QA`, `ND2 QA` (KL_15); chép thứ tự các mục'],
      ['Đóng select; bấm nút «Lọc kết luận»', GN('nút «Lọc kết luận» mở gì (Observed có nút, chưa bấm ở khảo sát)')],
      DON]), 'Positive'),

  t('HKG_KL_50', 'Chọn «Nội dung» = ND1 → chỉ kết luận của ND1', PT, TD('KL_50', ' · ' + KL('KL_50', 'ND1') + ' (ND1), ' + KL('KL_50', 'ND2') + ' (ND2)'),
    S2('KL_50').concat([
      [CHON_ND('ND1 QA') + ' → ' + TAO(KL('KL_50', 'ND1')), OK_TAO(KL('KL_50', 'ND1'))],
      [CHON_ND('ND2 QA') + ' → ' + TAO(KL('KL_50', 'ND2')), OK_TAO(KL('KL_50', 'ND2'))],
      [CHON_ND('ND1 QA'), 'Chỉ dòng ' + KL('KL_50', 'ND1') + '; không có ND2 (KL_32, KL_16)'],
      DON]), 'Happy path'),

  t('HKG_KL_51', 'Chọn cùng lúc ND1 và ND2 → ghi nhận chọn nhiều được không', PT, TD('KL_51', ' · ' + KL('KL_51', 'ND1') + ', ' + KL('KL_51', 'ND2')),
    S2('KL_51').concat([
      [CHON_ND('ND1 QA') + ' → ' + TAO(KL('KL_51', 'ND1')), OK_TAO(KL('KL_51', 'ND1'))],
      [CHON_ND('ND2 QA') + ' → ' + TAO(KL('KL_51', 'ND2')), OK_TAO(KL('KL_51', 'ND2'))],
      ['Mở select «Nội dung» → chọn `ND1 QA`, giữ select mở (hoặc giữ Ctrl) chọn thêm `ND2 QA`', 'Chọn được cả hai (KL_17) → danh sách có cả ND1 và ND2. Chỉ chọn được một → ' + SPEC_MM],
      DON]), 'Positive'),

  t('HKG_KL_52', 'Chọn ND2 chưa có kết luận → danh sách trống kèm chữ', PT, TD('KL_52', ' · ' + KL('KL_52', 'ND1') + ' (chỉ ND1)'),
    S2('KL_52').concat([
      [CHON_ND('ND1 QA') + ' → ' + TAO(KL('KL_52', 'ND1')), OK_TAO(KL('KL_52', 'ND1'))],
      [CHON_ND('ND2 QA'), 'Danh sách trống, không hiện ND1; ' + GHI('Q-HKG-107', 'chữ trạng thái (spec KL_32 «Không có giá trị hợp lệ»)')],
      DON]), 'Negative'),

  t('HKG_KL_53', 'Chọn ND1 + từ khóa «Alpha» → chỉ kết luận ND1 chứa từ khóa', PT, TD('KL_53', ' · ' + KL('KL_53', 'ND1 Alpha') + ', ' + KL('KL_53', 'ND1 Beta') + ' (ND1), ' + KL('KL_53', 'ND2 Alpha') + ' (ND2)'),
    S2('KL_53').concat([
      [CHON_ND('ND1 QA') + ' → ' + TAO(KL('KL_53', 'ND1 Alpha')) + ' → ' + TAO(KL('KL_53', 'ND1 Beta')), 'Hai dòng ND1'],
      [CHON_ND('ND2 QA') + ' → ' + TAO(KL('KL_53', 'ND2 Alpha')), OK_TAO(KL('KL_53', 'ND2 Alpha'))],
      [CHON_ND('ND1 QA') + ' → ' + TIM('`Alpha`'), 'Chỉ dòng ' + KL('KL_53', 'ND1 Alpha') + '; không có ND1 Beta, không có ND2 Alpha (KL_33, KL_30)'],
      DON]), 'Positive'),

  t('HKG_KL_54', 'Bỏ lọc (chọn lại phiên) → về danh sách mặc định', PT, TD('KL_54', ' · ' + KL('KL_54', 'ND1') + ' (ND1), ' + KL('KL_54', 'Chung') + ' (phiên)'),
    S2('KL_54').concat([
      [TAO(KL('KL_54', 'Chung')) + ' (select đang ở mục phiên)', OK_TAO(KL('KL_54', 'Chung'))],
      [CHON_ND('ND1 QA') + ' → ' + TAO(KL('KL_54', 'ND1')), OK_TAO(KL('KL_54', 'ND1'))],
      [CHON_ND('<tiêu đề phiên>') + ' (mục phiên); chụp danh sách', 'Ghi danh sách mặc định'],
      [CHON_ND('ND1 QA'), 'Chỉ dòng ND1'],
      [CHON_ND('<tiêu đề phiên>'), 'Danh sách giống hệt ảnh chụp ở bước chọn phiên trước đó (KL_34)'],
      DON]), 'Positive'),

  t('HKG_KL_55', 'F5 khi đang lọc ND1 → ghi nhận giữ hay mất giá trị lọc', PT, TD('KL_55', ' · ' + KL('KL_55', 'ND1') + ' (ND1)'),
    S2('KL_55').concat([
      [CHON_ND('ND1 QA') + ' → ' + TAO(KL('KL_55', 'ND1')), OK_TAO(KL('KL_55', 'ND1'))],
      [F5, GHI('Q-HKG-55', 'select «Nội dung» giữ `ND1 QA` hay về mục phiên (ghi chú khách KL_34 «F5 bị mất giá trị lọc»)')],
      DON]), 'Exploratory'),

  // ───────── UC-08 Văn bản kết luận ─────────
  t('HKG_KL_56', 'Bấm «Tạo văn bản kết luận» → popup mẫu văn bản có Tiêu đề, Thành phần tham dự, Nội dung đúng của phiên', P, TD('KL_56', ' (case không lưu văn bản)'),
    S2('KL_56').concat([
      [MO_VB, GN('popup mở gì: tên các mục, có sẵn Tiêu đề / Thành phần tham dự / Nội dung / Biểu quyết không') + '. Chép toàn bộ nhãn, nút, thanh công cụ của popup (case gốc cho HKG_KL_57–92)'],
      ['Đối chiếu chữ trong popup với phiên', 'Tiêu đề = ' + PH('KL_56') + '; Thành phần tham dự có chu_tri, thu_ky, thanh_vien, ho_tro (tên hiển thị «QA-AUTOTEST …»); Nội dung có `ND1 QA`, `ND2 QA` (KL_40); ' + CT_KL],
      HUY_VB,
      DON]), 'Happy path'),

  t('HKG_KL_57', 'Lưu văn bản kết luận → hiện ở danh sách văn bản tab «Kết luận», còn sau F5', PV, TD('KL_57', ' · văn bản ' + KL('KL_57', 'VB1')),
    S2('KL_57').concat([
      MO,
      [LUU_VB(KL('KL_57', 'VB1')), 'Popup đóng; văn bản ' + KL('KL_57', 'VB1') + ' hiện ở tab «Kết luận» (KL_40); ' + GN('nơi hiện văn bản, các nút trên dòng văn bản, văn bản có vào Thư viện tài liệu không') + '. Chép nhãn nút lưu / đặt tên thật (case gốc cho các case lưu văn bản)'],
      [F5, 'Văn bản còn'],
      DON_VB]), 'Happy path'),

  t('HKG_KL_58', 'Chọn biểu mẫu ở «Chọn biểu mẫu văn bản kết luận» rồi tạo văn bản → nội dung theo biểu mẫu', PV, TD('KL_58', ' (case không lưu văn bản)'),
    S2('KL_58').concat([
      ['Bấm select «Chọn biểu mẫu văn bản kết luận»; đọc danh sách', GHI('Q-HKG-207', 'danh sách biểu mẫu; rỗng → các bước sau Blocked')],
      ['Chọn biểu mẫu đầu tiên → ' + MO_VB, GHI('Q-HKG-207', 'nội dung popup theo biểu mẫu đã chọn hay theo mẫu mặc định')],
      HUY_VB,
      DON]), 'Exploratory'),

  t('HKG_KL_59', 'Phiên có phiếu biểu quyết gắn phiên → văn bản có mục Biểu quyết', PV.concat(['- Bước tạo phiếu gắn phiên dùng thao tác của case gốc HKG_PLP_16 (Tạo phiếu mới → Hoàn thành → Lưu phiên). HKG_PLP_16 Failed/Blocked → case này Blocked, không Failed (R-55)']), TD('KL_59', ' · phiếu gắn phiên ' + TEN('KL_59', 'Phiếu') + ' (case không lưu văn bản)'),
    [[DUNG('KL_59'), OK_CB('KL_59')],
      ['Đăng xuất, đăng nhập `admin_A` → ' + PL_PHIEN('KL_59', 'Phiếu').replace('→ «Lưu» → toast «Cập nhật', '→ kiểm công tắc «Gửi Email» đang Tắt (đang Bật → tắt, không gửi mail thật) → «Lưu» → toast «Cập nhật'), 'Toast «Tạo phiếu biểu quyết thành công» và «Cập nhật phiên họp thành công»'],
      [VAO('chu_tri', 'KL_59'), OK_VAO],
      [MO_VB, 'Có mục Biểu quyết chứa phiếu ' + TEN('KL_59', 'Phiếu') + ' (KL_40 «Biểu quyết (nếu có)»); ' + GHI('Q-HKG-224', 'dạng hiển thị mục Biểu quyết (tên phiếu, kết quả)')],
      HUY_VB,
      DON_PL_KL], 'Positive'),

  t('HKG_KL_60', 'Phiên không có phiếu → văn bản không có mục Biểu quyết (hoặc mục trống)', PV, TD('KL_60', ' · không có phiếu (case không lưu văn bản)'),
    S2('KL_60').concat([
      [MO_VB, 'Không có mục Biểu quyết, hoặc mục trống (KL_40–43); ' + GHI('Q-HKG-224', 'dạng hiển thị khi không có phiếu')],
      HUY_VB,
      DON]), 'Positive'),

  t('HKG_KL_61', 'Thời gian phiên trên văn bản đầy đủ ngày, giờ bắt đầu và giờ kết thúc', PV, TD('KL_61', ' (case không lưu văn bản)'),
    S2('KL_61').concat([
      ['Ghi ngày, giờ bắt đầu, giờ kết thúc đã đặt ở bước dựng phiên', ''],
      [MO_VB + ' → đọc mục thời gian', 'Có đủ ngày, giờ bắt đầu và giờ kết thúc, khớp form phiên (ghi chú khách KL_40 «Thời gian phiên họp kết thúc hiển thị ko đầy đủ»); thiếu giờ kết thúc hoặc lệch giờ → Failed'],
      HUY_VB,
      DON]), 'Positive'),

  t('HKG_KL_62', 'Mở popup văn bản rồi Hủy / X → không thêm văn bản', PLV, TD('KL_62', ' · văn bản đối chứng ' + KL('KL_62', 'VB1')),
    S2('KL_62').concat([
      [MO_VB + ' → ' + SOAN('`chữ thử Hủy`') + ' → bấm «Hủy»', 'Popup đóng; danh sách văn bản không thêm dòng'],
      [MO_VB + ' → bấm X ở góc popup', 'Popup đóng; danh sách văn bản không thêm dòng'],
      [F5, 'Không có văn bản nào'],
      [LUU('KL_62', 'VB1')[0], 'Danh sách văn bản có đúng 1 dòng ' + KL('KL_62', 'VB1') + '; không có dòng nào chứa «chữ thử Hủy» (đối chứng R-59)'],
      DON_VB]), 'Negative'),

  t('HKG_KL_63', 'Lưu văn bản khi tên để trống → ghi nhận chặn / tên mặc định', PV, TD('KL_63', ' · tên văn bản để trống'),
    S2('KL_63').concat([
      MO,
      ['Ở popup bấm «Lưu» → popup đặt tên (nếu có) để trống → xác nhận', GHI('Q-HKG-224', 'bị chặn (chép chữ lỗi) hay lưu với tên mặc định (chép tên)') + '. Lưu với tên mặc định → chép nguyên văn tên thật vào evidence (dùng cho bước dọn)'],
      'Sau case (chạy bất kể kết quả): (0) Nếu bước 4 đã lưu văn bản tên mặc định: xóa đúng tên đã chép ở tab «Kết luận» bằng `chu_tri`; ở «Thư viện tài liệu» (Thư viện cá nhân và dùng chung) tìm đúng tên đó → «Xóa» → tìm lại → «Không có kết quả»; không xóa được → CLEANUP_FAILED. Rồi ' + DON_VB.replace('Sau case (chạy bất kể kết quả): ', '')]), 'Negative'),

  t('HKG_KL_64', 'Sửa văn bản đã lưu → mở lại, thêm dòng, lưu → nội dung mới', PLV, TD('KL_64', ' · văn bản ' + KL('KL_64', 'VB1') + ' · dòng thêm ' + KL('KL_64', 'Đã sửa')),
    S2('KL_64').concat([
      LUU('KL_64', 'VB1'),
      ['Mở lại văn bản ' + KL('KL_64', 'VB1') + ' (bấm tên / nút sửa — chưa quan sát, chép nhãn)', GN('cách mở sửa văn bản đã lưu')],
      [SOAN(KL('KL_64', 'Đã sửa')) + ' → bấm «Lưu»', 'Lưu thành công, không tạo văn bản thứ hai (KL_1 «Thêm/sửa/xóa văn bản kết luận»)'],
      ['Mở lại văn bản lần nữa', 'Có dòng ' + KL('KL_64', 'Đã sửa')],
      DON_VB]), 'Positive'),

  t('HKG_KL_65', 'Xóa văn bản → popup «Xác nhận xóa <tên văn bản>?» → xác nhận → văn bản mất', PLV, TD('KL_65', ' · văn bản ' + KL('KL_65', 'VB1') + ' (xóa), ' + KL('KL_65', 'VB2') + ' (đối chứng)'),
    S2('KL_65').concat([
      LUU('KL_65', 'VB1'), LUU('KL_65', 'VB2'),
      ['Ở dòng VB1 bấm nút xóa (chưa quan sát — chép nhãn)', 'Popup «Xác nhận xóa ' + KL('KL_65', 'VB1') + '?» (KL_44) — chép nguyên văn; ' + CT_KL],
      ['Bấm nút xác nhận', 'VB1 mất; VB2 còn'],
      [F5, 'VB1 không còn; VB2 còn'],
      DON_VB]), 'Happy path'),

  t('HKG_KL_66', 'Xóa văn bản → popup → Hủy → văn bản còn', PLV, TD('KL_66', ' · văn bản ' + KL('KL_66', 'VB1')),
    S2('KL_66').concat([
      LUU('KL_66', 'VB1'),
      ['Ở dòng VB1 bấm nút xóa → ở popup bấm «Hủy»', 'Popup đóng; VB1 còn (KL_45)'],
      [F5, 'VB1 còn'],
      DON_VB]), 'Negative'),

  t('HKG_KL_67', 'Xóa văn bản → popup → X / Esc / bấm ra ngoài → văn bản còn', PLV, TD('KL_67', ' · văn bản ' + KL('KL_67', 'VB1')),
    S2('KL_67').concat([
      LUU('KL_67', 'VB1'),
      ['Ở dòng VB1 bấm nút xóa → bấm X ở popup', 'Popup đóng; VB1 còn (KL_46)'],
      ['Bấm nút xóa → nhấn Esc', 'Popup đóng; VB1 còn (KL_47)'],
      ['Bấm nút xóa → bấm ra vùng ngoài popup', GHI('Q-HKG-68', 'bấm ra ngoài có đóng popup không') + '; VB1 vẫn còn'],
      DON_VB]), 'Negative'),

  t('HKG_KL_68', 'Tải xuống văn bản → file tải về mở được, nội dung khớp văn bản', PLV, TD('KL_68', ' · văn bản ' + KL('KL_68', 'VB1')),
    S2('KL_68').concat([
      LUU('KL_68', 'VB1'),
      ['Ở dòng VB1 bấm «Tải xuống» (chưa quan sát — chép nhãn)', GHI('Q-HKG-224', 'định dạng file tải về (.docx / .pdf / khác), tên file')],
      ['Mở file vừa tải', 'Mở được; có tiêu đề ' + PH('KL_68') + ' và nội dung như popup văn bản; không lỗi font. Xong xóa file khỏi thư mục Downloads của máy chạy'],
      DON_VB]), 'Positive'),

  t('HKG_KL_69', 'Xuất PDF → file .pdf mở được, nội dung khớp văn bản', PLV, TD('KL_69', ' · văn bản ' + KL('KL_69', 'VB1')),
    S2('KL_69').concat([
      LUU('KL_69', 'VB1'),
      ['Ở dòng VB1 (hoặc trong popup) bấm «Xuất PDF» (chưa quan sát — chép nhãn)', GN('vị trí nút và tên file')],
      ['Mở file .pdf', 'Mở được; nội dung, tiếng Việt có dấu khớp văn bản. Xong xóa file khỏi thư mục Downloads của máy chạy'],
      DON_VB]), 'Positive'),

  t('HKG_KL_70', 'thanh_vien trong phòng Đang diễn ra xem được văn bản kết luận, không có nút xóa / sửa', PLV.concat(PRE_L02), TD('KL_70', ' · văn bản ' + KL('KL_70', 'VB1')),
    DUNG_CHAY('KL_70', ['thanh_vien']).concat([
      LUU('KL_70', 'VB1'),
      [VAO2('thanh_vien', 'KL_70'), 'thanh_vien thấy văn bản ' + KL('KL_70', 'VB1') + ' và mở xem được (KL_2)'],
      ['Ở cửa sổ 2 đọc nút trên dòng văn bản', 'Không có nút xóa / sửa văn bản, không có «Tạo văn bản kết luận» (KL_1)'],
      DON_CHAY_VB]), 'Negative'),

  // ───────── UC-09 Trình soạn văn bản kết luận (nhóm KL_RT) ─────────
  t('HKG_KL_71', 'Trình soạn văn bản: nhập, sửa chữ; Hoàn tác (Ctrl+Z) / Làm lại (Ctrl+Y)', PV.concat(['- Case đầu nhóm KL_RT (R-69): bước 1–2 dựng phiên dùng chung cho HKG_KL_72…87; HKG_KL_87 dọn', '- Case dừng / Blocked ở bước 1–3 hoặc nhóm KL_RT không chạy tiếp → chạy ngay bước cuối của HKG_KL_87 để dọn phiên ' + PH(RT) + ', ghi vào evidence (D-01)']), TD_RT,
    [[DUNG(RT), OK_CB(RT)],
      [VAO('chu_tri', RT), OK_VAO],
      [MO_VB, 'Popup có vùng soạn thảo và thanh công cụ; chép tên (tooltip) mọi công cụ — dùng cho HKG_KL_72–87'],
      [SOAN('`Dòng thử KL_71`'), 'Chữ hiện ở vùng soạn (KL_48)'],
      ['Bôi đen chữ «thử» → gõ «mẫu»', 'Dòng thành «Dòng mẫu KL_71»'],
      ['Nhấn Ctrl+Z', 'Về «Dòng thử KL_71» (KL_100–101)'],
      ['Nhấn Ctrl+Y', 'Lại «Dòng mẫu KL_71» (KL_102)'],
      HUY_RT], 'Positive'),

  t('HKG_KL_72', 'Kiểu văn bản: Văn bản thường · Tiêu đề · Phụ đề · Tiêu đề 1–4 cho dòng mới và đoạn bôi đen', PRT, TD_RT,
    [VB_RT, MO,
      ['Mở danh sách Kiểu văn bản; chép các mục', 'Có Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4 (KL_49–50); thiếu mục → ' + SPEC_MM],
      ['Chọn «Tiêu đề 1» → ' + SOAN('`Tiêu đề thử`'), 'Dòng mới hiện dạng tiêu đề (chữ to, đậm hơn văn bản thường)'],
      ['Bôi đen dòng «Tiêu đề thử» → chọn «Văn bản thường»', 'Dòng về dạng thường'],
      HUY_RT], 'UI'),

  t('HKG_KL_73', 'Phông chữ: ghi phông mặc định; chọn phông khác cho dòng mới và đoạn bôi đen, chỉ chọn được một phông', PRT, TD_RT,
    [VB_RT, MO,
      ['Đặt con trỏ ở vùng soạn, đọc ô Phông chữ', GHI('Q-HKG-209', 'phông mặc định (spec KL_51 Times New Roman; giấy mời quan sát Calibri)')],
      ['Chọn phông «Arial» → ' + SOAN('`Chữ Arial`'), 'Chữ mới hiện phông Arial (KL_52)'],
      ['Bôi đen «Chữ Arial» → chọn «Tahoma»; mở lại danh sách phông', 'Đoạn đổi sang Tahoma; danh sách chỉ đánh dấu một phông (KL_53)'],
      HUY_RT], 'Positive'),

  t('HKG_KL_74', 'Cỡ chữ: ghi cỡ mặc định; chọn cỡ khác cho dòng mới và đoạn bôi đen, chỉ chọn được một cỡ', PRT, TD_RT,
    [VB_RT, MO,
      ['Đặt con trỏ ở vùng soạn, đọc ô Cỡ chữ', GHI('Q-HKG-209', 'cỡ mặc định (spec KL_54 cỡ 13; giấy mời quan sát 11)')],
      ['Chọn cỡ 16 → ' + SOAN('`Chữ cỡ 16`'), 'Chữ mới lớn hơn chữ cũ (KL_55)'],
      ['Bôi đen «Chữ cỡ 16» → chọn cỡ 20; mở lại danh sách cỡ', 'Đoạn lớn hơn nữa; danh sách chỉ đánh dấu một cỡ (KL_56)'],
      HUY_RT], 'Positive'),

  t('HKG_KL_75', 'In đậm / in nghiêng / gạch chân: bật rồi tắt bằng nút và phím tắt, cho dòng mới và đoạn bôi đen', PRT, TD_RT,
    [VB_RT, MO,
      ['Nhấn Ctrl+B → ' + SOAN('`đậm`') + ' → Ctrl+B → gõ ` thường`', '«đậm» in đậm, « thường» không đậm (KL_57–62)'],
      ['Nhấn Ctrl+I → gõ ` nghiêng` → Ctrl+I; Ctrl+U → gõ ` gạch` → Ctrl+U', '«nghiêng» in nghiêng, «gạch» gạch chân; chữ gõ sau đó bình thường (KL_63–74)'],
      ['Bôi đen «thường» → bấm lần lượt nút B, I, U trên thanh công cụ', 'Đoạn vừa đậm, nghiêng, gạch chân; nút hiện trạng thái bật'],
      ['Giữ bôi đen, bấm lại B, I, U', 'Đoạn về bình thường'],
      HUY_RT], 'Positive'),

  t('HKG_KL_76', 'Căn lề trái (mặc định) / phải / giữa / hai bên; tăng / giảm thụt lề', PRT, TD_RT,
    [VB_RT, MO,
      [SOAN('`Dòng căn lề thử nghiệm dài hơn một chút để thấy rõ căn hai bên khi văn bản xuống dòng`'), 'Dòng căn trái (mặc định — KL_75)'],
      ['Đặt con trỏ trong dòng → bấm lần lượt Căn phải, Căn giữa, Căn đều hai bên, Căn trái', 'Dòng đổi căn đúng từng nút (KL_76–88)'],
      ['Bấm Tăng thụt lề 2 lần, rồi Giảm thụt lề 1 lần', 'Dòng thụt vào 2 bậc rồi lùi 1 bậc (KL_90, KL_93–94, KL_96, KL_99)'],
      HUY_RT], 'Positive'),

  t('HKG_KL_77', 'Đánh dấu đầu dòng / đánh số: bật cho dòng mới, cho đoạn bôi đen, rồi bỏ', PRT, TD_RT,
    [VB_RT, MO,
      ['Bấm Đánh dấu đầu dòng → ' + SOAN('`Mục A`') + ' → Enter → gõ `Mục B`', 'Hai dòng có ký hiệu đầu dòng (KL_104–105)'],
      ['Bôi đen «Mục A», «Mục B» → bấm Đánh số', 'Hai dòng thành «1.», «2.» (KL_108, KL_110–111)'],
      ['Giữ bôi đen, bấm lại Đánh số', 'Bỏ đánh số, về dòng thường (KL_114)'],
      HUY_RT], 'Positive'),

  t('HKG_KL_78', 'Chèn hình ảnh: hộp chọn file chỉ lọc ảnh; ảnh hiện, không che chữ', PRT.concat([FX_PRE, '- File thăm dò: ' + FX('valid/valid_png_500KB.png') + ' và ' + FX('valid/valid_txt_1KB.txt')]), TD_RT,
    [VB_RT, MO,
      [SOAN('`Trước ảnh`') + ' → bấm công cụ Chèn hình ảnh', 'Mở hộp chọn file / hộp nhập ảnh; ghi bộ lọc loại file (KL_116 — chỉ ảnh)'],
      ['Ở hộp chọn file đổi bộ lọc sang «All files» (nếu có) → chọn ' + FX('valid/valid_txt_1KB.txt'), GN('file không phải ảnh bị chặn hay chèn được')],
      ['Chọn ' + FX('valid/valid_png_500KB.png') + ' → xác nhận', 'Ảnh hiện trong vùng soạn, không che dòng «Trước ảnh»'],
      HUY_RT], 'Positive'),

  t('HKG_KL_79', 'Chèn bảng: lưới chọn, nhập chữ trong ô, kéo độ rộng cột', PRT, TD_RT,
    [VB_RT, MO,
      ['Bấm công cụ Chèn bảng; rê chuột hết lưới chọn', 'Ghi số cột × dòng tối đa (spec 10 × 10 — KL_118; khác → ' + SPEC_MM + ')'],
      ['Chọn 3 cột × 2 dòng', 'Bảng 3 cột 2 dòng hiện (KL_119)'],
      ['Gõ `Ô 1` vào ô đầu; kéo đường biên cột 1 sang phải', 'Chữ nằm trong ô; cột 1 rộng ra (KL_120)'],
      HUY_RT], 'Positive'),

  t('HKG_KL_80', 'Gắn liên kết cho đoạn bôi đen: chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ', PRT, TD_RT,
    [VB_RT, MO,
      [SOAN('`Trang mẫu`') + ' → bôi đen «Trang mẫu» → bấm công cụ Liên kết → nhập `https://example.com` → xác nhận', 'Chữ thành liên kết: xanh, gạch chân (KL_123–124)'],
      ['Bấm vào liên kết (hoặc Ctrl + bấm)', 'Mở tab mới tới `https://example.com` (KL_125); đóng tab đó'],
      HUY_RT], 'Positive'),

  t('HKG_KL_81', 'Màu chữ (mặc định đen) / màu đánh dấu (mặc định Không) cho dòng mới và đoạn bôi đen', PRT, TD_RT,
    [VB_RT, MO,
      ['Đọc màu chữ và màu đánh dấu đang chọn trên thanh công cụ', 'Màu chữ đen, màu đánh dấu «Không» (KL_126, KL_129)'],
      ['Chọn màu chữ đỏ → ' + SOAN('`Chữ đỏ`'), 'Chữ mới màu đỏ (KL_127)'],
      ['Bôi đen «Chữ đỏ» → chọn màu đánh dấu vàng', 'Đoạn có nền vàng (KL_130–131)'],
      HUY_RT], 'UI'),

  t('HKG_KL_82', 'Cắt / sao chép / dán (giữ định dạng và dán bỏ định dạng)', PRT, TD_RT,
    [VB_RT, MO,
      [SOAN('`Một`') + ' → Ctrl+B → gõ ` Hai` → Ctrl+B', '«Hai» in đậm'],
      ['Bôi đen «Một» → Ctrl+X → đặt con trỏ cuối dòng → Ctrl+V', '«Một» chuyển xuống cuối dòng (KL_132–133)'],
      ['Bôi đen «Hai» → Ctrl+C → Enter → Ctrl+V', 'Dòng mới có «Hai» giữ in đậm (KL_134, KL_137–139)'],
      ['Enter → dán bỏ định dạng (Ctrl+Shift+V hoặc công cụ «Dán dạng văn bản thuần»)', '«Hai» dán vào không đậm (KL_140–142); không có công cụ / phím → vế này Blocked, ghi nhận'],
      HUY_RT], 'Positive'),

  t('HKG_KL_83', 'Xóa tất cả định dạng của đoạn bôi đen → về định dạng mặc định (ghi số đo)', PRT, TD_RT,
    [VB_RT, MO,
      ['Chọn cỡ 20, màu đỏ, Ctrl+B → ' + SOAN('`Định dạng đủ kiểu`'), 'Đoạn to, đỏ, đậm'],
      ['Bôi đen đoạn → bấm công cụ Xóa định dạng', 'Đoạn mất đậm, màu đỏ (KL_135); ' + GHI('Q-HKG-209', 'phông và cỡ sau khi xóa định dạng (spec KL_136 cỡ 12 ≠ mặc định 13 ở KL_54)')],
      HUY_RT], 'Positive'),

  t('HKG_KL_84', 'Tìm và thay thế; tìm trong toàn văn bản và trong đoạn bôi đen', PRT, TD_RT,
    [VB_RT, MO,
      [SOAN('`thử một, thử hai`') + ' → mở công cụ Tìm và thay thế (hoặc Ctrl+F) → tìm `thử`', 'Hai chỗ «thử» được tô (KL_143–145)'],
      ['Ô thay thế nhập `mẫu` → «Thay tất cả»', 'Dòng thành «mẫu một, mẫu hai» (KL_146–147)'],
      ['Bôi đen «mẫu một» → tìm `mẫu` với lựa chọn chỉ trong vùng chọn (nếu có)', 'Chỉ tô «mẫu» trong đoạn bôi đen (KL_149–150); không có lựa chọn → vế này Blocked, ghi nhận'],
      HUY_RT], 'Positive'),

  t('HKG_KL_85', 'In: hộp in xem trước văn bản', PRT, TD_RT,
    [VB_RT, MO,
      [SOAN('`Trang in thử`') + ' → bấm công cụ In', 'Hộp in của trình duyệt mở, phần xem trước có «Trang in thử» (KL_148)'],
      ['Bấm «Hủy» ở hộp in (không in thật)', 'Hộp in đóng, popup văn bản còn nguyên'],
      HUY_RT], 'Positive'),

  t('HKG_KL_86', 'Mã HTML: chuyển chế độ xem HTML, sửa thẻ → về chế độ soạn thảo hiện đúng định dạng', PRT, TD_RT,
    [VB_RT, MO,
      [SOAN('`Chữ HTML`') + ' → bấm công cụ Mã HTML', 'Vùng soạn hiện mã HTML, có «Chữ HTML» (KL_151)'],
      ['Sửa «Chữ HTML» thành `<b>Chữ HTML</b>` → bấm lại Mã HTML', 'Về chế độ soạn thảo; «Chữ HTML» in đậm (KL_152)'],
      HUY_RT], 'Positive'),

  t('HKG_KL_87', 'Các công cụ report ghi «[Untest] Thư viện ko hỗ trợ» → ghi nhận công cụ nào có trên build; dọn phiên nhóm KL_RT', PRT, TD_RT,
    [VB_RT, MO,
      ['Đối chiếu thanh công cụ (đã chép ở HKG_KL_71) với các dòng report KL_89, 91, 92, 95, 97, 98, 103, 106, 107, 109, 112, 113, 115, 117, 121, 122', GN('công cụ nào có trên build, theo từng mã KL')],
      ['Bấm «Hủy» / X đóng popup, không Lưu', 'Popup đóng'],
      DON_RT + ' — case cuối nhóm KL_RT, dọn phiên ' + PH(RT) + ' (R-69)'], 'Exploratory'),

  // ───────── UC-10 Kết luận × trạng thái phiên ─────────
  t('HKG_KL_88', 'Phiên Đang diễn ra: chu_tri tạo kết luận → thanh_vien trong phòng thấy kết luận', PT.concat(PRE_L02), TD('KL_88', ' · ' + KL('KL_88', 'Chạy 1') + ', ' + KL('KL_88', 'Chạy 2')),
    DUNG_CHAY('KL_88', ['thanh_vien']).concat([
      T('KL_88', 'Chạy 1'),
      [VAO2('thanh_vien', 'KL_88'), 'thanh_vien thấy ' + KL('KL_88', 'Chạy 1') + ' (KL_37, KL_2)'],
      ['Cửa sổ chính: ' + TAO(KL('KL_88', 'Chạy 2')), OK_TAO(KL('KL_88', 'Chạy 2'))],
      ['Cửa sổ 2 quan sát 10 giây, rồi nhấn F5 và mở lại nơi hiện kết luận', GN('kết luận mới tự hiện không cần F5 không') + '. Sau F5 phải thấy ' + KL('KL_88', 'Chạy 2')],
      DON_CHAY]), 'Positive'),

  t('HKG_KL_89', 'Phiên đã kết thúc: ghi nhận chu_tri còn thêm / sửa / xóa kết luận không, thanh_vien còn xem không', PT.concat(PRE_L02), TD('KL_89', ' · ' + KL('KL_89', 'KL1') + ' · ' + KL('KL_89', 'Sau KT')),
    DUNG_CHAY('KL_89', ['thanh_vien']).concat([
      T('KL_89', 'KL1'),
      ['Ở phòng (`chu_tri`) bấm «Kết thúc phiên họp»', 'Phiên sang đã kết thúc; vẫn Đang diễn ra → Blocked, vẫn dọn'],
      ['`chu_tri` ' + THE('KL_89', ' Phiên') + ' → tìm tab «Kết luận» (vào phòng / màn chi tiết)', GHI('Q-HKG-206', 'còn xem được ' + KL('KL_89', 'KL1') + ' không; còn nút Tạo / sửa / xóa không')],
      ['Còn ô nhập → ' + TAO(KL('KL_89', 'Sau KT')), GHI('Q-HKG-206', 'tạo được hay bị chặn (chép thông báo)')],
      ['Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien` → ' + THE('KL_89', ' Phiên'), GHI('Q-HKG-206', 'thanh_vien còn xem kết luận sau khi phiên kết thúc không')],
      DON_KT]), 'Exploratory'),

  // ───────── UC-11 An toàn thông tin ─────────
  t('HKG_KL_90', '[security] Nội dung kết luận chứa `<img src=x onerror=…>` → hiện dạng chữ ở danh sách và sau F5, không chạy script', PT.concat([LANE_SEC]), TD('KL_90', ' · kết luận ' + KL('KL_90', XSS)),
    S2('KL_90').concat([
      [TAO(KL('KL_90', XSS)), 'Dòng hiện nguyên chuỗi dạng chữ; ' + KHONG_SCRIPT + ' (KL_153)'],
      [F5, 'Vẫn hiện dạng chữ; ' + KHONG_SCRIPT],
      DON]), 'Security'),

  t('HKG_KL_91', '[security] Ô «Tìm kiếm kết luận» nhập `<script>…</script>` → không chạy, không lỗi', P.concat([LANE_SEC]), TD('KL_91', ' (case không tạo kết luận) · từ khóa `' + XSS2 + '`'),
    S2('KL_91').concat([
      [TIM('`' + XSS2 + '`'), 'Không lỗi; ô tìm hiện nguyên chuỗi; ' + KHONG_SCRIPT + '; ' + SAN + ' (KL_10, KL_153)'],
      DON]), 'Security'),

  t('HKG_KL_92', '[security] Văn bản kết luận: chèn `<img onerror>` qua chế độ Mã HTML → lưu, mở lại không chạy script', PV.concat([PRE_CU, LANE_SEC]), TD('KL_92', ' · văn bản ' + KL('KL_92', 'VB XSS')),
    S2('KL_92').concat([
      MO,
      ['Bấm công cụ Mã HTML → dán `' + XSS + '` vào cuối → bấm lại Mã HTML', KHONG_SCRIPT + '; ảnh lỗi hiện dạng ảnh vỡ hoặc bị lọc bỏ (KL_154)'],
      [LUU_VB(KL('KL_92', 'VB XSS')), 'Lưu được hoặc báo nội dung không hợp lệ (chép)'],
      ['Mở lại văn bản ' + KL('KL_92', 'VB XSS') + ' (nếu đã lưu)', KHONG_SCRIPT],
      DON_VB]), 'Security'),

  t('HKG_KL_93', '[security] thanh_vien phát lại request Tạo kết luận (mẫu của chu_tri) bằng token của mình → 4xx, không thêm kết luận', SEC(), TD('KL_93', ' · mẫu ' + KL('KL_93', 'Mẫu') + ' · nội dung chen ' + KL('KL_93', 'TV chen')),
    S2('KL_93').concat([
      [LAY_MAU('tạo kết luận ' + KL('KL_93', 'Mẫu') + ' theo HKG_KL_11'), 'Request ghi kết luận 2xx; thân request có id phiên ' + PH('KL_93') + ' (R-33)'],
      ['Ở cửa sổ 2 (ẩn danh): ' + BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
      [PHAT_LAI('thanh_vien', '<request tạo kết luận>', 'đổi nội dung thành ' + KL('KL_93', 'TV chen')), KV_403 + ' (ma trận dòng 77). ' + KT_2XX],
      DON]), 'Security'),

  t('HKG_KL_94', '[security] thanh_vien phát lại request Sửa kết luận của chu_tri → 4xx, nội dung giữ nguyên', SEC([PRE_SUA]), TD('KL_94', ' · ' + KL('KL_94', 'KL1') + ' → chu_tri sửa thành ' + KL('KL_94', 'CT sửa') + ' · nội dung chen ' + KL('KL_94', 'TV sửa')),
    S2('KL_94').concat([
      T('KL_94', 'KL1'),
      [LAY_MAU(SUA(KL('KL_94', 'KL1')) + ' → nhập ' + KL('KL_94', 'CT sửa') + ' → bấm lưu'), 'Request sửa 2xx; có id kết luận (R-33)'],
      ['Ở cửa sổ 2 (ẩn danh): ' + BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
      [PHAT_LAI('thanh_vien', '<request sửa kết luận>', 'đổi nội dung thành ' + KL('KL_94', 'TV sửa')), KV_403 + ' (ma trận dòng 78)'],
      ['Cửa sổ chính: ' + F5, 'Dòng vẫn là ' + KL('KL_94', 'CT sửa') + '; thành ' + KL('KL_94', 'TV sửa') + ' → Failed (R-81). ' + KT_2XX],
      DON]), 'Security'),

  t('HKG_KL_95', '[security] thanh_vien phát lại request Xóa kết luận của chu_tri → 4xx, kết luận còn', SEC([PRE_XOA]), TD('KL_95', ' · ' + KL('KL_95', 'KL1') + ' (chu_tri xóa lấy mẫu), ' + KL('KL_95', 'KL2') + ' (đích phát lại)'),
    S2('KL_95').concat([
      T('KL_95', 'KL1'), T('KL_95', 'KL2'),
      [LAY_MAU(XOA(KL('KL_95', 'KL1'))), 'Request xóa 2xx; KL1 mất; chép id KL1 trong request'],
      ['Lấy id của KL2 (F12 › Network: request tải danh sách kết luận, tìm dòng có nội dung ' + KL('KL_95', 'KL2') + ')', 'Có id KL2 (R-33)'],
      ['Ở cửa sổ 2 (ẩn danh): ' + BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
      [PHAT_LAI('thanh_vien', '<request xóa kết luận>', 'thay id KL1 bằng id KL2'), KV_403 + ' (ma trận dòng 79)'],
      ['Cửa sổ chính: ' + F5, 'KL2 còn; KL2 mất → Failed (R-81). ' + KT_2XX],
      DON]), 'Security'),

  t('HKG_KL_96', '[security] ho_tro phát lại request Tạo kết luận → 4xx, không thêm kết luận', SEC(), TD('KL_96', ' · mẫu ' + KL('KL_96', 'Mẫu') + ' · nội dung chen ' + KL('KL_96', 'HT chen')),
    S2('KL_96').concat([
      [LAY_MAU('tạo kết luận ' + KL('KL_96', 'Mẫu') + ' theo HKG_KL_11'), 'Request ghi kết luận 2xx; thân request có id phiên ' + PH('KL_96') + ' (R-33)'],
      ['Ở cửa sổ 2 (ẩn danh): ' + BEARER('ho_tro'), 'Có TOKEN_HO_TRO'],
      [PHAT_LAI('ho_tro', '<request tạo kết luận>', 'đổi nội dung thành ' + KL('KL_96', 'HT chen')), KV_403 + ' (KL_1, ma trận dòng 77). ' + KT_2XX],
      DON]), 'Security'),

  // ───────── UC-12 Bổ sung sau review Jordan W6 ─────────
  t('HKG_KL_97', 'Kết luận cô lập theo phiên: kết luận tạo ở phiên A không hiện ở phiên B', PT, TD('KL_97', ' · phiên B ' + TEN('KL_97', 'Phiên B') + ' Công bố hôm nay (cùng thành phần) · kết luận ' + KL('KL_97', 'A1') + ' chỉ tạo ở phiên A'),
    [[DUNG('KL_97'), OK_CB('KL_97')],
      ['Dựng phiên B Công bố hôm nay (Địa điểm chọn phòng khác phòng của phiên A ở bước 1): ' + CB_NAY('KL_97', ND2_NAY, ' Phiên B').join(' → '), 'Phiên ' + TEN('KL_97', 'Phiên B') + ' ở «Công bố»'],
      [VAO('chu_tri', 'KL_97'), OK_VAO],
      T('KL_97', 'A1'),
      [XN('chu_tri', 'KL_97', ' Phiên B') + ' → «Tham gia phiên họp» (URL có `&join=1`) → ' + MO_TAB, 'Đang ở phòng phiên B (select «Nội dung» hiện tiêu đề phiên B); tab «Kết luận» không có dòng ' + KL('KL_97', 'A1') + '. Có A1 → Failed (kết luận lọt sang phiên khác)'],
      [TIM('`A1`'), 'Danh sách trống, không lỗi; ra A1 → Failed'],
      [VAO_LAI('chu_tri', 'KL_97'), 'Phòng phiên A vẫn có dòng ' + KL('KL_97', 'A1') + ' (đối chứng)'],
      DON + ' — xóa cả phiên A và phiên B'], 'Negative'),

  t('HKG_KL_98', 'thu_ky sửa và xóa kết luận của chính mình → F5 giữ bản sửa, dòng đã xóa mất, dòng đối chứng còn', PT.concat([PRE_SUA, PRE_XOA]), TD('KL_98', ' · thu_ky tạo ' + KL('KL_98', 'TK1') + ' → sửa thành ' + KL('KL_98', 'TK sửa') + ' · ' + KL('KL_98', 'TK2') + ' (xóa)'),
    [[DUNG('KL_98'), OK_CB('KL_98')],
      [VAO('thu_ky', 'KL_98'), 'Panel Điều hành có tab «Kết luận»' + TK_L02],
      T('KL_98', 'TK1'),
      [SUA(KL('KL_98', 'TK1')) + ' → xóa hết, nhập ' + KL('KL_98', 'TK sửa') + ' → bấm lưu', 'Dòng hiện ' + KL('KL_98', 'TK sửa') + ', không còn TK1, không thêm dòng mới (KL_39, ma trận dòng 78)'],
      [F5, 'Vẫn là ' + KL('KL_98', 'TK sửa')],
      T('KL_98', 'TK2'),
      [XOA(KL('KL_98', 'TK2')), 'TK2 mất; ' + KL('KL_98', 'TK sửa') + ' còn (KL_38, ma trận dòng 79)'],
      [F5, 'TK2 không còn; TK sửa còn (đối chứng)'],
      DON], 'Positive'),

  t('HKG_KL_99', 'Cửa sổ 2 (thu_ky, chưa F5) sửa kết luận đã bị chu_tri xóa → báo lỗi hoặc dòng biến mất, không tạo lại, không 5xx', PT.concat([PRE_SUA, PRE_XOA, PRE_TV2, NET]), TD('KL_99', ' · ' + KL('KL_99', 'KL1') + ' (chu_tri xóa), ' + KL('KL_99', 'KL2') + ' (đối chứng) · bản sửa cũ ' + KL('KL_99', 'TK sửa')),
    S2('KL_99').concat([
      T('KL_99', 'KL1'), T('KL_99', 'KL2'),
      [VAO_TK2('KL_99'), 'thu_ky vào phòng, tab «Kết luận» có KL1 và KL2' + TK_L02],
      ['Cửa sổ chính: ' + XOA(KL('KL_99', 'KL1')), 'KL1 mất ở cửa sổ chính; KL2 còn'],
      ['Cửa sổ 2 (không F5): ' + SUA(KL('KL_99', 'KL1')) + ' → nhập ' + KL('KL_99', 'TK sửa') + ' → bấm lưu', 'Báo lỗi (chép nguyên văn) hoặc dòng KL1 biến mất; Network không có phản hồi 5xx; ' + SAN + '. Cửa sổ 2 không có nút sửa trên KL1 (thu_ky không sửa được kết luận của chu_tri — Q-HKG-208) → vế này Blocked, ghi nhận'],
      ['F5 cả hai cửa sổ → mở lại tab «Kết luận»', 'Không có KL1, không có «TK sửa»; KL2 còn. KL1 hoặc «TK sửa» xuất hiện lại → Failed (sửa bản ghi đã xóa làm tạo lại dữ liệu)'],
      DON]), 'Negative'),

  t('HKG_KL_100', 'Cửa sổ 2 (thu_ky, chưa F5) xóa lại kết luận đã bị chu_tri xóa → không lỗi trắng trang, không mất dòng khác', PT.concat([PRE_XOA, PRE_TV2, NET]), TD('KL_100', ' · ' + KL('KL_100', 'KL1') + ' (chu_tri xóa), ' + KL('KL_100', 'KL2') + ' (đối chứng)'),
    S2('KL_100').concat([
      T('KL_100', 'KL1'), T('KL_100', 'KL2'),
      [VAO_TK2('KL_100'), 'thu_ky vào phòng, tab «Kết luận» có KL1 và KL2' + TK_L02],
      ['Cửa sổ chính: ' + XOA(KL('KL_100', 'KL1')), 'KL1 mất ở cửa sổ chính; KL2 còn'],
      ['Cửa sổ 2 (không F5): ' + XOA(KL('KL_100', 'KL1')), 'Không lỗi trắng trang; báo lỗi (chép nguyên văn) hoặc dòng KL1 biến mất; Network không có phản hồi 5xx; ' + SAN + '. Cửa sổ 2 không có nút xóa trên KL1 (Q-HKG-208) → vế này Blocked, ghi nhận'],
      ['F5 cả hai cửa sổ → mở lại tab «Kết luận»', 'KL2 còn ở cả hai cửa sổ; không có KL1; danh sách không mất dòng nào khác'],
      DON]), 'Negative'),

  t('HKG_KL_101', '«Hủy phiên họp» khi chu_tri đang mở tab «Kết luận», rồi chu_tri tạo kết luận → ghi nhận chặn hay không, không 5xx', PT.concat([PRE_TV2, NET]), TD('KL_101', ' · ' + KL('KL_101', 'KL1') + ' (trước khi hủy), ' + KL('KL_101', 'Sau hủy') + ' (sau khi hủy)'),
    S2('KL_101').concat([
      T('KL_101', 'KL1'),
      ['Ở cửa sổ 2 (ẩn danh) đăng nhập `admin_A` → ' + MO_PHIEN + ' → tìm ' + PH('KL_101') + ' → icon «Sửa» → «Hủy phiên họp» → xác nhận', 'Phiên sang trạng thái đã hủy (chép nhãn trạng thái); không hủy được → Blocked, vẫn dọn'],
      ['Cửa sổ chính (không F5): ' + TAO(KL('KL_101', 'Sau hủy')), GHI('Q-HKG-206', 'tạo được hay bị chặn khi phiên đã hủy (chép thông báo)') + '; Network không có phản hồi 5xx'],
      [F5, GN('sau F5 phòng / tab «Kết luận» còn mở không; KL1 và «Sau hủy» còn hiện không')],
      DON]), 'Exploratory'),

  t('HKG_KL_102', '[security] thanh_vien phát lại request lưu / xóa văn bản kết luận bằng token của mình → 4xx, văn bản không đổi', P.concat([PRE_VB, PRE_LUU_VB, LANE_SEC, PRE_TV2, NET]), TD('KL_102', ' · văn bản ' + KL('KL_102', 'VB1') + ' (chu_tri lưu rồi xóa để lấy mẫu), ' + KL('KL_102', 'VB2') + ' (đối chứng / đích phát lại) · tên chen ' + KL('KL_102', 'TV chen VB')),
    S2('KL_102').concat([
      [LAY_MAU(MO_VB + ' → ' + LUU_VB(KL('KL_102', 'VB1'))).replace('vừa ghi kết luận', 'vừa lưu văn bản kết luận'), 'Request lưu văn bản 2xx; VB1 hiện ở tab «Kết luận» (R-33)'],
      LUU('KL_102', 'VB2'),
      [LAY_MAU('ở dòng VB1 bấm nút xóa → xác nhận').replace('vừa ghi kết luận', 'vừa xóa văn bản kết luận'), 'Request xóa 2xx; VB1 mất; chép id VB1 trong request'],
      ['Lấy id của VB2 (F12 › Network: request tải danh sách văn bản, tìm dòng có tên ' + KL('KL_102', 'VB2') + ')', 'Có id VB2 (R-33)'],
      ['Ở cửa sổ 2 (ẩn danh): ' + BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
      [PHAT_LAI('thanh_vien', '<request lưu văn bản>', 'đổi tên thành ' + KL('KL_102', 'TV chen VB')), KV_403 + ' (KL_1, KL_2 — thanh_vien chỉ xem). ' + KT_2XX],
      [PHAT_LAI('thanh_vien', '<request xóa văn bản>', 'thay id VB1 bằng id VB2'), KV_403 + '. ' + KT_2XX],
      ['Cửa sổ chính: ' + F5, 'VB2 còn; không có văn bản ' + KL('KL_102', 'TV chen VB') + '. VB2 mất hoặc có «TV chen VB» → Failed (R-81)'],
      DON_VB]), 'Security'),

  t('HKG_KL_103', 'Văn bản kết luận có chứa các kết luận đã tạo không → ghi nhận', PT.concat([PRE_VB]), TD('KL_103', ' · ' + KL('KL_103', 'KL1') + ', ' + KL('KL_103', 'KL2') + ' (case không lưu văn bản)'),
    S2('KL_103').concat([
      T('KL_103', 'KL1'), T('KL_103', 'KL2'),
      [MO_VB, 'Popup văn bản kết luận mở; ' + SAN],
      ['Đọc phần Nội dung của popup', GHI('Q-HKG-225', 'phần Nội dung có ' + KL('KL_103', 'KL1') + ' và ' + KL('KL_103', 'KL2') + ' không; chép nguyên văn phần Nội dung')],
      HUY_VB,
      DON]), 'Exploratory'),
];

module.exports = CASES;

// QA_CLOSEOUT_20261020: chỉ áp các ID đã được QA chốt, không regenerate.
require('./qa-decisions-20261020').apply(module.exports);
