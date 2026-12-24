# Bài học UI — matrix-hth 2026-12-24

1. Lịch sử điểm danh trường hthvietteltest không có cột Vào/Ra. Muốn phân biệt vào/ra phải mở `/bao-cao/theo-buoi` (cột Giờ vào / Giờ ra).
2. Punch lùi ngày quá khứ (21/12, 22/12, 02/06/2025): giả lập + ADMS 200 nhưng lịch sử web trống. Giờ máy hiện tại và ngày tương lai thì vào.
3. Ô lọc ngày trên lịch sử đôi khi không nhận `fill` — phải đọc lại giá trị ô trước khi chấm.
4. Máy SenseFace 8465561899 chỉ có 1 HS mặt, 0 vân tay. Case vân tay trên bộ HS sẵn có = BLOCKED DATA / phải dùng Khuôn mặt.
5. 80/81 HS chưa có PIN/mặt. Không tạo HS mới theo yêu cầu dùng bộ sẵn.
6. S02: sau Vào 06:30 + Ra 09:00 + Ra 11:15, lịch sử vẫn còn hàng 09:00 nhãn Muộn; theo buổi chốt giờ ra 11:15. Cần TC riêng cho nhiều lần Ra.
7. Ca Buổi sáng đã trả lại 06:30 / 07:15 / 10:45 / 11:30 sau nhóm K.

## TC đề xuất
| # | Quan sát | TC đề xuất |
|---|---|---|
| L1 | Lịch sử không hiện Vào/Ra | Đối chiếu theo buổi sau mỗi case vào–ra |
| L2 | ATTLOG quá khứ không vào lịch sử trường này | Canary ingest theo tuổi timestamp |
| L3 | Ra khi chưa có giờ vào hợp lệ → giờ vào | Hỏi BA giả định 3 rồi mới chấm Về sớm |
