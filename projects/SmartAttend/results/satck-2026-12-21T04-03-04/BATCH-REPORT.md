# Báo cáo kiểm thử — SmartAttend SATCK Chấm công E2E

> **INVALIDATED** — lượt đo hỏng dụng cụ, không dùng để báo cáo (`E-04`).
> SATCK_01 chấm FAIL «TB không hiện lưới» trong khi toast «Đã thêm thiết bị»; ảnh lưới chụp lúc bảng chưa tải xong («Chưa có thiết bị») dù trường đang có TB. Probe sau lượt thấy serial `CK7825784464` trên lưới. Cleanup theo tên `QA-AUTOTEST-CK` không thấy TB vì lưới hiển thị tên tự sinh `{trường} - ZKTeco - {serial}`. 34 case BLOCKED chuỗi không phải kết quả đo.

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `2a21980` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T04:04:52.997Z
- **Tài khoản:** adm***
- **Run ID:** `satck-2026-12-21T04-03-04`
- **Ghi chú:** SATCK E2E · alias terminal_sim_A · trường 00000000

- **Tiến độ:** 37/37 · PASS 1 · FAIL 1 · BLOCKED 34 · NOT TEST 1
- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29
- **Cổng môi trường:** ĐẠT
- **Ghi chú đo:** giả lập chỉ nhận PIN chữ số (toast «PIN chỉ gồm chữ số, tối đa 24 ký tự»). TC ghi mã `QA-AUTOTEST-FP-*` — lượt này dùng PIN số, tên HS vẫn tiền tố QA-AUTOTEST-CK-HS-.
- **Ca sẵn có trường Trang trước seed:** (chưa đọc)

## FAIL
### SATCK_01
- TB không hiện lưới; toast=Đã thêm thiết bị; err=; online=true
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-03-04\evidence\SATCK_01\SATCK_01__machine.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-03-04\evidence\SATCK_01\SATCK_01__tb-grid.png

## BLOCKED
### SATCK_02 — DATA
- Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc

### SATCK_03 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_10 — DATA
- Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc

### SATCK_11 — DATA
- Chuỗi SATCK_03/10 chưa PASS — không chấm case phụ thuộc

### SATCK_12 — DATA
- Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc

### SATCK_13 — DATA
- Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc

### SATCK_20 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_21 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_22 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_23 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_24 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_25 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_26 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_27 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_30 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_31 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_32 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_33 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_34 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_35 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_36 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_40 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_41 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_42 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_50 — DATA
- Chuỗi SATCK_01/02/11 chưa PASS — không chấm case phụ thuộc

### SATCK_51 — DATA
- Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc

### SATCK_53 — DATA
- Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc

### SATCK_53b — DATA
- Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc

### SATCK_54 — DATA
- Chuỗi SATCK_01/02/11 chưa PASS — không chấm case phụ thuộc

### SATCK_60 — DATA
- Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc

### SATCK_61 — DATA
- Chuỗi SATCK_60 chưa PASS — không chấm case phụ thuộc

### SATCK_62 — DATA
- Chuỗi SATCK_60 chưa PASS — không chấm case phụ thuộc

### SATCK_63 — DATA
- Chuỗi SATCK_60 chưa PASS — không chấm case phụ thuộc

### SATCK_64 — DATA
- Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc

## NOT TEST
- SATCK_52: Không tái hiện thiếu TB hợp lệ mà không phá TB seed SATCK_01 / TB sẵn có 123 và 6283620584 — theo TC ghi Not test

## PASS
SATCK_99

## Bảng kết quả
| ID | Status | Actual |
|---|---|---|
| SATCK_01 | FAIL | TB không hiện lưới; toast=Đã thêm thiết bị; err=; online=true |
| SATCK_02 | BLOCKED | Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc |
| SATCK_03 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_10 | BLOCKED | Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc |
| SATCK_11 | BLOCKED | Chuỗi SATCK_03/10 chưa PASS — không chấm case phụ thuộc |
| SATCK_12 | BLOCKED | Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc |
| SATCK_13 | BLOCKED | Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc |
| SATCK_20 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_21 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_22 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_23 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_24 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_25 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_26 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_27 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_30 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_31 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_32 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_33 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_34 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_35 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_36 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_40 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_41 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_42 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_50 | BLOCKED | Chuỗi SATCK_01/02/11 chưa PASS — không chấm case phụ thuộc |
| SATCK_51 | BLOCKED | Chuỗi SATCK_01/02 chưa PASS — không chấm case phụ thuộc |
| SATCK_52 | NOT TEST | Không tái hiện thiếu TB hợp lệ mà không phá TB seed SATCK_01 / TB sẵn có 123 và 6283620584 — theo TC ghi Not test |
| SATCK_53 | BLOCKED | Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc |
| SATCK_53b | BLOCKED | Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc |
| SATCK_54 | BLOCKED | Chuỗi SATCK_01/02/11 chưa PASS — không chấm case phụ thuộc |
| SATCK_60 | BLOCKED | Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc |
| SATCK_61 | BLOCKED | Chuỗi SATCK_60 chưa PASS — không chấm case phụ thuộc |
| SATCK_62 | BLOCKED | Chuỗi SATCK_60 chưa PASS — không chấm case phụ thuộc |
| SATCK_63 | BLOCKED | Chuỗi SATCK_60 chưa PASS — không chấm case phụ thuộc |
| SATCK_64 | BLOCKED | Chuỗi SATCK_01 chưa PASS — không chấm case phụ thuộc |
| SATCK_99 | PASS | đã dọn HS/ca/TB/máy QA-AUTOTEST-CK; remain=0; chi tiết={"hs":{"deleted":0,"remain":0},"ca":{"deleted":0,"remain":0},"tb":{"deleted":0,"remain":0},"unmap":{"deleted":0,"remain":0},"machineGone":true} |

## Dọn dẹp
- {"hs":{"deleted":0,"remain":0},"ca":{"deleted":0,"remain":0},"tb":{"deleted":0,"remain":0},"unmap":{"deleted":0,"remain":0},"machineGone":true}