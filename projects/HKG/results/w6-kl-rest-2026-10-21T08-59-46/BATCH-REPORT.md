# Báo cáo kiểm thử — HKG wave 6 (w6-kl-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-21T08:59:46.236Z → 2026-10-21T09:01:55.950Z

- Run ID: 202610211559 | Môi trường: stag
- Tiến độ: 9 case · PASS 0 · FAIL 0 · BLOCKED 9 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu (selftest đo 29/29 đã chạy trước batch)  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên: phiên dd6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLREST 202610211559» sau dọn (đọc lại OData)
- Không thấy phản hồi 5xx.

## BLOCKED
### HKG_KL_71 — Trình soạn văn bản: nhập, sửa chữ; Hoàn tác (Ctrl+Z) / Làm lại (Ctrl+Y)
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_72 — Kiểu văn bản: Văn bản thường · Tiêu đề · Phụ đề · Tiêu đề 1–4 cho dòng mới và đoạn bôi đen
- Priority: P3 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_73 — Phông chữ: ghi phông mặc định; chọn phông khác cho dòng mới và đoạn bôi đen, chỉ chọn được một phông
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_74 — Cỡ chữ: ghi cỡ mặc định; chọn cỡ khác cho dòng mới và đoạn bôi đen, chỉ chọn được một cỡ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_75 — In đậm / in nghiêng / gạch chân: bật rồi tắt bằng nút và phím tắt, cho dòng mới và đoạn bôi đen
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_76 — Căn lề trái (mặc định) / phải / giữa / hai bên; tăng / giảm thụt lề
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_77 — Đánh dấu đầu dòng / đánh số: bật cho dòng mới, cho đoạn bôi đen, rồi bỏ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_78 — Chèn hình ảnh: hộp chọn file chỉ lọc ảnh; ảnh hiện, không che chữ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_79 — Chèn bảng: lưới chọn, nhập chữ trong ô, kéo độ rộng cột
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn
