# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T13:13:22.381Z → 2026-12-03T13:15:50.205Z

- Run ID: 202612032013 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_47 — Rename: Cancel giữ cũ; confirm+Lưu phiên giữ mới
- Priority: P2 · blockedCause: FEATURE
- Thực tế: FEATURE: không mở được ô sửa tên (tried dblclick-td0; aria=[]); libRename=true/; html«»
- Bằng chứng: evidence/HKG_GME_47/HKG_GME_47__truoc-rename.png
- Dọn: phiên 364e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_47 202612032013» sau dọn (đọc lại OData)
