# Báo cáo kiểm thử — MTTQ

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual
- Commit / phiên bản: d36e2d4 | Tài khoản: QA-AT-mttq-xa-a và QA-AT-mttq-xa-b (mật khẩu không ghi vào báo cáo)
- Thời điểm: 2026-10-30T03:44:08.697Z → 2026-10-30T03:44:40.576Z
- Run ID: 20261030034408 | Môi trường: stag (UAT trong README dự án)
- Tiến độ: 3/5 · PASS 2 · FAIL 0 · BLOCKED 1 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 4/4
- Vệ sinh dữ liệu: SẠCH
- Phân tầng đã dùng: T1 0 · T2 4 · T3 0
- Lane đã chạy: ui 5 · api 0 · security 0 · perf 0 · et 0

## Giới hạn của phép đo này
- Đạt khi popup có câu «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» và nêu hồ sơ trùng (D-08, 2026-10-02).
- INT06_02 vẫn Blocked vì Q-MTTQ-103 chưa chốt hành vi khi không trùng.
- Bấm «Vẫn tạo hồ sơ này» có lưu hay không vẫn thuộc Q-MTTQ-102, không chấm ở lượt này.

## Kết quả
### INT06_03 — Passed
- Thực tế: Rời màn tới https://ubmattran-caobang.ddns.net/admin/Home. Form vào lại còn nội dung cũ: không. Popup đủ câu cảnh báo và nêu hồ sơ trùng. API check trước lúc Lưu: 1 hồ sơ. Mã gốc: KN-20261030-2FF42088. Số hồ sơ: 2.
- Sàn: Passed
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\20261030034408\evidence\INT06_03__dialog.png
### INT06_04 — Passed
- Thực tế: Popup đủ câu cảnh báo và nêu hồ sơ trùng. API check trước lúc Lưu: 3 hồ sơ. Mã gốc: KN-20261030-E84BAF6A. POST: 200,302,200. Số hồ sơ: 2.
- Sàn: Passed
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\20261030034408\evidence\INT06_04__dialog.png
### INT06_05 — Blocked · ENV
- Thực tế: page.goto: net::ERR_ABORTED at https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual
Call log:
  - navigating to "https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual", waiting until "domcontentloaded"


## Dọn dẹp
- Đã gọi DELETE: 204, 204, 204, 204
- Còn sót trên danh sách đang dùng: 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Ghi trong kết quả từng case, mục ô thời gian | Nếu form không có ô thời gian, tách case «thời gian không nhập được» | chưa |