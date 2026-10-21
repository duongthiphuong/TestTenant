# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-21T09:12:37.785Z → 2026-10-21T09:17:31.976Z

- Run ID: 202610211612 | Môi trường: stag
- Tiến độ: 10 case · PASS 7 · FAIL 2 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_16 — Kéo thả tệp sang thư mục khác, chuột phải tệp (Cắt / Sao chép / Dán) → ghi nhận có hỗ trợ; có thì tệp ở đúng thư mục đích
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Kéo thả (đã kéo bằng chuột): «Di chuyển.pdf» vẫn ở TM-A. Menu chuột phải tệp = [Mở | Cắt | Sao chép | Xóa | Tải xuống | Đổi tên | Chi tiết]; menu chuột phải thư mục = [Mở | Cắt | Sao chép | Dán | Xóa | Đổi tên | Chi tiết]; Cắt = true, Dán = true. Trong TM-B sau thao tác: [Cắt dán.pdf 21/10/2026]; «Cắt dán.pdf» ở TM-B. [PENDING Q-HKG-219: kéo thả / Cắt-Dán có hỗ trợ không — chép].
- Bằng chứng: evidence/HKG_TVT_16/HKG_TVT_16__buoc2-sau-keo-tha.png · evidence/HKG_TVT_16/HKG_TVT_16__buoc3-sau-dan.png · evidence/HKG_TVT_16/HKG_TVT_16__buoc4-trong-TM-B.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_16 202610211612…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_41 — Tải lên khi đang ở thư mục cấp 2 → tệp ở đúng thư mục cấp 2, không ở thư mục cha
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Trong TM-B: «QA-AUTOTEST TVT_41 202610211612 Cấp 2.pdf 21/10/2026 16:15 100 KB» (thời gian ≈ hiện tại = true); TM-A: 1 dòng [Cấp 2.pdf] (chỉ TM-B, không tệp = false). Dialog tải: «».
- Bằng chứng: evidence/HKG_TVT_41/HKG_TVT_41__buoc3-trong-TM-B.png · evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_41 202610211612…» sau dọn (đọc lại bằng duyệt lưới)

## BLOCKED
### HKG_TVT_33 — Tạo thư mục trùng tên thư mục đã có cùng cấp → ghi nhận chặn / tự đổi tên / gộp; tệp trong thư mục cũ không mất
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: TOOL: tên thư mục không duy nhất, cần chọn ID: QA-AUTOTEST TVT_33 202610211612 TM
- Bằng chứng: evidence/HKG_TVT_33/HKG_TVT_33__trung-thu-muc.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_33 202610211612…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_17 — Không chọn dòng: thanh công cụ có đúng 8 nút Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu · Chi tiết
- Priority: P2
- Thực tế: Thanh công cụ trong «Thư viện cá nhân» (không chọn dòng): [Thư mục mới(mờ) · Tải lên(mờ) · Làm mới · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)]. Thiếu so với TC 8 nút: [Chi tiết]; dư: [không]. (Spec mismatch — TC cho phép khác ở Thư viện cá nhân, không Failed; ghi cho QA: «Chi tiết» không phải nút thanh công cụ ở bản build này, mở được qua menu chuột phải / popup.)
- Bằng chứng: evidence/HKG_TVT_17/HKG_TVT_17__buoc2-thanh-cong-cu.png

