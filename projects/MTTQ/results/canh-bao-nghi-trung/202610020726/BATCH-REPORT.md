# Báo cáo kiểm thử — MTTQ

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual
- Commit / phiên bản: d36e2d4 | Tài khoản: QA-AT-mttq-xa-a và QA-AT-mttq-xa-b (mật khẩu không ghi vào báo cáo)
- Thời điểm: 2026-10-02T07:26:28.958Z → 2026-10-02T07:28:39.868Z
- Run ID: 202610020726 | Môi trường: stag (UAT trong README dự án)
- Tiến độ: 5/5 · PASS 0 · FAIL 4 · BLOCKED 1 · INVALIDATED 0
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
- Thực tế: Không thấy popup cảnh báo. API check trước lúc Lưu: 0 hồ sơ. Mã gốc: KN-20261002-CE58EFD7. POST: 200,302,200. Số hồ sơ: 2.
- Sàn: Passed
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020726\evidence\INT06_01__dialog.png
### INT06_02 — Blocked · SPEC
- Thực tế: Hộp thoại: không. Chữ: (không có hộp thoại). Hồ sơ tìm thấy: 1. 5xx: 0. Ô thời gian: cvReceivedAt.
- Sàn: Passed
- Câu hỏi: Q-MTTQ-103
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020726\evidence\INT06_02__dialog.png
### INT06_03 — Failed
- Thực tế: Rời màn tới https://ubmattran-caobang.ddns.net/admin/Home. Form vào lại còn nội dung cũ: không. Không thấy popup cảnh báo. API check trước lúc Lưu: 0 hồ sơ. Mã gốc: KN-20261002-75B28966. Số hồ sơ: 2.
- Sàn: Passed
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020726\evidence\INT06_03__dialog.png
### INT06_04 — Failed
- Thực tế: Không thấy popup cảnh báo. API check trước lúc Lưu: 0 hồ sơ. Mã gốc: KN-20261002-62EDE5D3. POST: 200,302,200. Số hồ sơ: 2.
- Sàn: Passed
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020726\evidence\INT06_04__dialog.png
### INT06_05 — Failed
- Thực tế: Không thấy popup cảnh báo. API check phiên 2: 0 hồ sơ. Mã phiên 1: KN-20261002-0CAAD12F. Số hồ sơ: 2. URL phiên 2: https://ubmattran-caobang.ddns.net/admin/Petitions?CurrentPage=1&PageSize=10&AccessMode=Processing
- Sàn: Passed
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020726\evidence\INT06_05__dialog.png

## Dọn dẹp
- Đã gọi DELETE: 204, 204, 204, 204, 204, 204, 204, 204, 204
- Còn sót trên danh sách đang dùng: 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Ghi trong kết quả từng case, mục ô thời gian | Nếu form không có ô thời gian, tách case «thời gian không nhập được» | chưa |