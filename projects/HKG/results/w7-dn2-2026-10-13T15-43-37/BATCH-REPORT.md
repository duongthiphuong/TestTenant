# Báo cáo wave 7 · Đăng nhập (lượt bổ sung)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · Run ID 202610132243 · 2026-10-13T15:43:37.737Z → 2026-10-13T15:51:37.114Z
- Tài khoản (alias): thanh_vien, admin_A, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui(+api đọc) · security: KHÔNG chạy (chưa gọi tên lane trong lượt)
- Tiến độ: 42 case · PASS 20 · FAIL 1 · RECORDED 9 · BLOCKED 6 · NOT_RUN 6

## FAIL
### HKG_DN_62
- Offline khi gửi → trang chữ: «» (0 ký tự, không treo); bật mạng + gửi lại → thông báo: «Invalid username or password!»
- Bằng chứng: evidence/HKG_DN_62/HKG_DN_62__offline.png · evidence/HKG_DN_62/HKG_DN_62__online.png

## BLOCKED
### HKG_DN_19 · DATA
- account.md không có email giả của thanh_vien (D-22) — không bịa

### HKG_DN_51 · ACCOUNT
- Trọn luồng quên mật khẩu cần tài khoản test riêng có hộp thư nhận được liên kết đặt lại — chưa có (không dùng alias thật, không đổi mật khẩu alias).

### HKG_DN_53 · SPEC
- Khóa tài khoản sau N lần sai: chưa có ngưỡng (K-01) và chưa có tài khoản test riêng — không thử trên alias thật.

### HKG_DN_54 · ACCOUNT
- Cần tài khoản riêng để thử sai mật khẩu một lần so với HKG_DN_16 — không thử trên alias thật.

### HKG_DN_55 · SPEC
- Hết phiên do để yên: chưa có thời gian hết phiên (Q-HKG-39).

### HKG_DN_63 · SPEC
- Chờ Q-HKG-39 có số thời gian hết phiên.

## RECORDED
### HKG_DN_02
- ảnh tải: 4 (mã 200); tràn ngang: {"80%":{"trànNgang":false},"200%":{"trànNgang":false}}; chữ trang: «Họp thông minh - iMeeting Nổi bật Đa thiết bị Tính năng Quy trình Ứng dụng Tải ứng dụng Đăng nhập Họp thông minh - iMeeting Không in ấn · Không thất lạc · Luôn » — chính tả đọc bằng người, không chấm bằng máy
- Bằng chứng: evidence/HKG_DN_02/HKG_DN_02__100.png · evidence/HKG_DN_02/HKG_DN_02__200.png

### HKG_DN_09
- nhãn: User name or email address | Password | Remember me; placeholder: <email> | Password; nút/liên kết: Tiếng Việt | Tiếng Việt / VI | English / EN | Chuyển đổi | Đăng ký | Forgot password? | Đăng nhập; tràn ngang: {"80%":{"trànNgang":false},"200%":{"trànNgang":false}} — nhãn tiếng Anh lẫn Việt chép nguyên văn («giao diện không Việt hóa»), chính tả đọc bằng người
- Bằng chứng: evidence/HKG_DN_09/HKG_DN_09__100.png · evidence/HKG_DN_09/HKG_DN_09__200.png

### HKG_DN_11
- liên kết «Đăng ký» có=1; URL /Account/Register; ô: Input.UserName:text, Input.EmailAddress:email, Input.Password:password (không bấm gửi, không tạo tài khoản)
- Bằng chứng: evidence/HKG_DN_11/HKG_DN_11__dang-ky.png

### HKG_DN_12
- nhãn «Remember me», mặc định tick=false; đã tick + đăng nhập; giả lập đóng trình duyệt (chỉ giữ cookie có hạn 4/6) → mở lại /admin: còn phiên=true (Q-HKG-233 chưa chấm)
- Bằng chứng: evidence/HKG_DN_12/HKG_DN_12__mo-lai.png

### HKG_DN_17
- khoảng trắng đầu/cuối: KHÔNG vào (Invalid username or password!); floor không 5xx=true (Q-HKG-235 chưa chấm)
- Bằng chứng: evidence/HKG_DN_17/HKG_DN_17__sau-gui.png

### HKG_DN_18
- tên viết HOA: VÀO được app; floor không 5xx=true (Q-HKG-235 chưa chấm)
- Bằng chứng: evidence/HKG_DN_18/HKG_DN_18__sau-gui.png

### HKG_DN_26
- ô mật khẩu nhận 31 ký tự; autocomplete ô tên=«», ô mật khẩu=«» (Q-HKG-235 chưa chấm)
- Bằng chứng: evidence/HKG_DN_26/HKG_DN_26__form.png

