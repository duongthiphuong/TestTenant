# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T12:12:59.686Z → 2026-12-03T12:16:07.440Z

- Run ID: 202612031912 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_GME_49 — Sửa tên rồi «Đóng» form phiên không Lưu → tên cũ (D-112)
- Priority: P3
- Thực tế: Lưu lần 1 «Cập nhật phiên họp thành công»; rename ok=true; Đóng ask «»; mở lại dòng: [QA-AUTOTEST GME_49 202612031912 GM.docx DOCX · 1 B · Tải lên] — giữ tên cũ=true, hiện tên mới=false (D-112: tên mới = FAIL).
- Bằng chứng: evidence/HKG_GME_49/HKG_GME_49__sau-upload.png · evidence/HKG_GME_49/HKG_GME_49__sau-luu.png · evidence/HKG_GME_49/HKG_GME_49__buoc6-doi-ten.png · evidence/HKG_GME_49/HKG_GME_49__buoc8-mo-lai.png
- Dọn: phiên ff4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_49 202612031912» sau dọn (đọc lại OData)
