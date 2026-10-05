> CẢNH BÁO: lượt này INVALIDATED. Form CreateManual chưa submit được vì còn «Trường này là bắt buộc». Câu «không có hộp thoại» không phải kết quả sản phẩm. Cấm trích số sang báo cáo khác.

# Báo cáo kiểm thử — MTTQ

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual
- Commit / phiên bản: d36e2d4 (working tree có thay đổi local chưa commit) | Tài khoản: admin_A
- Thời điểm: 2026-10-02T06:49:55.754Z → 2026-10-02T06:50:48.377Z
- Run ID: 202610020649 | Môi trường: stag (UAT trong README dự án)
- Tiến độ: 5/5 · PASS 0 · FAIL 0 · BLOCKED 5 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 4/4
- Vệ sinh dữ liệu: SẠCH
- Phân tầng đã dùng: T1 0 · T2 4 · T3 0
- Lane đã chạy: ui 5 · api 0 · security 0 · perf 0 · et 0

## Giới hạn của phép đo này
- Phần chữ cảnh báo và việc có được lưu hay không chưa chấm Đạt/Không đạt vì Q-MTTQ-102 và Q-MTTQ-103 chưa có đáp án.
- Sàn (không 5xx, không stack trace) được ghi riêng trong từng case.
- INT06_05 không chạy vì thiếu tài khoản thứ hai.

## Kết quả
### INT06_01 — Blocked · SPEC
- Thực tế: Hộp thoại lần so sánh: không. Chữ: (không có hộp thoại). POST status sau lúc lưu: 200,302,200. Số hồ sơ: 2. 5xx: 0. Ô thời gian: ReceivedAt.
- Sàn: Passed
- Câu hỏi: Q-MTTQ-102
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020649\evidence\INT06_01__dialog.png
### INT06_02 — Blocked · SPEC
- Thực tế: Hộp thoại: không. Chữ: (không có hộp thoại). Hồ sơ tìm thấy: 1. 5xx: 0. Ô thời gian: ReceivedAt.
- Sàn: Passed
- Câu hỏi: Q-MTTQ-103
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020649\evidence\INT06_02__dialog.png
### INT06_03 — Blocked · SPEC
- Thực tế: Rời màn tới https://ubmattran-caobang.ddns.net/admin/Home. Form vào lại còn nội dung cũ: không. Hộp thoại lần 2: không. Chữ: (không). Số hồ sơ: 2. Ô thời gian: ReceivedAt.
- Sàn: Passed
- Câu hỏi: Q-MTTQ-102
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020649\evidence\INT06_03__dialog.png
### INT06_04 — Blocked · SPEC
- Thực tế: Hộp thoại lần so sánh: không. Chữ: (không có hộp thoại). POST status sau lúc lưu: 200,302,200. Số hồ sơ: 2. 5xx: 0. Ô thời gian: ReceivedAt.
- Sàn: Passed
- Câu hỏi: Q-MTTQ-102
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020649\evidence\INT06_04__dialog.png
### INT06_05 — Blocked · ACCOUNT
- Thực tế: account.md chỉ có alias admin_A. Case cần hai phiên user_nhap_hoso_1 và user_nhap_hoso_2. Không bịa tài khoản thứ hai.
- Câu hỏi: Q-MTTQ-106

## Dọn dẹp
- Đã gọi DELETE: 204, 204, 204, 204, 204, 204, 204
- Còn sót trên danh sách đang dùng: 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Ghi trong kết quả từng case, mục ô thời gian | Nếu form không có ô thời gian, tách case «thời gian không nhập được» | chưa |