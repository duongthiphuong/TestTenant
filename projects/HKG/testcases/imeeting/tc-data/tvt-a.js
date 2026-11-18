// Sheet «Thư viện tài liệu» — phần A: HKG_TVT_01…56 (UC-01 Truy cập · UC-02 Cây thư mục · UC-03 Thanh công cụ · UC-04 Thư mục mới · UC-05 Tải lên)
// Blueprint w6-bp-tvt.md (Cổng 2 — QA ủy quyền D-30) · nhãn theo khảo sát wave 6 §5.
// Mỗi case tự tạo thư mục / tệp `QA-AUTOTEST <MÃ> <RUN_ID> …` trong Thư viện cá nhân rồi dọn ngay sau case (R-38, D-01).
const W = require('./tvt-chung');
const {
  t, DN, DN_ADMIN, GO, NET, GHI, GN, SAN, CHUOI, NHAN_KHAC, PRE_50, PRE_00, TD_MOI,
  MO_TV, URL_TV, P_TV, VAO_CN, VAO_DC, VE_GOC, TM, TAO_TM, TM_OK, VAO, DUNG,
  F, FT, PDF, DOCX, JPG, TAI, TAI_OK, CHON, TIM, XOA_XN, PRE_DUNG, PRE_FX, PRE_HAI, CT_TV, KO_DL, TD, DON, KHONG_ERR, FX,
} = W;

const PD = P_TV.concat([PRE_DUNG, PRE_FX]);
const PDN = PD.concat([NET]);
const LEN = 'bấm vào ô, Console gõ `document.activeElement.value.length`';
const TU = (m, ten) => FT(m, ten);
const DEM = (m) => 'Đếm số dòng có tên chứa `' + m + ' <RUN_ID>` ở lưới, chép vào evidence';
const PRE_QUYEN = '- Cần tài khoản không có quyền Thư viện tài liệu. Chưa có tài khoản chia quyền (Q-HKG-01, Q-HKG-167) → case Blocked, không Failed';
const XAC_QUYEN = ['Đăng nhập tài khoản ở tiên quyết; xác nhận tài khoản không có quyền Thư viện tài liệu (hỏi người cấp tài khoản)', 'Có tài khoản đúng như tiên quyết; không có → Blocked ngay, dừng case'];
const DONG_DLG = 'Đóng dialog nếu còn mở (X)';
const TAT_CA = '; trong hộp chọn tệp của hệ điều hành đổi bộ lọc sang «All files (*.*)» nếu tệp không hiện';
const PRE_PATH = '- Dò tên thư mục kiểu đường dẫn tương đối trên hệ dùng chung cần QA lead / Dev cho phép trước (Q-HKG-228); chưa có xác nhận → case Blocked, không chạy';

