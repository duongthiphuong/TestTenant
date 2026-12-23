# W5 — b.19 Báo cáo lịch sử đồng bộ điểm danh (check lại)

## Dấu vân tay môi trường
- Web: `https://i-attendance.ddns.net/sgddtlangson` · API: `https://attendance-api.ddns.net/api/integration/v1` · máy giả lập `qc-gialap`
- Commit: `884ca69` · UI v1.1.2.2 · 23/12/2026 16:15–16:33 (UTC+7)
- Tài khoản: `admin_A`, `terminal_sim_A`, khóa kết nối thử (đã thu hồi) · trường `00000000`

## Cách sinh lô
Lô được tạo khi phần mềm trường gọi `POST attendance/ack`. SMAS đang bật ở 0 trường. Tạo khóa thử, lấy lượt của học sinh test G (chấm 14:00 và 14:30), xác nhận 1 thành công, 1 lỗi. Không xác nhận lượt nào khác.

## Kết quả

| # | Kiểm | Kết quả | Đo được |
|---|---|---|---|
| 1 | Mở báo cáo khi chưa có lô | PASS | «Chưa có lô đồng bộ trong khoảng đã chọn» |
| 2 | Xác nhận 1 thành công + 1 lỗi | PASS | API `acked 1, failed 1`. Báo cáo: tổng 2, thành công 1, lỗi 1, đang chờ 0, ghi chú có nội dung lỗi |
| 3 | Xác nhận lại cùng bản ghi | PASS | `alreadySyncedIds` / `alreadyFailedIds`, không thêm lô |
| 4 | «Xem bản ghi lỗi» | PASS | 1 bản ghi: đúng mã, họ tên, lớp, 23/12 14:30, «Lỗi» |
| 5 | «Đồng bộ lại bản ghi lỗi» | PASS (phần đưa vào hàng chờ) | «Đã đưa 1 bản ghi vào hàng chờ đồng bộ lại»; danh sách lỗi còn 0. Không có hộp xác nhận |
| 6 | Bên kết nối lấy lại bản ghi đã đồng bộ lại | **Chưa kết luận** | `GET` trả 0 dòng, nhưng lúc đó học sinh G đã bị xóa |

**Trả lời ghi chú tester** («trong khoảng ngày đã chọn chưa có lô»): trống vì chưa phần mềm nào xác nhận nhận dữ liệu. Có xác nhận thì lô hiện đúng số.

## Ghi nhận cần hỏi (không chấm)
- Dòng trống ghi «trong khoảng đã chọn» nhưng màn hình không có ô chọn ngày (Q-SA-21).
- Sau khi đồng bộ lại, dòng lô vẫn «lỗi 1, đang chờ 0».
- Sau khi xóa học sinh, lượt của em đó không còn trong `GET attendance` (thấy 2 lượt trước khi xóa, 0 sau khi xóa) dù chưa được xác nhận (Q-SA-22).

## Chưa đo
Lô qua SMAS / VNedu · phân trang · nhiều trường · xuất file.

## Dọn dẹp
- Đã thu hồi tất cả khóa `QA-AUTOTEST-CL1223-KEY` (gọi lại trả 401); các dòng khóa đã thu hồi còn trong danh sách.
- Đã xóa học sinh G; 3 máy không còn `CL1223`.
- Còn lại: 1 lô lịch sử (16:27:33) và lượt chấm test.
