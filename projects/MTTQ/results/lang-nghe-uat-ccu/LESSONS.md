# Bài học — CCU 5 kịch bản trên UAT

## 11/12/2026

| # | Quan sát | Việc cần làm lần sau |
|---|---|---|
| L1 | Trang chủ UAT có sẵn chữ «Đang tải…» trong phần thống kê. Kiểm chuỗi chờ theo đoạn nằm trong HTML sẽ chấm nhầm trang đã tải xong. | Chỉ coi là trạng thái chờ khi toàn bộ body đúng bằng chuỗi chờ. |
| L2 | Trang `/tra-cuu` trên UAT khai báo `lookupUrl: "/api/public/petitions/"`. Đường `/api/app/public-petition` trả HTTP 404. | Tra cứu theo mã gọi `/api/public/petitions/{mã}` và xác nhận body có mã đó. |
| L3 | 200 lượt tra cứu cùng một mã nhận nhiều HTTP 429. | Ghi 429 là quan sát tải, không đổi thành lỗi đo. |
| L4 | Sau các lượt 200 người cùng lúc, trang chủ có lúc trả HTTP 502 cho cả 200 lượt, và trang đăng nhập không còn antiforgery token. | Khi kết quả lệch mạnh giữa các lần, ghi riêng lần suy giảm và đọc lại một lượt đơn sau đó. |
| L5 | Danh sách lọc tiền tố có lúc còn thấy mã đã xóa mềm. | Kết luận còn sót chỉ sau khi đọc lại `isDeleted` của từng hồ sơ và danh sách sống. |

## 14/12/2026

| # | Quan sát | Việc cần làm lần sau |
|---|---|---|
| L6 | Cùng 200 người cùng lúc, lượt 14/12 trang chủ 200/200 với body 68.032, tra cứu 200/200, không còn HTTP 429/500/502 như 11/12. | Đối chiếu số với lượt trước trước khi báo; ghi lệch và ngày đo, không lấy số 11/12 làm mốc cứng. |
| L7 | Sau xóa mềm, API công khai mã mẫu trả HTTP 403 «Không tìm thấy hồ sơ với mã đã nhập». | Khi kiểm hồ sơ CCU còn sống, đọc danh sách quản trị; API công khai sau dọn không còn là bằng chứng hồ sơ còn xem được. |
| L8 | Bộ lọc `IncludeDeleted=true` dừng ở 2.000 dòng, trong khi lượt này đã tạo hơn 600 hồ sơ cộng các lượt trước. | Kết luận sạch dựa trên danh sách sống = 0 và đọc lại `isDeleted` của hồ sơ đã ghi nhận, không dựa vào tổng dòng đã xóa. |

## TC đề xuất

| # | Quan sát | Case đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| T1 | Tra cứu công khai theo mã trả HTTP 429 khi nhiều người cùng tra một mã (11/12); 14/12 cùng tải thì 200/200 | CCU-LOOKUP-CODE ghi tỷ lệ 429 ở 200 người cùng lúc | chưa |
| T2 | Trang chủ UAT trả HTTP 500 lẻ và HTTP 502 hàng loạt khi đọc cùng lúc (11/12); 14/12 thì 200/200 | CCU-HOME ghi mã HTTP 500/502, không chỉ thời gian | chưa |
| T3 | Hồ sơ đã xóa mềm không tra cứu công khai được | Sau dọn CCU, gọi `/api/public/petitions/{mã}` và ghi mã HTTP cùng câu «Không tìm thấy» | chưa |
