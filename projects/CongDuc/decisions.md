# Quyết định đã chốt — CongDuc

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

---

### D-01 · Tên thư mục repo là CongDuc
- **Chốt:** 2026-11-17 · QA (Phuong)
- **Kết luận:** folder dự án = `projects/CongDuc/`. Brand trên UI hiện là «Di tích» — không đổi tên folder theo brand cho tới khi Q-CONGDUC-10 chốt tên báo cáo.
- **Ảnh hưởng:** mọi đường dẫn báo cáo, `bug-routing.yml`, mã câu hỏi `Q-CONGDUC-*`.

### D-02 · UAT được mutate dữ liệu
- **Chốt:** 2026-11-18 · QA (Phuong) — đóng Q-CONGDUC-01
- **Kết luận:** trên `https://congduclangson.ddns.net/` **được** tạo / sửa / xoá dữ liệu khi test.
- **Ảnh hưởng:** case ghi được chạy; bắt buộc cleanup sau case (`D-01` framework); prefix `QA-AUTOTEST` phải dọn trước khi báo xong.

### D-03 · UAT không chứa dữ liệu thật của người dùng
- **Chốt:** 2026-11-18 · QA (Phuong) — đóng Q-CONGDUC-02
- **Kết luận:** môi trường UAT **không** có dữ liệu thật người dùng.
- **Ảnh hưởng:** không cần cảnh báo ⛔ PII môi trường; vẫn không ghi credential / PII vào artifact (`D-04` framework).

### D-04 · Phạm vi đợt này = thanh toán QR (bán vé + công đức)
- **Chốt:** 2026-11-18 · QA (Phuong) theo Dev (Minh)
- **Kết luận:** tập trung test **thanh toán QR** đang áp dụng vào hai chức năng **bán vé** và **công đức**. CMS host / multi-tenant / biên tập **ngoài** đợt này trừ khi QA mở rộng.
- **Ảnh hưởng:** README §3 · §4.1–4.2; chưa đủ để đóng hết Q-CONGDUC-03 (vẫn thiếu đặc tả đầy đủ / entry URL).

### D-05 · Mock VietinBank mặc định auto-pay ~3 giây sau khi xuất/tạo QR
- **Chốt:** 2026-11-18 · Dev (Minh) + đối chiếu mock UI (log «auto-pay sau 3s»; Settings «Tự động thanh toán khi tạo QR»)
- **Kết luận:** sau khi tạo QR thành công, simulator tự gửi thanh toán/notify; cấu hình hiện ~**3 giây**. Tester vẫn có thể Pay thủ công hoặc đổi kịch bản.
- **Ảnh hưởng:** case happy path chờ ≥3s (+ buffer); case lỗi phải **tắt/đổi** auto-pay trước; trả về mặc định sau case (README §7).

### D-06 · UAT không nối ngân hàng thật — dùng mock VietinBank
- **Chốt:** 2026-11-18 · Dev (Minh)
- **Kết luận:** không assert hành vi NH production. Dụng cụ: `https://vietinbank-simulator.ddns.me/` (Pay theo hóa đơn, Balance CK trực tiếp không hóa đơn, kịch bản lỗi, đối soát).
- **Ảnh hưởng:** mọi báo cáo thanh toán ghi cả URL CongDuc và URL mock (`E-02`).

### D-07 · Entry UI bán vé / công đức trên UAT (đo UI 2026-11-18)
- **Chốt:** 2026-11-18 · QA probe UI — đóng Q-CONGDUC-11
- **Kết luận:** Nghiệp vụ nằm trên **tenant di tích**, không phải host Default.
  - Site mẫu: `…/denkycung` (Đền Kỳ Cùng), `…/denmaudongdang` (Đền mẫu Đồng Đăng); root `…/congduclangson` (Công Đức Lạng Sơn) quản lý nhiều đền.
  - **Công đức (public):** `/{tenant}/#dt-cong-duc` — form + «Tạo mã QR» / «Xác nhận & tạo mã QR».
  - **Bán vé:** `/{tenant}/ban-ve` (quầy), `/{tenant}/mua-ve` (online), `/{tenant}/soat-ve`.
  - **Admin:** `/{tenant}/Admin` → menu **CÔNG ĐỨC** / **BÁN VÉ** (vd Dashboard `…/Admin/Merit/CongDuc/Dashboard`, `…/Admin/Merit/BanVe/…`).
  - Feature: `Merit.CongDuc`, `Merit.BanVe`, `Portal.Payment` (Penny).
- **Ảnh hưởng:** mọi case thanh toán QR bắt đầu từ URL tenant trên; host `congduclangson.ddns.net/` alone không đủ.
