# HKG — Sổ trạng thái chạy hiện tại

URL nguồn: https://hopkhonggiay.ddns.net · Đối soát 2026-10-23T09:01:01.080Z · phiên bản/tài khoản/thời điểm tại nguồn từng ID. Không phải lượt chạy mới.

Nguồn duy nhất để tra cứu toàn bộ 2.586 ID: RUN-STATUS.json và RUN-STATUS.csv. EXECUTION-REGISTRY.json giữ lịch sử nhập theo ID và nguồn bằng chứng; báo cáo batch là bằng chứng gốc.

| Phân loại | Số ID |
|---|---:|
| Đã có kết quả trong workbook/nguồn chốt | 2161 |
| Kết quả bị hủy, cần đo lại | 30 |
| Chưa có kết quả thực thi | 255 |
| Chưa xác minh được kết quả cá nhân | 136 |
| Đã có ghi nhận lịch sử, chưa xác minh đủ artifact | 4 |

- PASS: 1227
- OBSERVED: 35
- FAIL: 245
- BLOCKED: 492
- RECORDED: 162

Đồng bộ sau mỗi nhóm: node projects/HKG/sync-run-status.js. Lệnh này ghi RUN-STATUS.json, RUN-STATUS.csv và cột K của testcase_HKG.xlsx. Sheet Tổng quan đếm bằng công thức trên cột K: chưa chạy chỉ là nhãn Not test. Lượt đang chạy, nguồn INVALIDATED, JSON rỗng, thiếu fingerprint hoặc thiếu artifact không được nhập verdict. Chốt QA được giữ khi chưa có lượt thực thi mới hơn.

[Danh sách từng ID](RUN-STATUS.csv) · [Kiểm toán đồng bộ](STATUS-SYNC-AUDIT.json)
