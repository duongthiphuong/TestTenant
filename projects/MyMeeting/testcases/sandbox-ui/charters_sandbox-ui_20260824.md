# Charter exploratory — Tích hợp "Họp không giấy" (sandbox mock)

## CHARTER ET-01

```
CHARTER ET-01
  Khám phá:      Luồng "Diễn biến" trực tiếp (mic thật) trong UC-04, tại /meetings/{mã}/live
  Bằng:          Tài khoản user_DEV (đã đăng nhập Phần mềm Bóc băng), một cuộc họp test tự tạo,
                 phòng test nội bộ, tai nghe/mic thật
  Để phát hiện:  Hành vi WebSocket khi mic bật/tắt giữa chừng; kết quả bóc băng TẠM (giai đoạn 1,
                 độ trễ thấp) có bị THAY THẾ đúng bằng kết quả CUỐI (giai đoạn 2, sau 2 giây im
                 lặng) theo README §4.3 không; hành vi khi mất mạng giữa lúc đang stream; hành vi
                 khi có nhiều tab cùng mở "Diễn biến" của cùng một phiên (ai được stream, ai chỉ
                 xem — README §4.3 "chỉ 1 client được stream")
  Timebox:       45 phút
  Không đụng:    Không dùng ghi âm/giọng của người không đồng ý; không thao tác trên "Họp điều hành
                 1/2" (fixture đã bị ảnh hưởng một lần, xem blueprint); dừng ngay nếu phát sinh case
                 tải nặng cần cổng đồng ý riêng
```

### Session ET-01 — _(điền sau khi chạy)_
Đã đi qua:
BUG:
ISSUE:
QUESTION:
TC ĐỀ XUẤT:
Charter tiếp:

---

## CHARTER ET-02

```
CHARTER ET-02
  Khám phá:      Mục "Thao tác thử" ở /lab — 9 loại action (Danh sách phiên họp, Phiên theo mã
                 cuộc họp, Tạo phiên họp, Tạo phiên và mở diễn biến, Xem phiên theo mã, Tạo bóc
                 băng từ ghi âm, Danh sách bóc băng, Trạng thái bóc băng, Cấu hình ứng dụng)
  Bằng:          Tài khoản admin (mock) + user_DEV (MyMeeting), DevTools Network để bắt request
                 thật mà mỗi action gửi đi
  Để phát hiện:  Mỗi action gọi đúng endpoint nào trong hợp đồng /api/v2 hay lệch sang api/v1 /
                 api/app (như đã thấy 1 lần ở iframe Diễn biến — GET api/v1/sessions/.../
                 meeting-note/status trả 404); action nào có tham số không khớp Test Data đã ghi
                 trong bộ TC /api/v2; hành vi khi gọi các action theo thứ tự bất thường (vd "Trạng
                 thái bóc băng" trước khi "Tạo bóc băng từ ghi âm")
  Timebox:       45 phút
  Không đụng:    Không tải file audio thật của người khác; dọn sạch mọi phiên/bóc băng test tạo ra
                 qua /lab ngay sau phiên charter (D-01) — ghi lại ID để dọn nếu không tự xoá được
```

### Session ET-02 — _(điền sau khi chạy)_
Đã đi qua:
BUG:
ISSUE:
QUESTION:
TC ĐỀ XUẤT:
Charter tiếp:
