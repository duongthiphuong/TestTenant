# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T13:16:24.636Z → 2026-12-03T13:18:58.849Z

- Run ID: 202612032016 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 1 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_48 — Sửa tên trống / toàn spaces → chặn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: via renameRow: trống blocked=false; spaces blocked=false; « | »; blankSaved=false; rrEmpty=false.
- Bằng chứng: evidence/HKG_GME_48/HKG_GME_48__ten-trong.png · evidence/HKG_GME_48/HKG_GME_48__ten-spaces.png
- Dọn: phiên 3a4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_48 202612032016» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_47 — Rename: Cancel giữ cũ; confirm+Lưu phiên giữ mới
- Priority: P2 · blockedCause: FEATURE
- Thực tế: FEATURE: bút chì không mở ô nhập inline
- Dọn: phiên 394e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_47 202612032016» sau dọn (đọc lại OData)
