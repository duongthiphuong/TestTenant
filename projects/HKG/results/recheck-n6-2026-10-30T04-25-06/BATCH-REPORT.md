# HKG — Chạy lại N6 availableUsers

- URL thực tế: https://hopkhonggiay.ddns.net · repo baade66 · bundle https://hopkhonggiay.ddns.net/assets/app-p79UlQF6.js · alias admin_A
- Thời điểm: 2026-10-30T04:25:06.642Z → 2026-10-30T04:25:21.245Z
- Self-test: 29/29 đạt

- Kết quả: BLOCKED
- Expected: Mở Thêm người quản lý cho đơn vị hợp lệ: danh sách ứng viên tải thành công, không có HTTP 500.
- Actual: DATA: không có đơn vị theo cấu hình
- Request: []
- Bằng chứng: 

## Dọn dẹp
- Không tạo/sửa/xóa người quản lý; chỉ mở popup và đọc danh sách.

## Bài học
- Chỉ đọc danh sách ứng viên; không bấm Lưu/Thêm để tránh đổi người quản lý lịch dùng chung.