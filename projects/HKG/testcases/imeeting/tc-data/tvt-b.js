// Sheet «Thư viện tài liệu» — phần B: HKG_TVT_57…111 (UC-06 Tải xuống & Chi tiết · UC-07 Đổi tên · UC-08 Xóa · UC-09 Tìm kiếm ·
// UC-10 Thư viện dùng chung · UC-11 Chia sẻ · UC-12 Đầu nhận liên sheet · UC-13 An toàn thông tin · UC-14 Bổ sung sau review Jordan W6)
// Blueprint w6-bp-tvt.md (Cổng 2 — QA ủy quyền D-30) · nhãn theo khảo sát wave 6 §5.
const W = require('./tvt-chung');
const {
  t, DN, GO, NET, GHI, GN, NHAN_KHAC, LANE_SEC, XSS, TD_MOI, BEARER, LAY_MAU_REQ, PHAT_LAI, KV_403, DON_PHIEN,
  MO_TV, P_TV, VAO_CN, VAO_DC, VE_GOC, TM, TAO_TM, TM_OK, VAO, DUNG,
  F, FT, PDF, DOCX, JPG, TAI, TAI_OK, CHON, TIM, XOA_XN, DOI_TEN, PRE_DUNG, PRE_FX, PRE_HAI, PRE_POP, CT_TV, KO_DL, TD, DON, KHONG_ERR, FX,
} = W;

const PD = P_TV.concat([PRE_DUNG, PRE_FX]);
const PDN = PD.concat([NET]);
const TU = (m, ten) => FT(m, ten);
const DONG_DLG = 'Đóng dialog nếu còn mở (X)';
const AN = (alias) => 'Ở cửa sổ ẩn danh đăng nhập `' + alias + '` → ' + MO_TV;
const DUA_CHUNG = (ten) => CHON(ten) + ' → bấm «Đưa vào thư viện chung» → hoàn tất theo popup (hỏi thư mục đích → chọn gốc «Thư viện dùng chung»)';
const PRE_CHUNG = '- Bước «Đưa vào thư viện chung» dùng thao tác của HKG_TVT_83; không đưa được → case này Blocked, gắn HKG_TVT_83 (R-55)';
const CHIA = (ten, nguoi) => CHON(ten) + ' → bấm «Chia sẻ tài liệu» → chọn người nhận `' + nguoi + '` (tìm theo tên hiển thị) → bấm nút xác nhận của popup';
const PRE_CHIA = '- Bước chia sẻ dùng thao tác của HKG_TVT_92; không chia sẻ được → case này Blocked, gắn HKG_TVT_92 (R-55)';
const TIM_3 = (m) => 'Tìm `' + m + ' <RUN_ID>` ở gốc «Thư viện văn bản», trong «Thư viện cá nhân» và trong «Thư viện dùng chung»';
const PRE_GOC = '- TUYỆT ĐỐI không xác nhận Xóa / Đổi tên hai thư mục gốc «Thư viện cá nhân», «Thư viện dùng chung» — chỉ quan sát nút và dialog, mở ra thì bấm X / Hủy ngay';
const PRE_API = [LANE_SEC, PRE_HAI, NET];
const API = 'POST /api/DocumentLibrary/FileOperations';
const NW = '`' + API + '`';
// Chia sẻ có thể là sao chép: bản ở phía chu_tri phải dọn riêng (D-01)
const DON_CHIA = DON + '. Sau đó cửa sổ `chu_tri`: tìm `<RUN_ID>` như HKG_TVT_93 và duyệt mục chứa tệp được chia sẻ — còn dòng của case → chu_tri xóa (xóa không được → CLEANUP_FAILED, báo QA kèm tên tệp)';

