# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-C1qHntN2.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-21T10:23:58.826Z → 2026-10-21T10:28:28.896Z

- Run ID: 202610211723 | Môi trường: stag
- Tiến độ: 5 case · PASS 4 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_59 — Chọn 1 thư mục có 2 tệp → «Tải xuống» → ghi nhận dạng tải về; đủ 2 tệp
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Chọn thư mục «TM-Con» (có 2 tệp): thanh công cụ [Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)] — không có nút «Tải xuống» → vế tải thư mục Blocked theo TC. [PENDING Q-HKG-215].
- Bằng chứng: evidence/HKG_TVT_59/HKG_TVT_59__buoc2-chon-thu-muc.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_59 202610211723…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_58 — Chọn 2 tệp → «Tải xuống» → ghi nhận một tệp nén hay hai tệp; đủ nội dung
- Priority: P2
- Thực tế: Số tải về = 1: «files_20261021102439.zip» 153924 B (zip); trong zip: [QA-AUTOTEST TVT_58 202610211723 A.pdf | QA-AUTOTEST TVT_58 202610211723 B.docx]. [PENDING Q-HKG-215: tệp nén hay hai tệp — chép].
- Bằng chứng: evidence/HKG_TVT_58/HKG_TVT_58__buoc2-sau-tai-xuong.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_58 202610211723…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_60 — Nhấp đúp một tệp → ghi nhận mở xem trước, tải về hay không làm gì
- Priority: P3
- Thực tế: Nhấp đúp tệp: số tab 1→1; popup «PDF QA-AUTOTEST TVT_60 202610211723 Xem.pdf»; tải về = không; quay về lưới thấy lại tệp = true. [PENDING Q-HKG-215: mở xem trước / tải / không làm gì — chép].
- Bằng chứng: evidence/HKG_TVT_60/HKG_TVT_60__buoc2-sau-nhap-dup.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_60 202610211723…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_61 — «Chi tiết» khi chọn 1 tệp và khi không chọn dòng → ghi nhận trường hiển thị; cột «Mô tả» nhập ở đâu
- Priority: P2
- Thực tế: Chi tiết tệp: «QA-AUTOTEST TVT_61 202610211723 Chi tiết.pdf Kiểu File Kích thước 100 KB Vị trí Thư viện văn bản\Thư viện cá nhân\Tài liệu của tôi\QA-AUTOTEST TVT_61 202610211723 TM\ Sửa đổi Tháng 10 21, 2026 17:26:51 Đồng ý» (kích thước ≈ 100 KB = true). Không chọn dòng: nút «Chi tiết» bấm được, popup «QA-AUTOTEST TVT_61 202610211723 Chi tiết.pdf Kiểu File Kích thước 100 KB Vị trí Thư viện văn bản\Thư viện cá nhân\Tài liệu của tôi\QA-AUTOTEST TVT_61 202610211723 TM\ Sửa đổi Tháng 10 21, 2026 17:26:51 Đồng ý». Cột «Mô tả»: nhập ở đâu — [PENDING Q-HKG-215: chỉ chép]. Chính tả: nguyên văn ở trên cho QA soát.
- Bằng chứng: evidence/HKG_TVT_61/HKG_TVT_61__buoc2-chi-tiet-tep.png · evidence/HKG_TVT_61/HKG_TVT_61__buoc3-chi-tiet-khong-chon.png
- Dọn: CLEANUP_FAILED: locator.dblclick: Timeout 15000ms exceeded.

### HKG_TVT_64 — Đổi tên để trống → không đổi; chép chữ báo
- Priority: P2
- Thực tế: Thông báo = «Đổi tên Tên tệp hoặc thư mục không được để trống. Lưu Tên tệp hoặc thư mục không được để trống.» (chép nguyên văn; chữ khác «Tên tệp hoặc thư mục không được để trống.» không Failed); tệp sau: [QA-AUTOTEST TVT_64 202610211723 Giữ tên.pdf 21/10/2026 17:27 100 KB].
- Bằng chứng: evidence/HKG_TVT_64/HKG_TVT_64__buoc3-bao-loi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_64 202610211723…» sau dọn (đọc lại bằng duyệt lưới)
