# Batch report — Recheck 9 link Chuyên mục THCS (STT21-40)

- Bắt đầu: 2026-08-04T10:46:22+07:00
- Cập nhật lần cuối: 2026-08-04T10:56:43+07:00
- Tổng số site trong batch: 20
- Đã chạy xong: 20/20
- Bug ĐÃ FIX (toàn bộ link FIXED/PASS_NO_BUG): 12/20
- Bug VẪN CÒN (≥1 link STILL_BROKEN/OTHER_FAIL): 8/20
- Không có widget (SKIPPED): 0/20

## Site vẫn còn bug

### 21 — ththcshoabinhtl.langson.edu.vn
- Link còn lỗi: 9/9 link trong widget "Chuyên mục" — STILL_BROKEN (404, pattern lặp `tin-tuc-su-kien/tin-tuc-su-kien/*`). Bản dedupe (bỏ 1 segment lặp) PASS 200 cho cả 9 — xác nhận trang đích thật vẫn tồn tại, chỉ href widget bị sinh sai.
- Result file: `qa/playwright-smoke/results_9links/21-ththcshoabinhtl.langson.edu.vn-20260804-104646.json`

### 22 — thcsbacson.langson.edu.vn
- Link còn lỗi: 9/9 link — STILL_BROKEN (404, pattern lặp giống trên). Dedupe PASS 200 cả 9.
- Result file: `qa/playwright-smoke/results_9links/22-thcsbacson.langson.edu.vn-20260804-104708.json`

### 23 — thcslongdong.langson.edu.vn
- Link còn lỗi: 9/9 link — STILL_BROKEN (404, pattern lặp giống trên). Dedupe PASS 200 cả 9.
- Result file: `qa/playwright-smoke/results_9links/23-thcslongdong.langson.edu.vn-20260804-104833.json`

### 24 — thcsbacquynh.langson.edu.vn
- Link còn lỗi: 9/9 link — STILL_BROKEN (404, pattern lặp giống trên). Dedupe PASS 200 cả 9.
- Result file: `qa/playwright-smoke/results_9links/24-thcsbacquynh.langson.edu.vn-20260804-104903.json`

### 30 — thcsnhattien.langson.edu.vn
- Link còn lỗi: 9/9 link — STILL_BROKEN (404, pattern lặp giống trên). Dedupe PASS 200 cả 9.
- Result file: `qa/playwright-smoke/results_9links/30-thcsnhattien.langson.edu.vn-20260804-105139.json`

### 35 — thcsvanquan.langson.edu.vn
- Link còn lỗi: 9/9 link — STILL_BROKEN (404, pattern lặp giống trên). Dedupe PASS 200 cả 9.
- Result file: `qa/playwright-smoke/results_9links/35-thcsvanquan.langson.edu.vn-20260804-105347.json`

### 37 — thcsluongnang.langson.edu.vn (xlsx ghi domain "ththcsluongnang" nhưng Link Portal thực tế trỏ thcsluongnang.langson.edu.vn)
- Link còn lỗi: 9/9 link — STILL_BROKEN (404, pattern lặp giống trên). Dedupe PASS 200 cả 9.
- Result file: `qa/playwright-smoke/results_9links/37-thcsluongnang.langson.edu.vn-20260804-105502.json`

### 38 — thcstrile.langson.edu.vn
- Link còn lỗi: 9/9 link — STILL_BROKEN (404, pattern lặp giống trên). Dedupe PASS 200 cả 9.
- Result file: `qa/playwright-smoke/results_9links/38-thcstrile.langson.edu.vn-20260804-105538.json`

## Site đã fix (chỉ liệt kê gọn)

thcshungvu.langson.edu.vn (STT25), thcstranyen.langson.edu.vn (STT26), ththcstanlapvl.langson.edu.vn (STT27), thcsvulung.langson.edu.vn (STT28), thcsnhathoa.langson.edu.vn (STT29), ththcsvuson.langson.edu.vn (STT31), thcsvule.langson.edu.vn (STT32), thcstantri.langson.edu.vn (STT33), thcsdongy.langson.edu.vn (STT34), thcsyenphuc.langson.edu.vn (STT36), thcstanthanhtd.langson.edu.vn (STT39), thcstandoan.langson.edu.vn (STT40)

Ghi chú: cả 12 site này widget "Chuyên mục" không có link nào mang pattern lặp path (`duplicatePathPattern: false` cho toàn bộ 9 link, HTTP 200) — không rõ đây là site được tạo/deploy sau khi bug đã fix, hay đúng là bug đã được dev sửa cho các site này. Không có trường hợp `status: "FIXED"` thật sự (tức từng có pattern lặp nhưng nay PASS) trong batch này — chỉ có 2 nhóm rõ rệt: toàn bộ 9/9 STILL_BROKEN hoặc toàn bộ 9/9 PASS_NO_BUG, không có site nào lẫn lộn.

## Site không có widget Chuyên mục (SKIPPED)

(không có — toàn bộ 20/20 site đều tìm thấy widget)
