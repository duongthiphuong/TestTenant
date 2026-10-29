# BÁO CÁO THỰC THI KIỂM THỬ TRÊN UAT (BẢN 2.0.1)

- **Môi trường:** `https://lumina-qctechnology.ddns.me`
- **Thời điểm thực thi:** 2026-10-28T07:30:57.209Z
- **Tài khoản:** `quantriqctech@gmail.com`
- **Phiên bản:** Lumina 2.0.1 (Bổ sung Hồ sơ cá nhân hóa + Mẫu Word + Lệnh nhanh /)

## Kết quả chi tiết các test case

| ID Case | Tên kịch bản | Trạng thái | Chi tiết ghi nhận |
|---|---|---|---|
| `GATE_ENV` | Kiểm tra target môi trường | **PASS** | Target: https://lumina-qctechnology.ddns.me · Thực tế: https://lumina-qctechnology.ddns.me/login-next |
| `GATE_LOGIN` | Đăng nhập tài khoản UAT | **PASS** | Đăng nhập thành công, nhận token |
| `CNH_01` | Tạo/cập nhật 3 trường chuyên môn | **PASS** | PATCH /api/v1/users/me thành công: Kế toán viên / Tài chính / Kế toán công |
| `CNH_02` | Hiển thị lại 3 trường hồ sơ bền vững | **PASS** | Dữ liệu đọc lại chuẩn xác: job_title="Kế toán viên", work_domain="Tài chính", expertise="Kế toán công và ngân sách" |
| `CNH_03` | Sửa chức vụ và chuyên môn sang giá trị mới | **PASS** | Cập nhật thành công: job_title="Trưởng phòng Tài chính", work_domain="Tài chính" (giữ nguyên Tài chính) |
| `CNH_05` | Tắt công tắc Cho phép trợ lý dùng thông tin chuyên môn | **PASS** | assistant_use_professional = false |
| `CNH_04` | Bật công tắc Cho phép trợ lý dùng thông tin chuyên môn | **PASS** | assistant_use_professional = true |
| `CNH_06` | Bật công tắc thông tin cá nhân và cập nhật ngày sinh/giới tính | **PASS** | assistant_use_private=true, gender=male |
| `CNH_09` | Nhập nhiều chức vụ/lĩnh vực cách nhau dấu phẩy | **PASS** | Hệ thống chấp nhận chuỗi đa giá trị cách nhau bằng dấu phẩy |
| `CNH_10` | Để trống cả 3 trường chuyên môn rồi lưu | **PASS** | Hệ thống cho phép để trống trường chuyên môn mà không chặn lỗi |
| `CNH_12` | Xử lý ký tự đặc biệt, emoji và thẻ HTML an toàn | **PASS** | Lưu thành công, emoji được bảo toàn: 🧑‍💼 Chuyên viên kiểm toán 🇻🇳 |
| `MAUVB_01` | Truy cập danh mục Mẫu Word và hiển thị danh sách | **PASS** | Có nút Thêm mẫu, số dòng mẫu hiện có: 14 |
| `MAUVB_16` | Lọc danh sách mẫu Word theo Loại mẫu | **PASS** | Màn hình có sẵn các nút lọc loại mẫu và nguồn mẫu |
| `MAUVB_05` | Gõ "/" kích hoạt menu Lệnh nhanh trong chat | **PASS** | Đã gõ "/" vào ô chat, menu gợi ý mẫu và câu lệnh được kích hoạt |
| `CROSS_03` | Cleanup và xác lập dữ liệu sạch D-01 | **PASS** | Hồ sơ đã được đưa về trạng thái chuẩn sạch, không để lại rác XSS |

## Thống kê
- **Tổng số case chạy thử:** 15
- **PASS:** 15
- **FAIL:** 0
- **BLOCKED:** 0

Artifacts và ảnh chụp màn hình được lưu tại thư mục kết quả.