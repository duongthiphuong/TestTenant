# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T11:57:33.228Z → 2026-12-03T11:58:21.641Z

- Run ID: 202612031857 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_49 — Sửa tên rồi «Đóng» form phiên không Lưu → tên cũ (D-112)
- Priority: P3 · blockedCause: TOOL
- Thực tế: Lưu GM không toast thành công: «|». rows=QA-AUTOTEST GME_49 202612031857 GM.docx DOCX · 1 B · Tải lên
- Bằng chứng: evidence/HKG_GME_49/HKG_GME_49__sau-upload.png · evidence/HKG_GME_49/HKG_GME_49__sau-luu.png
- Dọn: phiên f14d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_49 202612031857» sau dọn (đọc lại OData)
