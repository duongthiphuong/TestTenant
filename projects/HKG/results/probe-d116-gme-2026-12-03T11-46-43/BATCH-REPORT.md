# Báo cáo kiểm thử — HKG wave 6 (probe-d116-gme)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T11:46:43.753Z → 2026-12-03T11:47:58.475Z

- Run ID: 202612031846 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

## BLOCKED
### HKG_GME_139 — Tìm và thay thế, Tìm kiếm, In
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên e74d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_139 202612031846» sau dọn (đọc lại OData)

### HKG_GME_140 — Mã HTML: chuyển chế độ HTML, nhập thẻ → định dạng tương ứng
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_140 202612031846: 409 {"error":{"code":null,"message":"Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và th
