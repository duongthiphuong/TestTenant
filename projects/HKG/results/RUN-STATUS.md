# HKG — Sổ trạng thái chạy hiện tại

URL nguồn: https://hopkhonggiay.ddns.net · Đối soát 2026-10-21T11:43:24.224Z · phiên bản/tài khoản/thời điểm tại nguồn từng ID. Không phải lượt chạy mới.

Nguồn duy nhất để tra cứu toàn bộ 2.940 ID: RUN-STATUS.json/CSV và sheet Sổ trạng thái run. EXECUTION-REGISTRY.json giữ lịch sử nhập theo ID và nguồn bằng chứng; báo cáo batch là bằng chứng gốc.

| Phân loại | Số ID |
|---|---:|
| Đã có kết quả trong workbook/nguồn chốt | 2376 |
| Kết quả bị hủy, cần đo lại | 30 |
| Chưa có kết quả thực thi | 210 |
| Chưa xác minh được kết quả cá nhân | 247 |
| Đã có ghi nhận lịch sử, chưa xác minh đủ artifact | 77 |

- PASS: 1245
- OBSERVED: 61
- FAIL: 271
- BLOCKED: 644
- RECORDED: 155

Đồng bộ sau mỗi nhóm: node projects/HKG/sync-run-status.js --apply. Lượt đang chạy, nguồn INVALIDATED, JSON rỗng, thiếu fingerprint hoặc thiếu artifact không được nhập verdict. Chốt QA được giữ khi chưa có lượt thực thi mới hơn.

[Danh sách từng ID](RUN-STATUS.csv) · [Kiểm toán đồng bộ](STATUS-SYNC-AUDIT.json)
