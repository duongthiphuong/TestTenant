# HKG — Sổ trạng thái chạy hiện tại

URL nguồn: https://imeeting.ddns.net · Đối soát 2026-12-08T03:31:28.174Z · phiên bản/tài khoản/thời điểm tại nguồn từng ID. Không phải lượt chạy mới.

Nguồn duy nhất để tra cứu toàn bộ 2.757 ID: RUN-STATUS.json và RUN-STATUS.csv. EXECUTION-REGISTRY.json giữ lịch sử nhập theo ID và nguồn bằng chứng; báo cáo batch là bằng chứng gốc.

| Phân loại | Số ID |
|---|---:|
| Đã có kết quả trong workbook/nguồn chốt | 2648 |
| Chưa có kết quả thực thi | 109 |

- PASS: 1832
- FAIL: 410
- BLOCKED: 389
- RECORDED: 5
- OBSERVED: 12

Đồng bộ sau mỗi nhóm: node projects/HKG/sync-run-status.js. Lệnh này ghi RUN-STATUS.json, RUN-STATUS.csv và cột K của testcase_HKG.xlsx. Sheet Tổng quan đếm bằng công thức trên cột K: chưa chạy chỉ là nhãn Not test. Lượt đang chạy, nguồn INVALIDATED, JSON rỗng, thiếu fingerprint hoặc thiếu artifact không được nhập verdict. Chốt QA được giữ khi chưa có lượt thực thi mới hơn.

[Danh sách từng ID](RUN-STATUS.csv) · [Kiểm toán đồng bộ](STATUS-SYNC-AUDIT.json)