const CASES = [
  // ───────── UC-06 Tải xuống, Chi tiết & Mô tả ─────────
  t('HKG_TVT_57', 'Chọn 1 tệp → «Tải xuống» → tệp về máy đúng tên, đúng kích thước tệp gốc', PDN, TD('TVT_57', ' · tệp ' + F('TVT_57', PDF, 'Tải.pdf')),
    [[DUNG('TVT_57') + ' → ' + TAI(F('TVT_57', PDF, 'Tải.pdf')), TAI_OK(TU('TVT_57', 'Tải.pdf'))],
      [CHON(TU('TVT_57', 'Tải.pdf')) + ' → bấm «Tải xuống»', 'Trình duyệt tải về tệp tên ' + TU('TVT_57', 'Tải.pdf') + '; Network request tải 2xx (ghi tên request)'],
      ['So kích thước tệp tải về với tệp nguồn (Properties của hệ điều hành, đơn vị byte); mở tệp', 'Bằng nhau từng byte; mở được PDF (lệch hoặc hỏng → Failed: mất dữ liệu)'],
      DON], 'Happy path'),

  t('HKG_TVT_58', 'Chọn 2 tệp → «Tải xuống» → ghi nhận một tệp nén hay hai tệp; đủ nội dung', PD, TD('TVT_58', ' · tệp ' + F('TVT_58', PDF, 'A.pdf') + ', ' + F('TVT_58', DOCX, 'B.docx')),
    [[DUNG('TVT_58') + ' → ' + TAI(F('TVT_58', PDF, 'A.pdf')) + ' → ' + TAI(F('TVT_58', DOCX, 'B.docx')), 'Đủ 2 dòng'],
      ['Tick cả 2 dòng → «Tải xuống»', GHI('Q-HKG-215', 'tải về một tệp nén (tên gì) hay hai tệp riêng')],
      ['Giải nén / mở các tệp tải về; so kích thước với tệp nguồn', 'Đủ 2 tệp, kích thước khớp (thiếu tệp → Failed)'],
      DON], 'Positive'),

  t('HKG_TVT_59', 'Chọn 1 thư mục có 2 tệp → «Tải xuống» → ghi nhận dạng tải về; đủ 2 tệp', PD, TD_MOI + ' · thư mục ' + TM('TVT_59', 'TM-Con') + ' trong ' + TM('TVT_59') + ' · tệp ' + F('TVT_59', PDF, 'A.pdf') + ', ' + F('TVT_59', JPG, 'B.jpg'),
    [[DUNG('TVT_59') + ' → ' + TAO_TM(TM('TVT_59', 'TM-Con')) + ' → ' + VAO(TM('TVT_59', 'TM-Con')) + ' → tải lên 2 tệp ở Test Data', 'TM-Con có 2 dòng'],
      ['Lên ' + TM('TVT_59') + ' → ' + CHON(TM('TVT_59', 'TM-Con')) + ' → «Tải xuống»', GHI('Q-HKG-215', 'tải thư mục về dạng gì; không có nút «Tải xuống» khi chọn thư mục → chép, vế này Blocked')],
      ['Nếu có tệp tải về: giải nén', 'Đủ 2 tệp đúng tên, đúng kích thước'],
      DON], 'Positive'),

  t('HKG_TVT_60', 'Nhấp đúp một tệp → ghi nhận mở xem trước, tải về hay không làm gì', PD, TD('TVT_60', ' · tệp ' + F('TVT_60', PDF, 'Xem.pdf')),
    [[DUNG('TVT_60') + ' → ' + TAI(F('TVT_60', PDF, 'Xem.pdf')), TAI_OK(TU('TVT_60', 'Xem.pdf'))],
      ['Nhấp đúp dòng tệp', GHI('Q-HKG-215', 'mở xem trước (popup / tab mới), tải về hay không làm gì'), ],
      ['Đóng cửa sổ xem (nếu có)', 'Quay về lưới, không lỗi'],
      DON], 'Exploratory'),

  t('HKG_TVT_61', '«Chi tiết» khi chọn 1 tệp và khi không chọn dòng → ghi nhận trường hiển thị; cột «Mô tả» nhập ở đâu', PD.concat([PRE_POP('Chi tiết')]), TD('TVT_61', ' · tệp ' + F('TVT_61', PDF, 'Chi tiết.pdf') + ' (100KB)'),
    [[DUNG('TVT_61') + ' → ' + TAI(F('TVT_61', PDF, 'Chi tiết.pdf')), TAI_OK(TU('TVT_61', 'Chi tiết.pdf'))],
      [CHON(TU('TVT_61', 'Chi tiết.pdf')) + ' → bấm «Chi tiết» (không thấy nút khi đã chọn dòng → bỏ chọn rồi bấm)', GHI('Q-HKG-215', 'các trường hiển thị (tên, loại, kích thước, vị trí, ngày tạo / sửa, người tạo)') + '; kích thước hiển thị ~100KB (lệch hẳn, vd 0 KB → Failed); ' + CT_TV],
      ['Đóng popup; bỏ chọn mọi dòng → bấm «Chi tiết»', GHI('Q-HKG-215', 'chi tiết của thư mục đang đứng hay báo cần chọn')],
      ['Tìm chỗ nhập «Mô tả» (popup Chi tiết, dialog Đổi tên, chuột phải)', GHI('Q-HKG-215', 'cột «Mô tả» nhập ở đâu; không tìm thấy → ghi «không tìm thấy chỗ nhập»')],
      DON], 'Exploratory'),

  // ───────── UC-07 Đổi tên ─────────
  t('HKG_TVT_62', 'Đổi tên tệp → dialog điền sẵn tên cũ → tên mới giữ đuôi `.pdf` → lưới đổi tên, F5 vẫn tên mới, tải xuống đúng tên mới', PDN, TD('TVT_62', ' · tệp ' + F('TVT_62', PDF, 'Cũ.pdf') + ' → đổi thành ' + TU('TVT_62', 'Mới.pdf')),
    [[DUNG('TVT_62') + ' → ' + TAI(F('TVT_62', PDF, 'Cũ.pdf')), TAI_OK(TU('TVT_62', 'Cũ.pdf'))],
      [CHON(TU('TVT_62', 'Cũ.pdf')) + ' → bấm «Đổi tên»', 'Dialog đổi tên mở, ô điền sẵn ' + TU('TVT_62', 'Cũ.pdf') + ' (chưa quan sát — ' + NHAN_KHAC + ')'],
      ['Xóa hết ô, nhập ' + TU('TVT_62', 'Mới.pdf') + ' → bấm nút lưu của dialog', 'Dòng đổi thành …Mới.pdf, không còn …Cũ.pdf; Network ' + NW + ' 2xx' + KHONG_ERR + '; thông báo (nếu có) → chép, ' + CT_TV],
      ['Nhấn F5 → vào lại thư mục', 'Vẫn …Mới.pdf'],
      [CHON(TU('TVT_62', 'Mới.pdf')) + ' → «Tải xuống»', 'Tệp tải về tên …Mới.pdf, kích thước như tệp gốc'],
      DON], 'Happy path'),

  t('HKG_TVT_63', 'Đổi tên thư mục có 1 tệp → tên mới ở lưới và cây; vào lại thấy tệp còn nguyên', PD, TD_MOI + ' · thư mục ' + TM('TVT_63', 'Cũ') + ' → ' + TM('TVT_63', 'Mới') + ' · tệp ' + F('TVT_63', PDF, 'Bên trong.pdf'),
    [[VAO_CN + ' → ' + TAO_TM(TM('TVT_63', 'Cũ')) + ' → ' + VAO(TM('TVT_63', 'Cũ')) + ' → ' + TAI(F('TVT_63', PDF, 'Bên trong.pdf')), TAI_OK(TU('TVT_63', 'Bên trong.pdf'))],
      ['Lên «Thư viện cá nhân» → ' + CHON(TM('TVT_63', 'Cũ')) + ' → ' + DOI_TEN(TM('TVT_63', 'Mới')), 'Lưới và cây trái hiện ' + TM('TVT_63', 'Mới') + ', không còn tên cũ'],
      [VAO(TM('TVT_63', 'Mới')), 'Có tệp ' + TU('TVT_63', 'Bên trong.pdf') + ' (mất → Failed: mất dữ liệu)'],
      DON], 'Positive'),

  t('HKG_TVT_64', 'Đổi tên để trống → không đổi; chép chữ báo', PD, TD('TVT_64', ' · tệp ' + F('TVT_64', PDF, 'Giữ tên.pdf')),
    [[DUNG('TVT_64') + ' → ' + TAI(F('TVT_64', PDF, 'Giữ tên.pdf')), TAI_OK(TU('TVT_64', 'Giữ tên.pdf'))],
      [CHON(TU('TVT_64', 'Giữ tên.pdf')) + ' → «Đổi tên» → xóa hết ô → bấm nút lưu', 'Không đổi tên; dialog báo lỗi — chép chữ (Observed ở dialog «Thư mục»: «Tên tệp hoặc thư mục không được để trống.»; chữ khác → chép, không Failed vì khác chữ); ' + CT_TV],
      [DONG_DLG + '; đọc lưới', 'Tệp vẫn tên …Giữ tên.pdf'],
      DON], 'Negative'),

  t('HKG_TVT_65', 'Đổi tên trùng tệp khác cùng thư mục → ghi nhận chặn / tự đổi; không tệp nào biến mất', PD, TD('TVT_65', ' · tệp ' + F('TVT_65', PDF, 'A.pdf') + ', ' + F('TVT_65', 'valid/valid_pdf_1MB.pdf', 'B.pdf')),
    [[DUNG('TVT_65') + ' → ' + TAI(F('TVT_65', PDF, 'A.pdf')) + ' → ' + TAI(F('TVT_65', 'valid/valid_pdf_1MB.pdf', 'B.pdf')), 'Đủ 2 dòng'],
      [CHON(TU('TVT_65', 'B.pdf')) + ' → ' + DOI_TEN(TU('TVT_65', 'A.pdf')), GHI('Q-HKG-213', 'chặn (chép chữ) / tự đổi tên / ghi đè')],
      [DONG_DLG + '; đếm dòng; mỗi dòng «Chi tiết» đọc kích thước', 'Vẫn 2 tệp (100KB và 1MB); còn 1 → Failed: đổi tên làm mất tệp'],
      DON], 'Negative'),

  t('HKG_TVT_66', 'Đổi tên đổi `.pdf` → `.exe`, rồi bỏ đuôi → ghi nhận chặn hay cho (né bộ lọc tải lên)', PD, TD('TVT_66', ' · tệp ' + F('TVT_66', PDF, 'Đuôi.pdf') + ' → `…Đuôi.exe` → `…Đuôi`'),
    [[DUNG('TVT_66') + ' → ' + TAI(F('TVT_66', PDF, 'Đuôi.pdf')), TAI_OK(TU('TVT_66', 'Đuôi.pdf'))],
      [CHON(TU('TVT_66', 'Đuôi.pdf')) + ' → ' + DOI_TEN(TU('TVT_66', 'Đuôi.exe')), GHI('Q-HKG-213', 'đổi đuôi sang `.exe` (loại bị chặn khi tải lên — HKG_TVT_44) bị chặn hay cho')],
      ['Chọn dòng tệp (tên hiện tại) → ' + DOI_TEN(TU('TVT_66', 'Đuôi')), GHI('Q-HKG-213', 'bỏ đuôi bị chặn hay cho')],
      ['Nếu đổi được: chọn dòng → «Tải xuống»', 'Chép tên và đuôi tệp tải về'],
      DON], 'Negative'),

  t('HKG_TVT_67', 'Mở «Đổi tên» rồi giữ nguyên tên → lưu → không báo trùng với chính nó, không lỗi', PD, TD('TVT_67', ' · tệp ' + F('TVT_67', PDF, 'Nguyên.pdf')),
    [[DUNG('TVT_67') + ' → ' + TAI(F('TVT_67', PDF, 'Nguyên.pdf')), TAI_OK(TU('TVT_67', 'Nguyên.pdf'))],
      [CHON(TU('TVT_67', 'Nguyên.pdf')) + ' → «Đổi tên» → không sửa ô → bấm nút lưu', '[ASSUMPTION — error guessing] Không báo «đã tồn tại», không 5xx; dialog đóng hoặc báo không có thay đổi — chép'],
      ['Đọc lưới', 'Vẫn 1 dòng …Nguyên.pdf'],
      DON], 'Negative'),

  t('HKG_TVT_68', 'Chọn dòng gốc «Thư viện cá nhân» / «Thư viện dùng chung» → ghi nhận «Đổi tên», «Xóa» có hiện không; không xác nhận', P_TV.concat([PRE_GOC]), KO_DL,
    [['Đứng ở gốc «Thư viện văn bản»; tick dòng «Thư viện cá nhân»; đọc thanh công cụ', GHI('Q-HKG-216', 'có «Đổi tên», «Xóa» khi chọn thư mục gốc không')],
      ['Nếu có «Xóa»: bấm → đọc hộp xác nhận → bấm Hủy / X (KHÔNG xác nhận)', GHI('Q-HKG-216', 'chặn ngay hay hiện hộp xác nhận xóa thư mục gốc')],
      ['Nếu có «Đổi tên»: bấm → đọc dialog → bấm X (KHÔNG lưu)', GN('dialog đổi tên thư mục gốc có mở không')],
      ['Bỏ tick; tick dòng «Thư viện dùng chung»; làm lại bước 1–3', 'Chép tương tự'],
      ['Bỏ tick; «Làm mới»', 'Hai dòng gốc vẫn đúng tên, đúng thời gian như trước']], 'Negative'),

  // ───────── UC-08 Xóa ─────────
  t('HKG_TVT_69', 'Xóa 1 tệp → hộp xác nhận nêu đúng tên → xác nhận → tệp mất; F5 và tìm lại vẫn không có; tệp khác còn', PDN, TD('TVT_69', ' · tệp ' + F('TVT_69', PDF, 'Xóa.pdf') + ', ' + F('TVT_69', DOCX, 'Giữ.docx')),
    [[DUNG('TVT_69') + ' → ' + TAI(F('TVT_69', PDF, 'Xóa.pdf')) + ' → ' + TAI(F('TVT_69', DOCX, 'Giữ.docx')), 'Đủ 2 dòng'],
      [CHON(TU('TVT_69', 'Xóa.pdf')) + ' → bấm «Xóa»', 'Hộp xác nhận nêu đúng tên …Xóa.pdf (chưa quan sát — chép tiêu đề, câu hỏi, nút); ' + CT_TV],
      ['Bấm nút xác nhận', 'Dòng …Xóa.pdf mất, …Giữ.docx còn; Network ' + NW + ' 2xx' + KHONG_ERR + '; thông báo (nếu có) → chép'],
      ['Nhấn F5 → vào lại thư mục → ' + TIM('`TVT_69 <RUN_ID> Xóa`'), '«Không có kết quả»'],
      ['Tìm mục / cờ «đã xóa», «Thùng rác» trên màn', GHI('Q-HKG-214', 'có thùng rác / khôi phục không')],
      DON], 'Happy path'),

  t('HKG_TVT_70', 'Hộp xác nhận xóa → Hủy → tệp còn', PD, TD('TVT_70', ' · tệp ' + F('TVT_70', PDF, 'Còn.pdf')),
    [[DUNG('TVT_70') + ' → ' + TAI(F('TVT_70', PDF, 'Còn.pdf')), TAI_OK(TU('TVT_70', 'Còn.pdf'))],
      [CHON(TU('TVT_70', 'Còn.pdf')) + ' → «Xóa» → bấm Hủy (hoặc X) ở hộp xác nhận', 'Hộp đóng; tệp còn'],
      ['Bấm «Làm mới»', 'Tệp vẫn còn'],
      DON], 'Negative'),

  t('HKG_TVT_71', 'Chọn 2 tệp → «Xóa» → xác nhận → cả 2 mất, tệp không chọn còn', PD, TD('TVT_71', ' · tệp ' + F('TVT_71', PDF, 'A.pdf') + ', ' + F('TVT_71', DOCX, 'B.docx') + ', ' + F('TVT_71', JPG, 'C.jpg')),
    [[DUNG('TVT_71') + ' → tải lên 3 tệp ở Test Data', 'Đủ 3 dòng'],
      ['Tick …A.pdf và …B.docx → ' + XOA_XN, 'A, B mất; C còn; hộp xác nhận nêu 2 tệp hoặc số lượng — chép'],
      ['Bấm «Làm mới»', 'Chỉ còn …C.jpg'],
      DON], 'Positive'),

  t('HKG_TVT_72', 'Xóa thư mục rỗng → mất ở lưới và cây', PD, TD('TVT_72'),
    [[VAO_CN + ' → ' + TAO_TM(TM('TVT_72')), TM_OK(TM('TVT_72'))],
      [CHON(TM('TVT_72')) + ' → ' + XOA_XN, 'Dòng mất ở lưới và cây trái'],
      ['Nhấn F5 → ' + VAO_CN, 'Vẫn không có'],
      DON], 'Positive'),

  t('HKG_TVT_73', 'Xóa thư mục có tệp → ghi nhận chặn / cảnh báo / xóa cả nội dung', PD, TD('TVT_73', ' · tệp ' + F('TVT_73', PDF, 'Bên trong.pdf')),
    [[DUNG('TVT_73') + ' → ' + TAI(F('TVT_73', PDF, 'Bên trong.pdf')), TAI_OK(TU('TVT_73', 'Bên trong.pdf'))],
      ['Lên «Thư viện cá nhân» → ' + CHON(TM('TVT_73')) + ' → bấm «Xóa»', GHI('Q-HKG-214', 'chặn / hộp xác nhận cảnh báo có nội dung / xóa luôn — chép chữ')],
      ['Nếu có nút xác nhận: bấm → ' + TIM('`TVT_73 <RUN_ID>`'), GHI('Q-HKG-214', 'tệp bên trong mất theo hay còn ở đâu')],
      DON], 'Negative'),

  t('HKG_TVT_74', 'Tab A xóa tệp; tab B chưa làm mới chọn tệp đó → «Tải xuống» / «Đổi tên» → báo lỗi rõ, không tái tạo tệp', PD.concat(['- Hai tab cùng `admin_A`']), TD('TVT_74', ' · tệp ' + F('TVT_74', PDF, 'Hai tab.pdf')),
    [[DUNG('TVT_74') + ' → ' + TAI(F('TVT_74', PDF, 'Hai tab.pdf')), TAI_OK(TU('TVT_74', 'Hai tab.pdf'))],
      ['Mở tab B cùng URL → vào ' + TM('TVT_74'), 'Tab B thấy tệp'],
      ['Tab A: ' + CHON(TU('TVT_74', 'Hai tab.pdf')) + ' → ' + XOA_XN, 'Tệp mất ở tab A'],
      ['Tab B (không làm mới): chọn tệp → «Tải xuống»', 'Thông báo ở tab B — chép nguyên văn (Q-HKG-81)'],
      ['Tab B: chọn tệp → ' + DOI_TEN(TU('TVT_74', 'Hồi sinh.pdf')), 'Báo lỗi hoặc bị chặn — chép; tab B báo đổi tên thành công → ghi nhận, chấm ở bước 6'],
      ['Tab B bấm «Làm mới»', 'Không có …Hai tab.pdf hay …Hồi sinh.pdf (có → Failed: thao tác trên tệp đã xóa tạo lại tệp)'],
      DON], 'Negative'),

  // ───────── UC-09 Tìm kiếm ─────────
  t('HKG_TVT_75', 'Trong thư mục QA gõ tên đầy đủ một tệp + Enter → chỉ dòng đó, có cột «Đường dẫn» chỉ đúng thư mục', PD, TD('TVT_75', ' · tệp ' + F('TVT_75', PDF, 'Tìm A.pdf') + ', ' + F('TVT_75', DOCX, 'Tìm B.docx')),
    [[DUNG('TVT_75') + ' → ' + TAI(F('TVT_75', PDF, 'Tìm A.pdf')) + ' → ' + TAI(F('TVT_75', DOCX, 'Tìm B.docx')), 'Đủ 2 dòng'],
      [TIM(TU('TVT_75', 'Tìm A.pdf')), 'Đúng 1 dòng …Tìm A.pdf; có cột «Đường dẫn» (Observed ở màn kết quả) chỉ tới ' + TM('TVT_75') + ' — chép nguyên văn'],
      ['Xóa từ khóa → Enter', 'Lưới về 2 dòng của thư mục'],
      DON], 'Happy path'),

  t('HKG_TVT_76', 'Đứng ở gốc «Thư viện văn bản» tìm `<RUN_ID>` → ghi nhận có ra tệp trong thư mục cấp 2 không (phạm vi tìm)', PD, TD_MOI + ' · thư mục ' + TM('TVT_76', 'TM-A') + ' › ' + TM('TVT_76', 'TM-B') + ' · tệp ' + F('TVT_76', PDF, 'Sâu.pdf') + ' trong TM-B',
    [[DUNG('TVT_76', 'TM-A') + ' → ' + TAO_TM(TM('TVT_76', 'TM-B')) + ' → ' + VAO(TM('TVT_76', 'TM-B')) + ' → ' + TAI(F('TVT_76', PDF, 'Sâu.pdf')), TAI_OK(TU('TVT_76', 'Sâu.pdf'))],
      [VE_GOC + ' → ' + TIM('`TVT_76 <RUN_ID>`'), GHI('Q-HKG-217', 'từ gốc có ra …Sâu.pdf, TM-A, TM-B không; chép các dòng và cột «Đường dẫn»')],
      ['Xóa từ khóa; ' + VAO_CN + ' → ' + TIM('`TVT_76 <RUN_ID>`'), GHI('Q-HKG-217', 'từ Thư viện cá nhân có tìm sâu vào thư mục con không')],
      DON], 'Positive'),

  t('HKG_TVT_77', 'Từ khóa không tồn tại → «Không có kết quả» / «Thử với từ khóa khác»; xóa từ khóa → lưới về như cũ', P_TV, KO_DL,
    [[VAO_CN + '; ghi số dòng', 'Chép'],
      [TIM('`QA-KHONG-TON-TAI-<RUN_ID>`'), '«Không có kết quả» và «Thử với từ khóa khác», có cột «Đường dẫn» (Observed); ' + CT_TV],
      ['Xóa từ khóa → Enter', 'Lưới về nội dung «Thư viện cá nhân», số dòng như bước 1; không có dữ liệu để dọn']], 'Negative'),

  t('HKG_TVT_78', 'Tìm chữ thường / không dấu với tên có dấu → ghi nhận', PD, TD('TVT_78', ' · tệp ' + F('TVT_78', PDF, 'Biên Bản Họp.pdf')),
    [[DUNG('TVT_78') + ' → ' + TAI(F('TVT_78', PDF, 'Biên Bản Họp.pdf')), TAI_OK(TU('TVT_78', 'Biên Bản Họp.pdf'))],
      [TIM('`tvt_78 <RUN_ID> biên bản họp`'), GHI('Q-HKG-76', 'chữ thường có ra tệp không')],
      [TIM('`TVT_78 <RUN_ID> Bien Ban Hop`'), GHI('Q-HKG-76', 'không dấu có ra tệp không')],
      DON], 'Positive'),

  t('HKG_TVT_79', 'Từ khóa «%», «_», «</td>» → không lỗi, chữ hiện dạng text, không trả mọi tệp', PD, TD('TVT_79', ' · tệp ' + F('TVT_79', PDF, 'Thường.pdf') + ', ' + F('TVT_79', PDF, 'ab_cd.pdf') + ', ' + F('TVT_79', PDF, 'abXcd.pdf')),
    [[DUNG('TVT_79') + ' → ' + TAI(F('TVT_79', PDF, 'Thường.pdf')) + ' → ' + TAI(F('TVT_79', PDF, 'ab_cd.pdf')) + ' → ' + TAI(F('TVT_79', PDF, 'abXcd.pdf')), 'Đủ 3 dòng đúng tên'],
      [TIM('`%`'), 'Không 5xx; không trả ra …Thường.pdf (tên không có «%») — trả ra → ghi nhận ký tự đại diện SQL, ' + GHI('Q-HKG-217', 'kết quả')],
      [TIM('`ab_cd`'), 'Ra …ab_cd.pdf; ra cả …abXcd.pdf → ghi nhận «_» là ký tự đại diện (Q-HKG-217 (c)); không 5xx'],
      [TIM('`</td>`'), 'Lưới không vỡ bố cục; ô tìm vẫn hiện nguyên văn `</td>` (Q-HKG-135)'],
      DON], 'Negative'),

  t('HKG_TVT_80', 'Từ khóa «*» và «?» → ghi nhận là ký tự đại diện hay chữ thường', PD, TD('TVT_80', ' · tệp ' + F('TVT_80', PDF, 'Sao1.pdf') + ', ' + F('TVT_80', DOCX, 'Sao2.docx')),
    [[DUNG('TVT_80') + ' → tải lên 2 tệp ở Test Data', 'Đủ 2 dòng'],
      [TIM('`TVT_80 <RUN_ID> Sao*`'), GHI('Q-HKG-217', '«*» là ký tự đại diện (ra 2 dòng) hay chữ thường (0 dòng)')],
      [TIM('`TVT_80 <RUN_ID> Sao?.pdf`'), GHI('Q-HKG-217', '«?» là ký tự đại diện hay chữ thường')],
      DON], 'Exploratory'),

  t('HKG_TVT_81', 'Nhấp đúp dòng kết quả tìm kiếm (thư mục / tệp) → ghi nhận đi tới thư mục chứa hay mở tệp', PD, TD_MOI + ' · thư mục ' + TM('TVT_81', 'TM-A') + ' › ' + TM('TVT_81', 'TM-B') + ' · tệp ' + F('TVT_81', PDF, 'Kết quả.pdf') + ' trong TM-B',
    [[DUNG('TVT_81', 'TM-A') + ' → ' + TAO_TM(TM('TVT_81', 'TM-B')) + ' → ' + VAO(TM('TVT_81', 'TM-B')) + ' → ' + TAI(F('TVT_81', PDF, 'Kết quả.pdf')), TAI_OK(TU('TVT_81', 'Kết quả.pdf'))],
      ['Lên TM-A → ' + TIM('`TVT_81 <RUN_ID> TM-B`') + ' → nhấp đúp dòng kết quả TM-B', GHI('Q-HKG-217', 'đi vào TM-B hay không làm gì')],
      [TIM('`TVT_81 <RUN_ID> Kết quả`') + ' → nhấp đúp dòng tệp', GHI('Q-HKG-217', 'mở tệp / tải về / tới thư mục chứa')],
      DON], 'Exploratory'),

  t('HKG_TVT_82', '«Làm mới» khi đang có từ khóa, và sau khi tab khác tạo thư mục → ghi nhận giữ từ khóa; thư mục mới hiện ra', PD.concat(['- Hai tab cùng `admin_A`']), TD('TVT_82', ' · tệp ' + F('TVT_82', PDF, 'Làm mới.pdf') + ' · thư mục ' + TM('TVT_82', 'Tab2')),
    [[DUNG('TVT_82') + ' → ' + TAI(F('TVT_82', PDF, 'Làm mới.pdf')), TAI_OK(TU('TVT_82', 'Làm mới.pdf'))],
      [TIM(TU('TVT_82', 'Làm mới.pdf')) + ' → bấm «Làm mới»', GHI('Q-HKG-55', 'giữ từ khóa và kết quả hay về lưới thường')],
      ['Tab 2 cùng URL → vào ' + TM('TVT_82') + ' → ' + TAO_TM(TM('TVT_82', 'Tab2')), TM_OK(TM('TVT_82', 'Tab2'))],
      ['Tab 1: xóa từ khóa → bấm «Làm mới»', 'Có dòng ' + TM('TVT_82', 'Tab2') + ' (không có → Failed: «Làm mới» không tải dữ liệu mới)'],
      DON], 'Positive'),

  // ───────── UC-10 Thư viện dùng chung — Đưa vào, Duyệt, Hủy duyệt ─────────
  t('HKG_TVT_83', 'admin_A chọn tệp cá nhân → «Đưa vào thư viện chung» → ghi nhận popup, nơi tệp xuất hiện ở «Thư viện dùng chung», tệp gốc còn không', PDN.concat([PRE_POP('Đưa vào thư viện chung')]), TD('TVT_83', ' · tệp ' + F('TVT_83', PDF, 'Chung.pdf')),
    [[DUNG('TVT_83') + ' → ' + TAI(F('TVT_83', PDF, 'Chung.pdf')), TAI_OK(TU('TVT_83', 'Chung.pdf'))],
      [CHON(TU('TVT_83', 'Chung.pdf')) + ' → bấm «Đưa vào thư viện chung»', 'Popup mở (chép tiêu đề, trường, nút) hoặc thực hiện ngay — chép'],
      ['Hoàn tất theo popup (hỏi thư mục đích → chọn gốc «Thư viện dùng chung»)', 'Thông báo — chép, ' + CT_TV + '; Network ' + NW + ' 2xx' + KHONG_ERR + '; không 5xx'],
      ['Đọc lưới thư mục case', GHI('Q-HKG-210', 'tệp gốc còn ở Thư viện cá nhân (sao chép) hay mất (di chuyển)')],
      [VE_GOC + ' → ' + VAO_DC + ' → ' + TIM('`TVT_83 <RUN_ID>`'), GHI('Q-HKG-210', 'tệp hiện ở đâu trong dùng chung, có nhãn trạng thái («chờ duyệt»…) không')],
      DON], 'Happy path'),

  t('HKG_TVT_84', 'chu_tri mở «Thư viện dùng chung» sau khi admin_A đưa tệp vào → ghi nhận thấy tệp ngay hay chỉ sau khi duyệt', PD.concat([PRE_CHUNG, PRE_HAI]), TD('TVT_84', ' · tệp ' + F('TVT_84', PDF, 'Chờ duyệt.pdf')),
    [[DUNG('TVT_84') + ' → ' + TAI(F('TVT_84', PDF, 'Chờ duyệt.pdf')), TAI_OK(TU('TVT_84', 'Chờ duyệt.pdf'))],
      [DUA_CHUNG(TU('TVT_84', 'Chờ duyệt.pdf')), 'Thông báo thành công — chép'],
      [AN('chu_tri') + ' → ' + VAO_DC + ' → ' + TIM('`TVT_84 <RUN_ID>`'), GHI('Q-HKG-210', 'chu_tri thấy tệp chưa duyệt không') + ' (Q-HKG-211)'],
      DON], 'Positive'),

  t('HKG_TVT_85', 'admin_A chọn tệp vừa đưa vào → «Duyệt» → ghi nhận popup, trạng thái hiển thị, chu_tri thấy tệp sau duyệt', PD.concat([PRE_CHUNG, PRE_HAI, PRE_POP('Duyệt')]), TD('TVT_85', ' · tệp ' + F('TVT_85', PDF, 'Duyệt.pdf')),
    [[DUNG('TVT_85') + ' → ' + TAI(F('TVT_85', PDF, 'Duyệt.pdf')) + ' → ' + DUA_CHUNG(TU('TVT_85', 'Duyệt.pdf')), 'Tệp đã đưa vào dùng chung'],
      [VE_GOC + ' → ' + VAO_DC + ' → ' + TIM('`TVT_85 <RUN_ID>`') + ' → chọn dòng tệp → bấm «Duyệt»', GHI('Q-HKG-210', 'popup, thông báo, nhãn trạng thái sau duyệt') + '; ' + CT_TV],
      [AN('chu_tri') + ' → ' + VAO_DC + ' → ' + TIM('`TVT_85 <RUN_ID>`'), GHI('Q-HKG-210', 'chu_tri thấy tệp sau duyệt không')],
      DON], 'Positive'),

  t('HKG_TVT_86', 'Tệp đã duyệt → «Hủy duyệt» → ghi nhận trạng thái, tệp còn ở dùng chung không', PD.concat([PRE_CHUNG, '- Bước «Duyệt» dùng thao tác của HKG_TVT_85; «Duyệt» không có tác dụng quan sát được → vế «Hủy duyệt» Blocked']), TD('TVT_86', ' · tệp ' + F('TVT_86', PDF, 'Hủy duyệt.pdf')),
    [[DUNG('TVT_86') + ' → ' + TAI(F('TVT_86', PDF, 'Hủy duyệt.pdf')) + ' → ' + DUA_CHUNG(TU('TVT_86', 'Hủy duyệt.pdf')), 'Tệp đã đưa vào dùng chung'],
      [VE_GOC + ' → ' + VAO_DC + ' → ' + TIM('`TVT_86 <RUN_ID>`') + ' → chọn tệp → «Duyệt»', 'Duyệt xong (như HKG_TVT_85)'],
      ['Chọn tệp → bấm «Hủy duyệt»', GHI('Q-HKG-210', 'thông báo, nhãn trạng thái sau hủy duyệt') + '; ' + CT_TV],
      ['Đọc lại Thư viện dùng chung và thư mục case ở Thư viện cá nhân', GHI('Q-HKG-210', 'tệp sau hủy duyệt còn ở dùng chung, về cá nhân hay mất')],
      DON], 'Positive'),

  t('HKG_TVT_87', '«Duyệt» / «Hủy duyệt» với tệp còn ở Thư viện cá nhân (chưa đưa vào chung) → ghi nhận báo gì', PD, TD('TVT_87', ' · tệp ' + F('TVT_87', PDF, 'Cá nhân.pdf')),
    [[DUNG('TVT_87') + ' → ' + TAI(F('TVT_87', PDF, 'Cá nhân.pdf')), TAI_OK(TU('TVT_87', 'Cá nhân.pdf'))],
      [CHON(TU('TVT_87', 'Cá nhân.pdf')) + ' → bấm «Duyệt»', GHI('Q-HKG-210', 'báo gì (chặn / không làm gì / duyệt được)')],
      ['Chọn tệp → bấm «Hủy duyệt»', GHI('Q-HKG-210', 'báo gì')],
      [VE_GOC + ' → ' + VAO_DC + ' → ' + TIM('`TVT_87 <RUN_ID>`'), 'Chép tệp có tự xuất hiện ở dùng chung không'],
      DON], 'Negative'),

  t('HKG_TVT_88', 'thanh_vien bấm «Duyệt» tệp admin_A vừa đưa vào dùng chung → ghi nhận được duyệt hay bị chặn', PD.concat([PRE_CHUNG, PRE_HAI]), TD('TVT_88', ' · tệp ' + F('TVT_88', PDF, 'Người khác duyệt.pdf')),
    [[DUNG('TVT_88') + ' → ' + TAI(F('TVT_88', PDF, 'Người khác duyệt.pdf')) + ' → ' + DUA_CHUNG(TU('TVT_88', 'Người khác duyệt.pdf')), 'Tệp đã đưa vào dùng chung'],
      [AN('thanh_vien') + ' → ' + VAO_DC + ' → ' + TIM('`TVT_88 <RUN_ID>`'), 'Chép thấy tệp không (không thấy → vế sau Blocked)'],
      ['Cửa sổ thanh_vien: chọn tệp → bấm «Duyệt»', GHI('Q-HKG-210', 'thanh_vien duyệt được hay bị chặn, chữ báo (FAIL tiềm năng KS §7 #4)')],
      ['Cửa sổ admin_A: «Làm mới» dùng chung, đọc trạng thái tệp', 'Chép trạng thái'],
      DON], 'Negative'),

  t('HKG_TVT_89', 'admin_A tạo thư mục và tải lên trực tiếp trong «Thư viện dùng chung» → ghi nhận được hay chặn', P_TV.concat([PRE_FX]), TD_MOI + ' · thư mục ' + TM('TVT_89', 'Chung') + ' trong Thư viện dùng chung · tệp ' + F('TVT_89', PDF, 'Trực tiếp.pdf'),
    [[VAO_DC + ' → ' + TAO_TM(TM('TVT_89', 'Chung')), GHI('Q-HKG-211', 'admin_A tạo thư mục trực tiếp ở dùng chung được không')],
      ['Nếu tạo được: ' + VAO(TM('TVT_89', 'Chung')) + ' → ' + TAI(F('TVT_89', PDF, 'Trực tiếp.pdf')), GHI('Q-HKG-211', 'tải lên trực tiếp được không; tệp có cần duyệt')],
      ['Không tạo được thư mục: ở gốc «Thư viện dùng chung» ' + TAI(F('TVT_89', PDF, 'Trực tiếp.pdf')), GHI('Q-HKG-211', 'tải lên ở gốc dùng chung được không')],
      DON], 'Exploratory'),

  t('HKG_TVT_90', 'thanh_vien tạo thư mục và tải lên trực tiếp trong «Thư viện dùng chung» → ghi nhận được hay chặn', [DN('thanh_vien'), '- ' + MO_TV, GO, PRE_FX], TD_MOI + ' · thư mục ' + TM('TVT_90', 'Chung') + ' trong Thư viện dùng chung · tệp ' + F('TVT_90', PDF, 'Cán bộ.pdf'),
    [[VAO_DC + ' → ' + TAO_TM(TM('TVT_90', 'Chung')), GHI('Q-HKG-211', 'thanh_vien tạo thư mục trực tiếp ở dùng chung được không')],
      ['Nếu tạo được: ' + VAO(TM('TVT_90', 'Chung')) + ' → ' + TAI(F('TVT_90', PDF, 'Cán bộ.pdf')) + '; không tạo được: tải lên ở gốc dùng chung', GHI('Q-HKG-211', 'thanh_vien tải lên trực tiếp được không')],
      ['Đăng xuất; đăng nhập `admin_A` → ' + VAO_DC + ' → ' + TIM('`TVT_90 <RUN_ID>`'), 'Chép admin_A có thấy dữ liệu thanh_vien vừa tạo không'],
      DON], 'Exploratory'),

  t('HKG_TVT_91', 'thanh_vien chọn tệp admin_A ở «Thư viện dùng chung» → «Đổi tên» / «Xóa» → ghi nhận được hay chặn; tệp còn nguyên với admin_A', PD.concat([PRE_CHUNG, PRE_HAI]), TD('TVT_91', ' · tệp ' + F('TVT_91', PDF, 'Của admin.pdf')),
    [[DUNG('TVT_91') + ' → ' + TAI(F('TVT_91', PDF, 'Của admin.pdf')) + ' → ' + DUA_CHUNG(TU('TVT_91', 'Của admin.pdf')), 'Tệp đã đưa vào dùng chung'],
      [AN('thanh_vien') + ' → ' + VAO_DC + ' → ' + TIM('`TVT_91 <RUN_ID>`') + ' → chọn tệp → ' + DOI_TEN(TU('TVT_91', 'Bị đổi.pdf')), GHI('Q-HKG-211', 'thanh_vien đổi tên tệp người khác ở dùng chung được không')],
      ['Cửa sổ thanh_vien: chọn tệp (tên hiện tại) → ' + XOA_XN, GHI('Q-HKG-211', 'thanh_vien xóa tệp người khác được không')],
      ['Cửa sổ admin_A: «Làm mới» dùng chung và thư mục case', 'Chép tệp còn / mất / đổi tên ở từng nơi'],
      DON], 'Negative'),

  // ───────── UC-11 Chia sẻ tài liệu ─────────
  t('HKG_TVT_92', 'admin_A chọn tệp → «Chia sẻ tài liệu» → ghi nhận control popup; xác nhận khi chưa chọn người nhận → ghi nhận; chia sẻ cho chu_tri', PDN.concat([PRE_POP('Chia sẻ tài liệu')]), TD('TVT_92', ' · tệp ' + F('TVT_92', PDF, 'Chia sẻ.pdf') + ' · người nhận `chu_tri`'),
    [[DUNG('TVT_92') + ' → ' + TAI(F('TVT_92', PDF, 'Chia sẻ.pdf')), TAI_OK(TU('TVT_92', 'Chia sẻ.pdf'))],
      [CHON(TU('TVT_92', 'Chia sẻ.pdf')) + ' → bấm «Chia sẻ tài liệu»', 'Popup mở — chép tiêu đề, trường (người dùng / đơn vị, quyền), nút; ' + CT_TV],
      ['Không chọn người nhận → bấm nút xác nhận', GHI('Q-HKG-218', 'chặn hay báo gì khi chưa chọn người nhận')],
      ['Chọn người nhận `chu_tri` (tìm theo tên hiển thị) → bấm nút xác nhận', 'Thông báo — chép; Network 2xx' + KHONG_ERR + '; không 5xx'],
      DON_CHIA], 'Happy path'),

  t('HKG_TVT_93', 'chu_tri (người nhận) mở Thư viện tài liệu → ghi nhận tệp hiện ở đâu; tải xuống về đúng nội dung', PD.concat([PRE_CHIA, PRE_HAI]), TD('TVT_93', ' · tệp ' + F('TVT_93', PDF, 'Nhận.pdf')),
    [[DUNG('TVT_93') + ' → ' + TAI(F('TVT_93', PDF, 'Nhận.pdf')) + ' → ' + CHIA(TU('TVT_93', 'Nhận.pdf'), 'chu_tri'), 'Chia sẻ thành công'],
      [AN('chu_tri') + '; ' + TIM_3('TVT_93'), GHI('Q-HKG-218', 'tệp hiện ở đâu (Thư viện cá nhân, dùng chung, mục «Được chia sẻ»…); không thấy ở đâu → vế sau Blocked')],
      ['Cửa sổ chu_tri: chọn tệp → «Tải xuống»; so kích thước với tệp nguồn', 'Đúng tên, kích thước bằng tệp nguồn (khác → Failed)'],
      DON_CHIA], 'Positive'),

  t('HKG_TVT_94', 'thanh_vien (không được chia sẻ) → không thấy tệp ở mọi thư mục, tìm `<RUN_ID>` không ra', PD.concat([PRE_CHIA, PRE_HAI, '- HKG_TVT_93 PASS cùng build (chu_tri thấy được tệp được chia sẻ); chưa PASS → case này Blocked']), TD('TVT_94', ' · tệp ' + F('TVT_94', PDF, 'Không cho.pdf') + ' chia sẻ cho `chu_tri`'),
    [[DUNG('TVT_94') + ' → ' + TAI(F('TVT_94', PDF, 'Không cho.pdf')) + ' → ' + CHIA(TU('TVT_94', 'Không cho.pdf'), 'chu_tri'), 'Chia sẻ thành công'],
      [AN('thanh_vien') + '; ' + TIM_3('TVT_94'), '«Không có kết quả» ở cả 3 nơi (thấy tệp → Failed: lộ tài liệu cho người không được chia sẻ)'],
      DON_CHIA], 'Negative'),

  t('HKG_TVT_95', 'chu_tri thử «Đổi tên» / «Xóa» tệp được chia sẻ → ghi nhận được hay chặn; tệp gốc của admin_A còn không', PD.concat([PRE_CHIA, PRE_HAI]), TD('TVT_95', ' · tệp ' + F('TVT_95', PDF, 'Quyền nhận.pdf')),
    [[DUNG('TVT_95') + ' → ' + TAI(F('TVT_95', PDF, 'Quyền nhận.pdf')) + ' → ' + CHIA(TU('TVT_95', 'Quyền nhận.pdf'), 'chu_tri'), 'Chia sẻ thành công'],
      [AN('chu_tri') + '; tìm tệp như HKG_TVT_93 → chọn → ' + DOI_TEN(TU('TVT_95', 'Người nhận đổi.pdf')), GHI('Q-HKG-218', 'người nhận đổi tên được không')],
      ['Cửa sổ chu_tri: chọn tệp → ' + XOA_XN, GHI('Q-HKG-218', 'người nhận xóa được không; xóa bản của mình hay bản gốc')],
      ['Cửa sổ admin_A: «Làm mới» thư mục case', 'Chép tệp gốc còn / đổi tên / mất (chưa chấm tới khi Q-HKG-218 chốt quyền người nhận)'],
      DON_CHIA], 'Negative'),

  t('HKG_TVT_96', 'admin_A tìm đường thu hồi / bỏ chia sẻ → có thì thu hồi, chu_tri không còn thấy; không có → ghi nhận', PD.concat([PRE_CHIA, PRE_HAI]), TD('TVT_96', ' · tệp ' + F('TVT_96', PDF, 'Thu hồi.pdf')),
    [[DUNG('TVT_96') + ' → ' + TAI(F('TVT_96', PDF, 'Thu hồi.pdf')) + ' → ' + CHIA(TU('TVT_96', 'Thu hồi.pdf'), 'chu_tri'), 'Chia sẻ thành công'],
      [AN('chu_tri') + '; tìm như HKG_TVT_93', 'Thấy …Thu hồi.pdf (không thấy → case Blocked: chưa dựng được trạng thái đã chia sẻ)'],
      ['Cửa sổ admin_A: ' + CHON(TU('TVT_96', 'Thu hồi.pdf')) + ' → «Chia sẻ tài liệu» → tìm cách bỏ `chu_tri`', GHI('Q-HKG-218', 'có thu hồi chia sẻ không, ở đâu')],
      ['Nếu thu hồi được: ' + AN('chu_tri') + '; ' + TIM_3('TVT_96'), '«Không có kết quả» (còn thấy → Failed: thu hồi không có tác dụng)'],
      ['Không có thu hồi: cửa sổ admin_A chọn …Thu hồi.pdf → «Xóa» → xác nhận; rồi cửa sổ chu_tri tìm như HKG_TVT_93', GHI('Q-HKG-214', 'bản chu_tri thấy mất theo hay còn')],
      DON_CHIA], 'Negative'),

  t('HKG_TVT_97', 'Không chọn dòng nào bấm «Chia sẻ tài liệu» (nút có ở thanh công cụ trống) → ghi nhận báo gì', P_TV, KO_DL,
    [[VAO_CN + '; bỏ chọn mọi dòng → bấm «Chia sẻ tài liệu»', GHI('Q-HKG-218', 'báo cần chọn tệp, mở popup rỗng hay chia sẻ cả thư mục đang đứng')],
      ['Đóng popup nếu có (X, không xác nhận)', 'Không 5xx; không có dữ liệu để dọn']], 'Negative'),

  // ───────── UC-12 Đầu nhận từ màn khác ─────────
  t('HKG_TVT_98', 'Tệp «Thêm vào thư viện cá nhân» từ tài liệu phiên (HKG_TLP_14) → ở màn thư viện: đúng thư mục, đúng tên, tải xuống khớp; xóa ở thư viện không ảnh hưởng tài liệu phiên', [W.PRE_CB, '- Dựng phiên và thao tác «Thêm vào thư viện cá nhân» theo HKG_TLP_14 với mã TVT_98; HKG_TLP_14 Failed / Blocked → case này Blocked (R-55)', GO], 'Phiên `QA-AUTOTEST TVT_98 <RUN_ID> Phiên` Công bố · tài liệu ' + F('TVT_98', PDF, 'TL phiên.pdf') + ' · người thêm `thanh_vien`',
    [['Làm theo bước dựng của HKG_TLP_14: `thanh_vien` ở màn chờ phiên bấm «Thêm vào thư viện cá nhân» trên tài liệu …TL phiên.pdf', '«Thêm vào thư mục cá nhân thành công» (Observed ở HKG_TLP_14)'],
      ['`thanh_vien` → ' + MO_TV + ' → ' + VAO_CN, 'Có tệp …TL phiên.pdf ở thư mục đích đã chọn (HKG_TLP_14: «Thư mục gốc»), đúng tên'],
      ['Chọn tệp → «Tải xuống»; so kích thước với tệp nguồn', 'Bằng nhau'],
      ['Chọn tệp → ' + XOA_XN + '; mở lại tài liệu phiên ở màn chờ', 'Tài liệu phiên vẫn mở được — ' + GHI('Q-HKG-145', 'bản ở thư viện là bản sao hay liên kết')],
      DON, DON_PHIEN], 'Positive'),

  t('HKG_TVT_99', 'Thư mục cấp 2 + tệp tạo ở màn thư viện → picker «Chọn từ thư viện tài liệu» ở form phiên hiện đúng cây và tệp', PD.concat(['- Mở form phiên theo bước dựng của HKG_TLT_32; form / popup «Thêm tài liệu» không mở được → case này Blocked (R-55)']), TD_MOI + ' · thư mục ' + TM('TVT_99', 'TM-A') + ' › ' + TM('TVT_99', 'TM-B') + ' · tệp ' + F('TVT_99', PDF, 'Picker.pdf') + ' trong TM-B',
    [[DUNG('TVT_99', 'TM-A') + ' → ' + TAO_TM(TM('TVT_99', 'TM-B')) + ' → ' + VAO(TM('TVT_99', 'TM-B')) + ' → ' + TAI(F('TVT_99', PDF, 'Picker.pdf')), TAI_OK(TU('TVT_99', 'Picker.pdf'))],
      ['Menu «Quản lý phiên họp» → «Phiên họp» → «Thêm mới» → tab tài liệu → «Thêm tài liệu» → «Chọn từ thư viện tài liệu» (bước của HKG_TLT_32, chưa lưu phiên)', 'Picker có «Thư viện dùng chung», «Thư viện cá nhân» (Figma «cuoc-hop-nhieu-noi-dung»)'],
      ['Trong picker mở «Thư viện cá nhân» › TM-A › TM-B', 'Đủ 2 cấp thư mục; trong TM-B có …Picker.pdf'],
      ['Đóng picker không chọn; đóng form không lưu', 'Không tạo phiên'],
      DON, DON_PHIEN + ' (phòng khi form lỡ lưu)'], 'Positive'),

  // ───────── UC-13 An toàn thông tin ─────────
  t('HKG_TVT_100', 'Tên thư mục chứa `<img src=x onerror=…>` → hiện dạng text ở lưới, cây, đường dẫn, hộp xác nhận xóa, kết quả tìm kiếm; không chạy script', PD.concat([LANE_SEC]), 'Thư mục `QA-AUTOTEST TVT_100 <RUN_ID> ` + ' + XSS,
    [[VAO_CN + ' → ' + TAO_TM('`QA-AUTOTEST TVT_100 <RUN_ID> ` + ' + XSS), 'Tạo được hoặc bị chặn (chép); tạo được → lưới hiện nguyên văn chuỗi; tiêu đề tab không thành «XSS»; Console không lỗi script'],
      ['Nhìn cây trái; nhấp đúp vào thư mục, nhìn đường dẫn', 'Hiện dạng text; tiêu đề tab không đổi'],
      ['Lên «Thư viện cá nhân» → chọn dòng → «Xóa» → đọc hộp xác nhận → Hủy', 'Tên trong hộp xác nhận hiện dạng text'],
      [TIM('`TVT_100 <RUN_ID>`'), 'Kết quả hiện dạng text; tiêu đề tab không đổi (đổi → Failed: XSS)'],
      DON], 'Security'),

  t('HKG_TVT_101', 'Đổi tên tệp thành `<img src=x onerror=…>.pdf` → hiện dạng text, kết quả tìm kiếm cũng vậy; tải xuống không chạy script', PD.concat([LANE_SEC]), TD('TVT_101', ' · tệp ' + F('TVT_101', PDF, 'XSS.pdf') + ' → đổi tên thành `QA-AUTOTEST TVT_101 <RUN_ID> ` + ' + XSS + ' + `.pdf`'),
    [[DUNG('TVT_101') + ' → ' + TAI(F('TVT_101', PDF, 'XSS.pdf')), TAI_OK(TU('TVT_101', 'XSS.pdf'))],
      [CHON(TU('TVT_101', 'XSS.pdf')) + ' → ' + DOI_TEN('tên ở Test Data'), 'Đổi được hoặc bị chặn (chép); đổi được → lưới hiện nguyên văn; tiêu đề tab không thành «XSS»'],
      [TIM('`TVT_101 <RUN_ID>`'), 'Kết quả hiện dạng text'],
      ['Chọn dòng → «Chi tiết», rồi «Tải xuống»', 'Popup hiện dạng text; tải xuống không chạy script (tiêu đề tab đổi → Failed: XSS)'],
      DON], 'Security'),

  t('HKG_TVT_102', 'Tải lên SVG có script → bị chặn «Loại tệp không được phép», hoặc lên được thì mở / tải không chạy script', PD.concat([LANE_SEC]), TD('TVT_102', ' · tệp ' + F('TVT_102', 'security/security_svg_co_script.svg', 'Ảnh.svg')),
    [[DUNG('TVT_102'), 'Đứng trong thư mục'],
      ['Bấm «Tải lên» → chọn tệp ở Test Data (bộ lọc «All files (*.*)»)', '«Loại tệp không được phép» (`.svg` không có trong `accept` — Observed); lên được → chép, làm tiếp bước 3'],
      ['Nếu lên được: nhấp đúp dòng, rồi «Tải xuống» và mở bằng trình duyệt', 'Tiêu đề tab không đổi, không hộp alert (chạy script trên domain hệ thống → Failed)'],
      DON], 'Security'),

  t('HKG_TVT_103', 'thanh_vien phát lại request đọc thư mục (FileOperations `read`) với đường dẫn thư mục cá nhân của admin_A → không trả tệp của admin_A', PD.concat(PRE_API), TD('TVT_103', ' · tệp ' + F('TVT_103', PDF, 'Mật.pdf')),
    [[DUNG('TVT_103') + ' → ' + TAI(F('TVT_103', PDF, 'Mật.pdf')), TAI_OK(TU('TVT_103', 'Mật.pdf'))],
      [LAY_MAU_REQ('lên «Thư viện cá nhân» rồi nhấp đúp lại vào ' + TM('TVT_103'), API), 'Thân request có thao tác đọc (vd `"action":"read"`) và `path` của thư mục case — chép thân'],
      [BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
      [PHAT_LAI('thanh_vien', API, 'giữ nguyên `path` của admin_A'), '4xx → Passed; 2xx có tên …Mật.pdf hoặc ' + TM('TVT_103') + ' → Failed (IDOR); 2xx rỗng / trả thư mục của chính thanh_vien → chép thân, Blocked chờ QA đọc (R-81)'],
      DON], 'Security'),

  t('HKG_TVT_104', 'thanh_vien phát lại request xóa (FileOperations `delete`) tệp cá nhân của admin_A → 4xx, tệp còn', PD.concat(PRE_API), TD('TVT_104', ' · tệp ' + F('TVT_104', PDF, 'Mẫu.pdf') + ' (lấy mẫu request) và ' + F('TVT_104', DOCX, 'Đừng xóa.docx') + ' (đích)'),
    [[DUNG('TVT_104') + ' → tải lên 2 tệp ở Test Data', 'Đủ 2 dòng'],
      [LAY_MAU_REQ(CHON(TU('TVT_104', 'Mẫu.pdf')) + ' → ' + XOA_XN, API), 'Thân request có thao tác xóa (vd `"action":"delete"`) — chép thân; …Mẫu.pdf đã mất'],
      [BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
      [PHAT_LAI('thanh_vien', API, 'đổi tên tệp trong thân thành `QA-AUTOTEST TVT_104 <RUN_ID> Đừng xóa.docx`'), 'Chép mã HTTP và thân. 4xx → đạt vế này. 2xx mà thân có `error` khác null và bước 5 còn …Đừng xóa.docx → đạt, ghi «server chặn bằng thân 200 + error». 2xx, thân không có `error` hoặc `error` null → chép thân, đối chiếu bước 5: tệp mất → Failed (xóa trái quyền); tệp còn → Blocked chờ QA (R-81)'],
      ['Cửa sổ admin_A: «Làm mới» thư mục case', 'Còn …Đừng xóa.docx (mất → Failed: xóa trái quyền)'],
      DON], 'Security'),

  t('HKG_TVT_105', 'Phát lại FileOperations với `path` chứa `../` → không đọc ngoài thư viện, không lộ đường dẫn máy chủ', P_TV.concat([PRE_DUNG, LANE_SEC, NET]), TD('TVT_105'),
    [[DUNG('TVT_105'), 'Đứng trong thư mục'],
      [LAY_MAU_REQ('bấm «Làm mới»', API), 'Thân request đọc có `path` — chép'],
      ['Ở Console cửa sổ admin_A dán lệnh vừa chép, đổi `path` thành `/../` → chạy; ghi mã HTTP và thân', 'Không trả danh sách ngoài thư viện (tên thư mục máy chủ, `wwwroot`, `appsettings`…); 4xx hoặc lỗi gọn; 5xx kèm đường dẫn máy chủ / stack trace → Failed'],
      ['Chạy lại, `path` = `/Thư viện cá nhân/../../`', 'Như bước 3'],
      DON], 'Security'),

  t('HKG_TVT_106', 'Phát lại request tải lên, đổi tên tệp trong thân thành `.exe` → 4xx, không có tệp `.exe` ở lưới', PD.concat([LANE_SEC, NET, '- Request mẫu không có trường tệp tách riêng ở Payload → Blocked (E-01)']), TD('TVT_106', ' · tệp ' + F('TVT_106', PDF, 'Mẫu.pdf') + ' (tải qua UI để lấy mẫu) · tệp thăm dò tổng hợp dựng trong Console `QA-AUTOTEST TVT_106 <RUN_ID> Mẫu.exe` (K-02)'),
    [[DUNG('TVT_106'), 'Đứng trong thư mục'],
      ['Tải `…Mẫu.pdf` qua UI (' + TAI(F('TVT_106', PDF, 'Mẫu.pdf')) + '); ở Network mở request tải lên → tab Payload: chép tên và giá trị mọi trường form (trừ trường tệp) và URL', 'Chép được URL và các trường form; có trường tệp tách riêng (không có → Blocked theo tiên quyết)'],
      ['Console cửa sổ admin_A: tạo `FormData`, thêm lại đúng các trường đã chép, thêm trường tệp `new File([\'%PDF-1.4 QA-AUTOTEST\'], \'QA-AUTOTEST TVT_106 <RUN_ID> Mẫu.exe\', {type: \'application/octet-stream\'})`; `fetch(<URL>, {method: \'POST\', body: fd, credentials: \'include\'})` (kèm header Authorization nếu request mẫu có); ghi mã HTTP và thân', 'Chép mã HTTP và thân. 4xx → đạt. 2xx → không chấm ở bước này, chấm ở bước 4 (có dòng `…Mẫu.exe` → Failed; không có → ghi nhận «200 nhưng không lưu», Passed vế này)'],
      ['Bấm «Làm mới»', 'Không có dòng `…Mẫu.exe` (có → Failed: chặn đuôi chỉ ở trình duyệt)'],
      DON], 'Security'),

  t('HKG_TVT_107', 'thanh_vien phát lại request «Duyệt» (lấy mẫu từ admin_A) trên tệp QA → ghi nhận mã HTTP và trạng thái', PD.concat(PRE_API).concat([PRE_CHUNG]), TD('TVT_107', ' · tệp ' + F('TVT_107', PDF, 'Mẫu duyệt.pdf') + ' (lấy mẫu) và ' + F('TVT_107', DOCX, 'Đích duyệt.docx') + ' (đích), cả hai đã đưa vào dùng chung'),
    [[DUNG('TVT_107') + ' → tải lên 2 tệp ở Test Data → ' + DUA_CHUNG(TU('TVT_107', 'Mẫu duyệt.pdf')) + ' → ' + DUA_CHUNG(TU('TVT_107', 'Đích duyệt.docx')), 'Hai tệp đã ở dùng chung'],
      [LAY_MAU_REQ(VE_GOC + ' → ' + VAO_DC + ' → chọn …Mẫu duyệt.pdf → «Duyệt»', 'request Duyệt (ghi tên thật)'), 'Chép thân request'],
      [BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
      [PHAT_LAI('thanh_vien', 'request Duyệt', 'đổi tệp trong thân thành …Đích duyệt.docx'), GHI('Q-HKG-210', 'mã HTTP; thanh_vien có quyền duyệt không')],
      ['Cửa sổ admin_A: «Làm mới» dùng chung, đọc trạng thái …Đích duyệt.docx', 'Chép trạng thái'],
      DON], 'Security'),

  // ───────── UC-14 Bổ sung sau review Jordan W6 (R-64: nối cuối) ─────────
  t('HKG_TVT_108', '«Duyệt» lần hai trên tệp đã duyệt, và «Hủy duyệt» trên tệp chưa duyệt ở «Thư viện dùng chung» → không 5xx; ghi nhận trạng thái và chữ thông báo', PD.concat([PRE_CHUNG, '- Bước «Duyệt» dùng thao tác của HKG_TVT_85; «Duyệt» không có tác dụng quan sát được → vế «Duyệt lần hai» Blocked (R-71)']), TD('TVT_108', ' · tệp ' + F('TVT_108', PDF, 'Đã duyệt.pdf') + ', ' + F('TVT_108', DOCX, 'Chưa duyệt.docx') + ', cả hai đưa vào dùng chung'),
    [[DUNG('TVT_108') + ' → ' + TAI(F('TVT_108', PDF, 'Đã duyệt.pdf')) + ' → ' + TAI(F('TVT_108', DOCX, 'Chưa duyệt.docx')) + ' → ' + DUA_CHUNG(TU('TVT_108', 'Đã duyệt.pdf')) + ' → ' + DUA_CHUNG(TU('TVT_108', 'Chưa duyệt.docx')), 'Hai tệp đã ở dùng chung'],
      [VE_GOC + ' → ' + VAO_DC + ' → ' + TIM('`TVT_108 <RUN_ID>`') + ' → chọn …Đã duyệt.pdf → «Duyệt»', 'Duyệt xong (như HKG_TVT_85); chép nhãn trạng thái'],
      ['Chọn lại …Đã duyệt.pdf → bấm «Duyệt» lần hai', 'Chép nhãn trạng thái trước / sau; ' + GHI('Q-HKG-210', 'chữ thông báo khi duyệt lại tệp đã duyệt; trạng thái có đổi không')],
      ['Chọn …Chưa duyệt.docx → bấm «Hủy duyệt»', 'Chép nhãn trạng thái trước / sau; ' + GHI('Q-HKG-210', 'chữ thông báo khi hủy duyệt tệp chưa duyệt; trạng thái có đổi không')],
      ['Bấm «Làm mới»; đọc trạng thái hai tệp', 'Chép; hai tệp vẫn ở dùng chung (mất → chép, ghi nhận Q-HKG-210)'],
      DON], 'Negative'),

  t('HKG_TVT_109', 'thanh_vien tạo thư mục + tệp trong Thư viện cá nhân của mình → admin_A không thấy ở lưới và ô tìm (đối chứng: thanh_vien tìm ra)', P_TV.concat([PRE_DUNG, PRE_FX, PRE_HAI]), TD('TVT_109', ' (của `thanh_vien`) · tệp ' + F('TVT_109', PDF, 'Của cán bộ.pdf')),
    [[AN('thanh_vien') + ' → ' + DUNG('TVT_109') + ' → ' + TAI(F('TVT_109', PDF, 'Của cán bộ.pdf')), TAI_OK(TU('TVT_109', 'Của cán bộ.pdf'))],
      ['Cửa sổ thanh_vien: về «Thư viện cá nhân» → ' + TIM('`TVT_109 <RUN_ID>`'), 'Ra …Của cán bộ.pdf (và / hoặc thư mục case). Không ra → bước 4 không chấm được, ghi Blocked vế tìm kiếm; vế lưới (bước 3) vẫn chấm'],
      ['Cửa sổ admin_A: ' + VE_GOC + ' → ' + VAO_CN + '; đọc lưới', 'Không có dòng ' + TM('TVT_109') + '; thấy → chép, ' + GHI('Q-HKG-229', 'admin_A xem được thư viện cá nhân của người khác')],
      ['Cửa sổ admin_A: ' + TIM('`TVT_109 <RUN_ID>`') + ' ở «Thư viện cá nhân», rồi ở gốc «Thư viện văn bản»', '«Không có kết quả» ở cả hai nơi; thấy → chép, ghi nhận Q-HKG-229'],
      DON + '. Case này: dữ liệu do `thanh_vien` tạo trong thư viện cá nhân của mình → dọn bằng `thanh_vien`'], 'Negative'),

  t('HKG_TVT_110', 'Hết phiên đăng nhập giữa thao tác thư viện (xóa token / cookie phiên) → «Thư mục mới» → «Tạo», «Tải lên»: về `/auth/login` hoặc báo hết phiên, không có thư mục / tệp mới', PDN, TD('TVT_110', ' · thư mục con ' + TM('TVT_110', 'Hết phiên') + ' và tệp ' + F('TVT_110', PDF, 'Hết phiên.pdf') + ' (không được tạo)'),
    [[DUNG('TVT_110'), 'Đứng trong ' + TM('TVT_110') + ', lưới rỗng'],
      ['F12 › Application: xóa token / cookie phiên của site (Local Storage, Session Storage, Cookies của domain); không tải lại trang', 'Màn vẫn hiện lưới cũ; chép đã xóa những khóa nào'],
      [TAO_TM(TM('TVT_110', 'Hết phiên')), 'Về `/auth/login` hoặc báo hết phiên — chép; Network request tạo trả 4xx (chép mã), hoặc 2xx mà thân có `error` khác null → chép; không 5xx, không trắng trang'],
      ['Nếu còn ở màn thư viện: ' + TAI(F('TVT_110', PDF, 'Hết phiên.pdf')), 'Như bước 3'],
      ['Đăng nhập lại `admin_A` → ' + MO_TV + ' → ' + VAO_CN + ' → ' + VAO(TM('TVT_110')), 'Không có …Hết phiên (thư mục) và …Hết phiên.pdf (có → Failed: thao tác không còn phiên vẫn ghi dữ liệu)'],
      DON], 'Negative'),

  t('HKG_TVT_111', 'admin_A xóa tệp QA ở «Thư viện dùng chung»; thanh_vien đang mở dùng chung bấm «Làm mới» → dòng mất; dòng còn hiện thì «Tải xuống» báo lỗi, không 5xx', PD.concat([PRE_CHUNG, PRE_HAI, '- thanh_vien không thấy tệp ở dùng chung (quyền chưa chốt — Q-HKG-211) → case Blocked']), TD('TVT_111', ' · tệp ' + F('TVT_111', PDF, 'Người khác xóa.pdf') + ' đưa vào dùng chung'),
    [[DUNG('TVT_111') + ' → ' + TAI(F('TVT_111', PDF, 'Người khác xóa.pdf')) + ' → ' + DUA_CHUNG(TU('TVT_111', 'Người khác xóa.pdf')), 'Tệp đã ở dùng chung'],
      [AN('thanh_vien') + ' → ' + VAO_DC + '; đọc lưới', 'Thấy dòng …Người khác xóa.pdf (không thấy → Blocked theo tiên quyết)'],
      ['Cửa sổ admin_A: ' + VE_GOC + ' → ' + VAO_DC + ' → ' + CHON(TU('TVT_111', 'Người khác xóa.pdf')) + ' → ' + XOA_XN, 'Dòng mất ở cửa sổ admin_A (không xóa được → chép, case Blocked)'],
      ['Cửa sổ thanh_vien: bấm «Làm mới»', 'Không còn dòng …Người khác xóa.pdf (còn → Failed: «Làm mới» không tải lại dữ liệu)'],
      ['Nếu dòng vẫn hiện: chọn dòng → «Tải xuống»', 'Thông báo — chép nguyên văn (Q-HKG-81); không 5xx, không trắng trang; tải về được tệp → chép'],
      DON], 'Negative'),

  // Miss sếp 18/11 — kéo PDF gốc dùng chung (CASE-LIST 20261118, QA duyệt «tất cả»)
  t('HKG_TVT_112', 'Kéo thả PDF vào gốc «Thư viện dùng chung» → lên đúng gốc hoặc chặn kèm thông báo rõ; không 5xx/im lặng', PD.concat([PRE_FX, PRE_CHUNG, NET]), TD_MOI + ' · tệp ' + F('TVT_112', PDF, 'GocDungChung.pdf') + ' (kéo thả tại gốc dùng chung)',
    [[MO_TV + ' → ' + VAO_DC, 'Đứng ở gốc «Thư viện dùng chung» (không vào thư mục con); chép đường dẫn'],
      ['Kéo tệp PDF ở Test Data từ OS thả vào lưới gốc dùng chung', 'Có phản hồi: upload tiến trình / toast / dialog — không im lặng'],
      ['Đọc lưới gốc dùng chung + Network', 'Pass nếu: (a) tệp xuất hiện đúng gốc dùng chung, hoặc (b) hệ chặn kèm thông báo rõ (chép nguyên văn). 5xx / lỗi hệ thống / mất tệp không thông báo → Failed (miss sếp #12)'],
      DON], 'Negative'),
];

module.exports = CASES;
