# Báo cáo kiểm thử — HKG wave 6 (w6-kl-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-19T09:27:07.273Z → 2026-10-19T09:30:53.978Z

- Run ID: 202610191627 | Môi trường: stag
- Tiến độ: 32 case · PASS 3 · FAIL 0 · BLOCKED 29 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu (selftest đo 29/29 đã chạy trước batch)  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên: phiên a965243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLREST 202610191627» sau dọn (đọc lại OData)
- Không thấy phản hồi 5xx.

## BLOCKED
### HKG_KL_58 — Chọn biểu mẫu ở «Chọn biểu mẫu văn bản kết luận» rồi tạo văn bản → nội dung theo biểu mẫu
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_59 — Phiên có phiếu biểu quyết gắn phiên → văn bản có mục Biểu quyết
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_60 — Phiên không có phiếu → văn bản không có mục Biểu quyết (hoặc mục trống)
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_61 — Thời gian phiên trên văn bản đầy đủ ngày, giờ bắt đầu và giờ kết thúc
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_62 — Mở popup văn bản rồi Hủy / X → không thêm văn bản
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_63 — Lưu văn bản khi tên để trống → ghi nhận chặn / tên mặc định
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_64 — Sửa văn bản đã lưu → mở lại, thêm dòng, lưu → nội dung mới
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_66 — Xóa văn bản → popup → Hủy → văn bản còn
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_67 — Xóa văn bản → popup → X / Esc / bấm ra ngoài → văn bản còn
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_68 — Tải xuống văn bản → file tải về mở được, nội dung khớp văn bản
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

### HKG_KL_69 — Xuất PDF → file .pdf mở được, nội dung khớp văn bản
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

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

### HKG_KL_103 — Văn bản kết luận có chứa các kết luận đã tạo không → ghi nhận
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn

## PASS
### HKG_KL_04 — ho_tro trong phòng Đang diễn ra: ghi nhận có xem được kết luận không; không có nút Tạo / sửa / xóa
- Priority: P1
- Thực tế: D-36 R-35: Hỗ trợ xem được kết luận; ma trận 77–79 không cho Tạo/sửa/xóa. chu_tri tạo: request POST 200, thấy dòng = true. ho_tro thấy KL1 = true; ô nhập = false; nút/nhãn nghi tạo-sửa-xóa = [user-delete].
- Bằng chứng: evidence/HKG_KL_04/HKG_KL_04__ho-tro.png
- Dọn: QA-AUTOTEST KL_04 202610191627…: xóa 1; còn 0 dòng

### HKG_KL_09 — Mở tab «Kết luận»: ghi nhận toast «Không thể tải danh sách biểu mẫu» và danh sách select «Chọn biểu mẫu văn bản kết luận»
- Priority: P1
- Thực tế: Không có toast lỗi tải biểu mẫu. Select có = true; mục = [Văn bản kết luận]; request GET 200 /assets/useForms-BVIErEhM.js; GET 200 /assets/temporalFormatUtils-BpBihVKs.js; GET 200 /api/dynamic-form/forms. R-35: mẫu mặc định ghi nhận, không tự đặt ngưỡng số mẫu.
- Bằng chứng: evidence/HKG_KL_09/HKG_KL_09__bieu-mau.png
- Dọn: QA-AUTOTEST KL_09 202610191627…: xóa 0; còn 0 dòng

### HKG_KL_13 — Ô «Nhập kết luận...» để trống → lưu: bị chặn, báo lỗi, không thêm dòng
- Priority: P1
- Thực tế: D-36 R-1: chữ lỗi lấy theo build, lệch spec ghi Spec mismatch không FAIL. Nút lưu mờ = true; request ghi = [không]; toast/chữ «»; dòng mới của case = 0; dòng KL_13 trước đó = 0. Kỳ vọng: không request 2xx và không thêm dòng (KL_19).
- Bằng chứng: evidence/HKG_KL_13/HKG_KL_13__trong.png
- Dọn: QA-AUTOTEST KL_13 202610191627…: xóa 0; còn 0 dòng
