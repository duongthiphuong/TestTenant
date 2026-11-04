# Câu hỏi — Monkey wave 2 (2026-11-04)

### Q1 — Q-MTTQ-181 Ban xã còn / bỏ / gộp?
- **Ảnh hưởng:** LN_268 (chỉ quan sát)
- **Cần:** BA / PO

### Q2 — CreateManual cấp XA: holder có phải Ban DC tỉnh (STT 18)?
- **Ảnh hưởng:** LN_262 ghi nhận; LN_264/265 có thể Blocked DATA nếu holder khác mà Ban không mở được
- **Cần:** BA / đo UAT

### Q3 — Alias `QA-AUTOTEST-ban-tinh` + OU còn đủ quyền B1?
- **Ảnh hưởng:** LN_264…266, 271, 272
- **Cần:** QA env / Identity

### Q4 — Sau Ban chuyển: đích mặc định MTTQ tỉnh hay xã?
- **Ảnh hưởng:** LN_272/273 — chọn đúng alias MTTQ
- **Cần:** BA / đo UI (gần Q-97/98)

### Q5 — `/tra-cuu` có hiện HS CreateManual chưa công khai?
- **Ảnh hưởng:** LN_270 — empty → quan sát, không Fail
- **Cần:** BA
