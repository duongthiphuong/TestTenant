# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T11:49:28.838Z → 2026-12-03T11:50:18.819Z

- Run ID: 202612031849 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_GME_30 — Hủy trình soạn sau khi gõ → không thêm dòng
- Priority: P2
- Thực tế: Trước 0; sau Hủy 0 dòng.
- Bằng chứng: evidence/HKG_GME_30/HKG_GME_30__sau-huy.png
- Dọn: phiên ea4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_30 202612031849» sau dọn (đọc lại OData)
