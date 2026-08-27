---
name: project-digo-wave1-delta-review
description: Review delta 3 TC DiGo Wave 1 ngày 2026-08-27 (D-19 + UI probe) — 6/10, 24 phát hiện chờ QA chọn, và 3 phép soi đáng lặp lại cho mọi lượt "cập nhật gia tăng"
metadata:
  type: project
---

Ngày 2026-08-27 review **delta 3 TC** của DiGo Wave 1 (`DIGO_W1_08` sửa expected + `W1_70`/`W1_71`
mới), không phải cả bộ 72 TC. Kết quả **6/10 · 2 Critical · 12 Major · 10 Minor**, đánh số `#1`…`#24`,
báo cáo ở `projects/DiGo/testcases/wave1-core/review_manual_digo-wave1-delta_20260827.md`.
**QA chưa chọn sửa mục nào** tính tới lúc ghi memory này.

**Why:** delta sinh ra từ BA confirm 4 câu hỏi (D-19…D-22) + một lượt QA tự đăng nhập web thật lấy
nhãn UI (`UI-PROBE_20260827.md`). Hai nguồn khác hẳn nhau về độ tin cậy — probe là bằng chứng trên
chính build đang test, lời BA chỉ là mô tả chức năng chưa chắc đã build.

**How to apply:** ba phép soi dưới đây bắt được 4/24 phát hiện, nên lặp lại ở mọi lượt review "cập
nhật gia tăng" (`K-06`), không chỉ DiGo:

1. **Đếm lại kết luận của quyết định nghiệp vụ vs số nhánh TC sinh ra.** D-19 có 4 kết luận, delta chỉ
   phủ 1,5 — vế «gửi lại» và cả kết luận «quá hạn không phải trạng thái» rơi mất, dù blueprint và
   questions đều đã cập nhật trông rất gọn.
2. **TC mới dùng chung fixture với TC cũ thì soi thứ tự chạy.** `W1_70` (thôn từ chối) dùng nhiệm vụ
   của `W1_08`; chạy trước `W1_12`/`W1_49` là đổi trạng thái fixture → 6 case khác Failed oan.
   Delta thêm case rất dễ quên khai vị trí chạy vì tác giả đang nghĩ theo trục "case mới", không theo
   trục "dây phụ thuộc đã có".
3. **Soi các file vệ tinh, không chỉ file TC.** Sau delta: README dự án còn ghi số TC cũ, ma trận phủ
   trong blueprint không cộng lại, hằng `DATE` trong generator vẫn là ngày cũ nên file .xlsx xuất ra
   mang tên sai ngày, và một câu hỏi trong `pending/` trỏ vào mã `D-19` vừa bị quyết định khác chiếm.

Một mẫu **nên khen chứ đừng flag**: TC tự khai «điều này chưa xác nhận được vì thiếu account vai
thôn» ngay trong `Kết quả mong đợi`. Đó là `K-01` làm đúng. Chỗ phải flag là khi câu tự khai đó lại
đi kèm luật chấm cứng («không có nút = Failed») hoặc làm mất luôn mệnh đề chấm được của cả case.

Liên quan: [[feedback-mymeeting-tc-quyet-dinh-da-duyet]] (ranh giới flag/không flag).
