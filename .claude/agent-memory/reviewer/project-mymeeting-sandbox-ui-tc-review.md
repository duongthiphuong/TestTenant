---
name: project-mymeeting-sandbox-ui-tc-review
description: Review 40 TC UI sandbox MyMeeting (MM_INTEG_01-40) ngày 2026-08-24 — 6/10, 43 phát hiện #1..#43, ĐANG CHỜ QA chọn sửa
metadata:
  type: project
---

Tôi (Jordan) review bộ **40 TC** `MM_INTEG_01..40` cho mock "Họp không giấy"
(`integration-sandbox.ddns.net`, `decisions.md` D-12/D-13/D-14). Báo cáo:
`projects/MyMeeting/testcases/sandbox-ui/review_manual_sandbox-ui_20260824.md`.
Kết quả: **6/10 · 5 Critical · 23 Major · 15 Minor · 9 Missing**, đánh số `#1`…`#43`.

**Trạng thái 2026-08-24: QA CHƯA quyết** — Morgan sẽ trình danh sách ở cổng `H-01`. Không mục nào
được áp trước khi QA chọn.

**Why:** bộ TC này không có spec truyền thống — nguồn là khám phá tay, nên phần lớn rủi ro nằm ở
truy vết (`X-01`) và toàn vẹn phép đo (`E-01`), không nằm ở kỹ thuật thiết kế.

**How to apply:**
- Nếu được gọi lại về bộ này: **đọc `xuat-testcase-excel.js` trước** để xem 43 mục đã áp tới đâu.
  Memory này ghi thời điểm *báo cáo*, không phải thời điểm *xong*.
- 4 mục chặn nặng nhất, nếu vẫn còn nguyên thì nêu lại: `#1` mật khẩu thật của `admin`/`staff` nằm
  trần trong 3 file **không** được `.gitignore` (`D-04`); `#2` bộ TC tạo 7 nhóm dữ liệu mà không có
  một dòng dọn nào (`D-01`); `#3` `MM_INTEG_19` đổi mật khẩu của chính user mà `MM_INTEG_21/22` dùng
  → TC 21 PASS oan; `#4` mitigation của `Q-MYM-48` ghi trong blueprint nhưng không TC nào làm.
- Điểm mạnh đã xác nhận, **đừng flag ngược ở lượt sau**: 40/40 nhánh blueprint có TC, không vượt
  phạm vi, và **không bịa một ngưỡng BVA nào** (chặn đúng bằng `Q-MYM-48`).

**Hai phép soi đáng lặp lại ở mọi lượt review trong kho này** (chưa có trong `learnings.md`):
1. **Đọc phần ⚠ CHỖ HỞ của blueprint như một cam kết sinh TC.** Ở đây `Q-MYM-48` hứa "1 TC EG dò ký
   tự đặc biệt trong mỗi UC liên quan" nhưng ma trận phủ không cấp ô nào cho nó → người sinh bám cây,
   mitigation rơi mất lặng lẽ. Cùng dạng với bài học UC-07 của lượt API 2026-08-20.
2. **Dò va chạm dữ liệu giữa các TC theo thứ tự ID.** TC ghi/đổi dữ liệu mà TC sau dùng làm tiền đề
   là nguồn PASS oan, không công cụ nào bắt được — phải đọc chéo bằng tay.

Liên quan: [[project-mymeeting-api-tc-review]] · [[feedback-mymeeting-tc-quyet-dinh-da-duyet]]
