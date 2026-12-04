# Báo cáo kiểm thử — HKG D-105 DV/NTG P0

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: local-run | Tài khoản: admin_A
- Thời điểm: 2026-12-02T10:56:54.269Z | Run: d105-dv-ntg-p0-2026-12-02T10-52-11
- Cổng dụng cụ đo: ĐẠT — self-test 4/4

Tiến độ: 15 · PASS 10 · FAIL 2 · BLOCKED 3

## FAIL
### HKG_DV_08
- toastCreate«Đã thêm đơn vị» onTree=true headOk=false head«DATA: không chọn được trưởng «QA-AUTOTEST Chủ trì»» · CLEANUP_FAILED true
- Evidence: evidence\HKG_DV_08\HKG_DV_08__after.png
### HKG_NTG_14
- toast«Vui lòng thêm thành viên cho nhóm» code«» mem«»
- Evidence: evidence\HKG_NTG_14\HKG_NTG_14__row.png

## BLOCKED
### HKG_DV_17
- blockedCause=FEATURE · L-148 #8817 · DATA: không chọn được trưởng «QA-AUTOTEST Chủ trì»
### HKG_DV_19
- blockedCause=FEATURE · DATA: không chọn được trưởng «QA-AUTOTEST Chủ trì»
### HKG_DV_22
- blockedCause=FEATURE · L-148 #8817 hoặc DATA picker · save-disabled; rowOk=false saveOk=false has=true

## PASS
HKG_DV_07, HKG_DV_10, HKG_DV_16, HKG_DV_18, HKG_NTG_01, HKG_NTG_12, HKG_NTG_06, HKG_NTG_16, HKG_NTG_27, HKG_NTG_28

## Dọn dẹp
- Đã ghi sổ: 8 · còn sót sẽ quét cuối batch