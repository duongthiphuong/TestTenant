# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-21T07:52:38.636Z → 2026-12-21T07:53:06.652Z

- Run ID: 202612211452 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_TVT_02 — chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột như admin_A
- Priority: P2
- Thực tế: Menu có mục = true; bấm được = true; URL = /admin/document-library; cây = [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung]; cột = Tên tài liệu, Mô tả, Thời gian sửa đổi; chặn quyền = false.
- Bằng chứng: evidence/HKG_TVT_02/HKG_TVT_02__buoc2-man-hinh.png
