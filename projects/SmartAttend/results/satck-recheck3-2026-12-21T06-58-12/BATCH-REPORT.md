# Báo cáo kiểm thử — SmartAttend SATCK recheck3 FAIL (khung đêm, lần chấm đầu)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T07:07:49.564Z
- **Tài khoản:** adm***
- **Run ID:** `satck-recheck3-2026-12-21T06-58-12`
- **Ghi chú:** SATCK recheck3 FAIL · khung đêm 03:00–06:00 · lần chấm đầu = giờ case · alias terminal_sim_A · trường 00000000

- **Tiến độ:** 14/14 · PASS 13 · FAIL 0 · BLOCKED 1 · NOT TEST 0
- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29
- **Cổng môi trường:** ĐẠT
- **Ghi chú đo:** giả lập chỉ nhận PIN chữ số. Recheck3 seed 03:00/03:15/05:30/06:00; lần chấm đầu của HS = giờ case (không punch map 03:05 trước); đọc hàng theo đúng giờ punch; chụp lịch sử + cột giờ. Ca sẵn có trường giữ nguyên.
- **Ca sẵn có trường Trang trước seed:** Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 

## FAIL
(không)

## BLOCKED
### SATCK_26 — DATA
- không dựng HS/map: không thấy HS QA-AUTOTEST-CK-HS-SATCK_26-1797836551922 trong dropdown gán
- Chạy lại `satck-recheck3-2026-12-21T07-28-42`: **PASS** vào 03:15 nhãn=muộn

## NOT TEST
(không)

## FAIL (dụng cụ / dọn dẹp)
### SATCK_99
- Sweeper máy giả lập timeout; không kết luận remain=0 trên lượt này. Dọn lại `07-26-07`.

## PASS
SATCK_01, SATCK_02, SATCK_03, SATCK_10, SATCK_11, SATCK_22, SATCK_25, SATCK_27, SATCK_41, SATCK_42, SATCK_60, SATCK_62

