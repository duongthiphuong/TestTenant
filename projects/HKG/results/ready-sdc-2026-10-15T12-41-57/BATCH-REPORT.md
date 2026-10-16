# Báo cáo kiểm thử — HKG wave 6 (ready-sdc)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-15T12:41:57.009Z → 2026-10-15T12:49:07.034Z

- Run ID: 202610151941 | Môi trường: stag
- Tiến độ: 7 case · PASS 6 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: —

## FAIL
### HKG_SDC_32 — Kinh độ gõ `abc` → spec «Vui lòng chỉ nhập số!»
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Gõ «abc» vào Kinh độ: ô giữ «»; chữ lỗi sau blur = false; bấm Lưu: form ĐÃ ĐÓNG, chữ lỗi sau Lưu = false, toast «Cập nhật phòng họp thành công»; đã lưu phòng = true; DB: longitude=null. Tên phòng sau case ĐÃ ĐỔI: «QA-AUTOTEST SDC_32 202610151941 Phòng».
- Bằng chứng: evidence/HKG_SDC_32/HKG_SDC_32__form-phong.png · evidence/HKG_SDC_32/HKG_SDC_32__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

## PASS
### HKG_SDC_124 — Double-click nút thêm → không nhân đôi avatar
- Priority: P3
- Thực tế: Double-click «+» trên thẻ Thư ký: «Tổng: 4|Đã xếp chỗ: 1/4|Chưa xếp chỗ: 3/4», số thẻ Thư ký ở danh sách đã xếp = 1.
- Bằng chứng: evidence/HKG_SDC_124/HKG_SDC_124__sau-dblclick.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_28 — Hủy / X ở form phòng từ popup → không tạo phòng, về popup chọn sơ đồ
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Hủy → form đóng, về popup chọn sơ đồ = true; X → đóng, về popup = true; phòng «…Nháp» tạo ra = 0. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_28/HKG_SDC_28__form-phong.png · evidence/HKG_SDC_28/HKG_SDC_28__sau-x.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_30 — Tên phòng để trống → «Tên phòng họp không được để trống», không lưu
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Sau để trống + blur: có chữ lỗi = true; bấm Lưu: form còn mở = true, chữ lỗi còn = true, toast «»; tên trong DB «QA-AUTOTEST SDC_P2rf 202610151941 Phòng». Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_30/HKG_SDC_30__form-phong.png · evidence/HKG_SDC_30/HKG_SDC_30__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_31 — Tên trùng phòng khác → «Tên phòng họp đã tồn tại!», không lưu
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Đặt tên trùng «QA-AUTOTEST SDC_P2dup 202610151941 Phòng» + Lưu: toast «Tên phòng họp đã tồn tại», chữ trong form «(không có chữ «đã tồn tại»)», form còn mở = true; số phòng mang tên đó = 1; tên phòng gốc trong DB «QA-AUTOTEST SDC_P2rf 202610151941 Phòng» (kỳ vọng spec «Tên phòng họp đã tồn tại!»). Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_31/HKG_SDC_31__form-phong.png · evidence/HKG_SDC_31/HKG_SDC_31__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_33 — Kinh độ `200` → báo -180…180 hoặc kẹp biên
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Gõ «200» vào Kinh độ: ô giữ «200»; chữ lỗi sau blur = true; bấm Lưu: form còn mở, chữ lỗi sau Lưu = true, toast «»; đã lưu phòng = false; DB: longitude=null. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_33/HKG_SDC_33__form-phong.png · evidence/HKG_SDC_33/HKG_SDC_33__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_34 — Vĩ độ `-91` → báo -90…90 hoặc kẹp biên
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Gõ «-91» vào Vĩ độ: ô giữ «-91»; chữ lỗi sau blur = true; bấm Lưu: form còn mở, chữ lỗi sau Lưu = true, toast «»; đã lưu phòng = false; DB: latitude=null. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_34/HKG_SDC_34__form-phong.png · evidence/HKG_SDC_34/HKG_SDC_34__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»
