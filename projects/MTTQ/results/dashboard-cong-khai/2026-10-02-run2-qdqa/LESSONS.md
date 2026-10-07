# Bài học — PUB-01 run2-qdqa (2026-10-02)

1. **Đo đúng bố cục.** Trang công khai có hai bố cục cùng DOM: thẻ `.cv-petition-card` (mobile, ẩn ở 1400 px) và bảng `.cv-table` (desktop). Chọn phần tử theo bố cục đang hiển thị; mọi click phải trên phần tử `:visible`. Click timeout lặp lại trên nhiều case = nghi chọn nhầm phần tử ẩn, không phải lỗi sản phẩm.
2. **Guard thời gian không đủ.** `Promise.race` với timer chỉ bỏ rơi case treo, case ấy vẫn giữ trang dùng chung. Hết hạn thì phải đóng context và dựng trang mới, nếu không mọi case sau bị BLOCKED vì lỗi dụng cụ.
3. **Chờ trạng thái, đừng đọc ngay.** Mở/đóng danh sách của combobox (tom-select) phải chờ tới khi đạt trạng thái (tối đa 1,5 giây) rồi mới đọc. Đọc ngay sau khi bấm phím cho kết quả đổi theo thời điểm (nhóm KEY).
4. **Dương tính giả khi dò dữ liệu cá nhân.** Chân trang có email/SĐT liên hệ của chính cổng. Dò email/SĐT phải trừ phần có sẵn ở trang chủ.
5. **Chuỗi dài trong combobox lọc làm đơ trang** (xem BATCH-REPORT). Case biên chuỗi dài trên mọi combobox phải có phép đo «trang còn phản hồi sau N giây», không chỉ đếm số mục còn lại.
6. **Tiến trình chạy nền cũ ghi đè workbook.** Trước khi sửa `testcase_MTTQ.xlsx` hoặc chạy runner mới, kiểm tra không còn tiến trình `node` runner nào từ lượt trước (`Get-CimInstance Win32_Process`). Runner nạp workbook lúc khởi động và ghi lại cả file lúc kết thúc nên có thể xóa mọi chỉnh sửa xen giữa.
7. **Chuỗi mẫu thêm vào vệ sinh dữ liệu:** hai case khác luật có bằng chứng giống từng byte (289/290 cùng `locator.click: Timeout`) là dấu hiệu lỗi dụng cụ chứ không phải kết quả.
8. **Không lấy «dữ liệu gốc» bằng cách phân trang khi sắp xếp có nhiều dòng trùng khóa.** `ReceivedAt` chỉ có ngày nên phân trang trùng/thiếu hồ sơ; chuẩn đối chiếu sai làm 74/350 phép đo lệch giả. Lấy dữ liệu gốc bằng các truy vấn nhỏ (dưới 50 dòng, không phân trang) rồi kiểm tổng bằng `totalCount`.
9. **Đọc đúng ngày trong bảng.** Tiêu đề hồ sơ có thể chứa ngày khác. Chỉ đọc ngày ở ô «Ngày tiếp nhận» (`.cv-table__field-value`).
10. **Thiếu TC duyệt hết các trang.** Case ổn định giữa hai lần tải (PUB01_265) không bắt được lỗi phân trang trùng/thiếu hồ sơ. Cần TC: duyệt từ trang đầu đến trang cuối, mỗi hồ sơ đúng một lần, tổng bằng `totalCount`.
11. **Đừng kết luận «không có chuẩn» khi dữ liệu nằm ở trang khác.** Danh sách không có trường cấp nhưng trang chi tiết có (`/api/public/petitions/{mã}`). Gặp trường không thấy ở danh sách thì mở trang chi tiết trước khi ghi «chưa đo được». Cách này tìm ra lệch 287 hồ sơ giữa bộ lọc Cấp giải quyết và trang chi tiết.
12. **Đọc hàng loạt trang chi tiết phải chịu 429.** Máy chủ giới hạn tốc độ; gọi song song 12 luồng bị chặn. Gọi tuần tự, nghỉ 150 ms, gặp 429 thì chờ tăng dần, và báo số lần 429.
13. **Bước so sánh tập bằng trang đầu (50 dòng) chỉ đúng khi tổng ≤ 50.** Dùng cho tổng lớn làm hiện «thiếu/thừa» giả (KN-20261002-9514F4FF). Với tổng lớn chỉ so tổng số và kiểm theo quy tắc.
14. **Dữ liệu sống đổi trong lúc đo** (KN-20260921-B9BEB498 đổi đơn vị/trạng thái, và 1 hồ sơ mới vào). Phép đo dài phải ghi tổng lúc bắt đầu/kết thúc và giải thích mọi lệch 1 hồ sơ bằng đối chiếu danh sách trước khi báo lỗi.
