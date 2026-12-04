# Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T12:32:35.364Z → 2026-12-03T12:43:51.337Z

- Run ID: 202612031932 | Môi trường: stag
- Tiến độ: 7 case · PASS 2 · FAIL 3 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_36 — Tên ký tự đặc biệt giữ nguyên văn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Tên special hiện literal=true «QA-AUTOTEST GME_36 202612031932 Giấy mời số 01/2026 — (Đợt 2) & ‘họp’ DOCX · Tải lên» nhưng Lưu phiên không toast thành công «|».
- Bằng chứng: evidence/HKG_GME_36/HKG_GME_36__sau-doi-ten.png · evidence/HKG_GME_36/HKG_GME_36__sau-luu-phien.png
- Dọn: phiên 114e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_36 202612031932» sau dọn (đọc lại OData)

### HKG_GME_47 — Rename: Cancel giữ cũ; confirm+Lưu phiên giữ mới
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Cancel giữ cũ=false (FEATURE: bút chì không mở ô nhập inline); confirm có DOI=false; Lưu«»; mở lại DOI=false; xml còn GM=false.
- Bằng chứng: evidence/HKG_GME_47/HKG_GME_47__sau-cancel-rename.png · evidence/HKG_GME_47/HKG_GME_47__sau-confirm-rename.png · evidence/HKG_GME_47/HKG_GME_47__mo-lai.png
- Dọn: phiên 184e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_47 202612031932» sau dọn (đọc lại OData)

### HKG_GME_48 — Sửa tên trống / toàn spaces → chặn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Trống blocked=false; spaces blocked=false; « | »; blankSaved=false.
- Bằng chứng: evidence/HKG_GME_48/HKG_GME_48__ten-trong.png · evidence/HKG_GME_48/HKG_GME_48__ten-spaces.png
- Dọn: phiên 1a4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_48 202612031932» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_41 — Trình soạn sửa: công cụ như tạo mới
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_41/HKG_GME_41__loi.png
- Dọn: phiên 134e253a: deletes:403→cancel:409→deletes:403→deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_41 202612031932» sau dọn (đọc lại OData)

### HKG_GME_45 — Lưu TS rồi Đóng phiên không Lưu → ghi nhận
- Priority: P3 · blockedCause: TOOL
- Thực tế: không thấy dòng
- Dọn: phiên 164e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_45 202612031932» sau dọn (đọc lại OData)

## PASS
### HKG_GME_43 — Sửa: Mở biểu mẫu + Cập nhật thông tin → nội dung BM mới
- Priority: P2
- Thực tế: BM=«Chọn Phiên họp Thường kỳ UBND BM_GiayMoi_Hop_BanChiDao_CCHC»; sau cập nhật Xuất còn chữ GM cũ=false (6505B). Trường ngoài 5: Observed (Q-HKG-220).
- Bằng chứng: evidence/HKG_GME_43/HKG_GME_43__sau-bm.png · evidence/HKG_GME_43/HKG_GME_43__xac-nhan.png · evidence/HKG_GME_43/HKG_GME_43__sau-cap-nhat.png
- Dọn: phiên 144e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_43 202612031932» sau dọn (đọc lại OData)

### HKG_GME_44 — Sửa rồi Hủy → nội dung không đổi
- Priority: P2
- Thực tế: Sau Hủy: xml có HUY QA=false; Xem text có=false; xmlLen=235.
- Bằng chứng: evidence/HKG_GME_44/HKG_GME_44__sau-huy.png · evidence/HKG_GME_44/HKG_GME_44__xem.png
- Dọn: phiên 154e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_44 202612031932» sau dọn (đọc lại OData)
