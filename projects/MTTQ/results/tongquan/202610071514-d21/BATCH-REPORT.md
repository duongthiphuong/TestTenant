# Báo cáo kiểm thử — MTTQ Dashboard tổng quan (đo lại theo D-21)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Home (cổng đăng nhập HTTP 200)
- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: 4fa7482
- Thời điểm: 2026-10-07T08:14:40.883Z
- Tài khoản: admin (alias quản trị UAT, đọc từ .env, không ghi mật khẩu ra file)
- Trình duyệt: Chromium headless 1366×800. Lane: ui

## Cổng
- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: SẠCH
- Chỉ đọc: không bấm Tạo hồ sơ, không tạo/sửa dữ liệu, không có QA-AUTOTEST cần dọn. Ảnh không commit.

## Số liệu
- 1 case · Passed 1 · Failed 0 · Blocked 0

## Chi tiết
- TQ01_157 **Passed**: nhãn biểu đồ «Số hồ sơ tiếp nhận theo tháng» · hồ sơ có sẵn KN-20261006-8C910EAA: tiếp nhận 2026-05-20, tạo 2026-10-06 · lọc tháng 2026-05 + tìm mã: 1 dòng · lọc tháng 2026-10 + tìm mã: 0 dòng · hồ sơ rơi vào: tháng tiếp nhận (BA chấp nhận cả hai, D-22) · không tạo dữ liệu · ảnh evidence/TQ01_157_thang-tiep-nhan.png, TQ01_157_thang-tao.png
