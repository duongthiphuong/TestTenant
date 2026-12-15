# Bài học — CCU 5 kịch bản trên prod, 14/12/2026

| # | Quan sát | Việc cần làm lần sau |
|---|---|---|
| L1 | Trang chủ prod có sẵn chữ «Đang tải…». Phép đo chỉ coi là trạng thái chờ khi toàn bộ body đúng bằng chuỗi chờ. | Giữ kiểm tra đó. Ghi độ dài body thành công. |
| L2 | Trang `/tra-cuu` trên prod khai báo `lookupUrl: "/api/public/petitions/"`. | Tra cứu theo mã gọi `/api/public/petitions/{mã}` và xác nhận body có mã đó. |
| L3 | 200 lượt tra cứu cùng một mã, mỗi lần đúng 60 lượt thành công. Phần lớn lỗi còn lại là HTTP 429. | Ghi 429 là quan sát tải. Không so với đợt 11/12 nếu đợt cũ không bắt buộc API 200. |
| L4 | Tạo hồ sơ 200 người cùng lúc thành công khoảng 191–195/200. Ngày 11/12 cùng đường chỉ khoảng 6–7/200, mẫu lỗi HTTP 409. | Khi số lệch mạnh so với đợt trước, ghi cả hai mẫu lỗi. Chưa kết luận nguyên nhân nếu chưa đo được phía máy chủ. |
| L5 | Body trang chủ thành công dài 27.988 hoặc 59.553. Body ngắn chưa được lưu. | Lưu một mẫu body ngắn khi thấy hai cụm độ dài. |
| L6 | Node fetch tới prod có lúc `ETIMEDOUT` trong khi `curl` IPv4 cùng lúc HTTP 200. `--dns-result-order=ipv4first` không hết hẳn hiện tượng. | Trước cổng môi trường, thử lại vài lần. Ghi cả Node và curl. Không kết luận prod sập chỉ vì một lần Node timeout. |
| L7 | Canary lần đầu hết thời gian kết nối ở bước đăng nhập; lần sau tạo và tra cứu được. | Canary thất bại vì kết nối thì không chạy batch. Chạy lại canary khi đọc đơn đã vào được. |

## TC đề xuất

| # | Quan sát | Case đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| T1 | Tra cứu công khai theo mã trả HTTP 429 khi 200 người cùng tra một mã | CCU-LOOKUP-CODE ghi tỷ lệ 429 ở 200 người cùng lúc | chưa |
| T2 | Trang chủ prod trả HTTP 500 lẻ khi đọc cùng lúc | CCU-HOME ghi mã HTTP 500, không chỉ thời gian | chưa |
