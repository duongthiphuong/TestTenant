# Báo cáo kiểm thử — HKG case tải file

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings · bundle: https://hopkhonggiay.ddns.net/assets/app-BSwNv51O.js · repo c1db645
- Tài khoản (alias): admin_A · RUN_ID 202610221517
- Thời điểm: 2026-10-22T08:17:24.615Z → 2026-10-22T08:18:16.089Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — admin_A mở danh sách phiên, OData Users 2xx
- Script: projects/HKG/run-file-boundary.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (1 mẫu)

- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 0 · OBSERVED 1

## Giới hạn của phép đo này
- Phạm vi: HKG_GME_62, HKG_GME_63, HKG_PLQ_78, HKG_PLQ_79, HKG_TLT_72.
- Q-HKG-26 chưa chốt 50MB là 50.000.000 B hay 52.428.800 B. GME_62, PLQ_78, PLQ_79, TLT_72 chỉ ghi nhận.
- HKG_GME_63 chấm FAIL khi tệp 52.428.801 B vẫn được nhận, vì tệp vượt cả hai cách hiểu.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (0)
## BLOCKED (0)
## OBSERVED (1)
### HKG_PLQ_79 — Phiếu — file 52.428.800 B và 50.000.000 B, ghi nhận nhận hay chặn
- · Q-HKG-26 — mốc 52.428.800 B — vào danh sách chờ · chưa bấm Xác nhận · hộp hiện «QA-AUTOTEST PLQ_79 202610221517 50MB.pdf» · 13 giây tới khi chờ ổn định
- · Q-HKG-26 — mốc 50.000.000 B — vào danh sách chờ · hộp hiện «QA-AUTOTEST PLQ_79 202610221517 50e6.pdf» · 4 giây · hộp không đóng, chọn file kế trong cùng hộp
- ✓ Không bấm Hoàn thành vì ngưỡng chưa chốt — form không lưu phiếu — Đóng form, không lưu
- Bằng chứng: results/file-boundary-2026-10-22T08-17-24/evidence/HKG_PLQ_79/HKG_PLQ_79__plq-79-mib.png ; results/file-boundary-2026-10-22T08-17-24/evidence/HKG_PLQ_79/HKG_PLQ_79__plq-79-e6.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0

## PASS (0)
## Dọn dẹp
- File sinh trên máy đã xóa cùng thư mục files của lượt.
- Đọc lại phiên QA-AUTOTEST của lượt còn 0.
