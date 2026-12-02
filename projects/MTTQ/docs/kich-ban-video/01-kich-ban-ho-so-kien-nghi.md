# Kịch bản quay — Hồ sơ kiến nghị (một clip dài)

- **Dự án:** MTTQ
- **Route / menu:** `/admin/Petitions` · chi tiết hồ sơ
- **File xuất:** `Huong-dan-ho-so-kien-nghi-v1.mp4`
- **Tài khoản quay (alias):** `admin` (`ADMIN_SUPER`)
- **YEU-CAU đang theo:** `docs/kich-ban-video/YEU-CAU-QUAY-VIDEO.md`
- **Nguồn luồng đã ghi nhận:** `README.md` §4.1 đường admin (2026-10-03) · `D-35` công khai
- **Trạng thái:** nháp kịch bản — **cần đối chiếu nhãn nút trên UAT headed trước khi QA duyệt** (`S-02`)

## Thông tin chung (phiếu khảo sát)

| Mục | Nội dung |
|---|---|
| Mục tiêu người dùng | Theo dõi một hồ sơ kiến nghị từ lúc tạo tới khi công khai kết quả trên admin |
| Vai | `admin` |
| Đường vào | Menu **Hồ sơ kiến nghị** → `/admin/Petitions` |
| Tiền điều kiện | Đã login admin (không quay màn login); hệ UAT sẵn; không còn modal lỗi che màn |
| Luồng chính | Tạo mới → đi các bước chuyển chính → nhập kết quả → CK hồ sơ → CK kết quả |
| Kết quả cuối | Khối kết quả giải quyết có nội dung; lịch sử có công khai hồ sơ và công khai kết quả |
| Nhánh phụ / lỗi | Trả lại / Trung ương / hủy — **không demo** trong clip này |
| Chỗ chờ | Load danh sách JS; sau mỗi chuyển bước; sau lưu kết quả / công khai |

## Bảng cảnh

| Cảnh | Lời thoại | Thao tác trên màn hình | Thời gian chờ | Data dùng |
|---|---|---|---|---|
| 1 | Sau đây là hướng dẫn xử lý hồ sơ kiến nghị trên hệ thống. Người xem sẽ tạo hồ sơ và đi tới bước công khai kết quả. | Warmup trang đã login · chuột giữa màn | hết audio | — |
| 2 | Mở **Hồ sơ kiến nghị** trên menu quản trị. | Click menu **Hồ sơ kiến nghị** | chờ lưới load (JS) | — |
| 3 | Bấm **Tạo mới** để lập hồ sơ thủ công. | Click **Tạo mới** (hoặc nhãn tương đương trên UAT) | chờ form | — |
| 4 | Điền các trường bắt buộc của hồ sơ. Chỉ nói đang nhập yêu cầu, không đọc dài nội dung. | Điền form bằng data demo HDSD (tiêu đề / nội dung ngắn) | theo form | `data/` hoặc gõ sẵn nội dung demo |
| 5 | Lưu hồ sơ. Hệ thống tạo mã kiến nghị. | Bấm lưu / tạo · chờ mã `KN-…` hiện | chờ tạo xong | — |
| 6 | Mở chi tiết hồ sơ vừa tạo. | Click dòng hồ sơ / mã KN | chờ chi tiết | — |
| 7 | Ở bước Ban dân chủ, bấm **Gửi MTTQ phân loại**. | Click đúng nút chuyển bước đang hiện | chờ chuyển bước | — |
| 8 | Tiếp tục chuyển tới HĐND tỉnh theo nút đang hiện trên màn. | Click nút chuyển HĐND (nhãn theo UI) | chờ | — |
| 9 | Chuyển tiếp tới UBND tỉnh. | Click nút chuyển UBND | chờ | — |
| 10 | Giao sở ban ngành xử lý theo nút trên màn. | Chọn đơn vị nếu có · xác nhận giao | chờ | Sở demo có sẵn trên UAT |
| 11 | Ở bước sở, ghi nhận xử lý rồi gửi đánh giá theo nút đang hiện. | Click tiếp nhận / ghi tiến độ / **Gửi đánh giá** (đúng nhãn UI) | chờ | — |
| 12 | Ở UBND đánh giá, mở nhập kết quả giải quyết. | Mở form **Nhập kết quả** | chờ form | — |
| 13 | Nhập nội dung kết quả ngắn. Không đọc dài văn bản đang gõ. | Gõ nội dung demo · lưu nháp/lưu kết quả theo UI | chờ lưu | Nội dung kết quả demo HDSD |
| 14 | Công khai hồ sơ trước. | Bấm **Công khai hồ sơ** (hoặc toggle/switch đúng nhãn) · xác nhận nếu có | chờ | — |
| 15 | Sau đó công khai kết quả. | Bấm **Công khai kết quả** · xác nhận nếu có | chờ | — |
| 16 | Kiểm khối kết quả giải quyết và lịch sử đã có hai lần công khai. | Pan chuột chỉ khối kết quả + dòng lịch sử | hết audio | — |
| 17 | Đó là luồng hồ sơ kiến nghị từ tạo mới tới công khai kết quả. Xin cảm ơn quý vị đã theo dõi. | Giữ màn chi tiết | hết audio | — |

## Không làm trong clip

- Màn login / OTP
- Cổng dân gửi kiến nghị / tra cứu
- Nhánh Trả lại, Trình Trung ương, Hủy tiếp nhận
- Tiền tố `QA-AUTOTEST` trên tiêu đề/nội dung
- Tải / mở file Word ngoài trình duyệt

## Ghi chú sản xuất

- Một clip dài: cho phép silence đúng chỗ mỗi lần chờ chuyển bước (`K-10`).
- Trước duyệt: headed đối chiếu **nguyên văn** từng nút chuyển bước trên UAT (cấu hình quy trình có thể đổi nhãn).
- Sau take đạt: xóa mềm hồ sơ demo + verify đã mất khỏi danh sách mặc định.
