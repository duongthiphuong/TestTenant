# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-19T06:06:29.503Z → 2026-10-19T06:10:38.566Z

- Run ID: 202610191306 | Môi trường: stag
- Tiến độ: 10 case · PASS 9 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_50 — Tệp ~50MB → ghi nhận nhận hay chặn, chữ báo, thời gian tải; giao diện không treo
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_50 202610191306…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_47 — Đuôi viết hoa `.PDF` → ghi nhận nhận như `.pdf`
- Priority: P2
- Thực tế: Đuôi .PDF: dialog «», toast «»; dòng ở lưới: [QA-AUTOTEST TVT_47 202610191306 HOA.PDF 19/10/2026 13:06 100 KB] (tên giữ «.PDF» = true). [PENDING Q-HKG-212: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_47/HKG_TVT_47__buoc3-thong-bao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_47 202610191306…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_48 — Nội dung tệp chạy được (PE) đổi đuôi `.pdf` → ghi nhận hệ thống kiểm nội dung hay chỉ kiểm đuôi
- Priority: P2
- Thực tế: Tệp PE đổi đuôi .pdf: dialog «», toast «»; ở lưới = true; tải về «QA-AUTOTEST TVT_48 202610191306 Giả.pdf», 8192 B, 2 byte đầu = MZ (tệp không tự chạy: trình duyệt chỉ lưu tệp). [PENDING Q-HKG-212: chặn theo nội dung hay chỉ đuôi — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_48/HKG_TVT_48__buoc3-thong-bao.png · evidence/HKG_TVT_48/HKG_TVT_48__buoc3-tai-xuong.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_48 202610191306…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_49 — Tệp 0 byte → ghi nhận chặn / nhận, chữ báo
- Priority: P2
- Thực tế: Tệp 0 byte: dialog «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_49 202610191306 Rỗng .pdf 0.0 KB Kích thước tệp quá nhỏ», toast «»; dòng ở lưới: [không có]. [PENDING Q-HKG-212: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_49/HKG_TVT_49__buoc3-thong-bao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_49 202610191306…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_51 — Một lần chọn lẫn tệp hợp lệ và `.exe` → ghi nhận: tệp hợp lệ lên, `.exe` báo riêng, hay từ chối cả lô
- Priority: P2
- Thực tế: Dialog «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_51 202610191306 Hợp lệ .pdf 0.1 MB Tải tài liệu thành công QA-AUTOTEST TVT_51 202610191306 x .exe 10.0 KB Loại tệp không được phép»; dòng ở lưới: [QA-AUTOTEST TVT_51 202610191306 Hợp lệ.pdf 19/10/2026 13:08 100 KB]; có .exe = false (có → Failed như TVT_44); có «Hợp lệ.pdf» = true. [PENDING Q-HKG-212: hợp lệ lên + .exe báo riêng hay từ chối cả lô — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_51/HKG_TVT_51__buoc3-dialog.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_51 202610191306…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_52 — Tên tệp tiếng Việt có dấu đầy đủ → lưới hiện đúng tên, tải xuống về đúng tên
- Priority: P2
- Thực tế: Lưới «QA-AUTOTEST TVT_52 202610191306 Biên bản họp đợt 2 — Ủy ban.pdf 19/10/2026 13:08 100 KB» (đúng từng ký tự = true); tải về «QA-AUTOTEST TVT_52 202610191306 Biên bản họp đợt 2 — Ủy ban.pdf» (đúng tên = true), 102400 B, mở được PDF (%PDF) = true.
- Bằng chứng: evidence/HKG_TVT_52/HKG_TVT_52__buoc1-luoi.png · evidence/HKG_TVT_52/HKG_TVT_52__buoc2-sau-tai-xuong.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_52 202610191306…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_53 — Tên tệp 255 ký tự → ghi nhận tải lên được, lưới cắt «…» kèm tooltip, không vỡ cột
- Priority: P3
- Thực tế: Tên 255 ký tự: dialog «», toast «»; tạo được = true; độ dài tên hiện ở lưới ≈ 255; tooltip title dài 255; cuộn ngang trang = false. [PENDING Q-HKG-213: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_53/HKG_TVT_53__buoc3-luoi.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_53 202610191306…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_55 — Hủy khi đang tải tệp 10MB → ghi nhận tệp có xuất hiện không, không có tệp hỏng ở lưới
- Priority: P3
- Thực tế: đã bấm nút hủy trên dòng tệp; dialog «»; dòng ở lưới: [không có]; dòng hỏng (0 byte) = 0.
- Bằng chứng: evidence/HKG_TVT_55/HKG_TVT_55__buoc2-sau-huy.png · evidence/HKG_TVT_55/HKG_TVT_55__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_55 202610191306…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_56 — Kéo thả tệp từ máy vào lưới → ghi nhận có hỗ trợ; có thì tệp lên đúng thư mục đang mở
- Priority: P3
- Thực tế: Sau drop mô phỏng: [QA-AUTOTEST TVT_56 202610191306 Kéo thả.pdf 19/10/2026 13:09 100 KB]; dialog «».
- Bằng chứng: evidence/HKG_TVT_56/HKG_TVT_56__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_56 202610191306…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_58 — Chọn 2 tệp → «Tải xuống» → ghi nhận một tệp nén hay hai tệp; đủ nội dung
- Priority: P2
- Thực tế: Số tải về = 1: «files_20261019061019.zip» 153924 B (zip); trong zip: [QA-AUTOTEST TVT_58 202610191306 B.docx | QA-AUTOTEST TVT_58 202610191306 A.pdf]. [PENDING Q-HKG-215: tệp nén hay hai tệp — chép].
- Bằng chứng: evidence/HKG_TVT_58/HKG_TVT_58__buoc2-sau-tai-xuong.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_58 202610191306…» sau dọn (đọc lại bằng duyệt lưới)
