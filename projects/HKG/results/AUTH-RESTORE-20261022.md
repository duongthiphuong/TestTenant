# HKG — Tài khoản đã khôi phục trên authserver

- URL quản trị thực tế: https://authserver-qctech.ddns.net · đơn vị Họp thông minh · tenant imeeting.
- URL xác minh: https://imeeting.ddns.net · tài khoản quản trị: admin_A.
- Thời điểm: 2026-10-22T03:38:08.577Z → 2026-10-22T03:41:10.168Z.
- Phiên bản triển khai: chưa thu được mã build; không suy từ commit repo.
- Phạm vi: khôi phục fixture tài khoản; không phải chạy 247 testcase.

Đã tạo 10/10 người dùng trên authserver, đọc lại tồn tại, đăng nhập thành công vào /admin và currentUser.isAuthenticated=true; nhóm quyền đúng cấu hình dự án. Không lưu credential vào báo cáo.

| Alias | HTTP tạo | Trang sau đăng nhập | Quyền thực tế |
|---|---:|---|---|
| chu_tri | 204 | /admin | Lãnh đạo |
| thu_ky | 204 | /admin | Cán bộ |
| quan_tri | 204 | /admin | Quản trị phiên họp |
| nguoi_duyet_tl | 204 | /admin | Cán bộ |
| nguoi_chuan_bi_tl | 204 | /admin | Cán bộ |
| ho_tro | 204 | /admin | Cán bộ |
| thanh_vien | 204 | /admin | Cán bộ |
| khach_moi | 204 | /admin | Cán bộ |
| quan_ly | 204 | /admin | Quản lý lịch của đơn vị |
| nguoi_uy_quyen | 204 | /admin | Cán bộ |

## Nguồn và bằng chứng

- Kiểm tra từng alias bằng HTTP tạo tài khoản, đọc lại tài khoản, đăng nhập và đối chiếu quyền. Artifact gốc phiên xác thực có thông tin tài khoản nên không đưa vào commit; không có mật khẩu/token trong báo cáo này.

## Kết luận và giới hạn

Tạo tài khoản trong quản trị iMeeting chưa đủ để đăng nhập SSO. Người dùng đã chỉ rõ cần tạo trên authserver, chọn Họp thông minh, dùng admin; thực hiện đúng luồng đã khắc phục đăng nhập cho cả 10 alias. Không cần yêu cầu dev xử lý SSO cho hiện tượng vừa điều tra. Không kết luận SSO có lỗi từ lượt thiếu tài khoản trước đó.

Quyền trong phiên họp vẫn phải gán khi seed phiên theo D-22; kết quả này xác minh quyền hệ thống, chưa thay thế testcase phân quyền.

## Fixture giữ lại

Giữ 10 tài khoản QA-AUTOTEST để test HKG, QA HKG chịu trách nhiệm; quét trước mỗi đợt. Dọn riêng trên authserver: node --use-system-ca projects/HKG/auth-restore-users.cjs --purge <alias...>. Script giới hạn alias, kiểm tiền tố tên và đọc lại để xác nhận mất. Dọn tài khoản ứng dụng bằng seed-users-imeeting.js --purge; đơn vị fixture bằng --purge-unit khi không còn phụ thuộc. Không chạy xóa trong đợt này.

Alias dv2_user hiện chưa có trong account.md; còn theo dõi riêng. Số 247 UNCONFIRMED chưa đổi vì chưa chạy các testcase đó.
