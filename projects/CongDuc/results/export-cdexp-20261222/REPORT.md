# Báo cáo chạy Export Excel & PDF — CongDuc (CDEXP) — 22/12/2026

- **URL:** https://congduclangson.ddns.net/denkycung
- **Tài khoản:** admin (host_admin)
- **Thời điểm:** 2026-12-22T10:03:58.615Z
- **Tổng kết:** **18 Passed** / **0 Failed** / Tổng 18 TC

| ID | Màn hình | Priority | Test case | Kết quả | Thực tế |
|---|---|---|---|---|---|
| CDEXP_01 | Quản lý công đức | P0 | Quản lý công đức — Xuất Excel tải file .xlsx hợp lệ, khớp dữ liệu lưới | **Passed** | file=cong-duc-chon-20261222.xlsx (8439B) · sheet=[Công đức] · cols=9 (Mã/Người/Hình thức/Nội dung/Giá trị/Ngày/...) · lưới=-1 dòng / file=20 dòng |
| CDEXP_02 | Quản lý thu | P0 | Quản lý thu — Xuất Excel tải file .xlsx hợp lệ, khớp dữ liệu lưới | **Passed** | file=phieu-thu-20261222.xlsx (11848B) · sheet=[Phiếu thu] · cols=9 (Số phiếu/Nội dung/Nguồn/Quỹ/Nơi tiền/Số tiền/...) · lưới=-1 dòng / file=70 dòng |
| CDEXP_03 | Quản lý chi | P0 | Quản lý chi — Xuất Excel tải file .xlsx hợp lệ, khớp dữ liệu lưới | **Passed** | file=phieu-chi-20261222.xlsx (8461B) · sheet=[Phiếu chi] · cols=8 (Số phiếu/Nội dung/Hạng mục/Quỹ/Nơi tiền/Số tiền/...) · lưới=-1 dòng / file=11 dòng |
| CDEXP_04 | Quỹ | P0 | Quỹ — Xuất Excel danh sách quỹ chứa đủ 2 quỹ (Tiền mặt & Tiền gửi) | **Passed** | file=danh-sach-quy-20261222.xlsx (7242B) · sheet=[Hai quỹ] · cols=10 (Mã/Tên quỹ/Trạng thái/Đầu kỳ/Thu trong kỳ/Chi trong kỳ/...) · lưới=-1 dòng / file=2 dòng |
| CDEXP_05 | Tin tức | P1 | Tin tức — Xuất Excel danh sách tin tức tải file .xlsx hợp lệ | **Passed** | file=tin-tuc.xlsx (8500B) · sheet=[Tin tức] · cols=9 (STT/Tiêu đề/Chuyên mục/Trạng thái biên tập/Hiển thị/Nổi bật trang chủ/...) · lưới=20 dòng / file=23 dòng |
| CDEXP_06 | Văn bản / Tư liệu | P1 | Văn bản / Tư liệu — Xuất Excel danh sách văn bản tải file .xlsx hợp lệ | **Passed** | file=van-ban.xlsx (6475B) · sheet=[Văn bản] · cols=6 (STT/Số hiệu/Trích yếu/Ngày ban hành/Trạng thái/Lượt xem) · lưới=0 dòng / file=0 dòng |
| CDEXP_07 | Hỏi đáp | P1 | Hỏi đáp — Xuất Excel danh sách hỏi đáp (kể cả khi 0 dòng) không lỗi 500 | **Passed** | file=hoi-dap.xlsx (6583B) · sheet=[Hỏi đáp] · cols=11 (STT/Câu hỏi/Người hỏi/Địa chỉ/Điện thoại/Email/...) · lưới=0 dòng / file=0 dòng |
| CDEXP_08 | Thống kê nhuận bút | P1 | Thống kê nhuận bút — Xuất Excel tải file .xlsx hợp lệ | **Passed** | file=nhuan-but-thong-ke.csv (110B) · sheet=[Sheet1] · cols=2 (Tổng nhuận bút/0) · lưới=-1 dòng / file=3 dòng |
| CDEXP_09 | Nhuận bút bài viết | P1 | Nhuận bút bài viết — Xuất Excel tải file .xlsx hợp lệ | **Passed** | file=nhuan-but-bai-viet.csv (72B) · sheet=[Sheet1] · cols=6 (Mã bài viết/Tiêu đề/Loại/Tổng tiền/Thưởng/Ngày lưu) · lưới=0 dòng / file=0 dòng |
| CDEXP_10 | Cộng tác viên | P1 | Cộng tác viên — Xuất Excel tải file .xlsx hợp lệ | **Passed** | file=nhuan-but-cong-tac-vien.csv (58B) · sheet=[Sheet1] · cols=5 (Họ tên/Đơn vị/Email/Điện thoại/Địa chỉ) · lưới=0 dòng / file=0 dòng |
| CDEXP_11 | Báo cáo tài chính | P0 | Báo cáo tài chính — Xuất báo cáo PDF theo đúng kỳ đang lọc | **Passed** | Trang in PDF HTML hợp lệ (hasTitle=true) · HTTP 200 · content-type=text/html; charset=utf-8 · size=6486B · url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/BaoCao/Print?periodKey=2026-Q4&unit=DenKyCung |
| CDEXP_12 | Quản lý thu | P1 | Quản lý thu — Lọc theo trạng thái rồi Xuất Excel: file chỉ chứa dòng khớp lọc | **Passed** | Lọc status=posted · lưới=-1 dòng · file=70 dòng (tổng chưa lọc=70) · file=phieu-thu-20261222.xlsx |
| CDEXP_13 | Quản lý chi | P1 | Quản lý chi — Lọc theo trạng thái Đã duyệt rồi Xuất Excel: file chỉ chứa dòng đã duyệt | **Passed** | Lọc Đã duyệt · lưới=-1 dòng · file=4 dòng (tổng chưa lọc=11) · file=phieu-chi-20261222.xlsx |
| CDEXP_14 | Tin tức | P1 | Tin tức — Tìm kiếm theo từ khóa rồi Xuất Excel: file chỉ chứa dòng khớp | **Passed** | Tìm 'Lễ hội' · lưới=20 dòng · file=23 dòng (tổng chưa lọc=23) · file=tin-tuc.xlsx |
| CDEXP_15 | Quản lý thu | P1 | Quản lý thu — Tìm kiếm ra 0 dòng rồi Xuất Excel: không lỗi 500 | **Passed** | Tìm 0 dòng · lưới=-1 dòng · file=70 dòng (header=9 cột) · không lỗi 500 · file=phieu-thu-20261222.xlsx |
| CDEXP_16 | Tất cả màn Excel | P1 | Tiếng Việt có dấu trong tên file, tên sheet, header và dữ liệu không bị lỗi font (mojibake) | **Passed** | Kiểm tra 10 file .xlsx: 0 lỗi font tiếng Việt (mojibake) |
| CDEXP_17 | Tài chính (Công đức/Thu/Chi/Quỹ) | P1 | Định dạng dữ liệu số tiền & ngày tháng trong file Excel tài chính không lỗi công thức/khoa học | **Passed** | Kiểm tra 4 file tài chính (Công đức/Thu/Chi/Quỹ): 0 lỗi công thức (#VALUE!/#REF!), 0 ký hiệu khoa học E+ |
| CDEXP_18 | Phân quyền Export | P0 | Chưa đăng nhập truy cập trực tiếp URL ExportExcel / BaoCao/Print bị chặn | **Passed** | /Admin/Merit/CongDuc/Thu/ExportExcel -> HTTP 302 (https://congduclangson.ddns.net/denkycun) \| /Admin/Merit/CongDuc/Chi/ExportExcel -> HTTP 302 (https://congduclangson.ddns.net/denkycun) \| /Admin/Merit/CongDuc/Quy/ExportListExcel -> HTTP 302 (https://congduclangson.ddns.net/denkycun) \| /Admin/Merit/CongDuc/BaoCao/Print -> HTTP 302 (https://congduclangson.ddns.net/denkycun) |
