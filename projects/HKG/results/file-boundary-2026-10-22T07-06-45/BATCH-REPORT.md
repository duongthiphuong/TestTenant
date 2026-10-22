# Báo cáo kiểm thử — HKG case tải file

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: ? · repo ?
- Tài khoản (alias): admin_A · RUN_ID 202610221406
- Thời điểm: 2026-10-22T07:06:45.812Z → 2026-10-22T07:06:46.368Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ?
- Script: projects/HKG/run-file-boundary.js
- Vệ sinh dữ liệu: ?

- Tiến độ: 0 case · PASS 0 · FAIL 0 · BLOCKED 0 · OBSERVED 0

## Giới hạn của phép đo này
- Phạm vi: HKG_GME_62, HKG_GME_63, HKG_PLQ_78, HKG_PLQ_79, HKG_TLT_72.
- Q-HKG-26 chưa chốt 50MB là 50.000.000 B hay 52.428.800 B. GME_62, PLQ_78, PLQ_79, TLT_72 chỉ ghi nhận.
- HKG_GME_63 chấm FAIL khi tệp 52.428.801 B vẫn được nhận, vì tệp vượt cả hai cách hiểu.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (0)
## BLOCKED (0)
## OBSERVED (0)
## PASS (0)