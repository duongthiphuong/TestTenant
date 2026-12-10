# Test cases bổ sung — Header Admin, Ngôn ngữ, Dark mode, Hồ sơ & Đổi mật khẩu (2026-12-10)

> Bổ sung 10 TC còn thiếu cho thanh header Quản trị (`Ngôn ngữ`, `Dark/Light mode`, `Xem trang`) và cụm menu tài khoản (`Hồ sơ`, `Đổi mật khẩu`).

---

## Sheet `Auth-Dang-nhap` (bổ sung 8 TC: `AUTH_09` → `AUTH_16`)

### AUTH_09 — [Header Admin · Hồ sơ] Mở trang Hồ sơ cá nhân từ menu tài khoản hiển thị đúng thông tin
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: Header Admin `#navbarDropdown` → Hồ sơ
- Data: Đã đăng nhập tài khoản `host_admin` (hoặc tài khoản test `qa_autotest_user`)
- Steps:
  1. Bấm biểu tượng tài khoản góc phải thanh header Admin → chọn **Hồ sơ** (Profile)
  2. Kiểm tra thông tin tên đăng nhập, email và vai trò hiển thị
- Expected: Trang Hồ sơ mở HTTP 200, hiển thị đúng thông tin tài khoản đang đăng nhập, không lỗi 500/JS

### AUTH_10 — [Header Admin · Hồ sơ] Cập nhật thông tin Hồ sơ cá nhân (nếu cho phép sửa) và giữ nguyên sau F5
- Priority: P2 · Tech: EP · Coverage: Functional
- Ref: Header Admin → Hồ sơ
- Data: Tài khoản test `qa_autotest_user` (không đổi thông tin `host_admin` dùng chung)
- Steps:
  1. Đăng nhập tài khoản test → mở **Hồ sơ**
  2. Cập nhật trường thông tin cho phép sửa (hoặc kiểm tra chế độ chỉ đọc) → bấm Lưu → F5
- Expected: Lưu thành công và giữ nguyên giá trị sau F5 (nếu chỉ đọc thì các trường disable rõ ràng)

### AUTH_11 — [Header Admin · Đổi mật khẩu] Đổi mật khẩu thành công bằng tài khoản test và đăng nhập lại bằng mật khẩu mới
- Priority: P0 · Tech: EP · Coverage: Happy path (`R-38`)
- Ref: Header Admin `#navbarDropdown` → Đổi mật khẩu
- Data: Tài khoản test `qa_autotest_user` (tuyệt đối không đổi mật khẩu `host_admin` dùng chung; xóa/đổi lại sau test)
- Steps:
  1. Đăng nhập `qa_autotest_user` → bấm menu tài khoản → chọn **Đổi mật khẩu**
  2. Nhập đúng mật khẩu hiện tại, mật khẩu mới hợp lệ và xác nhận mật khẩu mới → bấm Lưu
  3. Đăng xuất và đăng nhập lại bằng mật khẩu mới
- Expected: Đổi mật khẩu thành công, đăng nhập được bằng mật khẩu mới; mật khẩu cũ không còn dùng được

### AUTH_12 — [Header Admin · Đổi mật khẩu] Nhập sai mật khẩu hiện tại → chặn đổi và báo lỗi tiếng Việt
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: Header Admin → Đổi mật khẩu · Checklist Mục 21
- Data: Mật khẩu hiện tại sai + mật khẩu mới hợp lệ
- Steps:
  1. Mở **Đổi mật khẩu**, nhập sai mật khẩu hiện tại → nhập mật khẩu mới & xác nhận → bấm Lưu
- Expected: Chặn đổi mật khẩu, hiển thị thông báo lỗi tiếng Việt rõ ràng

### AUTH_13 — [Header Admin · Đổi mật khẩu] Mật khẩu mới và Xác nhận mật khẩu không khớp → báo lỗi
- Priority: P1 · Tech: EP · Coverage: Validation
- Ref: Header Admin → Đổi mật khẩu · Checklist Mục 2.9
- Data: Mật khẩu mới `QaTest@1234`, Xác nhận `QaTest@5678`
- Steps:
  1. Nhập mật khẩu mới khác với ô xác nhận mật khẩu → bấm Lưu
