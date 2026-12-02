# Kịch bản quay — Lập báo cáo (một clip)

- **Dự án:** MTTQ
- **Route / menu:** Báo cáo (admin) — **đối chiếu path/menu trên UAT trước duyệt**
- **File xuất:** `Huong-dan-bao-cao-v1.mp4`
- **Tài khoản quay (alias):** `admin` (hoặc alias đơn vị lập báo cáo — chốt trước quay)
- **YEU-CAU đang theo:** `docs/kich-ban-video/YEU-CAU-QUAY-VIDEO.md`
- **Trạng thái:** nháp — cần headed xác minh menu + nút Lập / Gửi (`S-02`)

## Thông tin chung

| Mục | Nội dung |
|---|---|
| Mục tiêu người dùng | Lập một báo cáo và gửi phê duyệt |
| Vai | `admin` / alias đơn vị (chốt) |
| Đường vào | Menu **Báo cáo** |
| Tiền điều kiện | Login sẵn; đơn vị gửi/nhận hợp lệ trên UAT |
| Luồng chính | Vào màn → lập mới → điền → gửi phê duyệt |
| Kết quả cuối | Báo cáo ở trạng thái đã gửi / chờ duyệt (nhãn UI thật) |
| Nhánh phụ | Thu hồi / HĐND duyệt — **không demo** trừ khi QA bổ sung |
| Chỗ chờ | Lưu form; gửi; tải danh sách |

## Bảng cảnh

| Cảnh | Lời thoại | Thao tác trên màn hình | Thời gian chờ | Data dùng |
|---|---|---|---|---|
| 1 | Sau đây là hướng dẫn lập báo cáo trên hệ thống. | Warmup | hết audio | — |
| 2 | Mở menu **Báo cáo**. | Click menu Báo cáo | chờ trang | — |
| 3 | Bấm lập báo cáo mới. | Click **Lập báo cáo** / **Tạo mới** (nhãn UI) | chờ form | — |
| 4 | Chọn đơn vị nhận và điền thông tin bắt buộc. Không đọc dài nội dung đang nhập. | Chọn / điền form | theo form | Tiêu đề demo HDSD kỳ báo cáo |
| 5 | Gửi báo cáo để phê duyệt. | Bấm **Gửi** / **Gửi phê duyệt** · xác nhận nếu có | chờ | — |
| 6 | Kiểm trạng thái báo cáo đã gửi trên danh sách hoặc chi tiết. | Pan trạng thái | hết audio | — |
| 7 | Đó là các bước lập và gửi báo cáo. Xin cảm ơn quý vị đã theo dõi. | Giữ màn | hết audio | — |

## Không làm trong clip

- Đọc dài nội dung báo cáo
- `QA-AUTOTEST` trên tiêu đề
- Bắt buộc duyệt HĐND trên hình (trừ khi QA đổi YEU-CAU)
- Để báo cáo demo không dọn sau quay
