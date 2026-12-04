# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T13:45:38.416Z → 2026-12-03T13:49:50.532Z

- Run ID: 202612032045 | Môi trường: stag
- Tiến độ: 9 case · PASS 0 · FAIL 0 · BLOCKED 9 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_98 — Bật → nhập tiêu đề → Tắt → Bật lại → giữ tiêu đề (D-112)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 544e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_98 202612032045» sau dọn (đọc lại OData)

### HKG_GME_125 — Kiểu văn bản (Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 554e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_125 202612032045» sau dọn (đọc lại OData)

### HKG_GME_126 — Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 554e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_126 202612032045» sau dọn (đọc lại OData)

### HKG_GME_127 — In đậm / nghiêng / gạch chân (nút và Ctrl+B / I / U)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 564e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_127 202612032045» sau dọn (đọc lại OData)

### HKG_GME_129 — Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 574e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_129 202612032045» sau dọn (đọc lại OData)

### HKG_GME_132 — Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_132 202612032045: 409 {"error":{"code":null,"message":"Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và th

### HKG_GME_131 — Đánh số: theo số / theo chữ, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_131 202612032045: 409 {"error":{"code":null,"message":"Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và th

### HKG_GME_135 — Gắn liên kết: popup, chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: page.evaluate: Execution context was destroyed, most likely because of a navigation

### HKG_GME_130 — Đánh dấu đầu dòng: bảng kiểu, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Target page, context or browser has been closed
- Bằng chứng: evidence/HKG_GME_130/HKG_GME_130__loi.png
