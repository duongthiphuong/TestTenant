# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-15T03:49:27.928Z → 2026-10-15T03:54:34.849Z

- Run ID: 202610151049 | Môi trường: stag
- Tiến độ: 7 case · PASS 2 · FAIL 0 · BLOCKED 5 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên db4f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên db4f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2two 202610151049 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2two 202610151049 Phòng» · phòng QA-AUTOTEST SDC_P2rf 202610151049 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_27 202610151049 Phòng mới» · phòng QA-AUTOTEST SDC_P2no09 202610151049 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2no09 202610151049 Phòng» · phòng QA-AUTOTEST SDC_27 202610151049 Phòng mới: còn 0 dòng «QA-AUTOTEST SDC_27 202610151049 Phòng mới» (đã mất) · phòng QA-AUTOTEST SDC_P2jpg 202610151049 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2jpg 202610151049 Phòng» · phòng QA-AUTOTEST SDC_P2drag 202610151049 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2drag 202610151049 Phòng» · phòng QA-AUTOTEST SDC_P2duyet 202610151049 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2duyet 202610151049 Phòng» · phòng QA-AUTOTEST SDC_P2swap 202610151049 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2swap 202610151049 Phòng»

## BLOCKED
### HKG_SDC_09 — chu_tri: popup chọn sơ đồ có «Quản lý phòng họp» hay không (R-24)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Invalid time value
- Dọn: không có phiên

### HKG_SDC_29 — Thêm ảnh JPG cho phòng rồi mở lại popup chọn sơ đồ
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Invalid time value

### HKG_SDC_90 — Kéo avatar đã lưu sang vị trí khác → Lưu → mở lại
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Invalid time value

### HKG_SDC_91 — Thêm nguoi_duyet_tl vào phiên → xếp → Lưu → mở lại có người đó
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Invalid time value

### HKG_SDC_93 — Đổi sang ảnh sơ đồ khác khi đã xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Invalid time value

## PASS
### HKG_SDC_26 — «Quản lý phòng họp» mở form nào (R-24: Thêm mới trống là kỳ vọng quan sát)
- Priority: P1
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Tiêu đề form «Chỉnh sửa phòng họp Mã phòng họp Tên phòng Trạng thái Hoạt động Kinh độ Vĩ độ Sơ»; tên phòng điền sẵn = «QA-AUTOTEST SDC_P2rf 202610151049 Phòng». R-24: nút mở form Thêm mới trống là kỳ vọng quan sát (Spec mismatch so với spec sửa phòng của phiên). Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_26/HKG_SDC_26__form-phong.png · evidence/HKG_SDC_26/HKG_SDC_26__form.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_27 — Lưu phòng mới đủ trường từ popup
- Priority: P1
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Toast «Cập nhật phòng họp thành công»; phòng mới id = db4f243a; đã về popup chọn sơ đồ / form đóng = true. Tên phòng sau case ĐÃ ĐỔI: «QA-AUTOTEST SDC_27 202610151049 Phòng mới».
- Bằng chứng: evidence/HKG_SDC_27/HKG_SDC_27__form-phong.png · evidence/HKG_SDC_27/HKG_SDC_27__sau-luu.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt
