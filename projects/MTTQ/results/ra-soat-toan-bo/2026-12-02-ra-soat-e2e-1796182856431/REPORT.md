# Báo cáo chạy E2E rà soát MTTQ

| | |
|---|---|
| Thời điểm | 2026-12-02T03:41:02.321Z |
| URL | https://ubmattran-caobang.ddns.net |
| Target dự kiến | https://ubmattran-caobang.ddns.net |
| Commit | 80e2d80 |
| Mark | `QA-AUTOTEST-RASOAT-1796182856431` |
| Tài khoản (alias) | admin, QA-AUTOTEST-ban-tinh, QA-AT-mttq-tinh, QA-AT-hdnd-tinh, QA-AT-ubnd-tinh, QA-AT-songanh, QA-AT-mttq-xa-a, QA-AT-hdnd-xa-a, QA-AT-ubnd-xa-a, QA-AT-viewer-tinh |

## Tổng hợp

PASS 4 · FAIL 2 · BLOCKED 4

## Chi tiết

| ID | Kết quả | Ghi chú |
|---|---|---|
| GATE-E02 | PASS | target dự kiến=https://ubmattran-caobang.ddns.net · thực tế=https://ubmattran-caobang.ddns.net |
| GATE-HTTP | PASS | GET / → 200; GET /admin/Account/Login → 200 |
| GATE-LOGIN | BLOCKED | login OK 2/10: admin=Y, BAN_TINH=Y, MTTQ_TINH=N, HDND_TINH=N, UBND_TINH=N, SO=N, MTTQ_XA=N, HDND_XA=N, UBND_XA=N, VIEWER=N |
| GATE-CANARY | PASS | GET /admin/Home status=200 url=https://ubmattran-caobang.ddns.net/admin/Home |
| E2E02-TINH | BLOCKED | Thiếu phiên MTTQ/HĐND/UBND tỉnh |
| E2E03-XA | BLOCKED | Thiếu phiên MTTQ xã |
| E2E04 | BLOCKED | Thiếu MTTQ/HĐND tỉnh |
| E2E06-HUY | FAIL | hủy Hủy tiếp nhận → status=NEW · HTTP 403 (D-32: không tiếp nhận lại) |
| E2E09-PQ-PORTAL | FAIL | admin:Home=Y/Pet=Y · BAN_TINH:Home=Y/Pet=Y · MTTQ_TINH:Home=N/Pet=N · HDND_TINH:Home=N/Pet=N · UBND_TINH:Home=N/Pet=N · SO:Home=N/Pet=N · MTTQ_XA:Home=N/Pet=N · HDND_XA:Home=N/Pet= |
| CLEANUP | PASS | soft-delete 1/1 · KN-20261202-8A7DF357:Y |
