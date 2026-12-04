# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T12:50:03.524Z → 2026-12-03T13:16:33.543Z

- Run ID: 202612031950 | Môi trường: stag
- Tiến độ: 20 case · PASS 11 · FAIL 4 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_36 — Tên ký tự đặc biệt giữ nguyên văn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Bảng lần1 literal=true; Lưu toast«|»; mở lại literal=false n=0 «»; tệp«».
- Bằng chứng: evidence/HKG_GME_36/HKG_GME_36__sau-doi-ten.png · evidence/HKG_GME_36/HKG_GME_36__sau-luu-phien.png · evidence/HKG_GME_36/HKG_GME_36__mo-lai.png · evidence/HKG_GME_36/HKG_GME_36__tai-xuong.png
- Dọn: phiên 294e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_36 202612031950» sau dọn (đọc lại OData)

### HKG_GME_41 — Trình soạn sửa: công cụ như tạo mới
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Undo=true Redo=true; Image=input; Table=dialog; Link=dialog; Xuất=false PDF=false
- Bằng chứng: evidence/HKG_GME_41/HKG_GME_41__trinh-sua.png · evidence/HKG_GME_41/HKG_GME_41__image.png · evidence/HKG_GME_41/HKG_GME_41__table.png · evidence/HKG_GME_41/HKG_GME_41__export.png
- Dọn: phiên 2d4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_41 202612031950» sau dọn (đọc lại OData)

### HKG_GME_47 — Rename: Cancel giữ cũ; confirm+Lưu phiên giữ mới
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Cancel giữ cũ=false (FEATURE: pencil không mở ô nhập (inline/popup)); confirm có DOI=false; Lưu«Cập nhật phiên họp thành công»; mở lại DOI=false; xml còn GM=true.
- Bằng chứng: evidence/HKG_GME_47/HKG_GME_47__sau-cancel-rename.png · evidence/HKG_GME_47/HKG_GME_47__sau-confirm-rename.png · evidence/HKG_GME_47/HKG_GME_47__mo-lai.png
- Dọn: phiên 354e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_47 202612031950» sau dọn (đọc lại OData)

### HKG_GME_48 — Sửa tên trống / toàn spaces → chặn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Trống blocked=false; spaces blocked=false; « | »; blankSaved=false.
- Bằng chứng: evidence/HKG_GME_48/HKG_GME_48__ten-trong.png · evidence/HKG_GME_48/HKG_GME_48__ten-spaces.png
- Dọn: phiên 384e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_48 202612031950» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_20 — Link trên chữ + Ctrl+click mở URL
- Priority: P2 · blockedCause: TOOL
- Thực tế: Đã chèn link (dialog); Ctrl+click trên canvas Syncfusion không mở tab trong Edge headless — không Pass giả phần mở URL.
- Bằng chứng: evidence/HKG_GME_20/HKG_GME_20__sau-link.png · evidence/HKG_GME_20/HKG_GME_20__sau-ctrl-click.png
- Dọn: phiên 234e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_20 202612031950» sau dọn (đọc lại OData)

## PASS
### HKG_GME_19 — Image PNG + Table 3×4 trong trình soạn
- Priority: P2
- Thực tế: Image PNG ok (input); Table 3×4 ok (dialog); đã gõ ô; Hủy TS.
- Bằng chứng: evidence/HKG_GME_19/HKG_GME_19__sau-image.png · evidence/HKG_GME_19/HKG_GME_19__sau-table.png
- Dọn: phiên 214e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_19 202612031950» sau dọn (đọc lại OData)

### HKG_GME_21 — Xuất Word + Xuất PDF có nội dung đã gõ
- Priority: P2
- Thực tế: Word «Giấy mời.docx» 3285B marker=true; PDF «giay-moi.pdf» 18181B.
- Bằng chứng: evidence/HKG_GME_21/HKG_GME_21__sau-xuat-word.png · evidence/HKG_GME_21/HKG_GME_21__sau-xuat-pdf.png
- Dọn: phiên 244e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_21 202612031950» sau dọn (đọc lại OData)

### HKG_GME_22 — Bookmark · TOC · Find dùng được (nhãn EN=SPEC_MM)
- Priority: P3
- Thực tế: Dùng được 3/3 (nhãn EN/VI SPEC_MM, không chấm nhãn). bookmark:click=true,dlgΔ=2; toc:click=true,dlgΔ=0; find:click=true,dlgΔ=0
- Bằng chứng: evidence/HKG_GME_22/HKG_GME_22__bookmark.png · evidence/HKG_GME_22/HKG_GME_22__toc.png · evidence/HKG_GME_22/HKG_GME_22__find.png
- Dọn: phiên 244e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_22 202612031950» sau dọn (đọc lại OData)

