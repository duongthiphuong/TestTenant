# Kịch bản quay — Hồ sơ kiến nghị · v7 sync + đủ giá trị (2026-12-03)

- **Dự án:** MTTQ — Lắng nghe dân nói (Cao Bằng)
- **Route:** `/admin/Petitions` · CreateManual · chi tiết
- **File xuất:** `Huong-dan-ho-so-kien-nghi-v1.mp4`
- **Alias:** `admin`
- **YEU-CAU:** `docs/kich-ban-video/YEU-CAU-QUAY-VIDEO.md`
- **Trạng thái:** duyệt theo feedback lần 5 — TTS/quay ngay

## Nguyên tắc v7 (feedback QA)

- Thoại ≈ thao tác — **cấm** im lặng dài khi hình còn làm việc
- Tìm mã đầy đủ → **clear** về list ban đầu
- Form: giá trị thật + click thấy; Ẩn danh; cấp tỉnh/xã phường; phối hợp mở xem; đính kèm
- Không meta («trái sang phải», «clip không giới thiệu», «mở xem rồi đóng»)
- Đọc đủ: **Mặt trận Tổ quốc**, **Hội đồng nhân dân**, **Ủy ban nhân dân**
- Chuyển: nói **đi đâu**; CK/phân loại: chuột bấm rõ, đủ chậm
- Cleanup trước tạo — tránh modal trùng

## Bảng cảnh

