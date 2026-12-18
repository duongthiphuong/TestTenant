# Charter ET-CK-01 — Chấm công E2E (nhãn UI + ca chồng)

| | |
|---|---|
| **Mục tiêu** | Khám phá nhãn thực tế trên lịch sử/giám sát và hành vi khi hai ca chồng giờ |
| **Timebox** | 45 phút |
| **Setup** | Trường học của Trang (00000000) · TB + ca seed · Terminals `terminal_sim_A` |
| **Không làm** | Không phá dữ liệu ngoài `QA-AUTOTEST-CK-*` · không chạy lane security |

## Hướng khám phá

1. Chấm vài mốc biên (07:59 / 08:00 / 08:15 / 10:30 / 11:01) — chụp nhãn đúng chữ UI.
2. Bật 2 ca chồng — chấm đúng giờ giao — xem hệ gắn ca nào.
3. Chấm 2–3 lần cùng HS — xem lịch sử có đủ dòng không.
4. Ghi lệch so với D-08 vào `pending/` hoặc đề xuất sửa decisions.

## Kết thúc

- Danh sách screenshot + giờ giả lập đã dùng  
- Lệch nhãn / ca chồng (nếu có)  
- Cleanup `QA-AUTOTEST-CK-*`
