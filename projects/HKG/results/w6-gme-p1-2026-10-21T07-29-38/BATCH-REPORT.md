# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-21T07:29:38.365Z → 2026-10-21T07:33:31.093Z

- Run ID: 202610211429 | Môi trường: stag
- Tiến độ: 4 case · PASS 2 · FAIL 1 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_23 — Chưa chọn biểu mẫu → «Cập nhật thông tin» → thông báo
- Priority: P1 · nhãn: Potential Failure — chưa phân loại (nếu chữ khác: Spec mismatch, chép nguyên văn)
- Thực tế: Thông báo: «Vui lòng chọn biểu mẫu giấy mời Vui lòng chọn biểu mẫu giấy mời».
- Bằng chứng: evidence/HKG_GME_23/HKG_GME_23__thong-bao.png
- Dọn: phiên 8a6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_23 202610211429» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_27 — Trường tự điền khớp thông tin phiên (Thời gian, Chủ trì, Thư ký)
- Priority: P1 · blockedCause: DATA
- Thực tế: Không có biểu mẫu để kiểm tra trường tự điền.
- Dọn: phiên 8d6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_27 202610211429» sau dọn (đọc lại OData)

## PASS
### HKG_GME_24 — «Mở biểu mẫu» → chọn biểu mẫu → nội dung biểu mẫu hiện ở vùng soạn
- Priority: P1
- Thực tế: Chọn biểu mẫu thành công: «Chọn
	giay_moi	Giấy mời». Trình soạn không lỗi 5xx.
- Bằng chứng: evidence/HKG_GME_24/HKG_GME_24__buoc4-danh-sach-bieu-mau.png · evidence/HKG_GME_24/HKG_GME_24__buoc5-noi-dung-bieu-mau.png
- Dọn: phiên 8b6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_24 202610211429» sau dọn (đọc lại OData)

### HKG_GME_25 — Đã chọn biểu mẫu → «Cập nhật thông tin» → popup xác nhận → nội dung điền theo phiên
- Priority: P1
- Thực tế: Popup xác nhận: «Xác nhận cập nhật thông tin Thông tin cuộc họp sẽ được ghi vào giấy mời đang mở. Bạn có chắc chắn không? Hủy Xác nhận».
- Bằng chứng: evidence/HKG_GME_25/HKG_GME_25__buoc5-popup-xac-nhan.png
- Dọn: phiên 8c6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_25 202610211429» sau dọn (đọc lại OData)
