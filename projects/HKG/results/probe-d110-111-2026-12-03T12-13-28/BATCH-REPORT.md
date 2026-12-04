# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T12:13:28.693Z → 2026-12-03T12:20:23.807Z

- Run ID: 202612031913 | Môi trường: stag
- Tiến độ: 9 case · PASS 1 · FAIL 0 · BLOCKED 7 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_32 — Hai giấy mời liên tiếp; editor lần 2 trống nội dung lần 1
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không tạo A: không Lưu được trình soạn
- Dọn: phiên 024e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_32 202612031913» sau dọn (đọc lại OData)

### HKG_GME_33 — Double Lưu / double ✓ → chỉ 1 dòng (UI bút chì)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Double Lưu TS sau pickBm vẫn 0 dòng. bm=«Chọn Phiên họp Thường kỳ UBND BM_GiayMoi_Hop_BanChiDao_CCHC».
- Bằng chứng: evidence/HKG_GME_33/HKG_GME_33__sau-double-luu.png
- Dọn: phiên 024e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_33 202612031913» sau dọn (đọc lại OData)

### HKG_GME_35 — Tên toàn khoảng trắng → chặn như trống
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không tạo dòng: không Lưu được trình soạn
- Dọn: phiên 034e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_35 202612031913» sau dọn (đọc lại OData)

### HKG_GME_36 — Tên ký tự đặc biệt giữ nguyên văn
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không Lưu trình soạn.
- Dọn: phiên 034e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_36 202612031913» sau dọn (đọc lại OData)

### HKG_GME_37 — Tên có khoảng trắng đầu/cuối → cắt (D-111)
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không Lưu trình soạn.
- Dọn: phiên 044e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_37 202612031913» sau dọn (đọc lại OData)

### HKG_GME_38 — Tên trùng trong phiên → ghi nhận
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không tạo lần 1: không Lưu được trình soạn
- Dọn: phiên 054e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_38 202612031913» sau dọn (đọc lại OData)

### HKG_GME_39 — Tên 256 và 1000 ký tự → ghi nhận
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không Lưu trình soạn.
- Dọn: phiên 054e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_39 202612031913» sau dọn (đọc lại OData)

## PASS
### HKG_GME_19 — Image PNG + Table 3×4 trong trình soạn
- Priority: P2
- Thực tế: Image PNG ok (input); Table 3×4 ok (dialog); đã gõ ô; Hủy TS.
- Bằng chứng: evidence/HKG_GME_19/HKG_GME_19__sau-image.png · evidence/HKG_GME_19/HKG_GME_19__sau-table.png
- Dọn: phiên 004e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_19 202612031913» sau dọn (đọc lại OData)
