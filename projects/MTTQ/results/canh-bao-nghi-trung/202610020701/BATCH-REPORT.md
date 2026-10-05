# Báo cáo kiểm thử — MTTQ

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual
- Commit / phiên bản: d36e2d4 | Tài khoản: QA-AT-mttq-xa-a và QA-AT-mttq-xa-b (mật khẩu không ghi vào báo cáo)
- Thời điểm: 2026-10-02T07:01:53.794Z → 2026-10-02T07:03:03.610Z
- Run ID: 202610020701 | Môi trường: stag (UAT trong README dự án)
- Tiến độ: 5/5 · PASS 0 · FAIL 0 · BLOCKED 5 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 4/4
- Vệ sinh dữ liệu: SẠCH
- Phân tầng đã dùng: T1 0 · T2 4 · T3 0
- Lane đã chạy: ui 5 · api 0 · security 0 · perf 0 · et 0

## Giới hạn của phép đo này
- Phần chữ cảnh báo và việc có được lưu hay không chưa chấm Đạt/Không đạt vì Q-MTTQ-102 và Q-MTTQ-103 chưa có đáp án.
- Sàn (không 5xx, không stack trace) được ghi riêng trong từng case.
- INT06_05 không chạy xong: form đăng nhập của phiên 2 không có ô `#LoginInput_Password` trong 30 giây.

## Kết quả
### INT06_01 — Blocked · SPEC
- Thực tế: Hộp thoại lần so sánh: không. Chữ: (không có hộp thoại). POST status sau lúc lưu: 200,302,200. Số hồ sơ: 0. 5xx: 0. Ô thời gian: cvReceivedAt.
- Sàn: Passed
- Câu hỏi: Q-MTTQ-102
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020701\evidence\INT06_01__dialog.png
### INT06_02 — Blocked · SPEC
- Thực tế: Hộp thoại: không. Chữ: (không có hộp thoại). Hồ sơ tìm thấy: 0. 5xx: 0. Ô thời gian: cvReceivedAt.
- Sàn: Passed
- Câu hỏi: Q-MTTQ-103
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020701\evidence\INT06_02__dialog.png
### INT06_03 — Blocked · SPEC
- Thực tế:  Rời màn tới https://ubmattran-caobang.ddns.net/admin/Home. Form vào lại còn nội dung cũ: không. Hộp thoại lần 2: không. Chữ: (không). Số hồ sơ: 0. Ô thời gian: cvReceivedAt.
- Sàn: Passed
- Câu hỏi: Q-MTTQ-102
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020701\evidence\INT06_03__dialog.png
### INT06_04 — Blocked · SPEC
- Thực tế: Hộp thoại lần so sánh: không. Chữ: (không có hộp thoại). POST status sau lúc lưu: 200,302,200. Số hồ sơ: 0. 5xx: 0. Ô thời gian: cvReceivedAt.
- Sàn: Passed
- Câu hỏi: Q-MTTQ-102
- Bằng chứng: projects\MTTQ\results\canh-bao-nghi-trung\202610020701\evidence\INT06_04__dialog.png
### INT06_05 — Blocked · ENV
- Thực tế: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_Password')


## Dọn dẹp
- API của `QA-AT-mttq-xa-a` không thấy hồ sơ vừa tạo (0 dòng). Admin tìm thấy 7 hồ sơ và đã xóa, cả 7 lần trả 204.
- Sau khi xóa, lọc `QA-AUTOTEST nghi trùng` còn 0.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Ghi trong kết quả từng case, mục ô thời gian | Nếu form không có ô thời gian, tách case «thời gian không nhập được» | chưa |