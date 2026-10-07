# Báo cáo kiểm thử — MTTQ Dashboard tổng quan (đo lại theo D-21)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Home (cổng đăng nhập HTTP 200)
- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: 4fa7482
- Thời điểm: 2026-10-07T08:02:12.760Z
- Tài khoản: admin (alias quản trị UAT, đọc từ .env, không ghi mật khẩu ra file)
- Trình duyệt: Chromium headless 1366×800. Lane: ui

## Cổng
- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: SẠCH
- Chỉ đọc: không bấm Tạo hồ sơ, không tạo/sửa dữ liệu, không có QA-AUTOTEST cần dọn. Ảnh không commit.

## Số liệu
- 1 case · Passed 1 · Failed 0 · Blocked 0

## Chi tiết
- TQ01_137 **Passed**: widget dòng đầu: KN-20260814-42E33821 («Quá hạn 140 ngày») · bấm Xử lý ngay → /admin/Petitions/Detail/3a2311fb-df4b-4695-dc8e-ed9fab07d4c3 · trang chi tiết chứa mã KN-20260814-42E33821=true · ảnh evidence/TQ01_137_chi-tiet.png
