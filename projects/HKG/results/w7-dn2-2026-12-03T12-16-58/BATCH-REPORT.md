# Báo cáo wave 7 · Đăng nhập (lượt bổ sung)

## Dấu vân tay môi trường
- URL: https://imeeting.ddns.net · Run ID 202612031916 · 2026-12-03T12:16:58.567Z → 2026-12-03T12:17:14.173Z
- Tài khoản (alias): thanh_vien, admin_A, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui(+api đọc) · security: KHÔNG chạy (chưa gọi tên lane trong lượt)
- Tiến độ: 1 case · PASS 0 · FAIL 1 · RECORDED 0 · BLOCKED 0 · NOT_RUN 0

## FAIL
### HKG_DN_05
- Ẩn danh mở scheduler → login URL «https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fconnect%2Fauthorize%3Fclient_id%3Dimeeting%26redirect_uri%3Dhttps%253A%252F%252Fimeeting.ddns.net%252Fauth%252Fcallback%26r» (returnUrl/scheduler trong URL=false); sau login thanh_vien → «/admin» (scheduler=false, Trang chủ/admin=false) — ghi nhận Q-HKG-232
- Bằng chứng: evidence/HKG_DN_05/HKG_DN_05__anon-scheduler.png · evidence/HKG_DN_05/HKG_DN_05__sau-dang-nhap.png
