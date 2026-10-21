# Báo cáo kiểm thử — HKG wave 6 (w6-kl-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-21T08:55:02.265Z → 2026-10-21T08:57:15.864Z

- Run ID: 202610211555 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu (selftest đo 29/29 đã chạy trước batch)  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên: phiên d86f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLREST 202610211555» sau dọn (đọc lại OData)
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
