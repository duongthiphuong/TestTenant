# HKG — Chạy lại N6 availableUsers

- URL thực tế: https://hopkhonggiay.ddns.net · repo c60b21a · bundle https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · alias admin_A
- Thời điểm: 2026-10-16T07:58:41.682Z → 2026-10-16T07:59:35.683Z
- Self-test: 29/29 đạt

- Kết quả: FAIL
- Expected: Mở Thêm người quản lý cho đơn vị hợp lệ: danh sách ứng viên tải thành công, không có HTTP 500.
- Actual: API đơn vị và danh sách quản lý đối chứng HTTP 200; request lấy ứng viên từ popup thật trả 500, 500, 500, 500.
- Request: [{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"ac07243a-cc97-6f9c-0248-01d4527ff5a7","filter":"","maxResultCount":"1000"},"status":500,"items":null,"totalCount":null,"error":"Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!"},{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"ac07243a-cc97-6f9c-0248-01d4527ff5a7","filter":"","maxResultCount":"1000"},"status":500,"items":null,"totalCount":null,"error":"Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!"},{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"ac07243a-cc97-6f9c-0248-01d4527ff5a7","filter":"[từ khóa]","maxResultCount":"1000"},"status":500,"items":null,"totalCount":null,"error":"Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!"},{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"ac07243a-cc97-6f9c-0248-01d4527ff5a7","filter":"[từ khóa]","maxResultCount":"1000"},"status":500,"items":null,"totalCount":null,"error":"Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!"}]
- Bằng chứng: N6__danh-sach-ung-vien.png

## Dọn dẹp
- Không tạo/sửa/xóa người quản lý; chỉ mở popup và đọc danh sách.

## Bài học
- Chỉ đọc danh sách ứng viên; không bấm Lưu/Thêm để tránh đổi người quản lý lịch dùng chung.