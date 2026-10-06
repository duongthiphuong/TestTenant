# Bài học tích lũy — run-tc

Ghi sau mỗi lượt chạy (`K-03`). Lần chạy sau đọc trước Phase 0.4.

| ID | Bài học | Từ khi nào | Lỗi đã gặp |
|---|---|---|---|
| RT-01 | Câu «Thực tế» của case PASS phải mang dữ liệu đo được (mã bản ghi server cấp, đoạn chữ đọc được) | 2026-10-02 · MTTQ INT-07 | Câu PASS viết sẵn trùng nhau → kiểm vệ sinh báo «trùng byte», lượt `202610020911` INVALIDATED |
| RT-02 | Kiểm vệ sinh (E-01b) chỉ áp cho case đã đo (PASS/FAIL), không áp cho case BLOCKED không chạy | 2026-10-02 · MTTQ INT-07 | 8 case security chung một lý do BLOCKED → lượt `202610020844` INVALIDATED oan |
| RT-03 | Phép so phải có mốc khác 0: «0 lần = mốc 0 lần» là PASS rỗng | 2026-10-02 · MTTQ INT-07 | Đếm lý do trong popup lịch sử (không chứa lý do) ra 0 |
| RT-04 | Request gửi tay bị 400 antiforgery = chưa tới lớp phân quyền → BLOCKED, không PASS. Có canary API (gửi hợp lệ phải thành công) trước khi chấm case API âm | 2026-10-02 · MTTQ INT-07 | UBND tỉnh không lấy được token, 400 bị chấm PASS |
| RT-05 | Trước khi chạy batch theo bộ case mới, chạy `--discover` một lượt: bộ case viết từ tài liệu có thể lệch hẳn hệ thống | 2026-10-02 · MTTQ INT-07 | Case giả định MTTQ giữ B1; thật là Ban dân chủ → nếu chạy thẳng sẽ ra hàng loạt FAIL/BLOCKED oan |
| RT-06 | 404 trên trang chi tiết có thể là «không có quyền xem», không phải sai route — đọc route từ bundle JS / link danh sách rồi thử bằng tài khoản quyền cao | 2026-10-02 · MTTQ | Suýt kết luận route `/admin/Petitions/Detail` đã đổi |
| RT-07 | Chấm hành vi theo bước bằng tài khoản ĐƠN VỊ ĐANG GIỮ; super admin thấy mọi nút là đúng thiết kế (R-06 MTTQ) | 2026-10-02 · MTTQ INT-07 | INT07_04 FAIL oan vì soi bằng super admin |
| RT-08 | Màn hẹp có thể gom nút vào bảng trượt («Thao tác» ở MTTQ) — runner phải mở bảng trước khi click | 2026-10-02 · MTTQ | INT07_57 timeout |
| RT-09 | Selector đăng nhập dùng `name`, không dùng `id` | 2026-10-02 · MTTQ | `#LoginInput_Password` đổi thành `#password-input`; runner INT-06 (`run-int06.mjs`) vẫn dùng id cũ |
| RT-10 | Thông báo kiểm tra mặc định của trình duyệt (`required`) có ngôn ngữ theo trình duyệt, không theo trang — ghi rõ khi chấm, không kết luận «trang hiện tiếng Anh» | 2026-10-02 · MTTQ INT-07 | Chromium headless hiện «Please fill out this field.» |
| RT-11 | Case có bước Back/lịch sử trình duyệt phải chạy trong context mới. Runner dùng chung tab và `clearCookies()` giữa các case làm Back về trang của case trước, mang token antiforgery cũ không khớp cookie mới | 2026-10-06 · MTTQ DN_72 | Đăng nhập lại sau Back bị từ chối → Failed oan, đổi sang context riêng thì Passed |
| RT-12 | Syncfusion: control nhận focus là `span.e-input-group` bọc `select` ẩn (0×0) — đo vị trí/chồng lấn trên wrapper, không trên `select`. Ô khoảng ngày readonly mở lịch bằng biểu tượng, không bằng click vào chữ | 2026-10-06 · MTTQ TQ01 | Probe đầu tiên click vào ô ngày không thấy popup |
| RT-13 | Tài khoản fixture «không đăng nhập được» thì đọc trạng thái qua API admin trước (`isActive`, `lockoutEnabled`, `accessFailedCount`, `lastPasswordChangeTime`), không thử đăng nhập lặp. Đặt lại mật khẩu ABP bằng `PUT /api/identity/users/{id}/change-password`; `PUT /api/identity/users/{id}` trả 200 mà bỏ qua mật khẩu — xác minh bằng `lastPasswordChangeTime` | 2026-10-06 · MTTQ QA-AT | `.env` thiếu `MTTQ_QA_PASS` + mật khẩu bị đổi 03/10 → 8 case Quy trình Blocked «không đăng nhập được» |
| RT-14 | Đừng lấy `innerText` của dòng làm chuỗi lọc `hasText`: `innerText` chèn dấu cách giữa các span, `hasText` so trên `textContent` (không có dấu cách) nên không khớp và rơi sang nhánh dự phòng. Thao tác theo dòng thì chọn bằng vị trí (`nth`) hoặc theo ô nhãn riêng | 2026-10-06 · MTTQ QT69 | Lọc «⋮⋮ Chỉnh sửa…» không khớp «⋮⋮Chỉnh sửa…» → bấm nút Xóa ẩn, hết 30 giây chờ, Blocked TOOL |
