# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T12:50:04.899Z → 2026-12-03T13:01:40.149Z

- Run ID: 202612031950 | Môi trường: stag
- Tiến độ: 4 case · PASS 0 · FAIL 3 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_41 — Trình soạn sửa: công cụ như tạo mới
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Undo=true Redo=true; Image=input; Table=dialog; Link=dialog; Xuất=false PDF=false
- Bằng chứng: evidence/HKG_GME_41/HKG_GME_41__trinh-sua.png · evidence/HKG_GME_41/HKG_GME_41__image.png · evidence/HKG_GME_41/HKG_GME_41__table.png · evidence/HKG_GME_41/HKG_GME_41__export.png
- Dọn: phiên 214e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_41 202612031950» sau dọn (đọc lại OData)

### HKG_GME_47 — Rename: Cancel giữ cũ; confirm+Lưu phiên giữ mới
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Cancel giữ cũ=false (FEATURE: pencil không mở ô nhập (inline/popup)); confirm có DOI=false; Lưu«Cập nhật phiên họp thành công»; mở lại DOI=false; xml còn GM=true.
- Bằng chứng: evidence/HKG_GME_47/HKG_GME_47__sau-cancel-rename.png · evidence/HKG_GME_47/HKG_GME_47__sau-confirm-rename.png · evidence/HKG_GME_47/HKG_GME_47__mo-lai.png
- Dọn: phiên 284e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_47 202612031950» sau dọn (đọc lại OData)

### HKG_GME_48 — Sửa tên trống / toàn spaces → chặn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Trống blocked=false; spaces blocked=false; « | »; blankSaved=false.
- Bằng chứng: evidence/HKG_GME_48/HKG_GME_48__ten-trong.png · evidence/HKG_GME_48/HKG_GME_48__ten-spaces.png
- Dọn: phiên 2a4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_48 202612031950» sau dọn (đọc lại OData)
