# Câu hỏi chờ chốt — Đăng nhập quản trị MTTQ

Ngày: 2026-10-01 · Bộ case: `tc-data/dang-nhap.json` (24 TC, prefix `DN`)

| Mã | Câu hỏi | Chặn | Hỏi ai |
|---|---|---|---|
| Q1 | Khóa tài khoản sau mấy lần đăng nhập sai? Hệ thống có mục «Khóa tài khoản sau các lần đăng nhập thất bại» nhưng không có con số. | 3 TC biên khóa không sinh | BA / Dev |
| Q2 | Độ dài tối đa của tên đăng nhập và mật khẩu? | 6 TC biên không sinh. DN_16 chỉ ghi nhận | BA / Dev |
| Q3 | Có tài khoản đã bị vô hiệu hoặc khóa để test không? Câu «Tài khoản của bạn không được phép đăng nhập.» có trong hệ thống. | 2 TC BLOCKED, chưa sinh | BA / QA lead |
| Q4 | Chữ thông báo khi để trống tên đăng nhập hoặc mật khẩu, hoặc chỉ gõ dấu cách? | DN_03, DN_04, DN_06, DN_07 chỉ ghi nhận, không chấm | BA / Dev |
| Q5 | Danh sách menu đúng của tài khoản cán bộ xã khi đăng nhập? | DN_24 chỉ ghi nhận, không chấm | BA |

Chữ báo lỗi sai tên hoặc mật khẩu đo từ localization `AbpAccount:InvalidUserNameOrPassword`: «Tên đăng nhập hoặc mật khẩu không đúng!».
