# ENV-GATE-FAILED — monkey MTTQ lượt 2

## Dấu vân tay môi trường
| | |
|---|---|
| URL dự kiến | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-11-03 ~16:52 ICT |
| Việc | Chạy lại `_run-monkey-cases.mjs` (LN_243…248), Ban = `QA-AUTOTEST-ban-tinh` (STT 18) |

## Đã thử
1. `node _run-monkey-cases.mjs` → seed CreateManual: `ConnectTimeoutError` host `:443` (10s)
2. `fetch` homepage timeout 30s → fail
3. `Test-NetConnection` port 443 → **TCP failed**; Ping TimedOut; DNS resolve được `138.91.36.38`

## Kết luận
**Không chạy được batch monkey.** Cổng môi trường KHÔNG ĐẠT — không chấm PASS/FAIL sản phẩm.

## Đã chuẩn bị sẵn (chưa chạy)
- Script: Ban tỉnh thay Ban xã; assertion không tin HTTP 200 khi redirect AccessDenied/Login; soft-delete fallback
- Run folder: `results/lang-nghe-rft/2026-11-03-monkey-cases-2/`

## Đề xuất
Khi UAT lên lại: `node projects/MTTQ/testcases/_run-monkey-cases.mjs`
