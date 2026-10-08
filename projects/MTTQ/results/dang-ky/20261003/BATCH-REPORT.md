# Báo cáo kiểm thử — MTTQ đăng ký

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Account/Register
- Thời điểm: 2026-10-03T09:42:33.891Z
- Tài khoản tạo: tiền tố QA-AUTOTEST-DK, đã xóa 0, còn sót 0

- PASS 26 · FAIL 7 · BLOCKED 1
- Cập nhật 2026-10-07: PASS 28 · FAIL 2 · BLOCKED 0 · SKIPPED 4. QA cho DK_04–DK_07 Skipped. DK_17 QA đã tự log bug. DK_25, DK_33 chạy lại thì Passed, xem `../20261007-recheck/BATCH-REPORT.md`.
- Đã sửa sau đối chiếu: DK_28, DK_30, DK_32. DK_30 chuyển sang màn OTP nên là Passed. DK_32 chưa nhập OTP nên chưa đăng nhập được, đúng kỳ vọng.
- Sheet: Đăng ký tài khoản

## Kết quả
- DK_01 Passed — Tiêu đề trang có Đăng ký. Ô: Tên đăng nhập, Email, Số điện thoại, Mật khẩu, Địa chỉ, Chọn đối tượng, register
- DK_02 Failed — Nhãn có dấu *: Bạn thuộc đối tượng *
- DK_03 Passed — Không thấy CCCD, eKYC hay chặn độ tuổi trên form.
- DK_04 Skipped (QA, 2026-10-07; lượt 03/10 Failed) — Ô nhìn thấy: Tên đăng nhập, Email, Số điện thoại, Mật khẩu, Địa chỉ, Chọn đối tượng
- DK_05 Skipped (QA, 2026-10-07; lượt 03/10 Failed) — Không có ô Ngày sinh trên form.
- DK_06 Skipped (QA, 2026-10-07; lượt 03/10 Failed) — Số ô địa chỉ: 2. Chữ xã/phường/tỉnh: false
- DK_07 Skipped (QA, 2026-10-07; lượt 03/10 Failed) — Không có ảnh đại diện.
- DK_08 Passed — Sau khi bấm link, URL là https://ubmattran-caobang.ddns.net/admin/Account/Login
- DK_09 Passed — Vui lòng nhập tên đăng nhập. | Số điện thoại chỉ được nhập số. | Vui lòng nhập mật khẩu. | Vui lòng chọn ít nhất một đối tượng.
- DK_10 Passed — Vui lòng nhập tên đăng nhập. | Số điện thoại chỉ được nhập số. | Vui lòng nhập mật khẩu. | Vui lòng chọn ít nhất một đối tượng.
- DK_11 Passed — Gõ 257 ký tự, ô giữ 256.
- DK_12 Passed — URL https://ubmattran-caobang.ddns.net/admin/Account/VerifyActionOtp?purpose=Account.Register&token=[đã che]. Thông báo: không có lỗi hiện trên form
- DK_13 Passed — Không có thông báo email.
- DK_14 Passed — Vui lòng nhập tên đăng nhập. | Trường Email không phải là một địa chỉ email hợp lệ. | Số điện thoại chỉ được nhập số. | Vui lòng nhập mật khẩu. | Vui lòng chọn ít nhất một đối tượng.
- DK_15 Passed — Vui lòng nhập tên đăng nhập. | Trường Email không phải là một địa chỉ email hợp lệ. | Số điện thoại chỉ được nhập số. | Vui lòng nhập mật khẩu. | Vui lòng chọn ít nhất một đối tượng.
- DK_16 Passed — Vui lòng nhập tên đăng nhập. | Trường Email không phải là một địa chỉ email hợp lệ. | Số điện thoại chỉ được nhập số. | Vui lòng nhập mật khẩu. | Vui lòng chọn ít nhất một đối tượng.
- DK_17 Failed (QA đã log bug, 2026-10-07) — Số điện thoại chỉ được nhập số.
- DK_18 Passed — Vui lòng nhập tên đăng nhập. | Số điện thoại chỉ được nhập số. | Vui lòng nhập mật khẩu. | Vui lòng chọn ít nhất một đối tượng.
- DK_19 Passed — Không có thông báo số điện thoại.
- DK_20 Passed — URL https://ubmattran-caobang.ddns.net/admin/Account/VerifyActionOtp?purpose=Account.Register&token=[đã che]. Thông báo: không báo lỗi số điện thoại
- DK_21 Passed — Vui lòng nhập tên đăng nhập. | Số điện thoại chỉ được nhập số. | Vui lòng nhập mật khẩu. | Vui lòng chọn ít nhất một đối tượng.
- DK_22 Passed — Gõ 17 số, ô giữ 16.
- DK_23 Passed — Vui lòng nhập tên đăng nhập. | Số điện thoại chỉ được nhập số. | Vui lòng nhập mật khẩu. | Vui lòng chọn ít nhất một đối tượng.
- DK_24 Passed — Loại ô: trước password, sau lần một text, sau lần hai password.
- DK_25 Blocked → Passed khi recheck 2026-10-07 (nhãn «Độ mạnh: Yếu» hiện lúc gõ; script lượt này đọc sau khi gửi nên không thấy) — Thông báo: Mật khẩu phải ít nhất 6 kí tự., Mật khẩu phải có ít nhất một ký tự không phải là chữ và số., Mật khẩu phải có ít nhất một chữ thường ('a'-'z')., Mật khẩu phải có ít nhất một chữ hoa ('A'-'Z').. Trên form có chữ độ mạnh: false. Vẫn ở trang đăng ký: true.
- DK_26 Passed — Vui lòng chọn ít nhất một đối tượng.
- DK_27 Passed — Danh sách: Nông dân, Công nhân, Cán bộ công chức viên chức, Thanh niên, Phụ nữ, Người cao tuổi, Cựu chiến binh, Doanh nghiệp/HTX, Cử tri
- DK_28 Passed — Chọn Nông dân rồi bấm Đăng ký thì hết lỗi thiếu đối tượng.
- DK_29 Passed — Đang chọn: Nông dân, Cử tri
- DK_30 Passed — Form hợp lệ chuyển sang màn xác nhận OTP: đã gửi mã tới số điện thoại.
- DK_31 Passed — Sau đăng ký, trang có OTP: true. URL https://ubmattran-caobang.ddns.net/admin/Account/VerifyActionOtp?purpose=Account.Register&token=[đã che].
- DK_32 Passed — Chưa nhập OTP nên đăng nhập vẫn ở trang Login.
- DK_33 Failed → Passed khi recheck 2026-10-07 (trùng tài khoản đã tồn tại báo «đã được sử dụng»; lượt này tên dùng chưa qua OTP nên chưa tồn tại) — URL https://ubmattran-caobang.ddns.net/admin/Account/VerifyActionOtp?purpose=Account.Register&token=[đã che]. Thông báo: Lắng nghe dân nói Xác nhận OTP Đã gửi mã OTP tới số điện thoại. Nhập mã để hoàn tất đăng ký. Xác nhận Gửi lại mã OTP (00:30) Đăng nhập
- DK_34 Passed — Không có thông báo địa chỉ.
