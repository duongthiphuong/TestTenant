# Quyết định đã chốt — HKG (Họp không giấy)

Nghiệp vụ / kỹ thuật **đã được người xác nhận** nhưng chưa (hoặc chưa đủ) trong tài liệu nguồn.
Agent bắt buộc đọc file này trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`, không phải ở đây.

Ngày ghi dạng tuyệt đối — file này sống lâu hơn trí nhớ người viết ra nó.

---

### D-01 · Môi trường test là dev/test, dữ liệu giả
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** `https://qctech.ddns.net:44383/` là môi trường **test/dev**, **không** chứa dữ liệu
  thật của người dùng.
- **Hệ quả:** được chạy lane `security`, được chạy case tải nặng. Vẫn phải dọn dữ liệu sau mỗi
  case (`D-01` của v1.1) và đặt tiền tố `QA-AUTOTEST`.

### D-02 · Được mutate dữ liệu tự do
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** được tạo/sửa/xoá phiên họp, tài liệu, phiếu biểu quyết thoải mái.
- **Ràng buộc còn lại:** dọn ngay sau từng case, không dồn cuối batch.

### D-03 · Chỉ có một hệ đang chạy
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** không có hệ demo/staging song song. Không cần cảnh báo "chạy nhầm hệ" trong README.
- **Lưu ý khi đổi:** nếu về sau có hệ thứ hai, phải cập nhật `README.md` §6 ngay — chạy nhầm hệ
  **không** làm script chết, nó cho ra báo cáo hợp lý và sai (`E-02`).
