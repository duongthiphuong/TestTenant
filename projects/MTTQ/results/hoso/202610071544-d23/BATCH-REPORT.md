# Báo cáo kiểm thử — MTTQ Hồ sơ kiến nghị + Chi tiết hồ sơ (đo lại theo D-23)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Petitions (cổng đăng nhập HTTP 200)
- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: 4fa7482
- Thời điểm: 2026-10-07T08:45:03.686Z
- Tài khoản: admin (alias quản trị UAT, đọc từ .env, không ghi mật khẩu ra file)
- Trình duyệt: Chromium headless 1440×900. Lane: ui

## Cổng
- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: SẠCH
- Chỉ đọc: không tạo/sửa hồ sơ, không bấm Hủy tiếp nhận, không lưu cấu hình (chỉ GET draft + POST compare-with-published). Không có QA-AUTOTEST cần dọn. Ảnh không commit.

## Số liệu
- 10 case · Passed 7 · Failed 3 · Blocked 0

## Chi tiết
- INT03_001 **Passed**: tiêu đề màn «Danh sách hồ sơ» (tab «Danh sách hồ sơ | Lắng nghe dân nói») · menu «Hồ sơ kiến nghị» class «lpx-menu-item-link lpx-menu-item selected», màu rgb(169, 0, 23) nền rgba(255, 228, 225, 0.4); menu khác (Quản trị, Báo cáo, Thông báo): màu rgb(99, 92, 89) nền rgba(0, 0, 0, 0) → được làm nổi=true · Chế độ xem «Đang xử lý» · bảng 10 dòng, dòng đầu «KN-20261006-DE844048 06/10/2026 | hoang Nông dân» · placeholder «—»=false · stack trace=false · ảnh evidence/INT03_001_man.png
- INT03_016 **Passed**: nhãn bộ lọc (9): Chế độ xem · Từ khóa · Đối tượng · Trạng thái · Lĩnh vực · Cấp thụ lý · Đơn vị xử lý · Khoảng thời gian · Chỉ hồ sơ quá hạn · thiếu: không · nhãn khác ngoài danh sách: không · cột (8): Mã hồ sơ · Người gửi · Địa bàn / Cấp thụ lý · Lĩnh vực · Nội dung phản ánh/kiến nghị · Trạng thái / Giai đoạn · Đơn vị đang xử lý · Thao tác · cột thiếu: không · ảnh evidence/INT03_016_nhan.png, INT03_001_man.png
- INT03_162 **Passed**: cột trái sang phải: 1.Mã hồ sơ · 2.Người gửi · 3.Địa bàn / Cấp thụ lý · 4.Lĩnh vực · 5.Nội dung phản ánh/kiến nghị · 6.Trạng thái / Giai đoạn · 7.Đơn vị đang xử lý · 8.Thao tác · kỳ vọng: Mã hồ sơ · Người gửi · Địa bàn / Cấp thụ lý · Lĩnh vực · Nội dung phản ánh/kiến nghị · Trạng thái / Giai đoạn · Đơn vị đang xử lý · Thao tác · đúng thứ tự=true · ảnh evidence/INT03_001_man.png
- INT03_052 **Passed**: ô Trạng thái 12 mục: Tất cả · Mới tiếp nhận · MTTQ đã phân loại · HĐND đã phân loại · UBND tiếp nhận/giao xử lý · Đang xử lý · Đã xử lý, chờ gửi đánh giá · Đang đánh giá kết quả · Đã xử lý, chờ công khai · Đã công khai kết quả · Đã hủy tiếp nhận · Theo dõi Trung ương · so bộ 11 trạng thái hiện hành: thiếu không · thừa không · trùng không · ảnh evidence/INT03_052_trang-thai.png
- INT03_055 **Passed**: chọn «Đã công khai kết quả» ở ô Trạng thái: tìm thấy mục=true · ô hiện «Đã công khai kết quả» · danh sách còn mở=false · ảnh evidence/INT03_055_chon.png
- INT03_056 **Passed**: lọc Trạng thái «Đã công khai kết quả» rồi bấm Lọc: ô hiện «Đã công khai kết quả» · đọc 5 dòng qua mọi trang (API status=PUBLISHED trong chế độ xem Đang xử lý: 5) · dòng không mang nhãn «Đã công khai kết quả»: không · ví dụ dòng đầu: KN-20261006-1D1E5132 10/04/2026 «Đã công khai kết quả Công khai kết quả tại UBND xã» · ảnh evidence/INT03_056_sau-loc.png
- INT03_067 **Passed**: sau khi bấm Lọc với «Đã công khai kết quả», đọc lại ô Trạng thái: «Đã công khai kết quả» · ảnh evidence/INT03_056_sau-loc.png
- INT03_077 **Failed**: ô Lĩnh vực 18 mục · mục bị cắt: 8 · mục dài nhất bị cắt «Cải cách hành chính; cải thiện, nâng cao năng lực cạnh tranh và khuyến khích phát triển kinh tế tư nhân, kinh tế tập thể» (120 ký tự, text-overflow ellipsis, bị cắt=true) · thuộc tính title «» · rê chuột 1,5 giây: tooltip «không có» · ảnh evidence/INT03_077_ten-dai.png
- INT03_111 **Failed**: ô Đơn vị xử lý 188 mục · mục bị cắt: 55 · mục dài nhất bị cắt «Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao» (40 ký tự, text-overflow ellipsis, bị cắt=true) · thuộc tính title «» · rê chuột 1,5 giây: tooltip «không có» · ảnh evidence/INT03_111_ten-dai.png
- INT04_016 **Failed**: QT_TINH: bước bật «Cho phép hủy hồ sơ tại bước này»: B1 Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn · bản nháp so với bản đã xuất bản: 0 khác biệt (So với bản xuất bản v1) · hồ sơ có sẵn (không tạo mới, không bấm hủy): KN-20260924-133C208E bước B2 Phân loại tại MTTQ tỉnh, bước bật cờ=false, có nút «Hủy tiếp nhận»=true (evidence/INT04_016_B2.png) · KN-20260921-962F0BA8 bước B3 Phân loại tại HĐND tỉnh, bước bật cờ=false, có nút «Hủy tiếp nhận»=true (evidence/INT04_016_B3.png)

## Thông tin cho QA (không chấm)
- INT03_014 (không chấm, chờ QA): thẻ trên màn: Tổng hồ sơ 1362 · Mới tiếp nhận 41 · Đang xử lý 1228 · Đã phản hồi/giải quyết 87 · Quá hạn 611 · API summary: {"total":1362,"newlyReceived":41,"inProgress":1228,"done":87,"overdue":611} · Mới tiếp nhận = NEW 41 · Đang xử lý = CLASSIFIED_MTTQ 574 + CLASSIFIED_HDND 2 + ASSIGNED_UBND 639 + IN_PROGRESS 9 + WAITING_EVALUATION 3 + CENTRAL_FOLLOWING 1 · Đã phản hồi/giải quyết = PUBLIC_DONE 82 + PUBLISHED 5 · không thuộc thẻ nào ngoài Tổng: CANCELLED 6 · AWAITING_EVALUATION hiện 0 hồ sơ nên chưa biết thuộc thẻ nào · ảnh evidence/INT03_014_the.png
