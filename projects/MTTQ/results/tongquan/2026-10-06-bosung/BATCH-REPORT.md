# Báo cáo kiểm thử — MTTQ Dashboard tổng quan (bổ sung 20 case cần chuột/bàn phím)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Home (cổng đăng nhập HTTP 200)
- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: 05ccf29
- Thời điểm: 2026-10-06T06:38:01.242Z
- Tài khoản: admin (alias quản trị UAT; TC ghi «ví dụ QA-AT-mttq-tinh», các case này không phụ thuộc phạm vi dữ liệu). Mật khẩu đọc từ account.md, không ghi ra file
- Trình duyệt: Chromium headless, khung 1366×800 (TQ01_016: 683×400 tỉ lệ 2; TQ01_017: 1280×800). Lane: ui

## Cổng
- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: SẠCH
- Chỉ đọc: không bấm Tạo hồ sơ, không tạo/sửa dữ liệu, không có QA-AUTOTEST cần dọn (chuỗi QA-AUTOTEST chỉ gõ vào ô tìm). Ảnh chụp vùng bộ lọc và popup; popup có thể che một phần bảng phía sau (bảng không có cột họ tên/liên hệ). Ảnh không commit.

## Số liệu
- 20 case · Passed 19 · Failed 1 · Blocked 0
- Phần «[ghi nhận]»: quy chuẩn không chấm (cắt chữ, căn lề, thanh cuộn ngang) — chỉ ghi số đo.

