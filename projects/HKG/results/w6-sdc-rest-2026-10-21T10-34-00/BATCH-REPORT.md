# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-C1qHntN2.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-21T10:34:00.839Z → 2026-10-21T10:41:17.665Z

- Run ID: 202610211734 | Môi trường: stag
- Tiến độ: 3 case · PASS 0 · FAIL 0 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên 3370243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên 3370243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2ui 202610211734 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2ui 202610211734 Phòng» · phòng QA-AUTOTEST SDC_P2no 202610211734 Phòng: «Phòng họp đang được gắn với phiên họp, không được phép xoá: QA-AUTOTEST SDC_P2no 202610211734 Phòng»; còn 1 dòng «QA-AUTOTEST SDC_P2no 202610211734 Phòng» · phòng QA-AUTOTEST SDC_P2jpg 202610211734 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2jpg 202610211734 Phòng»

## BLOCKED
### HKG_SDC_44 — «Thêm vào sơ đồ phòng họp» chỉ hiện khi tick ≥ 1 cá nhân
- Priority: P2 · blockedCause: SPEC
- Thực tế: Spec mismatch (R-75): popup thật không có ô tick trên thẻ người (role=checkbox = 0, input/wrapper checkbox = 0) và không có nút «Thêm vào sơ đồ phòng họp» (xuất hiện trong chữ popup = false); mỗi thẻ có nút «+». Không thể chấm hành vi «hiện khi tick ≥ 1» — cần BA/dev xác nhận thiết kế hiện hành (SĐCN-CH_73 vs UI mới).
- Bằng chứng: evidence/HKG_SDC_44/HKG_SDC_44__sau-chon-so-do.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → CÓ MỤC CHƯA SẠCH (xem Dọn chung)

### HKG_SDC_59 — Lọc nhiều vai trò Chủ trì + Hỗ trợ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 5000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → CÓ MỤC CHƯA SẠCH (xem Dọn chung)

### HKG_SDC_29 — Thêm ảnh JPG cho phòng rồi mở lại popup chọn sơ đồ
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Không mở form sửa phòng.
- Dọn: phiên 3670243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
