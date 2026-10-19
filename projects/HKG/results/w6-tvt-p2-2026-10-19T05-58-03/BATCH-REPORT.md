# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-19T05:58:03.351Z → 2026-10-19T05:59:08.802Z

- Run ID: 202610191258 | Môi trường: stag
- Tiến độ: 2 case · PASS 2 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_TVT_02 — chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột như admin_A
- Priority: P2
- Thực tế: Menu có mục = true; bấm được = true; URL = /admin/document-library; cây = [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung]; cột = Tên tài liệu, Mô tả, Thời gian sửa đổi; chặn quyền = false.
- Bằng chứng: evidence/HKG_TVT_02/HKG_TVT_02__buoc2-man-hinh.png

### HKG_TVT_07 — Thư viện dùng chung: admin_A, chu_tri, thanh_vien lần lượt mở «Thư viện dùng chung» — ghi nhận ai thấy những gì
- Priority: P2
- Thực tế: Đường dẫn admin_A: (không đọc được). admin_A 2 dòng: [Tài liệu quan trọng 30/09/2026 | Thư mục gốc 30/09/2026 15:13] · chu_tri 2 dòng: [Tài liệu quan trọng 30/09/2026 | Thư mục gốc 30/09/2026 15:13] · thanh_vien 2 dòng: [Tài liệu quan trọng 30/09/2026 | Thư mục gốc 30/09/2026 15:13]. [PENDING Q-HKG-211: so sánh ai thấy gì chỉ chép, không chấm]. Mở được cả ba, không 5xx.
- Bằng chứng: evidence/HKG_TVT_07/HKG_TVT_07__buoc1-admin_A.png · evidence/HKG_TVT_07/HKG_TVT_07__buoc-chu_tri.png · evidence/HKG_TVT_07/HKG_TVT_07__buoc-thanh_vien.png