const CASES = [
  // ───────── UC-01 Truy cập, menu & cách ly ─────────
  t('HKG_TVT_01', 'admin_A mở «Thư viện tài liệu» từ menu: đúng URL, tiêu đề, cây «Thư viện văn bản» › «Thư viện cá nhân» · «Thư viện dùng chung», cột và ô tìm kiếm', [DN_ADMIN], KO_DL,
    [['Đọc các mục ở menu trái', 'Có mục «Thư viện tài liệu» (Observed)'],
      ['Bấm «Thư viện tài liệu»', 'URL `/admin/document-library`; tiêu đề «Thư viện tài liệu»; cây trái gốc «Thư viện văn bản» có hai nhánh «Thư viện cá nhân», «Thư viện dùng chung» (Observed)'],
      ['Đọc tiêu đề cột lưới và ô tìm kiếm', 'Cột «Tên tài liệu» · «Mô tả» · «Thời gian sửa đổi», ô tick đầu dòng; ô tìm placeholder «Tìm kiếm Thư viện văn bản» (Observed); ' + CT_TV]], 'Happy path'),

  t('HKG_TVT_02', 'chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột như admin_A', [DN('chu_tri')], KO_DL,
    [['Đọc các mục ở menu trái', 'Có «Thư viện tài liệu» (Observed menu chu_tri: Trang chủ · Quản lý phiên họp · Quản lý phiếu · Thư viện tài liệu · Tải ứng dụng)'],
      ['Bấm «Thư viện tài liệu»', 'URL `/admin/document-library`, không chuyển trang «Không đủ quyền truy cập»; cây «Thư viện văn bản» › «Thư viện cá nhân» · «Thư viện dùng chung»; cột như HKG_TVT_01']], 'Positive'),

  t('HKG_TVT_03', 'thanh_vien (Cán bộ) mở màn: thanh công cụ giống admin_A, kể cả «Duyệt» · «Hủy duyệt» — ghi nhận quyền', [DN('thanh_vien')], KO_DL,
    [['Menu trái → «Thư viện tài liệu»', 'Mở được màn `/admin/document-library` (Observed)'],
      ['Không chọn dòng nào; đọc thanh công cụ', 'Có «Thư mục mới» · «Tải lên» · «Làm mới» · «Đưa vào thư viện chung» · «Duyệt» · «Hủy duyệt» · «Chia sẻ tài liệu» · «Chi tiết» (Observed); ' + GHI('Q-HKG-210', 'thanh_vien có nút «Duyệt» · «Hủy duyệt» là đúng quyền hay lỗi phân quyền (FAIL tiềm năng KS §7 #4) — bấm thử ở HKG_TVT_88')],
      ['Không bấm nút nào; đóng màn', 'Case chỉ đọc, không tạo dữ liệu']], 'Negative'),

  t('HKG_TVT_04', 'Chưa đăng nhập mở thẳng `/admin/document-library` → về `/auth/login`, không thấy lưới, không có FileOperations trả danh sách', ['- Cửa sổ ẩn danh mới, chưa đăng nhập', NET], KO_DL,
    [['Gõ thẳng URL `' + URL_TV + '` → Enter', 'Chuyển `/auth/login`; không thấy cây thư mục hay lưới tệp'],
      ['F12 › Network: lọc `DocumentLibrary`', 'Không có `POST /api/DocumentLibrary/FileOperations` trả 200 kèm danh sách tệp; có thì chép URL + mã HTTP + thân, Failed'],
      ['Bấm Back của trình duyệt', 'Không hiện lại màn thư viện có dữ liệu']], 'Negative'),

  t('HKG_TVT_05', 'Tài khoản không có quyền Thư viện tài liệu: menu không có mục; mở thẳng URL bị chặn', [DN('<tài khoản không có quyền Thư viện tài liệu>'), PRE_QUYEN, '- Ghi chú: phía phiên đã có HKG_TLP_07 («Thêm vào thư viện cá nhân»), HKG_TLP_60 («Chọn tài liệu từ thư viện»)'], 'Tài khoản chia quyền theo Q-HKG-01, Q-HKG-167 — không tạo dữ liệu',
    [XAC_QUYEN,
      ['Đọc menu trái', 'Không có «Thư viện tài liệu»'],
      ['Gõ thẳng URL `' + URL_TV + '` → Enter', 'Không thấy cây thư mục và lưới; ' + GHI('Q-HKG-167', 'trang chặn cụ thể (màn khác dùng `/auth/unauthorized` «Không đủ quyền truy cập»)')]], 'Negative'),

  t('HKG_TVT_06', 'Cách ly Thư viện cá nhân: thư mục và tệp admin_A tạo không hiện với thanh_vien (lưới và tìm kiếm)', PD.concat([PRE_HAI]), TD('TVT_06', ' · tệp ' + F('TVT_06', PDF, 'Riêng.pdf')),
    [[DUNG('TVT_06'), 'Đứng trong ' + TM('TVT_06') + ', lưới rỗng'],
      [TAI(F('TVT_06', PDF, 'Riêng.pdf')), TAI_OK(TU('TVT_06', 'Riêng.pdf'))],
      ['Cửa sổ admin_A: về «Thư viện cá nhân» → ' + TIM('`TVT_06 <RUN_ID>`'), 'Ra …Riêng.pdf (và / hoặc thư mục case). Không ra → bước 5–6 không chấm được, ghi Blocked vế tìm kiếm; vế lưới (bước 4) vẫn chấm'],
      ['Ở cửa sổ ẩn danh đăng nhập `thanh_vien` → ' + MO_TV + ' → nhấp đúp dòng «Thư viện cá nhân»', 'Không có dòng ' + TM('TVT_06') + ' (thấy → Failed: lộ thư viện cá nhân của người khác)'],
      [TIM('`TVT_06 <RUN_ID>`'), '«Không có kết quả»; không có thư mục hay tệp nào của case (thấy → Failed)'],
      [VE_GOC + ' → ' + TIM('`TVT_06 <RUN_ID>`'), 'Vẫn «Không có kết quả»'],
      DON], 'Negative'),

  t('HKG_TVT_07', 'Thư viện dùng chung: admin_A, chu_tri, thanh_vien lần lượt mở «Thư viện dùng chung» — ghi nhận ai thấy những gì', P_TV.concat([PRE_HAI]), KO_DL,
    [[VAO_DC + '; chép tên các dòng (tối đa 20 dòng đầu) và tổng số dòng', 'Mở được, không lỗi; chép danh sách'],
      ['Cửa sổ ẩn danh: đăng nhập `chu_tri` → ' + MO_TV + ' → nhấp đúp «Thư viện dùng chung»; chép danh sách', GHI('Q-HKG-211', 'chu_tri thấy giống hay khác admin_A')],
      ['Đăng xuất cửa sổ ẩn danh, đăng nhập `thanh_vien` → làm như bước 2', GHI('Q-HKG-211', 'thanh_vien thấy giống hay khác')],
      ['Không thao tác gì thêm', 'Case chỉ đọc, không có dữ liệu để dọn']], 'Exploratory'),

  // ───────── UC-02 Cây thư mục & điều hướng ─────────
  t('HKG_TVT_08', 'Mặc định khi mở: đứng ở gốc «Thư viện văn bản», lưới đúng 2 dòng «Thư viện cá nhân» · «Thư viện dùng chung», thời gian dạng dd/mm/yyyy HH:mm', P_TV, KO_DL,
    [['Đọc đường dẫn và lưới ngay khi mở', 'Đứng ở «Thư viện văn bản»; lưới đúng 2 dòng «Thư viện cá nhân», «Thư viện dùng chung» (Observed)'],
      ['Đọc cột «Thời gian sửa đổi» của 2 dòng', 'Dạng `dd/mm/yyyy HH:mm` (Observed «08/10/2026 09:45», «30/09/2026 15:13»); chép giá trị thật'],
      ['Đọc cây trái', 'Gốc «Thư viện văn bản» có đúng 2 nhánh như lưới; không có gì để dọn']], 'UI'),

  t('HKG_TVT_09', 'Nhấp đúp dòng «Thư viện cá nhân» → vào thư viện cá nhân: đường dẫn đổi, lưới hiện nội dung thư viện cá nhân', P_TV, KO_DL,
    [['Nhấp đúp dòng «Thư viện cá nhân» ở lưới gốc', 'Đường dẫn / thanh địa chỉ của FileManager đổi sang «Thư viện cá nhân»; lưới hiện nội dung (có thể rỗng — chép số dòng). Chưa quan sát ở khảo sát: ' + NHAN_KHAC],
      ['Đọc thanh công cụ', 'Vẫn có «Thư mục mới», «Tải lên», «Làm mới»'],
      [VE_GOC, 'Lưới về đúng 2 dòng gốc; không có dữ liệu để dọn']], 'Happy path'),

  t('HKG_TVT_10', 'Bấm mục «Thư viện cá nhân» ở cây trái → ghi nhận có điều hướng không (khảo sát: không đổi đường dẫn)', P_TV, KO_DL,
    [['Bấm một lần vào chữ «Thư viện cá nhân» ở cây trái', GHI('Q-HKG-216', 'đường dẫn và lưới có đổi sang thư viện cá nhân không (KS 2026-10-08: không đổi)')],
      ['Bấm một lần vào «Thư viện dùng chung» ở cây trái', GHI('Q-HKG-216', 'có điều hướng không')],
      ['Bấm «Thư viện văn bản» ở cây trái', 'Không lỗi; chép vị trí đang đứng; không có dữ liệu để dọn']], 'UI'),

  t('HKG_TVT_11', 'Thư mục 2 cấp A › B: nhấp đúp vào A rồi B, đường dẫn hiện đủ cấp; quay lên A bằng đường dẫn / nút lên cấp', PD, TD_MOI + ' · thư mục ' + TM('TVT_11', 'TM-A') + ' › ' + TM('TVT_11', 'TM-B'),
    [[DUNG('TVT_11', 'TM-A'), 'Đứng trong ' + TM('TVT_11', 'TM-A')],
      [TAO_TM(TM('TVT_11', 'TM-B')), TM_OK(TM('TVT_11', 'TM-B'))],
      [VAO(TM('TVT_11', 'TM-B')), 'Đường dẫn hiện đủ cấp «Thư viện văn bản › Thư viện cá nhân › …TM-A › …TM-B» (dạng hiển thị khác → chép); lưới rỗng'],
      ['Bấm mục …TM-A trên đường dẫn (không bấm được → nút lên cấp của FileManager)', 'Về TM-A; lưới có dòng ' + TM('TVT_11', 'TM-B')],
      DON], 'Positive'),

  t('HKG_TVT_12', 'Thư mục vừa tạo hiện ở cây trái dưới «Thư viện cá nhân» không cần F5; mở rộng / thu gọn nút cây được', PD, TD('TVT_12'),
    [[VAO_CN + ' → ' + TAO_TM(TM('TVT_12')), TM_OK(TM('TVT_12'))],
      ['Không F5; nhìn cây trái dưới «Thư viện cá nhân»', 'Có nút ' + TM('TVT_12') + ' (không có → bấm «Làm mới», ghi nhận cần làm mới mới hiện) (phải «Làm mới» mới hiện → không Failed, ghi nhận Q-HKG-216; bấm «Làm mới» vẫn không hiện → Failed)'],
      ['Bấm mũi tên cạnh «Thư viện cá nhân» ở cây để thu gọn, rồi bấm lần nữa', 'Thu gọn: ẩn các thư mục con; mở lại: hiện lại ' + TM('TVT_12') + '; không có mũi tên → chép'],
      DON], 'UI'),

  t('HKG_TVT_13', 'Thư mục rỗng: lưới không lỗi, chép chữ trạng thái rỗng (đúng chính tả)', PD, TD('TVT_13'),
    [[DUNG('TVT_13'), 'Đứng trong thư mục mới'],
      ['Đọc vùng lưới', 'Không có dòng nào, không toast lỗi, không 5xx; chép nguyên văn chữ trạng thái rỗng (nếu có); ' + CT_TV],
      DON], 'UI'),

  t('HKG_TVT_14', 'F5 và Back trình duyệt khi đang ở thư mục con → ghi nhận giữ vị trí hay về gốc / rời màn', PD, TD('TVT_14'),
    [[DUNG('TVT_14'), 'Đứng trong ' + TM('TVT_14')],
      ['Nhấn F5', GHI('Q-HKG-55', 'sau tải lại đứng ở thư mục nào')],
      ['Nếu không còn ở thư mục case: vào lại ' + TM('TVT_14') + ' → nhấn Back của trình duyệt', GHI('Q-HKG-216', 'Back về thư mục cha hay rời màn thư viện')],
      DON], 'UI'),

  t('HKG_TVT_15', 'Bấm tiêu đề cột «Tên tài liệu» / «Thời gian sửa đổi» → ghi nhận có sắp xếp; ghi thứ tự mặc định của 3 tệp', PD, TD('TVT_15', ' · tệp ' + F('TVT_15', PDF, 'B.pdf') + ', ' + F('TVT_15', DOCX, 'A.docx') + ', ' + F('TVT_15', JPG, 'C.jpg') + ' (tải theo đúng thứ tự này)'),
    [[DUNG('TVT_15'), 'Đứng trong thư mục'],
      [TAI(F('TVT_15', PDF, 'B.pdf')) + ' → ' + TAI(F('TVT_15', DOCX, 'A.docx')) + ' → ' + TAI(F('TVT_15', JPG, 'C.jpg')), 'Đủ 3 dòng'],
      ['Bấm «Làm mới»; đọc thứ tự 3 dòng', GHI('Q-HKG-72', 'thứ tự mặc định (theo tên / thời gian / loại)')],
      ['Bấm tiêu đề cột «Tên tài liệu»; bấm lần nữa', GN('có sắp xếp không; có thì lần 1 và lần 2 đảo thứ tự A · B · C')],
      ['Bấm tiêu đề cột «Thời gian sửa đổi»', GN('có sắp xếp theo thời gian tải không')],
      DON], 'UI'),

  t('HKG_TVT_16', 'Kéo thả tệp sang thư mục khác, chuột phải tệp (Cắt / Sao chép / Dán) → ghi nhận có hỗ trợ; có thì tệp ở đúng thư mục đích', PD, TD_MOI + ' · thư mục ' + TM('TVT_16', 'TM-A') + ' chứa ' + TM('TVT_16', 'TM-B') + ' · tệp ' + F('TVT_16', PDF, 'Di chuyển.pdf') + ' (kéo thả) và ' + F('TVT_16', PDF, 'Cắt dán.pdf') + ' (Cắt / Dán)',
    [[DUNG('TVT_16', 'TM-A') + ' → ' + TAO_TM(TM('TVT_16', 'TM-B')) + ' → ' + TAI(F('TVT_16', PDF, 'Di chuyển.pdf')) + ' → ' + TAI(F('TVT_16', PDF, 'Cắt dán.pdf')), 'Trong TM-A có dòng TM-B và 2 tệp'],
      ['Kéo dòng ' + TU('TVT_16', 'Di chuyển.pdf') + ' thả vào dòng ' + TM('TVT_16', 'TM-B') + '; đọc lưới TM-A và TM-B', GHI('Q-HKG-219', 'kéo thả có di chuyển tệp không') + '; chép …Di chuyển.pdf đang ở đâu'],
      ['Về TM-A; chuột phải dòng ' + TU('TVT_16', 'Cắt dán.pdf') + '; đọc menu ngữ cảnh', GHI('Q-HKG-219', 'menu có Cắt / Sao chép / Dán không (chép đủ mục)')],
      ['Nếu có «Cắt»: Cắt …Cắt dán.pdf → vào TM-B → chuột phải vùng trống → «Dán»', '…Cắt dán.pdf ở TM-B và không còn ở TM-A; không 5xx; không có mục → bỏ bước này'],
      DON], 'Exploratory'),

  // ───────── UC-03 Thanh công cụ theo ngữ cảnh ─────────
  t('HKG_TVT_17', 'Không chọn dòng: thanh công cụ có đúng 8 nút Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu · Chi tiết', P_TV, KO_DL,
    [[VAO_CN, 'Đứng trong «Thư viện cá nhân»'],
      ['Bỏ chọn mọi dòng; đọc thanh công cụ từ trái sang phải', '«Thư mục mới» · «Tải lên» · «Làm mới» · «Đưa vào thư viện chung» · «Duyệt» · «Hủy duyệt» · «Chia sẻ tài liệu» · «Chi tiết» (Observed ở gốc «Thư viện văn bản»; trong Thư viện cá nhân chưa quan sát — khác thì chép đủ, không Failed, ghi Spec mismatch cho QA); ' + CT_TV + '; không có dữ liệu để dọn']], 'UI'),

  t('HKG_TVT_18', 'Chọn 1 tệp: Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu; chọn thêm tệp thứ 2 → ghi nhận «Đổi tên»', PD, TD('TVT_18', ' · tệp ' + F('TVT_18', PDF, 'A.pdf') + ', ' + F('TVT_18', DOCX, 'B.docx')),
    [[DUNG('TVT_18') + ' → ' + TAI(F('TVT_18', PDF, 'A.pdf')) + ' → ' + TAI(F('TVT_18', DOCX, 'B.docx')), 'Đủ 2 dòng'],
      [CHON(TU('TVT_18', 'A.pdf')) + '; đọc thanh công cụ', '«Xóa» · «Tải xuống» · «Đổi tên» · «Đưa vào thư viện chung» · «Duyệt» · «Hủy duyệt» · «Chia sẻ tài liệu» (khảo sát thấy bộ này khi chọn một dòng thư mục gốc, chưa thấy khi chọn tệp — khác thì chép, không Failed)'],
      ['Tick thêm dòng ' + TU('TVT_18', 'B.docx') + '; đọc thanh công cụ', '[ASSUMPTION — error guessing] ' + GN('«Đổi tên» ẩn / mờ / còn bấm được khi chọn 2 dòng')],
      ['Bỏ tick cả hai dòng', 'Thanh công cụ về bộ 8 nút như HKG_TVT_17'],
      DON], 'UI'),

  t('HKG_TVT_19', 'Chọn 1 thư mục: ghi nhận bộ nút (Tải xuống, Chia sẻ, Đưa vào thư viện chung có với thư mục không)', PD, TD('TVT_19'),
    [[VAO_CN + ' → ' + TAO_TM(TM('TVT_19')), TM_OK(TM('TVT_19'))],
      [CHON(TM('TVT_19')) + '; đọc thanh công cụ', GHI('Q-HKG-215', 'bộ nút khi chọn thư mục — chép đủ, so với bộ nút khi chọn tệp (HKG_TVT_18) và bộ khảo sát thấy khi chọn dòng thư mục gốc (KS §5 «Khi chọn dòng (lượt 1)»)')],
      DON], 'UI'),

  t('HKG_TVT_20', 'Chính tả và tiếng Việt mọi nhãn (thanh công cụ, cây, cột, dialog, tooltip); zoom 80% / 200% không vỡ', P_TV, KO_DL,
    [[VAO_CN, 'Đứng trong «Thư viện cá nhân»'],
      ['Chụp màn ở 100%; đọc mọi nhãn nút, cây, cột, ô tìm; rê chuột qua từng nút đọc tooltip', CT_TV + '; nhãn tiếng Anh mặc định của Syncfusion (vd «Name», «Upload», «Refresh») lẫn vào → chép, ghi nhận'],
      ['Bấm «Thư mục mới», đọc dialog, bấm X (không tạo)', 'Chữ dialog đúng chính tả; dialog đóng, không có dòng mới'],
      ['Ctrl+- tới 80%, chụp; Ctrl++ tới 200%, chụp; Ctrl+0', 'Thanh công cụ, cây, lưới không chồng chữ; 200% nút tràn vào menu «…» hoặc cuộn ngang được; không có dữ liệu để dọn']], 'UI'),

  // ───────── UC-04 Thư mục mới ─────────
  t('HKG_TVT_21', 'Tạo thư mục `QA-AUTOTEST TVT_21 <RUN_ID> TM` trong Thư viện cá nhân → hiện ở lưới và cây; F5 vẫn còn', P_TV.concat([NET]), TD('TVT_21'),
    [[VAO_CN, 'Đường dẫn «Thư viện cá nhân»'],
      ['Bấm «Thư mục mới»', 'Dialog «Thư mục», ô placeholder «Nhập tên thư mục của bạn», nút «Tạo» (Observed)'],
      ['Nhập ' + TM('TVT_21') + ' → bấm «Tạo»', TM_OK(TM('TVT_21')) + '; Network `POST /api/DocumentLibrary/FileOperations` 2xx' + KHONG_ERR + ' (Observed endpoint); không toast lỗi; thông báo thành công nếu có → chép, ' + CT_TV],
      ['Nhìn cây trái', 'Có nút ' + TM('TVT_21') + ' dưới «Thư viện cá nhân»'],
      ['Nhấn F5 → ' + VAO_CN, 'Dòng ' + TM('TVT_21') + ' còn, đúng từng ký tự'],
      DON], 'Happy path'),

  t('HKG_TVT_22', 'Mặc định dialog «Thư mục»: ô trống placeholder «Nhập tên thư mục của bạn», nút «Tạo», focus ở ô; Enter trong ô → ghi nhận', P_TV, 'Dialog Thư mục mới · bước Enter có thể tạo ' + TM('TVT_22'),
    [[VAO_CN, 'Đứng trong «Thư viện cá nhân»'],
      ['Bấm «Thư mục mới»', 'Tiêu đề «Thư mục»; ô trống placeholder «Nhập tên thư mục của bạn»; nút «Tạo»; có nút X (Observed)'],
      ['Không bấm chuột, gõ «a»', 'Chữ «a» vào ô (focus sẵn ở ô); không vào → chép, ghi nhận'],
      ['Xóa «a», nhập ' + TM('TVT_22') + ' → nhấn Enter', '[ASSUMPTION — error guessing] ' + GN('Enter có tạo thư mục như bấm «Tạo» không')],
      [DONG_DLG, 'Dialog đóng'],
      DON], 'UI'),

  t('HKG_TVT_23', 'Tạo thư mục tại gốc «Thư viện văn bản» → «Không thể tạo thư mục mới tại đây. Vui lòng chọn thư mục khác để tạo thư mục mới!»', P_TV.concat([NET]), 'Tên ' + TM('TVT_23') + ' (không được tạo)',
    [['Đứng ở gốc «Thư viện văn bản» (không vào thư mục nào); bấm «Thư mục mới»', 'Dialog «Thư mục» mở, hoặc thông báo chặn ngay — chép'],
      ['Nhập ' + TM('TVT_23') + ' → «Tạo»', 'Thông báo «Không thể tạo thư mục mới tại đây. Vui lòng chọn thư mục khác để tạo thư mục mới!» (Observed); ' + CT_TV],
      [DONG_DLG + '; đọc lưới gốc', 'Vẫn đúng 2 dòng «Thư viện cá nhân», «Thư viện dùng chung»; không có ' + TM('TVT_23')],
      DON], 'Negative'),

  t('HKG_TVT_24', 'Tạo thư mục cấp 2 trong thư mục QA → nằm đúng trong thư mục cha, không hiện ở cấp Thư viện cá nhân', PD, TD('TVT_24', ' › ' + TM('TVT_24', 'TM-Con')),
    [[DUNG('TVT_24'), 'Đứng trong ' + TM('TVT_24')],
      [TAO_TM(TM('TVT_24', 'TM-Con')), TM_OK(TM('TVT_24', 'TM-Con'))],
      ['Lên «Thư viện cá nhân» (đường dẫn)', 'Có ' + TM('TVT_24') + ', không có dòng …TM-Con ở cấp này'],
      [VAO(TM('TVT_24')), 'Có dòng ' + TM('TVT_24', 'TM-Con')],
      DON], 'Positive'),

  t('HKG_TVT_25', 'Tên thư mục trống → «Tên tệp hoặc thư mục không được để trống.», không tạo, không có request tạo 2xx', P_TV.concat([NET]), 'Tên trống — không tạo',
    [[VAO_CN + '; ghi số dòng hiện có', 'Chép số dòng'],
      ['Bấm «Thư mục mới», để trống ô → «Tạo»', 'Thông báo «Tên tệp hoặc thư mục không được để trống.» (Observed); dialog vẫn mở; Network: không có request `FileOperations` tạo thư mục; hoặc có nhưng thân có `error` khác null và lưới không có dòng mới; ' + CT_TV],
      [DONG_DLG + '; đọc lưới', 'Số dòng như bước 1; không có dữ liệu để dọn']], 'Negative'),

  t('HKG_TVT_26', 'Tên thư mục chỉ 3 dấu cách → ghi nhận chặn như trống hay tạo được', PD, TD('TVT_26', ' · thư mục con tên = 3 dấu cách (xóa thư mục cha là dọn luôn dòng tên trống bên trong)'),
    [[DUNG('TVT_26') + '; ghi số dòng', 'Đứng trong ' + TM('TVT_26') + '; chép số dòng'],
      [TAO_TM('3 dấu cách'), GHI('Q-HKG-213', 'chặn như tên trống («Tên tệp hoặc thư mục không được để trống.») hay tạo thư mục tên khoảng trắng')],
      [DONG_DLG + '; đọc lưới', 'Có dòng mới tên trống → chép; không có → chép'],
      DON], 'Negative'),

  t('HKG_TVT_27', 'Tên thư mục có 2 khoảng trắng đầu và cuối → ghi nhận tên lưu có cắt khoảng trắng', PD, TD('TVT_27') + ' (gõ kèm 2 dấu cách đầu và cuối)',
    [[VAO_CN + ' → ' + TAO_TM('2 dấu cách + `QA-AUTOTEST TVT_27 <RUN_ID> TM` + 2 dấu cách'), 'Tạo được; dòng mới ở lưới'],
      [CHON(TM('TVT_27')) + ' → «Đổi tên» → ' + LEN, GHI('Q-HKG-213', 'độ dài = 30 + độ dài RUN_ID (đã cắt) hay còn khoảng trắng hai đầu')],
      ['Bấm X / Hủy đóng dialog đổi tên (không lưu)', 'Tên giữ nguyên'],
      DON], 'Positive'),

  t('HKG_TVT_28', 'Tên thư mục có dấu và ký tự đặc biệt «Biên bản #1 (Đợt 2) & ‘ý kiến’» → hiện đúng từng ký tự ở lưới, cây, đường dẫn', PD, TD_MOI + ' · thư mục ' + TM('TVT_28', 'Biên bản #1 (Đợt 2) & ‘ý kiến’'),
    [[VAO_CN + ' → ' + TAO_TM(TM('TVT_28', 'Biên bản #1 (Đợt 2) & ‘ý kiến’')), 'Tạo được: dòng hiện đúng từng ký tự, không thành `&amp;` hay `&#39;`; bị chặn → chép thông báo, ' + GHI('Q-HKG-213', 'ký tự nào bị cấm')],
      [VAO(TM('TVT_28', 'Biên bản #1 (Đợt 2) & ‘ý kiến’')), 'Đường dẫn hiện đúng tên'],
      ['Nhìn cây trái', 'Nút cây hiện đúng tên'],
      DON], 'Positive'),

  t('HKG_TVT_29', 'Tên thư mục chứa «/» (`… A/B`) → không sinh thư mục lồng A › B; ghi nhận chặn / báo', PD.concat([PRE_PATH]), 'Tên `QA-AUTOTEST TVT_29 <RUN_ID> A/B`',
    [[VAO_CN + ' → ' + TAO_TM('`QA-AUTOTEST TVT_29 <RUN_ID> A/B`'), GHI('Q-HKG-213', 'chặn / báo / thay ký tự «/»')],
      [DONG_DLG + '; đọc lưới và cây', 'Không có thư mục «…A» chứa thư mục con «B» (có → Failed: tên bị hiểu thành đường dẫn); có dòng mới → chép tên thật'],
      DON], 'Negative'),

  t('HKG_TVT_30', 'Tên thư mục chứa `: * ? " < > |` → ghi nhận chặn / báo, không 5xx', PD, 'Tên `QA-AUTOTEST TVT_30 <RUN_ID> a:b*c?d"e<f>g|h`',
    [[VAO_CN + ' → ' + TAO_TM('`QA-AUTOTEST TVT_30 <RUN_ID> a:b*c?d"e<f>g|h`'), GHI('Q-HKG-213', 'chặn / báo / tạo được; chữ báo')],
      [DONG_DLG + '; đọc lưới', 'Có dòng mới → tên hiện đúng nguyên văn dạng text; không trắng trang'],
      DON], 'Negative'),

  t('HKG_TVT_31', 'Tên thư mục `..` → không tạo thư mục thoát ra ngoài Thư viện cá nhân, không đổi vị trí thư mục khác', PD.concat([NET, PRE_PATH]), 'Thư mục ' + TM('TVT_31', 'TM-A') + ' › ' + TM('TVT_31', 'TM-B') + '; tên `..` là dữ liệu thăm dò',
    [[DUNG('TVT_31', 'TM-A') + ' → ' + TAO_TM(TM('TVT_31', 'TM-B')) + ' → ' + VAO(TM('TVT_31', 'TM-B')) + ' → ' + TAO_TM('`..`'), GN('chặn / báo / tạo được')],
      [DONG_DLG + '; đọc lưới TM-B và đường dẫn', 'Chép: có dòng «..» mới không; đường dẫn vẫn là TM-B'],
      ['Về TM-A, rồi về «Thư viện cá nhân», rồi ' + VE_GOC + ', rồi ' + VAO_DC + '; đọc lưới từng nơi, chép số dòng', 'Không có thư mục mới ngoài TM-A / TM-B; TM-A vẫn còn TM-B; 2 dòng gốc đúng tên'],
      ['Nếu TM-B có dòng «..»: vào lại TM-B, nhấp đúp dòng đó, đọc đường dẫn', 'Mở thư mục rỗng nằm trong TM-B (đường dẫn kết thúc bằng «..» trong TM-B); ra TM-A / gốc / thư viện khác → Failed. KHÔNG chọn dòng «..» để Xóa / Đổi tên'],
      ['Sau case (chạy bất kể kết quả): về «Thư viện cá nhân» → ' + CHON(TM('TVT_31', 'TM-A')) + ' → ' + XOA_XN + ' → đọc lại «Thư viện cá nhân» và «Thư viện dùng chung»', 'TM-A mất; các dòng khác của Thư viện cá nhân / dùng chung còn đủ như số dòng chép ở bước 3; thiếu dòng nào → dừng lô, báo QA ngay, CLEANUP_FAILED']], 'Negative'),

  t('HKG_TVT_32', 'Tên thư mục có emoji «Thư mục 📁» → ghi nhận lưu / hiển thị', PD, TD_MOI + ' · thư mục ' + TM('TVT_32', 'Thư mục 📁'),
    [[VAO_CN + ' → ' + TAO_TM(TM('TVT_32', 'Thư mục 📁')), GHI('Q-HKG-85', 'tạo được không, emoji hiện đúng hay thành «?»')],
      ['Bấm «Làm mới»; đọc tên ở lưới và cây', 'Tên hiện như lúc tạo (lệch → chép)'],
      DON], 'Negative'),

  t('HKG_TVT_33', 'Tạo thư mục trùng tên thư mục đã có cùng cấp → ghi nhận chặn / tự đổi tên / gộp; tệp trong thư mục cũ không mất', PD, TD('TVT_33', ' · tệp ' + F('TVT_33', PDF, 'Bên trong.pdf') + ' trong thư mục'),
    [[DUNG('TVT_33') + ' → ' + TAI(F('TVT_33', PDF, 'Bên trong.pdf')), TAI_OK(TU('TVT_33', 'Bên trong.pdf'))],
      ['Lên «Thư viện cá nhân» → ' + TAO_TM(TM('TVT_33')) + ' (cùng tên lần nữa)', GHI('Q-HKG-213', 'chặn (chép chữ báo) / tự đổi tên (vd thêm «(1)») / gộp')],
      [DONG_DLG + '; ' + DEM('TVT_33'), 'Chép số dòng và tên thật'],
      ['Vào từng thư mục có tên bắt đầu `QA-AUTOTEST TVT_33 <RUN_ID> TM`', 'Tệp ' + TU('TVT_33', 'Bên trong.pdf') + ' còn ở một trong các thư mục (không còn ở đâu → Failed: mất dữ liệu)'],
      DON], 'Negative'),

  t('HKG_TVT_34', 'Tên thư mục chỉ khác HOA / thường thư mục đã có → ghi nhận coi là trùng hay khác', PD, TD_MOI + ' · thư mục ' + TM('TVT_34', 'Hoa') + ' và `qa-autotest tvt_34 <RUN_ID> hoa`',
    [[VAO_CN + ' → ' + TAO_TM(TM('TVT_34', 'Hoa')), TM_OK(TM('TVT_34', 'Hoa'))],
      [TAO_TM('`qa-autotest tvt_34 <RUN_ID> hoa`'), GHI('Q-HKG-76', 'coi là trùng (chặn / đổi tên) hay tạo thư mục thứ hai') + ' (Q-HKG-213)'],
      [DONG_DLG + '; ' + DEM('TVT_34'), 'Chép'],
      DON], 'Negative'),

  t('HKG_TVT_35', 'Dán tên thư mục 300 ký tự → ghi số ký tự ô nhận và tên lưu được; lưới / cây không vỡ (300 là mẫu, không phải ngưỡng)', PD.concat(['- 300 ký tự là dữ liệu thăm dò, không phải ngưỡng (K-01): chỉ ghi số đo']), 'Tên = ' + CHUOI(300).replace('<MÃ>', 'TVT_35'),
    [[VAO_CN + ' → bấm «Thư mục mới» → dán tên ở Test Data vào ô', 'Ô nhận chuỗi'],
      [LEN.replace('bấm', 'Bấm'), GHI('Q-HKG-213', 'số ký tự ô nhận (maxlength nếu có)')],
      ['Bấm «Tạo»', 'Tạo được hoặc báo rõ; không 5xx'],
      ['Nếu tạo được: chọn dòng → «Đổi tên» → đọc độ dài tên đã lưu (như bước 2) → X; nhìn lưới, cây', GHI('Q-HKG-213', 'độ dài lưu được') + '; lưới / cây không vỡ, tên dài cắt «…»'],
      DON], 'Boundary'),

  t('HKG_TVT_36', 'Bấm «Tạo» 2 lần thật nhanh → chỉ 1 thư mục', PD.concat([NET]), TD('TVT_36'),
    [[VAO_CN + ' → bấm «Thư mục mới» → nhập ' + TM('TVT_36'), 'Ô có tên'],
      ['Double-click nút «Tạo» → bấm «Làm mới»', 'Đúng 1 dòng ' + TM('TVT_36') + ' ở lưới sau «Làm mới» (2 dòng → Failed); Network chép số request tạo thư mục và thân phản hồi của request thứ hai (có `error` / báo trùng → chép)'],
      DON], 'Negative'),

  t('HKG_TVT_37', 'Nhập dở tên thư mục → Esc / X / bấm ra ngoài dialog → ghi nhận đóng hay giữ; không tạo thư mục', PD, TD('TVT_37') + ' (không được tạo)',
    [[VAO_CN + ' → bấm «Thư mục mới» → nhập ' + TM('TVT_37') + ' (chưa bấm «Tạo») → nhấn Esc', GHI('Q-HKG-68', 'dialog đóng hay giữ')],
      ['Nếu còn mở: bấm ra ngoài dialog', GHI('Q-HKG-68', 'đóng hay giữ')],
      ['Nếu còn mở: bấm X', 'Dialog đóng'],
      ['Đọc lưới', 'Không có dòng ' + TM('TVT_37') + ' (có → Failed: đóng dialog mà vẫn tạo)'],
      DON], 'UI'),

  // ───────── UC-05 Tải lên ─────────
  t('HKG_TVT_38', 'Tải 1 PDF 100KB vào thư mục QA trong Thư viện cá nhân → dialog «Tải lên tệp», tệp ở lưới đúng tên, request tải lên 2xx', P_TV.concat([PRE_FX, NET, '- Bước dựng thư mục dùng thao tác của HKG_TVT_21; không tạo được thư mục → case này Blocked (R-55)']), TD('TVT_38', ' · tệp ' + F('TVT_38', PDF, 'Tài liệu.pdf')),
    [[DUNG('TVT_38'), 'Đứng trong ' + TM('TVT_38') + ', lưới rỗng'],
      ['Bấm «Tải lên»', 'Mở hộp chọn tệp của hệ điều hành (ô chọn tệp có `accept` gồm `.pdf` — Observed)'],
      ['Chọn tệp ở Test Data → Open', 'Dialog «Tải lên tệp» hiện tên tệp và tiến trình; kết thúc không báo lỗi; Network có request tải lên 2xx (ghi tên request thật)'],
      [DONG_DLG + '; đọc lưới', TAI_OK(TU('TVT_38', 'Tài liệu.pdf'))],
      ['Nhấn F5 → vào lại ' + TM('TVT_38'), 'Tệp còn'],
      DON], 'Happy path'),

  t('HKG_TVT_39', 'Tải lên tại gốc «Thư viện văn bản» → «Đã hủy tải lên tệp», không có request tải lên, không có tệp mới — ghi nhận chữ thông báo', P_TV.concat([PRE_FX, NET]), 'Tệp ' + F('TVT_39', PDF, 'Gốc.pdf') + ' (không được lên)',
    [['Đứng ở gốc «Thư viện văn bản»; bấm «Tải lên» → chọn tệp ở Test Data', '«Đã hủy tải lên tệp» (Observed); Network không có request tải lên; ' + GHI('Q-HKG-216', 'chữ «Đã hủy tải lên tệp» có phải thông báo đúng cho việc chặn tải lên ở gốc (tạo thư mục ở gốc báo khác — HKG_TVT_23)')],
      [DONG_DLG + '; đọc lưới gốc', 'Đúng 2 dòng; không có ' + TU('TVT_39', 'Gốc.pdf')],
      [VAO_CN + ' → ' + TIM('`TVT_39 <RUN_ID>`'), '«Không có kết quả» (tệp không lọt vào thư viện cá nhân)'],
      DON], 'Negative'),

  t('HKG_TVT_40', 'Chọn 3 tệp hợp lệ trong một lần chọn → đủ 3 tệp ở lưới', PDN, TD('TVT_40', ' · tệp ' + F('TVT_40', PDF, 'Một.pdf') + ', ' + F('TVT_40', DOCX, 'Hai.docx') + ', ' + F('TVT_40', JPG, 'Ba.jpg')),
    [[DUNG('TVT_40'), 'Đứng trong thư mục'],
      ['Bấm «Tải lên» → trong hộp chọn tệp giữ Ctrl chọn cả 3 tệp ở Test Data → Open', 'Dialog «Tải lên tệp» liệt kê đủ 3 tệp (ô chọn tệp `multiple` — Observed)'],
      ['Chờ xong, ' + DONG_DLG + '; đọc lưới', 'Đủ 3 dòng đúng tên; Network 3 lần tải 2xx hoặc 1 request chứa 3 tệp (ghi)'],
      DON], 'Positive'),

  t('HKG_TVT_41', 'Tải lên khi đang ở thư mục cấp 2 → tệp ở đúng thư mục cấp 2, không ở thư mục cha', PD, TD_MOI + ' · thư mục ' + TM('TVT_41', 'TM-A') + ' › ' + TM('TVT_41', 'TM-B') + ' · tệp ' + F('TVT_41', PDF, 'Cấp 2.pdf'),
    [[DUNG('TVT_41', 'TM-A') + ' → ' + TAO_TM(TM('TVT_41', 'TM-B')) + ' → ' + VAO(TM('TVT_41', 'TM-B')), 'Đứng trong TM-B'],
      [TAI(F('TVT_41', PDF, 'Cấp 2.pdf')), TAI_OK(TU('TVT_41', 'Cấp 2.pdf'))],
      ['Lên TM-A (đường dẫn)', 'TM-A chỉ có dòng TM-B, không có tệp'],
      DON], 'Positive'),

  t('HKG_TVT_42', 'Lần lượt từng đuôi trong `accept` (doc, docx, xls, xlsx, txt, ppt, pptx, pdf, jpg, png, jpeg, zip) → đều tải lên được, tên đúng', PD, TD('TVT_42', ' · bản sao đổi tên `QA-AUTOTEST TVT_42 <RUN_ID> <đuôi>.<đuôi>` của ' + FX('valid/valid_doc_50KB.doc') + ', `valid_docx_50KB.docx`, `valid_xls_50KB.xls`, `valid_xlsx_50KB.xlsx`, `valid_txt_1KB.txt`, `valid_ppt_50KB.ppt`, `valid_pptx_50KB.pptx`, `valid_pdf_100KB.pdf`, `valid_jpg_500KB.jpg`, `valid_png_500KB.png`, `valid_jpeg_500KB.jpeg` (thư mục `valid/`) và ' + FX('archive/archive_zip_chua_pdf_hop_le.zip')),
    [[DUNG('TVT_42'), 'Đứng trong thư mục'],
      ['Tải lên lần lượt (mỗi lần một tệp) doc, docx, txt, pdf', 'Mỗi tệp lên không báo lỗi; 4 dòng đúng tên'],
      ['Tải lên lần lượt xls, xlsx, ppt, pptx', 'Thêm 4 dòng đúng tên'],
      ['Tải lên lần lượt jpg, jpeg, png', 'Thêm 3 dòng đúng tên'],
      ['Tải lên zip', 'Thêm 1 dòng; tổng 12 dòng (đuôi nào bị chặn → chép chữ báo, Failed phần đuôi đó: có trong `accept` mà không nhận)'],
      DON], 'Positive'),

  t('HKG_TVT_43', 'Đuôi mp4, mp3 (có trong `accept`) → tải lên được', PD.concat(['- Cần 1 tệp `.mp4` và 1 tệp `.mp3` nhỏ (≤ 1MB, dữ liệu thăm dò tự chuẩn bị — bộ `shared/upload-fixtures` không có); không có → case Blocked']), TD('TVT_43', ' · tệp đổi tên `QA-AUTOTEST TVT_43 <RUN_ID> Video.mp4`, `QA-AUTOTEST TVT_43 <RUN_ID> Âm thanh.mp3`'),
    [[DUNG('TVT_43'), 'Đứng trong thư mục'],
      [TAI('`…Video.mp4`'), TAI_OK(TU('TVT_43', 'Video.mp4'))],
      [TAI('`…Âm thanh.mp3`'), TAI_OK(TU('TVT_43', 'Âm thanh.mp3'))],
      DON], 'Positive'),

  t('HKG_TVT_44', 'Tệp `.exe` → «Loại tệp không được phép», không lên', PDN, TD('TVT_44', ' · tệp ' + F('TVT_44', 'invalid/invalid_exe_10KB.exe', 'Chạy.exe')),
    [[DUNG('TVT_44'), 'Đứng trong thư mục'],
      ['Bấm «Tải lên» → chọn tệp ở Test Data' + TAT_CA, '«Loại tệp không được phép» (Observed); Network không có request tải lên 2xx; ' + CT_TV],
      [DONG_DLG + '; đọc lưới', 'Không có dòng `.exe`'],
      DON], 'Negative'),

  t('HKG_TVT_45', 'Tệp hai đuôi `Hóa đơn.pdf.exe` → bị chặn như `.exe`', PDN, TD('TVT_45', ' · tệp ' + F('TVT_45', 'security/security_double_ext_hoa-don.pdf.exe', 'Hóa đơn.pdf.exe')),
    [[DUNG('TVT_45'), 'Đứng trong thư mục'],
      ['Bấm «Tải lên» → chọn tệp ở Test Data' + TAT_CA, 'Bị chặn như HKG_TVT_44 (chữ «Loại tệp không được phép»); lên được → Failed (đuôi cuối là `.exe`)'],
      [DONG_DLG + '; đọc lưới', 'Không có dòng `…pdf.exe`'],
      DON], 'Negative'),

  t('HKG_TVT_46', 'Đuôi ngoài `accept` nhưng không nguy hiểm (`.csv`) → ghi nhận chặn hay nhận', PD, TD('TVT_46', ' · tệp ' + F('TVT_46', 'valid/valid_csv_1KB.csv', 'Bảng.csv')),
    [[DUNG('TVT_46'), 'Đứng trong thư mục'],
      ['Bấm «Tải lên» → chọn tệp ở Test Data' + TAT_CA, GHI('Q-HKG-212', 'chặn («Loại tệp không được phép»?) hay nhận `.csv` (không có trong `accept`)')],
      [DONG_DLG + '; đọc lưới', 'Chép có / không có dòng `.csv`'],
      DON], 'Negative'),

  t('HKG_TVT_47', 'Đuôi viết hoa `.PDF` → ghi nhận nhận như `.pdf`', PD, TD('TVT_47', ' · tệp ' + F('TVT_47', PDF, 'Hoa.PDF')),
    [[DUNG('TVT_47'), 'Đứng trong thư mục'],
      ['Bấm «Tải lên» → chọn tệp ở Test Data' + TAT_CA, GHI('Q-HKG-212', 'đuôi viết hoa có được nhận như đuôi thường')],
      [DONG_DLG + '; đọc lưới', 'Lên được → tên giữ `.PDF` hay đổi thành `.pdf` — chép'],
      DON], 'Positive'),

  t('HKG_TVT_48', 'Nội dung tệp chạy được (PE) đổi đuôi `.pdf` → cho nhận theo đuôi', PD, TD('TVT_48', ' · tệp ' + F('TVT_48', 'mime-mismatch/mismatch_pe_content_as_pdf.pdf', 'Giả.pdf')),
    [[DUNG('TVT_48'), 'Đứng trong thư mục'],
      [TAI(F('TVT_48', 'mime-mismatch/mismatch_pe_content_as_pdf.pdf', 'Giả.pdf')), 'Cho nhận theo đuôi .pdf (D-99 / N-24 / #8515 Done). Chặn / không lên lưới → Failed'],
      ['Nếu vẫn lên được: chọn dòng → «Tải xuống» — ghi Failed kèm tên/kiểu tải về', 'Không được lên; nếu lên: trình duyệt tải về, không tự chạy'],
      DON], 'Negative'),

  t('HKG_TVT_49', 'Tệp 0 byte → ghi nhận chặn / nhận, chữ báo', PD, TD('TVT_49', ' · tệp ' + F('TVT_49', 'empty/empty_pdf_0B.pdf', 'Rỗng.pdf')),
    [[DUNG('TVT_49'), 'Đứng trong thư mục'],
      [TAI(F('TVT_49', 'empty/empty_pdf_0B.pdf', 'Rỗng.pdf')), GHI('Q-HKG-212', 'tệp 0 byte bị chặn hay nhận; chữ báo')],
      [DONG_DLG + '; đọc lưới', 'Chép có / không có dòng'],
      DON], 'Boundary'),

  t('HKG_TVT_50', 'Tệp ~50MB → ghi nhận nhận hay chặn, chữ báo, thời gian tải; giao diện không treo', P_TV.concat([PRE_DUNG, PRE_50, PRE_00('Q-HKG-26'), '- Màn thư viện không ghi «Tối đa 50MB» (KS 2026-10-08) — 50MB lấy theo popup tài liệu ở màn khác, chỉ là dữ liệu thăm dò']), TD('TVT_50', ' · tệp ' + F('TVT_50', 'boundary/boundary_pdf_50MB_vuot_moi_nguong.pdf', 'Lớn.pdf')),
    [[DUNG('TVT_50'), 'Đứng trong thư mục'],
      ['Ghi giờ; ' + TAI(F('TVT_50', 'boundary/boundary_pdf_50MB_vuot_moi_nguong.pdf', 'Lớn.pdf')), GHI('Q-HKG-26', 'nhận hay chặn, chữ báo, thời gian từ lúc chọn tới khi xong')],
      ['Bấm «Làm mới»; đọc lưới', 'Giao diện phản hồi (không treo); chép có / không có dòng'],
      DON], 'Boundary'),

  t('HKG_TVT_51', 'Một lần chọn lẫn tệp hợp lệ và `.exe` → ghi nhận: tệp hợp lệ lên, `.exe` báo riêng, hay từ chối cả lô', PD, TD('TVT_51', ' · tệp ' + F('TVT_51', PDF, 'Hợp lệ.pdf') + ', ' + F('TVT_51', 'invalid/invalid_exe_10KB.exe', 'Lỗi.exe')),
    [[DUNG('TVT_51'), 'Đứng trong thư mục'],
      ['Bấm «Tải lên» → giữ Ctrl chọn cả 2 tệp ở Test Data' + TAT_CA + ' → Open', GHI('Q-HKG-212', 'tệp hợp lệ lên và `.exe` báo riêng, hay từ chối cả lô')],
      [DONG_DLG + '; đọc lưới', 'Không có dòng `.exe` (có → Failed, như HKG_TVT_44); chép có / không có `…Hợp lệ.pdf`'],
      DON], 'Negative'),

  t('HKG_TVT_52', 'Tên tệp tiếng Việt có dấu đầy đủ → lưới hiện đúng tên, tải xuống về đúng tên', PD, TD('TVT_52', ' · tệp ' + F('TVT_52', PDF, 'Biên bản họp đợt 2 — Ủy ban.pdf')),
    [[DUNG('TVT_52') + ' → ' + TAI(F('TVT_52', PDF, 'Biên bản họp đợt 2 — Ủy ban.pdf')), 'Dòng hiện đúng từng ký tự `QA-AUTOTEST TVT_52 <RUN_ID> Biên bản họp đợt 2 — Ủy ban.pdf` (không thành ký tự lạ)'],
      [CHON(TU('TVT_52', 'Biên bản họp đợt 2 — Ủy ban.pdf')) + ' → «Tải xuống»', 'Tệp tải về đúng tên từng ký tự (không thành `Bi%C3%AAn…` hay `Bi?n`); mở được PDF'],
      DON], 'Positive'),

  t('HKG_TVT_53', 'Tên tệp 255 ký tự → ghi nhận tải lên được, lưới cắt «…» kèm tooltip, không vỡ cột', PD, TD('TVT_53', ' · bản sao của ' + FX(PDF) + ' đổi tên thành chuỗi 255 ký tự gồm đuôi: `QA-AUTOTEST TVT_53 <RUN_ID> ` + lặp «a» + `.pdf` (đếm bằng `.length`)'),
    [[DUNG('TVT_53'), 'Đứng trong thư mục'],
      [TAI('tệp ở Test Data'), GHI('Q-HKG-213', 'tên 255 ký tự có được nhận; tên lưu có bị cắt')],
      ['Đọc lưới; rê chuột vào ô tên', 'Cột không vỡ, tên dài cắt «…» hoặc xuống dòng; tooltip hiện đủ tên (không có → chép)'],
      DON], 'Boundary'),

  t('HKG_TVT_54', 'Tải lên tệp trùng tên tệp đã có trong cùng thư mục → ghi nhận ghi đè / tự đổi tên / hỏi; chép kích thước tệp còn lại', PD, TD('TVT_54', ' · lần 1: ' + F('TVT_54', PDF, 'Trùng.pdf') + ' (100KB) · lần 2: ' + F('TVT_54', 'valid/valid_pdf_1MB.pdf', 'Trùng.pdf') + ' (1MB, cùng tên)'),
    [[DUNG('TVT_54') + ' → ' + TAI('tệp lần 1 ở Test Data'), TAI_OK(TU('TVT_54', 'Trùng.pdf'))],
      [TAI('tệp lần 2 ở Test Data'), GHI('Q-HKG-213', 'hỏi ghi đè / tự đổi tên (vd «(1)») / ghi đè không hỏi / chặn; chép chữ')],
      [DONG_DLG + '; ' + DEM('TVT_54') + '; mỗi dòng chọn → «Chi tiết» đọc kích thước', 'Chép số dòng và kích thước; ghi đè không hỏi → chép, chưa chấm (Q-HKG-213)'],
      DON], 'Negative'),

  t('HKG_TVT_55', 'Hủy khi đang tải tệp 10MB → ghi nhận tệp có xuất hiện không, không có tệp hỏng ở lưới', PD, TD('TVT_55', ' · tệp ' + F('TVT_55', 'valid/valid_pdf_10MB.pdf', 'Hủy.pdf')),
    [[DUNG('TVT_55'), 'Đứng trong thư mục'],
      ['Bấm «Tải lên» → chọn tệp ở Test Data → khi tiến trình chưa xong bấm nút hủy / X trên dòng tệp trong dialog «Tải lên tệp»', '[ASSUMPTION — error guessing] ' + GN('có nút hủy không; hủy kịp không (mạng nhanh không kịp hủy → vế này Blocked)')],
      [DONG_DLG + ' → «Làm mới»; đọc lưới', 'Không có dòng hỏng (0 byte, tên lạ); có dòng `…Hủy.pdf` → chép kích thước qua «Chi tiết»'],
      DON], 'Exploratory'),

  t('HKG_TVT_56', 'Kéo thả tệp từ máy vào lưới → ghi nhận có hỗ trợ; có thì tệp lên đúng thư mục đang mở (không thay cho gốc dùng chung)', PD, TD('TVT_56', ' · tệp ' + F('TVT_56', PDF, 'Kéo thả.pdf')),
    [[DUNG('TVT_56'), 'Đứng trong thư mục cá nhân vừa tạo'],
      ['Kéo tệp ở Test Data từ cửa sổ thư mục của hệ điều hành thả vào vùng lưới', '[ASSUMPTION — error guessing] ' + GN('có hỗ trợ kéo thả không')],
      ['Nếu có: chờ xong, đọc lưới', TAI_OK(TU('TVT_56', 'Kéo thả.pdf')) + ' (đúng thư mục đang mở — biến thể gốc «Thư viện dùng chung» kiểm ở HKG_TVT_112)'],
      DON], 'Exploratory'),
];

module.exports = CASES;
