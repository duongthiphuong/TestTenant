# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f5b803b · bundle app-JXy6TVHG.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-22T11:29:06.579Z → 2026-10-22T11:38:16.435Z

- Run ID: 202610221829 | Môi trường: stag
- Tiến độ: 9 case · PASS 0 · FAIL 0 · BLOCKED 9 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

Dừng vì cleanup chưa được xác minh.

## BLOCKED
### HKG_GME_98 — Bật → nhập tiêu đề → Tắt → Bật lại: ghi nhận giữ hay mất
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 8c75243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_98 202610221829» sau dọn (đọc lại OData)

### HKG_GME_125 — Kiểu văn bản (Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 8d75243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_125 202610221829» sau dọn (đọc lại OData)

### HKG_GME_126 — Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 8f75243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_126 202610221829» sau dọn (đọc lại OData)

### HKG_GME_127 — In đậm / nghiêng / gạch chân (nút và Ctrl+B / I / U)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 9175243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_127 202610221829» sau dọn (đọc lại OData)

### HKG_GME_129 — Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).
- Dọn: phiên 9275243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_129 202610221829» sau dọn (đọc lại OData)

### HKG_GME_131 — Đánh số: theo số / theo chữ, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_131 202610221829: 409 {"error":{"code":null,"message":"Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và th

### HKG_GME_132 — Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_132 202610221829: 409 {"error":{"code":null,"message":"Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và th

### HKG_GME_135 — Gắn liên kết: popup, chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: page.evaluate: Execution context was destroyed, most likely because of a navigation

### HKG_GME_130 — Đánh dấu đầu dòng: bảng kiểu, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).
- Dọn: CLEANUP_FAILED page.evaluate: Execution context was destroyed, most likely because of a navigation.
