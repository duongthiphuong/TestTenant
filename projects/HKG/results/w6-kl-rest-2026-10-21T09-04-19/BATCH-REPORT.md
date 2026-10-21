# Báo cáo kiểm thử — HKG wave 6 (w6-kl-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-21T09:04:19.469Z → 2026-10-21T09:06:26.785Z

- Run ID: 202610211604 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu (selftest đo 29/29 đã chạy trước batch)  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên: phiên e16f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLREST 202610211604» sau dọn (đọc lại OData)
- Không thấy phản hồi 5xx.

## BLOCKED
### HKG_KL_103 — Văn bản kết luận có chứa các kết luận đã tạo không → ghi nhận
- Priority: P2 · blockedCause: DATA
- Thực tế: Không thấy nút «Tạo văn bản kết luận». R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.
- Bằng chứng: evidence/HKG_KL_DOC/HKG_KL_DOC__khong-nut.png
- Dọn: không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn
