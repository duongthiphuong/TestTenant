Sinh automation test case (smoke) từ bộ manual TC Excel.

**Đọc `.claude/skills/gen-tc-auto/SKILL.md` và làm theo đúng từng phase.**

Tên feature là phần người dùng gõ sau tên lệnh (không dấu, gạch ngang — vd `one-time-tournament`).
Không có → hỏi.

Nhớ:
- Mục tiêu là **smoke test**: chỉ verify luồng chính chạy được. Không đưa edge case, validation,
  hay negative test vào bộ auto.
- Mỗi TC test **1 action duy nhất**. Data setup bằng `[API]` trong Pre-condition, dọn bằng
  `[API]` trong After condition.
- **Phase 5 chỉ tìm lỗi.** Gọi agent review (`.claude/skills/review-tc-auto/SKILL.md`), **không
  tự sửa gì**.
- **Phase 6 là cổng cứng.** Trình toàn bộ phát hiện đánh số, chờ người chọn, rồi chỉ sửa đúng
  mục được gọi tên.
