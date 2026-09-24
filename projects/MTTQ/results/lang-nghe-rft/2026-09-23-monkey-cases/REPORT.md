# LN_243…248 (Monkey MK-01…06) — 2026-09-23-monkey-cases

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-23T08:30:30.820Z |
| HS seed | `KN-20260923-0FD0DD79` · Xã Đình Phong |
| Mark | `QA-AUTOTEST-MONKEY-1790152230820` |
| Checklist | `testcase_lang-nghe_20260916_monkey.xlsx` · `tc-data/bo-sung-monkey.js` |

**PASS 5 · FAIL 0 · BLOCKED 1**

| ID | Alias | Kết quả | Ghi chú |
|---|---|---|---|
| LN_243 | MK-01 | **PASS** | Tra cứu 5 payload — không 500/stack (empty, invalid, long, script, emoji). (MK-01) |
| LN_244 | MK-02 | **PASS** | Tin tức ?Search= rỗng — trang render OK (len=3042). (MK-02) |
| LN_245 | MK-03 | **PASS** | Ban mở được HS KN-20260923-0FD0DD79 thuộc Xã Đình Phong. (MK-03) |
| LN_246 | MK-04 | **PASS** | Ban và MTTQ cùng thấy HS qua API/detail. (MK-04) |
| LN_247 | MK-05 | **PASS** | Form dân login: có ward UI + CAPTCHA — ghi nhận chặn automation gửi (chưa bấm Gửi). (MK-05) |
| LN_248 | MK-06 | **BLOCKED** | Chỉ click được 0 control an toàn — UI có thể ít tab hơn kỳ vọng. (MK-06) |

- Cleanup: đã xóa `KN-20260923-0FD0DD79` · verified list thường không còn (stillInActive=false)
- Sweep: không còn leftover MARK