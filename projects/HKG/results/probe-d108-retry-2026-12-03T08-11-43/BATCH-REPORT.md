# Báo cáo kiểm thử — HKG wave 6 (probe-d108-retry)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T08:11:43.279Z → 2026-12-03T08:17:36.353Z

- Run ID: 202612031511 | Môi trường: stag
- Tiến độ: 7 case · PASS 1 · FAIL 5 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_02 — Form Thêm mới / Sửa Bản nháp / Sửa Công bố: có khối Giấy mời / Email
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: D-108: Thêm mới gm=true em=true · Lưu nháp toast «không» · Sửa nháp gm=false em=false · Sửa CB gm=true em=false
- Bằng chứng: evidence/HKG_GME_02/HKG_GME_02__them-moi.png · evidence/HKG_GME_02/HKG_GME_02__sua-cb.png
- Dọn: phiên 234d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_02_CB 202612031511» sau dọn (đọc lại OData)

### HKG_GME_14 — Tạo mới giấy mời → trình soạn đủ công cụ · Lưu/Hủy
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: khớp 1/5; Lưu=true; Hủy=true; nhãn=[Tạo mới từ biểu mẫu · Chọn từ thư viện tài liệu · Chọn từ thư viện tài liệu · Thông tin · Mở · Chọn mẫu · Thêm trường · Cập nhật thông tin · Lưu · Xuất · Xuất PDF · Hoàn tác · Làm lại · Hình ảnh · Bảng · Liên kết · Dấu trang · Mục<div class="e-de-text-wrap"> lục</div> · Tìm · Ẩn khung thuộc tính]
- Bằng chứng: evidence/HKG_GME_14/HKG_GME_14__trinh-soan.png
- Dọn: phiên 234d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_14 202612031511» sau dọn (đọc lại OData)

### HKG_GME_15 — Nhãn công cụ EN · Xuất / Xuất PDF
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: EN 0/6; Xuất=true; [Tạo mới từ biểu mẫu · Chọn từ thư viện tài liệu · Chọn từ thư viện tài liệu · Thông tin · Mở · Chọn mẫu · Thêm trường · Cập nhật thông tin · Lưu · Xuất · Xuất PDF · Hoàn tác · Làm lại · Hình ảnh · Bảng · Liên kết · Dấu trang · Mục<div class="e-de-text-wrap"> lục</div>]
- Bằng chứng: evidence/HKG_GME_15/HKG_GME_15__nhan-en.png
- Dọn: phiên 244d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_15 202612031511» sau dọn (đọc lại OData)

### HKG_GME_18 — Undo / Redo
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Undo=false; Redo=false
- Bằng chứng: evidence/HKG_GME_18/HKG_GME_18__sau-undo.png · evidence/HKG_GME_18/HKG_GME_18__sau-redo.png
- Dọn: phiên 244d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_18 202612031511» sau dọn (đọc lại OData)

### HKG_PLP_57b — Hủy phiên khi phiếu đang chạy → Đi đến màn phiếu
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: warn=false; nav=false; surveyStatus=Processing; dlg «Hủy phiên họp QA-AUTOTEST PLP_57b 202612031511 Lý do hủy * Gửi Hủy»; url=https://imeeting.ddns.net/admin/meetings/254d253a-6c67-dd3f-03b0-5159d3727404/config
- Bằng chứng: evidence/HKG_PLP_57b/HKG_PLP_57b__sau-gan.png · evidence/HKG_PLP_57b/HKG_PLP_57b__sau-chay.png · evidence/HKG_PLP_57b/HKG_PLP_57b__canh-bao.png · evidence/HKG_PLP_57b/HKG_PLP_57b__sau-huong.png
- Dọn: phiên 254d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST PLP_57b 202612031511» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_17 — Open .pdf không nạp vào soạn
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không Open+.pdf. toast «» still=true
- Bằng chứng: evidence/HKG_GME_17/HKG_GME_17__sau-open-pdf.png
- Dọn: phiên 244d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_17 202612031511» sau dọn (đọc lại OData)

## PASS
### HKG_GME_04 — chu_tri mở được form Sửa và thấy khối Giấy mời
- Priority: P2
- Thực tế: chu_tri Sửa=true; khối Giấy mời=true
- Bằng chứng: evidence/HKG_GME_04/HKG_GME_04__form-chu-tri.png
- Dọn: phiên 234d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_04 202612031511» sau dọn (đọc lại OData)
