# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T12:25:47.506Z → 2026-12-03T12:32:22.807Z

- Run ID: 202612031925 | Môi trường: stag
- Tiến độ: 5 case · PASS 2 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_36 — Tên ký tự đặc biệt giữ nguyên văn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Bảng lần1 literal=true; Lưu «»; mở lại literal=false «»; tệp tải «».
- Bằng chứng: evidence/HKG_GME_36/HKG_GME_36__sau-doi-ten.png · evidence/HKG_GME_36/HKG_GME_36__mo-lai.png · evidence/HKG_GME_36/HKG_GME_36__tai-xuong.png
- Dọn: phiên 0c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_36 202612031925» sau dọn (đọc lại OData)

## PASS
### HKG_GME_32 — Hai giấy mời liên tiếp; editor lần 2 trống nội dung lần 1
- Priority: P2
- Thực tế: Bảng 2; A=true B=true; lần 2 còn chữ A=false; B how=popup-confirm.
- Bằng chứng: evidence/HKG_GME_32/HKG_GME_32__sau-A.png · evidence/HKG_GME_32/HKG_GME_32__editor-lan-2.png · evidence/HKG_GME_32/HKG_GME_32__hai-dong.png
- Dọn: phiên 0b4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_32 202612031925» sau dọn (đọc lại OData)

### HKG_GME_35 — Tên toàn khoảng trắng → chặn như trống
- Priority: P2
- Thực tế: Popup tên=3 spaces how=popup-confirm; blocked=true popStill=true; toast/err«Tên giấy mời không được để trống Tên giấy mời không được để trống Tên giấy mời không được để trống»; bảng 0; blankSaved=false.
- Bằng chứng: evidence/HKG_GME_35/HKG_GME_35__ten-trang.png
- Dọn: phiên 0c4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_35 202612031925» sau dọn (đọc lại OData)
