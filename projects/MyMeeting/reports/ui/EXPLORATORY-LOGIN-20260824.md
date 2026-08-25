# Exploratory — Đăng nhập riêng (Họp không giấy mock ↔ MyMeeting)

- **URL đã bắn vào:** `https://integration-sandbox.ddns.net/` (mock nội bộ, `decisions.md` D-12)
  liên kết tới `https://mymeeting.vn` / `https://mymeeting.vn:8443` (staging thật)
- **Commit / phiên bản:** ⚠ chưa xác định — hệ không lộ phiên bản (cùng vướng mắc `Q-MYM-41`); phía
  mock cũng chưa có cách đọc version
- **Thời điểm:** 2026-08-24
- **Tài khoản:** `hkg_admin`, `hkg_staff` (mock, alias) · `user_QC` (MyMeeting thật, alias)
- **Loại:** khám phá (exploratory) — **chưa có test case chính thức**, chưa qua blueprint (`K-05`).
  Kết quả dưới đây là quan sát để dựng blueprint, không phải kết luận PASS/FAIL chính thức.

---

## Quan sát

### 1. Đăng nhập outer app "Họp không giấy" — `hkg_admin` (account.md)
- Vào `/login` → nhập → **redirect `/meetings`**, hiển thị `admin — Quản trị`.
- Nav đầy đủ 5 mục: Cuộc họp, Cấu hình kết nối, Người dùng, Cấu hình bóc băng, Thử nghiệm.
- ✓ thành công.

### 2. Đăng nhập outer app — `hkg_staff` (account.md)
- Redirect `/meetings`, hiển thị `staff — Nhân viên`.
- **Nav chỉ còn 1 mục: Cuộc họp** — 4 mục còn lại (Cấu hình kết nối, Người dùng, Cấu hình bóc băng,
  Thử nghiệm) **không hiện** với vai trò này. Phân quyền theo vai trò hoạt động đúng ở tầng UI nav.
- ✓ thành công, và là bằng chứng đầu tiên về phân quyền trong app mock này.

