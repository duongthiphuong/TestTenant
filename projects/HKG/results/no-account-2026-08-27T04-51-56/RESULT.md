# HKG — batch không cần vai trò phiên họp

Thời điểm: 2026-08-27T04:51:56.262Z
URL: https://hopkhonggiay.ddns.net

PASS 10 · FAIL 0 · BLOCKED 2

| ID | Kết quả | Ghi chú |
|---|---|---|
| HKG_SM_02 | PASS | Vẫn ở login; có thông báo lỗi. UI: Đăng nhập Tên người dùng hoặc mật khẩu không hợp lệ! Chưa là thành viên? Đăng ký Tên  |
| HKG_SM_46 | PASS | Không vào hệ. UI: Đăng nhập Tên người dùng hoặc mật khẩu không hợp lệ! Chưa là thành viên? Đăng ký Tên người dùng hoặc đ |
| HKG_SM_47 | PASS | Email không tồn tại — không vào hệ. UI: Đăng nhập Tên người dùng hoặc mật khẩu không hợp lệ! Chưa là thành viên? Đăng ký |
| HKG_SM_48 | PASS | email sai định dạng. UI: Quên mật khẩu? Một liên kết đặt lại mật khẩu sẽ được gửi đến địa chỉ email của bạn để đặt lại m |
| HKG_SM_49 | PASS | email không tồn tại. UI: Quên mật khẩu? Không thể tìm thấy địa chỉ email đã cung cấp: qa-autotest-forgot-20260827045156@ |
| HKG_SM_05 | PASS | Mở chi tiết/sửa từ list. hasModal=true url=https://hopkhonggiay.ddns.net/meetings?meetingId=3a2353b7-d6a0-e440-4069-de75 |
| HKG_SM_55 | PASS | Giờ KT < giờ BD — không lưu. timeErr=true modalStill=true |
| HKG_SM_56 | PASS | Ngày KT < ngày BD — không lưu. dateErr=true modalStill=true |
| HKG_SM_57 | PASS | Bỏ trống ngày/giờ bắt đầu — không lưu. reqErr=true |
| HKG_SM_58 | PASS | Hệ cho phép lưu thời gian quá khứ — ghi nhận, không Fail oan (Q9 chưa chốt) |
| HKG_SM_53 | BLOCKED | Automation Issue: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.e-gridcontent .e-row butt |
| HKG_SM_54 | BLOCKED | Phụ thuộc HKG_SM_53 |