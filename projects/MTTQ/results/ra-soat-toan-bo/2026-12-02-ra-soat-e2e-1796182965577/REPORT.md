# Báo cáo chạy E2E rà soát MTTQ

| | |
|---|---|
| Thời điểm | 2026-12-02T03:43:01.291Z |
| URL | https://ubmattran-caobang.ddns.net |
| Target dự kiến | https://ubmattran-caobang.ddns.net |
| Commit | 80e2d80 |
| Mark | `QA-AUTOTEST-RASOAT-1796182965577` |
| Tài khoản (alias) | admin, QA-AUTOTEST-ban-tinh, QA-AT-mttq-tinh, QA-AT-hdnd-tinh, QA-AT-ubnd-tinh, QA-AT-songanh, QA-AT-mttq-xa-a, QA-AT-hdnd-xa-a, QA-AT-ubnd-xa-a, QA-AT-viewer-tinh |

## Tổng hợp

PASS 13 · FAIL 0 · BLOCKED 1

## Chi tiết

| ID | Kết quả | Ghi chú |
|---|---|---|
| GATE-E02 | PASS | target dự kiến=https://ubmattran-caobang.ddns.net · thực tế=https://ubmattran-caobang.ddns.net |
| GATE-HTTP | PASS | GET / → 200; GET /admin/Account/Login → 200 |
| GATE-LOGIN | PASS | login OK 10/10: admin=Y, BAN_TINH=Y, MTTQ_TINH=Y, HDND_TINH=Y, UBND_TINH=Y, SO=Y, MTTQ_XA=Y, HDND_XA=Y, UBND_XA=Y, VIEWER=Y |
| GATE-CANARY | PASS | GET /admin/Home status=200 url=https://ubmattran-caobang.ddns.net/admin/Home |
| E2E02-CREATE | PASS | tạo KN-20261202-267E26F1 · holder=Ủy ban MTTQ Việt Nam tỉnh Cao Bằng · step= · status=NEW |
| E2E02-TO-HDND | PASS | KN-20261202-267E26F1 → HĐND tỉnh Cao Bằng /  / CLASSIFIED_MTTQ · path=3 |
| E2E02-TO-UBND | PASS | KN-20261202-267E26F1 → UBND tỉnh Cao Bằng /  |
| E2E02-TO-SO | PASS | KN-20261202-267E26F1 → Sở Nông nghiệp và Môi trường /  |
| E2E02-SO-ACTIONS | PASS | actions tại sở: Quay lại UBND giao việc / Gửi đánh giá |
| E2E02-AFTER-SO | PASS | Gửi đánh giá → UBND tỉnh Cao Bằng /  / WAITING_EVALUATION · HTTP 200 |
| E2E02-UBND-EVAL | PASS | UBND actions: Không đạt / Đạt |
| E2E02-TINH-SUMMARY | BLOCKED | cuối: holder=UBND tỉnh Cao Bằng · step= · status=WAITING_EVALUATION (chưa bắt buộc tới công khai nếu thiếu nút) |
| E2E06-HUY | PASS | form Cancel HTTP 200 → status=CANCELLED holder=Ủy ban MTTQ Việt Nam tỉnh Cao Bằng (D-32) |
| CLEANUP | PASS | soft-delete 2/2 · KN-20261202-267E26F1:Y, KN-20261202-54A5C4CB:Y |
