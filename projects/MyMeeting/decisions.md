# Quyết định đã chốt — MyMeeting (Bóc băng cuộc họp)

Nghiệp vụ / kỹ thuật **đã được người xác nhận** nhưng chưa (hoặc chưa đủ) trong tài liệu nguồn.
Agent bắt buộc đọc file này trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`, không phải ở đây.

Ngày ghi dạng tuyệt đối — file này sống lâu hơn trí nhớ người viết ra nó.

---

### D-01 · Phạm vi đợt test đầu là TÍCH HỢP, không phải chất lượng AI
- **Chốt:** 2026-08-19 · PO (qua QA)
- **Kết luận:** đợt này test việc nhúng **phiên họp trực tuyến · chi tiết bóc băng · cấu hình** của
  MyMeeting vào hệ thống **Họp không giấy (eCabinet)** — xem `projects/HKG`.
- **Hệ quả:** transcript sai chữ **không phải mục tiêu đợt này**. Vẫn ghi lại quan sát để làm mốc
  so sánh, nhưng không chấm đạt/không đạt (`K-01`).

### D-02 · Chất lượng AI test lại SAU khi train xong model
- **Chốt:** 2026-08-19 · PO (qua QA)
- **Kết luận:** kế hoạch là test tích hợp trước → bên phát triển train lại model AI → **model xong
  mới test lại chất lượng**. Chất lượng hiện tại được PO đánh giá "khá ổn/khá đạt".
- **Hệ quả:** mọi số đo chất lượng lấy trong đợt này chỉ có giá trị **làm mốc**, và chỉ so sánh
  được với đợt sau nếu báo cáo có ghi **phiên bản model** (`E-02`) — xem `pending/` Q-MYM-19.
- **Lưu ý khi đổi:** ngưỡng chất lượng vẫn **chưa ai chốt** (Q-MYM-09). Có model mới mà vẫn chưa có
  ngưỡng thì đợt sau lặp lại đúng thế bí này.

### D-04 · Bộ audio test được commit thẳng vào repo
- **Chốt:** 2026-08-19 · QA (sau khi được cảnh báo về rủi ro)
- **Kết luận:** `Audio_data_test/` (738 MB) và audio trong `docs/` (~2 GB) **commit vào git**, không
  đưa vào `.gitignore`.
- **Đã cân nhắc và chấp nhận:** repo nặng thêm ~2,7 GB, git không diff được file nhị phân, và nếu
  sau này PO trả lời là **không được lưu ghi âm họp thật** thì phải viết lại lịch sử git (như vụ
  TestTenant 2026-08-07).
- **Chưa chốt, vẫn treo:** *được phép dùng* ghi âm họp thật làm dữ liệu test hay không, và xoá dữ
  liệu QA tạo trên hệ thống bằng API nào — xem `pending/` Q-MYM-16.

### D-03 · Tài khoản test MyMeeting đã có
- **Chốt:** 2026-08-19 · PO cấp
- **Kết luận:** có một tài khoản dùng được trên `https://mymeeting.vn/`, lưu trong `account.md`
  (đã `.gitignore`). Trong mọi file kết quả gọi là **`user_QC`** (`D-04`).
- **Còn thiếu:** tài khoản thứ hai khác chủ sở hữu (để kiểm truy cập chéo) và tài khoản phía HKG —
  xem `pending/` Q-MYM-05, Q-MYM-06.
