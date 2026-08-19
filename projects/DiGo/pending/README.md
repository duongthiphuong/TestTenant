# Câu hỏi chưa ai chốt — DiGo

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đang treo: 7 câu — 3 câu CHẶN (Q-DIGO-01, Q-DIGO-02, Q-DIGO-03).**

Ghi ngày 2026-08-19, lúc dự án mới chỉ có **một URL và một tài khoản**.

---

## 🔴 NHÓM CHẶN

### Q-DIGO-01 · Hệ thống này làm gì, tài liệu ở đâu?
- **Điền vào:** `README.md` §1 · §2 · §3 · §4 · §5 — tức là **toàn bộ phần nghiệp vụ**
- **Phát sinh:** nhận được đúng một URL và một tài khoản, `docs/` rỗng
- **Vấn đề:** cần tối thiểu một trong ba thứ:
  - tài liệu đặc tả / mô tả nghiệp vụ / hướng dẫn sử dụng
  - **danh sách chức năng chính thức** — nếu có nhiều bản gần giống nhau thì phải chỉ rõ bản nào là
    bản chuẩn (bài học MTTQ: bản `THAM-KHAO-V4` nhìn y hệt bản chính thức, dùng nhầm là lệch cả phạm vi)
  - hoặc một buổi demo/đi tour hệ thống để tự dựng hiểu biết
- **Ảnh hưởng:** **chặn tất cả.** Không có cái này thì không viết được một dòng test case nào mà
  không phải bịa (`K-01`). Tên miền `digital-gov` **không phải** nguồn nghiệp vụ.
- **Cần ai trả lời:** PO / BA

---

### Q-DIGO-02 · Bao giờ server bật lại?
- **Điền vào:** `README.md` §6 — dòng `BASE_URL`
- **Phát sinh:** QA báo server đã tắt. Kiểm 2026-08-19: cả `https://` lẫn `http://` đều **không kết
  nối được sau 15 giây**, và **DNS không phân giải** được `digital-gov.ddns.net`.
- **Vấn đề:** bao giờ bật lại? Tắt tạm hay đổi hẳn địa chỉ? Dùng `ddns.net` nghĩa là **IP có thể
  đổi** — địa chỉ này còn đúng khi bật lại không, hay sẽ có URL mới?
- **Ảnh hưởng:** **chặn mọi việc chạm vào hệ thống.** Trong lúc chờ vẫn làm được việc đọc tài liệu
  (Q-DIGO-01) — nên hỏi song song, đừng chờ nối tiếp.
- **Cần ai trả lời:** Dev / DevOps

---

### Q-DIGO-03 · Cấp môi trường, có dữ liệu thật không, được mutate không?
- **Điền vào:** `README.md` §6 — các dòng `Cấp môi trường`, `Hệ khác cùng tồn tại`,
  `Được mutate dữ liệu`, `Có dữ liệu thật của người dùng`
- **Vấn đề:** đây là `dev`, `staging`, `uat` hay `prod`? Có chứa dữ liệu thật của người dùng không?
  Được tạo/sửa/xoá thoải mái không? Có mấy hệ cùng chạy cùng mã nguồn khác dữ liệu?
- **Ảnh hưởng:** quyết định được chạy lane nào. Chưa trả lời thì **mặc định coi là có dữ liệu thật**:
  cấm lane `security`, cấm case tải nặng, không xoá gì (`D-04`). Và nếu có từ hai hệ trở lên thì
  chạy nhầm hệ **không làm script chết** — nó cho ra báo cáo hợp lý và sai (`E-02`).
- **Cần ai trả lời:** PO / DevOps

---

## 🟡 NHÓM KHÔNG CHẶN

### Q-DIGO-04 · Tài khoản: chỉ có admin thì không kiểm được phân quyền
- **Điền vào:** `README.md` §2 — bảng vai trò
- **Phát sinh:** mới nhận **một** tài khoản `admin`
- **Vấn đề:** hệ có những vai trò nào? Xin thêm tài khoản cho **từng vai trò**, và ít nhất **hai tài
  khoản khác chủ sở hữu cùng vai trò** để kiểm truy cập chéo (IDOR). Tài khoản `admin` này là tài
  khoản test riêng cho QA, hay là admin thật của hệ thống dùng chung với người khác?
- **Ảnh hưởng:** một tài khoản admin thì **mọi thao tác đều chạy được** — không có gì để so, nên
  không kết luận được gì về phân quyền.
- **Cần ai trả lời:** Dev / PO

---

### Q-DIGO-05 · DiGo có cùng nền tảng / cùng đơn vị triển khai với MTTQ không?
- **Điền vào:** `README.md` §6 — đoạn "Một điểm trùng hợp đáng hỏi"
- **Phát sinh:** DiGo và `projects/MTTQ` dùng **cùng khuôn tên miền** (`*.ddns.net`) và **cùng một
  mật khẩu admin**
- **Vấn đề:** đây là hai bản triển khai của cùng một nền tảng, hay chỉ trùng hợp về thói quen đặt
  máy chủ và đặt mật khẩu?
- **Ảnh hưởng:** nếu cùng nền tảng thì tái dùng được nhiều thứ đã có sẵn trong `projects/MTTQ`:
  hiểu biết nghiệp vụ, bộ case cũ, cách dò selector. Nếu không thì **tuyệt đối không mượn** — đúng
  bài học vừa dính ở MyMeeting: gán nhầm hệ đích là dựng cả bộ case trên một hệ khác.
- **Cần ai trả lời:** PO / Dev
- **Ghi chú bảo mật, không phải câu hỏi:** hai hệ khác nhau dùng chung một mật khẩu admin là thói
  quen nên bỏ. Nêu ra khi có dịp, không tự ý đổi.

---

### Q-DIGO-06 · Log bug của DiGo vào board nào?
- **Điền vào:** `README.md` §9; và `bug-routing.yml` — khoá `adoProject` của route `DiGo`
- **Phát sinh:** `bug-routing.yml` đang để `FILL_ME` (cố ý, để `log-bug` dừng lại hỏi)
- **Vấn đề:** DiGo có ADO project riêng, hay log chung với một board sẵn có?
- **Cần ai trả lời:** PM

---

### Q-DIGO-07 · Phạm vi test và lịch
- **Điền vào:** `README.md` §3 — bảng module
- **Vấn đề:** test toàn bộ hay chỉ một phân hệ? Test thủ công hay có automation? Bao giờ bắt đầu,
  bao giờ phải xong? Ai là đầu mối dev?
- **Ảnh hưởng:** dự án trong kho này thường chỉ có 2–3 ngày test — biết trước mới xếp được thứ tự.
- **Cần ai trả lời:** PM