- Expected: Chặn gửi và báo lỗi tiếng Việt «Mật khẩu xác nhận không khớp»

### AUTH_14 — [Header Admin · Đổi mật khẩu] Mật khẩu mới không đạt chính sách độ mạnh / bỏ trống → báo lỗi rõ ràng
- Priority: P1 · Tech: BVA · Coverage: Validation / Security
- Ref: Header Admin → Đổi mật khẩu · Checklist Mục 2.9
- Data: Rỗng, `123`, `aaaaaa`
- Steps:
  1. Thử bỏ trống hoặc nhập mật khẩu mới quá ngắn / thiếu độ phức tạp → bấm Lưu
- Expected: Chặn lưu và hiển thị rõ yêu cầu chính sách mật khẩu bằng tiếng Việt

### AUTH_15 — [Header Admin · Ngôn ngữ] Chuyển đổi ngôn ngữ giao diện trên thanh header Admin
- Priority: P1 · Tech: ST · Coverage: I18N
- Ref: Header Admin → dropdown Ngôn ngữ (`Tiếng Việt` / ngôn ngữ khác)
- Data: Dropdown chọn ngôn ngữ trên thanh header Admin
- Steps:
  1. Bấm dropdown chọn ngôn ngữ trên thanh header Admin
  2. Chuyển sang ngôn ngữ khác (nếu hệ thống bật nhiều ngôn ngữ), kiểm tra giao diện cập nhật rồi chuyển lại `Tiếng Việt`
- Expected: Giao diện chuyển đổi ngôn ngữ không lỗi 500/JS và giữ nguyên lựa chọn sau khi chuyển trang

### AUTH_16 — [Header Admin · Xem trang] Bấm nút «Xem trang» điều hướng đúng về trang chủ Public `denkycung`
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: Header Admin → nút `Xem trang`
- Data: Đang ở bất kỳ màn hình Admin nào của `denkycung`
- Steps:
  1. Bấm nút **Xem trang** trên thanh header Admin
- Expected: Mở đúng trang chủ công khai `https://congduclangson.ddns.net/denkycung/` (HTTP 200)

---

## Sheet `Cong-khai-va-UI` (bổ sung 2 TC: `UI_15` → `UI_16`)

### UI_15 — [Dark mode / Light mode] Chuyển đổi giao diện Sáng / Tối / Tự động trên Admin giữ trạng thái sau F5 và đảm bảo tương phản
- Priority: P1 · Tech: ST / CL · Coverage: Theme / Visual (`L-16`, Checklist Mục 22)
- Ref: Header Admin → nút chuyển Theme (Light / Dark / Auto)
- Data: Các màn Dashboard, Quản lý công đức, Lập phiếu thu/chi, Tin tức
- Steps:
  1. Bấm nút chuyển chế độ Sáng / Tối (Dark mode) trên thanh header Admin
  2. Nhấn F5 kiểm tra trạng thái Dark mode được giữ nguyên
  3. Mở lần lượt Dashboard, Quản lý công đức, Lập phiếu chi (kiểm tra ô nhập chữ, bảng, modal, nút) rồi chuyển lại Light mode
- Expected: Chuyển đổi mượt không lỗi JS, giữ trạng thái sau F5; toàn bộ chữ, ô nhập liệu và bảng đọc rõ tương phản trên nền tối

### UI_16 — [Ngôn ngữ Public] Kiểm tra hiển thị nhất quán Tiếng Việt trên toàn bộ trang Công khai (không lẫn tiếng Anh / key chưa dịch)
- Priority: P1 · Tech: CL · Coverage: I18N (`L-02`, `L-63`, Checklist Mục 23)
- Ref: `/`, `/cong-duc`, `/bang-vang`, `/cong-khai-thu-chi`, `/tin-tuc`, `/di-tich`, `/ban-do`, `/lien-he`, `/Login`
- Data: Các trang Public trên `denkycung`
- Steps:
  1. Mở lần lượt các trang công khai và màn `/Login`
  2. Rà soát tiêu đề, nút bấm, nhãn bộ lọc, thông báo validation và phân trang
- Expected: 100% hiển thị Tiếng Việt có dấu nhất quán (không hiện «Log in», «A value is required…», hoặc key chưa dịch)
