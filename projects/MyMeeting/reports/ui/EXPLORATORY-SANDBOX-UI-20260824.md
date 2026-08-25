# Exploratory — Bằng chứng UI bổ sung (Người dùng / Cuộc họp / Lab)

- **URL đã bắn vào:** `https://integration-sandbox.ddns.net/` (mock nội bộ, `decisions.md` D-12)
- **Commit / phiên bản:** ⚠ chưa xác định — hệ không lộ phiên bản (`Q-MYM-41`)
- **Thời điểm:** 2026-08-24
- **Tài khoản:** `hkg_admin` (mock, alias — giá trị thật ở `account.md`)
- **Mục đích:** bổ sung bằng chứng cho các chi tiết UI mà `EXPLORATORY-LOGIN-20260824.md` chưa phủ,
  theo yêu cầu review #5 (`review_manual_sandbox-ui_20260824.md`) — để TC không còn dựa vào chi tiết
  chưa có nguồn.

---

## `/admin/users`

- Tiêu đề trang: "Người dùng". Mô tả: *"Quản trị viên: toàn quyền · Nhân viên: chỉ luồng họp."*
- Form "Tạo người dùng": 3 control — textbox "Tên đăng nhập", textbox "Mật khẩu", combobox "Vai trò"
  (2 option: "Nhân viên" mặc định chọn sẵn, "Quản trị viên"), nút "Tạo".
- Bảng "Danh sách": cột `Tên đăng nhập | Vai trò (combobox đổi được) | Đang dùng | (thao tác)`.
- Dòng chính tài khoản đang đăng nhập hiển thị `"admin (bạn)"` ở cột Tên đăng nhập.
- Cột "Đang dùng" quan sát được giá trị `"Có"` cho tài khoản đang hoạt động (admin, staff) — **chưa
  quan sát được giá trị khi vô hiệu hoá** (cần ghi lại khi chạy `MM_INTEG` vòng đời user).
- Nút thao tác mỗi dòng: `"Vô hiệu"`, `"Đổi mật khẩu"`, `"Xóa"`. Dòng `admin (bạn)`: nút `"Xóa"` ở
  trạng thái `disabled`; hai nút kia không disable.

## `/meetings/{mã}` — luồng 6 bước

- Thanh tab: `"1. Cuộc họp"` → `/meetings/{mã}` · `"2. Tham dự"` → `/meetings/{mã}/attend` ·
  `"3. Diễn biến"` → `/meetings/{mã}/live` · `"4. Kết thúc"` → `/meetings/{mã}/end` ·
  `"5. Bóc băng"` → `/meetings/{mã}/boc-bang` · `"6. Kết quả"` → **`/tasks/{taskId}`** (lưu ý: đây là
  URL thật của MyMeeting, không phải route nội bộ của mock — chỉ tồn tại khi cuộc họp đã có bóc băng
  liên kết; cuộc họp mới tinh chưa có bóc băng thì tab này trỏ về đâu **chưa quan sát được**).
- Trang "1. Cuộc họp" hiển thị: heading Tiêu đề, dòng `"Mã cuộc họp: {mã}"`, khối "Người tham dự"
  (list "Chủ trì", "Thư ký"), khối "Phần mềm Bóc băng" (`"Phiên họp: đã liên kết"` hoặc
  `"chưa có"`; `"Bóc băng: N bản ghi"` hoặc `"chưa có"`, kèm link "Xem bóc băng {mã rút gọn}…" nếu có),
  khối "Bóc băng" với link `"Tạo / xem danh sách bóc băng →"`, link `"Tham dự cuộc họp →"`.
- Trang "3. Diễn biến": khối trái là panel quản lý (Trạng thái "Đang diễn ra", Thành phần, Chương
  trình, Ghi chú thư ký), khối phải là **iframe** nhúng `mymeeting.vn` — bên trong có tiêu đề cuộc
  họp, nút "Bắt đầu bóc băng", nút mic ("Bật mic"), đếm "N đoạn", nút "Thêm thao tác". Có nút phụ
  ngoài iframe: "Không thấy nội dung? Kết nối lại phiên".
