# Recheck Ban-xa mở HS — 202611031441

## Dấu vân tay môi trường
| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| TK | `QA-AUTOTEST-ban-xa` (đã gán lại role+OU) |
| HS | `KN-20261103-26747CEF` |
| Thời điểm | 2026-11-03T07:42:23Z |

## Kết luận ngắn
1. **Vào quản trị: HẾT lỗi** — `/admin/Home`, `/admin/Petitions` mở được (không còn «Từ chối truy cập»).
2. **Mở đúng HS test: vẫn không thấy** — Detail/Workspace/API trả **404** (không phải AccessDenied). Admin vẫn đọc được HS (`isDeleted=false`).

## Vì sao Ban xã không thấy HS này
- HS cấp xã, bước **B1** QT_XA: *«Ban dân chủ … MTTQ **tỉnh** tiếp nhận…»*
- Đơn vị ứng viên xử lý chính loại Ban trên HS đều cấp **TINH** — không có Ban xã Đình Phong.
- List Ban xã Processing/Following/All filter mã → `total=0`.

→ Lỗi menu quản trị đã hết. Việc không mở được HS này là **phạm vi dữ liệu / bước quy trình** (đúng chỗ giữ là Ban tỉnh), không còn là thiếu role đăng nhập.

## Bằng chứng
- `evidence/01-home.png` — vào Home OK
- `evidence/02-detail.png` — 404
- `evidence/03-workspace.png` — 404
- `ket-qua.json`
