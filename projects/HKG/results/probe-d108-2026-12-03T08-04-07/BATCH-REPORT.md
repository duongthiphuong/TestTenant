# Báo cáo kiểm thử — HKG wave 6 (probe-d108)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T08:04:07.075Z → 2026-12-03T08:09:12.434Z

- Run ID: 202612031504 | Môi trường: stag
- Tiến độ: 8 case · PASS 0 · FAIL 1 · BLOCKED 6 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_PLP_57b — Hủy phiên khi phiếu đang chạy → Đi đến màn phiếu
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Cảnh báo phiếu đang chạy=false; điều hướng màn phiếu=false; url=https://imeeting.ddns.net/admin/meetings/1f4d253a-13eb-0fc0-07ca-a121202bca29/config; dlg «Hủy phiên họp QA-AUTOTEST PLP_57b 202612031504 Lý do hủy * Gửi Hủy»; run HTTP 200; survey e8f8b007-9a17-48a2-a013-3d419119c21f
- Bằng chứng: evidence/HKG_PLP_57b/HKG_PLP_57b__truoc-huy.png · evidence/HKG_PLP_57b/HKG_PLP_57b__canh-bao-huy.png · evidence/HKG_PLP_57b/HKG_PLP_57b__sau-huong-2.png
- Dọn: phiên 1f4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST PLP_57b 202612031504» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_02 — Form Thêm mới / Sửa Bản nháp / Sửa Công bố: có khối Giấy mời / Email
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_02/HKG_GME_02__them-moi.png · evidence/HKG_GME_02/HKG_GME_02__sua-cb.png
- Dọn: phiên 1b4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_02_CB 202612031504» sau dọn (đọc lại OData)

### HKG_GME_04 — chu_tri mở được form Sửa và thấy khối Giấy mời
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_04/HKG_GME_04__loi.png
- Dọn: phiên 1c4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_04 202612031504» sau dọn (đọc lại OData)

### HKG_GME_14 — Tạo mới giấy mời → trình soạn đủ công cụ · Lưu/Hủy
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được trình soạn «Tạo mới giấy mời».
- Dọn: phiên 1d4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_14 202612031504» sau dọn (đọc lại OData)

### HKG_GME_15 — Nhãn công cụ EN · Xuất / Xuất PDF
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không mở được trình soạn.
- Dọn: phiên 1e4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_15 202612031504» sau dọn (đọc lại OData)

### HKG_GME_17 — Open: chọn .pdf → không nạp vào vùng soạn
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được trình soạn.
- Dọn: phiên 1e4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_17 202612031504» sau dọn (đọc lại OData)

### HKG_GME_18 — Undo / Redo (và Ctrl+Z / Ctrl+Y)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được trình soạn.
- Dọn: phiên 1f4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_18 202612031504» sau dọn (đọc lại OData)
