# Bài học UI — run-chua-chay-20261211

Mỗi lần chạy ghi lại control đã thấy mà bộ case chưa phủ đủ, hoặc hành vi khác với bước trên giấy.

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Form công khai hiện «Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý.» và không gửi tạo QR. | Case kiểm cấu hình chống robot trước khi chạy E2E QR công khai | chưa, chưa có CASE-LIST |
| L2 | Nút lưu khoản admin «Lưu & cấp phiếu» nằm trên hộp thoại cha, không nằm ổn định trong iframe «Ghi nhận công đức». | Case lưu khoản admin phải bấm nút trên hộp thoại cha | chưa |
| L3 | Preset tiền mặt trên form CTV cộng vào số đang có, không thay thế số đó. | Case preset CTV: bấm 100.000 rồi 200.000 phải ghi rõ cộng dồn hay thay thế | chưa |
| L4 | Chọn Ẩn danh làm checkbox Bảng vàng bị disabled và bỏ chọn. | Case ẩn danh: checkbox Bảng vàng không bật được | chưa |
| L5 | «Xác nhận đã nhận tiền» khi giao dịch chưa được ngân hàng xác nhận hiện alert «Giao dịch chưa được xác nhận thanh toán.» và giữ màn chờ. mark-paid trả HTTP 409. | Case xác nhận thủ công khi chưa có tiền về | chưa |
| L6 | «Hủy phiếu» hỏi «Hủy phiếu chuyển khoản đang chờ thanh toán và quay lại chọn điểm?» rồi về màn chọn điểm. Khoản vẫn còn trên Quản lý công đức ở trạng thái Chờ thanh toán. | Case hủy phiếu chờ: kiểm cả màn CTV và trạng thái khoản trên Admin | chưa |
| L7 | Quản lý công đức có Xác nhận, Xem, Sửa. Không có xóa từng khoản. «Xóa dữ liệu» là xóa hàng loạt. | Case dọn dữ liệu test cần đường xóa từng khoản QA-AUTOTEST | chưa |
| L8 | Xóa phiếu thu hỏi «Xóa phiếu thu này?». | Giữ bước xác nhận xóa phiếu thu | chưa |
| L9 | Bình luận tin tức dùng thông báo gốc của trình duyệt bằng tiếng Anh, ví dụ «Please fill out this field.» | Case thông báo bắt buộc của form bình luận | chưa |
| L10 | Điều hướng bài trước / bài sau là thẻ «BÀI TRƯỚC» và «BÀI SAU», không phải liên kết tên «Bài trước». | Case điều hướng bài viết theo nhãn đang hiện | chưa |
| L11 | /denkycung/mua-ve trả HTTP 404. | Case trang mua vé phải ghi nhận 404 hiện tại | chưa |
| L12 | Màn khách mở tại /denkycung/tiep-nhan-cong-duc/man-hinh?pointId=... | Case màn khách phải mở từ nút «Mở màn hình khách» | chưa |
| L13 | Form mock có hidden Scenario.AutoPayEnabled=false đi kèm checkbox. Bấm «Lưu kịch bản» trong lượt này không gửi request; lưu bằng form đang mở thì trạng thái áp dụng thành «Bật, chờ 3 giây». | Case lưu kịch bản mock phải đọc khối «Đang áp dụng» sau khi tải lại | chưa |
| L14 | Ảnh biên lai admin hiện Điểm tiếp nhận, Ngày tiếp nhận, Mục đích, quỹ và trạng thái bên trong hộp thoại. | Case biên lai phải đọc nội dung hộp thoại, không chỉ chữ trên trang nền | chưa |
| L15 | Danh mục hiện vật CTV không có «Gạo tẻ». | Case hiện vật phải dùng phân loại đang có trên form, hoặc chờ dữ liệu Gạo tẻ | chưa |
