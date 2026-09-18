# Seed + fix pickers
- Prefix: `QA-AUTOTEST-PICK-2026091708`

## 1. Thư viện tài liệu
- Vào folder: {"ok":true,"snippet":"Trang chủ Phiên họp Phiếu biểu quyết Cấu hình biểu mẫu Thư viện tài liệu Tải ứng dụng Quản trị Thư mục mới Tải lên Làm mới Đưa vào thư viện chung Duyệt Hủy duyệt Chia sẻ tài liệu Thư viện văn bản Thư viện cá nhân Thư viện dùng chung Thư viện văn bảnThư viện cá nhân Tên tài liệu Mô tả Thời gian sửa đổi Chi tiết Tài liệu cần duyệt 25/08/2026 12:03 Tài liệu của tôi 07/09/2026 07:55 Tài liệu được chia sẻ 25/08/2026 12:03 Tài liệu quan trọng của tôi 07/09/2026 07:55 admin 52 VI"}
- Upload: [{"name":"QA-AUTOTEST-PICK-2026091708-lib-1.pdf","ok":true,"blocked":true},{"name":"QA-AUTOTEST-PICK-2026091708-lib-2.pdf","ok":true,"blocked":true},{"name":"QA-AUTOTEST-PICK-2026091708-lib-3.pdf","ok":true,"blocked":true}]
- Thấy seed trên lưới: **true**

## 2. Phiếu
- Tạo phiếu manage: {"url":"https://hopkhonggiay.ddns.net/surveys","add":"Thêm mới","done":"Hoàn thành","title":"QA-AUTOTEST-PICK-2026091708-phieu-free","toastFail":false,"snippet":"Trang chủ Phiên họp Phiếu biểu quyết Phiếu biểu quyết của tôi Quản lý mẫu phiếu Quản lý phiếu biểu quyết Cấu hình biểu mẫu Thư viện tài liệu Tải ứng dụng Quản trị Danh sách phiếu biểu quyết Thêm mới Xóa Tìm kiếm nâng cao Tiêu đề Người tạo Thời gian tạo Nơi sử dụng Trạng thái Hành động Biểu quyết: Thông qua Nghị quyết kỳ họp tháng 07/2026 admin 26/08/2026 14:55 Phiên họp: [UBND] Phiên họp Thường kỳ"}
- my-surveys: {"rows":7,"copied":{"hasRow":true,"copied":false}}

## 3. Picker trong form phiên
- Phiếu picker rows=9 text: Cập nhật phiên họp Thông tin phiên họp Bật Tắt Chuẩn bị tài liệu sau khi công bố Loại phiên họp * Người tạo Trạng thái Bản nháp Tiêu đề * Địa điểm * Ngày bắt đầu * Giờ bắt đầu * Ngày kết thúc * Giờ kết thúc * Thời gian của phiên họp trùng với thời gian của phiên họp khác Giấy mời Tạo mới giấy mời Tả
- Doc picker rows=19 text: Cập nhật phiên họp Thông tin phiên họp Bật Tắt Chuẩn bị tài liệu sau khi công bố Loại phiên họp * Người tạo Trạng thái Bản nháp Tiêu đề * Địa điểm * Ngày bắt đầu * Giờ bắt đầu * Ngày kết thúc * Giờ kết thúc * Thời gian của phiên họp trùng với thời gian của phiên họp khác Giấy mời Tạo mới giấy mời Tả

## Chẩn đoán
```json
{
  "doclibSeeded": true,
  "mySurveysAlreadyBound": "Phiếu biểu quyết của tôi thường đã có Nơi sử dụng (gắn phiên cũ) — picker «Chọn từ danh sách phiếu» có thể chỉ lấy phiếu CHƯA gắn / khả dụng.",
  "templatesVsSurveys": "/votings = Quản lý mẫu phiếu; /my-surveys = phiếu đã tạo (hay đã gắn phiên). Picker meeting ≠ list «của tôi».",
  "phieuPickerHasSeed": false,
  "docPickerHasSeed": false
}
```

Evidence: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\seed-fix-pickers-2026-09-17T08-29-43