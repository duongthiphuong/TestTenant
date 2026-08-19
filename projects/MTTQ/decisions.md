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
- **Kết luận:** dùng `docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` (30 chức năng).
- **Bẫy:** bản `THAM-KHAO-V4` (44 chức năng) trông rất giống và **đã gây nhầm một lần**. Nó kế thừa
  phạm vi cổng thông tin V4 cũ — có nguyên một khối CMS tin bài / thư viện ảnh / thăm dò ý kiến /
  nhuận bút **không có** trong bản chính thức.
- **Đã đổi tên thành `KHONG-DUNG-danh-sach-chuc-nang-THAM-KHAO-V4.xlsx`** (2026-08-19) — giữ lại vì
  vẫn cần đối chiếu khi chốt phạm vi với khách (xem `pending/` Q về 30 vs 44 chức năng), nhưng tiền
  tố khiến không ai mở nhầm nữa. Một luật trong `decisions.md` chỉ bảo vệ được người **đã đọc** nó;
  đổi tên file bảo vệ cả người chưa đọc.

### D-04 · Luồng gửi báo cáo có bước xác nhận không ghi trong TC
- **Chốt:** 2026-08-13 · quan sát UI thật
- **Kết luận:** `Gửi → chọn Đơn vị nhận → click ngoài dropdown → Gửi → **Đồng ý**`.
  Step trong TC là **danh sách kiểm tối thiểu**, không phải kịch bản đầy đủ. Thấy nút liên quan
  luồng (Xem phụ lục, Danh sách đơn vị đã gửi, multi-select) thì phải thao tác hoặc ghi nhận.

### D-05 · 15 lỗi trong hai sổ đã được QA log lên ADO
- **Chốt:** 2026-08-19 · QA tự log
- **Phạm vi:** `defects/BUG-LIST-phanquyen.md` (12 lỗi) và `defects/BUG-LIST-tongquan.md` (3 lỗi).
- **Còn thiếu để đúng `H-04`:** mỗi mục trong hai sổ **chưa có link ngược** về work item. `H-04`
  quy định sổ trong repo là nguồn sự thật và mỗi mục phải kèm link dạng
  `/_sprints/taskboard/<team>/<sprint>?workitem=<id>`.
- **Vì sao cần:** không có link thì lần recheck sau không biết lỗi nào ứng với ticket nào, và khi
  dev báo "đã fix #xxxx" thì phải dò tay. Bổ sung ID khi tiện.
