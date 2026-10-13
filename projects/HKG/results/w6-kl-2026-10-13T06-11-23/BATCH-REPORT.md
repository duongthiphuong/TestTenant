# Báo cáo kiểm thử — HKG wave 6 (w6-kl)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-13T06:11:23.855Z → 2026-10-13T06:15:06.906Z

- Run ID: 202610131311 | Môi trường: stag
- Tiến độ: 4 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 2
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, chu_tri đăng nhập (/admin)  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_KL_11 — chu_tri nhập nội dung → lưu → kết luận hiện ở danh sách và còn sau F5
- Priority: P0 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.waitForTimeout: Target page, context or browser has been closed
- Bằng chứng: evidence/HKG_KL_11/HKG_KL_11__man-cho-sau-xac-nhan.png · evidence/HKG_KL_11/HKG_KL_11__buoc2-phong.png · evidence/HKG_KL_11/HKG_KL_11__buoc2-tab-ket-luan.png · evidence/HKG_KL_11/HKG_KL_11__buoc3-sau-tao.png
- Dọn: CLEANUP_FAILED: page.evaluate: Target page, context or browser has been closed

### HKG_KL_03 — thanh_vien trong phòng Đang diễn ra thấy kết luận chu_tri và ô tìm; không có Tạo/sửa/xóa
- Priority: P0 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.evaluate: Target page, context or browser has been closed

## NOT-RUN
### HKG_KL_93 — [security] thanh_vien phát lại request Tạo kết luận bằng token của mình → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.

### HKG_KL_95 — [security] thanh_vien phát lại request Xóa kết luận của chu_tri → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.
