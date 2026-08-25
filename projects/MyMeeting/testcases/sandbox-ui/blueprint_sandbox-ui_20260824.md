# Blueprint — Tích hợp "Họp không giấy" (sandbox mock)

Duyệt bởi QA ngày 2026-08-24 (`ok`, nguyên trạng). **Bản này là bản CUỐI sau khi áp toàn bộ 43 phát
hiện của Jordan** (`review_manual_sandbox-ui_20260824.md`, QA chọn "tất cả" — trừ #33, xem cuối
file). Cây gốc trước review đã được thay bằng cây này; không giữ song song hai bản.

Nguồn: `decisions.md` D-12/D-13/D-14, `reports/ui/EXPLORATORY-LOGIN-20260824.md`,
`reports/ui/EXPLORATORY-SANDBOX-UI-20260824.md`, đo trực tiếp trên `integration-sandbox.ddns.net`.

```
FEATURE: Tích hợp "Họp không giấy" (sandbox mock)   prefix MM_INTEG   54 TC + 2 charter
│
├─ UC-01  Đăng nhập "Họp không giấy" (outer app) ................................ 10 TC
│  ├─ [EP]  Đăng nhập theo tài khoản ............................................ 7   (01–07)
│  │   admin hợp lệ · staff hợp lệ · sai mật khẩu · username không tồn tại ·
│  │   bỏ trống Tên đăng nhập · bỏ trống Mật khẩu · bỏ trống cả 2
│  └─ [EG]  Đoán lỗi ............................................................. 3   (08–10)
│      double-submit · Back sau đăng xuất · ký tự đặc biệt/khoảng trắng trong username
│
├─ UC-02  Liên kết "Phần mềm Bóc băng" (OAuth popup) ............................. 11 TC
│  ├─ [ST]  Chuyển trạng thái kết nối ........................................... 8   (11–18)
│  │   đăng nhập popup thành công · đăng xuất Phần mềm Bóc băng · reset khi đăng
│  │   xuất outer · huỷ popup giữa chừng · kiểm tra kết nối (2 trạng thái) ·
│  │   phiên MyMeeting hết hạn giữa chừng · lặp lại đăng nhập khi đã đăng nhập
│  ├─ [EG] ....................................................................... 1   (19)
│  │   popup sai mật khẩu MyMeeting
│  └─ [Phân quyền] Kiểm soát truy cập ............................................ 2   (20–21)
│      staff → /admin/connection · staff → /settings (cả hai qua URL trực tiếp)
│
├─ UC-03  Quản lý người dùng (/admin/users) — chỉ Quản trị ....................... 14 TC
│  ├─ [EP]  Tạo người dùng ....................................................... 4   (22–25)
│  ├─ [EG] ........................................................................ 3   (26–28)
│  │   tạo trùng username (ứng viên bug) · không tự xoá chính mình ·
│  │   tự-xoá qua account Quản trị test ở phiên thứ hai
│  ├─ [ST]  Vòng đời user ........................................................ 6   (29–34)
│  │   3 chuyển hợp lệ (vô hiệu/kích hoạt/xoá) + 3 chuyển ✗ (đăng nhập bằng
│  │   account đã xoá · vô hiệu account đang có phiên sống · vô hiệu 2 lần liên tiếp)
│  └─ [Phân quyền] ............................................................... 1   (35)
│      staff → /admin/users
│
├─ UC-04  Quản lý cuộc họp (/meetings, luồng 6 bước) ............................. 11 TC
│  ├─ [EP]  Tạo cuộc họp .......................................................... 3   (36–38)
│  ├─ [ST] ........................................................................ 3   (39–41)
│  │   happy path 6 bước · vào Diễn biến khi chưa đăng nhập Phần mềm Bóc băng ·
│  │   xoá cuộc họp (verify D-02)
│  ├─ [EG] ........................................................................ 3   (42–44)
│  │   🔴 mã trùng → ghi đè âm thầm (ứng viên bug) · Tiêu đề ký tự đặc biệt/dài ·
│  │   reload + 2 tab cùng cuộc họp
│  ├─ [Phân quyền] ............................................................... 2   (45–46)
│  │   staff thao tác được /meetings · phạm vi dữ liệu theo vai trò
│  └─ [ET]  Charter ET-01 · luồng Diễn biến trực tiếp (mic thật) · 45 phút
│
└─ UC-05  `/lab` — Thử nghiệm (widget tester) — chỉ Quản trị ..................... 8 TC
   ├─ [CL]  Mở nhanh — mỗi nút mở đúng widget MyMeeting ......................... 6   (47–52)
   ├─ [EG] .......................................................................  1   (53)
   ├─ [Phân quyền] ................................................................. 1   (54)
   │   staff → /lab
   └─ [ET]  Charter ET-02 · "Thao tác thử" 9 loại action, đối chiếu /api/v2 · 45 phút

MA TRẬN PHỦ                    EP   BVA   DT   ST   EG   CL   Phân quyền   ET
  UC-01 Đăng nhập                7    –     –    –    3    –     –          –
  UC-02 Liên kết MyMeeting       –    –     –    8    1    –     2          –
  UC-03 Quản lý người dùng       4    –     –    6    3    –     1          –
  UC-04 Quản lý cuộc họp         3    –     –    3    3    –     2          1
  UC-05 /lab                     –    –     –    –    1    6     1          1
```