### HKG_DN_39
- đăng nhập cùng thanh_vien ở hồ sơ thứ hai → phiên hồ sơ thứ nhất sau F5: CÒN
- Bằng chứng: evidence/HKG_DN_39/HKG_DN_39__phien-truoc.png

### HKG_DN_50
- email .invalid → URL /Account/ForgotPassword; POST=200; chữ: «Forgot password? Can not find the given email address:<email> A password reset link will be sent to your email to reset your password. If you don't get an email within a few minutes, please re-try. Email Đăng nhập Gửi» (không so với email có thật vì không gửi thư tới hộp thật; floor không 5xx=true)
- Bằng chứng: evidence/HKG_DN_50/HKG_DN_50__khong-ton-tai.png

## NOT_RUN
### HKG_DN_06
- [security] open redirect: lane security chưa được gọi tên trong lượt này — không chạy

### HKG_DN_45
- [security] phát lại token sau đăng xuất: lane security chưa được gọi tên trong lượt này — không chạy

### HKG_DN_57
- [security] SQLi ô tên: lane security chưa được gọi tên trong lượt này — không chạy

### HKG_DN_58
- [security] SQLi ô mật khẩu: lane security chưa được gọi tên trong lượt này — không chạy

### HKG_DN_59
- [security] XSS ô tên: lane security chưa được gọi tên trong lượt này — không chạy

### HKG_DN_60
- [security] XSS tham số URL: lane security chưa được gọi tên trong lượt này — không chạy

## PASS
### HKG_DN_08
- ô tên trống=true, ô mật khẩu trống=true, bật=true, type ô mật khẩu=password; ô đang focus: «BODY» (vế focus chưa chấm — chép nguyên văn, checklist 1)
- Bằng chứng: evidence/HKG_DN_08/HKG_DN_08__form.png

### HKG_DN_10
- Tab: input[UserNameOrEmailAddress] → input[Password] → input[RememberMe] → a:Forgot password? → button[Action]:Đăng nhập → body:Đăng nhập
Not a memb → a:Đăng ký → input[UserNameOrEmailAddress] → input[Password] → input[RememberMe]; Shift+Tab: input[Password] ← input[UserNameOrEmailAddress] ← a:Đăng ký; số phần tử khác nhau=7 (thứ tự sau ô mật khẩu chưa chấm — chép nguyên văn)
- Bằng chứng: evidence/HKG_DN_10/HKG_DN_10__focus.png

### HKG_DN_15
- ở lại trang đăng nhập=true; thông báo: (không)
- Bằng chứng: evidence/HKG_DN_15/HKG_DN_15__sau-gui.png

### HKG_DN_21
- ở lại trang đăng nhập=true; thông báo: Invalid username or password! (chữ báo — Q-HKG-230 chưa chấm)
- Bằng chứng: evidence/HKG_DN_21/HKG_DN_21__sau-gui.png

### HKG_DN_22
- ở lại trang đăng nhập=true; thông báo: Invalid username or password!
- Bằng chứng: evidence/HKG_DN_22/HKG_DN_22__sau-gui.png

### HKG_DN_20
- ô nhận 256/256 ký tự, maxlength=256 (số đo — chưa chấm); ở lại trang đăng nhập=true; thông báo: Invalid username or password!
- Bằng chứng: evidence/HKG_DN_20/HKG_DN_20__sau-gui.png

### HKG_DN_24
- type: password → text → password; giá trị giữ nguyên=true
- Bằng chứng: evidence/HKG_DN_24/HKG_DN_24__hien.png · evidence/HKG_DN_24/HKG_DN_24__che.png

### HKG_DN_28
- bấm nút: «Invalid username or password!»; Enter: «Invalid username or password!»; ở lại form=true
- Bằng chứng: evidence/HKG_DN_28/HKG_DN_28__enter.png

### HKG_DN_29
- Enter ở ô mật khẩu → /admin; menu trái=1; đã đăng xuất
- Bằng chứng: evidence/HKG_DN_29/HKG_DN_29__vao-app.png

### HKG_DN_30
- số POST đăng nhập=1 (số đo — chưa chấm); thông báo lỗi hiện 1 lần; ở lại form=true
- Bằng chứng: evidence/HKG_DN_30/HKG_DN_30__sau-dblclick.png