### HKG_GME_26 — Hủy confirm cập nhật biểu mẫu → giữ nội dung
- Priority: P2
- Thực tế: BM=«Chọn Phiên họp Thường kỳ UBND BM_GiayMoi_Hop_BanChiDao_CCHC»; Hủy popup; Xuất còn marker GIU=true (6537B).
- Bằng chứng: evidence/HKG_GME_26/HKG_GME_26__popup-xac-nhan.png · evidence/HKG_GME_26/HKG_GME_26__sau-huy-popup.png
- Dọn: phiên 254e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_26 202612031950» sau dọn (đọc lại OData)

### HKG_GME_30 — Hủy trình soạn sau khi gõ → không thêm dòng
- Priority: P2
- Thực tế: Trước 0; sau Hủy 0 dòng.
- Bằng chứng: evidence/HKG_GME_30/HKG_GME_30__sau-huy.png
- Dọn: phiên 264e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_30 202612031950» sau dọn (đọc lại OData)

### HKG_GME_32 — Hai giấy mời liên tiếp; editor lần 2 trống nội dung lần 1
- Priority: P2
- Thực tế: Bảng 2; A=true B=true; lần 2 còn chữ A=false; B how=popup-confirm.
- Bằng chứng: evidence/HKG_GME_32/HKG_GME_32__sau-A.png · evidence/HKG_GME_32/HKG_GME_32__editor-lan-2.png · evidence/HKG_GME_32/HKG_GME_32__hai-dong.png
- Dọn: phiên 274e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_32 202612031950» sau dọn (đọc lại OData)

### HKG_GME_33 — Double confirm popup tên → chỉ 1 dòng
- Priority: P2
- Thực tế: Double confirm popup tên how=popup-confirm. Bảng 1 [QA-AUTOTEST GME_33 202612031950 GM DOCX · Tải lên].
- Bằng chứng: evidence/HKG_GME_33/HKG_GME_33__sau-double-confirm.png
- Dọn: phiên 284e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_33 202612031950» sau dọn (đọc lại OData)

### HKG_GME_35 — Tên toàn khoảng trắng → chặn như trống
- Priority: P2
- Thực tế: Popup tên=3 spaces how=popup-confirm; blocked=true popStill=true; toast/err«Tên giấy mời không được để trống Tên giấy mời không được để trống Tên giấy mời không được để trống»; bảng 0; blankSaved=false.
- Bằng chứng: evidence/HKG_GME_35/HKG_GME_35__ten-trang.png
- Dọn: phiên 284e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_35 202612031950» sau dọn (đọc lại OData)

### HKG_GME_37 — Tên có khoảng trắng đầu/cuối → cắt (D-111)
- Priority: P2
- Thực tế: Popup tên «  …GM  » how=popup-confirm; cell«QA-AUTOTEST GME_37 202612031950 GM DOCX · Tải lên»; trimmed=true keptSpaces=false; rows=1. Giữ space → FAIL (D-111).
- Bằng chứng: evidence/HKG_GME_37/HKG_GME_37__sau-trim.png
- Dọn: phiên 2b4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_37 202612031950» sau dọn (đọc lại OData)

### HKG_GME_43 — Sửa: Mở biểu mẫu + Cập nhật thông tin → nội dung BM mới
- Priority: P2
- Thực tế: BM=«Chọn Phiên họp Thường kỳ UBND BM_GiayMoi_Hop_BanChiDao_CCHC»; sau cập nhật Xuất còn chữ GM cũ=false (6505B). Trường ngoài 5: Observed (Q-HKG-220).
- Bằng chứng: evidence/HKG_GME_43/HKG_GME_43__sau-bm.png · evidence/HKG_GME_43/HKG_GME_43__xac-nhan.png · evidence/HKG_GME_43/HKG_GME_43__sau-cap-nhat.png
- Dọn: phiên 314e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_43 202612031950» sau dọn (đọc lại OData)

### HKG_GME_44 — Sửa rồi Hủy → nội dung không đổi
- Priority: P2
- Thực tế: Sau Hủy: xml có HUY QA=false; Xem text có=false; xmlLen=235.
- Bằng chứng: evidence/HKG_GME_44/HKG_GME_44__sau-huy.png · evidence/HKG_GME_44/HKG_GME_44__xem.png
- Dọn: phiên 314e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_44 202612031950» sau dọn (đọc lại OData)