## ⚠ CHỖ HỞ — vẫn treo sau lượt review

- **`Q-MYM-48`** (không có ngưỡng độ dài/ký tự) — mitigation đã thực hiện: `MM_INTEG_10`, `26`, `43`
  dò ký tự đặc biệt/Unicode/chuỗi dài ở cả 3 UC liên quan. Câu hỏi gốc (có ngưỡng thật không) **vẫn
  treo**, chỉ phần "chưa test được gì" là đã xong.
- **`Q-MYM-49`** (rủi ro ghi đè khi tạo trùng username) — đã đóng bằng thực nghiệm trong
  `MM_INTEG_26` (tách riêng `qa-autotest-trung-01`, không đụng dữ liệu TC khác).

## Không áp dụng trong lượt "tất cả" — cần QA quyết riêng

- **Review #33 (Missing-07)** — bảng quyết định `[DT]` cho điều kiện vào "Diễn biến": (vai trò) ×
  (đã đăng nhập Phần mềm Bóc băng) × (cuộc họp đã có phiên hay chưa). Chính Jordan ghi rõ đây là
  **mở rộng ngoài phạm vi blueprint đã duyệt ban đầu** — thêm một kỹ thuật `[DT]` mới cho UC-04,
  không phải sửa lỗi trong phạm vi đã có. Chưa thêm; cần QA duyệt như một thay đổi blueprint riêng
  nếu muốn có (`K-05`).

## Ghi chú khác

- `/settings` (Cấu hình bóc băng) **vẫn cố ý loại khỏi phạm vi nội dung** (chỉ kiểm route có bị chặn
  theo vai trò không — `MM_INTEG_21`) — màn gốc MyMeeting nhúng lại, có tên thật/hồ sơ giọng,
  trùng phạm vi `/api/v2`, theo D-01.
- Tiền tố dữ liệu test đổi từ `qa-test-`/`QA-TEST` sang **`qa-autotest-`/`QA-AUTOTEST`** (review #21,
  phương án (a)) — khớp cơ chế sweeper `D-01` đang dùng cho toàn dự án.
- Trong lúc đo `MM_INTEG_42` (khi còn là `MM_INTEG_31` ở bản trước review) để viết TC chính xác, QA
  đã vô tình tái hiện hành vi ghi đè trên chính fixture "Họp điều hành 1" (`HKG-MT10RWFU`) — mất
  liên kết "Phiên họp"/"Bóc băng" cũ. Session MyMeeting gốc
  (`c7e56340-9652-c368-84ba-3a232fa67f66`) nhiều khả năng còn nguyên bên `mymeeting.vn`, chỉ mất con
  trỏ phía mock. Chưa tự khôi phục — chờ dev/QA quyết.
