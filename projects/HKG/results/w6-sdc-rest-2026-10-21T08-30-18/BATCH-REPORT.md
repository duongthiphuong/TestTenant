# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-21T08:30:18.275Z → 2026-10-21T08:42:42.909Z

- Run ID: 202610211530 | Môi trường: stag
- Tiến độ: 10 case · PASS 4 · FAIL 0 · BLOCKED 6 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phòng QA-AUTOTEST SDC_P2sv 202610211530 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610211530 Phòng» · phòng QA-AUTOTEST SDC_P2sync98 202610211530 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sync98 202610211530 Phòng» · phòng QA-AUTOTEST SDC_P2copy104 202610211530 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2copy104 202610211530 Phòng»

## BLOCKED
### HKG_SDC_110 — Tìm & lọc trong phòng: tên đầy đủ, tên không có, lọc Chủ trì
- Priority: P2 · blockedCause: TOOL
- Thực tế: Tìm tên đầy đủ: chỉ Thư ký = true; tên không có: «Không có dữ liệu phù hợp» = true; vế lọc vai trò: các mục lọc thấy: [] — không chọn được «Chủ trì» trong bộ lọc của popup trong phòng (control khác form phiên, chưa khảo sát) nên chưa chấm; cần khảo sát control lọc trong phòng.
- Bằng chứng: evidence/HKG_SDC_110/HKG_SDC_110__tim-day-du.png · evidence/HKG_SDC_110/HKG_SDC_110__tim-khong-co.png
- Dọn: phiên c76f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_98 — Đồng bộ sơ đồ phiên sang nội dung ND1
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Đã lưu sơ đồ phiên («Cập nhật phiên họp thành công») nhưng tab ND1 không có nút «Đồng bộ từ phiên họp» trên UI quan sát.
- Bằng chứng: evidence/HKG_SDC_98/HKG_SDC_98__noi-dung-truoc-dong-bo.png
- Dọn: phiên c86f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_104 — Sao chép phiên đã lưu sơ đồ
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: evidence/HKG_SDC_104/HKG_SDC_104__form-sao-chep.png
- Dọn: bản sao không tạo · phiên ca6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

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
- Thực tế: Ô chọn mặc định = «QA-AUTOTEST SDC_100 202610211530» (kỳ vọng chứa «QA-AUTOTEST SDC_100 202610211530»); thống kê «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; canvas = 2.
- Bằng chứng: evidence/HKG_SDC_100/HKG_SDC_100__popup.png
- Dọn: phiên c26f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_101 — Trong phòng: ô chọn liệt kê tên phiên + ND1, ND2; chỉ chọn được 1
- Priority: P2
- Thực tế: Các mục: [QA-AUTOTEST SDC_101 202610211530 | QA-AUTOTEST ND1 SDC_101 | QA-AUTOTEST ND2 SDC_101]; sau chọn ND1 ô hiện «QA-AUTOTEST ND1 SDC_101»; mục đang được chọn khi mở lại = [QA-AUTOTEST ND1 SDC_101] (chỉ 1).
- Bằng chứng: evidence/HKG_SDC_101/HKG_SDC_101__danh-sach.png · evidence/HKG_SDC_101/HKG_SDC_101__sau-chon-nd1.png
- Dọn: phiên c36f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_103 — Trong phòng: thống kê đúng số đã xếp (3/4)
- Priority: P2
- Thực tế: Thống kê trong phòng «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» (admin xếp Chủ trì, Thư ký, Thành viên bằng «+», Lưu popup, Lưu phiên).
- Bằng chứng: evidence/HKG_SDC_103/HKG_SDC_103__popup.png
- Dọn: phiên c46f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_109 — Trong phòng sửa rồi Hủy / X → sơ đồ không đổi
- Priority: P2
- Thực tế: Mở «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Thư ký «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → Hủy (đóng = true) → mở «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → X (đóng = true) → mở «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4».
- Bằng chứng: evidence/HKG_SDC_109/HKG_SDC_109__mo-lai.png
- Dọn: phiên c56f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
