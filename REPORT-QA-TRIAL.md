BÁNG CÁO THỐNG KÊ BUG - THỬ VIỆC QA
=====================================
Thời gian: 27/07/2026 - 27/09/2026
Người tạo: Phuong

## 1. BẢNG TỔNG HỢP

| Project | Tổng Issues | Critical | High | Medium/Low | Đã Fix | To Do | Ready 4 Test |
|---------|------------|----------|------|-----------|--------|-------|-------------|
| Portal | 51 | 0 | 1 | N/A | 35 | 11 | 5 |
| Lumina | 19 | 0 | 0 | N/A | 18 | 1 | 0 |
| eCabinet | 17 | 0 | 0 | N/A | 1 | 16 | 0 |
| GovServices-Platform | 0 | 0 | 0 | N/A | 0 | 0 | 0 |
| **TỔNG CỘNG** | **87** | 0 | **1** | N/A | **54** | - | - |

## 2. CHI TIẾT THEO PROJECT

### Portal
- Tổng: 51
- Đã fix: 35
- Chưa fix: 16
- Trạng thái: {"To Do":11,"Done":35,"Ready For Test":5}
- Severity: {"N/A":50,"2 - High":1}

### Lumina
- Tổng: 19
- Đã fix: 18
- Chưa fix: 1
- Trạng thái: {"To Do":1,"Done":18}
- Severity: {"N/A":19}

### eCabinet
- Tổng: 17
- Đã fix: 1
- Chưa fix: 16
- Trạng thái: {"To Do":16,"Done":1}
- Severity: {"N/A":17}

### GovServices-Platform
- Tổng: 0
- Đã fix: 0
- Chưa fix: 0
- Trạng thái: {}
- Severity: {}

## 3. TOP 5 ISSUES QUAN TRỌNG

1. **#8132** [Portal]
   - Tiêu đề: [ Lắng nghe dân nói] [web] Banner bị che
   - Severity: N/A
   - State: To Do
   - Ngày tạo: 22/9/2026
   - Mô tả: Step: Mở trang web, check banner Actual: đang bị che, k hiển thị đầy đủ&nbsp;  expet: hiển thị đầy đủ , k được che 

2. **#8113** [Portal]
   - Tiêu đề: [Lắng nghe dân nói] Tài khoản bị khóa trong thời gian vượt quá 30 phút sau khi nhập sai mật khẩu 5 lần
   - Severity: N/A
   - State: To Do
   - Ngày tạo: 21/9/2026
   - Mô tả: Steps: 
Đăng nhập bằng tài khoản hợp lệ.

Nhập sai mật khẩu liên tiếp 5 lần.

Kiểm tra thời điểm tài khoản bị khóa.

Kiểm tra thời điểm hệ thống cho phép mở khóa/đăng nhập lại.
 Actual:
Tài khoản bị k

3. **#8112** [Portal]
   - Tiêu đề: [Lắng nghe dân nói] Lỗi không hiển thị số lần thử đăng nhập còn lại khi nhập sai mật khẩu
   - Severity: N/A
   - State: To Do
   - Ngày tạo: 21/9/2026
   - Mô tả: Step:&nbsp; 1. Nhập username/SDT hợp lệ.
2. Nhập sai mật khẩu lần 1.
3. Click Đăng nhập. Actual:
Hệ thống thông báo mật khẩu không đúng nhưng không hiển thị số lần thử còn lại. Expected:
Sau khi đăng 

4. **#8109** [Portal]
   - Tiêu đề: [ Lắng nghe dân nói] ] Lỗi cho phép nhập SĐT dạng số âm và chuyển sang màn hình xác nhận OTP
   - Severity: N/A
   - State: To Do
   - Ngày tạo: 21/9/2026
   - Mô tả: Step:&nbsp;1. Truy cập màn hình Đăng ký. 2. Nhập SĐT dạng số âm, ví dụ: -123.
3 Nhấn Đăng ký / Tiếp tục. Actual: Vẫn chuyển sang màn &quot; Xác nhận OTP&quot; Expect:&nbsp; Hệ thống phải validate định

5. **#8108** [Portal]
   - Tiêu đề: [Lắng nghe dân nó] Sửa luồng Quên mật khẩu từ gửi về Email -> SDT nhập OTP
   - Severity: N/A
   - State: To Do
   - Ngày tạo: 21/9/2026
   - Mô tả: Step:&nbsp; ở tran đăng nhập &gt; Quên mật khẩu&nbsp;  Actual: hiện gửi email&nbsp;  expect: Hiển thị nhập SDT để gửi mã OTP&nbsp;    

## 4. GHI CHÚ VÀ GIỚI HẠN

✓ Dữ liệu: Chỉ ĐỌC từ Azure DevOps, không sửa đổi
✓ Work item type: 'Issue' (các project không dùng 'Bug')
✓ GovServices-Platform: 0 issues trong khoảng thời gian
⚠ Severity: Chủ yếu 'N/A' ngoại trừ Portal (1 'High')
⚠ Reopen: Không có dữ liệu (cần kiểm tra history từng issue)
⚠ Test Case/Test Plan: Chưa thống kê
