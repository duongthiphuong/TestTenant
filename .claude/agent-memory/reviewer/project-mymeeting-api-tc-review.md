---
name: project-mymeeting-api-tc-review
description: Review 160 TC API MyMeeting /api/v2 — QA đã duyệt TẤT CẢ 33 phát hiện, đang chờ Morgan áp dụng (bộ TC sẽ thành 175 TC)
metadata:
  type: project
---

Tôi (Jordan) review bộ **160 TC** `MM_API_01..160` cho bề mặt đối tác MyMeeting `/api/v2`, báo cáo ở
bản review đầy đủ (đã xoá khỏi cây làm việc sau khi áp hết 33 phát hiện; còn trong git tại commit d225b25):
**6,5/10 · 8 Critical · 18 Major · 7 Minor**, đánh số `#1`…`#33`.

**QA duyệt `tất cả` 33 mục — ngày 2026-08-20.** Không mục nào bị từ chối.

**Why:** Cổng `H-01` đã qua. Việc áp sửa thuộc về Morgan (`gen-tc-manual`), không phải tôi — tôi
read-only, chỉ tạo file báo cáo.

**How to apply:**
- Nếu người dùng quay lại hỏi về bộ TC này: **kiểm trạng thái thực tế trước** — đọc `tc-data/` xem
  33 mục đã được áp chưa, đừng giả định. Memory này ghi thời điểm *duyệt*, không phải thời điểm *xong*.
- Sau khi áp xong, `.claude/skills/gen-tc-manual/references/learnings.md` (đang **rỗng**) phải có
  33 dòng ở bảng "Quy tắc team đã chốt"; bảng "Phát hiện đã báo nhưng QA giữ nguyên" **để trống**.
- Kết quả mong đợi sau khi áp đủ: **175 TC** (160 − 1 xoá `MM_API_14` + 16 TC mới) và bao phủ
  endpoint đạt **40/40 thật** (hiện 38/40).
- Nếu được gọi review lại: nhiệm vụ là **xác minh 33 mục đã áp đúng chưa**, không phải phát hiện lại
  từ đầu. Xem [[feedback-mymeeting-tc-quyet-dinh-da-duyet]] để biết cái gì vẫn không được flag.

**Bài học cho mọi lượt review sau trong kho này:** con số bao phủ do script trong repo tự khai
(`coverage_*.md`) **phải đếm lại tay trước khi tin** — lượt này sai thật (khai 40/40, thực tế 38/40,
vì script khớp *path* mà spec có 29 path / 40 operation nên không phân biệt được method). Đúng dạng
hỏng `E-01`: script chạy trơn tru, báo cáo đầy đủ, số liệu là rác.
