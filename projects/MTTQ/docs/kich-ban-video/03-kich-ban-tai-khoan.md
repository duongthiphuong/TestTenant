# Kịch bản quay — Quản trị tài khoản (một clip)

- **Dự án:** MTTQ
- **Route / menu:** `/admin/Identity/Users` (chỉ Roles nếu cần nhìn danh sách vai)
- **File xuất:** `Huong-dan-tai-khoan-v1.mp4`
- **Tài khoản quay (alias):** `admin`
- **YEU-CAU đang theo:** `docs/kich-ban-video/YEU-CAU-QUAY-VIDEO.md`
- **Trạng thái:** nháp — cần headed xác minh nhãn nút Tạo / Gán vai (`S-02`)

## Thông tin chung

| Mục | Nội dung |
|---|---|
| Mục tiêu người dùng | Tạo người dùng mới và gán vai trò trên admin |
| Vai | `admin` |
| Đường vào | Quản trị → Quản lý danh tính → Người dùng |
| Tiền điều kiện | Login admin; không hiện mật khẩu trên hình |
| Luồng chính | Mở Users → tạo user → gán vai → lưu → thấy trên danh sách |
| Kết quả cuối | User demo hiện trong danh sách với vai đã gán |
| Nhánh phụ | Khóa/xóa hàng loạt — **không demo** |
| Chỗ chờ | Lưu user; reload danh sách |

## Bảng cảnh

| Cảnh | Lời thoại | Thao tác trên màn hình | Thời gian chờ | Data dùng |
|---|---|---|---|---|
| 1 | Sau đây là hướng dẫn quản trị tài khoản trên hệ thống. | Warmup | hết audio | — |
| 2 | Vào **Quản lý danh tính**, mở **Người dùng**. | Click menu tới `/admin/Identity/Users` | chờ lưới | — |
| 3 | Bấm tạo người dùng mới. | Click **Thêm mới** / **Tạo người dùng** (nhãn UI) | chờ form | — |
| 4 | Nhập tên đăng nhập và thông tin bắt buộc. Không đọc mật khẩu thành tiếng. | Điền form; mật khẩu gõ nhưng **không** zoom/ô hiện rõ nếu tránh được | theo form | User demo `hdsd.demo…` (không `QA-AT-*`) |
| 5 | Gán vai trò phù hợp rồi lưu. | Chọn role · Lưu | chờ lưu | Vai demo theo nhu cầu (vd Viewer) |
| 6 | Tìm lại người dùng trên danh sách để xác nhận đã tạo. | Lọc / tìm theo tên | chờ | — |
| 7 | Đó là các bước tạo tài khoản và gán vai. Xin cảm ơn quý vị đã theo dõi. | Giữ màn danh sách | hết audio | — |

## Không làm trong clip

- Hiện / đọc mật khẩu
- Commit hay ghi credential vào file kết quả
- Để user demo không xóa sau quay (trừ khi đăng ký fixture đủ 4 điều kiện `D-01`)
