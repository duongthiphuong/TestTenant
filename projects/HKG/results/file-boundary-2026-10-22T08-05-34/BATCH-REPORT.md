# Báo cáo kiểm thử — HKG case tải file

> Đọc theo ảnh, không theo chữ script khi hai bên lệch.
> HKG_GME_62: ảnh `50e6` có dòng `50MB.pdf` trên bảng giấy mời. Ảnh `50mib` cũng chỉ còn dòng đó, không có `50MiB.pdf`.
> HKG_GME_63 và HKG_PLQ_78: ảnh hộp chọn trống, không có dòng file. Toast «Mỗi file tối đa 50MB» là script bắt lúc hiện, không còn trên ảnh.
> HKG_PLQ_79: ảnh mốc 52.428.800 B có «File chờ xác nhận (1)». Ảnh mốc 50.000.000 B vẫn là file cũ, hộp không đóng — mốc này chưa đo.
> HKG_TLT_72: ảnh `xem` đã mở trình xem, tiêu đề đúng tên file, «Trang 1 trên 1», vùng trang trắng. Chữ «treo 121 giây» là script không thấy câu trong file, không phải trình xem không mở.

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings · bundle: https://hopkhonggiay.ddns.net/assets/app-BSwNv51O.js · repo c1db645
- Tài khoản (alias): admin_A · RUN_ID 202610221505
- Thời điểm: 2026-10-22T08:05:34.886Z → 2026-10-22T08:12:12.651Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — admin_A mở danh sách phiên, OData Users 2xx
- Script: projects/HKG/run-file-boundary.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (5 mẫu)

- Tiến độ: 5 case · PASS 0 · FAIL 0 · BLOCKED 0 · OBSERVED 5

## Giới hạn của phép đo này
- Phạm vi: HKG_GME_62, HKG_GME_63, HKG_PLQ_78, HKG_PLQ_79, HKG_TLT_72.
- Q-HKG-26 chưa chốt 50MB là 50.000.000 B hay 52.428.800 B. GME_62, PLQ_78, PLQ_79, TLT_72 chỉ ghi nhận.
- HKG_GME_63 chấm FAIL khi tệp 52.428.801 B vẫn được nhận, vì tệp vượt cả hai cách hiểu.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (0)
## BLOCKED (0)
## OBSERVED (5)
### HKG_GME_62 — Giấy mời 50.000.000 B và 52.428.800 B — ghi nhận nhận hay chặn
- · Q-HKG-26 — tệp 50.000.000 B (tên file 50MB.pdf) — vào danh sách chờ · có trên bảng sau 14 giây · hộp hiện «QA-AUTOTEST GME_62 202610221505 50MB.pdf» · 13 giây tới khi chờ ổn định
- · Q-HKG-26 — tệp 52.428.800 B (tên file 50MiB.pdf) — vào danh sách chờ · chưa thấy trên bảng sau 92 giây · hộp hiện «QA-AUTOTEST GME_62 202610221505 50MiB.pdf» · 13 giây tới khi chờ ổn định
- Bằng chứng: results/file-boundary-2026-10-22T08-05-34/evidence/HKG_GME_62/HKG_GME_62__50e6.png ; results/file-boundary-2026-10-22T08-05-34/evidence/HKG_GME_62/HKG_GME_62__50mib.png
- Dọn dẹp: phiên deletes:403→cancel:200→deletes:204; đọc lại còn 0 · phiếu/mẫu xóa 0, còn 0

### HKG_GME_63 — Giấy mời 52.428.801 B — vượt cả hai cách hiểu 50MB
- · Tệp 52.428.801 B chưa vào danh sách chờ — chặn · Mỗi file tối đa 50MB · hộp không hiện tên file
- · Chữ thông báo so với «Không được quá 50MB» — Spec mismatch — chữ thấy: Mỗi file tối đa 50MB
- Bằng chứng: results/file-boundary-2026-10-22T08-05-34/evidence/HKG_GME_63/HKG_GME_63__vuot-ca-hai.png
- Dọn dẹp: phiên deletes:403→cancel:200→deletes:204; đọc lại còn 0 · phiếu/mẫu xóa 0, còn 0

### HKG_PLQ_78 — Phiếu — file 52.428.801 B, ghi nhận chữ vượt dung lượng
- · Q-HKG-177 — nhận hay chặn, chép chữ — chặn · Mỗi file tối đa 50MB
- Bằng chứng: results/file-boundary-2026-10-22T08-05-34/evidence/HKG_PLQ_78/HKG_PLQ_78__plq-78.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0

### HKG_PLQ_79 — Phiếu — file 52.428.800 B và 50.000.000 B, ghi nhận nhận hay chặn
- · Q-HKG-26 — mốc 52.428.800 B — vào danh sách chờ · chưa bấm Xác nhận · hộp hiện «QA-AUTOTEST PLQ_79 202610221505 50MB.pdf» · 13 giây tới khi chờ ổn định
- · Q-HKG-26 — mốc 50.000.000 B — chưa đo — hộp Thêm tài liệu không đóng sau file 52.428.800 B
- ✓ Không bấm Hoàn thành vì ngưỡng chưa chốt — form không lưu phiếu — Đóng form, không lưu
- Bằng chứng: results/file-boundary-2026-10-22T08-05-34/evidence/HKG_PLQ_79/HKG_PLQ_79__plq-79-mib.png ; results/file-boundary-2026-10-22T08-05-34/evidence/HKG_PLQ_79/HKG_PLQ_79__plq-79-e6.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0

### HKG_TLT_72 — Tải và xem Word 45–50MB — ghi thời gian, không chấm ngưỡng
- ✓ File Word sinh lúc chạy nằm trong 45–50 triệu byte — 47001746 byte
- · Tải lên — nhận hay chặn, thời gian tới khi có kết quả — vào danh sách chờ · chưa bấm Xác nhận · hộp hiện «QA-AUTOTEST TLT_72 202610221505 Word 48MB.docx» · 13 giây tới khi chờ ổn định · tính từ lúc mở hộp 14 giây
- · Sau Xác nhận — file vào danh sách tài liệu của chủ đề — 10 giây
- · Thời gian mở tới khi có nội dung hoặc báo không xem được — 121 giây, ghi «treo» nếu quá 120 giây — treo
- Bằng chứng: results/file-boundary-2026-10-22T08-05-34/evidence/HKG_TLT_72/HKG_TLT_72__cho-xac-nhan.png ; results/file-boundary-2026-10-22T08-05-34/evidence/HKG_TLT_72/HKG_TLT_72__xem.png
- Dọn dẹp: phiên deletes:403→cancel:200→deletes:204; đọc lại còn 0 · phiếu/mẫu xóa 0, còn 0

## PASS (0)
## Dọn dẹp
- File sinh trên máy đã xóa cùng thư mục files của lượt.
- Đọc lại phiên QA-AUTOTEST của lượt còn 0.
