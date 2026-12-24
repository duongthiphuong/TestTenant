# Bài học UI — phương thức điểm danh hthvietteltest 2026-12-24

1. Toast giả lập là Bootstrap (`.toast`), không phải Ant. Đọc toast phải lấy đúng khối toast, không lấy `innerText` cả trang — trang có nhãn «Từ chối mọi lệnh từ server».
2. Cột Vân tay trên máy hiện **chỉ số ngón** (`Ngón 0`), không phải số lượng. `0` = đã có ngón 0.
3. PIN 1000 trên máy: mặt, không vân tay, không mật khẩu, không thẻ. PIN 1001: đăng ký trên máy, mặt + ngón 0 + chìa mật khẩu.
4. Giả lập từ chối đúng khi PIN chưa đăng ký phương thức: «chưa đăng ký vân tay», «chưa đặt mật khẩu», «chưa có thẻ».
5. Lịch sử trường hiện được cột Phương thức: `Gương mặt`, `Vân tay`.
6. Lọc lịch sử mặc định là **hôm nay**. Lượt ma trận nằm 01/01–26/03/2027; lượt phương thức PIN 1000 nằm 29–30/03/2027.

## TC đề xuất
| # | Quan sát | TC đề xuất |
|---|---|---|
| L1 | PIN đăng ký trên máy, không có trên danh sách HS web | Chấm vân tay/mặt rồi đối chiếu lịch sử + Định danh chưa ánh xạ + danh sách HS |
| L2 | KPI «Đã điểm danh» không đếm mã ngoài roster | Đối chiếu KPI với số mã khác nhau trên lịch sử cùng ngày |
| L3 | Toast từ chối phương thức chưa enroll | Case negative từng phương thức, không tick «Bỏ kiểm tra đã đăng ký» |
