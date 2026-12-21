# Câu hỏi chưa ai chốt — ELearning

Chốt được rồi thì chuyển sang `../decisions.md` (hoặc lấp `⚠` trong README) và **xoá khỏi đây** (`K-03`).

Mã `Q-EL-<nn>` đánh số liên tục, **không dùng lại**.

---

### Q-EL-01 · Tài khoản test theo từng vai trò (alias + quyền)
- **Phát sinh:** `Tong-quan` §2 liệt kê nhiều nhóm user; chưa có `account.md`
- **Điền vào:** `README.md` §2 — cột «Có tài khoản test chưa»; tạo `account.md` (gitignore)
- **Ảnh hưởng:** mọi case cần đăng nhập / phân quyền → BLOCKED với vai trò chưa có TK
- **Cần ai trả lời:** PO / Dev / QA lead — **ưu tiên chase các vai trò còn thiếu**
- **Đã biết một phần (2026-12-21):** alias `so_admin_A` trong `account.md` (gitignore). Login được
  trên `https://elearning-so-gddt.ddns.net/`. Chưa có TK UBND xã / Trung tâm / thôn / học viên /
  vận hành nền tảng. TK Sở hiện chưa làm việc được — xem Q-EL-15.

---

### Q-EL-03 · URL AdminCenter / TenantAdmin (và môi trường ngoài Lạng Sơn UAT)?
- **Phát sinh:** `Tong-quan` mô tả nhiều cổng; bảng UAT 2026-12-18 đã liệt kê cổng tenant
  `/can-bo` · gốc công khai · `/nguoi-dan` (xem D-07) — **chưa** có URL AdminCenter
- **Điền vào:** `README.md` §6 — «Hệ / cổng cùng tồn tại»
- **Ảnh hưởng:** chạy nhầm hệ → báo cáo sạch nhưng sai (`E-02`)
- **Cần ai trả lời:** PO / Dev
- **Đã biết một phần:** D-07 · README §6.1. Trên host DDNS 2026-12-21 đã thấy cổng quản trị đơn vị
  `/organization` (bị đẩy về `/admin` với alias `so_admin_A`). AdminCenter vận hành nền tảng vẫn chưa có URL.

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

---

### Q-EL-15 · Alias `so_admin_A` login được nhưng chưa phân công — cần Dev gán đơn vị/quyền cổng?
- **Phát sinh:** probe 2026-12-21 trên `https://elearning-so-gddt.ddns.net/`. Login OK, role ABP
  `admin`, nhiều policy `Organization.*`, nhưng `GET /api/organization/my-contexts` = `[]`,
  cổng `/admin` báo «Chưa có phân công nghiệp vụ», `/organization` bị đẩy về `/admin`.
- **Điền vào:** `README.md` §2 cột tài khoản Sở / quản trị tỉnh · `account.md` ghi chú alias
- **Ảnh hưởng:** chưa test được chức năng Sở hay quản trị đơn vị bằng TK hiện có
- **Cần ai trả lời:** Dev / PO — đây là thiếu seed phân công, hay hành vi đúng của TK mới tạo?
- **Không** tự kết luận bug (`H-02`) trước khi Dev/QA trả lời

---

### Q-EL-16 · Host chuẩn để test: DDNS user cấp 2026-12-21 hay bảng `*.langson.edu.vn` (D-07)?
- **Phát sinh:** D-07 ghi `sogddt.langson.edu.vn/can-bo`. User 2026-12-21 cấp
  `https://elearning-so-gddt.ddns.net/` với path `/admin` · `/organization` · `/gioi-thieu`.
- **Điền vào:** `README.md` §6 — BASE_URL / bảng cổng
- **Ảnh hưởng:** fingerprint `E-02`; chạy nhầm host thì báo cáo sai hệ
- **Cần ai trả lời:** PO / Dev / QA lead
