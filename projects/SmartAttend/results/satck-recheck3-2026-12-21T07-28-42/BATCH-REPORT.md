# Báo cáo kiểm thử — SmartAttend SATCK recheck3 FAIL (khung đêm, lần chấm đầu)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T07:32:50.267Z
- **Tài khoản:** adm***
- **Run ID:** `satck-recheck3-2026-12-21T07-28-42`
- **Ghi chú:** SATCK recheck3 FAIL · khung đêm 03:00–06:00 · lần chấm đầu = giờ case · alias terminal_sim_A · trường 00000000

- **Tiến độ:** 4/4 · PASS 4 · FAIL 0 · BLOCKED 0 · NOT TEST 0
- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29
- **Cổng môi trường:** ĐẠT
- **Ghi chú đo:** giả lập chỉ nhận PIN chữ số. Recheck3 seed 03:00/03:15/05:30/06:00; lần chấm đầu của HS = giờ case (không punch map 03:05 trước); đọc hàng theo đúng giờ punch; chụp lịch sử + cột giờ. Ca sẵn có trường giữ nguyên.
- **Ca sẵn có trường Trang trước seed:** Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 

## FAIL
(không)

## BLOCKED
(không)

## NOT TEST
(không)

## PASS
SATCK_01, SATCK_02, SATCK_26, SATCK_99

## Bảng kết quả
| ID | Status | Actual |
|---|---|---|
| SATCK_01 | PASS | TB QA-AUTOTEST-CK-TB-1797838122876 serial=CK7838122876 trên lưới trường 00000000; máy giả lập online=true; toast=Đã thêm thiết bị |
| SATCK_02 | PASS | ca QA-AUTOTEST-CK-CA-1797838122876 lưới=Trường học của Trang QA-AUTOTEST-CK-CA-1797838122876 Sáng Học sinh 03:00:00 03:15:00 05:30:00 06:00:00 Hoạt động ; ca sẵn có trước seed=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_26 | PASS | vào 03:15 nhãn=muộn (kỳ vọng muộn); ca=seed; HS=CK38221594; pin=63822159437; hàng=CK38221594 QA-AUTOTEST-CK-HS-SATCK_26-1797838221594 QA-AUTOTEST-CK-CA-1797838122876 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 03:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK783812; allRows=CK38221594 QA-AUTOTEST-CK-HS-SATCK_26-1797838221594 QA-AUTOTEST-CK-CA-1797838122876 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 03:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7838122876 —; gsHas=false |
| SATCK_99 | PASS | đã dọn HS/ca/TB/máy QA-AUTOTEST-CK; remain=0; chi tiết={"hs":{"deleted":1,"remain":0},"ca":{"deleted":1,"remain":0},"tb":{"deleted":1,"remain":0},"unmap":{"deleted":0,"remain":0},"machines":{"deleted":1,"remain":false}} |

## Dọn dẹp
- {"hs":{"deleted":1,"remain":0},"ca":{"deleted":1,"remain":0},"tb":{"deleted":1,"remain":0},"unmap":{"deleted":0,"remain":0},"machines":{"deleted":1,"remain":false}}