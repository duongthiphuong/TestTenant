# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-room)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-13T14:41:16.693Z → 2026-10-13T14:44:49.561Z

- Run ID: 202610132141 | Môi trường: stag
- Tiến độ: 2 case · PASS 1 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG+JPG  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phòng: phòng QA-AUTOTEST SDC_Ra 202610132141 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_Ra 202610132141 Phòng» · phòng QA-AUTOTEST SDC_Rb 202610132141 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_Rb 202610132141 Phòng»

## BLOCKED
### HKG_SDC_04 — thanh_vien xem sơ đồ trong phòng chỉ đọc — không có chọn sơ đồ / thêm / Lưu
- Priority: P1 · blockedCause: ENV
- Thực tế: thanh_vien không vào được phòng (L-02). thanh_vien: URL «/admin/meetings/scheduler?meetingId=e347243a-b88f-8bd5-8789-68344ad172b1»; màn hình: «iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp cá nhân Quản lý phiếu Thư viện tài liệu Tải ứng dụng QA-AUTOTEST Thành viên <email> t.local 99+ Quản lý lịch cá nhân Theo dõi và quản lý các cuộc họp cá nhân được mời tham dự hoặc nhận ủy quyền CH»
- Dọn: phiên e347243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

## PASS
### HKG_SDC_108 — Trong phòng đổi sang ảnh sơ đồ khác khi đã xếp → người đã gán giữ chỗ
- Priority: P1
- Thực tế: Trước đổi: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; sau đổi sang ảnh thứ hai: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4».
- Bằng chứng: evidence/HKG_SDC_108/HKG_SDC_108__truoc-doi.png · evidence/HKG_SDC_108/HKG_SDC_108__sau-doi.png
- Dọn: phiên e447243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
