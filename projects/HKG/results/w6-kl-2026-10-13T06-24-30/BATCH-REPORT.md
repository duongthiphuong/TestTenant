# Báo cáo kiểm thử — HKG wave 6 (w6-kl)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-13T06:24:30.275Z → 2026-10-13T06:29:24.516Z

- Run ID: 202610131324 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 2
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, chu_tri đăng nhập (/admin)  ·  Vệ sinh dữ liệu: SẠCH

## NOT-RUN
### HKG_KL_93 — [security] thanh_vien phát lại request Tạo kết luận bằng token của mình → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.

### HKG_KL_95 — [security] thanh_vien phát lại request Xóa kết luận của chu_tri → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.

## PASS
### HKG_KL_03 — thanh_vien trong phòng Đang diễn ra thấy kết luận chu_tri và ô tìm; không có Tạo/sửa/xóa
- Priority: P0
- Thực tế: thanh_vien: thấy kết luận của chu_tri = ["QA-AUTOTEST KL_03 202610131324 KL1"]; ô «Tìm kiếm kết luận» = true; nút/ô bị cấm đang hiện = không có. Toast khi mở tab: «». 
- Bằng chứng: evidence/HKG_KL_03/HKG_KL_03__man-cho-sau-xac-nhan.png · evidence/HKG_KL_03/HKG_KL_03__buoc3-sau-bat-dau.png · evidence/HKG_KL_03/HKG_KL_03__buoc4-tab-ket-luan.png · evidence/HKG_KL_03/HKG_KL_03__buoc4-sau-tao.png · evidence/HKG_KL_03/HKG_KL_03__buoc5-thanh_vien-phong.png · evidence/HKG_KL_03/HKG_KL_03__buoc5-thanh_vien-ket-luan.png
- Dọn: kết thúc phiên · phiên 1c46243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_KL_03 202610131324» sau dọn (đọc lại OData)
