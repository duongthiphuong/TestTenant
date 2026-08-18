# CẢNH BÁO BẢO MẬT

1. Source là ảnh chụp nguyên trạng của bản Apps Script V4, có ID tài nguyên thật và cấu hình mật khẩu mặc định lịch sử.
2. Không đăng source, `.clasp.json`, database hoặc file đính kèm lên kho công khai.
3. Không dùng mật khẩu mặc định trong hệ thống mới; phải sinh mật khẩu tạm riêng, bắt đổi lần đầu và lưu bằng bcrypt/Argon2.
4. Database xuất có thể chứa dữ liệu cá nhân, password hash/salt và lịch sử xử lý; chỉ chia sẻ khi có phê duyệt.
5. Không tái sử dụng cơ chế Drive `ANYONE_WITH_LINK` cho hệ thống mới. File phải được kiểm quyền ở backend hoặc dùng signed URL có thời hạn.
6. Trước go-live phải secret-scan, kiểm thử phân quyền, upload, audit, backup/restore và kiểm thử an toàn thông tin độc lập.
