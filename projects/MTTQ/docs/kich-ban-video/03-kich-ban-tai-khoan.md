# Kịch bản quay — Quản trị tài khoản · tạo / gán vai / sửa (một clip)

- **Dự án:** MTTQ — Lắng nghe dân nói (Cao Bằng)
- **Route / menu:** Quản trị → Quản lý danh tính → **Người dùng** (`/admin/Identity/Users`)
- **File xuất:** `Huong-dan-tai-khoan-v1.mp4`
- **Alias quay:** `admin`
- **YEU-CAU đang theo:** `docs/kich-ban-video/YEU-CAU-QUAY-VIDEO.md` §1 mục 3
- **Skill luật:** `.claude/skills/hdsd-kich-ban/references/do-sau-gioi-thieu.md` + `learnings.md`
- **Trạng thái:** chờ QA duyệt (`S-06`) — đã probe UI UAT **2026-12-04**
- **Segments:** `segments-tai-khoan.json`
- **Probe:** `output/_probe-users-list.png` · `output/_probe-users-create.png` (local, gitignore)

---

## Thông tin chung

| Mục | Nội dung |
|---|---|
| Mục đích tính năng | Tạo và quản lý tài khoản cán bộ trên hệ thống: đăng nhập, gán vai trò và đơn vị |
| Mục tiêu người xem | Tạo được user demo, gán vai, sửa thông tin và thấy lại trên danh sách |
| Vai | `admin` |
| Đường vào | Menu **Quản lý danh tính** → **Người dùng**; nút **Tạo người dùng mới** |
| Màn list | Lưới user; ô/bộ lọc (tên đăng nhập, vai trò, đơn vị, SĐT, email, ngày…); nút Tạo / Nhập / Xuất |
| Form tạo | Modal/form 3 tab: **Thông tin người dùng** · **Vai trò** · **Đơn vị** |
| Tiền điều kiện | Login `admin`; không đọc/hiện rõ mật khẩu trên hình |
| Luồng chính | List → Tạo → điền đủ trường → gán vai → (đơn vị nếu cần) → Lưu → tìm lại → Sửa ngắn → Lưu |
| Kết quả cuối | User demo hiện trên danh sách với vai đã gán |
| Nhánh phụ / không demo | Xóa hàng loạt; khóa hàng loạt; Nhập/Xuất Excel; tạo `ADMIN_SUPER` |
| Chỗ chờ | Lưu form; reload lưới |

---

## 2. Bảng kiểm kê form tạo (probe 2026-12-04)

Nguồn: Create trên `/admin/Identity/Users` (nút **Tạo người dùng mới**).

### Tab Thông tin người dùng

| # | Nhãn UI | Loại | Bắt buộc | Giá trị quay | Ghi chú |
|---|---|---|---|---|---|
| A | Tên đăng nhập | text | Có | `hdsd.viewer.demo` | Không `QA-AT-*` |
| B | Tên | text | Không | `Minh` | — |
| C | Họ | text | Không | `Nguyễn` | — |
| D | Mật khẩu | password | Có | *(gõ, không đọc)* | YEU-CAU: không hiện/đọc mật khẩu |
| E | Địa chỉ email | email | Có | `hdsd.viewer.demo@example.com` | — |
| F | Địa chỉ | text | Không | `Phường Thục Phán, Cao Bằng` | Ô gõ: không đọc lại chuỗi |
| G | Số điện thoại | text | Không | `0912000111` | Demo |
| H | Tích cực | checkbox | Không | **Bật** (mặc định thường bật) | — |
| I | Khóa tài khoản | checkbox | Không | **Tắt** | Không demo khóa |
| J | Email đã xác nhận | checkbox | Không | **Bật** | Tránh chặn đăng nhập demo |
| K | Số điện thoại đã xác nhận | checkbox | Không | Tắt / bỏ qua | — |
| L | Bắt buộc đổi mật khẩu lần đăng nhập tiếp theo | checkbox | Không | **Tắt** | — |

### Tab Vai trò

