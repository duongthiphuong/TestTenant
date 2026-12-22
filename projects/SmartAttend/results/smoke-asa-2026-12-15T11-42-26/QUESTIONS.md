# Sổ câu hỏi sớm — SmartAttend smoke A_SA (2026-12-15)

### Q1 — Danh mục lớp cho form Thêm học sinh
- Phát sinh ở: A_SA_06
- Vấn đề: Form HS bắt buộc «Chọn lớp»; dropdown Lớp disabled/không có option sau khi chọn Trường → không tạo được HS bằng UI smoke.
- Ảnh hưởng: 1/10 case smoke (A_SA_06); mọi case create HS phụ thuộc danh mục.
- Cần ai trả lời: QA/BA — seed lớp cho trường scope hiện tại, hoặc chốt bước setup danh mục trước smoke.
- Liên quan pending: Q-SA-04 (vai trò/phạm vi), fixture danh mục.

### Q2 — (đã có sẵn pending) Q-SA-01…Q-SA-11
- Xem `projects/SmartAttend/pending/README.md` — không chặn smoke list/CRUD Trường.
