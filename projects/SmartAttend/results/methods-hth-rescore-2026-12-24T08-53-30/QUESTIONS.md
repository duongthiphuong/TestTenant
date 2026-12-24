# Sổ câu hỏi — phương thức điểm danh hthvietteltest

## Dấu vân tay
- URL: `https://i-attendance.ddns.net/sgddtlangson` · trường `91828678`
- Run: `methods-hth-rescore-2026-12-24T08-53-30`

### Q6 — PIN 1001 / mã HS61840204 thuộc hồ sơ nào của trường này?
- Phát sinh ở: MV02, MF03, MP02
- Vấn đề: máy có PIN 1001 (mặt + ngón 0 + chìa mật khẩu), nguồn «Đăng ký trên máy». Danh sách 81 HS không có PIN 1001 và không có mã `HS61840204`. Lịch sử 24/12 vẫn hiện hàng `HS61840204` Vân tay 14:46:16. Các lượt PIN 1001 ngày 01/04, 02/04, 06/04/2027 máy đã đẩy, ADMS 200, lịch sử trống. Màn Định danh chưa ánh xạ trống.
- Ảnh hưởng: mọi case vân tay / mật khẩu trên dữ liệu sẵn có của trường này
- Cần ai trả lời: QA / Dev — PIN 1001 phải gắn HS nào, và lượt ngày tương lai của PIN này có phải vào lịch sử không

### Q7 — Lượt chấm bằng mật khẩu trên giả lập có cần nhập mật khẩu không?
- Phát sinh ở: MP02
- Vấn đề: giả lập chọn Mật khẩu, không có ô nhập mật khẩu; PIN 1001 được ghi lượt. Spec không chốt expected.
- Ảnh hưởng: MP02 chưa chấm Pass/Fail
- Cần ai trả lời: BA / Dev
