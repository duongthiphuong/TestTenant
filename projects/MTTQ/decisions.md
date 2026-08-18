# Quyết định đã chốt — MTTQ Cao Bằng

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

---

### D-01 · Luồng thật khác tài liệu `WORKFLOW_V4.md`
- **Chốt:** 2026-08-06 · xác minh trên UAT
- **Kết luận:** khi tài liệu và hệ thống thật lệch nhau, **hệ thống thật là căn cứ để viết test**,
  nhưng chênh lệch đó phải được ghi thành câu hỏi gửi khách — không tự coi tài liệu là sai.

### D-02 · Đăng báo cáo cần HĐND phê duyệt
- **Chốt:** 2026-08-06 · trả lời cho câu hỏi #7
- **Kết luận:** không phải publish-on-submit. Gửi xong vẫn phải qua bước phê duyệt.

### D-03 · Danh sách chức năng dùng bản CHÍNH THỨC
- **Chốt:** trước 2026-08-06
- **Kết luận:** dùng `docs/danh-sach-chuc-nang-CHINH-THUC.xlsx`.
  **Không** dùng bản `THAM-KHAO-V4` trông rất giống — đây là bẫy đã dính một lần.

### D-04 · Luồng gửi báo cáo có bước xác nhận không ghi trong TC
- **Chốt:** 2026-08-13 · quan sát UI thật
- **Kết luận:** `Gửi → chọn Đơn vị nhận → click ngoài dropdown → Gửi → **Đồng ý**`.
  Step trong TC là **danh sách kiểm tối thiểu**, không phải kịch bản đầy đủ. Thấy nút liên quan
  luồng (Xem phụ lục, Danh sách đơn vị đã gửi, multi-select) thì phải thao tác hoặc ghi nhận.
