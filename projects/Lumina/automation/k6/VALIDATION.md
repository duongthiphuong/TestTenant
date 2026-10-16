# Kiểm tra bộ k6 Lumina

- Đã đọc các bundle frontend thực tế; contract và nguồn ở CONTRACT.md.
- 20 self-test cục bộ đạt: SSE delta/cumulative/final, heartbeat/CRLF/multiline, lỗi trong HTTP 200, cắt stream, sai session, placeholder, RSA và vòng đời chat/cleanup bằng mock.
- k6 inspect nạp thành công workflow đầy đủ và lịch 30 giây / 5 phút / 30 giây.
- node --check nạp cú pháp launcher và script thành công.
- Chưa chạy canary hoặc load test; chưa xác nhận runtime API trên tài khoản thật.
- Không tạo/xoá dữ liệu trên site trong lần chuẩn bị này.
- account.md hiện có 2 cặp credential; QA bổ sung đủ danh tính trước khi chạy.
- TTFT chưa đo; báo null theo giới hạn buffered SSE.
