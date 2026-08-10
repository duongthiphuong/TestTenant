Review bộ test case manual.

**Đọc `.claude/skills/review-tc-manual/SKILL.md` và làm theo đúng quy trình trong đó.**

Bộ test case cần review là phần người dùng gõ sau tên lệnh (đường dẫn `.xlsx`, `.json` draft,
hoặc file markdown). Không có → hỏi. Có blueprint (`output/blueprint_*.md`) và spec gốc thì đọc
luôn để đối chiếu.

Nhớ:
- **Chỉ review và báo cáo. Không sửa file test case, không ghi đè bất kỳ file nào** ngoài báo cáo.
- Ưu tiên số một là **Bước 1 — kiểm tra kỹ thuật thiết kế** (tag `BVA` mà số lấy từ đâu ra? một
  TC có gộp 2 giá trị sai không? tag `ST` có chuyển trạng thái không hợp lệ chưa?). Đây là phần
  không công cụ nào khác làm.
- Đánh số phát hiện `#1`, `#2`, `#3`… **một dãy liên tục cho toàn báo cáo**, không đánh lại theo
  từng mức — người dùng dùng số này để gọi tên khi chọn sửa.
- Mỗi đề xuất phải **viết ra nội dung thay thế cụ thể**, không dừng ở "cần cụ thể hơn".
