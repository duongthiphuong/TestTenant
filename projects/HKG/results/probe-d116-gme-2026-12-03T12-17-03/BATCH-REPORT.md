# Báo cáo kiểm thử — HKG wave 6 (probe-d116-gme)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T12:17:03.603Z → 2026-12-03T12:25:31.887Z

- Run ID: 202612031917 | Môi trường: stag
- Tiến độ: 10 case · PASS 0 · FAIL 1 · BLOCKED 6 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: —

Ngắt mạch BLOCKED TOOL

## FAIL
### HKG_GME_147 — Sao chép phiên có giấy mời → bản sao có giấy mời
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Lưu GM nguồn toast=«»; Sao chép toast=«»; bản sao id=không; có GM trên bản sao=false (file «QA-AUTOTEST GME_147 202612031917 GM.docx»).
- Bằng chứng: evidence/HKG_GME_147/HKG_GME_147__sau-luu-gm.png · evidence/HKG_GME_147/HKG_GME_147__form-sao-chep.png
- Dọn: phiên 054e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_147 202612031917» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_139 — Tìm và thay thế, Tìm kiếm, In
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 034e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_139 202612031917» sau dọn (đọc lại OData)

### HKG_GME_140 — Mã HTML: chuyển chế độ HTML, nhập thẻ → định dạng tương ứng
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 044e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_140 202612031917» sau dọn (đọc lại OData)

### HKG_GME_141 — Nội dung email 5.000 ký tự tiếng Việt có xuống dòng → ghi nhận
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 044e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_141 202612031917» sau dọn (đọc lại OData)

### HKG_GME_152 — Chèn icon trong nội dung email: tại con trỏ và thay đoạn bôi đen
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 084e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_152 202612031917» sau dọn (đọc lại OData)

### HKG_GME_153 — Chọn mẫu → sửa nội dung → mở lại sidebar: mẫu bỏ chọn, nội dung sửa giữ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không bật được công tắc «Gửi Email».
- Dọn: phiên 094e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_153 202612031917» sau dọn (đọc lại OData)

### HKG_GME_154 — Xóa giấy mời rồi F5 trước Lưu → còn; tạo mới rồi F5 → không có
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không xóa tạm dòng A: không thấy dòng
- Bằng chứng: evidence/HKG_GME_154/HKG_GME_154__luu-a.png · evidence/HKG_GME_154/HKG_GME_154__xoa-a-tam.png
- Dọn: phiên 094e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_154 202612031917» sau dọn (đọc lại OData)
