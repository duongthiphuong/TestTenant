# UQ_41 — cần kiểm tra thêm theo yêu cầu QA 19/10/2026

- **Đây là đầu việc thực thi, không phải câu hỏi nghiệp vụ:** D-40 N5.2 đã chốt.
- **Nguồn:** results/wave3-uq41-d40-2026-10-19T04-52-44/BATCH-REPORT.md.
- **Hiện trạng:** BLOCKED: POST /api/meeting/{id}/delegate ở bước A ủy quyền B trả HTTP 500; API đọc lại không có ủy quyền. Chưa đo cảnh báo bận ở C. Nhãn Unknown, chưa loại trừ fixture API. Cleanup bốn phiên của lượt 04:52 đọc lại 0; báo cáo có quét runId còn 0.
- **Việc còn lại:** Gỡ lỗi tiền đề/đối chứng fixture, sau đó đo hai phiên trùng giờ: B chưa xác nhận thì C được gửi không cảnh báo; B đã xác nhận thay A thì C gửi phải cảnh báo bận. Không dùng FAIL cũ về tự hủy cùng phiên để log.
- **Ticket lỗi chặn:** [ADO #8384](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8384), QA đã yêu cầu log và Priority 1. Lỗi lưu HTTP 500 đã có ticket; kiểm cảnh báo bận vẫn cần thực hiện sau khi tiền đề hoạt động.
- **Điền vào:** results/QA-FAILURE-REVIEW.json mục HKG_UQ_41 sau khi kiểm được hai nhánh.