## Chi tiết
- TQ01_008 **Failed**: bấm vùng trống div.lpx-content (300,259) → focus=body · Enter → điều hướng: không có · mở Tạo hồ sơ=false · URL /admin/Home → /admin/Home · kỳ vọng TC: danh sách tải lại — KHÔNG thấy tải lại. Đề xuất phân loại: Testcase Issue/Requirement Unclear — QC-CHUNG-13 nói Enter kích hoạt tìm nhưng không nói khi focus ở vùng trống (trình duyệt mặc định không gửi form khi focus ở body); Enter trong ô Filter và ở nút Lọc đã Passed. Chờ QA xác nhận
- TQ01_012 **Passed**: focus=#Filter · sau khi gõ «QA-AUTOTEST» · sau Backspace «QA-AUTOTES» · không bấm Lọc
- TQ01_014 **Passed**: thứ tự Tab: #Filter → #cvAdminHomeField → #cvAdminHomeArea → #cvAdminHomeStatus → #cvAdminHomeUnit → #cvAdminHomeLevel → #cvAdminHomePeriod → button«Lọc» · thứ tự hiển thị (trên→dưới, trái→phải): Filter → Lĩnh vực → Địa bàn → Trạng thái → Đơn vị xử lý → Cấp giải quyết → Khoảng ngày → Lọc
- TQ01_015 **Passed**: đứng ở button«Lọc» nhấn Shift+Tab → #cvAdminHomePeriod (control ngay trước Lọc theo Tab: #cvAdminHomePeriod)
- TQ01_033 **Passed**: mở Lĩnh vực: popup 18 mục (ảnh evidence/TQ01_033_mo.png) · bấm vùng trống div.lpx-content → popup còn mở=false · giá trị ô «Lĩnh vực» → «Lĩnh vực» · URL đổi=false
- TQ01_045 **Passed**: ô: cỡ chữ 13.5px, căn start, đè control bên cạnh=không · danh sách: 18 mục, cỡ chữ 13.5px, căn start, popup rộng 204px · [ghi nhận] mục bị cắt chữ=10, tên dài nhất 120 ký tự, chữ trong ô bị cắt=false · ảnh evidence/TQ01_045_danh-sach.png
- TQ01_049 **Passed**: mở Địa bàn: popup 58 mục (ảnh evidence/TQ01_049_mo.png) · bấm vùng trống div.lpx-content → popup còn mở=false · giá trị ô «Địa bàn» → «Địa bàn» · URL đổi=false
- TQ01_061 **Passed**: ô: cỡ chữ 13.5px, căn start, đè control bên cạnh=không · danh sách: 58 mục, cỡ chữ 13.5px, căn start, popup rộng 204px · [ghi nhận] mục bị cắt chữ=0, tên dài nhất 20 ký tự, chữ trong ô bị cắt=false · ảnh evidence/TQ01_061_danh-sach.png
- TQ01_065 **Passed**: mở Trạng thái: popup 12 mục (ảnh evidence/TQ01_065_mo.png) · bấm vùng trống div.lpx-content → popup còn mở=false · giá trị ô «Trạng thái» → «Trạng thái» · URL đổi=false
- TQ01_077 **Passed**: ô: cỡ chữ 13.5px, căn start, đè control bên cạnh=không · danh sách: 12 mục, cỡ chữ 13.5px, căn start, popup rộng 204px · [ghi nhận] mục bị cắt chữ=0, tên dài nhất 26 ký tự, chữ trong ô bị cắt=false · ảnh evidence/TQ01_077_danh-sach.png
- TQ01_081 **Passed**: mở Đơn vị xử lý: popup 189 mục (ảnh evidence/TQ01_081_mo.png) · bấm vùng trống div.lpx-content → popup còn mở=false · giá trị ô «Đơn vị xử lý» → «Đơn vị xử lý» · URL đổi=false
- TQ01_093 **Passed**: ô: cỡ chữ 13.5px, căn start, đè control bên cạnh=không · danh sách: 189 mục, cỡ chữ 13.5px, căn start, popup rộng 252px · [ghi nhận] mục bị cắt chữ=44, tên dài nhất 40 ký tự, chữ trong ô bị cắt=false · ảnh evidence/TQ01_093_danh-sach.png
- TQ01_097 **Passed**: mở Cấp giải quyết: popup 3 mục (ảnh evidence/TQ01_097_mo.png) · bấm vùng trống div.lpx-content → popup còn mở=false · giá trị ô «Cấp giải quyết» → «Cấp giải quyết» · URL đổi=false
- TQ01_109 **Passed**: ô: cỡ chữ 13.5px, căn start, đè control bên cạnh=không · danh sách: 3 mục, cỡ chữ 13.5px, căn start, popup rộng 252px · [ghi nhận] mục bị cắt chữ=0, tên dài nhất 14 ký tự, chữ trong ô bị cắt=false · ảnh evidence/TQ01_109_danh-sach.png
- TQ01_113 **Passed**: ô đang trống=true · lịch mở khi bấm biểu tượng lịch=true · [ghi nhận] bấm vào phần chữ của ô mở lịch=false · nút trên lịch: Áp dụng/Hủy · ảnh evidence/TQ01_113_lich.png
- TQ01_114 **Passed**: ô là chọn khoảng ngày: bấm ngày hôm nay → lịch còn mở=true; bấm lại làm mốc cuối → còn mở=true; bấm «Áp dụng» → lịch đóng=true · ô hiện «06/10/2026 - 06/10/2026» (dd/MM/yyyy=true) · trường ẩn FromDate=2026-10-06, ToDate=2026-10-06 · không bấm Lọc · đề xuất sửa bước TC: chọn mốc đầu, mốc cuối rồi «Áp dụng»
- TQ01_125 **Passed**: ô đang «06/10/2026 - 06/10/2026» · mở lịch=true, bấm một ngày khác (chưa Áp dụng) rồi Esc → lịch đóng=true · ô còn «06/10/2026 - 06/10/2026» (giữ giá trị cũ=true)
- TQ01_124 **Passed**: lịch đang mở → bấm vùng trống div.lpx-content (300,259) → lịch đóng=true · ô «06/10/2026 - 06/10/2026»
- TQ01_016 **Passed**: mô phỏng zoom 200% (khung 683×400 CSS px, tỉ lệ điểm ảnh 2) · control chồng nhau: không · bảng đè vùng lọc=false · thiếu control=không · [ghi nhận] có thanh cuộn ngang=false · gõ ô Filter «QA-AUTOTEST» · bấm Lọc → URL có Filter=true · ảnh evidence/TQ01_016_zoom200.png
- TQ01_017 **Passed**: khung 1280px · nhãn: Tìm theo mã hồ sơ, nội dung...:trong ô, Lĩnh vực:trong ô, Địa bàn:trong ô, Trạng thái:trong ô, Đơn vị xử lý:trong ô, Cấp giải quyết:trong ô, Khoảng thời gian:trong ô · Lọc/Xóa bộ lọc đè khoảng ngày: không · control chồng nhau: không · ảnh evidence/TQ01_017_1280.png
