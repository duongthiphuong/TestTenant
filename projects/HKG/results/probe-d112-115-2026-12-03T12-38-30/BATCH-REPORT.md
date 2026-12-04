# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T12:38:30.950Z → 2026-12-03T12:43:29.045Z

- Run ID: 202612031938 | Môi trường: stag
- Tiến độ: 8 case · PASS 6 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_116 — Xóa trống tiêu đề sau chọn mẫu → lỗi (D-113)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Tiêu đề sau xóa «»; lỗi «không».
- Bằng chứng: evidence/HKG_GME_116/HKG_GME_116__tieu-de-trong.png
- Dọn: phiên 184e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_116 202612031938» sau dọn (đọc lại OData)

### HKG_GME_119 — Tìm không có → Không tìm thấy mẫu email (D-114)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Tìm «QA-AUTOTEST GME_119 202612031938 KHONGCO»: 1 dòng; empty=true; có chữ «Không tìm thấy mẫu email»=true. Slice: Chọn mẫu Email Không tìm thấy mẫu email Hủy Xác nhận
- Bằng chứng: evidence/HKG_GME_119/HKG_GME_119__khong-co.png
- Dọn: phiên 1a4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_119 202612031938» sau dọn (đọc lại OData)

## PASS
### HKG_GME_112 — Sidebar mẫu: tìm trống · list · icon xem (D-113)
- Priority: P2
- Thực tế: Ô tìm «» (trống=true); 6 mẫu; icon xem≈4 (0=UI có thể không có icon riêng). Mẫu: Mẫu email cơ bản Người tạo: admin Mẫu email 2 Người tạo: adm | Mẫu email cơ bản Người tạo: admin | Mẫu email cơ bản.
- Bằng chứng: evidence/HKG_GME_112/HKG_GME_112__sidebar.png
- Dọn: phiên 164e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_112 202612031938» sau dọn (đọc lại OData)

### HKG_GME_114 — Chọn mẫu rồi Đóng sidebar → bỏ chọn; nội dung không đổi (D-113)
- Priority: P2
- Thực tế: Trước: tiêu đề «QA-AUTOTEST GME_114 202612031938 Email» nội dung «»; sau Đóng: tiêu đề «QA-AUTOTEST GME_114 202612031938 Email» nội dung «» giữ=true; selected count=0.
- Bằng chứng: evidence/HKG_GME_114/HKG_GME_114__sau-dong.png
- Dọn: phiên 174e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_114 202612031938» sau dọn (đọc lại OData)

### HKG_GME_115 — Chọn B thay A (D-113)
- Priority: P2
- Thực tế: A: tiêu đề «»…; sau sửa có marker; B: tiêu đề «Mời tham dự phiên họp QA-AUTOTEST GME_115 202612031938»; còn marker sửa=false; thay bằng B=true.
- Bằng chứng: evidence/HKG_GME_115/HKG_GME_115__sau-mau-b.png
- Dọn: phiên 174e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_115 202612031938» sau dọn (đọc lại OData)

### HKG_GME_117 — Tìm tiêu đề đầy đủ → đúng mẫu (D-113)
- Priority: P2
- Thực tế: Tìm «Mẫu email cơ bản Người tạo: admin Mẫu email 2 Người tạo: adm» → 1 (trước 6); xóa ô → 6.
- Bằng chứng: evidence/HKG_GME_117/HKG_GME_117__tim-day-du.png
- Dọn: phiên 194e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_117 202612031938» sau dọn (đọc lại OData)

### HKG_GME_118 — Tìm không phân biệt HOA-thường (D-114)
- Priority: P2
- Thực tế: Từ «email» → 6; HOA «EMAIL» → 6.
- Bằng chứng: evidence/HKG_GME_118/HKG_GME_118__hoa-thuong.png
- Dọn: phiên 194e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_118 202612031938» sau dọn (đọc lại OData)

### HKG_GME_120 — Tìm keyword có spaces → trim → ra mẫu (D-113/D-114)
- Priority: P3
- Thực tế: Keyword «  email  » (ô=«  email  ») → 6 mẫu (D-113 trim). Không ra = FAIL.
- Bằng chứng: evidence/HKG_GME_120/HKG_GME_120__tim-spaces.png
- Dọn: phiên 1a4e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_120 202612031938» sau dọn (đọc lại OData)
