# Sổ câu hỏi — S05 tạo hồ sơ nhân viên

### Q1 — Ai bật «chấm công cho nhân viên» trên đơn vị chủ quản, và QA có được bật để chạy S05 không?
- Phát sinh ở: S05
- Vấn đề: `POST /api/app/student` và `GET …/next-code?personKind=1` trả 403 `Attendance:PersonnelNotEnabled` — «Đơn vị chủ quản chưa bật chấm công cho nhân viên.» Cả 6 trường trên tenant `sgddtlangson` cùng mã này. Form Sửa trường của `admin_A` không có cờ bật.
- Ảnh hưởng: S05 không chạy được (không có hồ sơ GV/NV để chấm 07:20)
- Cần ai trả lời: Dev / PO / QA — bật cờ trên đơn vị chủ quản, hoặc chỉ định tenant/trường đã bật
