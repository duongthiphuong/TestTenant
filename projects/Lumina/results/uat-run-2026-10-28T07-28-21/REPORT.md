# BÁO CÁO THỰC THI KIỂM THỬ TRÊN UAT (BẢN 2.0.1)

- **Môi trường:** `https://lumina-qctechnology.ddns.me`
- **Thời điểm thực thi:** 2026-10-28T07:28:36.947Z
- **Tài khoản:** `quantriqctech@gmail.com`
- **Phiên bản:** Lumina 2.0.1 (Bổ sung Hồ sơ cá nhân hóa + Mẫu Word + Lệnh nhanh /)

## Kết quả chi tiết các test case

| ID Case | Tên kịch bản | Trạng thái | Chi tiết ghi nhận |
|---|---|---|---|
| `GATE_ENV` | Kiểm tra target môi trường | **PASS** | Target: https://lumina-qctechnology.ddns.me · Thực tế: https://lumina-qctechnology.ddns.me/login-next |
| `GATE_LOGIN` | Đăng nhập tài khoản UAT | **PASS** | Đăng nhập thành công, nhận token |
| `CNH_01` | Tạo/cập nhật 3 trường chuyên môn | **BLOCKED** | API response status 200, code 100: An unexpected error occurred. Please try again later. |
| `CNH_02` | Hiển thị lại 3 trường hồ sơ bền vững | **FAIL** | Dữ liệu đọc lại không khớp: {"assistant_use_private":false,"assistant_use_professional":false,"avatar":null,"birth_date":null,"color_schema":"Bright","create_date":"2026-10-13T21:58:32","create_time":1791903512714,"email":"quantriqctech@gmail.com","expertise":null,"gender":null,"has_password":true,"id":"8ee84f2cc71611f18f4407cf7b9df386","is_active":"1","is_anonymous":"0","is_authenticated":"1","is_superuser":false,"job_title":null,"language":"vi","last_login_time":null,"login_channel":"password","nickname":"quantriqctech","organizations":[],"phone":null,"saas_tenant_id":"8dbd384cc71611f18f4407cf7b9df386","status":"1","timezone":"UTC+8\tAsia/Shanghai","update_date":"2026-10-28T14:28:23","update_time":1793172503796,"user_type":"tenant_user","work_domain":null,"work_unit":null} |
| `CNH_04` | Bật công tắc Cho phép trợ lý dùng thông tin chuyên môn | **FAIL** | assistant_use_professional = false |
| `CNH_09` | Nhập nhiều chức vụ/lĩnh vực cách nhau dấu phẩy | **FAIL** | API reject: {"code":100,"data":null,"message":"An unexpected error occurred. Please try again later."} |
| `CNH_12` | Xử lý ký tự đặc biệt, emoji và thẻ HTML an toàn | **FAIL** | API trả lỗi khi nhập ký tự đặc biệt |
| `MAUVB_01` | Truy cập danh mục Mẫu Word và hiển thị danh sách | **PASS** | Có nút Thêm mẫu, số dòng mẫu hiện có: 14 |
| `MAUVB_16` | Lọc danh sách mẫu Word theo Loại mẫu | **PASS** | Màn hình có sẵn các nút lọc loại mẫu và nguồn mẫu |
| `MAUVB_05` | Gõ "/" kích hoạt menu Lệnh nhanh trong chat | **BLOCKED** | Không tìm thấy ô nhập chat |
| `CROSS_03` | Cleanup và xác lập dữ liệu sạch D-01 | **PASS** | Hồ sơ đã được đưa về trạng thái chuẩn sạch, không để lại rác XSS |

## Thống kê
- **Tổng số case chạy thử:** 11
- **PASS:** 5
- **FAIL:** 4
- **BLOCKED:** 2

Artifacts và ảnh chụp màn hình được lưu tại thư mục này.