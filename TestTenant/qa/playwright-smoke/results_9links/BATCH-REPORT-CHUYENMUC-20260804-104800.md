# Batch report — Recheck 9 link Chuyên mục THCS

- Bắt đầu: 2026-08-04T10:48:00
- Cập nhật lần cuối: 2026-08-04T11:01:59
- Tổng số site trong batch: 20
- Đã chạy xong: 20/20
- Bug ĐÃ FIX (toàn bộ link FIXED/PASS_NO_BUG): 4/20
- Bug VẪN CÒN (≥1 link STILL_BROKEN/OTHER_FAIL): 15/20
- Không có widget (SKIPPED): 1/20

## Site vẫn còn bug

### 1 — ththcsquocvietph2.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN (pattern lặp `/tin-tuc-su-kien/tin-tuc-su-kien/...` → 404, bản dedup PASS)
- Result file: `qa/playwright-smoke/results_9links/1-ththcsquocvietph2.langson.edu.vn-20260804-104850.json`

### 2 — thcsthatkhe.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/2-thcsthatkhe.langson.edu.vn-20260804-104916.json`

### 3 — thcschilang.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/3-thcschilang.langson.edu.vn-20260804-105005.json`

### 4 — thcsdaidong.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/4-thcsdaidong.langson.edu.vn-20260804-105057.json`

### 5 — thcstantien.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/5-thcstantien.langson.edu.vn-20260804-105140.json`

### 7 — thcsdetham.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/7-thcsdetham.langson.edu.vn-20260804-105253.json`

### 9 — ththcsquockhanh.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/9-ththcsquockhanh.langson.edu.vn-20260804-105405.json`

### 10 — thcstohieu.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/10-thcstohieu.langson.edu.vn-20260804-105507.json`

### 11 — ththcshoangvanthubg.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/11-ththcshoangvanthubg.langson.edu.vn-20260804-105552.json`

### 12 — thcstanvan.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/12-thcstanvan.langson.edu.vn-20260804-105635.json`

### 14 — thcshoatham.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/14-thcshoatham.langson.edu.vn-20260804-105743.json`

### 15 — thcshoathamph1.langson.edu.vn
- Link còn lỗi: 9/9 OTHER_FAIL — 404 nhưng KHÔNG có pattern lặp path (khác bug widget "Chuyên mục", có thể do nội dung mục tin-tuc-su-kien/* chưa được tạo trên site này)
- Result file: `qa/playwright-smoke/results_9links/15-thcshoathamph1.langson.edu.vn-20260804-105824.json`

### 16 — thcsthienhoa.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/16-thcsthienhoa.langson.edu.vn-20260804-105901.json`

### 17 — thcsyenlo.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/17-thcsyenlo.langson.edu.vn-20260804-110000.json`

### 19 — ththcsquangtrung.langson.edu.vn
- Link còn lỗi: 9/9 STILL_BROKEN
- Result file: `qa/playwright-smoke/results_9links/19-ththcsquangtrung.langson.edu.vn-20260804-110116.json`

## Site đã fix (chỉ liệt kê gọn)

thcstantienph1.langson.edu.vn (STT6), ththcsquockhanhph1.langson.edu.vn (STT8), ththcshongphongph1.langson.edu.vn (STT13), thcsthienlong.langson.edu.vn (STT20)

## Site không có widget Chuyên mục (SKIPPED)

thcsthptthienthuat.langson.edu.vn (STT18 — site liên cấp THCS&THPT, không tìm thấy widget "Chuyên mục" trên trang chủ, có thể do render theme thpt-body thay vì thcs-body)

## Ghi chú tổng hợp

- Bug lặp path (`{segment}/{segment}/...`) trong widget "Chuyên mục" **VẪN CÒN trên đa số site** (15/20, chiếm 75%) — dev CHƯA fix trên diện rộng. Toàn bộ 15 site này có cùng 1 pattern: cả 9 link đều 404 do path bị lặp `tin-tuc-su-kien/tin-tuc-su-kien/...`, và bản URL đã bỏ lặp (dedup) đều PASS (HTTP 200) — xác nhận trang đích thật tồn tại, chỉ là href widget sinh sai.
- 4 site (STT6, 8, 13, 20 — đều là "Phân hiệu" hoặc site tách nhánh) không có bug này (href đã đúng ngay từ đầu, không lặp path) — có thể các site này được khởi tạo/deploy sau nên đã dùng code đã fix, hoặc cấu hình khác.
- 1 site (STT15, thcshoathamph1) có lỗi 404 khác — không phải bug lặp path, cần dev kiểm tra riêng (có thể do nội dung mục tin-tuc-su-kien chưa được tạo).
- 1 site (STT18) không có widget "Chuyên mục" ở trang chủ — render theme khác (THCS&THPT liên cấp), nên KHÔNG áp dụng được recheck này.