Checkbox danh sách vai (đo UAT): `admin`, `ADMIN_HDND`, `ADMIN_SUPER`, `ADMIN_UBND`, `BAN_DAN_CHU_TINH`, `HDND_TINH`, `HDND_XA_PHUONG`, `MTTQ_TINH`, `MTTQ_XA_PHUONG`, `QA`, `SO_NGANH_UBND_TINH`, `UBND_TINH`, `UBND_XA_PHUONG`, `VIEWER_DON_VI`, `VIEWER_TINH`.

| # | Demo | Giá trị quay |
|---|---|---|
| M | Gán một vai xem | **VIEWER_TINH** (không gán ADMIN_*) |

### Tab Đơn vị

| # | Demo | Giá trị quay |
|---|---|---|
| N | Gán đơn vị tổ chức | Chọn **một** đơn vị có trên list (vd đơn vị tỉnh/demo nhìn thấy) — `[CẦN XÁC NHẬN]` tên đúng lúc quay nếu UI đổi |

Nút form: **Hủy bỏ** · **Lưu**.

---

## 3. Bảng cảnh

| Cảnh | THOẠI | THAO TÁC | Chờ | Data |
|---|---|---|---|---|
| 01 | Quản trị tài khoản dùng để tạo người dùng hệ thống, gán vai trò và đơn vị, để cán bộ đăng nhập làm việc. Sau hướng dẫn này sẽ tạo được một tài khoản demo, gán vai xem, rồi sửa lại thông tin trên danh sách. | Warmup giữa màn Home/Users | 900 | — |
| 02 | Mở menu Quản lý danh tính, chọn Người dùng. Đây là danh sách tài khoản đang quản lý. | Scroll menu → chuột tới **Người dùng** → thoại → click → chờ lưới | 800 | — |
| 03 | Góc trên có nút Tạo người dùng mới để thêm tài khoản. Bên cạnh còn Nhập và Xuất khi cần đưa dữ liệu hàng loạt. | Chuột tới **Tạo người dùng mới** → rê **Nhập** / **Xuất** (không click) | 1000 | — |
| 04 | Ô tìm và bộ lọc giúp tìm theo tên đăng nhập, vai trò, đơn vị tổ chức, số điện thoại, email và khoảng ngày tạo hoặc sửa. | Rê vùng lọc / nêu nhóm; **không** mở từng dropdown | 1000 | — |
| 05 | Bấm Tạo người dùng mới để mở form thêm tài khoản. | Chuột tới → thoại → click → chờ form/modal | 1000 | — |
| 06 | Form tạo có ba mục: Thông tin người dùng, Vai trò và Đơn vị. Bắt đầu từ Thông tin người dùng. | Rê 3 tab → giữ tab Thông tin giữa khung | 1200 | — |
| 07 | Tiếp theo là ô Tên đăng nhập, trường bắt buộc. Ô này là tài khoản dùng để đăng nhập; bỏ trống thì không lưu được. Đang nhập tên đăng nhập demo. | Scroll giữa → chuột tới → thoại → gõ từng ký tự → giữ ô | 1600 | `hdsd.viewer.demo` |
| 08 | Tiếp theo là ô Tên. Ô này không bắt buộc, ghi tên gọi của người dùng. Đang nhập Minh. | Point → thoại → gõ → giữ | 1200 | Minh |
| 09 | Tiếp theo là ô Họ. Ô này không bắt buộc. Đang nhập Nguyễn. | Point → thoại → gõ → giữ | 1200 | Nguyễn |
| 10 | Tiếp theo là ô Mật khẩu, trường bắt buộc để đăng nhập lần đầu. Đang nhập mật khẩu. | Point ô (không zoom rõ) → thoại → gõ chậm · **không đọc chuỗi** | 1400 | mk demo (im) |
| 11 | Tiếp theo là ô Địa chỉ email, trường bắt buộc. Đang nhập email demo. | Point → thoại → gõ → giữ | 1500 | `hdsd.viewer.demo@example.com` |
| 12 | Tiếp theo là ô Địa chỉ. Ô này không bắt buộc. Đang nhập địa chỉ. | Point → thoại → gõ (không đọc lại chuỗi) → giữ | 1200 | Phường Thục Phán… |
| 13 | Tiếp theo là ô Số điện thoại. Ô này không bắt buộc, dùng để liên hệ. Đang nhập số điện thoại demo. | Point → thoại → gõ → giữ | 1300 | 0912000111 |
| 14 | Các tùy chọn phía dưới: Tích cực để tài khoản được dùng; Email đã xác nhận để xác nhận hộp thư. Đang để Tích cực và Email đã xác nhận ở trạng thái bật; không khóa tài khoản; không bắt buộc đổi mật khẩu lần sau; không tick xác nhận số điện thoại. | Scroll giữa nhóm checkbox → chuột từng ô → thoại → tick/untick nếu lệch mặc định → giữ | 1800 | Active + Email confirmed |
| 15 | Chuyển sang mục Vai trò để gán quyền làm việc cho tài khoản. | Click tab **Vai trò** → giữa khung | 1000 | — |
| 16 | Danh sách vai trò cho biết tài khoản thuộc nhóm nào trên hệ thống. Đang chọn VIEWER_TINH — vai xem cấp tỉnh, phù hợp tài khoản chỉ xem. Ô vai trò đang thể hiện đã chọn VIEWER_TINH. | Scroll list → chuột tới checkbox **VIEWER_TINH** → thoại → tick → giữ nhãn nhìn thấy | 1800 | VIEWER_TINH |
| 17 | Chuyển sang mục Đơn vị để gắn tài khoản với đơn vị tổ chức. | Click tab **Đơn vị** | 900 | — |
| 18 | Đơn vị tổ chức cho biết phạm vi dữ liệu người dùng nhìn thấy. Đang chọn một đơn vị trên danh sách. | Point → chọn 1 đơn vị nhìn thấy → giữ | 1500 | đơn vị UAT |
| 19 | Đã điền đủ thông tin cần thiết. Bấm Lưu để tạo tài khoản. | Chuột tới **Lưu** → click → chờ đóng form / toast | 1400 | — |
| 20 | Tài khoản đã có trên danh sách. Đang tìm đúng tên đăng nhập vừa tạo. | Ô tìm/lọc tên đăng nhập → gõ `hdsd.viewer.demo` → áp dụng lọc nếu có | 1400 | hdsd.viewer.demo |
| 21 | Dòng tài khoản hiện tên đăng nhập và vai trò đã gán. | Point dòng kết quả giữa khung | 1000 | — |
| 22 | Chỉnh sửa dùng để đổi thông tin đã lưu. Đang mở sửa tài khoản này. | Chuột tới **Sửa**/Hành động → mở form | 1000 | — |
| 23 | Đang sửa số điện thoại rồi lưu. | Point SĐT → gõ số mới → **Lưu** (không đọc mk) | 1500 | 0912000222 |
| 24 | Đã tạo tài khoản, gán vai VIEWER_TINH, gắn đơn vị và sửa lại thông tin trên danh sách. Xin cảm ơn quý vị đã lắng nghe. | Giữ màn list | 1000 | — |

