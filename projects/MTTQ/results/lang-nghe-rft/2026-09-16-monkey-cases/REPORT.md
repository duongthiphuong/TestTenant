# LN_243…248 (Monkey MK-01…06) — 2026-09-16-monkey-cases

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-16T07:08:53.442Z |
| HS seed | `KN-20260916-8DCD54AE` · Xã Đình Phong |
| Mark | `QA-AUTOTEST-MONKEY-1789542533442` |
| Checklist | `testcase_lang-nghe_20260916_monkey.xlsx` · `tc-data/bo-sung-monkey.js` |

**PASS 4 · FAIL 2 · BLOCKED 0**

| ID | Alias | Kết quả | Ghi chú |
|---|---|---|---|
| LN_243 | MK-01 | **PASS** | Tra cứu 5 payload — không 500/stack (empty, invalid, long, script, emoji). (MK-01) |
| LN_244 | MK-02 | **PASS** | Tin tức ?Search= rỗng — trang render OK (len=2961). (MK-02) |
| LN_245 | MK-03 | **FAIL** | Ban KHÔNG mở được HS KN-20260916-8DCD54AE (Xã Đình Phong) — url=/admin/Error?httpStatusCode=404. Khớp L-24. (MK-03) |
| LN_246 | MK-04 | **FAIL** | Ban API/detail lệch MTTQ: ban detail=404 total=0; mttq detail=200 total=1. L-22/L-24. (MK-04) |
| LN_247 | MK-05 | **PASS** | Form dân login: có ward UI + CAPTCHA — ghi nhận chặn automation gửi (chưa bấm Gửi). (MK-05) |
| LN_248 | MK-06 | **PASS** | Deep read-only MTTQ: 8 click an toàn (Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết), không crash. (MK-06) |

- Cleanup: đã xóa `KN-20260916-8DCD54AE`