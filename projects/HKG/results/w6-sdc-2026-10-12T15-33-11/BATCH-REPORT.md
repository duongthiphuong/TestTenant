# Báo cáo kiểm thử — HKG wave 6 (w6-sdc)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-12T15:33:11.085Z → 2026-10-12T15:34:29.660Z

- Run ID: 202610122233 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — 9 dòng phòng, ô tìm, nút Thêm mới, 4 alias, fixture PNG  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_SDC_20 — Phòng có 1 ảnh sơ đồ → chọn ảnh → «Xác nhận» → popup Sắp xếp hiện ảnh
- Priority: P0 · nhãn: Application Bug (đã biết L-03 / ADO #7985) — chờ QA xác nhận recheck
- Thực tế: Popup Sắp xếp ban đầu: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4» · «Chưa có sơ đồ nào được chọn». Popup chọn: 2 ảnh («iMeeting Trang chủ Quản lý phiên họp Phiên họp Loại phiên họp Phòng họp Khách mời Lịch họp»). Sau chọn ảnh + Xác nhận: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; còn chữ «Chưa có sơ đồ nào được chọn» = true; ảnh trong popup Sắp xếp = 0. (Liên quan L-03 / ADO #7985.)
- Bằng chứng: evidence/HKG_SDC_20/HKG_SDC_20__buoc3-popup-sap-xep.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc4-popup-chon-so-do.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc5-da-chon-anh.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc6-sau-xac-nhan.png
- Dọn: phiên ec42243a: deletes:403→cancel:200→deletes:204; còn 0 phiên sau dọn · xóa phòng → «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_20 202610122233 Phòng» sau tìm lại

## NOT-RUN
### HKG_SDC_11 — [security] thanh_vien phát lại request lưu sơ đồ của phiên bằng token mình → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.
