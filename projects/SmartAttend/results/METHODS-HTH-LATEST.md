## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `ae0aa54` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T08:54:37.116Z
- **Tài khoản:** adm***
- **Run ID:** `methods-hth-rescore-2026-12-24T08-53-30`
- **Ghi chú:** Chấm lại phương thức từ evidence methods-hth-2026-12-24T08-46-07 + đọc lại lịch sử; không punch lại. Lượt punch gốc INVALIDATED — không trích số.

# Báo cáo kiểm thử — phương thức điểm danh hthvietteltest

- **Tiến độ phương thức:** 8/8 · PASS 4 · FAIL 2 · OBS 1 · NOT TEST 1
- **Cổng dụng cụ đo:** self-test 29/29 trước lượt punch
- Nguồn chi tiết: `results/methods-hth-rescore-2026-12-24T08-53-30/`

## Bảng
| ID | Status | Actual |
|---|---|---|
| MF01 | PASS | PIN 1000 · Gương mặt · 29/03/2027 06:35 · lịch sử Đúng giờ Gương mặt |
| MF02 | PASS | PIN 1000 · Gương mặt · 30/03/2027 vào 06:35 + ra 11:00 · theo buổi giờ vào 06:35 giờ ra 11:00 |
| MV01 | PASS | PIN 1000 · Vân tay · máy từ chối «chưa đăng ký vân tay» · lịch sử 31/03 trống |
| MV02 | FAIL | PIN 1001 · Vân tay · máy ghi+đẩy · lịch sử 01/04 trống |
| MF03 | FAIL | PIN 1001 · Gương mặt · máy ghi+đẩy · lịch sử 02/04 trống |
| MP01 | PASS | PIN 1000 · Mật khẩu · máy từ chối «chưa đặt mật khẩu» · lịch sử 05/04 trống |
| MP02 | OBS | PIN 1001 · Mật khẩu · máy ghi+đẩy · spec chưa chốt expected · lịch sử 06/04 trống |
| MT01 | NOT TEST | D-03 lab không HW thẻ · quan sát máy «PIN 1000 chưa có thẻ» |

## FAIL
MV02 / MF03: DATA ISSUE — PIN 1001 không có trên danh sách 81 HS. Xem `PHAN-LOAI.md`. Chưa log bug (`H-02`).
