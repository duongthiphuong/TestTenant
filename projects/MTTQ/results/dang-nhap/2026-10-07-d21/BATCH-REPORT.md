# Báo cáo kiểm thử — MTTQ Đăng nhập (chạy lại theo D-27)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Account/Login (HTTP 200)
- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: d364532
- Thời điểm: 2026-10-07T04:29:14.883Z
- Tài khoản (alias): admin, trang (Q11), QA-AT-mttq-xa-a. Mật khẩu, email, SĐT đọc từ account.md, đã che trong file này và trong ảnh (ô tên + ô mật khẩu bị che)
- Trình duyệt: Chromium headless · Lane: ui + security (DN_83, DN_95 theo D-14) · Không gửi mật khẩu sai vào tài khoản thật

## Cổng
- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: SẠCH
- Không tạo dữ liệu nghiệp vụ, không có QA-AUTOTEST cần dọn. Mỗi lần đăng nhập đúng đều đăng xuất.

## Số liệu
- 33 case · Passed 12 · Failed 18 · Blocked 3
- DN_55 chạy lại riêng bằng `0900000001`: giá trị cũ `0123456789` là SĐT của admin, không thoả tiền điều kiện «chưa có tài khoản»
- Sau lượt này tab «Đăng nhập» (100 case): Passed 77 · Failed 18 · Blocked 3 · Skipped 2

## Giới hạn của phép đo này
- Không gửi mật khẩu sai vào tài khoản thật (`trang` có lockoutEnabled), nên các case sai định dạng gửi kèm mật khẩu admin vào định danh không tồn tại.
- Thông báo «không đúng định dạng» (Q14) chấm theo nghĩa (có chữ «định dạng» hoặc «không hợp lệ», khác câu chung); QA chưa chốt câu chữ chính xác.

## Failed gom theo nguyên nhân (chưa phân loại, chờ QA)
1. **Không kiểm định dạng email/SĐT, luôn báo câu chung** — `DN_40–46, 49, 57, 58, 60, 61` (12 case): nhập email/SĐT sai định dạng đều báo «Tên đăng nhập hoặc mật khẩu không đúng!», không có thông báo sai định dạng (Q14).
2. **Chuẩn hoá SĐT trước khi so khớp, nên nhận cả dạng sai** — `DN_54, 56, 59, 62, 63` (5 case): `+84…` của trang vào được tài khoản trang; `-0123456789`, `0123 456789`, `++84123456789`, `0123#456789` cùng mật khẩu admin vào được admin (SĐT admin = `0123456789`). Hệ thống bỏ ký tự không phải số và đổi đầu `84` thành `0`. Trái Q13 (chỉ đúng 10 số, bắt đầu bằng 0). Với 4 case sau, giá trị test sau chuẩn hoá trùng SĐT admin — vẫn ghi Failed vì hệ thống chấp nhận định dạng mà Q13 nói không chấp nhận.
3. **Đang còn phiên vẫn hiện form đăng nhập** — `DN_75`: đã log `BUG-LIST.md` L-64, ADO #8231.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Trang đăng nhập có link «Đăng ký» và «Trang chủ» dưới nút Đăng nhập (ngoài form). README dòng 205 ghi có link Đăng ký là đúng; ghi chú «màn chỉ có 3 yếu tố» (Q6) đã cũ | Xem lại mâu thuẫn ghi ở cuối `questions_dang-nhap_20261001.md` | chưa |
| L2 | Đăng nhập bằng email viết hoa toàn bộ vẫn vào được (`DN_50`, chờ Q12) | — | — |
| L3 | Tiền điều kiện «giá trị không gán tài khoản nào» phải kiểm cả giá trị sau chuẩn hoá SĐT, không chỉ khớp nguyên chuỗi | Sửa tiền điều kiện `DN_56–63` | chưa |

