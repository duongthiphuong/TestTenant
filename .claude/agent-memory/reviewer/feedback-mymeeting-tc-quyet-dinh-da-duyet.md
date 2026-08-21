---
name: feedback-mymeeting-tc-quyet-dinh-da-duyet
description: Bốn quyết định QA đã duyệt cho bộ TC API MyMeeting — không được flag ngược lại ở lượt review sau
metadata:
  type: feedback
---

Khi review lại bộ TC API MyMeeting `/api/v2`, **không flag ngược** bốn điều dưới đây — QA đã duyệt
trước khi sinh TC:

1. Kỳ vọng case âm tính ghi dạng *"mã 4xx + thân JSON, ghi lại mã thực tế"*, **không** ghi mã cụ thể.
2. Nhánh `⚠0` (spec thiếu ngưỡng/enum) **cố ý không sinh TC**.
3. Một số TC cố ý chỉ "ghi nhận hành vi" thay vì chấm đạt/không đạt: `MM_API_29`, `30`, `151`, `61`.
4. Trần **500 MB** và **"1 file 1 task"** là do dev xác nhận **miệng** ngày 2026-08-20 — không có
   trong spec nhưng được dùng làm BVA hợp lệ.

**Why:** Bản Swagger đối tác khai `200` cho **cả 40/40 operation**, `maxLength`/`minLength`/`enum`/
`pattern` đều bằng 0, và **không trường nào `required`**. Trong hoàn cảnh đó, ghi thẳng `400`/`409`
là bịa (`K-01`), còn ép chấm đạt/không đạt ở chỗ spec im lặng cũng là bịa. Bốn quyết định trên là
cách QA đi qua thế bí đó.

**How to apply:**
- Vẫn **được chất vấn nếu áp SAI**: TC nào lỡ ghi thẳng mã lỗi mà spec không nói **thì phải flag**
  (lượt 2026-08-20 tìm được 15 TC như vậy — `#10`, `#11`, `#12`); TC nào **đáng lẽ chấm được mà lại
  né** cũng phải flag (`#9`).
- Ngoại lệ được chấp nhận: mã lỗi ghi cứng **có dẫn mốc đo thật** thì đúng, không flag —
  `API-MAP.md` §8 đã đo `403`/`404`/`200+HTML` ngày 2026-08-19, và `MM_API_06–09`, `70` trích đúng
  nguồn đó.
- Ranh giới phân biệt: *có nguồn đo hoặc nguồn spec* → giữ; *suy rộng từ endpoint khác* → hạ xuống
  "kỳ vọng có nguồn" chứ không xoá.

Liên quan: [[project-mymeeting-api-tc-review]]
