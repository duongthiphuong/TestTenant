# Báo cáo kiểm thử — HKG wave 6 (w6-tvt)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-12T14:33:40.291Z → 2026-10-12T14:37:10.202Z

- Run ID: 202610122133 | Môi trường: stag
- Tiến độ: 4 case · PASS 0 · FAIL 2 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — bắt được 2 dòng lưới + cây «Thư viện văn bản»  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_04 — Chưa đăng nhập mở /admin/document-library → về /auth/login, không FileOperations
- Priority: P0
- Thực tế: Bước 1: URL = /Account/Login, lưới=0; request DocumentLibrary: GET /assets/useDocumentLibrary-Bl7nuuSo.css 200 ; GET /assets/useDocumentLibrary-0XQLsAhU.js 200 ; GET /assets/useDocumentLibrary-0XQLsAhU.js 200 ; GET /assets/useDocumentLibrary-Bl7nuuSo.css 200. Sau Back: URL = /Account/Login, lưới=0.
- Bằng chứng: evidence/HKG_TVT_04/HKG_TVT_04__buoc1-url-sau-mo.png · evidence/HKG_TVT_04/HKG_TVT_04__buoc3-sau-back.png

### HKG_TVT_21 — Tạo thư mục trong Thư viện cá nhân → hiện ở lưới và cây; F5 vẫn còn
- Priority: P0 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Địa chỉ:  (vào được: true). Sau Tạo: dòng lưới = «KHÔNG THẤY»; cây trái có thư mục = false; toast = «không mở dialog Thư mục». FileOperations: 200,200,200,200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/","action":"","newName":"". Sau F5 còn = false.
- Bằng chứng: evidence/HKG_TVT_21/HKG_TVT_21__buoc3-sau-tao.png · evidence/HKG_TVT_21/HKG_TVT_21__buoc5-sau-F5.png
- Dọn: còn 0 dòng «QA-AUTOTEST TVT_21 202610122133» ở Thư viện cá nhân sau dọn (đọc lại bằng duyệt lưới)

## BLOCKED
### HKG_TVT_38 — Tải 1 PDF 100KB vào thư mục QA trong Thư viện cá nhân
- Priority: P0 · blockedCause: FEATURE
- Thực tế: Không tạo / vào được thư mục (toast «không mở dialog Thư mục») — chặn bởi HKG_TVT_21 (R-55).

### HKG_TVT_06 — Cách ly Thư viện cá nhân: thư mục/tệp admin_A không hiện với thanh_vien
- Priority: P0 · blockedCause: FEATURE
- Thực tế: Không dựng được thư mục ở admin_A (toast «không mở dialog Thư mục») — chặn bởi TVT_21 (R-55).