### HKG_TVT_18 — Chọn 1 tệp: Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu; chọn thêm tệp thứ 2 → ghi nhận «Đổi tên»
- Priority: P2
- Thực tế: Chọn 1 tệp: [Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu]. Chọn 2 tệp: [Xóa · Tải xuống · Đưa vào thư viện chung · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu] → «Đổi tên» ẩn (ghi nhận, không chấm). Bỏ chọn: [Xóa · Tải xuống · Đưa vào thư viện chung · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu] (TC kỳ vọng 8 nút có «Chi tiết»; build thật 7 nút — Spec mismatch cho QA).
- Bằng chứng: evidence/HKG_TVT_18/HKG_TVT_18__buoc2-chon-1-tep.png · evidence/HKG_TVT_18/HKG_TVT_18__buoc3-chon-2-tep.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_18 202610211612…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_19 — Chọn 1 thư mục: ghi nhận bộ nút (Tải xuống, Chia sẻ, Đưa vào thư viện chung có với thư mục không)
- Priority: P3
- Thực tế: Chọn 1 thư mục: [Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung(mờ) · Duyệt(mờ) · Hủy duyệt(mờ) · Chia sẻ tài liệu(mờ)]. [PENDING Q-HKG-215: bộ nút khi chọn thư mục — chép, so với chọn tệp (Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu)].
- Bằng chứng: evidence/HKG_TVT_19/HKG_TVT_19__buoc2-chon-thu-muc.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_19 202610211612…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_20 — Chính tả và tiếng Việt mọi nhãn (thanh công cụ, cây, cột, dialog, tooltip); zoom 80% / 200% không vỡ
- Priority: P3
- Thực tế: Nhãn thanh công cụ: [Thư mục mới | Tải lên | Làm mới | Đưa vào thư viện chung | Duyệt | Hủy duyệt | Chia sẻ tài liệu]; cây: [Thư viện văn bản | Thư viện cá nhân | Tài liệu quan trọng của tôi | Tài liệu của tôi | Tài liệu cần duyệt | Tài liệu được chia sẻ | Thư viện dùng chung]; cột: [Tên tài liệu | Mô tả | Thời gian sửa đổi | Chi tiết]; ô tìm: [Tìm kiếm Thư viện cá nhân]; tooltip: [Thư mục mới | Tải lên | Xóa | Tải xuống | Đổi tên | Làm mới | Đưa vào thư viện chung | Duyệt | Hủy duyệt | Chia sẻ tài liệu | Chi tiết | Thư viện văn bản | Thư viện cá nhân | Tài liệu quan trọng của tôi | Tài liệu của tôi | Tài liệu cần duyệt | Tài liệu được chia sẻ | Thư viện dùng chung | Tài liệu cần duyệt | Tài liệu của tôi | Tài liệu được chia sẻ | Tài liệu quan trọng của tôi | Đóng | Duyệt ...]; dialog «Thư mục»: «». Nhãn tiếng Anh mặc định lọt vào: [không thấy] (chép, ghi nhận). Zoom mô phỏng bằng đổi cỡ khung nhìn (80% ≈ 1800px, 200% ≈ 720px): {"80%":{"hscroll":false,"overflowBtn":false},"200%":{"hscroll":false,"overflowBtn":true}}. Chính tả: chép nguyên văn ở trên để QA soát (D-29/D-30), máy không chấm chính tả.
- Bằng chứng: evidence/HKG_TVT_20/HKG_TVT_20__buoc2-100pct.png · evidence/HKG_TVT_20/HKG_TVT_20__buoc3-dialog.png · evidence/HKG_TVT_20/HKG_TVT_20__buoc4-80%.png · evidence/HKG_TVT_20/HKG_TVT_20__buoc4-200%.png

### HKG_TVT_35 — Dán tên thư mục 300 ký tự → ghi số ký tự ô nhận và tên lưu được; lưới / cây không vỡ (300 là mẫu, không phải ngưỡng)
- Priority: P3
- Thực tế: maxlength = null; ô nhận 300/300 ký tự; toast «», dialog «»; tạo được = true; độ dài tên hiển thị ở lưới ≈ 300. [PENDING Q-HKG-213: chỉ chép]. Lưới/cây không vỡ (không 5xx).
- Bằng chứng: evidence/HKG_TVT_35/HKG_TVT_35__buoc3-sau-tao.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_35 202610211612…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_37 — Nhập dở tên thư mục → Esc / X / bấm ra ngoài dialog → ghi nhận đóng hay giữ; không tạo thư mục
- Priority: P3
- Thực tế: Esc: dialog đóng; bấm ngoài: (không cần); X: (không cần); dòng «QA-AUTOTEST TVT_37 202610211612 TM» ở lưới = 0 (có → Failed: đóng dialog mà vẫn tạo). [PENDING Q-HKG-68: đóng hay giữ — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_37/HKG_TVT_37__buoc3-sau-dong.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_37 202610211612…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_39 — Tải lên tại gốc «Thư viện văn bản» → «Đã hủy tải lên tệp», không có request tải lên, không có tệp mới — ghi nhận chữ thông báo
- Priority: P2
- Thực tế: Thông báo = «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_39 202610211612 Gốc .pdf 0.1 MB Đã hủy tải lên tệp»; request tải lên 2xx = 0; lưới gốc 2→2; tìm «TVT_39 202610211612» ở thư viện cá nhân: 0 dòng, «Không có kết quả» = true. [PENDING Q-HKG-216: chữ thông báo — chép].
- Bằng chứng: evidence/HKG_TVT_39/HKG_TVT_39__buoc2-thong-bao.png · evidence/HKG_TVT_39/HKG_TVT_39__buoc3-tim-trong-ca-nhan.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_39 202610211612…» sau dọn (đọc lại bằng duyệt lưới)
