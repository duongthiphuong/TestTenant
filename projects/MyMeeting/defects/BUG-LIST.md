# Lỗi còn tồn tại — MyMeeting (Bóc băng cuộc họp)

Môi trường: `https://mymeeting.vn/` — **cấp môi trường chưa xác nhận**, mặc định coi là có dữ liệu
thật (`pending/` Q-MYM-01, Q-MYM-02)
Kiểm lần cuối: **chưa chạy lượt nào**

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO project của dự án này **chưa chốt** (`bug-routing.yml` đang để `FILL_ME` — Q-MYM-20).
>
> Ghi file này **trước**, log ADO sau. Trạng thái hai bên lệch nhau thì file này đúng.
>
> **Bug tích hợp phải ghi rõ thuộc bên nào** trước khi log. Hệ Họp không giấy của khách do **đơn vị
> khác** phát triển — lỗi bên họ không log lên board của mình được, phải đi qua PM. Chưa phân được
> thì vẫn ghi vào đây kèm ghi chú "chưa phân bên" (Q-MYM-29).

---

_(chưa có lỗi nào — dự án chưa chạy lượt test nào)_

## Ứng viên bug — chưa qua cổng QA, CHƯA log (`H-02`)

Ba dấu hiệu đọc được từ **dữ liệu prod 2026-07-10** do bên phát triển gửi. Đây **không phải kết quả
test của QA**, chưa tự tay dựng lại được, nên **không phải bug** cho tới khi QA xác nhận:

| # | Dấu hiệu | Bằng chứng | Chờ gì |
|---|---|---|---|
| 1 | `.m4a` được nhận lên rồi chết lúc xử lý (`Format not recognised`) thay vì bị chặn ngay từ đầu | 2 task, file 11 MB, chết sau 11–27 giây | Q-MYM-07 — danh sách định dạng chính thức |
| 2 | File lớn (173–183 MB) chết vì `Task interrupted by application restart`, thử lại 3 lần vẫn chết | 5 task | Q-MYM-11 — có retry/resume không |
| 3 | Task `failed` **không có thông báo lỗi** — người dùng không biết vì sao | 1 task (`AGS.m4a`, 173 MB) | dựng lại được trên hệ test |

Bốn quan sát nữa, **tự tay thấy** trong lượt dò 2026-08-19 (chỉ đọc, không mutate). Vẫn chưa qua cổng
QA nên **chưa log**:

| # | Quan sát | Bằng chứng | Vì sao chưa kết luận |
|---|---|---|---|
| 4 | **Đăng nhập sai không hiện thông báo lỗi nào** — trang login hiện lại y nguyên, ô mật khẩu bị xoá, không có dòng "sai tên đăng nhập hoặc mật khẩu" | 3 lần `POST /Account/Login` đều trả HTTP 200 + trang login, console sạch | có thể là chủ ý (chống dò tài khoản) nhưng khi đó vẫn phải hiện **một** thông báo chung — cần hỏi thiết kế |
| 5 | Dashboard hiện **"Độ chính xác AI 98.0%"** nhưng payload `GET api/v2/dashboard/summary` **không có trường nào bằng 98** — chỉ có `avg_assignment_rate: 0.9594` | payload đầy đủ: `total_meetings:31`, `total_processing_hours:28.7`, `avg_assignment_rate:0.9594…` | nghi con số gắn cứng ở giao diện (trang giới thiệu cũng ghi 98%). Nếu đúng thì đây là **số liệu chất lượng bịa ra hiển thị cho khách** — nặng |
| 6 | Ba con số "số cuộc họp" lệch nhau trong cùng một màn: dashboard **31**, `api/v2/processing/tasks` trả `totalCount: 30`, danh sách bên dưới ghi **"Chưa có cuộc họp nào"** | `dashboard/summary` vs `processing/tasks?maxResultCount=3` | chưa biết ba chỗ đếm theo tiêu chí nào (có tính session? tính task đã xoá?) |
| 7 | `dashboard/summary` có `rebuilt_at` — số liệu là **bản dựng sẵn**, không tính tại chỗ | `updated_at` và `rebuilt_at` cách nhau ~7 giây | nếu bảng thống kê dựng theo lịch thì số trên dashboard **trễ** so với thực tế — cần biết chu kỳ dựng lại |
| **8** | 🔴 **Cổng 443 biến `403` và `404` thành `200 OK` + HTML.** Đường dẫn API ngoài danh sách proxy rơi vào SPA | 6 endpoint trả `403` ở `:8443` nhưng `200`+HTML ở `mymeeting.vn`; đường dẫn bịa ra `/api/v2/khong-ton-tai-abc` trả `404` ở `:8443`, `200` ở 443. Đối chứng: `/api/v2/templates` và `/api/v2/processing/status/000…000` trả đúng ở cả hai cổng. Chi tiết: `API-MAP.md` §8 | cần dev xác nhận cổng 443 là proxy có danh sách tiền tố hay cấu hình sai. **Đây là ứng viên nặng nhất**: hệ khách gọi thiếu quyền vẫn nhận `200` |
