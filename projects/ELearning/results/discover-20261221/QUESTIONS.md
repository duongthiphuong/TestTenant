# Sổ câu hỏi sớm — discover 2026-12-21

### Q1 — Alias `so_admin_A` có phải được gán phân công Cán bộ Sở / quản trị tỉnh không?
- Phát sinh ở: canary `/admin`, `/admin/province/overview`, `my-contexts=[]`
- Vấn đề: login được nhưng không vào chức năng Sở hay cổng `/organization`
- Ảnh hưởng: toàn bộ case nghiệp vụ Sở / quản trị tỉnh → BLOCKED ACCOUNT/DATA
- Cần ai trả lời: Dev / PO
- Đã mở: Q-EL-15

### Q2 — Host chuẩn và URL từng Trung tâm?
- Phát sinh ở: D-07 DNS fail; `/gioi-thieu` trên host Sở báo không xác định Trung tâm
- Vấn đề: chưa có URL Trung tâm / xã / thôn để đo cổng người dân và học viên
- Ảnh hưởng: case trang công khai MVP
- Cần ai trả lời: PO / Dev
- Đã mở: Q-EL-16

### Q3 — Được mutate trên host DDNS này không?
- Phát sinh ở: Q-EL-07 còn treo; discover cố ý không tạo dữ liệu
- Ảnh hưởng: case tạo lớp / điểm danh / khóa
- Cần ai trả lời: PO / Dev

### Q4 — `/admin` chưa đăng nhập: kỳ vọng chuyển Auth hay được vào?
- Phát sinh ở: 3/3 lần boot fail JSON
- Vấn đề: cần expected chính thức trước khi chấm FAIL
- Cần ai trả lời: Dev / BA