| Cảnh | Lời thoại | Thao tác | Chờ | Data |
|---|---|---|---|---|
| 01 | Hồ sơ kiến nghị giúp tiếp nhận ý kiến người dân, chuyển đúng cơ quan xử lý, đến khi có kết quả và công khai. | Warmup | 600 | — |
| 02 | Mở menu Hồ sơ kiến nghị. Đây là danh sách hồ sơ đang theo dõi. | Click menu | 600 | — |
| 03 | Ô Từ khóa tìm theo mã hồ sơ, điện thoại hoặc người gửi. Đang tìm đúng mã trên danh sách. | Gõ mã KN đầy đủ · Lọc | 700 | mã lưới |
| 04 | Xóa từ khóa và bấm Lọc để trở về danh sách ban đầu. | Clear · Lọc | 700 | — |
| 05 | Có thể lọc theo trạng thái, lĩnh vực, địa bàn, đơn vị xử lý và ngày tiếp nhận. | Rê vùng lọc (không mở ô) | 700 | — |
| 06 | Hồ sơ vào hệ thống bằng thêm thủ công, import Excel, hoặc người dân gửi từ trang chủ. Chọn Thêm thủ công. | Chỉ Import · click Thêm thủ công | 700 | — |
| 07 | Tình trạng… bắt buộc. Chọn Mới tiếp nhận. Giá trị hiện trên ô. | Point → thoại → chọn → giữ giữa khung | 1100 | Mới tiếp nhận |
| 08 | Lĩnh vực… Chọn Chưa phân loại LV00. Giá trị hiện trên ô. | Point → thoại → chọn → giữ | 1100 | LV00 |
| 09 | Nguồn hồ sơ… Chọn Tiếp xúc cử tri. Giá trị hiện trên ô. | Point → thoại → chọn → giữ | 1000 | TXCT |
| 10 | Ngày tiếp nhận… để hôm nay. Kiểm tra ngày trên ô. | Point → thoại → set → giữ | 1000 | hôm nay |
| 11 | Cấp xử lý tỉnh/xã-phường. Mở list · chọn tỉnh. Giá trị hiện. | Point → thoại → mở · chọn · giữ | 1200 | Tỉnh |
| 12 | Địa bàn… chọn Phường Thục Phán. Giá trị hiện. | Point → thoại → chọn → giữ | 1100 | Thục Phán |
| 13 | Đơn vị xử lý chính… chỉ vị trí trường. | Point → thoại · giữ | 1100 | — |
| 14 | Đơn vị phối hợp… mở list · rê vài dòng · đóng · để trống. | Point → thoại → mở · rê · đóng | 1200 | — |
| 15 | Người nêu ý kiến · Ẩn danh (không tick) · cần nhập bắt buộc. | Point Ẩn danh → thoại · giữ | 1100 | — |
| 16 | Người kiến nghị bắt buộc. Nhập Nguyễn Văn Thành. Hiện giữa ô. | Point → thoại → gõ chậm → giữ | 1200 | Nguyễn Văn Thành |
| 17 | Điện thoại rồi email — gõ từng ô, giá trị hiện. | Point → thoại → gõ SĐT → gõ email → giữ | 1200 | SĐT · email |
| 18 | Địa chỉ… Tổ ba, Phường Thục Phán… Hiện đủ trên ô. | Point → thoại → gõ chậm → giữ | 1200 | địa chỉ |
| 19 | Bạn thuộc đối tượng bắt buộc. Chọn Nông dân. Chip/nhãn hiện giữa khung. | Point → thoại → mở · chọn · giữ chip | 1400 | Nông dân |
| 20 | Nội dung kiến nghị bắt buộc. Gõ phản ánh… Hiện trong khung. | Point → thoại → gõ chậm → giữ | 1200 | nội dung |
| 21 | Đề xuất hướng xử lý. Gõ đề xuất khảo sát sớm. Hiện trên ô. | Point → thoại → gõ chậm → giữ | 1100 | đề xuất |
| 22 | Đính kèm… thêm phụ lục. Tên tệp hiện vùng đính kèm. | Point → thoại → upload · giữ tên | 1100 | phụ lục |
| 23 | Kiểm tra thông tin rồi bấm Lưu để tạo hồ sơ. | Click Lưu | 800 | — |
| 24 | Hồ sơ đã có mã. Trang chi tiết gồm thông tin, nội dung, đính kèm và các thao tác xử lý. | Rê thông tin · nội dung | 800 | mã |
| 25 | Chỉnh sửa hồ sơ dùng để sửa thông tin đã lưu. Đang mở rồi hủy, không lưu thay đổi. | Sửa · Hủy | 800 | — |
| 26 | Hủy tiếp nhận dùng khi dừng tiếp nhận hồ sơ. Chỉ giới thiệu nút, không xác nhận hủy. | Hover Hủy tiếp nhận | 700 | — |
| 27 | Giao đơn vị phối hợp để thêm đơn vị hỗ trợ trên hồ sơ đang xử lý. | Mở · đóng modal | 800 | — |
| 28 | Bắt đầu chuyển xử lý. Bấm gửi Mặt trận Tổ quốc phân loại để hồ sơ sang bước phân loại của Mặt trận Tổ quốc. | Click nút · xác nhận · chờ | 1000 | — |
| 29 | Hồ sơ đã chuyển. Đơn vị hoặc trạng thái trên trang chi tiết đã đổi. | Chỉ trạng thái/đơn vị | 700 | — |
| 30 | Tiếp tục chuyển sang Hội đồng nhân dân tỉnh theo nút trên màn. | Click chuyển · nói đích · xác nhận | 1000 | — |
| 31 | Chuyển tiếp sang Ủy ban nhân dân tỉnh để giao việc xử lý. | Click · xác nhận | 1000 | — |
| 32 | Ủy ban nhân dân giao sở ngành hoặc đơn vị chuyên môn xử lý theo nút hiện có. | Click giao sở/ngành | 1000 | — |
| 33 | Tại đơn vị xử lý: tiếp nhận hồ sơ nếu có nút Tiếp nhận, rồi gửi đánh giá kết quả về cấp trên. | Tiếp nhận · Gửi đánh giá | 1000 | — |
| 34 | Nhập kết quả giải quyết. Đang gõ kết quả ngắn rồi lưu. | Mở · gõ · Lưu | 1000 | kết quả |
| 35 | Phân loại hồ sơ để gắn đúng nhóm trước khi công khai. Đang thao tác phân loại trên đúng nút. | Click Phân loại · thao tác rõ | 1000 | — |
| 36 | Công khai hồ sơ trên kênh công khai. Đang bấm Công khai hồ sơ và xác nhận. | Chuột tới · click rõ · xác nhận | 1100 | — |
| 37 | Công khai kết quả sau khi đã có kết quả. Đang bấm Công khai kết quả; chọn gửi thư nếu có. | Chuột tới · click rõ · mail · xác nhận | 1100 | — |
| 38 | Đã đi từ tiếp nhận, chuyển qua Mặt trận Tổ quốc, Hội đồng nhân dân, Ủy ban nhân dân, đến kết quả và công khai. Xin cảm ơn. | Pan lịch sử | 1000 | — |

## Không làm

- Im lặng dài; nói tắt MTTQ/HĐND/UBND; meta «không giới thiệu»; mở–đóng lọc hàng loạt; để modal trùng trên hình
