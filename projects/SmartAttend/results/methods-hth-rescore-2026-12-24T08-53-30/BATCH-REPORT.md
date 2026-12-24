## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `ae0aa54` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T08:54:37.116Z
- **Tài khoản:** adm***
- **Run ID:** `methods-hth-rescore-2026-12-24T08-53-30`
- **Ghi chú:** Chấm lại phương thức từ evidence methods-hth-2026-12-24T08-46-07 + đọc lại lịch sử; không punch lại


# Báo cáo kiểm thử — phương thức điểm danh hthvietteltest

- Lượt punch gốc `methods-hth-2026-12-24T08-46-07`: **INVALIDATED** (bộ đọc toast). Không trích số từ báo cáo gốc.
- Lượt này: đọc lại lịch sử + log máy, chấm từ ảnh punch gốc. Không gửi punch mới.
- Cổng dụng cụ đo: self-test 29/29 trước lượt punch.
- Canary đọc lại 05/01/2027: hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Muộn Gương mặt 05/01/2027 08:00:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014
- Hôm nay 24/12 lịch sử: hthvietteltest-00-70 HS-00-70 Buổi chiều Chiều Về sớm Gương mặt 24/12/2026 14:50:31 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014 || HS61840204 HS-618 Buổi chiều Chiều Muộn Vân tay 24/12/2026 14:46:16 6A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2002 || hthvietteltest-00-70 HS-00-70 Buổi chiều Chiều Muộn Gương mặt 24/12/2026 14:32:26 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014
- Unmapped trống: true · hàng=(trống)
- **Tiến độ phương thức:** 8/8 · PASS 4 · FAIL 2 · OBS 1 · NOT TEST 1
- **Đọc lại ma trận:** V04, V07, R01, K02 vẫn khớp nhãn lượt trước; M02/Q07 vẫn Đúng giờ. Chấm lại 24/12: 6 case đó PASS theo D-14 first-in last-out.

## FAIL
### MV02 / MF03 — PIN 1001 ngày tương lai không vào lịch sử
- Máy ghi + đẩy, ADMS ATTLOG 200, lịch sử `/bao-cao/diem-danh` trống (đọc 2 lần).
- Phân loại: DATA ISSUE — xem `PHAN-LOAI.md`. Chưa log bug (`H-02`).

## Bảng
| ID | Status | Actual |
|---|---|---|
| MF01 | PASS | PIN 1000 mặt 29/03/2027 06:35. Toast lượt punch: Đã ghi lượt Vào. Lịch sử: hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 29/03/2027 06:35:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014 |
| MF02 | PASS | PIN 1000 mặt vào 06:35 + ra 11:00 ngày 30/03/2027. Lịch sử: hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 30/03/2027 11:00:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014 // hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 30/03/2027 06:35:00 7A hthvietteltest hthviettelt |
| MV01 | PASS | PIN 1000 vân tay: toast «PIN 1000 chưa đăng ký vân tay». Lịch sử 31/03: (trống) |
| MV02 | FAIL | PIN 1001 vân tay 01/04/2027 06:35: toast Đã ghi lượt + Đã đẩy. Lịch sử không lọc: (trống). Lọc HS61840204: (trống). Theo buổi: (trống) |
| MF03 | FAIL | PIN 1001 mặt 02/04/2027 06:35: toast Đã ghi lượt + Đã đẩy. Lịch sử: (trống). Lọc HS61840204: (trống) |
| MP01 | PASS | PIN 1000 mật khẩu: toast «PIN 1000 chưa đặt mật khẩu». Lịch sử 05/04: (trống) |
| MP02 | OBS | PIN 1001 mật khẩu 06/04: toast Đã ghi lượt + Đã đẩy. Spec chưa chốt expected. Lịch sử: (trống). Lọc HS61840204: (trống). Vào lịch sử=false |
| MT01 | NOT TEST | D-03 lab không HW thẻ. Quan sát: toast «PIN 1000 chưa có thẻ». Lịch sử 07/04: (trống) |

## Log máy PIN 1001
- 9479 1001 2027-04-06 06:35:00 Vào Mật khẩu Thủ công 15:50:47
- 9478 1001 2027-04-02 06:35:00 Vào Khuôn mặt Thủ công 15:48:59
- 9477 1001 2027-04-01 06:35:00 Vào Vân tay Thủ công 15:47:39
- 9473 1001 2026-12-24 06:29:59 Vào Vân tay Thủ công 15:19:16
- 9472 1001 2026-12-24 18:29:59 Ra Vân tay Thủ công 15:19:16
- 9471 1001 2026-12-24 18:29:59 Ra Vân tay Thủ công 15:13:16

## Dọn dẹp
- Không tạo `QA-AUTOTEST`. Lượt điểm danh không xóa được trên UI.