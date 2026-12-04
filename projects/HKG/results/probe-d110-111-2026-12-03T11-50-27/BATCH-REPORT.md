# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T11:50:27.356Z → 2026-12-03T12:04:36.947Z

- Run ID: 202612031850 | Môi trường: stag
- Tiến độ: 20 case · PASS 4 · FAIL 2 · BLOCKED 14 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

Ngắt mạch BLOCKED TOOL

## FAIL
### HKG_GME_19 — Image PNG + Table 3×4 trong trình soạn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Image PNG ok (input); Table 3×4 ok (dialog); đã gõ ô; Hủy TS.
- Bằng chứng: evidence/HKG_GME_19/HKG_GME_19__sau-image.png · evidence/HKG_GME_19/HKG_GME_19__sau-table.png
- Dọn: phiên ea4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_19 202612031850» sau dọn (đọc lại OData)

### HKG_GME_33 — Double Lưu / double ✓ → chỉ 1 dòng (UI bút chì)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: UI không popup tên — double Lưu TS + double ✓. Bảng 0 [].
- Bằng chứng: evidence/HKG_GME_33/HKG_GME_33__sau-double-luu.png · evidence/HKG_GME_33/HKG_GME_33__sau-doi.png
- Dọn: phiên f14d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_33 202612031850» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_20 — Link trên chữ + Ctrl+click mở URL
- Priority: P2 · blockedCause: TOOL
- Thực tế: Đã chèn link (dialog); Ctrl+click trên canvas Syncfusion không mở tab trong Edge headless — không Pass giả phần mở URL.
- Bằng chứng: evidence/HKG_GME_20/HKG_GME_20__sau-link.png · evidence/HKG_GME_20/HKG_GME_20__sau-ctrl-click.png
- Dọn: phiên ec4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_20 202612031850» sau dọn (đọc lại OData)

### HKG_GME_31 — Đóng bước đặt tên (Hủy/X/Esc) — ghi nhận (UI bút chì)
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Sau Lưu TS không popup tên và không có dòng — không đo Hủy/Esc.
- Bằng chứng: evidence/HKG_GME_31/HKG_GME_31__sau-luu-ts.png
- Dọn: phiên f04d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_31 202612031850» sau dọn (đọc lại OData)

### HKG_GME_32 — Hai giấy mời liên tiếp; editor lần 2 trống nội dung lần 1
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không tạo A: không Lưu được trình soạn
- Dọn: phiên f04d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_32 202612031850» sau dọn (đọc lại OData)

### HKG_GME_35 — Tên toàn khoảng trắng → chặn như trống
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không tạo dòng: không Lưu được trình soạn
- Dọn: phiên f14d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_35 202612031850» sau dọn (đọc lại OData)

### HKG_GME_36 — Tên ký tự đặc biệt giữ nguyên văn
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không Lưu trình soạn.
- Dọn: phiên f24d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_36 202612031850» sau dọn (đọc lại OData)

### HKG_GME_37 — Tên có khoảng trắng đầu/cuối → cắt (D-111)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không Lưu trình soạn.
- Dọn: phiên f24d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_37 202612031850» sau dọn (đọc lại OData)

### HKG_GME_38 — Tên trùng trong phiên → ghi nhận
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không tạo lần 1: không Lưu được trình soạn
- Dọn: phiên f34d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_38 202612031850» sau dọn (đọc lại OData)

### HKG_GME_39 — Tên 256 và 1000 ký tự → ghi nhận
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không Lưu trình soạn.
- Dọn: phiên f34d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_39 202612031850» sau dọn (đọc lại OData)

### HKG_GME_41 — Trình soạn sửa: công cụ như tạo mới
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Timeout 20000ms exceeded.
- Bằng chứng: evidence/HKG_GME_41/HKG_GME_41__loi.png

### HKG_GME_43 — Sửa: Mở biểu mẫu + Cập nhật thông tin → nội dung BM mới
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_43 202612031850: 0 "FETCH_ERR Failed to fetch"

### HKG_GME_44 — Sửa rồi Hủy → nội dung không đổi
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_44 202612031850: 0 "FETCH_ERR Failed to fetch"

### HKG_GME_45 — Lưu TS rồi Đóng phiên không Lưu → ghi nhận
- Priority: P3 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_45 202612031850: 0 "FETCH_ERR Failed to fetch"

### HKG_GME_47 — Rename: Cancel giữ cũ; confirm+Lưu phiên giữ mới
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_47 202612031850: 0 "FETCH_ERR Failed to fetch"

### HKG_GME_48 — Sửa tên trống / toàn spaces → chặn
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_48 202612031850: 0 "FETCH_ERR Failed to fetch"

## PASS
### HKG_GME_21 — Xuất Word + Xuất PDF có nội dung đã gõ
- Priority: P2
- Thực tế: Word «Giấy mời.docx» 3284B marker=true; PDF «giay-moi.pdf» 18194B.
- Bằng chứng: evidence/HKG_GME_21/HKG_GME_21__sau-xuat-word.png · evidence/HKG_GME_21/HKG_GME_21__sau-xuat-pdf.png
- Dọn: phiên ed4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_21 202612031850» sau dọn (đọc lại OData)

### HKG_GME_22 — Bookmark · TOC · Find dùng được (nhãn EN=SPEC_MM)
- Priority: P3
- Thực tế: Dùng được 3/3 (nhãn EN/VI SPEC_MM, không chấm nhãn). bookmark:click=true,dlgΔ=2; toc:click=true,dlgΔ=0; find:click=true,dlgΔ=0
- Bằng chứng: evidence/HKG_GME_22/HKG_GME_22__bookmark.png · evidence/HKG_GME_22/HKG_GME_22__toc.png · evidence/HKG_GME_22/HKG_GME_22__find.png
- Dọn: phiên ee4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_22 202612031850» sau dọn (đọc lại OData)

### HKG_GME_26 — Hủy confirm cập nhật biểu mẫu → giữ nội dung
- Priority: P2
- Thực tế: BM=«Chọn Phiên họp Thường kỳ UBND BM_GiayMoi_Hop_BanChiDao_CCHC»; Hủy popup; Xuất còn marker GIU=true (6537B).
- Bằng chứng: evidence/HKG_GME_26/HKG_GME_26__popup-xac-nhan.png · evidence/HKG_GME_26/HKG_GME_26__sau-huy-popup.png
- Dọn: phiên ee4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_26 202612031850» sau dọn (đọc lại OData)

### HKG_GME_30 — Hủy trình soạn sau khi gõ → không thêm dòng
- Priority: P2
- Thực tế: Trước 0; sau Hủy 0 dòng.
- Bằng chứng: evidence/HKG_GME_30/HKG_GME_30__sau-huy.png
- Dọn: phiên ef4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_30 202612031850» sau dọn (đọc lại OData)
