# Báo cáo kiểm thử — HKG wave 6 (w6-kl-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-21T09:02:04.039Z → 2026-10-21T09:04:10.803Z

- Run ID: 202610211602 | Môi trường: stag
- Tiến độ: 8 case · PASS 0 · FAIL 0 · BLOCKED 8 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu (selftest đo 29/29 đã chạy trước batch)  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên: phiên df6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLREST 202610211602» sau dọn (đọc lại OData)
- Không thấy phản hồi 5xx.

## BLOCKED
### HKG_KL_80 — Gắn liên kết cho đoạn bôi đen: chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_81 — Màu chữ (mặc định đen) / màu đánh dấu (mặc định Không) cho dòng mới và đoạn bôi đen
- Priority: P3 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_82 — Cắt / sao chép / dán (giữ định dạng và dán bỏ định dạng)
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_83 — Xóa tất cả định dạng của đoạn bôi đen → về định dạng mặc định (ghi số đo)
- Priority: P3 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_84 — Tìm và thay thế; tìm trong toàn văn bản và trong đoạn bôi đen
- Priority: P3 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_85 — In: hộp in xem trước văn bản
- Priority: P3 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_86 — Mã HTML: chuyển chế độ xem HTML, sửa thẻ → về chế độ soạn thảo hiện đúng định dạng
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_87 — Các công cụ report ghi «[Untest] Thư viện ko hỗ trợ» → ghi nhận công cụ nào có trên build; dọn phiên nhóm KL_RT
- Priority: P3 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn
