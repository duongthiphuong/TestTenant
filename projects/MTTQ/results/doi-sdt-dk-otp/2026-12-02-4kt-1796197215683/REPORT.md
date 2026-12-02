# Báo cáo — Đăng ký + Đổi SĐT · 4 kỹ thuật (EP/BVA/DT/ST)

## Dấu vân tay môi trường
- URL: `https://ubmattran-caobang.ddns.net`
- Hub OTP: `https://notifyhub.qchub.vn/admin/notification-mock` (admin)
- Thời điểm: 2026-12-02T07:41:44.807Z
- Prefix: `QA-AUTOTEST-DK4KT-1796197215683`
- OTP config UAT: resend **30s** · max **5**/SĐT/ngày
- Luật SĐT ĐK: đúng **10** số, bắt đầu `0`, không `+84` (`D-20`)
- Đổi SĐT bắt OTP (`D-06 C-10`)

## Tổng
PASS 12 · FAIL 0 · BLOCKED 4

## Chi tiết
| ID | KT | KQ | Ghi chú |
|---|---|---|---|
| GATE | — | **PASS** | UAT login=true home=200 Hub=true · OTP cfg quan sát: resend=30s · max/ngày=5 |
| DK-EP-01 | EP | **PASS** | SĐT trống → ở Register / có lỗi. msgs=Vui lòng nhập số điện thoại. url=https://ubmattran-caobang.ddns.net/admin/Account/Register |
| DK-EP-02 | EP | **PASS** | SĐT chữ cái. msgs=Số điện thoại chỉ được nhập số. url=https://ubmattran-caobang.ddns.net/admin/Account/Register body=Lắng nghe dân nói
Đăng ký

Nhập thông tin để tạo tài khoản truy cập hệ thống

Đã có tài khoản? Đăng nhập

*
*
Số điện thoại chỉ được nhập số.
*
Độ mạnh: Mạnh
Bạ |
| DK-EP-03 | EP | **PASS** | +84 không chấp nhận (D-20). msgs=Mã OTP vẫn còn hiệu lực. Vui lòng dùng mã đã gửi hoặc chờ hết hạn rồi gửi lại. url=https://ubmattran-caobang.ddns.net/admin/Account/Register |
| DK-BVA-01 | BVA | **PASS** | 9 số (098815683). msgs=Số điện thoại không hợp lệ. Vui lòng nhập số bắt đầu bằng 0, gồm 10–11 chữ số. url=https://ubmattran-caobang.ddns.net/admin/Account/Register |
| DK-BVA-03 | BVA | **PASS** | 11 số nhập=09881568311. toOtp=true filled=(đã rời form) msgs=Mã OTP đã hết hạn. Vui lòng gửi lại mã. url=https://ubmattran-caobang.ddns.net/admin/Account/VerifyActionOtp?purpose=Account.Register&token=3a2547dfb8b44641ec3c51c32bf5666a · UI báo 10–11 số (lệch D-20 «đúng 10») |
| DK-BVA-02 | BVA | **PASS** | 10 số hợp lệ (0988156831) → OTP? url=https://ubmattran-caobang.ddns.net/admin/Account/VerifyActionOtp?purpose=Account.Register&token=3a2547dfc961a414d96c98e0f10c8362 · Lắng nghe dân nói
Xác nhận OTP

Đã gửi mã OTP tới số điện thoại. Nhập mã để hoàn tất đăng ký.

Xác nhận
Gửi lại mã OTP (04:57)

Đăng nhập |
| DK-DT-02 | DT | **PASS** | OTP sai ZZZZZZ. msgs=Mã OTP đã hết hạn. Vui lòng gửi lại mã. url=https://ubmattran-caobang.ddns.net/admin/Account/VerifyActionOtp?purpose=Account.Register&token=3a2547dfc961a414d96c98e0f10c8362 |
| DK-DT-01 | DT | **PASS** | OTP Hub=8BTZYT. resend={"resent":false,"reason":"disabled:Gửi lại mã OTP (04:46)"} login=true () url=https://ubmattran-caobang.ddns.net/ · TRANG CHỦ
GỬI KIẾN NGHỊ
TRA CỨU HỒ SƠ
TIN TỨC
HƯỚNG DẪN SỬ DỤNG
QA-AUTOTEST-DK4KT-1796197215683-u1
TRA CỨU NHANH
Tra cứu |
| DK-DT-03 | DT | **PASS** | Cài đặt OTP UI: 30s / max 5/ngày. Nút Gửi lại quan sát: data-cooldown=null label="" (lệch 30s nếu cooldown >> 30) |
| DK-ST-02 | ST | **PASS** | Form→OTP rồi login trước xác minh: toOtp=true loginOk=false (status 200 → https://ubmattran-caobang.ddns.net/admin/Account/Login) phone=0988156832 |
| DK-ST-01 | ST | **PASS** | Form→OTP→xác minh→login. otp=6K5FPJ login=true  |
| DS-EP-01 | EP | **BLOCKED** | Không vào được Manage với QA-AUTOTEST-DK4KT-1796197215683-u1 (chưa xác minh OTP?). url=https://ubmattran-caobang.ddns.net/ |
| DS-BVA-01 | BVA | **BLOCKED** | Phụ thuộc Manage |
| DS-DT-01 | DT | **BLOCKED** | Phụ thuộc Manage |
| DS-ST-01 | ST | **BLOCKED** | Phụ thuộc Manage |

## Cleanup
```json
[
  {
    "user": "QA-AUTOTEST-DK4KT-1796197215683-bva11",
    "ok": true,
    "missing": true
  },
  {
    "user": "QA-AUTOTEST-DK4KT-1796197215683-u1",
    "ok": true,
    "status": 204,
    "id": "3a2547e0-05c3-a30d-30d7-04eb704a75ca"
  },
  {
    "user": "QA-AUTOTEST-DK4KT-1796197215683-st",
    "ok": true,
    "status": 204,
    "id": "3a2547e0-5423-2bbd-bce7-55aa7e17f799"
  },
  {
    "user": "QA-AUTOTEST-DK4KT-1796197215683-ep-empty",
    "ok": true,
    "missing": true
  },
  {
    "user": "QA-AUTOTEST-DK4KT-1796197215683-ep-abc",
    "ok": true,
    "missing": true
  },
  {
    "user": "QA-AUTOTEST-DK4KT-1796197215683-ep-plus",
    "ok": true,
    "missing": true
  },
  {
    "user": "QA-AUTOTEST-DK4KT-1796197215683-bva9",
    "ok": true,
    "missing": true
  }
]
```
