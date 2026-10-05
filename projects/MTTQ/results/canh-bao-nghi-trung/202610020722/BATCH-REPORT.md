
> CẢNH BÁO: lượt này INVALIDATED. Cấm trích số sang báo cáo khác.
# Báo cáo kiểm thử — MTTQ

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual
- Commit / phiên bản: d36e2d4 | Tài khoản: QA-AT-mttq-xa-a và QA-AT-mttq-xa-b (mật khẩu không ghi vào báo cáo)
- Thời điểm: 2026-10-02T07:22:37.617Z → 2026-10-02T07:23:04.315Z
- Run ID: 202610020722 | Môi trường: stag (UAT trong README dự án)
- Tiến độ: 5/5 · PASS 0 · FAIL 0 · BLOCKED 5 · INVALIDATED 5
- Cổng dụng cụ đo: ĐẠT — self-test 4/4
- Vệ sinh dữ liệu: INVALIDATED — trùng byte với case trước; trùng byte với case trước; trùng byte với case trước
- Phân tầng đã dùng: T1 0 · T2 4 · T3 0
- Lane đã chạy: ui 5 · api 0 · security 0 · perf 0 · et 0

## Giới hạn của phép đo này
- Đạt khi popup có câu «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» và nêu hồ sơ trùng (D-08, 2026-10-02).
- INT06_02 vẫn Blocked vì Q-MTTQ-103 chưa chốt hành vi khi không trùng.
- Bấm «Vẫn tạo hồ sơ này» có lưu hay không vẫn thuộc Q-MTTQ-102, không chấm ở lượt này.

## Kết quả
### INT06_01 — Blocked · ENV
- Thực tế: Không chạy hết bước: page.evaluate: Execution context was destroyed, most likely because of a navigation
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020722\evidence\INT06_01__fail.png
### INT06_02 — Blocked · ENV
- Thực tế: Không chạy hết bước: page.evaluate: Execution context was destroyed, most likely because of a navigation
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020722\evidence\INT06_02__fail.png
### INT06_03 — Blocked · ENV
- Thực tế: Không chạy hết bước: page.evaluate: Execution context was destroyed, most likely because of a navigation
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020722\evidence\INT06_03__fail.png
### INT06_04 — Blocked · ENV
- Thực tế: Không chạy hết bước: page.evaluate: Execution context was destroyed, most likely because of a navigation
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020722\evidence\INT06_04__fail.png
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