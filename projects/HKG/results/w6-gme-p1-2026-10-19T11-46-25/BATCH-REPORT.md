# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2e85fb3 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-19T11:46:25.243Z → 2026-10-19T11:48:33.291Z

- Run ID: 202610191846 | Môi trường: stag
- Tiến độ: 2 case · PASS 2 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_GME_24 — «Mở biểu mẫu» → chọn biểu mẫu → nội dung biểu mẫu hiện ở vùng soạn
- Priority: P1
- Thực tế: Chọn biểu mẫu thành công: «Chọn
	giay_moi	Giấy mời». Trình soạn không lỗi 5xx.
- Bằng chứng: evidence/HKG_GME_24/HKG_GME_24__buoc4-danh-sach-bieu-mau.png · evidence/HKG_GME_24/HKG_GME_24__buoc5-noi-dung-bieu-mau.png
- Dọn: phiên 2966243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_24 202610191846» sau dọn (đọc lại OData)

### HKG_GME_25 — Đã chọn biểu mẫu → «Cập nhật thông tin» → popup xác nhận → nội dung điền theo phiên
- Priority: P1
- Thực tế: Popup xác nhận: «Xác nhận cập nhật thông tin Thông tin cuộc họp sẽ được ghi vào giấy mời đang mở. Bạn có chắc chắn không? Hủy Xác nhận».
- Bằng chứng: evidence/HKG_GME_25/HKG_GME_25__buoc5-popup-xac-nhan.png
- Dọn: phiên 2966243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_25 202610191846» sau dọn (đọc lại OData)