## Bảng kết quả
| ID | Status | Actual |
|---|---|---|
| SATCK_01 | PASS | TB QA-AUTOTEST-CK-TB-1797836292177 serial=CK7836292177 trên lưới trường 00000000; máy giả lập online=true; toast=Đã thêm thiết bị |
| SATCK_02 | PASS | ca QA-AUTOTEST-CK-CA-1797836292177 lưới=Trường học của Trang QA-AUTOTEST-CK-CA-1797836292177 Sáng Học sinh 03:00:00 03:15:00 05:30:00 06:00:00 Hoạt động ; ca sẵn có trước seed=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_03 | PASS | HS CKHS36292177 / QA-AUTOTEST-CK-HS-1797836292177 thuộc trường 00000000; toast=Đã thêm học sinh. Bấm Khai báo khuôn mặt trên dòng vừa tạo để gắn ảnh. |
| SATCK_10 | PASS | điểm danh giả lập OK pin=63645442380 giờ=03:05 vân tay; toast= |
| SATCK_11 | PASS | gán PIN 63645442380 → QA-AUTOTEST-CK-HS-1797836292177; toast=Đã gán PIN và ghi các lượt điểm danh chưa ánh xạ. |
| SATCK_22 | PASS | vào 03:20 nhãn=muộn (kỳ vọng muộn); ca=seed; HS=CK36470420; pin=63647042089; hàng=CK36470420 QA-AUTOTEST-CK-HS-SATCK_22-1797836470420 QA-AUTOTEST-CK-CA-1797836292177 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 03:20:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK783629; allRows=CK36470420 QA-AUTOTEST-CK-HS-SATCK_22-1797836470420 QA-AUTOTEST-CK-CA-1797836292177 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 03:20:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7836292177 —; gsHas=false |
| SATCK_25 | PASS | vào 03:14 nhãn=đúng giờ (kỳ vọng đúng giờ); ca=seed; HS=CK36516147; pin=63651614788; hàng=CK36516147 QA-AUTOTEST-CK-HS-SATCK_25-1797836516147 QA-AUTOTEST-CK-CA-1797836292177 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 03:14:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK78; allRows=CK36516147 QA-AUTOTEST-CK-HS-SATCK_25-1797836516147 QA-AUTOTEST-CK-CA-1797836292177 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 03:14:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7836292177 —; gsHas=false |
| SATCK_26 | BLOCKED | không dựng HS/map: không thấy HS QA-AUTOTEST-CK-HS-SATCK_26-1797836551922 trong dropdown gán. Chạy lại `satck-recheck3-2026-12-21T07-28-42`: PASS vào 03:15 nhãn=muộn |
| SATCK_27 | PASS | vào 03:16 nhãn=muộn (kỳ vọng muộn); ca=seed; HS=CK36603279; pin=63660327910; hàng=CK36603279 QA-AUTOTEST-CK-HS-SATCK_27-1797836603279 QA-AUTOTEST-CK-CA-1797836292177 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 03:16:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK783629; allRows=CK36603279 QA-AUTOTEST-CK-HS-SATCK_27-1797836603279 QA-AUTOTEST-CK-CA-1797836292177 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 03:16:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7836292177 —; gsHas=false |
| SATCK_41 | PASS | vào 03:20 kỳ vọng muộn; ra 05:45 kỳ vọng đúng giờ; nhãn đọc=muộn,đúng giờ; ca vào=seed ra=seed; HS=CK36653660; hàng=CK36653660 QA-AUTOTEST-CK-HS-SATCK_41-1797836653660 QA-AUTOTEST-CK-CA-1797836292177 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 05:45:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7836292177 — // CK3665 |
| SATCK_42 | PASS | vào 02:30 kỳ vọng ngoài ca; ra 06:15 kỳ vọng ngoài ca; nhãn đọc=ngoài ca,ngoài ca; ca vào=(không đọc được ca) ra=(không đọc được ca); HS=CK36695176; hàng=CK36695176 QA-AUTOTEST-CK-HS-SATCK_42-1797836695176 Không xác định Không xác định Ngoài ca Vào Vân tay Không xác định 21/12/2026 06:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7836292177 — // CK36695176 QA |
| SATCK_60 | PASS | Ca-A QA-AUTOTEST-CK-CA-A-1797836292177 + Ca-B QA-AUTOTEST-CK-CA-B-1797836292177 đều trên lưới |
| SATCK_62 | PASS | 04:00 nhãn=muộn; ca=seed; HS=CK36833558; hàng=CK36833558 QA-AUTOTEST-CK-HS-SATCK_62-1797836833558 QA-AUTOTEST-CK-CA-1797836292177 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 04:00:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK783629; allRows=CK36833558 QA-AUTOTEST-CK-HS-SATCK_62-1797836833558 QA-AUTOTEST-CK-CA-1797836292177 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 04:00:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7836292177 — |
| SATCK_99 | FAIL | sweeper máy giả lập timeout lúc cuối batch; đã dọn lại `--cleanup-only` run `satck-recheck3-2026-12-21T07-26-07` máy remain=false |

## Dọn dẹp
- Lượt gốc timeout khi xóa máy. Dọn lại `07-26-07`: HS/ca/TB/unmap remain=0 · máy remain=false. SATCK_26 chạy lại `07-28-42` remain=0.

## Bài học UI / TC đề xuất
- Map PIN phải dùng **chính giờ case** làm lần chấm đầu; punch map 03:05/08:05/19:05 trước rồi mới chấm case làm lần 2 bị gắn Về sớm — FAIL oan SATCK_22/25/26/27/41.
- Ảnh lịch sử phải cuộn ngang tới cột THỜI GIAN; ảnh mặc định cắt mất giờ.
- `/giam-sat/truc-tiep` theo đồng hồ tường: seed đêm/tối lúc chạy ban ngày → «Hiện không trong ca điểm danh», không dùng để Fail sản phẩm nếu lịch sử đã đúng nhãn.
- Nút landing «Đăng nhập» có lúc `disabled` vài giây — chờ `enabled` rồi mới click.