### 3. Sai mật khẩu — `admin` / `sai-mat-khau-123`
- Trả về **"Invalid username or password"** ngay trên form, không redirect.
- ⚠ Thông báo bằng **tiếng Anh**, phần còn lại của UI toàn tiếng Việt — lệch ngôn ngữ, mức độ nhỏ.
- **Đối chứng có ý nghĩa:** app MyMeeting thật (`defects/BUG-LIST.md` ứng viên cũ #4) sai mật khẩu
  **không** hiện thông báo lỗi nào — app mock này **không lặp lại lỗi đó**, xử lý đúng hơn.
- Network: `POST /api/auth/login` → **401** (đã kiểm bằng console, không phải đoán).

### 4. Luồng "Đăng nhập Phần mềm Bóc băng" (kết nối MyMeeting thật) — vai trò `admin`
- Từ `/admin/connection`, trạng thái ban đầu **đã "đã đăng nhập"** (kết nối cũ còn sống từ trước).
- Bấm **"Đăng xuất Phần mềm Bóc băng"** → chỉ mất kết nối MyMeeting, **outer app "Họp không giấy"
  vẫn đăng nhập** (chỉ còn 1 nút "Đăng xuất" ở header) → **xác nhận đây thực sự là hai phiên tách
  biệt**, đúng như mô tả "đăng nhập riêng".
- Bấm **"Đăng nhập Phần mềm Bóc băng"** → mở **tab/popup mới** tới
  `mymeeting.vn:8443/connect/authorize` (OAuth2 authorization_code + PKCE, `client_id=STT_Server_React`)
  kèm tham số `__tenant=8993ed31-0f6e-515b-9beb-3a219db65fc1` — **đúng tenant `QC Tech Meeting Note`**
  mà `user_QC` đang dùng (trùng khớp `account.md`).
- Đăng nhập MyMeeting thật (`user_QC`) trên popup → popup **tự đóng**, quay lại tab chính, trạng thái
  đổi thành "Đã đăng nhập Phần mềm Bóc băng. Có thể tiếp tục luồng họp." — luồng chạy trơn tru,
  không lỗi console ngoài 1 cảnh báo `OIDC silent renew failed` **dự kiến** (xảy ra đúng lúc vừa
  đăng xuất, không phải lỗi mới).
- ✓ Luồng đăng nhập riêng hai app hoạt động đúng như mô tả.

### 5. Phát hiện thêm — mục "Nâng cao — phiên máy chủ"
- Có ô **"Mã ứng dụng: `STT_HopKhongGiay`"** + ô mật khẩu ứng dụng + nút "Lấy phiên máy chủ" — ghi
  chú "chỉ dùng khi cần gọi dịch vụ không có người dùng đăng nhập". Đây có thể là câu trả lời cho
  **Q-MYM-31** (hệ khách xác thực bằng gì — machine token) nhưng **chưa xác nhận được cơ chế thật**
  (không có mật khẩu ứng dụng để thử, không đoán — `K-01`).
- Ô "Phiên đăng nhập" hiển thị JWT **trần trên UI** (không che). ⚠ Đã thấy claim `email` của token
  máy chủ là `qcdev@mail.com` (`user_DEV`), khác với token do `user_QC` đăng nhập qua OAuth — tức
  **hai đường lấy token khác tài khoản nhau**. Không ghi JWT thật vào file này (`D-04`).

---

## Chưa test được (ngoài phạm vi lượt này)
- Luồng đăng nhập Phần mềm Bóc băng cho vai trò `staff` (mới test `admin`)
- Tạo cuộc họp / diễn biến / bóc băng (mới dừng ở tầng đăng nhập)
- Cơ chế "Lấy phiên máy chủ" bằng `STT_HopKhongGiay` (thiếu mật khẩu ứng dụng)
- SSO, tích hợp VNeID — dev xác nhận **chưa dựng** (`decisions.md` D-12)

## Đề xuất bước tiếp theo
Đủ tín hiệu để viết **blueprint chính thức** cho UC đăng nhập riêng + luồng liên kết hai app
(`K-05`) trước khi sinh test case hàng loạt — đặc biệt nhánh phân quyền `admin` vs `staff` và
nhánh lỗi (sai mật khẩu, hết hạn phiên, huỷ giữa chừng popup).

---

## Bổ sung 2026-08-24 (lượt 2) — đổi sang `user_DEV`, xác nhận cơ chế nhúng UI

- **Đổi tài khoản:** theo yêu cầu dev, từ lượt này dùng `user_DEV` (`qcdev@mail.com`) thay vì
  `user_QC` cho các case liên quan mock này — tenant của `user_DEV` là tenant "họp nội bộ",
  khớp đúng dữ liệu cuộc họp có sẵn trong mock (`decisions.md` D-13/D-12).
- **Đăng nhập lại đúng tài khoản → mở "Họp điều hành 1" (`HKG-MT10RWFU`):** luồng 6 bước hiện đúng
  dữ liệu (trước đó lệch tenant vì dùng `user_QC`).
- **Xác nhận cơ chế nhúng UI (trả lời phần lõi Q-MYM-04):** cả màn **"3. Diễn biến"** và
  **"5. Bóc băng"** đều là `<iframe>` trỏ thẳng `mymeeting.vn` — chính widget SessionDetail/
  danh sách task thật của MyMeeting, không phải hệ khách tự vẽ lại UI. Widget bóc băng lọc đúng
  theo `Mã phiên họp` (`c7e56340-9652-c368-84ba-3a232fa67f66`), không rò task của phiên khác.
- **Quan sát phụ — chưa kết luận, chờ dev:** trong iframe "Diễn biến", console báo
  `404` tại `GET https://mymeeting.vn/api/v1/sessions/{sessionId}/meeting-note/status` — gọi vào
  **`api/v1`**, khác hẳn hợp đồng đối tác `/api/v2`. Không rõ là lỗi hay endpoint đã ngưng dùng
  (liên quan `Q-MYM-25`, đã đóng theo hướng "chỉ /api/v2 là hợp đồng" — endpoint v1 này do chính
  frontend MyMeeting gọi nội bộ trong iframe, không phải hệ khách gọi trực tiếp, nên **không phá**
  D-07, nhưng vẫn đáng để dev xem qua vì hiện lỗi ngay trong màn hình đối tác nhìn thấy).
- **Chưa thử:** bấm "Bắt đầu bóc băng" / "Bật mic" thật (cần quyền micro trên máy chạy browser,
  và sẽ tạo dữ liệu phiên live thật — để dành cho lượt có kịch bản rõ + kế hoạch dọn dữ liệu).
