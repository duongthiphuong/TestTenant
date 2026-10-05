# Báo cáo kiểm thử — MTTQ INT-03

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Tài khoản: admin, qa_tinh, qa_xa
- Thời điểm: 2026-10-03T05:19:07.993Z
- Tiến độ: 183/183 · Failed 8 · Passed 66 · Blocked 102 · Not test 7
- Lane security: không chạy (lượt này không gọi tên lane).

## Cập nhật sau khi gán đơn vị
- QA-AT-mttq-tinh gắn Ủy ban MTTQ Việt Nam tỉnh Cao Bằng: Đang xử lý 15, Theo dõi 20.
- QA-AT-mttq-xa-a gắn Ủy ban MTTQ Việt Nam Xã Đình Phong: Đang xử lý 3, Theo dõi 2.
- INT03_003 Passed. INT03_004 Failed, INT03_039 Failed: KN-20260916-0678320D trạng thái CANCELLED vẫn do đơn vị mình giữ nhưng nằm ở Theo dõi. INT03_005 Failed: dòng đầu không có mốc đơn vị mình; 15/20 hồ sơ Theo dõi khác có.
- Tổng trên sheet: Failed 25 · Passed 100 · Blocked 50 · Not test 8.
- Ba hồ sơ QA-AUTOTEST mới (KN-20261003-BA0F69F7, KN-20261003-48C9838B, KN-20261003-5C5565EB) đang do Ban dân chủ MTTQ tỉnh Cao Bằng giữ, tài khoản tỉnh không thấy.

## Giới hạn
- Danh sách render bằng JS. Số liệu lấy từ /api/app/petition và HTML server của bộ lọc, không từ placeholder «—» lúc bảng chưa tải.
- Trước khi gán đơn vị, QA-AT-mttq-tinh và QA-AT-mttq-xa-a có totalCount=0 ở Processing và Following. Sau khi gán thì có dữ liệu, xem mục cập nhật phía trên.
- Cột đọc được: Mã hồ sơ | Người gửi | Địa bàn / Cấp thụ lý | Lĩnh vực | Nội dung phản ánh/kiến nghị | Trạng thái / Giai đoạn | Đơn vị đang xử lý | Thao tác

## FAIL
### INT03_001 — Mở danh sách — tiêu đề Hồ sơ kiến nghị, Chế độ xem mặc định Đang xử lý
- tiêu đề đang là «Danh sách hồ sơ»; không thấy trạng thái nổi trên mục menu Hồ sơ kiến nghị. API totalCount=1400
- Kỳ vọng tiêu đề Hồ sơ kiến nghị và menu nổi.
### INT03_009 — Lọc Cấp thụ lý Xã / phường — hồ sơ đang chạy quy trình cấp xã
- totalCount=781. Lệch cấp 0, lệch bước 5. Bước mẫu: Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn
- Kỳ vọng đúng quy trình của cấp đã lọc.
### INT03_014 — Thẻ thống kê khớp số bản ghi của bộ lọc trong chế độ xem đang chọn
- summary={"total":1400,"newlyReceived":43,"inProgress":1263,"done":88,"overdue":611}. thẻ đang xử lý 1263 khác lọc 7; không có mục Trạng thái «Đã xử lý» để đối chiếu thẻ đã phản hồi
- Thẻ phải khớp tổng dòng của đúng bộ lọc.
### INT03_016 — Chính tả nhãn bộ lọc và tiêu đề cột
- Thiếu nhãn không. Thiếu cột Ngày tiếp nhận, Đơn vị đang giữ. Cột lạ Mã hồ sơ, Đơn vị đang xử lý. Hiển thị=false. Cột đọc được: Mã hồ sơ | Người gửi | Địa bàn / Cấp thụ lý | Lĩnh vực | Nội dung phản ánh/kiến nghị | Trạng thái / Giai đoạn | Đơn vị đang xử lý | Thao tác
- Nhãn và tiêu đề cột phải khớp bản đã khảo sát.
### INT03_052 — Trạng thái — danh sách giá trị
- Thiếu Đã xử lý. Thừa Đã xử lý, chờ gửi đánh giá, Đang đánh giá kết quả, Đã xử lý, chờ công khai, Đã công khai kết quả.
- Danh sách giá trị lệch kỳ vọng.
### INT03_056 — Trạng thái — chọn mục rồi áp dụng lọc
- Các mục: Mới tiếp nhận | MTTQ đã phân loại | HĐND đã phân loại | UBND tiếp nhận/giao xử lý | Đang xử lý | Đã xử lý, chờ gửi đánh giá | Đang đánh giá kết quả | Đã xử lý, chờ công khai | Đã công khai kết quả | Đã hủy tiếp nhận | Theo dõi Trung ương
- Không có mục «Đã xử lý» để chọn.
### INT03_162 — Đủ cột và đúng thứ tự đã khảo sát
- Đang có: Mã hồ sơ | Người gửi | Địa bàn / Cấp thụ lý | Lĩnh vực | Nội dung phản ánh/kiến nghị | Trạng thái / Giai đoạn | Đơn vị đang xử lý | Thao tác
- Kỳ vọng: Ngày tiếp nhận | Người gửi | Địa bàn / Cấp thụ lý | Lĩnh vực | Nội dung phản ánh/kiến nghị | Trạng thái / Giai đoạn | Đơn vị đang giữ | Thao tác
### INT03_173 — Cột ngày đúng định dạng đang hiện trên màn
- Cột đang có: Mã hồ sơ | Người gửi | Địa bàn / Cấp thụ lý | Lĩnh vực | Nội dung phản ánh/kiến nghị | Trạng thái / Giai đoạn | Đơn vị đang xử lý | Thao tác
- Không có cột Ngày tiếp nhận trên lưới.

## Dọn dẹp
- Đã gọi xóa một hồ sơ QA-AUTOTEST KN-20261003-9A881A0E. Hồ sơ công dân không đụng.