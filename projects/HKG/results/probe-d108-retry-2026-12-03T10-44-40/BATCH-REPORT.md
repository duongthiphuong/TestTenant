# Báo cáo kiểm thử — HKG wave 6 (probe-d108-retry)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T10:44:40.153Z → 2026-12-03T10:47:00.887Z

- Run ID: 202612031744 | Môi trường: stag
- Tiến độ: 4 case · PASS 2 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_17 — Mở .pdf không nạp vào soạn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: opened=true/text+chooser; stillEditor=true; markerStill=false; toast «không»
- Bằng chứng: evidence/HKG_GME_17/HKG_GME_17__sau-open-pdf.png
- Dọn: phiên af4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_17 202612031744» sau dọn (đọc lại OData)

## PASS
### HKG_GME_14 — Tạo mới giấy mời → trình soạn đủ công cụ · Lưu/Hủy
- Priority: P2
- Thực tế: khớp 5/5 (Mở/Open=true; Hoàn tác/Undo=true; Làm lại/Redo=true; Image=true; Xuất=true); Lưu=true; Hủy=true; nhãn=[Quay lại · arrow-left · breadcrumb · right · admin · info-circle · unordered-list · folder · inbox · eye · ellipsis · file-text · QA-AUTOTEST U247_KEEP Loại · down · Clear · close-circle · calendar · QA-AUTOTEST U247_KEEP Phòng · down · Clear]
- Bằng chứng: evidence/HKG_GME_14/HKG_GME_14__trinh-soan.png
- Dọn: phiên ae4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_14 202612031744» sau dọn (đọc lại OData)

### HKG_GME_18 — Hoàn tác / Làm lại (Undo / Redo)
- Priority: P2
- Thực tế: Hoàn tác/Undo=true; Làm lại/Redo=true; sauUndo mất marker=true; sauRedo có lại=false
- Bằng chứng: evidence/HKG_GME_18/HKG_GME_18__sau-undo.png · evidence/HKG_GME_18/HKG_GME_18__sau-redo.png
- Dọn: phiên b04d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_18 202612031744» sau dọn (đọc lại OData)
