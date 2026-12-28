# LESSONS — R-97 SmartAttend vòng 3

- Sidebar SmartAttend là accordion: nhóm là `button`, mục con là `a`. Trên màn danh sách, TỔNG QUAN thường đang thu nên Thống kê không hiện nếu chưa mở nhóm.
- Không dùng `input[type=search]` toàn trang: topbar chọn trường cũng là `input[type=search]` (combobox).
- Nhãn menu có thể kèm badge (`Học sinh 21%`, `Giám sát thiết bị 10 ngoại tuyến`) — điều hướng theo href.
- Vòng 1 FAIL trên các màn có ô tìm đã được ảnh xác nhận; vòng 3 đo lại bằng menu đủ A → B → A.
- Màn Người dùng (`/quan-tri/tai-khoan`) nhúng iframe `authserver-.../iframe/users`. Ô tìm nằm trong iframe, không có trên parent DOM. Đo parent sẽ kết luận sai là không có ô tìm. Retest iframe: search `R97KHONGCO` rồi về menu → ô tìm trống, 7 dòng. PASS.
