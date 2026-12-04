# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro
- Thời điểm: 2026-12-03T11:40:31.816Z → 2026-12-03T11:42:12.926Z

- Run ID: 202612031840 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_92 — Màn chờ: «Tải giấy mời» → tải đúng tệp, mở được
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot read properties of null (reading 'locator')
- Bằng chứng: evidence/HKG_GME_92/HKG_GME_92__loi.png
- Dọn: phiên e14d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_92 202612031840» sau dọn (đọc lại OData)

### HKG_GME_94 — chu_tri, thu_ky, ho_tro cũng thấy giấy mời ở màn chờ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot read properties of null (reading 'locator')
- Bằng chứng: evidence/HKG_GME_94/HKG_GME_94__loi.png
- Dọn: phiên e24d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_94 202612031840» sau dọn (đọc lại OData)
