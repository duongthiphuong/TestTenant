# W6 — a.12 Cảnh báo mất kết nối, điểm danh bất thường (check lại)

## Dấu vân tay môi trường
- Web: `https://i-attendance.ddns.net/sgddtlangson` · máy: `https://qc-gialap.ddns.net/Terminals` (**giả lập**)
- Commit: `884ca69` · UI v1.1.2.2 · 23/12/2026 16:36–17:26 (UTC+7)
- Tài khoản: `admin_A`, `terminal_sim_A` · trường `00000000`

## Phạm vi
Phương án an toàn: **không gửi dữ liệu ra dịch vụ ngoài**. Phần gửi cảnh báo tới địa chỉ nhận: **BLOCKED** (chưa có địa chỉ nhận nội bộ; webhook.site hết lượt theo IP).

## Sự cố trong lượt đo
Máy `123` (cổng Đông) đã ngưng gọi server từ **16:38:50**, trước khi QA bấm «Tắt máy» (16:50:23). Không thao tác nào của QA trong khoảng 16:36–16:50 tác động vào máy giả lập; chưa rõ nguyên nhân. Vì vậy các mốc dưới đây tính từ lần kết nối cuối, không tính từ lúc bấm tắt.

## Kết quả

| # | Kiểm | Kết quả | Đo được |
|---|---|---|---|
| 1 | Lưu / bỏ địa chỉ nhận cảnh báo | PASS | `PUT` 204, «Đã lưu địa chỉ nhận cảnh báo», tải lại đọc đúng; để trống → `null` |
| 2 | Chuyển «Mất kết nối» | Ghi nhận | Cột thời gian mất kết nối: 16:40:04, sau lần cuối 74 giây (màn hình ghi ngưỡng 45 giây) |
| 3 | Chuyển «Ngoại tuyến» | Ghi nhận | Lúc 17:00 còn «Mất kết nối», lúc 17:10 đã «Ngoại tuyến» (màn hình ghi 30 phút) |
| 4 | Kết nối lại | Ghi nhận | Bật máy 17:23:50 → «Đang kết nối» thấy lúc 17:24:21 |
| 5 | Chuông thông báo trong web | Ghi nhận | Số 55 không đổi từ trước 16:50 đến 17:25; không có thông báo mất kết nối hay kết nối lại |
| 6 | Cảnh báo gửi tới dịch vụ nhận | **BLOCKED** | Chưa đo |
| 7 | Cảnh báo điểm danh bất thường | **BLOCKED** | «Bất thường» chưa định nghĩa (Q-SA-06) |

Mục 5 **không phải kết luận lỗi**: yêu cầu ghi «qua dịch vụ gửi thông báo», không ghi phải báo trên chuông (Q-SA-23).

## Dọn dẹp
- Địa chỉ cảnh báo: trống như trước khi đo. Trong khoảng 1 phút lúc ~16:45 từng bị đặt `https://webhook.site/undefined` do lỗi script, đã trả lại.
- Máy `123`: đã bật, «Đang kết nối» lúc 17:25.
