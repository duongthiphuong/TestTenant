# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-21T07:42:35.684Z → 2026-10-21T07:52:29.187Z

- Run ID: 202610211442 | Môi trường: stag
- Tiến độ: 10 case · PASS 7 · FAIL 2 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên 976f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2dup 202610211442 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2dup 202610211442 Phòng» · phòng QA-AUTOTEST SDC_P2rf 202610211442 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_35 202610211442 Phòng» · phòng QA-AUTOTEST SDC_P2jpg 202610211442 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2jpg 202610211442 Phòng»

## FAIL
### HKG_SDC_32 — Kinh độ gõ `abc` → spec «Vui lòng chỉ nhập số!»
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Gõ «abc» vào Kinh độ: ô giữ «»; chữ lỗi sau blur = false; bấm Lưu: form ĐÃ ĐÓNG, chữ lỗi sau Lưu = false, toast «Cập nhật phòng họp thành công»; đã lưu phòng = true; DB: longitude=null. Tên phòng sau case ĐÃ ĐỔI: «QA-AUTOTEST SDC_32 202610211442 Phòng».
- Bằng chứng: evidence/HKG_SDC_32/HKG_SDC_32__form-phong.png · evidence/HKG_SDC_32/HKG_SDC_32__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_35 — Vĩ độ gõ `abc` → spec «Vui lòng chỉ nhập số!»
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Gõ «abc» vào Vĩ độ: ô giữ «»; chữ lỗi sau blur = false; bấm Lưu: form ĐÃ ĐÓNG, chữ lỗi sau Lưu = false, toast «Cập nhật phòng họp thành công»; đã lưu phòng = true; DB: latitude=null. Tên phòng sau case ĐÃ ĐỔI: «QA-AUTOTEST SDC_35 202610211442 Phòng».
- Bằng chứng: evidence/HKG_SDC_35/HKG_SDC_35__form-phong.png · evidence/HKG_SDC_35/HKG_SDC_35__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

## BLOCKED
### HKG_SDC_29 — Thêm ảnh JPG cho phòng rồi mở lại popup chọn sơ đồ
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Không mở form sửa phòng.
- Dọn: phiên 9d6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

## PASS
### HKG_SDC_28 — Hủy / X ở form phòng từ popup → không tạo phòng, về popup chọn sơ đồ
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Hủy → form đóng, về popup chọn sơ đồ = true; X → đóng, về popup = true; phòng «…Nháp» tạo ra = 0. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_28/HKG_SDC_28__form-phong.png · evidence/HKG_SDC_28/HKG_SDC_28__sau-x.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_30 — Tên phòng để trống → «Tên phòng họp không được để trống», không lưu
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Sau để trống + blur: có chữ lỗi = true; bấm Lưu: form còn mở = true, chữ lỗi còn = true, toast «»; tên trong DB «QA-AUTOTEST SDC_P2rf 202610211442 Phòng». Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_30/HKG_SDC_30__form-phong.png · evidence/HKG_SDC_30/HKG_SDC_30__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_31 — Tên trùng phòng khác → «Tên phòng họp đã tồn tại!», không lưu
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Đặt tên trùng «QA-AUTOTEST SDC_P2dup 202610211442 Phòng» + Lưu: toast «Tên phòng họp đã tồn tại», chữ trong form «(không có chữ «đã tồn tại»)», form còn mở = true; số phòng mang tên đó = 1; tên phòng gốc trong DB «QA-AUTOTEST SDC_P2rf 202610211442 Phòng» (kỳ vọng spec «Tên phòng họp đã tồn tại!»). Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_31/HKG_SDC_31__form-phong.png · evidence/HKG_SDC_31/HKG_SDC_31__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_33 — Kinh độ `200` → báo -180…180 hoặc kẹp biên
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Gõ «200» vào Kinh độ: ô giữ «200»; chữ lỗi sau blur = true; bấm Lưu: form còn mở, chữ lỗi sau Lưu = true, toast «»; đã lưu phòng = false; DB: longitude=null. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_33/HKG_SDC_33__form-phong.png · evidence/HKG_SDC_33/HKG_SDC_33__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_34 — Vĩ độ `-91` → báo -90…90 hoặc kẹp biên
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Gõ «-91» vào Vĩ độ: ô giữ «-91»; chữ lỗi sau blur = true; bấm Lưu: form còn mở, chữ lỗi sau Lưu = true, toast «»; đã lưu phòng = false; DB: latitude=null. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_34/HKG_SDC_34__form-phong.png · evidence/HKG_SDC_34/HKG_SDC_34__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_36 — Sơ đồ là `.pdf` → «Không đúng định dạng cho phép…»
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] accept = «.jpg, .jpeg, .png, .webp, .svg» (spec không có PNG — lệch, ghi nhận); chọn valid_pdf_100KB.pdf bằng setInputFiles: tệp xuất hiện trong form = false; thông báo lỗi định dạng = true («Không đúng định dạng cho phép: .jpg, .jpeg, .png, .webp, .svg»); 5xx mới = 0. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_36/HKG_SDC_36__form-phong.png · evidence/HKG_SDC_36/HKG_SDC_36__sau-chon-pdf.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_37 — Hộp chọn tệp chỉ lọc ảnh jpg/jpeg/png/webp/svg
- Priority: P3
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] (proxy: hộp thoại chọn tệp của hệ điều hành không quan sát được trong headless; bộ lọc lấy từ thuộc tính accept) accept = «.jpg, .jpeg, .png, .webp, .svg»; PDF bị lọc ở hộp chọn vì không có trong accept = true. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_37/HKG_SDC_37__form-phong.png · evidence/HKG_SDC_37/HKG_SDC_37__form.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt
