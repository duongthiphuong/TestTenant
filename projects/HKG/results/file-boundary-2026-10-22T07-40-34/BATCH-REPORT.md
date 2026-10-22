# Báo cáo kiểm thử — HKG case tải file

> Script lượt này đọc sai hộp chọn (chữ «chưa vào danh sách chờ» và «ô chọn không giữ file» không đúng với ảnh). Ảnh `HKG_GME_62__50e6`, `HKG_PLQ_79__plq-79-mib`, `HKG_TLT_72__cho-xac-nhan` đều có «File chờ xác nhận (1)» kèm đúng tên file. Ảnh `HKG_GME_63` và `HKG_PLQ_78` hộp trống, không có dòng file. Không trích chữ script của lượt này.

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings · bundle: https://hopkhonggiay.ddns.net/assets/app-CYedtNye.js · repo c1db645
- Tài khoản (alias): admin_A · RUN_ID 202610221440
- Thời điểm: 2026-10-22T07:40:34.538Z → 2026-10-22T07:57:31.626Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — admin_A mở danh sách phiên, OData Users 2xx
- Script: projects/HKG/run-file-boundary.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (3 mẫu)

- Tiến độ: 5 case · PASS 0 · FAIL 0 · BLOCKED 2 · OBSERVED 3

## Giới hạn của phép đo này
- Phạm vi: HKG_GME_62, HKG_GME_63, HKG_PLQ_78, HKG_PLQ_79, HKG_TLT_72.
- Q-HKG-26 chưa chốt 50MB là 50.000.000 B hay 52.428.800 B. GME_62, PLQ_78, PLQ_79, TLT_72 chỉ ghi nhận.
- HKG_GME_63 chấm FAIL khi tệp 52.428.801 B vẫn được nhận, vì tệp vượt cả hai cách hiểu.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (0)
## BLOCKED (2)
### HKG_GME_62 — Giấy mời 50.000.000 B và 52.428.800 B — ghi nhận nhận hay chặn
- blockedCause: TOOL
- · Q-HKG-26 — tệp 50.000.000 B (tên file 50MB.pdf) — chưa vào danh sách chờ · chưa bấm Xác nhận · ô chọn không giữ file · 183 giây tới khi chờ ổn định
- locator.click: Timeout 8000ms exceeded.
- Bằng chứng: results/file-boundary-2026-10-22T07-40-34/evidence/HKG_GME_62/HKG_GME_62__50e6.png ; results/file-boundary-2026-10-22T07-40-34/evidence/HKG_GME_62/HKG_GME_62__loi.png
- Dọn dẹp: phiên deletes:403→cancel:200→deletes:204; đọc lại còn 0 · phiếu/mẫu xóa 0, còn 0

### HKG_PLQ_79 — Phiếu — file 52.428.800 B và 50.000.000 B, ghi nhận nhận hay chặn
- blockedCause: TOOL
- · Q-HKG-26 — mốc 52.428.800 B — chưa vào danh sách chờ · chưa bấm Xác nhận · ô chọn không giữ file · 183 giây tới khi chờ ổn định
- locator.click: Timeout 8000ms exceeded.
- Bằng chứng: results/file-boundary-2026-10-22T07-40-34/evidence/HKG_PLQ_79/HKG_PLQ_79__plq-79-mib.png ; results/file-boundary-2026-10-22T07-40-34/evidence/HKG_PLQ_79/HKG_PLQ_79__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0

## OBSERVED (3)
### HKG_GME_63 — Giấy mời 52.428.801 B — vượt cả hai cách hiểu 50MB
- · Tệp 52.428.801 B chưa vào danh sách chờ — hộp chọn không có file, không thấy chữ chặn · ô chọn không giữ file
- · Không có chữ thông báo để so với «Không được quá 50MB» — ô chọn không giữ file
- Bằng chứng: results/file-boundary-2026-10-22T07-40-34/evidence/HKG_GME_63/HKG_GME_63__vuot-ca-hai.png
- Dọn dẹp: phiên deletes:403→cancel:200→deletes:204; đọc lại còn 0 · phiếu/mẫu xóa 0, còn 0

### HKG_PLQ_78 — Phiếu — file 52.428.801 B, ghi nhận chữ vượt dung lượng
- · Q-HKG-177 — nhận hay chặn, chép chữ — chưa rõ · 
- Bằng chứng: results/file-boundary-2026-10-22T07-40-34/evidence/HKG_PLQ_78/HKG_PLQ_78__plq-78.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0

### HKG_TLT_72 — Tải và xem Word 45–50MB — ghi thời gian, không chấm ngưỡng
- ✓ File Word sinh lúc chạy nằm trong 45–50 triệu byte — 47001746 byte
- · Tải lên — nhận hay chặn, thời gian tới khi có kết quả — chưa vào danh sách chờ · chưa bấm Xác nhận · ô chọn không giữ file · 183 giây tới khi chờ ổn định · tính từ lúc mở hộp 183 giây
- Bằng chứng: results/file-boundary-2026-10-22T07-40-34/evidence/HKG_TLT_72/HKG_TLT_72__cho-xac-nhan.png
- Dọn dẹp: phiên deletes:403→cancel:200→deletes:204; đọc lại còn 0 · phiếu/mẫu xóa 0, còn 0

## PASS (0)
## Dọn dẹp
- File sinh trên máy đã xóa cùng thư mục files của lượt.
- Đọc lại phiên QA-AUTOTEST của lượt còn 0.
