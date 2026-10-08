# Báo cáo kiểm thử — MTTQ Dashboard tổng quan (đo lại theo D-21)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Home (cổng đăng nhập HTTP 200)
- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: 4fa7482
- Thời điểm: 2026-10-07T07:55:45.038Z
- Tài khoản: admin (alias quản trị UAT, đọc từ .env, không ghi mật khẩu ra file)
- Trình duyệt: Chromium headless 1366×800. Lane: ui

## Cổng
- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: SẠCH
- Chỉ đọc: không bấm Tạo hồ sơ, không tạo/sửa dữ liệu, không có QA-AUTOTEST cần dọn. Ảnh không commit.

## Số liệu
- 5 case · Passed 3 · Failed 2 · Blocked 0

## Chi tiết
- TQ01_066 **Passed**: droplist Trạng thái 11 nhãn: Mới tiếp nhận · MTTQ đã phân loại · HĐND đã phân loại · UBND tiếp nhận/giao xử lý · Đang xử lý · Đã xử lý, chờ gửi đánh giá · Đang đánh giá kết quả · Đã xử lý, chờ công khai · Đã công khai kết quả · Đã hủy tiếp nhận · Theo dõi Trung ương · thừa: không · thiếu: không · trùng: không · ảnh evidence/TQ01_066_trang-thai.png
- TQ01_003 **Passed**: droplist 11 mã: NEW, CLASSIFIED_MTTQ, CLASSIFIED_HDND, ASSIGNED_UBND, IN_PROGRESS, AWAITING_EVALUATION, WAITING_EVALUATION, PUBLIC_DONE, PUBLISHED, CANCELLED, CENTRAL_FOLLOWING · khớp bộ 11 trạng thái hiện hành=true · đối chiếu /admin/Catalog/StatusConfigs?CurrentPage=2&PageSize=10 (2 trang, 11 mã Đang dùng): mã droplist không có trong danh mục đang dùng: không · mã đang dùng thiếu ở droplist: không · option lạ: không
- TQ01_007 **Passed**: tiêu đề tab «Quản trị | Lắng nghe dân nói» · tiêu đề màn «Tổng quan» · ô Filter=true («Tìm theo mã hồ sơ, nội dung...») · khoảng ngày=true · droplist: 1, 1, Lĩnh vực, Lĩnh vực, Địa bàn, Địa bàn, Trạng thái, Trạng thái, Đơn vị xử lý, Đơn vị xử lý, Cấp giải quyết, Cấp giải quyết, Khoảng thời gian · thiếu droplist: không · thiếu nút/liên kết: không · ảnh evidence/TQ01_007_man.png
- TQ01_020 **Failed**: cụm lấy từ cột Nội dung dòng đầu: «kiến nghị» · tìm có dấu: 10 dòng, có dòng chứa cụm=true · tìm không dấu «kien nghi»: 0 dòng, có dòng chứa cụm có dấu=false · ảnh evidence/TQ01_020_co-dau.png, TQ01_020_khong-dau.png
- TQ01_120 **Failed**: /admin/Home?FromDate=2026-10-05&ToDate=2026-10-01 · có câu báo lỗi ngày=false · số dòng bảng=0 · ảnh evidence/TQ01_120_tu-lon-hon-den.png
