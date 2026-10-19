# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-19T08:26:08.866Z → 2026-10-19T08:30:17.901Z

- Run ID: 202610191526 | Môi trường: stag
- Tiến độ: 6 case · PASS 3 · FAIL 0 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phòng QA-AUTOTEST SDC_P2sv 202610191526 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610191526 Phòng»

## BLOCKED
### HKG_SDC_97 — Gỡ thành phần đã xếp khỏi phiên → ghi nhận avatar còn trên sơ đồ hay mất
- Priority: P2 · blockedCause: FEATURE
- Thực tế: R-35: gỡ thành phần / đồng bộ ND / đổi địa điểm — spec không ghi, phải ghi hành vi thật. Control trên form chưa gắn được selector đã chứng minh trong lượt này mà không bấm «Bắt đầu phiên». Không chấm Pass.

### HKG_SDC_99 — Sau đồng bộ, sửa sơ đồ phiên → ND1 đổi theo hay không — ghi nhận
- Priority: P3 · blockedCause: FEATURE
- Thực tế: R-35: gỡ thành phần / đồng bộ ND / đổi địa điểm — spec không ghi, phải ghi hành vi thật. Control trên form chưa gắn được selector đã chứng minh trong lượt này mà không bấm «Bắt đầu phiên». Không chấm Pass.

### HKG_SDC_105 — Sửa sơ đồ của bản sao → sơ đồ phiên nguồn không đổi
- Priority: P2 · blockedCause: FEATURE
- Thực tế: R-35: gỡ thành phần / đồng bộ ND / đổi địa điểm — spec không ghi, phải ghi hành vi thật. Control trên form chưa gắn được selector đã chứng minh trong lượt này mà không bấm «Bắt đầu phiên». Không chấm Pass.

## PASS
### HKG_SDC_100 — Trong phòng: mặc định hiện sơ đồ của phiên
- Priority: P2
- Thực tế: Ô chọn mặc định = «QA-AUTOTEST SDC_100 202610191526» (kỳ vọng chứa «QA-AUTOTEST SDC_100 202610191526»); thống kê «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; canvas = 2.
- Bằng chứng: evidence/HKG_SDC_100/HKG_SDC_100__popup.png
- Dọn: phiên 7265243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_101 — Trong phòng: ô chọn liệt kê tên phiên + ND1, ND2; chỉ chọn được 1
- Priority: P2
- Thực tế: Các mục: [QA-AUTOTEST SDC_101 202610191526 | QA-AUTOTEST ND1 SDC_101 | QA-AUTOTEST ND2 SDC_101]; sau chọn ND1 ô hiện «QA-AUTOTEST ND1 SDC_101»; mục đang được chọn khi mở lại = [QA-AUTOTEST ND1 SDC_101] (chỉ 1).
- Bằng chứng: evidence/HKG_SDC_101/HKG_SDC_101__danh-sach.png · evidence/HKG_SDC_101/HKG_SDC_101__sau-chon-nd1.png
- Dọn: phiên 7365243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_103 — Trong phòng: thống kê đúng số đã xếp (3/4)
- Priority: P2
- Thực tế: Thống kê trong phòng «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» (admin xếp Chủ trì, Thư ký, Thành viên bằng «+», Lưu popup, Lưu phiên).
- Bằng chứng: evidence/HKG_SDC_103/HKG_SDC_103__popup.png
- Dọn: phiên 7365243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
