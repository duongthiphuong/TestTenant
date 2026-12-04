# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T12:30:28.804Z → 2026-12-03T12:34:44.859Z

- Run ID: 202612031930 | Môi trường: stag
- Tiến độ: 10 case · PASS 0 · FAIL 0 · BLOCKED 8 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

Ngắt mạch BLOCKED FEATURE

## BLOCKED
### HKG_GME_112 — Sidebar mẫu: tìm trống · list · icon xem (D-113)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở được sidebar «Chọn mẫu email».
- Dọn: phiên 104e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_112 202612031930» sau dọn (đọc lại OData)

### HKG_GME_114 — Chọn mẫu rồi Đóng sidebar → bỏ chọn; nội dung không đổi (D-113)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở sidebar.
- Dọn: phiên 104e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_114 202612031930» sau dọn (đọc lại OData)

### HKG_GME_115 — Chọn B thay A (D-113)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở sidebar.
- Dọn: phiên 114e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_115 202612031930» sau dọn (đọc lại OData)

### HKG_GME_116 — Xóa trống tiêu đề sau chọn mẫu → lỗi (D-113)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở sidebar.
- Dọn: phiên 114e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_116 202612031930» sau dọn (đọc lại OData)

### HKG_GME_117 — Tìm tiêu đề đầy đủ → đúng mẫu (D-113)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở sidebar.
- Dọn: phiên 114e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_117 202612031930» sau dọn (đọc lại OData)

### HKG_GME_118 — Tìm không phân biệt HOA-thường (D-114)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở sidebar.
- Dọn: phiên 124e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_118 202612031930» sau dọn (đọc lại OData)

### HKG_GME_119 — Tìm không có → Không tìm thấy mẫu email (D-114)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở sidebar.
- Dọn: phiên 124e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_119 202612031930» sau dọn (đọc lại OData)

### HKG_GME_120 — Tìm keyword có spaces → trim → ra mẫu (D-113/D-114)
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không mở sidebar.
- Dọn: phiên 124e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_120 202612031930» sau dọn (đọc lại OData)
