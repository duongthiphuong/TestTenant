Sinh test case manual từ file spec.

**Đọc `.claude/skills/gen-tc-manual/SKILL.md` và làm theo đúng từng phase.**
Skill đó bắt buộc đọc trước hai file tham chiếu:
- `.claude/skills/gen-tc-manual/references/techniques.md`
- `.claude/skills/gen-tc-manual/references/tc-format.md`

Đường dẫn file spec là phần người dùng gõ sau tên lệnh. Không có → hỏi, đừng đoán.

Ba chỗ dễ làm sai, đọc kỹ trong SKILL.md:

- **Phase 3 là cổng cứng.** In cây blueprint ASCII rồi **DỪNG chờ người duyệt**. Không được gen
  test case trước khi có câu trả lời.
- **Phase 5 chỉ tìm lỗi.** Gọi agent review (`.claude/skills/review-tc-manual/SKILL.md`) nhưng
  **không sửa gì**, kể cả lỗi hiển nhiên.
- **Phase 6 là cổng cứng.** Trình toàn bộ phát hiện đánh số `#1..#N`, chờ người chọn
  (`tất cả` / `#1,#3,#5` / `trừ #2` / `bỏ qua`), rồi chỉ sửa đúng mục được gọi tên.

Không bịa ngưỡng số khi spec không ghi — ghi vào Chỗ hở của blueprint kèm câu hỏi.
Toàn bộ nội dung tiếng Việt có dấu.
