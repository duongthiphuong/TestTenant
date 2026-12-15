# Câu hỏi chưa ai chốt — ELearning

Chốt được rồi thì chuyển sang `../decisions.md` (hoặc lấp `⚠` trong README) và **xoá khỏi đây** (`K-03`).

Mã `Q-EL-<nn>` đánh số liên tục, **không dùng lại**.

---

### Q-EL-01 · Tài khoản test theo từng vai trò (alias + quyền)
- **Phát sinh:** `Tong-quan` §2 liệt kê nhiều nhóm user; chưa có `account.md`
- **Điền vào:** `README.md` §2 — cột «Có tài khoản test chưa»; tạo `account.md` (gitignore)
- **Ảnh hưởng:** mọi case cần đăng nhập / phân quyền → BLOCKED đến khi có hệ (D-05: hỏi sau)
- **Cần ai trả lời:** PO / Dev / QA lead — **khi có môi trường**

---

### Q-EL-02 · BASE_URL môi trường test (dev/stag/uat) và cấp môi trường
- **Phát sinh:** tài liệu không ghi URL; Dev mới bắt đầu (D-05)
- **Điền vào:** `README.md` §6 — BASE_URL
- **Ảnh hưởng:** không chạy được batch (`E-02`) — **chưa cần** trong giai đoạn tìm hiểu
- **Cần ai trả lời:** PO / Dev — **khi có môi trường**

---

### Q-EL-03 · Có mấy hệ đang chạy cùng lúc (AdminCenter / TenantAdmin / web dân / …)?
- **Phát sinh:** `Tong-quan` mô tả nhiều cổng; chưa có môi trường
- **Điền vào:** `README.md` §6 — «Hệ khác cùng tồn tại»
- **Ảnh hưởng:** chạy nhầm hệ → báo cáo sạch nhưng sai (`E-02`)
- **Cần ai trả lời:** PO / Dev — **khi có môi trường**

---

### Q-EL-04 · Bảng trạng thái lớp chính thức trên UI (vòng đời × công khai × «Cần kiểm tra»)
- **Phát sinh:** BA đề xuất tách ba thông tin; vẫn «cần bổ sung» cách hiển thị / điều kiện sửa–chốt
- **Điền vào:** `README.md` §4.1 — bảng trạng thái
- **Ảnh hưởng:** case chuyển trạng thái lớp, công bố, khóa
- **Cần ai trả lời:** BA

---

### Q-EL-05 · Dấu «Cần kiểm tra» trên lớp/buổi: khi nào chặn chốt; ai bỏ dấu; sửa sau khóa?
- **Phát sinh:** MVP chức năng STT 23 + phản hồi BA; Q2 còn đề xuất chặn khóa khi thiếu điểm danh
- **Điền vào:** `README.md` §4.1 — nhánh rẽ / điểm không quay lui
- **Ảnh hưởng:** case khóa lớp, negative thiếu điểm danh
- **Cần ai trả lời:** BA

---

### Q-EL-06 · Luồng tin: ai duyệt; một người vừa soạn vừa duyệt được không; gỡ bài về đâu?
- **Phát sinh:** MVP Q14 «Đồng ý, cần bổ sung»
- **Điền vào:** `README.md` §4.3
- **Ảnh hưởng:** case CMS tin / trang công khai
- **Cần ai trả lời:** BA

---

### Q-EL-07 · Trên môi trường test hiện tại có được mutate (tạo/sửa/xoá) không?
- **Phát sinh:** tài liệu nói MVP dùng dữ liệu mẫu — chưa chốt policy test
- **Điền vào:** `README.md` §6 — Được mutate dữ liệu
- **Ảnh hưởng:** case ghi vs chỉ quan sát
- **Cần ai trả lời:** PO / Dev — **khi có môi trường**

---

### Q-EL-08 · Môi trường test có chứa dữ liệu thật của người dùng không?
- **Phát sinh:** GĐ1B mới chuẩn bị thí điểm dữ liệu thật
- **Điền vào:** `README.md` §6 — Có dữ liệu thật…
- **Ảnh hưởng:** lane security / PII / tải nặng
- **Cần ai trả lời:** PO / Dev — **khi có môi trường**

---

### Q-EL-10 · Ai phân loại chương trình «đủ điều kiện tính lượt»; lớp nào không tính?
- **Phát sinh:** MVP chức năng STT 7 — BA: không cần đánh dấu chương trình; «cứ có lớp là tính 1 lượt» vs chỉ số 03 theo dõi GDTX — còn hỏi ai phân loại
- **Điền vào:** `decisions.md` (bổ sung D-02) · case quản lý chương trình
- **Ảnh hưởng:** expected sinh lượt theo loại chương trình
- **Cần ai trả lời:** BA

---

### Q-EL-11 · CCCD bắt buộc làm khóa trùng học viên? Mục đích, quyền tra cứu, hồ sơ thiếu CCCD?
- **Phát sinh:** MVP STT 14 — BA muốn CCCD; PRD đề xuất mã nội bộ + Luật 91/2025
- **Điền vào:** case hồ sơ học viên / import Excel
- **Ảnh hưởng:** uniqueness, PII, import
- **Cần ai trả lời:** BA / pháp chế

---

### Q-EL-12 · Phân công giáo viên / dạy chéo Trung tâm: ai cấp–thu hồi–thời hạn?
- **Phát sinh:** MVP Q1 còn «Cần BA chốt»
- **Điền vào:** `README.md` §2 · case phân công lớp
- **Ảnh hưởng:** phân quyền theo phân công
- **Cần ai trả lời:** BA

---

### Q-EL-13 · Ngưỡng nhóm xã: cố định trong code hay danh mục cấu hình được?
- **Phát sinh:** MVP STT 105 — BA «Điều chỉnh» / hỏi lại
- **Điền vào:** `README.md` §4.2 · case cấu hình ngưỡng
- **Ảnh hưởng:** case BVA ngưỡng 5/3/2%
- **Cần ai trả lời:** BA

---

### Q-EL-14 · Bản «Danh mục chức năng.xlsx» có phải bản chuẩn duy nhất không (so với MVP)?
- **Phát sinh:** hai file cùng chủ đề phạm vi khác nhau — skill init: không tự chọn
- **Điền vào:** `README.md` §3 — ghi chú nguồn chuẩn
- **Ảnh hưởng:** phạm vi gen TC ngoài MVP
- **Cần ai trả lời:** BA / PO
