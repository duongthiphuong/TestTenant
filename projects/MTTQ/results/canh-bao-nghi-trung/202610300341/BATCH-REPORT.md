# Báo cáo kiểm thử — MTTQ

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual
- Commit / phiên bản: d36e2d4 | Tài khoản: QA-AT-mttq-xa-a và QA-AT-mttq-xa-b (mật khẩu không ghi vào báo cáo)
- Thời điểm: 2026-10-30T03:41:37.382Z → 2026-10-30T03:41:55.922Z
- Run ID: 202610300341 | Môi trường: stag (UAT trong README dự án)
- Tiến độ: 1/5 · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 4/4
- Vệ sinh dữ liệu: SẠCH
- Phân tầng đã dùng: T1 0 · T2 4 · T3 0
- Lane đã chạy: ui 5 · api 0 · security 0 · perf 0 · et 0

## Giới hạn của phép đo này
- Đạt khi popup có câu «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» và nêu hồ sơ trùng (D-08, 2026-10-02).
- INT06_02 vẫn Blocked vì Q-MTTQ-103 chưa chốt hành vi khi không trùng.
- Bấm «Vẫn tạo hồ sơ này» có lưu hay không vẫn thuộc Q-MTTQ-102, không chấm ở lượt này.

## Kết quả
### INT06_01 — Failed
- Thực tế: Popup không có câu «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.». Popup không nêu hồ sơ trùng (nội dung, người gửi hoặc mã hồ sơ gốc). Chữ đọc được: (trống) API check trước lúc Lưu: 5 hồ sơ. Mã gốc: KN-20261030-0521FB1D. POST: 200,302,200. Số hồ sơ: 4.
- Sàn: Passed
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610300341\evidence\INT06_01__dialog.png

## Dọn dẹp
- Đã gọi DELETE: 404, 404, 404, 404, 404, 404
- Còn sót trên danh sách đang dùng: [{"id":"INT06_01","count":4,"codes":["KN-20261030-6666072F","KN-20261030-0521FB1D","KN-20261030-92178CDB","KN-20261030-72AA5EB9"]}]

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Ghi trong kết quả từng case, mục ô thời gian | Nếu form không có ô thời gian, tách case «thời gian không nhập được» | chưa |