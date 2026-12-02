# Logout tài khoản khác + xác minh gửi kiến nghị

PASS 8 · FAIL 1 · BLOCKED 2

| ID | KQ | Ghi chú |
|---|---|---|
| LOGOUT-STAFF | PASS | đã login+logout 23/26 · loginFail=3 |
| REVOKE-SESSIONS | BLOCKED | Không có API sessions dùng được · probe=[{"path":"/api/identity/sessions","status":200,"hasItems":true},{"path":"/api/identity/users/sessions","status":400,"hasItems":false},{"path |
| LOGOUT-MOBILE | PASS | pm clear caobang.mttq.langnghedannoi exit=0 · Success |
| GUEST-NO-ADMIN | FAIL | Guest vẫn thấy chữ quản trị nội bộ |
| ADMIN-REQUIRES-LOGIN | PASS | GET /admin/Home → https://ubmattran-caobang.ddns.net/admin/Account/Login?ReturnUrl=%2Fadmin%2FHome |
| DAN-LOGIN | PASS | user=QA-AUTOTEST-dan-A → https://ubmattran-caobang.ddns.net/ |
| GUI-FORM-CITIZEN | PASS | citizenForm=true adminCreate=false captcha=true adminChrome=false url=https://ubmattran-caobang.ddns.net/gui-phan-anh |
| GUI-PHONE-READONLY | PASS | readonly= disabled=false |
| DAN-NO-ADMIN-CREATE | PASS | Dân bị chặn CreateManual — đúng · https://ubmattran-caobang.ddns.net/admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FPetitions%2FCreateManual |
| GUI-SUBMIT | BLOCKED | CAPTCHA còn — không gửi tự động (Q-118). Đã xác minh đúng URL/form dân sau khi logout tài khoản khác. |
| DAN-LOGOUT | PASS | đã clear cookies ngữ cảnh kiểm |
