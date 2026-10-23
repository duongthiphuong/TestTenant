// HKG_GME_01–75: lối vào & quyền, danh sách, tạo mới bằng trình soạn, sửa, tải lên
const W = require('./_w6');
const G = require('./gme-chung');
const { t, TEN, TIEU, DN, DN_ADMIN, MO, GO, NET, GHI, GN, PENDING, SAN, SPEC_MM, CHINH_TA, NHAN_KHAC, MC, FX, FX_DOI, FX_PRE, PRE_50, PRE_00, CHUOI, XSS } = W;
const { DUNG, TAO_NHAP, CONG_BO, MO_FORM, MO_LAI, DONG_KL, LUU, LUU_OK, P, PF, TD, CHINH_TA_E, KV_5TRUONG, PRE_BM5, DOCX, DOCX_TD, CHON_TEP, CHO_OK, TAI_LEN, TAI_OK, DONG, CHAN, PRE_EN, MO_TS, GO_TS, LUU_TS, TAO_GM, TAO_OK, SUA_GM, PRE_BM, MO_BM, XAC_BM, XEM, XOA, THEM_TV, TV_CN, DON, DON_TV } = G;
const id = (n) => 'HKG_GME_' + String(n).padStart(2, '0');

module.exports = [
  // ───── UC-01 Lối vào & quyền ─────
  t(id(1), 'admin_A: form «Cập nhật phiên họp» có khối «Giấy mời» và «Cấu hình gửi Email»', P, TD('HKG_GME_01'), [
    DUNG('HKG_GME_01'),
    [MO_FORM('HKG_GME_01'), 'Trong «Cấu hình nâng cao» có «Danh sách giấy mời», «Tạo mới giấy mời từ biểu mẫu», «Chọn từ thư viện tài liệu» và vùng «Kéo thả tập giấy mời vào đây hoặc nhấn để chọn tệp từ máy tính» (quan sát 2026-10-22)'],
    ['Cuộn tới khối «Cấu hình gửi Email»', 'Có công tắc «Gửi Email» ở trạng thái Tắt; không thấy «Chọn mẫu email» khi Tắt (Observed); ' + CHINH_TA_E('CHGES_1')],
    DONG_KL,
    DON,
  ], 'Happy path'),

  t(id(2), 'Form Thêm mới phiên, form Sửa phiên Bản nháp và phiên Công bố: ghi nhận có khối Giấy mời / Email không', [DN_ADMIN, MO, GO], W.TD_MOI + ' · phiên Bản nháp ' + TIEU('HKG_GME_02', ' Phiên') + ' và phiên Công bố ' + TIEU('HKG_GME_02', ' Phiên CB') + ' (Gửi Email tắt, thành phần chu_tri · thu_ky · thanh_vien · ho_tro)', [
    ['Bấm «Thêm mới» → form Thêm mới phiên → cuộn hết form', GN('form Thêm mới có khối «Giấy mời» / «Cấu hình gửi Email» không') + ' — chụp toàn form'],
    'Bấm «Hủy» / «Đóng» form Thêm mới (không lưu)',
    'Ở «Phiên họp»: ' + TAO_NHAP('HKG_GME_02'),
    [MO_FORM('HKG_GME_02'), GN('form Sửa phiên Bản nháp có khối «Giấy mời» / «Cấu hình gửi Email» không') + ' (Observed — khảo sát 2026-10-08 chưa mở form này) — chụp toàn form'],
    DONG_KL,
    ['Ở «Phiên họp»: ' + TAO_NHAP('HKG_GME_02', '', ' Phiên CB').replace(' → bấm «Lưu» ở chân trang (phiên ở Bản nháp)', CONG_BO), 'Dòng ' + TIEU('HKG_GME_02', ' Phiên CB') + ' ở trạng thái «Công bố». Trạng thái khác → bước sau Blocked (bước dựng, E-05)'],
    [W.MO_PHIEN + ' → tìm ' + TIEU('HKG_GME_02', ' Phiên CB') + ' → icon «Sửa» trên dòng → form «Cập nhật phiên họp» → tab «Thông tin phiên họp»', 'Có khối «Giấy mời» và khối «Cấu hình gửi Email» (Observed KS 2026-10-08). Phiên Công bố không có hai khối → Failed và mọi case khác của sheet Giấy mời & Email Blocked (R-55, R-79)'],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(3), 'thanh_vien ở màn chờ chỉ có «Xem giấy mời» · «Tải giấy mời», không có thao tác sửa / xóa', P, TD('HKG_GME_03', ' · ' + DOCX_TD('HKG_GME_03')), [
    DUNG('HKG_GME_03'),
    [MO_FORM('HKG_GME_03') + ' → chép URL trên thanh địa chỉ lúc form đang mở (= URL_SUA)', 'Ghi URL_SUA; URL không đổi khi mở form (form chỉ là hộp thoại) → ghi lại, bước 7 Blocked'],
    [TAI_LEN(DOCX('HKG_GME_03')), TAI_OK(DOCX('HKG_GME_03'))],
    [LUU, LUU_OK],
    [MC('thanh_vien', 'HKG_GME_03', ' Phiên'), 'Mục «Giấy mời <tên tệp>» có đúng 2 nút «Xem giấy mời» · «Tải giấy mời» (Observed); không có nút / icon Sửa, Xóa, Tải lên, Tạo mới giấy mời'],
    ['Ở màn chờ chuột phải / rê chuột lên mục giấy mời', 'Không hiện menu thao tác sửa / xóa'],
    ['Vẫn đăng nhập `thanh_vien`, dán URL_SUA (lấy từ cửa sổ admin ở bước 2) vào thanh địa chỉ → Enter', 'Không mở được form (chuyển trang, báo không có quyền hoặc 403); mở được và thấy khối «Giấy mời» → Failed'],
    DON,
  ], 'Positive'),

  t(id(4), 'chu_tri: ghi nhận có mở được form Sửa phiên và khối Giấy mời không', P.concat([PENDING('Q-HKG-94', 'chu_tri có quyền sửa giấy mời không')]), TD('HKG_GME_04'), [
    DUNG('HKG_GME_04'),
    'Đăng xuất, ' + DN('chu_tri').slice(2) + ' → Menu «Quản lý phiên họp» → «Phiên họp» → tìm ' + TIEU('HKG_GME_04', ' Phiên'),
    ['Ghi nhận dòng phiên có icon «Sửa» không; có → bấm → form → cuộn tới khối «Giấy mời»', GHI('Q-HKG-94', 'chu_tri thấy / dùng được khối Giấy mời')],
    'Có khối → không thêm / xóa gì → «Đóng» form không Lưu',
    DON,
  ], 'Exploratory'),

  t(id(5), 'Tài khoản không có quyền Sửa phiên không thêm / xóa được giấy mời', P.concat([PENDING('Q-HKG-01', 'ma trận quyền chưa có — tài khoản nào «không có quyền Sửa phiên» (Q-HKG-167)')]), TD('HKG_GME_05'), [
    DUNG('HKG_GME_05'),
    'Đăng xuất, ' + DN('thanh_vien').slice(2) + ' → mở Menu trái, ghi các mục thấy được',
    ['Có «Quản lý phiên họp › Phiên họp» → tìm phiên của case → ghi nhận icon «Sửa»', 'Không có mục menu / không có icon «Sửa» / mở «Cấu hình nâng cao» nhưng không có «Tạo mới giấy mời từ biểu mẫu», vùng thả giấy mời, «Xóa». ' + GHI('Q-HKG-01', 'tài khoản nào thuộc nhóm không quyền')],
    'Thấy được khối Giấy mời → không thêm gì, «Đóng» không Lưu',
    DON,
  ], 'Negative'),

  t(id(6), 'Chưa đăng nhập mở thẳng URL tải giấy mời đã chép → không nhận được nội dung', P.concat([NET]), TD('HKG_GME_06', ' · ' + DOCX_TD('HKG_GME_06')), [
    DUNG('HKG_GME_06'),
    MO_FORM('HKG_GME_06'),
    TAI_LEN(DOCX('HKG_GME_06')),
    [LUU, LUU_OK],
    MO_FORM('HKG_GME_06'),
    ['Ở ' + DONG(DOCX('HKG_GME_06')) + ' bấm «Tải xuống» → ở Network chép Request URL của request tải tệp (= URL_GM) và ghi request có header `Authorization` không', 'Tải về được tệp, mở ra có dòng `Giấy mời QA HKG_GME_06 <RUN_ID> GM`'],
    ['Ở cửa sổ `admin_A` đang đăng nhập mở tab mới → dán URL_GM → Enter', 'Xem / tải được nội dung giấy mời (đối chứng)'],
    ['Mở cửa sổ ẩn danh (chưa đăng nhập) → dán URL_GM → Enter', 'Admin xem được (đối chứng, bước 7); ẩn danh không xem được: 401 / 403 / chuyển về trang đăng nhập. Admin cũng không xem được → Blocked (URL sai), không Passed. Ẩn danh tải được nội dung giấy mời → Failed (lộ tài liệu cho người chưa đăng nhập)'],
    'Đóng cửa sổ ẩn danh, xóa tệp đã tải về máy',
    DON,
  ], 'Security'),

  // ───── UC-02 Danh sách & tìm ─────
  t(id(7), 'Tổng thể khối Giấy mời: font, chính tả, căn lề, zoom 80% / 200%', P, TD('HKG_GME_07', ' · ' + DOCX_TD('HKG_GME_07')), [
    DUNG('HKG_GME_07'),
    MO_FORM('HKG_GME_07'),
    [TAI_LEN(DOCX('HKG_GME_07')), TAI_OK(DOCX('HKG_GME_07'))],
    ['Quan sát khối «Giấy mời»: nút, ô tìm, tiêu đề cột, dòng, icon', 'Cùng font với form; nút / ô / cột thẳng hàng; ' + CHINH_TA_E('BMTPH_1')],
    ['Ctrl + «-» về 80%, rồi Ctrl + «+» lên 200%', 'Không chồng chữ, không mất nút, icon hành động vẫn bấm được (cuộn ngang được nếu cần)'],
    'Ctrl + 0 về 100% → ' + DONG_KL,
    DON,
  ], 'UI'),

  t(id(8), 'Phiên có 2 giấy mời (1 tải lên, 1 tạo mới): bảng 2 dòng, cột Tiêu đề đúng', P.concat([PRE_EN]), TD('HKG_GME_08', ' · ' + DOCX_TD('HKG_GME_08', 'TL') + ' · giấy mời tạo mới tên ' + TEN('HKG_GME_08', 'TM')), [
    DUNG('HKG_GME_08'),
    MO_FORM('HKG_GME_08'),
    TAI_LEN(DOCX('HKG_GME_08', 'TL')),
    [TAO_GM('HKG_GME_08', 'TM'), TAO_OK(TEN('HKG_GME_08', 'TM'))],
    ['Đọc bảng Giấy mời', 'Đúng 2 dòng: ' + DOCX('HKG_GME_08', 'TL') + ' và ' + TEN('HKG_GME_08', 'TM') + '; mỗi dòng đủ icon hành động. ' + GHI('Q-HKG-72', 'thứ tự dòng (mới nhất trên / dưới) và có phân trang không')],
    [LUU, LUU_OK],
    [MO_LAI('HKG_GME_08'), 'Vẫn 2 dòng, tên như trước khi Lưu'],
    DONG_KL,
    DON,
  ], 'Positive'),

  t(id(9), 'Tìm theo tên giấy mời đầy đủ → chỉ còn dòng đó', P.concat([PRE_EN]), TD('HKG_GME_09', ' · 2 giấy mời tạo mới ' + TEN('HKG_GME_09', 'A') + ', ' + TEN('HKG_GME_09', 'B')), [
    DUNG('HKG_GME_09'),
    MO_FORM('HKG_GME_09'),
    TAO_GM('HKG_GME_09', 'A'),
    [TAO_GM('HKG_GME_09', 'B'), 'Bảng 2 dòng'],
    ['Ô «Tìm kiếm theo tên giấy mời» gõ ' + TEN('HKG_GME_09', 'A') + ' → Enter (không Enter thì chờ 2 giây, ghi tìm tự động hay cần Enter)', 'Chỉ còn dòng ' + TEN('HKG_GME_09', 'A') + ' (BMTPH_3)'],
    ['Xóa trống ô tìm', 'Bảng hiện lại 2 dòng'],
    DONG_KL,
    DON,
  ], 'Happy path'),

  t(id(10), 'Tìm chuỗi con `<RUN_ID>` → mọi giấy mời chứa chuỗi; xóa từ khóa → đủ dòng', P.concat([PRE_EN]), TD('HKG_GME_10', ' · 2 giấy mời ' + TEN('HKG_GME_10', 'A') + ', ' + TEN('HKG_GME_10', 'B')), [
    DUNG('HKG_GME_10'),
    MO_FORM('HKG_GME_10'),
    TAO_GM('HKG_GME_10', 'A'),
    TAO_GM('HKG_GME_10', 'B'),
    ['Ô tìm gõ `<RUN_ID>` (giá trị thật) → Enter', 'Cả 2 dòng hiện'],
    ['Ô tìm gõ ` B` cuối tên (chuỗi con `<RUN_ID> B`) → Enter', 'Chỉ dòng B (BMTPH_4)'],
    ['Xóa trống ô tìm', '2 dòng'],
    DONG_KL,
    DON,
  ], 'Positive'),

  t(id(11), 'Tìm tên không tồn tại → bảng rỗng, chữ thông báo rỗng', P, TD('HKG_GME_11', ' · ' + DOCX_TD('HKG_GME_11')), [
    DUNG('HKG_GME_11'),
    MO_FORM('HKG_GME_11'),
    TAI_LEN(DOCX('HKG_GME_11')),
    ['Ô tìm gõ `QA-AUTOTEST HKG_GME_11 <RUN_ID> KHONGCO` → Enter', 'Bảng không còn dòng; chữ thông báo rỗng: spec BMTPH_5 ghi «Không có dữ liệu nào để hiển thị», UI khi rỗng hiện «Không có hồ sơ để hiển thị» (Observed) — chép chữ thật; khác «Không có dữ liệu nào để hiển thị» → ' + SPEC_MM],
    DONG_KL,
    DON,
  ], 'Negative'),

  t(id(12), 'Tìm chữ thường / không dấu với tên có dấu — ghi nhận', P.concat([PRE_EN]), TD('HKG_GME_12', ' · giấy mời tên ' + TEN('HKG_GME_12', 'Giấy mời Hội đồng')), [
    DUNG('HKG_GME_12'),
    MO_FORM('HKG_GME_12'),
    TAO_GM('HKG_GME_12', 'Giấy mời Hội đồng'),
    ['Ô tìm gõ `giấy mời hội đồng` (thường) → Enter', GHI('Q-HKG-76', 'tìm phân biệt HOA-thường không')],
    ['Ô tìm gõ `Giay moi Hoi dong` (không dấu) → Enter', GHI('Q-HKG-76', 'tìm không dấu ra tên có dấu không')],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(13), 'Từ khóa `%`, `_`, `</td>` → không lỗi, ô tìm hiện nguyên văn', P.concat([PRE_EN]), TD('HKG_GME_13', ' · 1 giấy mời ' + TEN('HKG_GME_13', 'GM') + ' · từ khóa thăm dò `%`, `_`, `</td>`'), [
    DUNG('HKG_GME_13'),
    MO_FORM('HKG_GME_13'),
    TAO_GM('HKG_GME_13', 'GM'),
    ['Ô tìm gõ `%` → Enter', GHI('Q-HKG-135', '`%` khớp tất cả (ký tự đại diện) hay khớp nguyên văn')],
    ['Ô tìm gõ `_` → Enter', GHI('Q-HKG-135', '`_` khớp như ký tự đại diện không')],
    ['Ô tìm gõ `</td>` → Enter', 'Ô tìm hiện nguyên văn `</td>`; bảng không vỡ cột; ' + SAN],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  // ───── UC-03 Tạo mới bằng trình soạn ─────
  t(id(14), 'Bấm «Tạo mới giấy mời» → trình soạn đủ thanh công cụ, font mặc định, chân Lưu · Hủy', P, TD('HKG_GME_14'), [
    DUNG('HKG_GME_14'),
    MO_FORM('HKG_GME_14'),
    [MO_TS, 'Mở trình soạn tiêu đề «Tạo mới giấy mời họp»; thanh công cụ có Open · Mở biểu mẫu · Cập nhật thông tin · Undo · Redo · Image · Table · Link · Bookmark · Table of Contents · Find · Xuất · Xuất PDF; có ngăn comment / theo dõi thay đổi; chân có «Lưu» · «Hủy» (Observed)'],
    ['Đọc ô font / cỡ chữ mặc định ở vùng soạn', 'Ghi giá trị thật (KS thấy Calibri 11). Spec BMTPH_39 không ghi font mặc định của trình soạn giấy mời → chỉ ghi nhận'],
    'Bấm «Hủy» ở trình soạn → ' + DONG_KL,
    DON,
  ], 'UI'),

  t(id(15), 'Nhãn công cụ trình soạn tiếng Anh, «Xuất / Xuất PDF» so với spec', P, TD('HKG_GME_15'), [
    DUNG('HKG_GME_15'),
    MO_FORM('HKG_GME_15'),
    [MO_TS, 'Chép nguyên văn mọi nhãn / tooltip trên thanh công cụ'],
    ['So với spec BMTPH_39 (danh sách nút của trình soạn: Mở, Hoàn tác, Làm lại, Hình ảnh, Bảng, Liên kết, Đánh dấu trang, Mục lục, Tìm kiếm, Tải xuống, Tải xuống PDF)', 'Nhãn tiếng Anh (Open, Undo, Redo, Image, Table, Link, Bookmark, Table of Contents, Find) trên giao diện tiếng Việt và «Xuất / Xuất PDF» → ' + SPEC_MM + '. ' + PENDING('Q-HKG-188', 'nhãn trình soạn có phải Việt hóa không')],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'UI'),

  t(id(16), 'Open: chọn tệp Word .docx (và .doc) → nội dung tệp hiện ở vùng soạn', PF.concat([PRE_EN]), TD('HKG_GME_16', ' · ' + DOCX_TD('HKG_GME_16', 'MO') + ' · ' + FX_DOI('HKG_GME_16', 'valid/valid_doc_50KB.doc', 'MO.doc') + ' (tệp .doc chỉ đúng magic — không mở được thì ghi, không Failed)'), [
    DUNG('HKG_GME_16'),
    MO_FORM('HKG_GME_16'),
    MO_TS,
    ['Bấm «Open» → chọn ' + DOCX('HKG_GME_16', 'MO'), 'Vùng soạn hiện dòng `Giấy mời QA HKG_GME_16 <RUN_ID> MO` (BMTPH_40); Network có `POST /api/MeetingInvitations/LoadSFDT` 200 (Observed)'],
    ['Bấm «Open» → chọn tệp .doc của test data', GN('tệp .doc có nạp được không') + ' (spec BMTPH_52 cho Doc, Docx)'],
    'Bấm «Hủy» ở trình soạn → ' + DONG_KL,
    DON,
  ], 'Positive'),

  t(id(17), 'Open: chọn tệp .pdf → không nạp vào vùng soạn', PF.concat([PRE_EN]), TD('HKG_GME_17', ' · ' + FX_DOI('HKG_GME_17', 'valid/valid_pdf_1MB.pdf', 'MO.pdf')), [
    DUNG('HKG_GME_17'),
    MO_FORM('HKG_GME_17'),
    MO_TS,
    ['Bấm «Open» → ghi hộp chọn tệp có lọc đuôi không → chọn «Tất cả tệp» → chọn tệp .pdf', 'Không nạp nội dung PDF vào vùng soạn; có thông báo (chép chữ) hoặc hộp chọn không cho chọn. ' + GN('chữ thông báo')],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(18), 'Undo / Redo (và Ctrl+Z / Ctrl+Y) ở trình soạn giấy mời', P.concat([PRE_EN]), TD('HKG_GME_18'), [
    DUNG('HKG_GME_18'),
    MO_FORM('HKG_GME_18'),
    MO_TS,
    GO_TS('HKG_GME_18', 'UNDO'),
    ['Bấm «Undo»', 'Chữ vừa gõ mất (một phần hoặc hết — ghi)'],
    ['Bấm «Redo»', 'Chữ hiện lại'],
    ['Ctrl+Z rồi Ctrl+Y', 'Giống Undo / Redo'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Positive'),

  t(id(19), 'Image + Table: chèn ảnh PNG và bảng 3 cột × 4 hàng', PF.concat([PRE_EN]), TD('HKG_GME_19', ' · ' + FX_DOI('HKG_GME_19', 'valid/valid_png_500KB.png', 'anh.png')), [
    DUNG('HKG_GME_19'),
    MO_FORM('HKG_GME_19'),
    MO_TS,
    ['Bấm «Image» → chọn ảnh PNG của test data', 'Ảnh hiện tại con trỏ trong vùng soạn (BMTPH_43)'],
    ['Bấm «Table» → 3 cột, 4 hàng → chèn', 'Bảng 3 × 4 hiện; gõ chữ vào ô được (BMTPH_44)'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Positive'),

  t(id(20), 'Link: bôi đen chữ → chèn liên kết', P.concat([PRE_EN]), TD('HKG_GME_20', ' · địa chỉ thăm dò `https://example.org/qa`'), [
    DUNG('HKG_GME_20'),
    MO_FORM('HKG_GME_20'),
    MO_TS,
    GO_TS('HKG_GME_20', 'LINK'),
    ['Bôi đen chữ `LINK` → «Link» → địa chỉ `https://example.org/qa` → xác nhận', 'Chữ thành liên kết (màu / gạch chân)'],
    ['Ctrl + click liên kết', 'Mở tab mới đúng `https://example.org/qa` (BMTPH_45–46)'],
    'Đóng tab mới → «Hủy» → ' + DONG_KL,
    DON,
  ], 'Positive'),

  t(id(21), 'Xuất → tệp Word; Xuất PDF → tệp PDF; nội dung đúng', P.concat([PRE_EN]), TD('HKG_GME_21'), [
    DUNG('HKG_GME_21'),
    MO_FORM('HKG_GME_21'),
    MO_TS,
    GO_TS('HKG_GME_21', 'XUAT'),
    ['Bấm «Xuất»', 'Tải về một tệp Word (ghi tên, đuôi); mở bằng Word thấy dòng `Giấy mời QA HKG_GME_21 <RUN_ID> XUAT`'],
    ['Bấm «Xuất PDF»', 'Tải về tệp .pdf; mở thấy cùng dòng chữ'],
    'Bấm «Hủy» → ' + DONG_KL + '. Xóa 2 tệp đã tải về máy',
    DON,
  ], 'Positive'),

  t(id(22), 'Bookmark · Table of Contents · Find (spec BMTPH_39: Đánh dấu trang · Mục lục · Tìm kiếm) → dùng được, nhãn ghi nhận', P.concat([PRE_EN]), TD('HKG_GME_22'), [
    DUNG('HKG_GME_22'),
    MO_FORM('HKG_GME_22'),
    MO_TS,
    GO_TS('HKG_GME_22', 'TIM'),
    ['Bấm lần lượt «Bookmark», «Table of Contents», «Find» (tìm `TIM`)', 'Mỗi nút mở hộp thoại / hành động, không lỗi; Find tô đúng chữ `TIM`. Spec BMTPH_39 có ba công cụ này với nhãn «Đánh dấu trang», «Mục lục», «Tìm kiếm» → nhãn tiếng Anh ' + SPEC_MM + ' (chấm nhãn ở HKG_GME_15, ' + PENDING('Q-HKG-188', 'nhãn trình soạn có phải Việt hóa không') + ')'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(23), 'Chưa chọn biểu mẫu → «Cập nhật thông tin» → thông báo', P.concat([PRE_EN]), TD('HKG_GME_23'), [
    DUNG('HKG_GME_23'),
    MO_FORM('HKG_GME_23'),
    MO_TS,
    ['Không chọn biểu mẫu, bấm «Cập nhật thông tin»', 'Thông báo «Vui lòng chọn biểu mẫu giấy mời!» (BMTPH_49 — chép chữ thật; khác → ' + SPEC_MM + '); vùng soạn không đổi'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(24), '«Mở biểu mẫu» → chọn biểu mẫu → nội dung biểu mẫu hiện ở vùng soạn', P.concat([PRE_EN, PRE_BM]), TD('HKG_GME_24'), [
    DUNG('HKG_GME_24'),
    MO_FORM('HKG_GME_24'),
    MO_TS,
    ['Bấm «Mở biểu mẫu»', 'Hiện danh sách biểu mẫu (chép nhãn hộp chọn); rỗng → Blocked (Q-HKG-45)'],
    [MO_BM('BM_A'), 'Vùng soạn hiện nội dung BM_A (BMTPH_39)'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Positive'),

  t(id(25), 'Đã chọn biểu mẫu → «Cập nhật thông tin» → popup xác nhận → nội dung điền theo phiên', P.concat([PRE_EN, PRE_BM, PRE_BM5]), TD('HKG_GME_25', ' · tab Nội dung ND1, ND2'), [
    DUNG('HKG_GME_25', W.ND2()),
    MO_FORM('HKG_GME_25'),
    MO_TS,
    MO_BM('BM_A'),
    ['Bấm «Cập nhật thông tin»', XAC_BM],
    ['Bấm nút xác nhận', KV_5TRUONG + '. Trường khác (tiêu đề, địa điểm…) có điền hay không → ' + GHI('Q-HKG-220', 'trường ngoài 5 trường BMTPH_53 và định dạng ngày giờ') + ' — ghi nhận (Observed), không chấm'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Positive'),

  t(id(26), 'Popup «Xác nhận cập nhật biểu mẫu» → Hủy → vùng soạn giữ nguyên', P.concat([PRE_EN, PRE_BM]), TD('HKG_GME_26'), [
    DUNG('HKG_GME_26'),
    MO_FORM('HKG_GME_26'),
    MO_TS,
    MO_BM('BM_A'),
    GO_TS('HKG_GME_26', 'GIU'),
    ['Bấm «Cập nhật thông tin»', XAC_BM],
    ['Bấm «Hủy» của popup', 'Popup đóng; vùng soạn vẫn có dòng `Giấy mời QA HKG_GME_26 <RUN_ID> GIU` và nội dung BM_A như trước (BMTPH_50)'],
    'Bấm «Hủy» ở trình soạn → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(27), 'Trường tự điền khớp thông tin phiên (Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, nội dung họp)', P.concat([PRE_EN, PRE_BM, PRE_BM5]), TD('HKG_GME_27', ' · tab Nội dung ND1, ND2'), [
    DUNG('HKG_GME_27', W.ND2()),
    ['Ghi lại từ form phiên: Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, các nội dung họp (tab Nội dung)', 'Có đủ 5 giá trị (chép)'],
    MO_FORM('HKG_GME_27'),
    MO_TS,
    MO_BM('BM_A'),
    ['«Cập nhật thông tin» → xác nhận', KV_5TRUONG + ' (so với giá trị chép ở bước 2). Trường khác (tiêu đề, địa điểm…) có điền hay không → ' + GHI('Q-HKG-220', 'trường ngoài 5 trường BMTPH_53 và định dạng ngày giờ') + ' — ghi nhận (Observed), không chấm'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(28), 'Soạn → «Lưu» → nhập tên giấy mời → dòng mới; Lưu phiên → mở lại vẫn còn', P.concat([PRE_EN]), TD('HKG_GME_28', ' · giấy mời ' + TEN('HKG_GME_28', 'GM')), [
    DUNG('HKG_GME_28'),
    MO_FORM('HKG_GME_28'),
    MO_TS,
    GO_TS('HKG_GME_28'),
    ['Bấm «Lưu» ở chân trình soạn', 'Popup «Thông tin giấy mời» với ô «Tên giấy mời *» (Observed)'],
    ['Ô «Tên giấy mời *» = ' + TEN('HKG_GME_28', 'GM') + ' → bấm nút lưu của popup', TAO_OK(TEN('HKG_GME_28', 'GM'))],
    [LUU, LUU_OK],
    [MO_LAI('HKG_GME_28'), 'Còn ' + DONG(TEN('HKG_GME_28', 'GM'))],
    ['Bấm «Xem» ở dòng đó', 'Nội dung có dòng `Giấy mời QA HKG_GME_28 <RUN_ID> GM`'],
    'Đóng xem trước → ' + DONG_KL,
    DON,
  ], 'Happy path'),

  t(id(29), 'Tạo giấy mời rồi «Đóng» form phiên không Lưu → mở lại không có giấy mời', P.concat([PRE_EN]), TD('HKG_GME_29'), [
    DUNG('HKG_GME_29'),
    MO_FORM('HKG_GME_29'),
    [TAO_GM('HKG_GME_29'), TAO_OK(TEN('HKG_GME_29', 'GM'))],
    DONG_KL,
    [MO_LAI('HKG_GME_29'), 'Bảng Giấy mời rỗng (giấy mời chỉ lưu khi Lưu phiên — BMTPH_55–56). Còn dòng → Failed'],
    DONG_KL,
    DON,
  ], 'Negative'),

  t(id(30), 'Trình soạn đã gõ nội dung → «Hủy» → không thêm dòng', P.concat([PRE_EN]), TD('HKG_GME_30'), [
    DUNG('HKG_GME_30'),
    MO_FORM('HKG_GME_30'),
    MO_TS,
    GO_TS('HKG_GME_30'),
    ['Bấm «Hủy» ở chân trình soạn', 'Trình soạn đóng (có hỏi bỏ thay đổi → chép chữ, chọn bỏ); bảng Giấy mời không thêm dòng'],
    DONG_KL,
    DON,
  ], 'Negative'),

  t(id(31), 'Popup «Thông tin giấy mời» → đóng (Hủy / X) → ghi nhận', P.concat([PRE_EN]), TD('HKG_GME_31'), [
    DUNG('HKG_GME_31'),
    MO_FORM('HKG_GME_31'),
    MO_TS,
    GO_TS('HKG_GME_31'),
    ['«Lưu» ở chân trình soạn → popup → bấm Hủy (hoặc X)', GN('quay về trình soạn còn nội dung, hay đóng luôn trình soạn') + '; bảng không thêm dòng'],
    ['Nếu còn ở trình soạn: «Lưu» → popup → Esc', GHI('Q-HKG-68', 'Esc đóng popup không')],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(32), 'Tạo 2 giấy mời liên tiếp → 2 dòng; trình soạn lần 2 không giữ nội dung lần 1', P.concat([PRE_EN]), TD('HKG_GME_32'), [
    DUNG('HKG_GME_32'),
    MO_FORM('HKG_GME_32'),
    TAO_GM('HKG_GME_32', 'A'),
    [MO_TS, 'Vùng soạn trống (hoặc biểu mẫu mặc định), không còn dòng `Giấy mời QA HKG_GME_32 <RUN_ID> A`'],
    [GO_TS('HKG_GME_32', 'B') + ' → ' + LUU_TS(TEN('HKG_GME_32', 'B')), 'Bảng 2 dòng A, B'],
    ['«Xem» từng dòng', 'Dòng A chỉ có chữ A, dòng B chỉ có chữ B'],
    'Đóng xem trước → ' + DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(33), 'Bấm nút xác nhận của popup «Thông tin giấy mời» 2 lần thật nhanh → chỉ 1 dòng', P.concat([PRE_EN]), TD('HKG_GME_33'), [
    DUNG('HKG_GME_33'),
    MO_FORM('HKG_GME_33'),
    MO_TS,
    GO_TS('HKG_GME_33'),
    '«Lưu» ở chân trình soạn → ô «Tên giấy mời *» = ' + TEN('HKG_GME_33', 'GM'),
    ['Bấm nút lưu của popup 2 lần liên tiếp thật nhanh', 'Bảng chỉ có 1 dòng ' + TEN('HKG_GME_33', 'GM') + '. 2 dòng → Failed'],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(34), 'Tên giấy mời trống → không lưu, báo lỗi ở ô', P.concat([PRE_EN]), TD('HKG_GME_34'), [
    DUNG('HKG_GME_34'),
    MO_FORM('HKG_GME_34'),
    MO_TS,
    GO_TS('HKG_GME_34'),
    ['«Lưu» → popup, để trống «Tên giấy mời *» → bấm nút lưu của popup', 'Không đóng popup; lỗi đỏ ở ô «Tên giấy mời» (chép chữ — spec không ghi câu chữ); bảng không thêm dòng'],
    'Hủy popup → «Hủy» trình soạn → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(35), 'Tên giấy mời toàn khoảng trắng → chặn như trống', P.concat([PRE_EN]), TD('HKG_GME_35', ' · tên thăm dò = 3 dấu cách'), [
    DUNG('HKG_GME_35'),
    MO_FORM('HKG_GME_35'),
    MO_TS,
    GO_TS('HKG_GME_35'),
    ['«Lưu» → ô «Tên giấy mời *» = 3 dấu cách → bấm nút lưu của popup', 'Chặn như HKG_GME_34 (cùng chữ lỗi); không có dòng tên trắng. Lưu được dòng tên trắng → Failed'],
    'Hủy popup → «Hủy» trình soạn → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(36), 'Tên có dấu, số, ký tự đặc biệt → lưu và hiện đúng nguyên văn', P.concat([PRE_EN]), TD('HKG_GME_36', ' · tên ' + TEN('HKG_GME_36', 'Giấy mời số 01/2026 — (Đợt 2) & ‘họp’')), [
    DUNG('HKG_GME_36'),
    MO_FORM('HKG_GME_36'),
    [TAO_GM('HKG_GME_36', 'Giấy mời số 01/2026 — (Đợt 2) & ‘họp’'), 'Dòng mới hiện đúng nguyên văn tên, không bị mã hóa thành `&amp;` / `&#…;`'],
    [LUU, LUU_OK],
    [MO_LAI('HKG_GME_36'), 'Tên vẫn đúng nguyên văn'],
    ['Bấm «Tải xuống»', 'Tên tệp tải về giữ tiếng Việt (ký tự `/` có thể bị thay — ghi lại)'],
    DONG_KL + '. Xóa tệp đã tải về',
    DON,
  ], 'Positive'),

  t(id(37), 'Tên có khoảng trắng đầu / cuối → ghi nhận cắt hay giữ', P.concat([PRE_EN]), TD('HKG_GME_37', ' · tên = 2 dấu cách + ' + TEN('HKG_GME_37', 'GM') + ' + 2 dấu cách'), [
    DUNG('HKG_GME_37'),
    MO_FORM('HKG_GME_37'),
    MO_TS,
    GO_TS('HKG_GME_37'),
    ['«Lưu» → tên có 2 dấu cách đầu và cuối → lưu', GHI('Q-HKG-191', 'tên có bị cắt khoảng trắng không') + ' (đọc ở F12 › Elements)'],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(38), 'Tên trùng giấy mời đã có trong phiên → ghi nhận', P.concat([PRE_EN]), TD('HKG_GME_38'), [
    DUNG('HKG_GME_38'),
    MO_FORM('HKG_GME_38'),
    TAO_GM('HKG_GME_38', 'TRUNG'),
    [TAO_GM('HKG_GME_38', 'TRUNG'), GHI('Q-HKG-191', 'trùng tên: chặn / cho 2 dòng / tự đổi tên') + '. Nếu 2 dòng: xóa 1 dòng không làm mất dòng còn lại'],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(39), 'Tên 256 ký tự và dán 1.000 ký tự → ghi nhận', P.concat([PRE_EN, PRE_00('Q-HKG-191')]), TD('HKG_GME_39', ' · ' + CHUOI(256) + ' · ' + CHUOI(1000)), [
    DUNG('HKG_GME_39'),
    MO_FORM('HKG_GME_39'),
    MO_TS,
    GO_TS('HKG_GME_39'),
    ['«Lưu» → dán chuỗi 256 ký tự vào «Tên giấy mời *» → lưu', 'Ghi độ dài thật nhận được (F12 › Elements `.length`), lưu / cắt / chặn; ' + SAN],
    ['Nếu đã lưu: «Sửa tên giấy mời» → dán chuỗi 1.000 ký tự → lưu', 'Ghi như trên; bảng không vỡ (tên dài xuống dòng hoặc «…»)'],
    DONG_KL,
    DON,
  ], 'Boundary'),

  // ───── UC-04 Sửa giấy mời ─────
  t(id(40), 'Icon «Sửa» trên dòng .docx → trình soạn «Cập nhật giấy mời họp» nạp đúng nội dung', PF.concat([PRE_EN]), TD('HKG_GME_40', ' · ' + DOCX_TD('HKG_GME_40')), [
    DUNG('HKG_GME_40'),
    MO_FORM('HKG_GME_40'),
    TAI_LEN(DOCX('HKG_GME_40')),
    [SUA_GM(DOCX('HKG_GME_40')), 'Trình soạn tiêu đề «Cập nhật giấy mời họp» (BMTPH_58 — chép tiêu đề thật); vùng soạn có dòng `Giấy mời QA HKG_GME_40 <RUN_ID> GM`'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'UI'),

  t(id(41), 'Trình soạn sửa: các công cụ dùng được như trình soạn tạo mới', PF.concat([PRE_EN]), TD('HKG_GME_41', ' · ' + DOCX_TD('HKG_GME_41') + ' · ' + FX_DOI('HKG_GME_41', 'valid/valid_png_500KB.png', 'anh.png')), [
    DUNG('HKG_GME_41'),
    MO_FORM('HKG_GME_41'),
    TAI_LEN(DOCX('HKG_GME_41')),
    SUA_GM(DOCX('HKG_GME_41')),
    ['Thử nhanh: gõ chữ → Undo → Redo; Image (PNG); Table 2 × 2; Link `https://example.org/qa`; Xuất; Xuất PDF', 'Mỗi công cụ cho kết quả như HKG_GME_18–21; công cụ nào khác → ghi'],
    'Bấm «Hủy» (không lưu thay đổi) → ' + DONG_KL + '. Xóa tệp đã tải về',
    DON,
  ], 'UI'),

  t(id(42), 'Sửa: thêm dòng chữ → «Lưu» → Lưu phiên → Xem thấy chữ mới', PF.concat([PRE_EN]), TD('HKG_GME_42', ' · ' + DOCX_TD('HKG_GME_42')), [
    DUNG('HKG_GME_42'),
    MO_FORM('HKG_GME_42'),
    TAI_LEN(DOCX('HKG_GME_42')),
    [LUU, LUU_OK],
    MO_FORM('HKG_GME_42'),
    SUA_GM(DOCX('HKG_GME_42')),
    'Cuối vùng soạn Enter, gõ `Sửa QA HKG_GME_42 <RUN_ID>`',
    ['Bấm «Lưu» ở chân trình soạn (có popup tên → giữ tên, xác nhận)', 'Trình soạn đóng, không thêm dòng mới (vẫn 1 dòng)'],
    [LUU, LUU_OK],
    [MO_LAI('HKG_GME_42') + ' → «Xem» dòng đó', 'Nội dung có cả dòng cũ và dòng `Sửa QA HKG_GME_42 <RUN_ID>` (BMTPH_71)'],
    'Đóng xem trước → ' + DONG_KL,
    DON,
  ], 'Happy path'),

  t(id(43), 'Sửa: «Mở biểu mẫu» khác → «Cập nhật thông tin» → nội dung theo biểu mẫu mới', PF.concat([PRE_EN, PRE_BM, PRE_BM5]), TD('HKG_GME_43', ' · tab Nội dung ND1, ND2 · ' + DOCX_TD('HKG_GME_43')), [
    DUNG('HKG_GME_43', W.ND2()),
    MO_FORM('HKG_GME_43'),
    TAI_LEN(DOCX('HKG_GME_43')),
    SUA_GM(DOCX('HKG_GME_43')),
    MO_BM('BM_A'),
    ['«Cập nhật thông tin» → xác nhận', XAC_BM + '; sau xác nhận vùng soạn theo BM_A, dòng `Giấy mời QA HKG_GME_43 <RUN_ID> GM` không còn (BMTPH_69, BMTPH_72). ' + KV_5TRUONG + '. Trường khác (tiêu đề, địa điểm…) có điền hay không → ' + GHI('Q-HKG-220', 'trường ngoài 5 trường BMTPH_53 và định dạng ngày giờ') + ' — ghi nhận (Observed), không chấm'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Positive'),

  t(id(44), 'Sửa rồi «Hủy» → nội dung giấy mời như cũ', PF.concat([PRE_EN]), TD('HKG_GME_44', ' · ' + DOCX_TD('HKG_GME_44')), [
    DUNG('HKG_GME_44'),
    MO_FORM('HKG_GME_44'),
    TAI_LEN(DOCX('HKG_GME_44')),
    SUA_GM(DOCX('HKG_GME_44')),
    'Gõ thêm `HUY QA`',
    ['Bấm «Hủy» ở trình soạn', 'Trình soạn đóng (hỏi bỏ thay đổi → chép, chọn bỏ)'],
    ['«Xem» dòng đó', 'Không có chữ `HUY QA` (BMTPH_74)'],
    'Đóng xem trước → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(45), 'Sửa, «Lưu» ở trình soạn, rồi «Đóng» form phiên không Lưu → ghi nhận', PF.concat([PRE_EN]), TD('HKG_GME_45', ' · ' + DOCX_TD('HKG_GME_45')), [
    DUNG('HKG_GME_45'),
    MO_FORM('HKG_GME_45'),
    TAI_LEN(DOCX('HKG_GME_45')),
    [LUU, LUU_OK],
    MO_FORM('HKG_GME_45'),
    SUA_GM(DOCX('HKG_GME_45')),
    'Gõ thêm `CHUALUU QA` → «Lưu» ở trình soạn',
    DONG_KL,
    [MO_LAI('HKG_GME_45') + ' → «Xem»', GHI('Q-HKG-192', 'nội dung sửa đã có hiệu lực ngay sau «Lưu» trình soạn hay chỉ sau Lưu phiên')],
    'Đóng xem trước → ' + DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(46), 'Giấy mời không phải Word (.pdf, .png, .xlsx) → không có «Sửa» hoặc chặn', PF, TD('HKG_GME_46', ' · ' + FX_DOI('HKG_GME_46', 'valid/valid_pdf_1MB.pdf', 'GM.pdf') + ' · ' + FX_DOI('HKG_GME_46', 'valid/valid_png_500KB.png', 'GM.png') + ' · ' + FX_DOI('HKG_GME_46', 'valid/valid_xlsx_50KB.xlsx', 'GM.xlsx')), [
    DUNG('HKG_GME_46'),
    MO_FORM('HKG_GME_46'),
    TAI_LEN('3 tệp .pdf, .png, .xlsx của test data'),
    ['Ở từng dòng .pdf, .png, .xlsx tìm icon «Sửa»', 'Spec BMTPH_75: chỉ giấy mời Word mới sửa được → không có icon «Sửa», hoặc bấm thì có thông báo (chép chữ)'],
    ['Có icon thì bấm', 'Không nạp được vào trình soạn, có thông báo; mở được trình soạn với nội dung lỗi / rỗng mà cho «Lưu» → Failed. ' + SAN],
    'Hủy (nếu mở) → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(47), '«Sửa tên giấy mời» → đổi tên; Hủy giữ tên cũ; Lưu phiên mở lại còn tên mới', PF, TD('HKG_GME_47', ' · ' + DOCX_TD('HKG_GME_47') + ' · tên mới ' + TEN('HKG_GME_47', 'DOI')), [
    DUNG('HKG_GME_47'),
    MO_FORM('HKG_GME_47'),
    TAI_LEN(DOCX('HKG_GME_47')),
    ['Ở dòng đó bấm «Sửa tên giấy mời»', 'Hộp sửa tên hiện tên hiện tại (chép nhãn hộp)'],
    ['Xóa, gõ ' + TEN('HKG_GME_47', 'DOI') + ' → «Hủy»', 'Tên dòng vẫn tên cũ'],
    ['«Sửa tên giấy mời» → gõ ' + TEN('HKG_GME_47', 'DOI') + ' → xác nhận', 'Dòng hiện ' + TEN('HKG_GME_47', 'DOI')],
    [LUU, LUU_OK],
    [MO_LAI('HKG_GME_47'), 'Dòng hiện tên mới ' + TEN('HKG_GME_47', 'DOI')],
    [XEM(TEN('HKG_GME_47', 'DOI')), 'Xem vẫn nội dung cũ: dòng `Giấy mời QA HKG_GME_47 <RUN_ID> GM` (đổi tên không đổi nội dung)'],
    'Đóng xem trước → ' + DONG_KL,
    DON,
  ], 'Positive'),

  t(id(48), 'Sửa tên để trống / toàn khoảng trắng → chặn', PF, TD('HKG_GME_48', ' · ' + DOCX_TD('HKG_GME_48')), [
    DUNG('HKG_GME_48'),
    MO_FORM('HKG_GME_48'),
    TAI_LEN(DOCX('HKG_GME_48')),
    ['«Sửa tên giấy mời» → xóa trống → xác nhận', 'Chặn, báo lỗi ở ô (chép chữ); tên giữ nguyên'],
    ['«Sửa tên giấy mời» → 3 dấu cách → xác nhận', 'Chặn như trống. Lưu được tên trắng → Failed'],
    DONG_KL,
    DON,
  ], 'Negative'),

  t(id(49), 'Sửa tên rồi «Đóng» form phiên không Lưu → ghi nhận tên cũ hay mới', PF, TD('HKG_GME_49', ' · ' + DOCX_TD('HKG_GME_49')), [
    DUNG('HKG_GME_49'),
    MO_FORM('HKG_GME_49'),
    TAI_LEN(DOCX('HKG_GME_49')),
    [LUU, LUU_OK],
    MO_FORM('HKG_GME_49'),
    '«Sửa tên giấy mời» → ' + TEN('HKG_GME_49', 'DOI') + ' → xác nhận',
    DONG_KL,
    [MO_LAI('HKG_GME_49'), GHI('Q-HKG-192', 'tên mới có hiệu lực khi chưa Lưu phiên không')],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  // ───── UC-05 Tải lên giấy mời ─────
  t(id(50), '«Cấu hình nâng cao» → vùng thả giấy mời đủ chữ hướng dẫn', P, TD('HKG_GME_50'), [
    DUNG('HKG_GME_50'),
    MO_FORM('HKG_GME_50'),
    ['Đọc vùng thả giấy mời', 'Có chữ «Kéo thả tập giấy mời vào đây hoặc nhấn để chọn tệp từ máy tính», «Tạo mới giấy mời từ biểu mẫu», «Chọn từ thư viện tài liệu» (quan sát 2026-10-22). Không còn modal «Thêm giấy mời» với nút «Xác nhận»; ' + CHINH_TA_E('BMTPH_76')],
    ['So với spec BMTPH_78–79', 'Spec liệt kê 9 đuôi không có ppt → khác ở ppt ghi ' + SPEC_MM + ' (chấm ở HKG_GME_54)'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'UI'),

  t(id(51), 'Tải lên .docx → «File chờ xác nhận (1)» → Xác nhận → dòng mới; Lưu phiên → còn', P.concat([NET]), TD('HKG_GME_51', ' · ' + DOCX_TD('HKG_GME_51')), [
    DUNG('HKG_GME_51'),
    MO_FORM('HKG_GME_51'),
    [CHON_TEP(DOCX('HKG_GME_51')), CHO_OK(1) + '; Network có request `UploadFileTemp` 2xx (Observed)'],
    ['Bấm «Xác nhận»', TAI_OK(DOCX('HKG_GME_51'))],
    [LUU, LUU_OK],
    [MO_LAI('HKG_GME_51'), 'Còn ' + DONG(DOCX('HKG_GME_51'))],
    DONG_KL,
    DON,
  ], 'Happy path'),

  t(id(52), 'Tài liệu .doc, .xlsx, .pdf (10MB), .pptx, .txt → mỗi đuôi tải lên được', PF, TD('HKG_GME_52', ' · ' + ['valid/valid_doc_50KB.doc|GM.doc', 'valid/valid_xlsx_50KB.xlsx|GM.xlsx', 'valid/valid_pdf_10MB.pdf|GM.pdf', 'valid/valid_pptx_50KB.pptx|GM.pptx', 'valid/valid_txt_1KB.txt|GM.txt'].map((s) => FX_DOI('HKG_GME_52', s.split('|')[0], s.split('|')[1])).join(' · ')), [
    DUNG('HKG_GME_52'),
    MO_FORM('HKG_GME_52'),
    ['Lần lượt với từng tệp: ' + TAI_LEN('tệp đó'), 'Mỗi tệp: «File chờ xác nhận (1)» rồi thêm dòng; không toast lỗi định dạng. Tệp 10MB: ghi thời gian từ chọn tới hiện ở «File chờ» (chỉ ghi, không chấm)'],
    ['Đọc bảng', 'Đủ 5 dòng .doc, .xlsx, .pdf, .pptx, .txt (BMTPH_110)'],
    DONG_KL,
    DON,
  ], 'Positive'),

  t(id(53), 'Ảnh .png, .jpg, .jpeg → tải lên được', PF, TD('HKG_GME_53', ' · ' + FX_DOI('HKG_GME_53', 'valid/valid_png_500KB.png', 'GM.png') + ' · ' + FX_DOI('HKG_GME_53', 'valid/valid_jpg_500KB.jpg', 'GM.jpg') + ' · ' + FX_DOI('HKG_GME_53', 'valid/valid_jpeg_500KB.jpeg', 'GM.jpeg')), [
    DUNG('HKG_GME_53'),
    MO_FORM('HKG_GME_53'),
    ['Lần lượt ' + TAI_LEN('từng ảnh .png, .jpg, .jpeg'), 'Mỗi ảnh thêm 1 dòng, không toast lỗi'],
    ['Đọc bảng', '3 dòng đúng tên'],
    DONG_KL,
    DON,
  ], 'Positive'),

  t(id(54), '.ppt: UI cho, spec không có → ghi nhận', PF, TD('HKG_GME_54', ' · ' + FX_DOI('HKG_GME_54', 'valid/valid_ppt_50KB.ppt', 'GM.ppt')), [
    DUNG('HKG_GME_54'),
    MO_FORM('HKG_GME_54'),
    [TAI_LEN('tệp .ppt của test data'), 'UI liệt kê ppt (Observed) → kỳ vọng theo UI: thêm dòng. Spec BMTPH_78–79 không có ppt → ' + SPEC_MM + '. ' + PENDING('Q-HKG-189', 'ppt có thuộc danh sách đuôi được phép không')],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(55), '.exe → toast «Không đúng định dạng cho phép…», không vào file chờ', PF, TD('HKG_GME_55', ' · ' + FX_DOI('HKG_GME_55', 'invalid/invalid_exe_10KB.exe', 'GM.exe')), [
    DUNG('HKG_GME_55'),
    MO_FORM('HKG_GME_55'),
    [CHON_TEP('tệp .exe của test data (hộp chọn có lọc đuôi → chọn «Tất cả tệp»)'), CHAN(FTEN_('HKG_GME_55', 'GM.exe'), true)],
    ['Bấm «Xác nhận»', 'Không thêm dòng'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(56), '.html → chặn như .exe', PF, TD('HKG_GME_56', ' · ' + FX_DOI('HKG_GME_56', 'invalid/invalid_html_1KB.html', 'GM.html')), [
    DUNG('HKG_GME_56'),
    MO_FORM('HKG_GME_56'),
    [CHON_TEP('tệp .html của test data («Tất cả tệp»)'), CHAN(FTEN_('HKG_GME_56', 'GM.html'))],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(57), '.xls (không có trong danh sách) → chặn', PF, TD('HKG_GME_57', ' · ' + FX_DOI('HKG_GME_57', 'valid/valid_xls_50KB.xls', 'GM.xls')), [
    DUNG('HKG_GME_57'),
    MO_FORM('HKG_GME_57'),
    [CHON_TEP('tệp .xls của test data («Tất cả tệp»)'), 'Chặn .xls: ' + CHAN(FTEN_('HKG_GME_57', 'GM.xls')) + ' (BMTPH_78–79, danh sách không có xls). Nhận .xls → ghi nhận (Observed) chờ Q-HKG-189, không Failed. ' + PENDING('Q-HKG-189', 'xls có được cho phép không')],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(58), 'Đuôi viết hoa .PDF → nhận như .pdf', PF, TD('HKG_GME_58', ' · ' + FX('filename-edge/filenameedge_ext_hoa.PDF') + ' (tên tệp dùng chung, không có tiền tố)'), [
    DUNG('HKG_GME_58'),
    MO_FORM('HKG_GME_58'),
    [TAI_LEN('tệp .PDF của test data'), 'Thêm dòng; không toast lỗi định dạng. Bị chặn → Failed'],
    DONG_KL,
    DON,
  ], 'Negative'),

  t(id(59), 'Đuôi kép `….pdf.exe` → chặn', PF, TD('HKG_GME_59', ' · ' + FX('security/security_double_ext_hoa-don.pdf.exe')), [
    DUNG('HKG_GME_59'),
    MO_FORM('HKG_GME_59'),
    [CHON_TEP('tệp `hoa-don.pdf.exe` của test data («Tất cả tệp»)'), CHAN('`security_double_ext_hoa-don.pdf.exe`') + '. Nhận → Failed'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(60), 'Nội dung .exe đổi đuôi .pdf → ghi nhận chặn hay nhận', PF, TD('HKG_GME_60', ' · ' + FX_DOI('HKG_GME_60', 'mime-mismatch/mismatch_pe_content_as_pdf.pdf', 'GM.pdf')), [
    DUNG('HKG_GME_60'),
    MO_FORM('HKG_GME_60'),
    [CHON_TEP('tệp .pdf nội dung .exe của test data') + ' → «Xác nhận» nếu được', GHI('Q-HKG-132', 'server có kiểm nội dung tệp (magic bytes) không')],
    ['Nếu đã có dòng: bấm «Xem»', 'Không thực thi gì; báo không xem được hoặc trình xem lỗi có kiểm soát. ' + SAN],
    'Đóng xem → ' + DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(61), 'Tệp .docx 0 byte → ghi nhận', PF, TD('HKG_GME_61', ' · ' + FX_DOI('HKG_GME_61', 'empty/empty_docx_0B.docx', 'GM.docx')), [
    DUNG('HKG_GME_61'),
    MO_FORM('HKG_GME_61'),
    [CHON_TEP('tệp .docx 0 byte của test data') + ' → «Xác nhận» nếu được', GHI('Q-HKG-132', 'chặn tệp rỗng hay nhận')],
    ['Nếu đã có dòng: «Xem» và «Sửa»', SAN],
    'Đóng (nếu mở) → ' + DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(62), 'Tệp đúng 52.428.800 B và 50.000.000 B → ghi nhận nhận / chặn', P.concat([PRE_50, PRE_00('Q-HKG-26')]), TD('HKG_GME_62', ' · ' + FX_DOI('HKG_GME_62', 'boundary/boundary_pdf_50MB_vuot_moi_nguong.pdf', '50MiB.pdf') + ' (52.428.800 B) · bản sao thứ hai ' + FTEN_('HKG_GME_62', '50MB.pdf') + ' cắt còn 50.000.000 B bằng PowerShell `$s=[IO.File]::Open("<đường dẫn>","Open"); $s.SetLength(50000000); $s.Close()`'), [
    DUNG('HKG_GME_62'),
    MO_FORM('HKG_GME_62'),
    ['Kiểm kích thước 2 tệp (Properties) trước khi chọn', 'Đúng 52.428.800 B và 50.000.000 B; sai → sinh lại, chưa chạy'],
    [TAI_LEN('tệp 50.000.000 B'), 'Ghi nhận / chặn và chữ thông báo; ghi thời gian tải lên (chỉ ghi)'],
    [TAI_LEN('tệp 52.428.800 B'), 'Ghi như trên. Spec BMTPH_80 «Không được quá 50MB» không nói MB = 10⁶ hay 2²⁰ → không chấm tới khi Q-HKG-26 chốt'],
    DONG_KL,
    DON + '. Xóa 2 tệp sinh ra trên máy',
  ], 'Boundary'),

  t(id(63), 'Tệp 52.428.801 B → ghi nhận chặn và chữ thông báo', P.concat([PRE_50, '- Ranh giới đúng của 50MB và chữ thông báo chờ Q-HKG-26 (K-01); tệp 52.428.801 B vượt cả hai cách hiểu 50MB (50.000.000 B và 52.428.800 B) nên vế nhận / chặn vẫn chấm']), TD('HKG_GME_63', ' · ' + FX_DOI('HKG_GME_63', 'boundary/boundary_pdf_50MB_vuot_moi_nguong.pdf', '50MiB+1.pdf') + ' thêm 1 byte bằng PowerShell `Add-Content -NoNewline -Value "x" "<đường dẫn>"`'), [
    DUNG('HKG_GME_63'),
    MO_FORM('HKG_GME_63'),
    ['Kiểm kích thước tệp', 'Đúng 52.428.801 B'],
    [CHON_TEP('tệp 52.428.801 B') + ' → «Xác nhận» nếu được', 'Ghi chặn / nhận và chữ thông báo (spec BMTPH_80 «Không được quá 50MB» — so nguyên văn, khác → ' + SPEC_MM + '). Vượt cả 2 cách hiểu 50MB mà vẫn nhận → Failed'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON + '. Xóa tệp sinh ra trên máy',
  ], 'Boundary'),

  t(id(64), 'File chờ: «Xem» mở đúng tệp; «Tải xuống» tải đúng tên', PF, TD('HKG_GME_64', ' · ' + DOCX_TD('HKG_GME_64')), [
    DUNG('HKG_GME_64'),
    MO_FORM('HKG_GME_64'),
    [CHON_TEP(DOCX('HKG_GME_64')), CHO_OK(1)],
    ['Ở file chờ bấm «Xem»', 'Mở xem đúng nội dung `Giấy mời QA HKG_GME_64 <RUN_ID> GM` (BMTPH_81)'],
    ['Đóng xem → bấm «Tải xuống»', 'Tải tệp đúng tên, mở được, đúng nội dung (BMTPH_108)'],
    'Bấm «Hủy» modal → ' + DONG_KL + '. Xóa tệp đã tải về',
    DON,
  ], 'Positive'),

  t(id(65), 'File chờ: «Xóa» → mất khỏi «File chờ xác nhận»; Xác nhận không thêm dòng', PF, TD('HKG_GME_65', ' · ' + DOCX_TD('HKG_GME_65')), [
    DUNG('HKG_GME_65'),
    MO_FORM('HKG_GME_65'),
    [CHON_TEP(DOCX('HKG_GME_65')), CHO_OK(1)],
    ['Ở file chờ bấm «Xóa»', 'Tệp mất khỏi danh sách chờ (có xác nhận → chép chữ); số đếm về 0 hoặc khối ẩn (BMTPH_109)'],
    ['Bấm «Xác nhận»', 'Không thêm dòng nào'],
    DONG_KL,
    DON,
  ], 'Negative'),

  t(id(66), 'Sửa tên tài liệu chờ (spec BMTPH_106–107) — UI chỉ có Xem · Tải xuống · Xóa', PF, TD('HKG_GME_66', ' · ' + DOCX_TD('HKG_GME_66')), [
    DUNG('HKG_GME_66'),
    MO_FORM('HKG_GME_66'),
    [CHON_TEP(DOCX('HKG_GME_66')), CHO_OK(1)],
    ['Tìm icon / thao tác sửa tên ở file chờ (rê chuột, nhấp đúp tên)', 'Spec BMTPH_106–107 có sửa tên tài liệu chờ; UI (Observed) chỉ có Xem · Tải xuống · Xóa → không có thì ' + SPEC_MM + ' (không kết luận bug)'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'UI'),

  t(id(67), 'Chọn 3 tệp một lần → «File chờ xác nhận (3)» → Xác nhận → 3 dòng', PF, TD('HKG_GME_67', ' · ' + DOCX_TD('HKG_GME_67') + ' · ' + FX_DOI('HKG_GME_67', 'valid/valid_pdf_1MB.pdf', 'GM.pdf') + ' · ' + FX_DOI('HKG_GME_67', 'valid/valid_png_500KB.png', 'GM.png')), [
    DUNG('HKG_GME_67'),
    MO_FORM('HKG_GME_67'),
    [CHON_TEP('cả 3 tệp cùng lúc (Ctrl + click)'), CHO_OK(3) + '. Hộp chọn chỉ cho 1 tệp → ' + GHI('Q-HKG-130', 'có cho chọn nhiều tệp một lần không')],
    ['Bấm «Xác nhận»', 'Thêm đủ 3 dòng đúng tên'],
    DONG_KL,
    DON,
  ], 'Positive'),

  t(id(68), 'Có file chờ → «Hủy» → không thêm dòng', PF, TD('HKG_GME_68', ' · ' + DOCX_TD('HKG_GME_68')), [
    DUNG('HKG_GME_68'),
    MO_FORM('HKG_GME_68'),
    [CHON_TEP(DOCX('HKG_GME_68')), CHO_OK(1)],
    ['Bấm «Hủy» của modal', 'Modal đóng; bảng không thêm dòng'],
    ['Mở lại «Cấu hình nâng cao»', 'Không còn tệp chờ cũ (ghi nếu còn)'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON,
  ], 'Negative'),

  t(id(69), 'Xác nhận khi chưa chọn tệp → ghi nhận', P, TD('HKG_GME_69'), [
    DUNG('HKG_GME_69'),
    MO_FORM('HKG_GME_69'),
    ['Mở «Cấu hình nâng cao», không chọn tệp', GN('vùng thả còn trống') + '; không thêm dòng rỗng. Thêm dòng rỗng → Failed'],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(70), 'Tệp trùng tên giấy mời đã có → ghi nhận', PF, TD('HKG_GME_70', ' · ' + DOCX_TD('HKG_GME_70')), [
    DUNG('HKG_GME_70'),
    MO_FORM('HKG_GME_70'),
    TAI_LEN(DOCX('HKG_GME_70')),
    [TAI_LEN(DOCX('HKG_GME_70')) + ' (lần 2, cùng tệp)', GHI('Q-HKG-137', 'trùng tên: chặn / thêm dòng thứ hai / ghi đè') + '. Nếu 2 dòng: «Xóa» 1 dòng không làm mất dòng kia'],
    DONG_KL,
    DON,
  ], 'Exploratory'),

  t(id(71), 'Tên tệp tiếng Việt có dấu, khoảng trắng, ngoặc, # → hiện đúng tên', PF, TD('HKG_GME_71', ' · ' + FX('filename-edge/Đơn kiến nghị (bản chính) #1.pdf') + ' (tên tệp dùng chung, không có tiền tố)'), [
    DUNG('HKG_GME_71'),
    MO_FORM('HKG_GME_71'),
    [TAI_LEN('tệp «Đơn kiến nghị (bản chính) #1.pdf»'), 'Dòng hiện đúng «Đơn kiến nghị (bản chính) #1» (không lỗi mã hóa, không cắt ở #)'],
    ['«Tải xuống»', 'Tên tệp tải về giữ đúng tiếng Việt'],
    DONG_KL + '. Xóa tệp đã tải về',
    DON,
  ], 'UI'),

  t(id(72), 'Kéo-thả tệp vào modal → nhận như chọn', PF, TD('HKG_GME_72', ' · ' + DOCX_TD('HKG_GME_72')), [
    DUNG('HKG_GME_72'),
    MO_FORM('HKG_GME_72'),
    'Mở «Cấu hình nâng cao», vùng thả giấy mời hiện',
    ['Kéo ' + DOCX('HKG_GME_72') + ' từ File Explorer thả vào vùng tải', CHO_OK(1) + ' (BMTPH_110)'],
    ['«Xác nhận»', TAI_OK(DOCX('HKG_GME_72'))],
    DONG_KL,
    DON,
  ], 'UI'),

  t(id(73), '«Chọn từ thư viện tài liệu» → chọn .docx ở Thư viện cá nhân → thêm dòng', PF, TD('HKG_GME_73', ' · ' + DOCX_TD('HKG_GME_73') + ' (đưa vào Thư viện cá nhân bằng «Thêm vào thư viện cá nhân»)'), [
    DUNG('HKG_GME_73'),
    MO_FORM('HKG_GME_73'),
    TAI_LEN(DOCX('HKG_GME_73')),
    [THEM_TV(DOCX('HKG_GME_73')), 'Toast thành công (chép chữ)'],
    [XOA(DOCX('HKG_GME_73')) + ' → xác nhận', 'Bảng rỗng'],
    ['Trong «Cấu hình nâng cao» bấm «Chọn từ thư viện tài liệu»', 'Popup chọn tài liệu mở «Thư viện cá nhân» (BMTPH_111) — chép nhãn popup. Popup có cả «Thư viện dùng chung» → ghi nhận (Observed)'],
    ['Chọn tệp ' + DOCX('HKG_GME_73') + ' → xác nhận', 'Tệp hiện ở «File chờ xác nhận» (BMTPH_111)'],
    ['Bấm «Xác nhận» của modal', 'Bảng thêm dòng tệp đó (BMTPH_111)'],
    [LUU, LUU_OK],
    [MO_LAI('HKG_GME_73') + ' → «Xem»', 'Còn dòng, xem đúng nội dung. Vế «xóa tệp gốc ở thư viện thì giấy mời còn không» kiểm ở HKG_GME_75, chờ Q-HKG-145'],
    'Đóng xem → ' + DONG_KL,
    DON_TV,
  ], 'Positive'),

  t(id(74), 'Chọn từ thư viện tệp .zip (thư viện nhận, giấy mời không cho) → chặn', PF, TD('HKG_GME_74', ' · ' + FX_DOI('HKG_GME_74', 'archive/archive_zip_chua_pdf_hop_le.zip', 'TV.zip') + ' tải vào Thư viện cá nhân'), [
    [TV_CN.replace(' → ô «Tìm kiếm Thư viện văn bản» gõ `<RUN_ID>`', '') + ' → tải lên tệp .zip của test data', 'Tệp có trong Thư viện cá nhân. Không tải lên được (KS §5 chưa quan sát tải lên thành công) → case Blocked, ghi lý do'],
    DUNG('HKG_GME_74'),
    MO_FORM('HKG_GME_74'),
    ['Trong «Cấu hình nâng cao» bấm «Chọn từ thư viện tài liệu» → chọn tệp .zip → xác nhận', 'Thông báo «Không đúng định dạng cho phép…» (BMTPH_78 — chép chữ) hoặc .zip không hiện trong hộp chọn; không thêm dòng. Thêm được dòng .zip → Failed'],
    'Bấm «Hủy» → ' + DONG_KL,
    DON_TV,
  ], 'Negative'),

  t(id(75), 'Xóa tệp gốc trong thư viện sau khi đã chọn → giấy mời của phiên còn xem được', PF, TD('HKG_GME_75', ' · ' + DOCX_TD('HKG_GME_75')), [
    DUNG('HKG_GME_75'),
    MO_FORM('HKG_GME_75'),
    TAI_LEN(DOCX('HKG_GME_75')),
    THEM_TV(DOCX('HKG_GME_75')),
    XOA(DOCX('HKG_GME_75')) + ' → xác nhận',
    'Trong «Cấu hình nâng cao» bấm «Chọn từ thư viện tài liệu» → chọn tệp đó → «Xác nhận»',
    [LUU, LUU_OK],
    'Đóng form → ' + TV_CN + ' → xóa tệp ' + DOCX('HKG_GME_75') + ' → xác nhận',
    [MO_LAI('HKG_GME_75') + ' → «Xem» và «Tải xuống»', GHI('Q-HKG-145', 'giấy mời chọn từ thư viện là bản sao hay liên kết') + '. Xem lỗi 5xx / trắng → Failed phần sàn'],
    DONG_KL,
    DON_TV,
  ], 'Exploratory'),
];

function FTEN_(m, ten) { return W.FTEN(m, ten); }

// QA_CLOSEOUT_20261020: chỉ áp các ID đã được QA chốt, không regenerate.
require('./qa-decisions-20261020').apply(module.exports);
