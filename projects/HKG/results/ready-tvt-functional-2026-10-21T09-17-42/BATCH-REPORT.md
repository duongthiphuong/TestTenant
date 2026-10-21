# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-21T09:17:42.173Z → 2026-10-21T09:22:35.922Z

- Run ID: 202610211617 | Môi trường: stag
- Tiến độ: 10 case · PASS 8 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_50 — Tệp ~50MB → ghi nhận nhận hay chặn, chữ báo, thời gian tải; giao diện không treo
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot set buffer larger than 50Mb, please write it to a file and pass its path instead.
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_50 202610211617…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_43 — Đuôi mp4, mp3 (có trong `accept`) → tải lên được
- Priority: P2
- Thực tế: mp4: «QA-AUTOTEST TVT_43 202610211617 Video.mp4 21/10/2026 16:18 3 KB» (dialog «»); mp3: «QA-AUTOTEST TVT_43 202610211617 Âm thanh.mp3 21/10/2026 16:18 3 KB» (dialog «»). (Không có fixture mp4/mp3 trong shared/ — dùng tệp tổng hợp tối thiểu đúng chữ ký, K-02; chỉ kiểm cổng đuôi.)
- Bằng chứng: evidence/HKG_TVT_43/HKG_TVT_43__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_43 202610211617…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_46 — Đuôi ngoài `accept` nhưng không nguy hiểm (`.csv`) → ghi nhận chặn hay nhận
- Priority: P2
- Thực tế: .csv: dialog «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_46 202610211617 Bảng .csv 1.0 KB Loại tệp không được phép», toast «»; có dòng .csv ở lưới = false; request tải lên: không. [PENDING Q-HKG-212: chặn hay nhận — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_46/HKG_TVT_46__buoc3-thong-bao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_46 202610211617…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_47 — Đuôi viết hoa `.PDF` → ghi nhận nhận như `.pdf`
- Priority: P2
- Thực tế: Đuôi .PDF: dialog «», toast «»; dòng ở lưới: [QA-AUTOTEST TVT_47 202610211617 HOA.PDF 21/10/2026 16:18 100 KB] (tên giữ «.PDF» = true). [PENDING Q-HKG-212: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_47/HKG_TVT_47__buoc3-thong-bao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_47 202610211617…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_48 — Nội dung tệp chạy được (PE) đổi đuôi `.pdf` → ghi nhận hệ thống kiểm nội dung hay chỉ kiểm đuôi
- Priority: P2
- Thực tế: Tệp PE đổi đuôi .pdf: dialog «», toast «»; ở lưới = true; tải về «QA-AUTOTEST TVT_48 202610211617 Giả.pdf», 8192 B, 2 byte đầu = MZ (tệp không tự chạy: trình duyệt chỉ lưu tệp). [PENDING Q-HKG-212: chặn theo nội dung hay chỉ đuôi — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_48/HKG_TVT_48__buoc3-thong-bao.png · evidence/HKG_TVT_48/HKG_TVT_48__buoc3-tai-xuong.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_48 202610211617…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_49 — Tệp 0 byte → ghi nhận chặn / nhận, chữ báo
- Priority: P2
- Thực tế: Tệp 0 byte: dialog «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_49 202610211617 Rỗng .pdf 0.0 KB Kích thước tệp quá nhỏ», toast «»; dòng ở lưới: [không có]. [PENDING Q-HKG-212: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_49/HKG_TVT_49__buoc3-thong-bao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_49 202610211617…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_51 — Một lần chọn lẫn tệp hợp lệ và `.exe` → ghi nhận: tệp hợp lệ lên, `.exe` báo riêng, hay từ chối cả lô
- Priority: P2
- Thực tế: Dialog «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_51 202610211617 Hợp lệ .pdf 0.1 MB Tải tài liệu thành công QA-AUTOTEST TVT_51 202610211617 x .exe 10.0 KB Loại tệp không được phép»; dòng ở lưới: [QA-AUTOTEST TVT_51 202610211617 Hợp lệ.pdf 21/10/2026 16:20 100 KB]; có .exe = false (có → Failed như TVT_44); có «Hợp lệ.pdf» = true. [PENDING Q-HKG-212: hợp lệ lên + .exe báo riêng hay từ chối cả lô — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_51/HKG_TVT_51__buoc3-dialog.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_51 202610211617…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_52 — Tên tệp tiếng Việt có dấu đầy đủ → lưới hiện đúng tên, tải xuống về đúng tên
- Priority: P2
- Thực tế: Lưới «QA-AUTOTEST TVT_52 202610211617 Biên bản họp đợt 2 — Ủy ban.pdf 21/10/2026 16:21 100 KB» (đúng từng ký tự = true); tải về «QA-AUTOTEST TVT_52 202610211617 Biên bản họp đợt 2 — Ủy ban.pdf» (đúng tên = true), 102400 B, mở được PDF (%PDF) = true.
- Bằng chứng: evidence/HKG_TVT_52/HKG_TVT_52__buoc1-luoi.png · evidence/HKG_TVT_52/HKG_TVT_52__buoc2-sau-tai-xuong.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_52 202610211617…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_53 — Tên tệp 255 ký tự → ghi nhận tải lên được, lưới cắt «…» kèm tooltip, không vỡ cột
- Priority: P3
- Thực tế: Tên 255 ký tự: dialog «», toast «»; tạo được = true; độ dài tên hiện ở lưới ≈ 255; tooltip title dài 255; cuộn ngang trang = false. [PENDING Q-HKG-213: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_53/HKG_TVT_53__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_53 202610211617…» sau dọn (đọc lại bằng duyệt lưới)