## Chi tiết
- DN_21 **Passed**: type ban đầu=password · có nút con mắt=true · bấm lần 1 → type=text · bấm lần 2 → type=password · ảnh evidence/DN_21_hien.png (mật khẩu thử, không phải mật khẩu thật), evidence/DN_21_che.png
- DN_23 **Passed**: thứ tự Tab: #LoginInput_UserNameOrEmailAddress → #password-input → #cv-login-password-toggle → #LoginInput_RememberMe → a«Quên mật khẩu?» → button[submit]«Đăng nhập» · Tab thêm → a«Đăng ký»(ngoài form) · toạ độ dọc các control theo thứ tự mong đợi: 486, 552, 552, 607, 606, 643 · evidence/DN_23.png
- DN_25 **Passed**: từ ô mật khẩu Tab 4 lần tới «button[submit]«Đăng nhập»» · Shift+Tab ×5: a«Quên mật khẩu?» → #LoginInput_RememberMe → #cv-login-password-toggle → #password-input → #LoginInput_UserNameOrEmailAddress · lần 6 → body (rời các control của form=true) · evidence/DN_25.png
- DN_39 **Passed**: email <EMAIL_trang>: vào=true url=/ thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=trang · ảnh evidence/DN_39.png
- DN_53 **Passed**: SĐT <SDT_trang> (10 số, đầu 0): vào=true url=/ thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=trang · ảnh evidence/DN_53.png
- DN_40 **Failed**: «trang.gmail.com»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_40.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_41 **Failed**: «a@@b.com»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_41.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_42 **Failed**: «@gmail.com»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_42.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_43 **Failed**: «trang@gmail»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_43.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_44 **Failed**: «trang@gmail.»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_44.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_45 **Failed**: «tr ang@gmail.com»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_45.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_46 **Failed**: «$trang@gmail.com»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_46.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_49 **Failed**: «trầng@gmail.com»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_49.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_47 **Blocked**: [PENDING Q12] «.a@x.com»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_47.png
- DN_48 **Blocked**: [PENDING Q12] «a..b@x.com»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_48.png
- DN_50 **Blocked**: [PENDING Q12] email viết hoa toàn bộ: vào=true url=/ thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=trang · ảnh evidence/DN_50.png
- DN_51 **Passed**: «qa.khong.ton.tai@example.com»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_51.png · giống câu DN_02 «Tên đăng nhập hoặc mật khẩu không đúng!»=true
- DN_55 **Passed**: «0900000001» (đổi từ 0123456789 — số đó là SĐT của admin, không thỏa tiền điều kiện «chưa có tài khoản»; 0900000001 đã kiểm không gán tài khoản nào): vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» 5xx=0 · ảnh evidence/DN_55.png · giống câu DN_02 «Tên đăng nhập hoặc mật khẩu không đúng!»=true
- DN_52 **Passed**: [ghi nhận, không chấm Failed] email có dấu cách đầu/cuối: vào=true url=/ thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=trang · ảnh evidence/DN_52.png
- DN_64 **Passed**: [ghi nhận, không chấm Failed] SĐT có dấu cách đầu/cuối: vào=true url=/ thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=trang · ảnh evidence/DN_64.png
- DN_54 **Failed**: SĐT dạng +84 của trang: vào=true url=/ thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=trang · ảnh evidence/DN_54.png · không vào được (Q13)=false · báo sai định dạng (Q14)=false
- DN_56 **Failed**: «-0123456789»: vào=true url=/admin/Home thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=admin · ảnh evidence/DN_56.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=false
- DN_57 **Failed**: «09123abc78»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_57.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_58 **Failed**: «2,5»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_58.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_59 **Failed**: «0123 456789»: vào=true url=/admin/Home thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=admin · ảnh evidence/DN_59.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=false
- DN_60 **Failed**: «09+12345678»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_60.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_61 **Failed**: «0912345678+»: vào=false url=/admin/Account/Login thôngBáo=«Tên đăng nhập hoặc mật khẩu không đúng!» lộKỹThuật=false 5xx=0 · ảnh evidence/DN_61.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=true
- DN_62 **Failed**: «++84123456789»: vào=true url=/admin/Home thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=admin · ảnh evidence/DN_62.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=false
- DN_63 **Failed**: «0123#456789»: vào=true url=/admin/Home thôngBáo=«(không có)» lộKỹThuật=false 5xx=0 tàiKhoản=admin · ảnh evidence/DN_63.png · thông báo nói sai định dạng (Q14)=false, dùng câu chung=false
- DN_65 **Passed**: username: vào=true tàiKhoản=trang vaiTrò= sốMenu=27 ; email: vào=true tàiKhoản=trang vaiTrò= sốMenu=27 ; SĐT: vào=true tàiKhoản=trang vaiTrò= sốMenu=27 · cùng tài khoản và cùng menu=true · ảnh evidence/DN_65_username.png, evidence/DN_39.png, evidence/DN_53.png
- DN_75 **Failed**: đăng nhập admin vào=true · mở lại /admin/Account/Login → url=/admin/Account/Login, form đăng nhập hiện=true · sau đó mở /admin/Home vẫn trong phiên=true · evidence/DN_75.png
- DN_83 **Passed**: trường ẩn: ReturnUrl, ReturnUrlHash, LinkUserId, LinkTenantId, LinkToken, __RequestVerificationToken, LoginInput.RememberMe · POST thiếu token → HTTP 302; token sai → 302; token đúng → 302 · lộ kỹ thuật=false · Q16: form không bắt buộc token
- DN_95 **Passed**: thường: vaiTrò=MTTQ_XA_PHUONG sốMenu=13 · thêm role=admin, IsAdmin=true: vào=true vaiTrò=MTTQ_XA_PHUONG sốMenu=13 menuThêm=không · ảnh evidence/DN_95_thuong.png, evidence/DN_95.png