- Trang "5. Bóc băng": iframe "Danh sách Bóc băng" — có ô đếm Tổng/Hoàn thành/Đang xử lý/Thất
  bại/Chờ xử lý, ô tìm kiếm, bảng cột `Tên cuộc họp | Mã bóc băng | Trạng thái | Tiến độ | Bước hiện
  tại | Thời gian tạo | Thời gian xử lý | Thao tác`, dòng hiển thị `"Mã phiên họp: {mã phiên} —
  {tên cuộc họp} · {mã rút gọn}…"` phía trên bảng (đây là bằng chứng cho việc lọc theo phiên).

## `/lab` — Thử nghiệm

- Khối "Ngữ cảnh": textbox `"Mã cuộc họp"` (có sẵn giá trị demo `HKG-DEMO-001`), textbox `"Tiêu đề"`
  (có sẵn `"Họp điều hành tuần"`), textbox `"Mã phiên họp"` (rỗng), textbox `"Mã bóc băng"` (rỗng).
  Dòng trạng thái: `"Địa chỉ: https://mymeeting.vnĐăng nhập: đã có"` (hai câu dính liền, không xuống
  dòng — bằng chứng gốc cho việc cần ghi rõ ô nào khi thao tác, review #24).
- Khối "Mở nhanh": 6 nút — `"Phiên họp"` · `"Diễn biến theo mã"` · `"Bóc băng mới"` ·
  `"Danh sách bóc băng"` · `"Bóc băng theo mã"` · `"Cấu hình"`.
- Khối "Thao tác thử": combobox `"Thao tác"` với 9 option — `"Danh sách phiên họp"`, `"Phiên theo mã
  cuộc họp"`, `"Tạo phiên họp"`, `"Tạo phiên và mở diễn biến"` (mặc định chọn sẵn), `"Xem phiên theo
  mã"`, `"Tạo bóc băng từ ghi âm"`, `"Danh sách bóc băng"`, `"Trạng thái bóc băng"`, `"Cấu hình ứng
  dụng"`. Ba nút: `"Thực hiện"`, `"Mở theo mã đã nhập"`, `"Dùng phiên đăng nhập hiện có"`.
- Bấm nút "Phiên họp" (đã kiểm 2026-08-24, xem `EXPLORATORY-LOGIN-20260824.md`): mở đúng iframe
  "Quản lý phiên trực tuyến" — heading, mô tả, nút "Tạo phiên mới", nút "Tải lên tệp mới", 4 ô đếm
  (Tổng cuộc họp / Đã hoàn thành / Đang xử lý / Tổng đoạn bóc băng), ô tìm kiếm, danh sách phiên dạng
  card — mỗi card có tên phiên, dòng phụ `"Created from partner sandbox"`, combobox trạng thái
  (quan sát được `"Không hoạt động"`), 3 chỉ số (số đoạn / số phút / thời gian tạo), nút `"Tham gia"`,
  nút `"Chỉnh sửa"`, nút `"Xóa"`.
- **Chưa quan sát trong lượt này** (giữ nguyên câu kỳ vọng "ghi nhận nội dung thật" cho các TC liên
  quan): nội dung cụ thể của widget "Bóc băng mới", "Danh sách bóc băng", "Bóc băng theo mã",
  "Cấu hình" khi mở qua `/lab`.

---

## Ghi chú cho Morgan

File này đủ để bỏ phần lớn cụm "chưa rõ nguồn" ở review #5 cho nhóm `/admin/users`, luồng 6 bước, và
nút "Phiên họp"/khối "Ngữ cảnh" ở `/lab`. Bốn widget còn lại của "Mở nhanh" (Bóc băng mới, Danh sách
bóc băng, Bóc băng theo mã, Cấu hình) vẫn giữ placeholder `<tên widget nguyên văn>` trong TC — chưa
mở tay để tránh chạm dữ liệu ngoài kế hoạch trong lượt ghi chép nhanh này.
