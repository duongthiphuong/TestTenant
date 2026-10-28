# Báo cáo wave 7 · Trang chủ (case P2/P3 còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin · commit 32ffb85 · Run ID 202610261704 · 2026-10-26T10:04:55.167Z → 2026-10-26T10:05:23.544Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui · security: KHÔNG chạy
- Cổng dụng cụ đo: ĐẠT — ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (2 mẫu)
- Tiến độ: 2 case · PASS 0 · FAIL 0 · RECORDED 0 · BLOCKED 1 · NOT_RUN 1
- Dọn: đọc lại còn 0 phiên có RUN_ID. (không tạo phiên)

## Giới hạn của phép đo này
- Không chạy HKG_TCH_27 (XSS). Không chấm số chuông. Không bấm «Bắt đầu phiên». Không đổi vai trò. Không xóa phiên của RUN_ID khác.

## BLOCKED
### HKG_TCH_16 · SPEC
- menu người dùng: QA-AUTOTEST Chủ trì <email> | Thông tin tài khoản | Nhật ký bảo mật | Phiên đăng nhập | Đăng xuất; mục «Thông tin tài khoản»=true; /Account/Manage HTTP 200, URL /Account/Manage, chữ: «Trang chủ My account My account Personal info Profile picture Change password Personal info Name Surname User name * Phone number Email * Verify Time zone Defau» (không có mục → Blocked, Spec mismatch — R-75)
- Bằng chứng: evidence/HKG_TCH_16/HKG_TCH_16__menu.png · evidence/HKG_TCH_16/HKG_TCH_16__account-manage.png

## NOT_RUN
### HKG_TCH_27
- [XSS] tiêu đề phiên chứa payload: lane security chưa được gọi tên trong lượt này — không chạy

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Không thấy control mới ngoài các mục menu và chuông đã có trong HKG_TCH_* | — | chưa |