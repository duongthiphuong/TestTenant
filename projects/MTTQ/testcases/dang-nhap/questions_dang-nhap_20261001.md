# Câu hỏi chờ chốt — Đăng nhập quản trị MTTQ

Ngày: 2026-10-01 · Bộ case: `tc-data/dang-nhap.json` (24 TC, prefix `DN`)

| Mã | Câu hỏi | Chặn | Hỏi ai |
|---|---|---|---|
| Q1 | Khóa tài khoản sau mấy lần đăng nhập sai? Hệ thống có mục «Khóa tài khoản sau các lần đăng nhập thất bại» nhưng không có con số. | 3 TC biên khóa không sinh | BA / Dev |
| Q2 | Độ dài tối đa của tên đăng nhập và mật khẩu? | 6 TC biên không sinh. DN_16 chỉ ghi nhận | BA / Dev |
| Q3 | Có tài khoản đã bị vô hiệu hoặc khóa để test không? Câu «Tài khoản của bạn không được phép đăng nhập.» có trong hệ thống. | 2 TC BLOCKED, chưa sinh | BA / QA lead |
| Q4 | Chữ thông báo khi để trống tên đăng nhập hoặc mật khẩu, hoặc chỉ gõ dấu cách? | DN_03, DN_04, DN_06, DN_07 chỉ ghi nhận, không chấm | BA / Dev |
| Q5 | Danh sách menu đúng của tài khoản cán bộ xã khi đăng nhập? | DN_24 chỉ ghi nhận, không chấm | BA |

## Câu hỏi bổ sung (blueprint v2, 2026-10-01)

Bộ case mới: `tc-data/dang-nhap.json` (100 TC). Mã Q6 đã đóng (QA xác nhận màn đăng nhập chỉ có 3 yếu tố), không dùng lại.

| Mã | Câu hỏi | Chặn | Hỏi ai |
|---|---|---|---|
| Q7 | Có yêu cầu responsive, danh sách trình duyệt, accessibility (kể cả reflow 400%)? | 3 TC `⚠0`, DN_26 chưa chấm 400% | BA |
| Q8 | Mật khẩu: cho dán không? Có cắt khoảng trắng đầu / cuối không? Autocomplete? | 3 TC `⚠0` | BA / Dev |
| Q9 | Thời gian hết phiên? | 1 TC `⚠0` | BA / Dev |
| Q10 | Cùng tài khoản đăng nhập hai nơi: cho phép hay đá phiên cũ? | 1 TC `⚠0` | BA |
| Q11 | Có tài khoản test đủ username, email, SĐT (alias trong `account.md`, không ghi giá trị thật vào repo)? Có tài khoản test riêng `<TK_test_sai_mk>` cho các case sai mật khẩu? | DN_39, 50, 52–54, 64–66, 68–70, 93 → Blocked nếu thiếu | QA lead |
| Q12 | ~~Email: phân biệt hoa / thường không? Chấp nhận `+tag`, dấu `.` ở đầu và liên tiếp không?~~ **Đã chốt `D-20`:** không phân biệt hoa/thường, màn đăng nhập không kiểm định dạng | DN_47, 48, 50 đã chấm | BA / Dev |
| Q13 | SĐT: đầu số nào hợp lệ? Chấp nhận cả `0…` và `+84…` không? | DN_54 chỉ ghi nhận; 1 TC đầu số `⚠0` | BA / Dev |
| Q14 | ~~Định danh sai định dạng (email, SĐT) thì báo gì: cùng thông báo sai tài khoản / mật khẩu, hay báo sai định dạng?~~ **Đã chốt `D-20`:** báo câu chung «Tên đăng nhập hoặc mật khẩu không đúng!», kiểm định dạng chỉ ở màn đăng ký | DN_40–49, 57, 58, 60, 61 đã chấm; DN_54, 56, 59, 62, 63 (sai định dạng mà vẫn vào được) là bug L-47 | BA / Dev |
| Q15 | Hai tài khoản trùng định danh (username của A là email hay SĐT của B) thì vào tài khoản nào? | 1 TC `⚠0` | BA / Dev |
| Q16 | Form đăng nhập có chống CSRF (token) không? Chính sách header bảo mật? Giá trị SameSite chuẩn? | DN_83, 85, 88 chỉ ghi nhận | BA / Dev |
| Q17 | Tiêu đề tab và tiêu đề màn đăng nhập đúng là gì? | DN_28 chỉ ghi nhận | BA |
| Q18 | Hệ quản trị cơ sở dữ liệu là gì? | DN_81: chọn payload gây trễ | Dev |
| Q19 | Truy cập được log máy chủ và cơ sở dữ liệu để kiểm mật khẩu không bị ghi log, lưu băm không? | DN_69 phần log / băm | Dev |

## Câu hỏi bổ sung (R-23, 2026-10-02)

Bổ sung DN_101..DN_128 (28 TC mặc định, hợp lệ, dữ liệu nghiệp vụ; DN_123..128 là biến thể hợp lệ của email và số điện thoại) → bộ 128 TC.

| Mã | Câu hỏi | Chặn | Hỏi ai |
|---|---|---|---|
| Q20 | Tên đăng nhập cho phép những ký tự nào (dấu chấm, gạch dưới, gạch nối, chữ có dấu)? | DN_103 chỉ ghi nhận | BA / Dev |
| Q21 | Có tài khoản đã bị xóa để test không? Đăng nhập tài khoản đã xóa báo gì, có khác tài khoản chưa từng tồn tại không? | DN_117 Blocked | BA / QA lead |

Lưu ý: DN_108..DN_112 (đăng nhập theo nhóm vai trò), DN_115 (vô hiệu), DN_116 (khóa sẵn), DN_118/119 (trùng định danh) cần tài khoản trong `account.md` (Q3, Q11, Q15). Chưa có thì Blocked, không bịa.

Mâu thuẫn cần QA chốt: README MTTQ dòng 205 ghi có link `Đăng ký` ở trang đăng nhập admin, trong khi QA nói màn chỉ có 3 yếu tố. Chốt xong thì lấp README, ghi `decisions.md` (`K-03`).

Chữ báo lỗi sai tên hoặc mật khẩu đo từ localization `AbpAccount:InvalidUserNameOrPassword`: «Tên đăng nhập hoặc mật khẩu không đúng!».
