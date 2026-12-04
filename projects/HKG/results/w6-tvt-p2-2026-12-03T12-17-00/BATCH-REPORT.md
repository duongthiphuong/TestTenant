# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-03T12:17:00.569Z → 2026-12-03T12:19:26.363Z

- Run ID: 202612031917 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_108 — Tệp đã duyệt: nút «Duyệt» disable; sau «Hủy duyệt» duyệt lại được
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Trước duyệt lần 1: nút Duyệt đã mờ — dòng «Cho duyet lai.pdf 03/12/2026 19:17 100 KB»; không dựng được trạng thái chờ duyệt.
- Bằng chứng: evidence/HKG_TVT_108/HKG_TVT_108__buoc1-truoc-duyet.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_108 202612031917…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_108 202612031917…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_111 — admin_A xóa tệp QA ở «Thư viện dùng chung»; thanh_vien đang mở dùng chung bấm «Làm mới» → dòng mất; dòng còn hiện thì «Tải xuống» báo lỗi, không 5xx
- Priority: P3 · blockedCause: DATA
- Thực tế: thanh_vien không thấy tệp ở dùng chung (tiên quyết) — chưa dựng được.
- Bằng chứng: evidence/HKG_TVT_111/HKG_TVT_111__buoc2-thanh_vien-thay.png
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_111 202612031917…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_111 202612031917…» sau dọn (đọc lại bằng duyệt lưới)
