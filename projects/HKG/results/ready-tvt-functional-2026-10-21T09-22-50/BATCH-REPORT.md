# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-21T09:22:50.092Z → 2026-10-21T09:29:06.622Z

- Run ID: 202610211622 | Môi trường: stag
- Tiến độ: 7 case · PASS 3 · FAIL 0 · BLOCKED 4 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: —

## BLOCKED
### HKG_TVT_59 — Chọn 1 thư mục có 2 tệp → «Tải xuống» → ghi nhận dạng tải về; đủ 2 tệp
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.waitForSelector: Timeout 30000ms exceeded.
- Dọn: CLEANUP_FAILED: page.waitForSelector: Timeout 30000ms exceeded.

### HKG_TVT_60 — Nhấp đúp một tệp → ghi nhận mở xem trước, tải về hay không làm gì
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.waitForSelector: Timeout 30000ms exceeded.
- Dọn: CLEANUP_FAILED: page.waitForSelector: Timeout 30000ms exceeded.

### HKG_TVT_61 — «Chi tiết» khi chọn 1 tệp và khi không chọn dòng → ghi nhận trường hiển thị; cột «Mô tả» nhập ở đâu
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.waitForSelector: Timeout 30000ms exceeded.
- Dọn: CLEANUP_FAILED: page.waitForSelector: Timeout 30000ms exceeded.

### HKG_TVT_64 — Đổi tên để trống → không đổi; chép chữ báo
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.waitForSelector: Timeout 30000ms exceeded.
- Dọn: CLEANUP_FAILED: page.waitForSelector: Timeout 30000ms exceeded.

## PASS
### HKG_TVT_55 — Hủy khi đang tải tệp 10MB → ghi nhận tệp có xuất hiện không, không có tệp hỏng ở lưới
- Priority: P3
- Thực tế: đã bấm nút hủy trên dòng tệp; dialog «»; dòng ở lưới: [không có]; dòng hỏng (0 byte) = 0.
- Bằng chứng: evidence/HKG_TVT_55/HKG_TVT_55__buoc2-sau-huy.png · evidence/HKG_TVT_55/HKG_TVT_55__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_55 202610211622…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_56 — Kéo thả tệp từ máy vào lưới → ghi nhận có hỗ trợ; có thì tệp lên đúng thư mục đang mở
- Priority: P3
- Thực tế: Sau drop mô phỏng: [QA-AUTOTEST TVT_56 202610211622 Kéo thả.pdf 21/10/2026 16:23 100 KB]; dialog «».
- Bằng chứng: evidence/HKG_TVT_56/HKG_TVT_56__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_56 202610211622…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_58 — Chọn 2 tệp → «Tải xuống» → ghi nhận một tệp nén hay hai tệp; đủ nội dung
- Priority: P2
- Thực tế: Số tải về = 1: «files_20261021092419.zip» 153924 B (zip); trong zip: [QA-AUTOTEST TVT_58 202610211622 B.docx | QA-AUTOTEST TVT_58 202610211622 A.pdf]. [PENDING Q-HKG-215: tệp nén hay hai tệp — chép].
- Bằng chứng: evidence/HKG_TVT_58/HKG_TVT_58__buoc2-sau-tai-xuong.png
- Dọn: CLEANUP_FAILED: page.waitForSelector: Timeout 30000ms exceeded.
