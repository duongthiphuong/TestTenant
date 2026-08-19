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

### D-04 · Sắp tích hợp Phiếu biểu quyết vào module Meeting
- **Chốt:** 2026-08-19 · QA thông báo
- **Nội dung:** module **Phiếu biểu quyết** sẽ được tích hợp vào module **Meeting (Tham gia phiên
  họp)**. Chưa làm xong tại thời điểm ghi.
- **Bối cảnh:** tài liệu test hiện ghi hạn chế *«Chưa tích hợp với Tham gia phiên họp nên chưa khởi
  chạy được phiếu từ nơi sử dụng (Phiên họp)»*. Đây chính là thứ sắp được gỡ.

**Hệ quả cho việc test — ba điều:**

1. **Trạng thái case hiện tại:** case chạy phiếu **từ trong phiên họp** vẫn là `BLOCKED`, **không
   phải `FAIL`**. Chưa có chức năng thì không có gì để hỏng (`E-05`).
2. **Chuẩn bị case trước.** Luồng đã biết đủ để soạn: `Tạo phiếu / chọn từ mẫu → Khởi chạy →
   Thực hiện biểu quyết → Kết thúc (tự động hoặc dừng thủ công) → Công bố kết quả`. Soạn sẵn thì
   dev xong là chạy được ngay, không mất một vòng chờ.
3. **Luật chặn đã biết phải phủ ngay từ đầu** (nguồn: `Thao tác cho từng thành phần tham gia.xlsx`):
   - Phải **xác nhận tham gia** *hoặc* **đồng ý ủy quyền** mới được **khởi chạy phiếu**
   - Phải xác nhận tham gia *hoặc* đồng ý ủy quyền mới được **biểu quyết** — không thì hiện cảnh báo
   - Phải xác nhận tham gia *hoặc* đồng ý ủy quyền mới bấm được **Xem kết quả** (với phiếu gắn phiên họp)

**Cần theo dõi khi tích hợp xong:** hai bộ tên trạng thái phiếu (`Q-HKG-05`) rất có thể được thống
nhất lại trong lần tích hợp này — kiểm lại tên hiển thị **sau** khi dev xong, đừng chốt theo tài
liệu cũ.