### HKG_DN_35
- thu_ky: vào; menu=[Trang chủ, Quản lý phiên họp, Phiên họp, Khách mời, Lịch họp cá nhân, Lịch họp đơn vị, Quản lý phiếu, Mẫu phiếu, Phiếu lấy ý kiến, Phiếu của tôi, Thư viện tài liệu, Biểu mẫu, Tải ứng dụng] || ho_tro: vào; menu=[Trang chủ, Quản lý phiên họp, Phiên họp, Lịch họp cá nhân, Quản lý phiếu, Phiếu của tôi, Thư viện tài liệu, Tải ứng dụng] || nguoi_duyet_tl: vào; menu=[Trang chủ, Quản lý phiên họp, Phiên họp, Lịch họp cá nhân, Quản lý phiếu, Phiếu của tôi, Thư viện tài liệu, Tải ứng dụng] || nguoi_uy_quyen: vào; menu=[Trang chủ, Quản lý phiên họp, Phiên họp, Lịch họp cá nhân, Quản lý phiếu, Phiếu của tôi, Thư viện tài liệu, Tải ứng dụng]
- Bằng chứng: evidence/HKG_DN_35/HKG_DN_35__thu_ky.png · evidence/HKG_DN_35/HKG_DN_35__ho_tro.png · evidence/HKG_DN_35/HKG_DN_35__nguoi_duyet_tl.png · evidence/HKG_DN_35/HKG_DN_35__nguoi_uy_quyen.png

### HKG_DN_37
- tab mới /admin → /admin; menu trái=1
- Bằng chứng: evidence/HKG_DN_37/HKG_DN_37__tab-moi.png

### HKG_DN_38
- cửa sổ 1 (admin_A, sau F5): «ting Trang chủ Quản lý phiên họp Quản lý phiếu Thư viện tài liệu QL lịch đơn vị Biểu mẫu Tải ứng dụng admin <email>» có «QL lịch đơn vị»=true; cửa sổ 2 (thanh_vien, sau F5): « Trang chủ Quản lý phiên họp Quản lý phiếu Thư viện tài liệu Tải ứng dụng QA-AUTOTEST Thành viên <email>» có=false
- Bằng chứng: evidence/HKG_DN_38/HKG_DN_38__admin.png · evidence/HKG_DN_38/HKG_DN_38__thanh-vien.png

### HKG_DN_44
- admin_A có «QL lịch đơn vị»=true; sau đổi sang thanh_vien: có=false; thẻ: ch họp cá nhân Quản lý phiếu Phiếu của tôi Thư viện tài liệu Tải ứng dụng QA-AUTOTEST Thành viên <email>
- Bằng chứng: evidence/HKG_DN_44/HKG_DN_44__thanh-vien.png

### HKG_DN_46
- khóa token còn trong Local/Session Storage sau đăng xuất: []; cookie trước 6, sau 5; cờ cookie còn lại: .AspNetCore.Culture:HttpOnly=false,Secure=true,SameSite=Lax; .AspNetCore.Antiforgery.1XmkzEaA4Iw:HttpOnly=true,Secure=false,SameSite=Strict; .AspNetCore.Mvc.CookieTempDataProvider:HttpOnly=true,Secure=false,SameSite=Lax; __timezone:HttpOnly=false,Secure=false,SameSite=Lax; XSRF-TOKEN:HttpOnly=false,Secure=true,SameSite=None (cờ chỉ ghi nhận)
- Bằng chứng: evidence/HKG_DN_46/HKG_DN_46__sau-dang-xuat.png

### HKG_DN_48
- bỏ trống → thông báo: Trường Email là bắt buộc.; POST gửi đi=0; vẫn ở màn quên mật khẩu=true
- Bằng chứng: evidence/HKG_DN_48/HKG_DN_48__de-trong.png

### HKG_DN_49
- sai định dạng → lỗi trang: Trường Email không phải là một địa chỉ email hợp lệ.; lỗi trình duyệt: «Please include an '@' in the email address. 'qa_autotest_khong_co_a_cong_202610132243' is missing an '@'.»; POST gửi đi=0
- Bằng chứng: evidence/HKG_DN_49/HKG_DN_49__sai-dinh-dang.png

### HKG_DN_52
- bấm «Đăng nhập» → /Account/Login; POST gửi đi=0
- Bằng chứng: evidence/HKG_DN_52/HKG_DN_52__quay-lai.png

### HKG_DN_56
- xóa cookie + storage rồi bấm menu → /admin; F5 → /Account/Login; chữ trắng trang=false; 5xx=0
- Bằng chứng: evidence/HKG_DN_56/HKG_DN_56__sau-xoa-token.png

### HKG_DN_61
- mở /auth/login khi đang có phiên → /admin, form hiện=false; Back → /admin, form hiện=false; không trắng trang, không 5xx
- Bằng chứng: evidence/HKG_DN_61/HKG_DN_61__mo-lai-login.png · evidence/HKG_DN_61/HKG_DN_61__sau-back.png
