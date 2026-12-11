# Kết quả đo công đức chuyển khoản — denkycung

- URL đã bắn vào: `https://congduclangson.ddns.net/denkycung/cong-duc`
- Thời điểm: 2026-12-10 khoảng 18:58–19:00 (UTC+7), sau đó host `congduclangson.ddns.net` (`138.91.36.38`) hết kết nối
- Tài khoản: không đăng nhập được Admin vì môi trường mất kết nối
- Tạo mã QR: bị chặn trên giao diện, không có request tạo mã

## Đã đo

| Điểm | Kết quả đo | Bằng chứng |
|---|---|---|
| Nút nhanh | 100.000 → `100.000`; 200.000 → `200.000`; 500.000 → `500.000`; 1.000.000 → `1.000.000`; 2.000.000 → `2.000.000` | `do-cong-khai.json`, `02b-preset-2000000.png` |
| Định dạng nghìn | Gõ `200000` hiện `200.000`; gõ `200.000` giữ `200.000` | `do-cong-khai.json` |
| Chữ trong số tiền | Gõ `abc` thì ô thành rỗng | `do-cong-khai.json` |
| Số âm | Gõ `-50000` thành `50.000` | `do-cong-khai.json` |
| Thập phân | Gõ `10.5` thành `105` | `do-cong-khai.json` |
| Lời nguyện | `maxlength=200`; nhập 200 giữ 200, bộ đếm `200/200`; nhập 201 bị cắt còn 200; emoji được giữ; xuống dòng được giữ | `do-cong-khai.json`, `create-loi-nguyen-201.png` |
| Ẩn danh | Ẩn Họ và tên và Địa chỉ; còn Số điện thoại, Email, số tiền, lời nguyện | `03-an-danh.png` |
| Tổ chức | Nhãn đổi thành «Tên tổ chức / doanh nghiệp *» | `04-to-chuc.png` |
| Nhãn không có dấu * | Địa chỉ / quê quán, Số điện thoại, Email | `01-form-mac-dinh.png` |
| Chống robot | Hiện «Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý.» | `01-form-mac-dinh.png` |
| Tạo mã QR | Sau khi bấm, hiện lại cảnh báo chống robot; không gửi request; QR vẫn «Mã QR sẽ hiện sau khi tạo» | `create-dau.png` |
| Sao chép trước khi có mã | Sao chép nội dung lấy `CD [Mã công đức] [Họ và tên]`; sao chép số tài khoản lấy `116002680669` | `05-sau-sao-chep.png` |

## Chưa đo được

Popup Ghi nhận công đức, quỹ, sự kiện thanh toán, nội dung chuyển khoản sau khi tạo mã, hạn mã QR, Bảng vàng sau thanh toán, màn hình 390px.
