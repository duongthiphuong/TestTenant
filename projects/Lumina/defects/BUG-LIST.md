# Lỗi còn tồn tại — Lumina

Môi trường: `https://lumina.qctechnology.vn` (uat)
Kiểm lần cuối: **2026-08-17** · Nguồn: `Lumina/results/ab-doi-chieu/AB-REPORT-20260817-193139.md` · ADO: Lumina / Sprint 34-2026

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây.

---

### L-01 · Trợ lý báo "không tồn tại tài liệu" với file đang nằm trong bộ dữ liệu của chính nó — **chưa đánh mức (QA chỉnh trên ADO)**

**Tái hiện:** Nạp 60 tài liệu vào bộ dữ liệu, chờ bóc tách xong (trạng thái DONE). Mở trợ lý gắn với bộ đó, hỏi về một tài liệu cụ thể theo tên file.

**Mong đợi:** Tài liệu đã nạp và bóc tách xong trong chính bộ dữ liệu gắn với trợ lý thì phải truy xuất được nội dung.

**Thực tế:** Trợ lý trả lời "không tồn tại tài liệu nào có tên ..." rồi liệt kê các tài liệu khác trong kho.
- `TBL-20.png` — cả hai trợ lý cùng không tìm thấy
- `IMG-20.jpg`, `TBL-16.png` — trợ lý A tìm thấy, trợ lý B không tìm thấy, dù hai bộ dữ liệu chứa **cùng một tập file**

Đối chiếu chunk: 60/60 tài liệu bóc tách ra nội dung giống hệt nhau giữa hai bộ → lỗi nằm ở tầng tìm đoạn / đánh chỉ mục, không phải tầng bóc tách.

**Case:** `AB-193139-TIMDOAN` · **Chạy lại:** `cd projects/Lumina/automation/ocr-testdata && node run-ab-consistency.js --per-group=999 --do-kho-tu=4 --headless`

**ADO:** #7885 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7885

---

### L-02 · Cùng một tập tài liệu nạp vào hai bộ dữ liệu, trợ lý cho hai dữ kiện khác nhau — **chưa đánh mức (QA chỉnh trên ADO)**

**Tái hiện:** Nạp cùng một tập 60 tài liệu vào hai bộ dữ liệu độc lập, tạo hai trợ lý cấu hình giống hệt nhau (chỉ khác tên), hỏi cùng một bộ câu hỏi, mỗi câu một hội thoại mới.

**Mong đợi:** Cùng nguồn dữ liệu, cùng cấu hình → cùng một câu hỏi phải cho cùng một dữ kiện.

**Thực tế:** 5/40 câu lệch, tỉ lệ khớp dữ kiện **77,50%** (chính xác A 78,95% · B 71,05%).
- `TBL-18-Q2` — A đọc thời khoá biểu **lớp 12C3** trả lời "Công nghệ"; B đọc **lớp 5A** trả lời "Giáo dục công dân" (B đúng). A lấy nhầm sang tài liệu khác.
- `TBL-15-Q2` — cộng cùng 4 số: A ra **635** (đúng), B ra **636**
- `IMG-17-Q3` — đếm học sinh nữ: A ra **7** (đúng), B ra **8**

Chunk hai bộ giống hệt nhau → lệch phát sinh ở tầng tìm đoạn hoặc tầng sinh.

**Case:** `AB-193139-TAILAP` · **Chạy lại:** `cd projects/Lumina/automation/ocr-testdata && node run-ab-consistency.js --per-group=999 --do-kho-tu=4 --headless`

**ADO:** #7886 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7886

---

## Ghi chú lượt chạy

- 8/48 câu không đọc được câu trả lời sau 2 lần hỏi → BỎ QUA, không chấm (`IMG-15-Q3`, `IMG-19-Q1..Q3`, `IMG-16-Q1..Q3`, `IMG-20-Q1`). Liên tiếp nhau, giống một quãng hệ thống đứng — chưa đủ căn cứ log bug riêng, cần chạy lại để xác nhận.
- Lượt chạy `20260817-175514` **không dùng được** (lỗi công cụ đo, đã gắn cảnh báo trong file báo cáo). Số liệu hợp lệ chỉ lấy từ `20260817-193139`.
