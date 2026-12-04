# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T12:37:26.285Z → 2026-12-03T12:39:05.071Z

- Run ID: 202612031937 | Môi trường: stag
- Tiến độ: 3 case · PASS 0 · FAIL 0 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

## BLOCKED
### HKG_GME_112 — Sidebar mẫu: tìm trống · list · icon xem (D-113)
- Priority: P2 · blockedCause: DATA
- Thực tế: Sidebar mở nhưng không có mẫu email (MAU_A thiếu — K-02). Slice: Chọn mẫu Email Mẫu email cơ bản Người tạo: admin Mẫu email 2 Người tạo: admin Hủy Xác nhận
- Bằng chứng: evidence/HKG_GME_112/HKG_GME_112__sidebar.png
- Dọn: phiên 154e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_112 202612031937» sau dọn (đọc lại OData)

### HKG_GME_114 — Chọn mẫu rồi Đóng sidebar → bỏ chọn; nội dung không đổi (D-113)
- Priority: P2 · blockedCause: DATA
- Thực tế: Thiếu mẫu email (MAU_A).
- Dọn: phiên 164e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_114 202612031937» sau dọn (đọc lại OData)

### HKG_GME_115 — Chọn B thay A (D-113)
- Priority: P2 · blockedCause: DATA
- Thực tế: Cần ≥2 mẫu (MAU_A/MAU_B); thấy 0.
- Dọn: phiên 164e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_115 202612031937» sau dọn (đọc lại OData)
