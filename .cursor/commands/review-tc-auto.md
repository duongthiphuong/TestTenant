Review bộ automation test case.

**Đọc `.claude/skills/review-tc-auto/SKILL.md` và làm theo đúng quy trình trong đó.**

Tên feature là phần người dùng gõ sau tên lệnh — đọc `features/{feature}/auto-testcase.json`.
Không có → hỏi.

Nhớ:
- **Chỉ review và báo cáo. Không sửa file JSON.**
- Review với tiêu chuẩn của người sắp implement Playwright, không phải người chạy tay:
  TC này có chạy stable không? cleanup có ảnh hưởng TC khác không? assertion có flaky khi mạng chậm không?
- Đánh số phát hiện `#1`, `#2`, `#3`… **một dãy liên tục cho toàn báo cáo**, gồm cả Missing TC,
  Flaky Risk, Data Isolation.
- Mỗi đề xuất phải **viết ra nội dung thay thế cụ thể**.
