# Báo cáo recheck — MTTQ đăng ký (DK_25, DK_33)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/admin/Account/Register
- Commit / phiên bản: không đọc được từ UI | Tài khoản: khách chưa đăng nhập; tên trùng dùng tài khoản gốc của khách (alias `admin_goc`)
- Thời điểm: 2026-10-07T03:09:32Z → 2026-10-07T03:09:49Z
- Script: `testcases/dang-ky/recheck-dk25-dk33.mjs` · dữ liệu thô: `results.json`

- PASS 2 · FAIL 0 · BLOCKED 0
- Sheet «Đăng ký tài khoản»: đã ghi Passed cho DK_25 (dòng 40), DK_33 (dòng 50)

## Giới hạn của phép đo này
- Không nhập OTP (không có số điện thoại nhận mã), nên không kết luận được chuyện gì xảy ra khi hai lượt đăng ký cùng tên đều xác nhận OTP.

## PASS

### DK_25 — Mật khẩu một ký tự có bị chặn lúc đăng ký hay không
- Đang gõ: dưới ô mật khẩu hiện thanh tiến độ và nhãn **«Độ mạnh: Yếu»** (`.cv-password-strength__value`).
- Sau khi bấm Đăng ký: ở lại `/Account/Register`, báo «Mật khẩu phải ít nhất 6 kí tự., … ít nhất một ký tự không phải là chữ và số., … ít nhất một chữ thường ('a'-'z')., … ít nhất một chữ hoa ('A'-'Z').». Trang tải lại nên nhãn độ mạnh mất.
- Kỳ vọng của case là ghi nhận hệ thống chặn hay chỉ cảnh báo. Đã quan sát được cả hai: có cảnh báo độ mạnh lúc gõ và có chặn khi gửi.
- Lượt 03/10 ghi Blocked vì script chỉ tìm chữ «độ mạnh» **sau khi** gửi form, lúc nhãn đã mất. Lỗi nằm ở dụng cụ đo, không phải ở sản phẩm.
- Bằng chứng: `evidence/DK_25__dang-go.png`, `evidence/DK_25__sau-dang-ky.png`

### DK_33 — Đăng ký trùng tên đăng nhập bị từ chối
- Dùng tên của tài khoản đã tồn tại thật: ở lại trang đăng ký, báo **«User name 'admin' đã được sử dụng.»**, không sang bước OTP.
- Lượt 03/10 ghi Failed vì tiền điều kiện «Đã có tài khoản QA-AUTOTEST-DK-0310» không thành: DK_30 chỉ dừng ở màn OTP, nên tài khoản chưa được tạo (cleanup lượt đó xóa 0 tài khoản). Đây là lỗi test case hoặc automation, không phải bug sản phẩm.
- Quan sát thêm: câu thông báo trộn tiếng Anh («User name»). Mình ghi lại, chưa chấm.
- Bằng chứng: `evidence/DK_33__trung-tai-khoan-co-san.png`

## Dọn dẹp
- Quét `QA-AUTOTEST-DK`: đã xóa 0, đọc lại còn 0. Không nhập OTP nên không tạo tài khoản nào.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Nhãn «Độ mạnh» chỉ hiện lúc gõ, mất sau khi gửi form. Muốn kiểm phải đọc trước khi bấm Đăng ký | Sửa bước của DK_25: đọc nhãn độ mạnh trước khi gửi | chưa |
| L2 | Hai lượt đăng ký cùng tên, cả hai chưa nhập OTP: lượt 2 vẫn sang màn OTP, không báo trùng | TC đề xuất: hai lượt cùng tên cùng nhập OTP thì lượt sau có bị từ chối không (cần số nhận OTP) | chưa |
| L3 | DK_33 phải dùng tài khoản đã kích hoạt xong; tài khoản dừng ở OTP chưa được tính là tồn tại | Sửa tiền điều kiện DK_33 | chưa |
