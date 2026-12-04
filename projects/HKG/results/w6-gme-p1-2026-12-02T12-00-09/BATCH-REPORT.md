# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, nguoi_duyet_tl
- Thời điểm: 2026-12-02T12:00:09.737Z → 2026-12-02T12:03:35.827Z

- Run ID: 202612021900 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: —

Dừng vì cleanup chưa được xác minh.

## BLOCKED
### HKG_GME_96 — nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ → không thấy giấy mời
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: net::ERR_CONNECTION_TIMED_OUT at https://imeeting.ddns.net/auth/login
- Bằng chứng: evidence/HKG_GME_96/HKG_GME_96__form-giay-moi.png
- Dọn: CLEANUP_FAILED CLEANUP_FAILED: không đọc được dữ liệu sau xóa HTTP 0
