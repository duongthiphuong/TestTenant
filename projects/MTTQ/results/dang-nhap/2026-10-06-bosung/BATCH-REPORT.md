# Báo cáo kiểm thử — MTTQ Đăng nhập (bổ sung 21 case chưa chạy)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Account/Login (HTTP 200)
- Phiên bản hệ thống: trang không hiện số phiên bản
- Thời điểm: 2026-10-06T06:31:43.088Z
- Tài khoản: admin (alias quản trị UAT) và tên không tồn tại. Mật khẩu đọc từ account.md, không ghi ra file
- Trình duyệt: Chromium headless. Lane: ui. Không gửi mật khẩu sai vào tài khoản thật (Q1 chưa chốt)

## Cổng
- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: SẠCH
- Không tạo dữ liệu, không có QA-AUTOTEST cần dọn. Mỗi lần đăng nhập đúng đều đăng xuất.

## Số liệu
- 21 case · Passed 19 · Failed 2 · Blocked 0
- Case có phần «[ghi nhận]»: spec không chấm phần đó, chỉ chấm phần cứng (không lỗi 500, không lộ kỹ thuật).

## Chi tiết
- DN_11 **Passed**: [ghi nhận, spec không chấm] tên=" admin ": vào=true url=/admin/Home thôngBáo=«(không có)» lộKỹThuật=false 5xx=0
- DN_12 **Passed**: [ghi nhận, spec không chấm] tên="ADMIN": vào=true url=/admin/Home thôngBáo=«(không có)» lộKỹThuật=false 5xx=0
- DN_15 **Passed**: "nguyenvan😀": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0
- DN_20 **Passed**: POST đăng nhập 1 lần, mã [302] · vào quản trị=true · mở thêm /admin/Petitions vẫn trong phiên=true · [ghi nhận] nút bị khóa/spinner sau lần bấm đầu=false
- DN_22 **Passed**: Enter ở ô mật khẩu: vào=true url=/admin/Home thôngBáo=«(không có)» lộKỹThuật=false 5xx=0
- DN_23 **Failed**: thứ tự Tab: #LoginInput_UserNameOrEmailAddress → #password-input → #cv-login-password-toggle → #LoginInput_RememberMe · dừng thêm ở: #cv-login-password-toggle, #LoginInput_RememberMe · Đề xuất phân loại: Testcase Issue — form hiện có nút hiện mật khẩu, ô Ghi nhớ, link Quên mật khẩu mà case chưa tính (cùng gốc DN_21); thứ tự control chính vẫn đúng. Chờ QA xác nhận
- DN_25 **Failed**: từ ô mật khẩu Tab: #password-input → #cv-login-password-toggle → #LoginInput_RememberMe → a → button[submit] · Shift+Tab ×3: a → #LoginInput_RememberMe → #cv-login-password-toggle · Đề xuất phân loại: Testcase Issue — form hiện có nút hiện mật khẩu, ô Ghi nhớ, link Quên mật khẩu mà case chưa tính (cùng gốc DN_21); thứ tự control chính vẫn đúng. Chờ QA xác nhận
- DN_29 **Passed**: "ad#min$%^": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "ad*min~/\\": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "ad,min|;:(){}[]": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "ad=min?!_-": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "ad--": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "ad/*min": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "{{7*7}}": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "${7*7}": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "ad%00min": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0
- DN_31 **Passed**: NBSP+admin+NBSP [ghi nhận]: vào=true url=/admin/Home thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 ; adm‹ZWSP›in [ghi nhận]: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; 3×U+3000: vào=false url=/admin/Account/Login thôngBáo=«Trường Tên đăng nhập, email hoặc số điện thoại là bắt buộc.» lộKỹThuật=false 5xx=0
- DN_32 **Passed**: "null": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "undefined": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "NaN": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "0": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0
- DN_33 **Passed**: "O'Brien": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "Anh-Tuấn": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0
- DN_36 **Passed**: NFC: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; NFD: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; cùngThôngBáo=true
- DN_37 **Passed**: [ghi nhận phần giá trị] "adm\tin" → ô còn "adm\tin" cao=17px; vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "admin\nx" → ô còn "admin x" cao=17px; vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0
- DN_72 **Passed**: [ghi nhận] khi offline ai báo lỗi: trình duyệt (trang lỗi mạng) (url=chrome-error://chromewebdata/, ảnh evidence/DN_72_offline.png) · [ghi nhận] ô tên sau khi online lại và Back: mất (Back về about:blank, form không còn) · bấm lại Đăng nhập → vào quản trị=true url=/admin/Home
- DN_73 **Passed**: hai POST song song cùng token: mã [302, 302] lộKỹThuật=false · đăng nhập lại sau đó vào được=true
- DN_74 **Passed**: Enter ở ô tên → vào quản trị=true · Tab tới nút (#cv-login-password-toggle → #LoginInput_RememberMe → a → button[submit]) rồi Enter → vào quản trị=true
- DN_76 **Passed**: tab B đăng xuất · tab A bấm menu Hồ sơ → url=/admin/Account/Login?ReturnUrl=%2Fadmin%2FPetitions hiệnDữLiệuHồSơ=false lộKỹThuật=false · tab A F5 → url=/admin/Account/Login?ReturnUrl=%2Fadmin%2FPetitions
- DN_78 **Passed**: "\" onmouseover=\"document.title='XSS'" → ô còn giá trị=có thuộcTínhOn=[] tiêuĐề=«Đăng nhập | Lắng nghe dân nói» ; "' autofocus onfocus='document.title=\"XSS\"" → ô còn giá trị=có thuộcTínhOn=[] tiêuĐề=«Đăng nhập | Lắng nghe dân nói»
- DN_86 **Passed**: trước đăng nhập: .AspNetCore.Antiforgery.aC8h8U3onl4, XSRF-TOKEN (có cookie phiên=false) · sau: cookie xác thực .AspNetCore.Identity.Application · giá trị khác mọi giá trị trước=true
- DN_98 **Passed**: "true": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "-1": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "ad\u0001min": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 ; "ad\u001fmin": vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0
- DN_99 **Passed**: http=200 lộKỹThuật=false · [ghi nhận] tiếng Việt có dấu=true linkQuayVề=3 · ảnh evidence/DN_99_404.png · đầu trang «Lắng nghe dân nói Đăng nhập Nhập thông tin tài khoản để tiếp tục truy cập vào hệ»
