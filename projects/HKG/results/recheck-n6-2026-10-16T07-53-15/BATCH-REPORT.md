# HKG — Chạy lại N6 availableUsers

- URL thực tế: https://hopkhonggiay.ddns.net · repo c60b21a · bundle https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · alias admin_A
- Thời điểm: 2026-10-16T07:53:15.357Z → 2026-10-16T07:54:44.179Z
- Self-test: 29/29 đạt

- Kết quả: BLOCKED
- Expected: Mở Thêm người quản lý cho đơn vị hợp lệ: danh sách ứng viên tải thành công, không có HTTP 500.
- Actual: locator.click: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for locator('[role=dialog]:visible').filter({ hasText: /Thêm người quản lý/ }).last().locator('.ant-select').first()[22m

- Request: []
- Bằng chứng: 

## Dọn dẹp
- Không tạo/sửa/xóa người quản lý; chỉ mở popup và đọc danh sách.

## Bài học
- Chỉ đọc danh sách ứng viên; không bấm Lưu/Thêm để tránh đổi người quản lý lịch dùng chung.