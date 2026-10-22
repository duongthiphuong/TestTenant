# Báo cáo kiểm thử — HKG case tải file

> Ảnh lượt này lệch chữ script. File trên bảng ở ảnh `50mib` tên `50MB.pdf` (50.000.000 B), không phải file 52.428.800 B. Ảnh `50e6` chụp khi bảng còn trống. HKG_GME_63 hộp chọn trống, không phải lỗi sản phẩm đã nhận file. HKG_TLT_72 dừng ở danh sách chờ, chưa đo thời gian xem. Không trích các chữ «nhận / 0 giây» của lượt này.

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings · bundle: https://hopkhonggiay.ddns.net/assets/app-CYedtNye.js · repo c1db645
- Tài khoản (alias): admin_A · RUN_ID 202610221428
- Thời điểm: 2026-10-22T07:28:19.232Z → 2026-10-22T07:33:43.797Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — admin_A mở danh sách phiên, OData Users 2xx
- Script: projects/HKG/run-file-boundary.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (3 mẫu)

- Tiến độ: 4 case · PASS 0 · FAIL 0 · BLOCKED 1 · OBSERVED 3

## Giới hạn của phép đo này
- Phạm vi: HKG_GME_62, HKG_GME_63, HKG_PLQ_78, HKG_PLQ_79, HKG_TLT_72.
- Q-HKG-26 chưa chốt 50MB là 50.000.000 B hay 52.428.800 B. GME_62, PLQ_78, PLQ_79, TLT_72 chỉ ghi nhận.
- HKG_GME_63 chấm FAIL khi tệp 52.428.801 B vẫn được nhận, vì tệp vượt cả hai cách hiểu.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (0)
## BLOCKED (1)
### HKG_PLQ_79 — Phiếu — file 52.428.800 B và 50.000.000 B, ghi nhận nhận hay chặn
- blockedCause: TOOL
- · Q-HKG-26 — mốc 52.428.800 B — nhận · 17 giây · 
- locator.click: Timeout 8000ms exceeded.
- Bằng chứng: results/file-boundary-2026-10-22T07-28-19/evidence/HKG_PLQ_79/HKG_PLQ_79__plq-79-mib.png ; results/file-boundary-2026-10-22T07-28-19/evidence/HKG_PLQ_79/HKG_PLQ_79__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0

## OBSERVED (3)
### HKG_GME_62 — Giấy mời 50.000.000 B và 52.428.800 B — ghi nhận nhận hay chặn
- · Q-HKG-26 — tệp 50.000.000 B — nhận · 18 giây · 
- · Q-HKG-26 — tệp 52.428.800 B — chưa rõ · 83 giây · 
- Bằng chứng: results/file-boundary-2026-10-22T07-28-19/evidence/HKG_GME_62/HKG_GME_62__50e6.png ; results/file-boundary-2026-10-22T07-28-19/evidence/HKG_GME_62/HKG_GME_62__50mib.png
- Dọn dẹp: phiên deletes:403→cancel:200→deletes:204; đọc lại còn 0 · phiếu/mẫu xóa 0, còn 0

### HKG_GME_63 — Giấy mời 52.428.801 B — vượt cả hai cách hiểu 50MB
- · Tệp 52.428.801 B chưa vào danh sách chờ — hộp chọn không có file, không thấy chữ chặn
- · Chữ thông báo so với «Không được quá 50MB» — Spec mismatch — chữ thấy: 
- Bằng chứng: results/file-boundary-2026-10-22T07-28-19/evidence/HKG_GME_63/HKG_GME_63__vuot-ca-hai.png
- Dọn dẹp: phiên deletes:403→cancel:200→deletes:204; đọc lại còn 0 · phiếu/mẫu xóa 0, còn 0

### HKG_TLT_72 — Tải và xem Word 45–50MB — ghi thời gian, không chấm ngưỡng
- ✓ File Word sinh lúc chạy nằm trong 45–50 triệu byte — 47001746 byte
- · Tải lên — nhận hay chặn, thời gian tới khi có kết quả — nhận · 18 giây · 
- · Thời gian mở tới khi có nội dung hoặc báo không xem được — 0 giây, ghi «treo» nếu quá 120 giây
- Bằng chứng: results/file-boundary-2026-10-22T07-28-19/evidence/HKG_TLT_72/HKG_TLT_72__cho-xac-nhan.png ; results/file-boundary-2026-10-22T07-28-19/evidence/HKG_TLT_72/HKG_TLT_72__xem.png
- Dọn dẹp: phiên deletes:403→cancel:200→deletes:204; đọc lại còn 0 · phiếu/mẫu xóa 0, còn 0

## PASS (0)
## Dọn dẹp
- File sinh trên máy đã xóa cùng thư mục files của lượt.
- Đọc lại phiên QA-AUTOTEST của lượt còn 0.
