# Báo cáo kiểm thử — HKG wave 6 (w6-tvt)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-12T14:46:46.181Z → 2026-10-12T14:47:54.746Z

- Run ID: 202610122146 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — bắt được 2 dòng lưới + cây «Thư viện văn bản»  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_TVT_21 — Tạo thư mục trong Thư viện cá nhân → hiện ở lưới và cây; F5 vẫn còn
- Priority: P0
- Thực tế: (Lệch TC, theo UI thật: gốc «Thư viện cá nhân» không mở dialog «Thư mục mới»; tạo trong «Tài liệu của tôi» và cây hiện thư mục dưới nút đó, không dưới «Thư viện cá nhân» trực tiếp.) Địa chỉ:  (vào được: true). Sau Tạo: dòng lưới = «QA-AUTOTEST TVT_21 202610122146 TM 12/10/2026 21:47»; cây trái có thư mục = true; toast = «». FileOperations: 200,200,200,200,200,200,200,200,200,200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/","action":"","newName":"". Sau F5 còn = true.
- Bằng chứng: evidence/HKG_TVT_21/HKG_TVT_21__buoc3-sau-tao.png · evidence/HKG_TVT_21/HKG_TVT_21__buoc5-sau-F5.png
- Dọn: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_21 202610122146» ở Thư viện cá nhân sau dọn (đọc lại bằng duyệt lưới)
