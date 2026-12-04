# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T11:54:30.528Z → 2026-12-03T11:56:44.694Z

- Run ID: 202612031854 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_49 — Sửa tên rồi «Đóng» form phiên không Lưu → tên cũ (D-112)
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Lưu lần 1 «»; rename ok=false (không thấy bút chì); Đóng ask «»; mở lại dòng: [] — giữ tên cũ=false, hiện tên mới=false (D-112: tên mới = FAIL).
- Bằng chứng: evidence/HKG_GME_49/HKG_GME_49__sau-upload.png · evidence/HKG_GME_49/HKG_GME_49__buoc6-doi-ten.png · evidence/HKG_GME_49/HKG_GME_49__buoc8-mo-lai.png
- Dọn: phiên ee4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_49 202612031854» sau dọn (đọc lại OData)
