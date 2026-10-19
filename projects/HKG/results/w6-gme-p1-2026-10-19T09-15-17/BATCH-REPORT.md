# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-19T09:15:17.718Z → 2026-10-19T09:21:33.920Z

- Run ID: 202610191615 | Môi trường: stag
- Tiến độ: 6 case · PASS 2 · FAIL 2 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_01 — Form Cập nhật phiên họp có khối Giấy mời và Cấu hình gửi Email
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Kiểm: {"Tạo mới giấy mời":true,"Tải lên giấy mời":true,"ô tìm giấy mời":true,"cột Tiêu đề":true,"cột Hành động":true,"Cấu hình gửi Email":true,"công tắc Gửi Email Tắt":false,"không có Chọn mẫu email khi Tắt":true}.
- Bằng chứng: evidence/HKG_GME_01/HKG_GME_01__giay-moi.png · evidence/HKG_GME_01/HKG_GME_01__email.png
- Dọn: phiên 9e65243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_01 202610191615» sau dọn (đọc lại OData)

### HKG_GME_23 — Chưa chọn biểu mẫu → «Cập nhật thông tin» → thông báo
- Priority: P1 · nhãn: Potential Failure — chưa phân loại (nếu chữ khác: Spec mismatch, chép nguyên văn)
- Thực tế: Thông báo: «Vui lòng chọn biểu mẫu giấy mời Vui lòng chọn biểu mẫu giấy mời».
- Bằng chứng: evidence/HKG_GME_23/HKG_GME_23__thong-bao.png
- Dọn: phiên a065243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_23 202610191615» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_24 — «Mở biểu mẫu» → chọn biểu mẫu → nội dung biểu mẫu hiện ở vùng soạn
- Priority: P1 · blockedCause: DATA
- Thực tế: Không có biểu mẫu giấy mời nào để chọn (dữ liệu nghiệp vụ thiếu).
- Bằng chứng: evidence/HKG_GME_24/HKG_GME_24__buoc4-danh-sach-bieu-mau.png
- Dọn: phiên a165243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_24 202610191615» sau dọn (đọc lại OData)

### HKG_GME_25 — Đã chọn biểu mẫu → «Cập nhật thông tin» → popup xác nhận → nội dung điền theo phiên
- Priority: P1 · blockedCause: DATA
- Thực tế: Không có biểu mẫu để chọn cập nhật thông tin.
- Dọn: phiên a165243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_25 202610191615» sau dọn (đọc lại OData)

## PASS
### HKG_GME_09 — Tìm theo tên giấy mời đầy đủ → chỉ còn dòng đó
- Priority: P1
- Thực tế: Trước tìm 2 dòng; tìm đầy đủ tên A → 1 dòng («QA-AUTOTEST GME_09 202610191615 A.docx»); xóa ô tìm → 2 dòng. (TC dùng tên không đuôi/đuôi — dòng hiển thị tên kèm .docx.)
- Bằng chứng: evidence/HKG_GME_09/HKG_GME_09__sau-tim.png
- Dọn: phiên 9f65243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_09 202610191615» sau dọn (đọc lại OData)

### HKG_GME_29 — Tạo giấy mời rồi Đóng form không Lưu → mở lại không có giấy mời
- Priority: P1
- Thực tế: Sau Lưu ở trình soạn: 1 dòng giấy mời; sau Đóng form không lưu + mở lại: 0 dòng (rỗng).
- Bằng chứng: evidence/HKG_GME_29/HKG_GME_29__sau-luu-trinh-soan.png · evidence/HKG_GME_29/HKG_GME_29__mo-lai.png
- Dọn: phiên a265243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_29 202610191615» sau dọn (đọc lại OData)
