# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-03T11:57:28.183Z → 2026-12-03T12:03:14.439Z

- Run ID: 202612031857 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: —

Dừng vì cleanup chưa được xác minh.

## BLOCKED
### HKG_TVT_108 — Tệp đã duyệt: nút «Duyệt» disable; sau «Hủy duyệt» duyệt lại được
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Trước duyệt lần 1: nút Duyệt đã mờ — không dựng được trạng thái chờ duyệt.
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_108 202612031857…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_108 202612031857…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_111 — admin_A xóa tệp QA ở «Thư viện dùng chung»; thanh_vien đang mở dùng chung bấm «Làm mới» → dòng mất; dòng còn hiện thì «Tải xuống» báo lỗi, không 5xx
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: net::ERR_CONNECTION_TIMED_OUT at https://imeeting.ddns.net/auth/login
- Dọn: CLEANUP_FAILED: page.goto: Timeout 60000ms exceeded.

## PASS
### HKG_TVT_50 — Tệp ~50MB → ghi nhận nhận hay chặn, chữ báo, thời gian tải; giao diện không treo
- Priority: P2
- Thực tế: Tệp tổng hợp 50 MB + 1 KB (không có fixture ~50MB trong shared/ — sinh tại chỗ, K-02): 121s từ lúc chọn; dialog «Tải lên tệp QA-AUTOTEST TVT_50 202612031857 Lớn .pdf 50.0 MB Kích thước tệp quá lớn»; toast «»; dòng ở lưới: [không có]; request tải lên: không. Giao diện phản hồi (không treo) = true. [PENDING Q-HKG-26: nhận/chặn — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_50/HKG_TVT_50__buoc2-sau-tai.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_50 202612031857…» sau dọn (đọc lại bằng duyệt lưới)
