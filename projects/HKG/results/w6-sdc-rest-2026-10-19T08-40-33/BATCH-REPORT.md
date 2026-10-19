# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-19T08:40:33.302Z → 2026-10-19T08:51:38.130Z

- Run ID: 202610191540 | Môi trường: stag
- Tiến độ: 6 case · PASS 4 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên 7f65243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên 7f65243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2ui 202610191540 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2ui 202610191540 Phòng» · phòng QA-AUTOTEST SDC_P2no 202610191540 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2no 202610191540 Phòng» · phòng QA-AUTOTEST SDC_P2sv 202610191540 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610191540 Phòng» · phòng QA-AUTOTEST SDC_P2r121 202610191540 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2r121 202610191540 Phòng»

## BLOCKED
### HKG_SDC_110 — Tìm & lọc trong phòng: tên đầy đủ, tên không có, lọc Chủ trì
- Priority: P2 · blockedCause: TOOL
- Thực tế: Tìm tên đầy đủ: chỉ Thư ký = true; tên không có: «Không có dữ liệu phù hợp» = true; vế lọc vai trò: các mục lọc thấy: [] — không chọn được «Chủ trì» trong bộ lọc của popup trong phòng (control khác form phiên, chưa khảo sát) nên chưa chấm; cần khảo sát control lọc trong phòng.
- Bằng chứng: evidence/HKG_SDC_110/HKG_SDC_110__tim-day-du.png · evidence/HKG_SDC_110/HKG_SDC_110__tim-khong-co.png
- Dọn: phiên 8165243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_121 — Xóa ảnh khỏi phòng khi phiên đang dùng ảnh đó (ghi nhận)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Form phòng không có nút xóa ảnh.
- Dọn: phiên 8765243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

## PASS
### HKG_SDC_124 — Double-click nút thêm → không nhân đôi avatar
- Priority: P3
- Thực tế: Double-click «+» trên thẻ Thư ký: «Tổng: 4|Đã xếp chỗ: 1/4|Chưa xếp chỗ: 3/4», số thẻ Thư ký ở danh sách đã xếp = 1.
- Bằng chứng: evidence/HKG_SDC_124/HKG_SDC_124__sau-dblclick.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_109 — Trong phòng sửa rồi Hủy / X → sơ đồ không đổi
- Priority: P2
- Thực tế: Mở «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Thư ký «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → Hủy (đóng = true) → mở «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → X (đóng = true) → mở «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4».
- Bằng chứng: evidence/HKG_SDC_109/HKG_SDC_109__mo-lai.png
- Dọn: phiên 8065243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_123 — thu_ky bỏ 1 người khỏi sơ đồ trong phòng → Lưu → admin_A thấy ở form phiên
- Priority: P2
- Thực tế: Phòng (thu_ky): «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Hỗ trợ «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4», toast «Trong thời gian điểm danh Kết thúc điểm danh | Lưu sơ đồ thành công»; admin_A mở lại form: «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4», Hỗ trợ còn ở «đã xếp» = false (bỏ bằng nút «−» trên thẻ — UI thật không có ô tick + «Bỏ chọn khỏi sơ đồ phòng họp»).
- Bằng chứng: evidence/HKG_SDC_123/HKG_SDC_123__phong-bo-1.png · evidence/HKG_SDC_123/HKG_SDC_123__form-sau-dong-bo.png
- Dọn: phiên 8365243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_125 — F5 trong phòng khi đang sửa sơ đồ chưa Lưu → giữ bản đã lưu
- Priority: P3
- Thực tế: Trước F5 (chưa Lưu): «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4»; sau F5 (URL «/admin/meetings/scheduler?meetingId=8565243a-b14e-b682-994b-be18b9ebccc5&join=1») mở lại: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» (kỳ vọng giữ bản đã lưu 4/4).
- Bằng chứng: evidence/HKG_SDC_125/HKG_SDC_125__sau-f5.png
- Dọn: phiên 8565243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
