# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-19T06:00:00.995Z → 2026-10-19T06:03:39.976Z

- Run ID: 202610191300 | Môi trường: stag
- Tiến độ: 10 case · PASS 8 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_36 — Bấm «Tạo» 2 lần thật nhanh → chỉ 1 thư mục
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Lưới sau «Làm mới»: 2 dòng «QA-AUTOTEST TVT_36 202610191300 TM». Request ghi (POST) = 5: 200 {"cwd":null,"files":[{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f ; 200 {"cwd":null,"files":[{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f9-9abe1f6f4d07 ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f9-9abe1f6f4d07 ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f9-9abe1f6f4d07.
- Bằng chứng: evidence/HKG_TVT_36/HKG_TVT_36__buoc2-sau-dbl-click.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_36 202610191300…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_41 — Tải lên khi đang ở thư mục cấp 2 → tệp ở đúng thư mục cấp 2, không ở thư mục cha
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Trong TM-B: «QA-AUTOTEST TVT_41 202610191300 Cấp 2.pdf 19/10/2026 13:01 100 KB» (thời gian ≈ hiện tại = true); TM-A: 1 dòng [Cấp 2.pdf] (chỉ TM-B, không tệp = false). Dialog tải: «».
- Bằng chứng: evidence/HKG_TVT_41/HKG_TVT_41__buoc3-trong-TM-B.png · evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_41 202610191300…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_10 — Bấm mục «Thư viện cá nhân» ở cây trái → ghi nhận có điều hướng không (khảo sát: không đổi đường dẫn)
- Priority: P2
- Thực tế: bấm «Thư viện cá nhân» (được): đường dẫn = (không đọc được); lưới = 2 dòng · bấm «Thư viện dùng chung» (được): đường dẫn = (không đọc được); lưới = 2 dòng · bấm «Thư viện văn bản» (được): đường dẫn = (không đọc được); lưới = 2 dòng. [PENDING Q-HKG-216: có điều hướng không — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_10/HKG_TVT_10__buoc-Thư-viện-cá-nhân.png · evidence/HKG_TVT_10/HKG_TVT_10__buoc-Thư-viện-dùng-chung.png · evidence/HKG_TVT_10/HKG_TVT_10__buoc-Thư-viện-văn-bản.png

### HKG_TVT_17 — Không chọn dòng: thanh công cụ có đúng 8 nút Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu · Chi tiết
- Priority: P2
- Thực tế: Thanh công cụ trong «Thư viện cá nhân» (không chọn dòng): [Thư mục mới(mờ) · Tải lên(mờ) · Làm mới · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)]. Thiếu so với TC 8 nút: [Chi tiết]; dư: [không]. (Spec mismatch — TC cho phép khác ở Thư viện cá nhân, không Failed; ghi cho QA: «Chi tiết» không phải nút thanh công cụ ở bản build này, mở được qua menu chuột phải / popup.)
- Bằng chứng: evidence/HKG_TVT_17/HKG_TVT_17__buoc2-thanh-cong-cu.png

### HKG_TVT_20 — Chính tả và tiếng Việt mọi nhãn (thanh công cụ, cây, cột, dialog, tooltip); zoom 80% / 200% không vỡ
- Priority: P3
- Thực tế: Nhãn thanh công cụ: [Thư mục mới | Tải lên | Làm mới | Đưa vào thư viện chung | Duyệt | Hủy duyệt | Chia sẻ tài liệu]; cây: [Thư viện văn bản | Thư viện cá nhân | Tài liệu quan trọng của tôi | Tài liệu của tôi | Tài liệu cần duyệt | Tài liệu được chia sẻ | Thư viện dùng chung]; cột: [Tên tài liệu | Mô tả | Thời gian sửa đổi | Chi tiết]; ô tìm: [Tìm kiếm Thư viện cá nhân]; tooltip: [Thư mục mới | Tải lên | Xóa | Tải xuống | Đổi tên | Làm mới | Đưa vào thư viện chung | Duyệt | Hủy duyệt | Chia sẻ tài liệu | Chi tiết | Thư viện văn bản | Thư viện cá nhân | Tài liệu quan trọng của tôi | Tài liệu của tôi | Tài liệu cần duyệt | Tài liệu được chia sẻ | Thư viện dùng chung | Tài liệu cần duyệt | Tài liệu của tôi | Tài liệu được chia sẻ | Tài liệu quan trọng của tôi | Đóng | Duyệt ...]; dialog «Thư mục»: «». Nhãn tiếng Anh mặc định lọt vào: [không thấy] (chép, ghi nhận). Zoom mô phỏng bằng đổi cỡ khung nhìn (80% ≈ 1800px, 200% ≈ 720px): {"80%":{"hscroll":false,"overflowBtn":false},"200%":{"hscroll":false,"overflowBtn":true}}. Chính tả: chép nguyên văn ở trên để QA soát (D-29/D-30), máy không chấm chính tả.
- Bằng chứng: evidence/HKG_TVT_20/HKG_TVT_20__buoc2-100pct.png · evidence/HKG_TVT_20/HKG_TVT_20__buoc3-dialog.png · evidence/HKG_TVT_20/HKG_TVT_20__buoc4-80%.png · evidence/HKG_TVT_20/HKG_TVT_20__buoc4-200%.png

### HKG_TVT_35 — Dán tên thư mục 300 ký tự → ghi số ký tự ô nhận và tên lưu được; lưới / cây không vỡ (300 là mẫu, không phải ngưỡng)
- Priority: P3
- Thực tế: maxlength = null; ô nhận 300/300 ký tự; toast «», dialog «»; tạo được = true; độ dài tên hiển thị ở lưới ≈ 300. [PENDING Q-HKG-213: chỉ chép]. Lưới/cây không vỡ (không 5xx).
- Bằng chứng: evidence/HKG_TVT_35/HKG_TVT_35__buoc3-sau-tao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_35 202610191300…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_37 — Nhập dở tên thư mục → Esc / X / bấm ra ngoài dialog → ghi nhận đóng hay giữ; không tạo thư mục
- Priority: P3
- Thực tế: Esc: dialog đóng; bấm ngoài: (không cần); X: (không cần); dòng «QA-AUTOTEST TVT_37 202610191300 TM» ở lưới = 0 (có → Failed: đóng dialog mà vẫn tạo). [PENDING Q-HKG-68: đóng hay giữ — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_37/HKG_TVT_37__buoc3-sau-dong.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_37 202610191300…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_39 — Tải lên tại gốc «Thư viện văn bản» → «Đã hủy tải lên tệp», không có request tải lên, không có tệp mới — ghi nhận chữ thông báo
- Priority: P2
- Thực tế: Thông báo = «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_39 202610191300 Gốc .pdf 0.1 MB Đã hủy tải lên tệp»; request tải lên 2xx = 0; lưới gốc 2→2; tìm «TVT_39 202610191300» ở thư viện cá nhân: 0 dòng, «Không có kết quả» = true. [PENDING Q-HKG-216: chữ thông báo — chép].
- Bằng chứng: evidence/HKG_TVT_39/HKG_TVT_39__buoc2-thong-bao.png · evidence/HKG_TVT_39/HKG_TVT_39__buoc3-tim-trong-ca-nhan.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_39 202610191300…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_43 — Đuôi mp4, mp3 (có trong `accept`) → tải lên được
- Priority: P2
- Thực tế: mp4: «QA-AUTOTEST TVT_43 202610191300 Video.mp4 19/10/2026 13:02 3 KB» (dialog «»); mp3: «QA-AUTOTEST TVT_43 202610191300 Âm thanh.mp3 19/10/2026 13:02 3 KB» (dialog «»). (Không có fixture mp4/mp3 trong shared/ — dùng tệp tổng hợp tối thiểu đúng chữ ký, K-02; chỉ kiểm cổng đuôi.)
- Bằng chứng: evidence/HKG_TVT_43/HKG_TVT_43__buoc3-luoi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_43 202610191300…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_46 — Đuôi ngoài `accept` nhưng không nguy hiểm (`.csv`) → ghi nhận chặn hay nhận
- Priority: P2
- Thực tế: .csv: dialog «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_46 202610191300 Bảng .csv 1.0 KB Loại tệp không được phép», toast «»; có dòng .csv ở lưới = false; request tải lên: không. [PENDING Q-HKG-212: chặn hay nhận — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_46/HKG_TVT_46__buoc3-thong-bao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_46 202610191300…» sau dọn (đọc lại bằng duyệt lưới)
