# LESSONS — discover ELearning 2026-12-21

- SPA boot: chờ hết splash; `/admin` khi chưa login có thể đứng ở màn lỗi JSON chứ không tự sang Auth — đừng chấm «không có nút Đăng nhập» nếu chưa đọc body.
- API thật nằm ở `elearning-server.ddns.net`. Gọi `/api/...` trên host web trả HTML SPA — fetch không token / sai host ra 401/404 HTML, không dùng để chấm quyền.
- Menu `/admin` khi `my-contexts=[]` chỉ 2 mục; vào `/me` thì sidebar hiện đủ nhóm vai. Discover phải mở cả hai layout.
- Path D-07 `/can-bo` không dùng được trên host DDNS Sở.
