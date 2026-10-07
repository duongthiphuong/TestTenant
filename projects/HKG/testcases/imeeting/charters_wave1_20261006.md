# Charter Exploratory — wave 1 (Loại phiên họp · Phòng họp · Khách mời)

> Lấy từ blueprint wave 1 (`blueprint_wave1_LPH-PH-KM_20261006.md`), viết theo định dạng SBTM (`techniques.md`). Dữ liệu tạo mới mang tiền tố `QA-AUTOTEST ET-W1 <RUN_ID>` và phải dọn hết khi kết thúc phiên (D-01/D-02).

## ET-W1-LPH · Loại phiên họp có đủ mặc định → phiên họp · 40 phút
- **Khám phá:** vòng đời của một loại phiên có đủ Địa điểm và 5 vai mặc định, khi dùng loại đó cho 3 phiên họp
- **Bằng cách:** tạo loại → tạo 3 phiên dùng loại → đổi loại khi phiên đang soạn → vô hiệu loại → thử xóa loại
- **Để phát hiện:** điền sẵn sai vai, phiên cũ bị đổi theo loại, loại đang dùng vẫn xóa hoặc vô hiệu được
- **Không đụng:** phiên Công bố của người khác, dữ liệu demo

## ET-W1-PH · Phòng có sơ đồ → gán phiên → sửa/xóa/vô hiệu · 30 phút
- **Khám phá:** phòng họp có sơ đồ (tải lên và chọn từ thư viện) sau khi đã gán cho phiên
- **Bằng cách:** tạo phòng có sơ đồ → gán 2 phiên → sửa tên, sơ đồ, tọa độ → thử vô hiệu và xóa; thử SVG dung lượng lớn
- **Để phát hiện:** phiên hiển thị tên phòng lệch, sơ đồ mất, xóa được phòng đang dùng, màn hình giật khi SVG lớn (#4389)
- **Không đụng:** phòng demo

## ET-W1-KM · Khách mời đủ thông tin → mời vào phiên → vô hiệu → sửa liên lạc · 30 phút
- **Khám phá:** khách mời có đủ trường (ảnh, ngày sinh, SĐT, email, nhận lịch qua email) đi xuyên Loại phiên họp và Phiên họp
- **Bằng cách:** tạo khách → đưa vào loại phiên và 2 phiên → vô hiệu → sửa SĐT, email → xóa
- **Để phát hiện:** khách đã vô hiệu vẫn chọn được, phiên mất khách mà không báo, ngày sinh bị xóa mà không báo, SĐT dạng `+84…` bị chặn
- **Không đụng:** khách demo

---

## Phiếu phiên (điền khi chạy)

| Charter | Ngày | Tester | Thời lượng thực tế | Đã làm | Phát hiện (bug / câu hỏi) | Dữ liệu đã dọn |
|---|---|---|---|---|---|---|
| ET-W1-LPH | | | | | | |
| ET-W1-PH | | | | | | |
| ET-W1-KM | | | | | | |
