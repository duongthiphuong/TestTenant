> ĐÃ GỠ CHẶN: tạo tài khoản trên authserver theo chỉ dẫn user đã xác minh 10/10 đăng nhập thành công. Xem [kết quả mới](AUTH-RESTORE-20261022.md). Nội dung dưới là lịch sử trước khi tạo tài khoản xác thực, không dùng để kết luận hiện tại còn lỗi SSO.

# HKG — Khôi phục tài khoản sau đổi domain 22/10/2026

- URL ứng dụng: https://imeeting.ddns.net
- Máy chủ xác thực thực tế: https://authserver-qctech.ddns.net · tenant imeeting
- Tài khoản thao tác: admin_A; tài khoản kiểm tra: alias trong account.md.
- Thời điểm: xem fingerprint trong seed-users-imeeting-2026-10-22T03-06-22/RESULT.json và RESTORE-SSO-1792639046066.json. Đây là khôi phục fixture, không phải kết quả 247 testcase.

Đã tạo 10/10 tài khoản test; API trả 200, đọc lại tồn tại và đúng nhóm quyền cho cả 10. Alias: chu_tri, thu_ky, quan_tri, nguoi_duyet_tl, nguoi_chuan_bi_tl, ho_tro, thanh_vien, khach_moi, quan_ly, nguoi_uy_quyen.

Cây đơn vị mới ban đầu rỗng. Đã tạo và đọc lại đơn vị QA-AUTOTEST Đơn vị test HKG. Payload thực tế cần extraProperties.DisplayOrder; không phải field displayOrder cấp ngoài. khach_moi được tạo không gắn đơn vị theo cấu hình cũ.

## Chặn đăng nhập

10/10 tài khoản mới không vào được ứng dụng; trang SSO hiển thị sai tên đăng nhập hoặc mật khẩu. Không kết luận tài khoản đã dùng được.

Đã kiểm tra độc lập chu_tri bằng chức năng Đổi mật khẩu trên UI quản trị, dùng đúng mật khẩu cục bộ trong account.md: endpoint change-password trả 204; sau đó đăng nhập mới vẫn quay về /Account/Login. Không reset hàng loạt vì phép thử chưa khắc phục được.

Cần dev kiểm tra tenant/database xác thực mà SSO đang sử dụng và luồng đồng bộ tạo người dùng/đổi mật khẩu từ ứng dụng. Đây là hướng điều tra, chưa xác nhận nguyên nhân gốc và chưa log bug.

## Bằng chứng

- seed-users-imeeting-2026-10-22T03-06-22/RESULT.json: HTTP tạo, đọc lại tồn tại, quyền và kết quả đăng nhập từng alias.
- seed-users-imeeting-2026-10-22T03-06-22/login-<alias>.png: màn SSO sau lần đăng nhập.
- RESTORE-SSO-1792639046066.json: kiểm tra đặt mật khẩu chu_tri qua UI và đăng nhập lại.

## Fixture và phần còn thiếu

10 tài khoản và đơn vị được giữ có đăng ký trong README để tiếp tục test; không xóa vì user yêu cầu tạo lại để sử dụng. Dọn riêng: seed-users-imeeting.js --purge cho tài khoản; --purge-unit cho cả tài khoản và đơn vị fixture. Quét đầu mỗi chu kỳ.

account.md hiện không có alias dv2_user, nên chưa khôi phục tài khoản đơn vị thứ hai; không tự sinh credential thay thế.

247 UNCONFIRMED chưa thay đổi; chưa chạy batch sản phẩm vì cổng đăng nhập chưa đạt.