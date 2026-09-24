# Charter exploratory — RFT 23/09

## ET-RFT23-01 · Luồng bước 1 Ban DC TỈNH (STT 18)

- **Timebox:** 45 phút
- **Mục tiêu:** Xác nhận KN dân (xã + tỉnh) vào Ban DC TỈNH; quan sát nút biên soạn/chuyển; đối chiếu Ban xã
- **Tài khoản:** dan_A · ban_tinh · ban_xa · mttq_xa/tinh
- **Cleanup:** mọi `QA-AUTOTEST-RFT23-*` tạo trong charter
- **Không làm:** sửa cấu hình quy trình; log bug trước cổng QA

## ET-RFT23-02 · Viewport mobile Web (không App native)

- **Timebox:** 20 phút
- **Device:** Playwright `iPhone 12` hoặc `Pixel 5`
- **URL:** `/` · `/gui-phan-anh` · `/tra-cuu` · `/tin-tuc` (D-RFT-84)
- **Chấm:** không 500/crash; layout đọc được; không assert pixel-perfect / App store build
- **STT 1/20/21:** chưa RFT — chỉ ghi nhận nếu thấy lệch
- **Cleanup:** nếu gửi được HS test → dọn ngay
