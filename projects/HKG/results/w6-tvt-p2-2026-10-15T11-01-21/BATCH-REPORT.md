# INVALIDATED
Helper quay về gốc và mở thư mục không xác minh đích; có ảnh chứng minh case nằm trong thư mục canary trước đó. Cleanup cũ không đủ tin cậy. Dọn có kiểm và chạy lại.
Không trích verdict của lượt này. Giữ hồ sơ cho lỗi dụng cụ.

# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-15T11:01:21.086Z → 2026-10-15T12:29:07.853Z

- Run ID: 2[số điện thoại] | Môi trường: stag
- Tiến độ: 35 case · PASS 27 · FAIL 3 · BLOCKED 5 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: —

## FAIL
### HKG_TVT_36 — Bấm «Tạo» 2 lần thật nhanh → chỉ 1 thư mục
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Lưới sau «Làm mới»: 2 dòng «QA-AUTOTEST TVT_36 2[số điện thoại] TM». Request ghi (POST) = 5: 200 {"cwd":null,"files":[{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f ; 200 {"cwd":null,"files":[{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f9-9abe1f6f4d07 ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f9-9abe1f6f4d07 ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f9-9abe1f6f4d07.
- Bằng chứng: evidence/HKG_TVT_36/HKG_TVT_36__buoc2-sau-dbl-click.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_36 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_39 — Tải lên tại gốc «Thư viện văn bản» → «Đã hủy tải lên tệp», không có request tải lên, không có tệp mới — ghi nhận chữ thông báo
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Thông báo = «»; request tải lên 2xx = 1; lưới gốc 2→3; tìm «TVT_39 2[số điện thoại]» ở thư viện cá nhân: 1 dòng, «Không có kết quả» = false. [PENDING Q-HKG-216: chữ thông báo — chép].
- Bằng chứng: evidence/HKG_TVT_39/HKG_TVT_39__buoc2-thong-bao.png · evidence/HKG_TVT_39/HKG_TVT_39__buoc3-tim-trong-ca-nhan.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_39 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_41 — Tải lên khi đang ở thư mục cấp 2 → tệp ở đúng thư mục cấp 2, không ở thư mục cha
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Trong TM-B: «QA-AUTOTEST TVT_41 2[số điện thoại] Cấp 2.pdf 15/10/2026 18:08 100 KB» (thời gian ≈ hiện tại = true); TM-A: 1 dòng [Cấp 2.pdf] (chỉ TM-B, không tệp = false). Dialog tải: «».
- Bằng chứng: evidence/HKG_TVT_41/HKG_TVT_41__buoc3-trong-TM-B.png · evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_41 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

## BLOCKED
### HKG_TVT_59 — Chọn 1 thư mục có 2 tệp → «Tải xuống» → ghi nhận dạng tải về; đủ 2 tệp
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Chọn thư mục «TM-Con» (có 2 tệp): thanh công cụ [Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)] — không có nút «Tải xuống» → vế tải thư mục Blocked theo TC. [PENDING Q-HKG-215].
- Bằng chứng: evidence/HKG_TVT_59/HKG_TVT_59__buoc2-chon-thu-muc.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_59 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_72 — Xóa thư mục rỗng → mất ở lưới và cây
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở hộp xác nhận xóa (chọn thư mục).
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_72 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_87 — «Duyệt» / «Hủy duyệt» với tệp còn ở Thư viện cá nhân (chưa đưa vào chung) → ghi nhận báo gì
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_108 — «Duyệt» lần hai trên tệp đã duyệt, và «Hủy duyệt» trên tệp chưa duyệt ở «Thư viện dùng chung» → không 5xx; ghi nhận trạng thái và chữ thông báo
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_89 — admin_A tạo thư mục và tải lên trực tiếp trong «Thư viện dùng chung» → ghi nhận được hay chặn
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

## PASS
### HKG_TVT_35 — Dán tên thư mục 300 ký tự → ghi số ký tự ô nhận và tên lưu được; lưới / cây không vỡ (300 là mẫu, không phải ngưỡng)
- Priority: P3
- Thực tế: maxlength = null; ô nhận 300/300 ký tự; toast «», dialog «»; tạo được = true; độ dài tên hiển thị ở lưới ≈ 300. [PENDING Q-HKG-213: chỉ chép]. Lưới/cây không vỡ (không 5xx).
- Bằng chứng: evidence/HKG_TVT_35/HKG_TVT_35__buoc3-sau-tao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_35 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_37 — Nhập dở tên thư mục → Esc / X / bấm ra ngoài dialog → ghi nhận đóng hay giữ; không tạo thư mục
- Priority: P3
- Thực tế: Esc: dialog đóng; bấm ngoài: (không cần); X: (không cần); dòng «QA-AUTOTEST TVT_37 2[số điện thoại] TM» ở lưới = 0 (có → Failed: đóng dialog mà vẫn tạo). [PENDING Q-HKG-68: đóng hay giữ — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_37/HKG_TVT_37__buoc3-sau-dong.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_37 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_43 — Đuôi mp4, mp3 (có trong `accept`) → tải lên được
- Priority: P2
- Thực tế: mp4: «QA-AUTOTEST TVT_43 2[số điện thoại] Video.mp4 15/10/2026 18:11 3 KB» (dialog «»); mp3: «QA-AUTOTEST TVT_43 2[số điện thoại] Âm thanh.mp3 15/10/2026 18:11 3 KB» (dialog «»). (Không có fixture mp4/mp3 trong shared/ — dùng tệp tổng hợp tối thiểu đúng chữ ký, K-02; chỉ kiểm cổng đuôi.)
- Bằng chứng: evidence/HKG_TVT_43/HKG_TVT_43__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_43 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_46 — Đuôi ngoài `accept` nhưng không nguy hiểm (`.csv`) → ghi nhận chặn hay nhận
- Priority: P2
- Thực tế: .csv: dialog «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_46 2[số điện thoại] Bảng .csv 1.0 KB Loại tệp không được phép», toast «»; có dòng .csv ở lưới = false; request tải lên: không. [PENDING Q-HKG-212: chặn hay nhận — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_46/HKG_TVT_46__buoc3-thong-bao.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_46 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_47 — Đuôi viết hoa `.PDF` → ghi nhận nhận như `.pdf`
- Priority: P2
- Thực tế: Đuôi .PDF: dialog «», toast «»; dòng ở lưới: [QA-AUTOTEST TVT_47 2[số điện thoại] HOA.PDF 15/10/2026 18:16 100 KB] (tên giữ «.PDF» = true). [PENDING Q-HKG-212: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_47/HKG_TVT_47__buoc3-thong-bao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_47 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_49 — Tệp 0 byte → ghi nhận chặn / nhận, chữ báo
- Priority: P2
- Thực tế: Tệp 0 byte: dialog «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_49 2[số điện thoại] Rỗng .pdf 0.0 KB Kích thước tệp quá nhỏ», toast «»; dòng ở lưới: [không có]. [PENDING Q-HKG-212: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_49/HKG_TVT_49__buoc3-thong-bao.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_49 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_52 — Tên tệp tiếng Việt có dấu đầy đủ → lưới hiện đúng tên, tải xuống về đúng tên
- Priority: P2
- Thực tế: Lưới «QA-AUTOTEST TVT_52 2[số điện thoại] Biên bản họp đợt 2 — Ủy ban.pdf 15/10/2026 18:20 100 KB» (đúng từng ký tự = true); tải về «QA-AUTOTEST TVT_52 2[số điện thoại] Biên bản họp đợt 2 — Ủy ban.pdf» (đúng tên = true), 102400 B, mở được PDF (%PDF) = true.
- Bằng chứng: evidence/HKG_TVT_52/HKG_TVT_52__buoc1-luoi.png · evidence/HKG_TVT_52/HKG_TVT_52__buoc2-sau-tai-xuong.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_52 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_53 — Tên tệp 255 ký tự → ghi nhận tải lên được, lưới cắt «…» kèm tooltip, không vỡ cột
- Priority: P3
- Thực tế: Tên 255 ký tự: dialog «», toast «»; tạo được = true; độ dài tên hiện ở lưới ≈ 255; tooltip title dài 255; cuộn ngang trang = false. [PENDING Q-HKG-213: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_53/HKG_TVT_53__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_53 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_55 — Hủy khi đang tải tệp 10MB → ghi nhận tệp có xuất hiện không, không có tệp hỏng ở lưới
- Priority: P3
- Thực tế: đã bấm nút hủy trên dòng tệp; dialog «»; dòng ở lưới: [không có]; dòng hỏng (0 byte) = 0.
- Bằng chứng: evidence/HKG_TVT_55/HKG_TVT_55__buoc2-sau-huy.png · evidence/HKG_TVT_55/HKG_TVT_55__buoc3-luoi.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_55 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_56 — Kéo thả tệp từ máy vào lưới → ghi nhận có hỗ trợ; có thì tệp lên đúng thư mục đang mở
- Priority: P3
- Thực tế: Sau drop mô phỏng: [QA-AUTOTEST TVT_56 2[số điện thoại] Kéo thả.pdf 15/10/2026 18:27 100 KB]; dialog «».
- Bằng chứng: evidence/HKG_TVT_56/HKG_TVT_56__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_56 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_58 — Chọn 2 tệp → «Tải xuống» → ghi nhận một tệp nén hay hai tệp; đủ nội dung
- Priority: P2
- Thực tế: Số tải về = 1: «files_20261015112953.zip» 153924 B (zip); trong zip: [QA-AUTOTEST TVT_58 2[số điện thoại] A.pdf | QA-AUTOTEST TVT_58 2[số điện thoại] B.docx]. [PENDING Q-HKG-215: tệp nén hay hai tệp — chép].
- Bằng chứng: evidence/HKG_TVT_58/HKG_TVT_58__buoc2-sau-tai-xuong.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_58 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_60 — Nhấp đúp một tệp → ghi nhận mở xem trước, tải về hay không làm gì
- Priority: P3
- Thực tế: Nhấp đúp tệp: số tab 1→1; popup «PDF QA-AUTOTEST TVT_60 2[số điện thoại] Xem.pdf»; tải về = không; quay về lưới thấy lại tệp = true. [PENDING Q-HKG-215: mở xem trước / tải / không làm gì — chép].
- Bằng chứng: evidence/HKG_TVT_60/HKG_TVT_60__buoc2-sau-nhap-dup.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_60 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_61 — «Chi tiết» khi chọn 1 tệp và khi không chọn dòng → ghi nhận trường hiển thị; cột «Mô tả» nhập ở đâu
- Priority: P2
- Thực tế: Chi tiết tệp: «QA-AUTOTEST TVT_61 2[số điện thoại] Chi tiết.pdf Kiểu File Kích thước 100 KB Vị trí Thư viện văn bản\Thư viện cá nhân\Tài liệu của tôi\QA-AUTOTEST TVT_41 2[số điện thoại] TM-A\QA-AUTOTEST TVT_41 2[số điện thoại] TM-B\QA-AUTOTEST TVT» (kích thước ≈ 100 KB = true). Không chọn dòng: nút «Chi tiết» bấm được, popup «QA-AUTOTEST TVT_61 2[số điện thoại] Chi tiết.pdf Kiểu File Kích thước 100 KB Vị trí Thư viện văn bản\Thư viện cá nhân\Tài liệu của tôi\QA-AUTOTEST TVT_41 2[số điện thoại] TM-A\QA-AUTOTEST TVT_41 2[số điện thoại] TM-B\QA-AUTOTEST TVT». Cột «Mô tả»: nhập ở đâu — [PENDING Q-HKG-215: chỉ chép]. Chính tả: nguyên văn ở trên cho QA soát.
- Bằng chứng: evidence/HKG_TVT_61/HKG_TVT_61__buoc2-chi-tiet-tep.png · evidence/HKG_TVT_61/HKG_TVT_61__buoc3-chi-tiet-khong-chon.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_61 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_64 — Đổi tên để trống → không đổi; chép chữ báo
- Priority: P2
- Thực tế: Thông báo = «Đổi tên Tên tệp hoặc thư mục không được để trống. Lưu Tên tệp hoặc thư mục không được để trống.» (chép nguyên văn; chữ khác «Tên tệp hoặc thư mục không được để trống.» không Failed); tệp sau: [QA-AUTOTEST TVT_64 2[số điện thoại] Giữ tên.pdf 15/10/2026 18:39 100 KB].
- Bằng chứng: evidence/HKG_TVT_64/HKG_TVT_64__buoc3-bao-loi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_64 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_67 — Mở «Đổi tên» rồi giữ nguyên tên → lưu → không báo trùng với chính nó, không lỗi
- Priority: P3
- Thực tế: Giữ nguyên tên → lưu: thông báo «»; request ghi: không; lưới sau: 1 dòng [QA-AUTOTEST TVT_67 2[số điện thoại] Nguyên.pdf 15/10/2026 18:42 100 KB].
- Bằng chứng: evidence/HKG_TVT_67/HKG_TVT_67__buoc3-sau-luu.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_67 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_70 — Hộp xác nhận xóa → Hủy → tệp còn
- Priority: P2
- Thực tế: Hộp «Xóa tệp Bạn có chắc chắn muốn xóa tệp này không? CóKhông»; bấm «Không» → hộp đóng; tệp còn = true.
- Bằng chứng: evidence/HKG_TVT_70/HKG_TVT_70__buoc2-hop-xac-nhan.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_70 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_71 — Chọn 2 tệp → «Xóa» → xác nhận → cả 2 mất, tệp không chọn còn
- Priority: P2
- Thực tế: Hộp xác nhận «Xóa nhiều tệp Bạn có chắc chắn muốn xóa 2 tệp này không? CóKhông»; sau xóa còn: [QA-AUTOTEST TVT_71 2[số điện thoại] C.jpg 15/10/2026 18:46 500 KB] (kỳ vọng chỉ …C.jpg).
- Bằng chứng: evidence/HKG_TVT_71/HKG_TVT_71__buoc2-hop-xac-nhan.png · evidence/HKG_TVT_71/HKG_TVT_71__buoc3-sau-xoa.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_71 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_74 — Tab A xóa tệp; tab B chưa làm mới chọn tệp đó → «Tải xuống» / «Đổi tên» → báo lỗi rõ, không tái tạo tệp
- Priority: P3
- Thực tế: Tab B thấy tệp = true; tab A xóa → mất = true. Tab B (chưa làm mới) Tải xuống: không có tệp tải về, thông báo «» (chép — Q-HKG-81); Đổi tên: không có, thông báo «». Sau làm mới tab B còn tệp «Hai tab»/«Hồi sinh» = 0 (có → Failed: thao tác trên tệp đã xóa tạo lại tệp).
- Bằng chứng: evidence/HKG_TVT_74/HKG_TVT_74__buoc2-tab-B.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc3-tab-A.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc4-tai-xuong.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc5-doi-ten.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_74 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_76 — Đứng ở gốc «Thư viện văn bản» tìm `<RUN_ID>` → ghi nhận có ra tệp trong thư mục cấp 2 không (phạm vi tìm)
- Priority: P2
- Thực tế: Tìm «2[số điện thoại]» từ gốc «Thư viện văn bản»: 1 dòng [2[số điện thoại] Sâu.pdf 15/10/2026 18:55] (cột «Đường dẫn» = true); từ «Tài liệu của tôi»: 1 dòng [2[số điện thoại] Sâu.pdf 15/10/2026 18:55]. [PENDING Q-HKG-217: phạm vi tìm sâu — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_76/HKG_TVT_76__buoc2-tim-tu-goc.png · evidence/HKG_TVT_76/HKG_TVT_76__buoc3-tim-tu-ca-nhan.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_76 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_77 — Từ khóa không tồn tại → «Không có kết quả» / «Thử với từ khóa khác»; xóa từ khóa → lưới về như cũ
- Priority: P2
- Thực tế: Trước 0 dòng; tìm «QA-KHONG-TON-TAI-2[số điện thoại]»: «Không có kết quả» = true, «Thử với từ khóa khác» = true, cột «Đường dẫn» = true, 0 dòng; xóa từ khóa → 0 dòng.
- Bằng chứng: evidence/HKG_TVT_77/HKG_TVT_77__buoc2-khong-co-ket-qua.png · evidence/HKG_TVT_77/HKG_TVT_77__buoc3-xoa-tu-khoa.png

### HKG_TVT_78 — Tìm chữ thường / không dấu với tên có dấu → ghi nhận
- Priority: P3
- Thực tế: chữ thường «tvt_78 2[số điện thoại] biên bản họp» → 1 dòng; không dấu «tvt_78 2[số điện thoại] bien ban hop» → 0 dòng. [PENDING Q-HKG-76: chữ thường / không dấu có ra tệp không — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_78/HKG_TVT_78__tim-chữ-thường.png · evidence/HKG_TVT_78/HKG_TVT_78__tim-không-dấu.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_78 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_80 — Từ khóa «*» và «?» → ghi nhận là ký tự đại diện hay chữ thường
- Priority: P3
- Thực tế: «TVT_80 2[số điện thoại] Sao*» → 2 dòng; «TVT_80 2[số điện thoại] Sao?.pdf» → 0 dòng. [PENDING Q-HKG-217: «*» «?» là ký tự đại diện hay chữ thường — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_80/HKG_TVT_80__tim-sao.png · evidence/HKG_TVT_80/HKG_TVT_80__tim-hoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_80 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_81 — Nhấp đúp dòng kết quả tìm kiếm (thư mục / tệp) → ghi nhận đi tới thư mục chứa hay mở tệp
- Priority: P3
- Thực tế: Kết quả tìm «TVT_81 2[số điện thoại]»: 1 dòng. Nhấp đúp thư mục: đường dẫn «», lưới [2[số điện thoại] Kết quả.pdf]. Nhấp đúp tệp: tab 1→1; đường dẫn «»; popup «PDF QA-AUTOTEST TVT_81 2[số điện thoại] Kết quả.pdf». [PENDING Q-HKG-217: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_81/HKG_TVT_81__buoc2-ket-qua.png · evidence/HKG_TVT_81/HKG_TVT_81__buoc2-dup-thu-muc.png · evidence/HKG_TVT_81/HKG_TVT_81__buoc3-dup-tep.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_81 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_82 — «Làm mới» khi đang có từ khóa, và sau khi tab khác tạo thư mục → ghi nhận giữ từ khóa; thư mục mới hiện ra
- Priority: P3
- Thực tế: Làm mới khi có từ khóa: ô tìm = «»; kết quả 1→1 dòng (giữ từ khóa hay về lưới thường — chép, Q-HKG-55). Tab khác tạo «Tab2» (toast «»); sau «Làm mới» ở tab A: dòng «QA-AUTOTEST TVT_82 2[số điện thoại] Tab2 15/10/2026 19:10» (không có → Failed: «Làm mới» không tải dữ liệu mới).
- Bằng chứng: evidence/HKG_TVT_82/HKG_TVT_82__buoc2-lam-moi-co-tu-khoa.png · evidence/HKG_TVT_82/HKG_TVT_82__buoc4-sau-lam-moi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_82 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_84 — chu_tri mở «Thư viện dùng chung» sau khi admin_A đưa tệp vào → ghi nhận thấy tệp ngay hay chỉ sau khi duyệt
- Priority: P2
- Thực tế: Đưa vào chung: thông báo «Thêm tài liệu vào thư viện chung thành công»; admin_A thấy ở «Thư viện dùng chung»: «Chờ duyệt.pdf 15/10/2026 19:12 100 KB»; chu_tri thấy: «không thấy». [PENDING Q-HKG-210/211: chu_tri thấy tệp chưa duyệt không — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_84/HKG_TVT_84__buoc2-sau-dua-vao.png · evidence/HKG_TVT_84/HKG_TVT_84__buoc3-dung-chung-admin.png · evidence/HKG_TVT_84/HKG_TVT_84__buoc3-dung-chung-chu_tri.png
- Dọn: dùng chung: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_84 2[số điện thoại]…» sau dọn · Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_84 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_85 — admin_A chọn tệp vừa đưa vào → «Duyệt» → ghi nhận popup, trạng thái hiển thị, chu_tri thấy tệp sau duyệt
- Priority: P2
- Thực tế: Tệp ở dùng chung: «Duyệt.pdf 15/10/2026 19:17 100 KB». Thanh công cụ khi chọn: [Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu]. Bấm «Duyệt»: popup «», thông báo «»; dòng sau: «Duyệt.pdf 15/10/2026 19:17 100 KB»; chu_tri thấy: «không thấy». [PENDING Q-HKG-210: chỉ chép]; chính tả: nguyên văn ở trên.
- Bằng chứng: evidence/HKG_TVT_85/HKG_TVT_85__buoc2-sau-duyet.png · evidence/HKG_TVT_85/HKG_TVT_85__buoc3-chu_tri.png
- Dọn: dùng chung: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_85 2[số điện thoại]…» sau dọn · Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_85 2[số điện thoại]…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_86 — Tệp đã duyệt → «Hủy duyệt» → ghi nhận trạng thái, tệp còn ở dùng chung không
- Priority: P2
- Thực tế: Sau Duyệt (thông báo «»): «Hủy duyệt.pdf 15/10/2026 19:23 100 KB». «Hủy duyệt»: popup «», thông báo «»; dòng sau: «Hủy duyệt.pdf 15/10/2026 19:23 100 KB»; bản ở Thư viện cá nhân còn = false. [PENDING Q-HKG-210: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_86/HKG_TVT_86__buoc3-sau-huy-duyet.png
- Dọn: CLEANUP_FAILED: page.waitForTimeout: Page crashed
