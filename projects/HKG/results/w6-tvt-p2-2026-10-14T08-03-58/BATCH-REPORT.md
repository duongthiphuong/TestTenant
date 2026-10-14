# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-14T08:03:58.780Z → 2026-10-14T08:26:27.319Z

- Run ID: 202610141503 | Môi trường: stag
- Tiến độ: 24 case · PASS 5 · FAIL 1 · BLOCKED 18 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: —

## FAIL
### HKG_TVT_08 — Mặc định khi mở: đứng ở gốc «Thư viện văn bản», lưới đúng 2 dòng «Thư viện cá nhân» · «Thư viện dùng chung», thời gian dạng dd/mm/yyyy HH:mm
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Đường dẫn: (không đọc được); lưới 2 dòng: «Tài liệu quan trọng 30/09/2026 15:13 | Thư mục gốc 30/09/2026 15:13»; thời gian: 30/09/2026 15:13, 30/09/2026 15:13; cây: [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung | Tài liệu quan trọng | Thư mục gốc].
- Bằng chứng: evidence/HKG_TVT_08/HKG_TVT_08__buoc1-goc.png

## BLOCKED
### HKG_TVT_05 — Tài khoản không có quyền Thư viện tài liệu: menu không có mục; mở thẳng URL bị chặn
- Priority: P2 · blockedCause: DATA
- Thực tế: Chưa có tài khoản không có quyền Thư viện tài liệu (đã thử: thu_ky: menu có «Thư viện tài liệu» = true; quan_ly: menu có «Thư viện tài liệu» = true; ho_tro: menu có «Thư viện tài liệu» = true; khach_moi: không đăng nhập/không có alias). YÊU CẦU DEV/BA: cấp 1 tài khoản test không có quyền «Thư viện tài liệu» (Q-HKG-01, Q-HKG-167) — QA không tự tạo được vì không chia quyền được từ phía QA.

### HKG_TVT_11 — Thư mục 2 cấp A › B: nhấp đúp vào A rồi B, đường dẫn hiện đủ cấp; quay lên A bằng đường dẫn / nút lên cấp
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_11 202610141503…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_12 — Thư mục vừa tạo hiện ở cây trái dưới «Thư viện cá nhân» không cần F5; mở rộng / thu gọn nút cây được
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21. Toast: «không mở dialog Thư mục».
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_12 202610141503…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_13 — Thư mục rỗng: lưới không lỗi, chép chữ trạng thái rỗng (đúng chính tả)
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_13 202610141503…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_14 — F5 và Back trình duyệt khi đang ở thư mục con → ghi nhận giữ vị trí hay về gốc / rời màn
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_14 202610141503…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_15 — Bấm tiêu đề cột «Tên tài liệu» / «Thời gian sửa đổi» → ghi nhận có sắp xếp; ghi thứ tự mặc định của 3 tệp
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_15 202610141503…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_16 — Kéo thả tệp sang thư mục khác, chuột phải tệp (Cắt / Sao chép / Dán) → ghi nhận có hỗ trợ; có thì tệp ở đúng thư mục đích
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_16 202610141503…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_18 — Chọn 1 tệp: Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu; chọn thêm tệp thứ 2 → ghi nhận «Đổi tên»
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_18 202610141503…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_19 — Chọn 1 thư mục: ghi nhận bộ nút (Tải xuống, Chia sẻ, Đưa vào thư viện chung có với thư mục không)
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_19 202610141503…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_22 — Mặc định dialog «Thư mục»: ô trống placeholder «Nhập tên thư mục của bạn», nút «Tạo», focus ở ô; Enter trong ô → ghi nhận
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.waitForTimeout: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_24 — Tạo thư mục cấp 2 trong thư mục QA → nằm đúng trong thư mục cha, không hiện ở cấp Thư viện cá nhân
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_26 — Tên thư mục chỉ 3 dấu cách → ghi nhận chặn như trống hay tạo được
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_27 — Tên thư mục có 2 khoảng trắng đầu và cuối → ghi nhận tên lưu có cắt khoảng trắng
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_28 — Tên thư mục có dấu và ký tự đặc biệt «Biên bản #1 (Đợt 2) & ‘ý kiến’» → hiện đúng từng ký tự ở lưới, cây, đường dẫn
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_29 — Tên thư mục chứa «/» (`… A/B`) → không sinh thư mục lồng A › B; ghi nhận chặn / báo
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_30 — Tên thư mục chứa `: * ? " < > |` → ghi nhận chặn / báo, không 5xx
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_32 — Tên thư mục có emoji «Thư mục 📁» → ghi nhận lưu / hiển thị
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

