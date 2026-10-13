# ENV-GATE-FAILED — HKG · 2026-10-13 (sau P2 đợt B)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net (DNS → 138.91.36.38) · commit repo `c933c09` (+ thay đổi chưa commit) · kiểm lúc ~08:00 UTC 2026-10-13 (sau lượt `results/w2-p2b-2026-10-12T15-38-52`)

## Quan sát
- `curl` tới `/auth/login`: 3/3 lần timeout 15 s (HTTP 000, curl exit 28). Playwright: `page.goto … net::ERR_CONNECTION_TIMED_OUT`.
- Mạng ngoài vẫn thông (google.com → 200); DNS resolve bình thường → nghi **hệ HKG ngừng/không phản hồi** hoặc chặn từ máy này; chưa xác định.
- Lượt P2 đợt B (`B1`, `B2`) báo «quá 10 phút» ở cả hai nhóm — nhiều khả năng đã bị ảnh hưởng bởi cùng sự cố; **kết quả đợt B không dùng được** (INVALIDATED về mặt phép đo, chưa có số).

## Trạng thái dữ liệu — cần dọn khi hệ trở lại
- Nhóm B1/B2 bị bỏ giữa chừng nhưng tiếp tục chạy ngầm sau mốc 10 phút (lỗi runner, đã sửa). Chưa đọc lại được hệ để xác nhận còn sót hay không.
- Dọn khi có mạng lại: tiền tố `QA-AUTOTEST P2_B1 202610122238` và `QA-AUTOTEST P2_B2 202610122238` (Công bố → Hủy phiên họp bằng UI rồi Xóa).
- Chưa chạy lại gì cho tới khi cổng môi trường đạt.
