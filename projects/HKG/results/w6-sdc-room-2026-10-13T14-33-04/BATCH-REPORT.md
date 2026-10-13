# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-room)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-13T14:33:04.823Z → 2026-10-13T14:40:49.415Z

- Run ID: 202610132133 | Môi trường: stag
- Tiến độ: 8 case · PASS 6 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG+JPG  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phòng: phòng QA-AUTOTEST SDC_Ra 202610132133 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_Ra 202610132133 Phòng» · phòng QA-AUTOTEST SDC_Rb 202610132133 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_Rb 202610132133 Phòng»

## BLOCKED
### HKG_SDC_04 — thanh_vien xem sơ đồ trong phòng chỉ đọc — không có chọn sơ đồ / thêm / Lưu
- Priority: P1 · blockedCause: ENV
- Thực tế: thanh_vien không vào được phòng (L-02).
- Dọn: phiên dd47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_108 — Trong phòng đổi sang ảnh sơ đồ khác khi đã xếp → người đã gán giữ chỗ
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Phòng chỉ có -1 ảnh trong «Chọn sơ đồ phòng họp» (tạo phòng không nhận được ảnh thứ hai) — theo TC: Blocked, gắn Q-HKG-221, không Failed.
- Dọn: phiên e147243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

## PASS
### HKG_SDC_02 — chu_tri vào phòng → Thành phần tham dự → «Sơ đồ chỗ ngồi» → được sắp xếp
- Priority: P1
- Thực tế: Nút «Chọn sơ đồ phòng họp» có = true; sau thêm Thư ký (bằng nút «+» trên thẻ — UI không có ô tick/«Thêm vào sơ đồ phòng họp»): «Tổng: 4|Đã xếp chỗ: 1/4|Chưa xếp chỗ: 3/4»; có «Lưu» = true.
- Bằng chứng: evidence/HKG_SDC_02/HKG_SDC_02__sau-them-thu-ky.png
- Dọn: phiên dc47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_03 — thu_ky vào phòng → «Sơ đồ chỗ ngồi» → được sắp xếp như chu_tri
- Priority: P1
- Thực tế: thu_ky chọn được sơ đồ và thêm Hỗ trợ: «Tổng: 4|Đã xếp chỗ: 1/4|Chưa xếp chỗ: 3/4».
- Bằng chứng: evidence/HKG_SDC_03/HKG_SDC_03__sau-them-ho-tro.png
- Dọn: phiên dc47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_07 — thanh_vien không có lối vào popup «Sắp xếp chỗ ngồi» của form phiên
- Priority: P1
- Thực tế: Menu thanh_vien: «iMeeting Trang chủ Quản lý phiên họp Quản lý phiếu Thư viện tài liệu Tải ứng dụng QA-AUTOTEST Thành viên <email> 99+ Thứ Ba, 13/10/2026 Chào buổ»; mở /admin/meetings → URL «/admin/meetings», báo không đủ quyền = false; số icon «Sửa» trên lưới = 0. (URL form = URL lưới vì form là popup — vế dán URL trực tiếp không tách được.)
- Bằng chứng: evidence/HKG_SDC_07/HKG_SDC_07__menu.png · evidence/HKG_SDC_07/HKG_SDC_07__duong-dan-phien-hop.png
- Dọn: phiên de47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_102 — Trong phòng: chọn ND1 → hiện sơ đồ và thành phần của ND1
- Priority: P1
- Thực tế: Các mục ô chọn: QA-AUTOTEST SDC_102 202610132133 | QA-AUTOTEST ND1 SDC_102 | QA-AUTOTEST ND2 SDC_102; chọn ND1 → «Tổng: 2|Đã xếp chỗ: 0/2|Chưa xếp chỗ: 2/2»; Chủ trì = true, Thư ký = true, Thành viên = false, Hỗ trợ = false.
- Bằng chứng: evidence/HKG_SDC_102/HKG_SDC_102__danh-sach-noi-dung.png · evidence/HKG_SDC_102/HKG_SDC_102__chon-nd1.png
- Dọn: phiên de47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_106 — chu_tri: popup sơ đồ trong phòng có tiêu đề + tên phiên, thống kê, hai danh sách, chọn sơ đồ
- Priority: P1
- Thực tế: Kiểm: {"tiêu đề «Sắp xếp chỗ ngồi»":true,"tên phiên":true,"thống kê 4/0/4":true,"DS chưa xếp":true,"DS đã xếp":true,"4 người chưa xếp":true,"nút chọn sơ đồ":true} (TC ghi tiêu đề «Sơ đồ chỗ ngồi»; UI hiện «Sắp xếp chỗ ngồi» + tên phiên).
- Bằng chứng: evidence/HKG_SDC_106/HKG_SDC_106__popup.png
- Dọn: phiên df47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_107 — Đồng bộ hai chiều form phiên ↔ phòng: admin_A lưu → chu_tri thấy; chu_tri bỏ 1 người → admin_A thấy
- Priority: P1
- Thực tế: Phòng thấy sau admin lưu: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; chu_tri bỏ Hỗ trợ: «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4», toast «Trong thời gian điểm danh Kết thúc điểm danh | Lưu sơ đồ thành công»; admin mở lại form: «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4», Hỗ trợ còn ở «đã xếp» = false.
- Bằng chứng: evidence/HKG_SDC_107/HKG_SDC_107__phong-thay-4.png · evidence/HKG_SDC_107/HKG_SDC_107__phong-bo-1.png · evidence/HKG_SDC_107/HKG_SDC_107__form-sau-dong-bo.png
- Dọn: phiên df47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
