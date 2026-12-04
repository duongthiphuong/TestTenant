# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T12:21:16.995Z → 2026-12-03T12:25:26.639Z

- Run ID: 202612031921 | Môi trường: stag
- Tiến độ: 5 case · PASS 2 · FAIL 1 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_32 — Hai giấy mời liên tiếp; editor lần 2 trống nội dung lần 1
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Bảng 1; A=true B=false; lần 2 còn chữ A=false.
- Bằng chứng: evidence/HKG_GME_32/HKG_GME_32__sau-A.png · evidence/HKG_GME_32/HKG_GME_32__editor-lan-2.png · evidence/HKG_GME_32/HKG_GME_32__hai-dong.png
- Dọn: phiên 074e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_32 202612031921» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_35 — Tên toàn khoảng trắng → chặn như trống
- Priority: P2 · blockedCause: FEATURE
- Thực tế: FEATURE: bút chì không mở ô nhập inline
- Dọn: phiên 094e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_35 202612031921» sau dọn (đọc lại OData)

## PASS
### HKG_GME_33 — Double confirm popup tên → chỉ 1 dòng
- Priority: P2
- Thực tế: Double confirm popup tên how=popup-confirm. Bảng 1 [QA-AUTOTEST GME_33 202612031921 GM DOCX · Tải lên].
- Bằng chứng: evidence/HKG_GME_33/HKG_GME_33__sau-double-confirm.png
- Dọn: phiên 094e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_33 202612031921» sau dọn (đọc lại OData)

### HKG_GME_37 — Tên có khoảng trắng đầu/cuối → cắt (D-111)
- Priority: P2
- Thực tế: Popup tên «  …GM  » how=popup-confirm; cell«QA-AUTOTEST GME_37 202612031921 GM DOCX · Tải lên»; trimmed=true keptSpaces=false; rows=1. Giữ space → FAIL (D-111).
- Bằng chứng: evidence/HKG_GME_37/HKG_GME_37__sau-trim.png
- Dọn: phiên 0a4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_37 202612031921» sau dọn (đọc lại OData)
