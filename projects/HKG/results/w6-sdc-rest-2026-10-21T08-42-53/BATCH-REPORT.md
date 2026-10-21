# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-21T08:42:53.880Z → 2026-10-21T08:49:09.080Z

- Run ID: 202610211542 | Môi trường: stag
- Tiến độ: 10 case · PASS 2 · FAIL 0 · BLOCKED 8 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên ce6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên ce6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2ui 202610211542 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2ui 202610211542 Phòng» · phòng QA-AUTOTEST SDC_P2no 202610211542 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2no 202610211542 Phòng» · phòng QA-AUTOTEST SDC_P2sv 202610211542 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610211542 Phòng» · phòng QA-AUTOTEST SDC_P2r121 202610211542 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2r121 202610211542 Phòng»

## BLOCKED
### HKG_SDC_121 — Xóa ảnh khỏi phòng khi phiên đang dùng ảnh đó (ghi nhận)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Form phòng không có nút xóa ảnh.
- Dọn: phiên d16f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_120 — Đổi Địa điểm phiên sang phòng khác sau khi đã lưu sơ đồ — ghi nhận
- Priority: P2 · blockedCause: FEATURE
- Thực tế: R-35: gỡ thành phần / đồng bộ ND / đổi địa điểm — spec không ghi, phải ghi hành vi thật. Control trên form chưa gắn được selector đã chứng minh trong lượt này mà không bấm «Bắt đầu phiên». Không chấm Pass.

### HKG_SDC_111 — Chỉ định phát biểu: nút hiện với chu_tri cho người đã điểm danh; không với thanh_vien; không cho người Chưa điểm danh
- Priority: P3 · blockedCause: ENV
- Thực tế: Nhóm «Chỉ định phát biểu» cần phiên Đang diễn ra và người đã điểm danh. Q-HKG-106: không bấm «Bắt đầu phiên» (phiên sau đó không dọn được). R-24: không thấy control thì Blocked.

### HKG_SDC_112 — Chỉ định phát biểu: Nội dung trống → «Nội dung chỉ định phát biểu không được để trống»
- Priority: P3 · blockedCause: ENV
- Thực tế: Nhóm «Chỉ định phát biểu» cần phiên Đang diễn ra và người đã điểm danh. Q-HKG-106: không bấm «Bắt đầu phiên» (phiên sau đó không dọn được). R-24: không thấy control thì Blocked.

### HKG_SDC_113 — Chỉ định phát biểu: nội dung hợp lệ (dấu, số, ký tự đặc biệt, HTML dạng text, trim, dán)
- Priority: P3 · blockedCause: ENV
- Thực tế: Nhóm «Chỉ định phát biểu» cần phiên Đang diễn ra và người đã điểm danh. Q-HKG-106: không bấm «Bắt đầu phiên» (phiên sau đó không dọn được). R-24: không thấy control thì Blocked.

### HKG_SDC_114 — Chỉ định thành công → người đó «Đang trong phát biểu», người phát biểu trước dừng
- Priority: P3 · blockedCause: ENV
- Thực tế: Nhóm «Chỉ định phát biểu» cần phiên Đang diễn ra và người đã điểm danh. Q-HKG-106: không bấm «Bắt đầu phiên» (phiên sau đó không dọn được). R-24: không thấy control thì Blocked.

### HKG_SDC_115 — Duyệt / Từ chối đăng ký phát biểu từ sơ đồ (lý do từ chối bắt buộc) — chi tiết ở HKG_DBP_
- Priority: P3 · blockedCause: ENV
- Thực tế: Nhóm «Chỉ định phát biểu» cần phiên Đang diễn ra và người đã điểm danh. Q-HKG-106: không bấm «Bắt đầu phiên» (phiên sau đó không dọn được). R-24: không thấy control thì Blocked.

### HKG_SDC_116 — Kết thúc phát biểu từ sơ đồ → «Đã phát biểu» — chi tiết ở HKG_DHP_ / HKG_DBP_
- Priority: P3 · blockedCause: ENV
- Thực tế: Nhóm «Chỉ định phát biểu» cần phiên Đang diễn ra và người đã điểm danh. Q-HKG-106: không bấm «Bắt đầu phiên» (phiên sau đó không dọn được). R-24: không thấy control thì Blocked.

## PASS
### HKG_SDC_124 — Double-click nút thêm → không nhân đôi avatar
- Priority: P3
- Thực tế: Double-click «+» trên thẻ Thư ký: «Tổng: 4|Đã xếp chỗ: 1/4|Chưa xếp chỗ: 3/4», số thẻ Thư ký ở danh sách đã xếp = 1.
- Bằng chứng: evidence/HKG_SDC_124/HKG_SDC_124__sau-dblclick.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_123 — thu_ky bỏ 1 người khỏi sơ đồ trong phòng → Lưu → admin_A thấy ở form phiên
- Priority: P2
- Thực tế: Phòng (thu_ky): «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Hỗ trợ «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4», toast «Trong thời gian điểm danh Kết thúc điểm danh | Lưu sơ đồ thành công»; admin_A mở lại form: «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4», Hỗ trợ còn ở «đã xếp» = false (bỏ bằng nút «−» trên thẻ — UI thật không có ô tick + «Bỏ chọn khỏi sơ đồ phòng họp»).
- Bằng chứng: evidence/HKG_SDC_123/HKG_SDC_123__phong-bo-1.png · evidence/HKG_SDC_123/HKG_SDC_123__form-sau-dong-bo.png
- Dọn: phiên cf6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
