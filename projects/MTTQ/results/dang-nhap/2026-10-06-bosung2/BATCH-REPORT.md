# Báo cáo kiểm thử — MTTQ Đăng nhập (bổ sung đợt 2: 5 case tự động + 9 case bảo mật)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Account/Login (HTTP 200)
- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: 915de38
- Thời điểm: 2026-10-06T07:15:15.331Z
- Tài khoản: admin và QA-AT-mttq-xa-a (alias). Mật khẩu đọc từ account.md, không ghi ra file. Tên không tồn tại dùng cho mọi lần gửi mật khẩu sai
- Trình duyệt: Chromium headless. Lane: ui + security (payload ô đăng nhập/URL/header, không tải nặng, không gửi mật khẩu sai vào tài khoản thật)

## Cổng
- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: SẠCH
- Không tạo dữ liệu nghiệp vụ, không có QA-AUTOTEST cần dọn. Mỗi lần đăng nhập đúng đều đăng xuất.

## Số liệu
- 14 case · Passed 12 · Failed 0 · Blocked 2
- DN_83 (Q16), DN_95 (Q5): spec yêu cầu chưa chấm khi câu hỏi nghiệp vụ chưa trả lời → Blocked kèm quan sát.

## Chi tiết
- DN_26 **Passed**: zoom 50% (viewport 2732×1536 dsf0.5) & 200% (683×384 dsf2): đủ ô+nút mọi mức=true, control chồng nhau=false · 50%={"duU":true,"duP":true,"duB":true,"deUP":false,"deUB":false,"dePB":false} 200%={"duU":true,"duP":true,"duB":true,"deUP":false,"deUB":false,"dePB":false} · đăng nhập ở 200% vào quản trị=true · ảnh evidence/DN_26_50.png, DN_26_200.png
- DN_34 **Passed**: dán «admin» → vào=true ; gõ adminx + Ctrl+Z → ô «admin», vào=true ; dán 3 dấu cách (dài 3) → vào=false thôngBáo=«Trường Tên đăng nhập, email hoặc số điện thoại là bắt buộc.» · bước 9 (tự điền trình duyệt) không chạy được bằng script headless — chưa đo
- DN_38 **Passed**: để trống tên → không đăng nhập (ở lại Login=true) · thông báo trang «Trường Tên đăng nhập, email hoặc số điện thoại là bắt buộc.» tiếng Việt có dấu=true, trùng báo mặc định trình duyệt=false · [ghi nhận] viền ô=rgb(26, 21, 19), con trỏ về ô tên=true, ô required=false, báo mặc định của ô=«» · [PENDING Q4] chưa chấm nội dung thông báo
- DN_67 **Passed**: gõ mật khẩu vào ô, Ctrl+A/Ctrl+C trong ô mật khẩu, dán sang ô tên → ô tên «QA-CLIPBOARD-MARK» (chứa mật khẩu rõ=false) · clipboard sau thao tác chứa mật khẩu rõ=false
- DN_100 **Passed**: thông báo «Tên đăng nhập hoặc mật khẩu không đúng!» đúng chữ=true · [ghi nhận] có nút đóng=true; sau 10s còn=true (tự ẩn=false) · sau 3 lần: số lớp thông báo=1, che nút Đăng nhập=false
- DN_35 **Passed**: gửi tên đăng nhập trống thẳng API (bỏ qua kiểm tra giao diện) → HTTP 200 (type basic), tạo phiên/chuyển vào quản trị=false, phản hồi có báo bắt buộc=false, lộ kỹ thuật=false, 5xx=0
- DN_69 **Passed**: đăng nhập sai bằng tên không tồn tại · mật khẩu rõ trong phản hồi POST=false, trong mã nguồn trang (kể cả value ô)=false · [PENDING Q19] băm trong DB/log máy chủ không kiểm được qua giao diện
- DN_81 **Passed**: đối chứng (tên không tồn tại) 185/237/202ms · «admin'; WAITFOR DELAY …» 196/205/207ms (chênh tối đa -30ms) ; «admin' OR SLEEP(5)--…» 190/183/186ms (chênh tối đa -47ms) · không payload nào làm chậm thêm ~5s=true, không vào quản trị
- DN_83 **Blocked**: [PENDING Q16] trường ẩn: ReturnUrl, ReturnUrlHash, LinkUserId, LinkTenantId, LinkToken, __RequestVerificationToken, LoginInput.RememberMe · POST thiếu token → HTTP 302; token sai → 302; token đúng → 302. Chưa chấm khi Q16 (form có bắt token không) chưa trả lời
- DN_88 **Passed**: /.git/config HTTP 404, /web.config.bak HTTP 404 → lộ tệp nhạy cảm=false · [PENDING Q16, ghi nhận] X-Frame-Options=«SAMEORIGIN», CSP frame-ancestors=không, Server=«(ẩn)», X-Powered-By=«(ẩn)», HSTS=«max-age=31536000; includeSubDomains»
- DN_89 **Passed**: GET https://ubmattran-caobang.ddns.net/admin/Account/Login?…mật khẩu trên URL → HTTP 200, tạo phiên xác thực=false, lộ kỹ thuật=false, 5xx=0 (mật khẩu không ghi ra)
- DN_90 **Passed**: …?ReturnUrl=<script>document.t: tiêuĐề đổi=false, script thô trong HTML=false, hộp thoại=false ; …?ReturnUrl=%3Cscript%3Edocume: tiêuĐề đổi=false, script thô trong HTML=false, hộp thoại=false ; …?ReturnUrl=javascript:documen: tiêuĐề đổi=false, script thô trong HTML=false, hộp thoại=false ; …#<img src=x onerror=document.: tiêuĐề đổi=false, script thô trong HTML=false, hộp thoại=false
- DN_95 **Blocked**: [PENDING Q5] thêm trường ẩn role=admin, IsAdmin=true rồi đăng nhập xã → vào=true, số mục menu=13, mục mang dáng quản trị cấp cao=không. Chưa chấm khi Q5 (danh sách menu chuẩn của vai) chưa trả lời
- DN_96 **Passed**: [ghi nhận] mở http:// → HTTP 308, Location «https://ubmattran-caobang.ddns.net/admin/Account/Login», chuyển sang https=true. Không nhập mật khẩu qua http