---

## 4. Không làm trong clip

- Đọc / phóng to ô mật khẩu
- Gán `ADMIN_SUPER` / admin khối trên hình demo
- Xóa hoặc khóa hàng loạt
- Click Nhập / Xuất thật
- Tiền tố `QA-AUTOTEST` / `QA-AT-*`
- Để user demo không dọn sau quay (`D-01`)

---

## 5. Checklist độ sâu (`S-07` / `S-08`)

- [x] Mở đầu: mục đích + kết quả sau clip
- [x] List: đường tạo + tìm/lọc + nút tạo (Nhập/Xuất chỉ rê)
- [x] Form: từng trường Thông tin L→R / trên→dưới; bắt buộc nói kỹ; nêu giá trị (trừ mk); đủ checkbox
- [x] Tab Vai trò / Đơn vị đủ nhóm trong phạm vi
- [x] Luồng: tạo → thấy list → sửa → lưu
- [x] Chuột tới trước thoại; không meta; kết «cảm ơn đã lắng nghe»
- [x] Segments khớp bảng 01–24 từng chữ
- [ ] `[CẦN XÁC NHẬN]` tên đơn vị tổ chức chọn lúc quay (phụ thuộc data UAT)

**Ước thời lượng:** ~5–6 phút thoại + thao tác (~312 s ước tính).

**S-06:** chờ QA duyệt lời thoại / chọn đơn vị / vai `VIEWER_TINH` trước khi `/hdsd-video MTTQ tai-khoan`.
