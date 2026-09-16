# Câu hỏi — RFT wave 2 (tự đo trên UAT)

QA chốt 2026-09-15: **tự đo hết** — không chờ BA trước khi chạy. Câu dưới là chỗ có thể BLOCKED khi thiếu data.

| Q | Nội dung | Ảnh hưởng | Ai |
|---|---|---|---|
| Q1 (đo) | Form guest/ẩn danh vs STT 4 | LN_215/219/220 | — đo FAIL nếu còn guest gửi |
| Q2 (đo) | Profile đối tượng bắt buộc? single/multi? | LN_224/225 | ghi nhận |
| Q3 (đo) | UI đánh giá STT 12 ở đâu | LN_226… | BLOCKED nếu không tìm thấy + chưa build |
| Q4 | 2 xã test cùng loại | LN_233…235 | BLOCKED thiếu đơn vị |
| Q5 | TK Ban DC (`ban_xa`) | LN_239…242 | BLOCKED thiếu TK |

Liên quan sổ gốc: Q-MTTQ-77 · Q-MTTQ-62 · D-06 C-08/M-20/M-21/A-07
