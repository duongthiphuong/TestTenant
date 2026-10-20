# Tự tạo phiếu để kiểm tra lỗi popup Công bố

Dấu vân tay: https://hopkhonggiay.ddns.net · stag · bundle app-DGInWKRp.js · kho test 96341f8 · 2026-10-19T09:48:59.671Z · alias chu_tri (setup admin_A)

Nguồn yêu cầu: QA ngày 19/10/2026 yêu cầu tự tạo phiếu kiểm lỗi 1. Self-test 29/29. Lane UI; retries=0. Phiếu mới có hai người biểu quyết, điều hành chu_tri.

## Kết quả quan sát

Phiếu của tôi → tìm phiếu QA mới → Xem kết quả → Công bố:

- Trước bấm: trạng thái Kết thúc.
- PUT /api/survey/publish/:id trả 200.
- Sau bấm: trạng thái Published/Đã công bố.
- Theo dõi toast liên tục từ trước khi bấm: «Công bố kết của của phiếu biểu quyết thành công».
- Không có nút Đồng ý hoặc popup xác nhận. Modal kết quả vẫn mở và đã cập nhật trạng thái.

Kết luận: chưa tái hiện đúng lỗi popup xác nhận mà QA mô tả. Không log bug chỉ vì modal kết quả còn mở, không kết luận lỗi QA báo đã hết. Đối chứng quản trị ở lượt trước cũng công bố thành công; lần này xác minh thêm vai trò điều hành và không bỏ lỡ toast ngắn.

## Giới hạn

Chưa thực hiện được nhánh trong phiên trên dữ liệu mới: tạo phiên có SurveyIds bị ngắt body response dù header 200, đọc lại không thấy phiên. Đây là blocker setup, không dùng để gán FAIL cho công bố. Đã gửi câu hỏi vị trí nút Công bố để đối chiếu đúng nhánh.

Không có video/trace; có ảnh trước/sau và DOM, HTTP, toast trong RESULT.json. Không đổi verdict testcase cũ.

## Bằng chứng

- [Sau bấm Công bố](02-xac-nhan-cong-bo.png): tên file theo bước dự kiến, thực tế ảnh là modal Đã công bố, không có xác nhận.
- [Sau khi quan sát](03-sau-dong-y.png): không bấm Đồng ý vì nút không tồn tại; tên file giữ nguyên để khớp script.
- [DOM/API/toast và cleanup](RESULT.json).

## Dọn dẹp

Xóa phiếu trả 200, đọc lại còn 0. Final sweeper còn 0 phiếu; phiên QA còn 0. Không thay đổi phiên/phiếu gốc của QA.

## Bài học

Kiểm riêng đường Quản lý phiếu, Phiếu của tôi và trong phòng; đăng nhập đúng vai trò. Toast phải được theo dõi liên tục. Không xem popup kết quả còn mở là lỗi popup xác nhận. Chưa sửa testcase.
