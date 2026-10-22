# Cổng môi trường không đạt — chưa chạy case tải file

- URL dự kiến: https://hopkhonggiay.ddns.net
- Thời điểm: 2026-10-22T06:50Z
- Tài khoản (alias): admin_A
- Case định chạy (chưa chạy): HKG_GME_62, HKG_GME_63, HKG_PLQ_78, HKG_PLQ_79, HKG_TLT_72

## Đã thử

1. Mở `/auth/login`: không có ô đăng nhập. Chữ trên trang: «Địa chỉ chưa được đăng ký. Trang https://hopkhonggiay.ddns.net chưa được đăng ký cho đăng nhập.»
2. Đăng nhập qua `/Account/Login` (alias admin_A): vào được trang chủ `https://hopkhonggiay.ddns.net/`.
3. Sau đó mở `/admin/meetings` và `/admin/votings/surveys`: cùng chữ «Địa chỉ chưa được đăng ký». Không có form phiên, không có form phiếu, không có nút tải file.

Không tải file lên server. Không tạo dữ liệu QA-AUTOTEST.
