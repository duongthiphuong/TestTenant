# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 1b2dcd3 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-16T09:38:15.500Z → 2026-10-16T09:40:21.460Z

- Run ID: 202610161638 | Môi trường: stag
- Tiến độ: 4 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 2
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_24 — «Mở biểu mẫu» → chọn biểu mẫu → nội dung biểu mẫu hiện ở vùng soạn
- Priority: P1 · blockedCause: DATA
- Thực tế: Không có biểu mẫu giấy mời nào để chọn (dữ liệu nghiệp vụ thiếu).
- Bằng chứng: evidence/HKG_GME_24/HKG_GME_24__buoc4-danh-sach-bieu-mau.png
- Dọn: phiên 4056243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_24 202610161638» sau dọn (đọc lại OData)

### HKG_GME_25 — Đã chọn biểu mẫu → «Cập nhật thông tin» → popup xác nhận → nội dung điền theo phiên
- Priority: P1 · blockedCause: DATA
- Thực tế: Không có biểu mẫu để chọn cập nhật thông tin.
- Dọn: phiên 4156243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_25 202610161638» sau dọn (đọc lại OData)

## NOT-RUN
### HKG_GME_24 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.

### HKG_GME_25 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.
