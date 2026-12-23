# Câu hỏi chưa ai chốt — ELearning

Chốt được rồi thì chuyển sang `../decisions.md` (hoặc lấp `⚠` trong README) và **xoá khỏi đây** (`K-03`).

Mã `Q-EL-<nn>` đánh số liên tục, **không dùng lại**.

---

### Q-EL-01 · Tài khoản test theo từng vai trò (alias + quyền)
- **Phát sinh:** `Tong-quan` §2 liệt kê nhiều nhóm user; 2026-12-21 mới có 2 TK admin cổng nghiệp vụ
- **Đã có:** `admin_so_gddt` (cổng Sở) · `admin_dongkinh` (cổng Trung tâm) trong `account.md`
- **Còn thiếu:** quản trị đơn vị (`/organization`), UBND xã, thôn, GV/CTV tách vai trò, người dân, đoàn thẩm định, vận hành nền tảng
- **Điền vào:** `README.md` §2 — cột «Có tài khoản test chưa»; `account.md` (gitignore)
- **Ảnh hưởng:** case phân quyền / đúng vai trò → BLOCKED đến khi đủ TK
- **Cần ai trả lời:** PO / Dev / QA lead
- **Cập nhật 23/12:** QA 23/12: viết testcase trước, tài khoản tạo khi chạy test hoặc gửi sau.

---

### Q-EL-37 · `admin_dongkinh` không tải được chương trình, lớp, điểm học, hồ sơ tự đăng ký; không xem được lịch — thiếu quyền TK hay lỗi môi trường?
- **Phát sinh:** probe nhãn 21/12 `results/confirm-map-20261221/LABELS.json` — «Không tải được danh mục chương trình / danh sách lớp / hồ sơ» · «Bạn không có quyền xem lịch lớp»
- **Điền vào:** `account.md` · README §2 · §6 · case tổ chức lớp
- **Ảnh hưởng:** nhiều màn MVP BLOCKED với TK Trung tâm hiện có
- **Cần ai trả lời:** Dev / PO
- **Gộp Q-EL-23:** `admin_dongkinh` không xem được lượt người học / chỉ số TT 42; chỉ tiêu thôn báo lỗi tải — đây là phân quyền đúng hay thiếu quyền TK admin? · Ảnh hưởng thêm: case chỉ số 03 / khóa số liệu trên tenant Đông Kinh
- **Gộp Q-EL-31:** UC liên xã của Trung tâm (STT 29) nằm màn nào? Cổng TT menu «Lớp liên xã» báo dành cho cán bộ Sở · Ảnh hưởng thêm: không smoke/test được UC TT liên xã với TK hiện tại

---

### Q-EL-89 · Chỉ số 6: lớp nào vào mẫu số (nháp, hủy, chưa diễn ra) và lớp vắt hai năm thuộc năm nào?
- **Phát sinh:** STT 41; TT 42 «trong 01 năm»
- **Điền vào:** `decisions.md` · `README.md` §4.2
- **Ảnh hưởng:** CSTL_02, CSTL_03, CSTL_04, CSTL_05
- **Cần ai trả lời:** BA
- **Gộp câu trùng:** Chỉ số 6: tử số, mẫu số đếm lớp nào (chưa khai giảng, đã hủy, liên xã, vắt năm)? · Ảnh hưởng thêm: case tỉ lệ chỉ số 6
- **Còn hỏi (23/12):** Lớp liên xã do Sở tổ chức có tính vào chỉ số 6 của xã có học viên tham gia không? TT 42 không nói rõ.

---

### Q-EL-109 · SMS / Zalo OA / Tammi OA trên UAT có cấu hình không, kiểm kết quả gửi ở đâu? Nhắc lịch gửi trước buổi học bao lâu?
- **Phát sinh:** STT 37
- **Điền vào:** `account.md` · `README.md` §6
- **Ảnh hưởng:** HLT_14, HLT_15
- **Cần ai trả lời:** Dev / BA
- **Thu hẹp 23/12:** Đã chốt (D-31): thời điểm nhắc lịch ghi số đo. Còn hỏi Dev: kênh SMS / Zalo OA / Tammi OA trên UAT đã cấu hình chưa, kiểm kết quả ở đâu.

---

### Q-EL-142 · Tài khoản đoàn thẩm định đăng nhập ở domain nào, bằng cách nào; hết hạn lúc mấy giờ?
- **Phát sinh:** STT 59, 67 · D-13 chỉ nói TK Sở, xã, thôn, dân
- **Điền vào:** README §2 · §6
- **Ảnh hưởng:** case tài khoản thẩm định
- **Cần ai trả lời:** BA / Dev
- **Thu hẹp 23/12:** Đã chốt giờ hết hạn (D-34). Còn hỏi Dev: domain và cách đăng nhập.

---

### Q-EL-154 · Chu kỳ sao lưu, ai được khôi phục, có môi trường riêng để thử khôi phục không?
- **Phát sinh:** STT 107 · MVP Q8
- **Điền vào:** README §6
- **Ảnh hưởng:** case sao lưu, khôi phục
- **Cần ai trả lời:** Dev

---

### Q-EL-156 · Có xã / kỳ kiểm thử riêng để lập, gửi, xác nhận, trả lại hồ sơ minh chứng không; hồ sơ đã xác nhận hoàn tác / xóa bằng cách nào?
- **Phát sinh:** STT 56, 57, 107 · D-21 (chỉ người xác nhận được sửa) · review đợt 7
- **Điền vào:** `decisions.md`
- **Ảnh hưởng:** case lập / xác nhận hồ sơ (UB - Chỉ số và hồ sơ), QTDL_02
- **Cần ai trả lời:** Dev / QA lead

---

### Q-EL-157 · Cấu hình kênh gửi tin cấp tỉnh trên UAT: được đổi vào khung giờ nào, có tài khoản gửi thử riêng và cách khôi phục tài khoản đang kết nối không?
- **Phát sinh:** STT 106 · review đợt 7
- **Điền vào:** README §6
- **Ảnh hưởng:** QTCH_07
- **Cần ai trả lời:** Dev

---

### Q-EL-158 · Thông tư 105/2026 (hiệu lực 15/01/2027): Giám đốc Trung tâm là lãnh đạo UBND xã kiêm nhiệm, thêm vị trí Điều phối viên học tập cộng đồng. Hệ thống có thêm vai Điều phối viên không, một người hai vai (khóa số liệu và xác nhận hồ sơ) có được không?
- **Phát sinh:** TT 105/2026/TT-BGDĐT Điều 6, 8
- **Điền vào:** README §2
- **Ảnh hưởng:** phân quyền Trung tâm, khóa và xác nhận
- **Cần ai trả lời:** BA
- **Đề xuất:** thêm vai Điều phối viên; cho kiêm hai vai, lưu rõ vai lúc xác nhận.
