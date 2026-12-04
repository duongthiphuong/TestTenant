# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-CSnCzPtx.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-02T11:02:45.860Z → 2026-12-02T11:04:07.520Z

- Run ID: 202612021802 | Môi trường: stag
- Tiến độ: 2 case · PASS 1 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_85 — admin_A chọn tệp vừa đưa vào → «Duyệt» → ghi nhận popup, trạng thái hiển thị, chu_tri thấy tệp sau duyệt
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Tệp không thấy ở dùng chung sau khi đưa vào.
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_85 202612021802…» sau dọn · Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_85 202612021802…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_72 — Xóa thư mục rỗng → mất ở lưới và cây
- Priority: P2
- Thực tế: Xóa qua toolbar. Hộp «Xóa thư mục Bạn có chắc chắn muốn xóa thư mục này không? CóKhông»; sau xóa: còn ở lưới = false, còn ở cây = false; sau F5 còn = false.
- Bằng chứng: evidence/HKG_TVT_72/HKG_TVT_72__buoc2-sau-xoa.png · evidence/HKG_TVT_72/HKG_TVT_72__buoc3-sau-F5.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_72 202612021802…» sau dọn (đọc lại bằng duyệt lưới)
