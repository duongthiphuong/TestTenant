# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T13:07:49.613Z → 2026-12-03T13:09:26.420Z

- Run ID: 202612032007 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_75 — Xóa tệp gốc TV sau chọn → giấy mời phiên còn xem (D-112 / Q-HKG-145)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Thêm TV thất bại: toast «Vui lòng chọn thư mục cá nhân»; folder=«7 / trang»; opts=[7 / trang | 10 / trang | 20 / trang | 50 / trang | 100 / trang]
- Bằng chứng: evidence/HKG_GME_75/HKG_GME_75__them-tv.png
- Dọn: phiên 314e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_75 202612032007» sau dọn (đọc lại OData)

### HKG_GME_89 — Xóa GM phiên sau thêm TV → tệp TV còn (D-112 / Q-HKG-145)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Thêm TV thất bại: toast «Vui lòng chọn thư mục cá nhân»; folder=«7 / trang»; opts=[7 / trang | 10 / trang | 20 / trang | 50 / trang | 100 / trang]
- Bằng chứng: evidence/HKG_GME_89/HKG_GME_89__them-tv.png
- Dọn: phiên 324e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_89 202612032007» sau dọn (đọc lại OData)
