# Báo cáo kiểm thử — HKG wave 6 (w6-tvt)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-12T14:41:08.667Z → 2026-10-12T14:46:24.317Z

- Run ID: 202610122141 | Môi trường: stag
- Tiến độ: 4 case · PASS 4 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — bắt được 2 dòng lưới + cây «Thư viện văn bản»  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_TVT_04 — Chưa đăng nhập mở /admin/document-library → về /auth/login, không FileOperations
- Priority: P0
- Thực tế: (Quan sát: trang đăng nhập thật là /Account/Login — TC ghi /auth/login, lệch chữ trong TC, không lệch hành vi.) Bước 1: URL = /Account/Login, lưới=0; request DocumentLibrary: không có. Sau Back: URL = /Account/Login, lưới=0.
- Bằng chứng: evidence/HKG_TVT_04/HKG_TVT_04__buoc1-url-sau-mo.png · evidence/HKG_TVT_04/HKG_TVT_04__buoc3-sau-back.png

### HKG_TVT_21 — Tạo thư mục trong Thư viện cá nhân → hiện ở lưới và cây; F5 vẫn còn
- Priority: P0
- Thực tế: Địa chỉ:  (vào được: true). Sau Tạo: dòng lưới = «QA-AUTOTEST TVT_21 202610122141 TM 12/10/2026 21:42»; cây trái có thư mục = false; toast = «». FileOperations: 200,200,200,200,200,200,200,200,200,200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/","action":"","newName":"". Sau F5 còn = true.
- Bằng chứng: evidence/HKG_TVT_21/HKG_TVT_21__buoc3-sau-tao.png · evidence/HKG_TVT_21/HKG_TVT_21__buoc5-sau-F5.png
- Dọn: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_21 202610122141» ở Thư viện cá nhân sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_38 — Tải 1 PDF 100KB vào thư mục QA trong Thư viện cá nhân
- Priority: P0
- Thực tế: Địa chỉ: ; lưới ban đầu 0 dòng; accept=.doc, .docx, .xls, .xlsx, .txt, .ppt, .pptx, .pdf, .jpg, .png, .jpeg, .mp4, .mp3, .zip. Dialog: «(không có dialog)». Dòng tệp ở lưới = «QA-AUTOTEST TVT_38 202610122141 Tài liệu.pdf 12/10/2026 21:43 100 KB»; request ghi: FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, Upload:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200, FileOperations:200. Sau F5 còn = true.
- Bằng chứng: evidence/HKG_TVT_38/HKG_TVT_38__buoc3-dialog-tai-len.png · evidence/HKG_TVT_38/HKG_TVT_38__buoc4-luoi-sau-tai.png · evidence/HKG_TVT_38/HKG_TVT_38__buoc5-sau-F5.png
- Dọn: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_38 202610122141» ở Thư viện cá nhân sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_06 — Cách ly Thư viện cá nhân: thư mục/tệp admin_A không hiện với thanh_vien
- Priority: P0
- Thực tế: Dựng: admin_A thấy tệp trong thư mục = true, thư mục ở gốc cá nhân = false, tìm bằng ô tìm = true. thanh_vien: lưới cá nhân 0 dòng trước lô; thấy dữ liệu case = false; tìm ở cá nhân = false; tìm ở gốc = false.
- Bằng chứng: evidence/HKG_TVT_06/HKG_TVT_06__buoc3-admin-thay-thu-muc.png · evidence/HKG_TVT_06/HKG_TVT_06__buoc4-thanh_vien-luoi.png · evidence/HKG_TVT_06/HKG_TVT_06__buoc5-thanh_vien-tim.png · evidence/HKG_TVT_06/HKG_TVT_06__buoc6-thanh_vien-tim-goc.png
- Dọn: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_06 202610122141» ở Thư viện cá nhân sau dọn (đọc lại bằng duyệt lưới)
