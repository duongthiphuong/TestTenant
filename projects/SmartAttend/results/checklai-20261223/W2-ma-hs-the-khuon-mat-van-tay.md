# W2 — a.8 Mã HS, thẻ, trạng thái khuôn mặt / vân tay (check lại)

## Dấu vân tay môi trường
- Web: `https://i-attendance.ddns.net/sgddtlangson` · máy: `https://qc-gialap.ddns.net/Terminals` (**3 máy đều là giả lập**)
- Commit: `884ca69` (nhánh `main`, cây làm việc có thay đổi chưa commit) · UI v1.1.2.2
- Thời điểm: 23/12/2026 11:53–13:08 (UTC+7)
- Tài khoản: `admin_A`, `terminal_sim_A` · trường `00000000`
- Cổng dụng cụ đo: self-test 29/29 (chạy đầu đợt)

Máy: `123` = Chấm công 1 (cổng Đông) · `1` = Chấm công 2 (cổng Bắc) · `6283620584` = SenseFace 1 (cổng Tây).

## Kết quả

| # | Kiểm | Kết quả | Đo được |
|---|---|---|---|
| 1 | Tạo học sinh có mã HS | PASS | `POST app/student` 200, hiện trong danh sách |
| 2 | Gán thẻ trên web | PASS | `PUT app/student-access` 204, web hiện số thẻ `8000009901` |
| 3 | Thẻ xuống máy | Chưa kết luận | Sau 150 giây không máy nào nhận. Học sinh lúc đó **chưa có PIN** |
| 4 | Khai khuôn mặt, trạng thái web | PASS | `student-face/enroll` 200, web hiện «Có» (đo ở học sinh A và C) |
| 5 | Họ tên + mặt xuống máy (học sinh C, **đã có PIN** `9902`) | Cần dev xem | Web báo «Ảnh sẽ đồng bộ xuống thiết bị của trường». Trong khoảng 3 phút 19 giây trước khi xóa C, cả 3 máy không nhận lệnh nào cho PIN `9902`; tên trên máy giữ nguyên tên gõ tại máy |
| 6 | Trạng thái vân tay (học sinh B, PIN `9901`) | Cần dev xem | Máy có 1 vân tay, đã ánh xạ, lệnh «Đọc vân tay» báo thành công, web vẫn «Chưa rõ» |
| 7 | Nút «Gửi xuống» ở máy `123` | Cần dev xem | `POST …/sync` 204, không có thông báo, không phát sinh lệnh ghi người dùng. «Kiểm tra kết nối» sau đó thành công |
| 8 | Xóa học sinh trên web | Ghi nhận | Web mất bản ghi. User `9901`, `9902` (PIN + vân tay) vẫn còn trên máy `1` |

Đối chiếu ghi chú của tester «sau khi lưu mặt, tên HS trên máy vẫn trống»: tái hiện được hiện tượng tên học sinh không được ghi xuống máy (mục 5). Đo **1 lần** ở học sinh có PIN.

## Phát hiện kèm: lưu / xóa mặt một học sinh thì máy `1` nhận học sinh **khác**

| Thao tác của QA (giờ xấp xỉ) | Lệnh máy `1` nhận (`USERINFO` rồi `BIOPHOTO`) |
|---|---|
| Lưu mặt A, ~12:02:45 | 12:02:57 · PIN 1000 |
| Xóa A, ~12:35:30 | 12:35:31 · PIN 2005 |
| Lưu mặt C, ~12:59:15 | 12:59:30 · PIN 2001 |
| Xóa C, ~13:02:35 | 13:03:01 · PIN 1000 |

- 4/4 lần trùng thời điểm. Máy `123` và `6283620584` không nhận.
- Đây là **tương quan theo giờ**, chưa chứng minh nhân quả. Đồng hồ máy giả lập và máy chạy test chưa đối chiếu.
- Một giả thuyết: có hàng đợi, mỗi lần kích hoạt chỉ đẩy một bản ghi cũ. Chưa kiểm. «Chờ đưa xuống thiết bị»: 12 (~12:08), 8 (12:42).
- Hệ quả: dữ liệu mặt của PIN 1000, 2001, 2005 trên máy `1` đã được ghi lại trong lúc test.

## Ghi nhận khác
- Ảnh `face-synth-1` (mặt tổng hợp) lưu ở A và C đều báo «trùng với người đã đăng ký ở trường khác».
- Ảnh `face-synth-2` bị từ chối 403 `Attendance:FaceRejected` «Không thấy khuôn mặt» dù mặt rõ (1 lần).
- PIN `9902` máy gửi lúc 12:44:14; 12:52:35 API «chưa ánh xạ» còn trả 0; ~12:55 (sau khi chấm thử) mới có. Chưa rõ do trễ hay do lượt chấm.
- Lần lưu mặt đo được: A khoảng 17 giây, C 11,65 giây. Spec không có ngưỡng.

## Lượt đo bị hủy / nhận định rút lại
- Lần lưu mặt đầu của A: script rời trang khi request chưa gửi.
- Nhận định «có người khác đang nhập dữ liệu lúc 12:02 và 12:35»: rút lại, xem bảng phát hiện kèm.

## Chưa đo
Thẻ trên máy thật (D-03) · đẩy xuống sau hơn vài phút · chấm công bằng thẻ trên giả lập · xóa ảnh trên máy (ảnh test chưa từng xuống máy).

## Đo lại 15:08–15:33 (sau khi hệ thống vào lại được) — thay cho mục 5, 6, 8 ở trên

| Mục | Đo lại | Số đo |
|---|---|---|
| 5 · Tên + mặt xuống máy | **Máy cổng Bắc đã nhận** | Lưu mặt D 15:21:09 → tên 15:21:38, mặt 15:22:08. Tên gõ tại máy được thay bằng tên học sinh (cắt 24 ký tự). Máy `123` và Tây vẫn không nhận |
| 6 · Trạng thái vân tay | **Không tái hiện** | D và E (đăng ký vân tay tại máy rồi ánh xạ) hiện «Đã có» |
| 8 · Xóa lan xuống máy | **Có, với bản ghi server đã đẩy** | Xóa D 15:28:30 → máy Bắc nhận `DATA DELETE USERINFO PIN=9903` 15:28:39. User chỉ đăng ký tại máy vẫn còn |

- Mục 5: một giả thuyết là lúc đo đầu hàng đẩy đang tồn (mỗi lần kích hoạt đẩy một học sinh cũ). Chưa chứng minh. Không biết server có được cập nhật trong lúc ngừng hay không.
- Mục 6: số đo đầu (B «Chưa rõ») giữ nguyên, chưa rõ vì sao khác.
- Ảnh `face-synth-2` bị từ chối «Không thấy khuôn mặt» lần thứ 2.
- «Chờ đưa xuống máy» vẫn 8, «Đưa xuống lỗi» 0 (15:28).

## Dọn dẹp
- Web: đã xóa A, B, C; tìm `CL1223` ra 0 dòng; thẻ và «chưa ánh xạ» không còn.
- Máy: đã xóa tay user `9901`, `9902`; đọc lại 3 máy không còn `CL1223`.
- Còn lại, không xóa: lượt chấm thử của `9901`, `9902` trong lịch sử.
