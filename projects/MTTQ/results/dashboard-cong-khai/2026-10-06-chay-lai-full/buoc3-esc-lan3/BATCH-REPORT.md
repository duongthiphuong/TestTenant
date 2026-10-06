# Báo cáo kiểm thử — MTTQ PUB-01 (lượt chạy lại 92 case có kỳ vọng QA quyết)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «Lắng nghe dân nói»)
- Phiên bản hệ thống: không lấy được (hệ ngoài kho). Commit kho kiểm thử: xem git log
- Tài khoản: không đăng nhập (khách công khai)
- Thời điểm: 2026-10-06T04:10:47.958Z → 2026-10-06T04:10:56.337Z · Run ID: buoc3-esc-lan3 · Trình duyệt headless Chromium, múi giờ giả lập GMT+7
- Lane: ui. Chỉ đọc, không tạo dữ liệu, không payload script/SQL.

## Số liệu
- Lượt này: 2 case · {"Passed":2}
- Gộp với lượt trước (223 case không chạy lại): {"Passed":219,"Failed":40,"Blocked":56} / 315
- Cổng dụng cụ đo: ĐẠT (self-test 10/10) · Vệ sinh dữ liệu: SẠCH

## Giới hạn của phép đo này
- Kỳ vọng của 92 case là kỳ vọng QA tự quyết (decisions.md D-08, D-09), chưa phải đặc tả khách. Fail ở đây là «lệch kỳ vọng QA», chưa phải bug.
- Ảnh chụp chỉ chụp vùng bộ lọc và thanh phân trang để không lưu tên người gửi. Case về danh sách/chi tiết dùng bằng chứng DOM và API.
- Case FAIL chưa có video và trace; chạy lại riêng case đó khi phân tích (analyze-failure).
- Lịch ngày là lịch gốc của trình duyệt nên PUB01_197 và PUB01_214 không đo được.

## FAIL

## BLOCKED

## PASS
PUB01_112, PUB01_160

## Dọn dẹp
- Không tạo dữ liệu nghiệp vụ nào, không có QA-AUTOTEST cần dọn (chuỗi QA-AUTOTEST chỉ gõ vào ô tìm/ô lọc, không lưu).