### HKG_TVT_34 — Tên thư mục chỉ khác HOA / thường thư mục đã có → ghi nhận coi là trùng hay khác
- Priority: P3 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.goto: Page crashed
- Dọn: CLEANUP_FAILED: page.goto: Page crashed

## PASS
### HKG_TVT_02 — chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột như admin_A
- Priority: P2
- Thực tế: Menu có mục = true; bấm được = true; URL = /admin/document-library; cây = [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung]; cột = Tên tài liệu, Mô tả, Thời gian sửa đổi; chặn quyền = false.
- Bằng chứng: evidence/HKG_TVT_02/HKG_TVT_02__buoc2-man-hinh.png

### HKG_TVT_07 — Thư viện dùng chung: admin_A, chu_tri, thanh_vien lần lượt mở «Thư viện dùng chung» — ghi nhận ai thấy những gì
- Priority: P2
- Thực tế: Đường dẫn admin_A: (không đọc được). admin_A 2 dòng: [Tài liệu quan trọng 30/09/2026 | Thư mục gốc 30/09/2026 15:13] · chu_tri 2 dòng: [Tài liệu quan trọng 30/09/2026 | Thư mục gốc 30/09/2026 15:13] · thanh_vien 2 dòng: [Tài liệu quan trọng 30/09/2026 | Thư mục gốc 30/09/2026 15:13]. [PENDING Q-HKG-211: so sánh ai thấy gì chỉ chép, không chấm]. Mở được cả ba, không 5xx.
- Bằng chứng: evidence/HKG_TVT_07/HKG_TVT_07__buoc1-admin_A.png · evidence/HKG_TVT_07/HKG_TVT_07__buoc-chu_tri.png · evidence/HKG_TVT_07/HKG_TVT_07__buoc-thanh_vien.png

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
- Thực tế: Nhãn thanh công cụ: [Thư mục mới | Tải lên | Làm mới | Đưa vào thư viện chung | Duyệt | Hủy duyệt | Chia sẻ tài liệu]; cây: [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung | Tài liệu quan trọng | Thư mục gốc]; cột: [Tên tài liệu | Mô tả | Thời gian sửa đổi | Chi tiết]; ô tìm: [Tìm kiếm Thư viện dùng chung]; tooltip: [Thư mục mới | Tải lên | Xóa | Tải xuống | Đổi tên | Làm mới | Đưa vào thư viện chung | Duyệt | Hủy duyệt | Chia sẻ tài liệu | Chi tiết | Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung | Tài liệu quan trọng | Thư mục gốc | Tài liệu quan trọng | Thư mục gốc | Đóng | Duyệt ...]; dialog «Thư mục»: «». Nhãn tiếng Anh mặc định lọt vào: [không thấy] (chép, ghi nhận). Zoom mô phỏng bằng đổi cỡ khung nhìn (80% ≈ 1800px, 200% ≈ 720px): {"80%":{"hscroll":false,"overflowBtn":false},"200%":{"hscroll":false,"overflowBtn":true}}. Chính tả: chép nguyên văn ở trên để QA soát (D-29/D-30), máy không chấm chính tả.
- Bằng chứng: evidence/HKG_TVT_20/HKG_TVT_20__buoc2-100pct.png · evidence/HKG_TVT_20/HKG_TVT_20__buoc3-dialog.png · evidence/HKG_TVT_20/HKG_TVT_20__buoc4-80%.png · evidence/HKG_TVT_20/HKG_TVT_20__buoc4-200%.png
