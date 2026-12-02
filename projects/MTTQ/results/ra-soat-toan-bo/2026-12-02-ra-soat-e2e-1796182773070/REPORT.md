# Báo cáo chạy E2E rà soát MTTQ

| | |
|---|---|
| Thời điểm | 2026-12-02T03:40:13.347Z |
| URL | https://ubmattran-caobang.ddns.net |
| Target dự kiến | https://ubmattran-caobang.ddns.net |
| Commit | 80e2d80 |
| Mark | `QA-AUTOTEST-RASOAT-1796182773070` |
| Tài khoản (alias) | admin, QA-AUTOTEST-ban-tinh, QA-AT-mttq-tinh, QA-AT-hdnd-tinh, QA-AT-ubnd-tinh, QA-AT-songanh, QA-AT-mttq-xa-a, QA-AT-hdnd-xa-a, QA-AT-ubnd-xa-a, QA-AT-viewer-tinh |

## Tổng hợp

PASS 10 · FAIL 2 · BLOCKED 7

## Chi tiết

| ID | Kết quả | Ghi chú |
|---|---|---|
| GATE-E02 | PASS | target dự kiến=https://ubmattran-caobang.ddns.net · thực tế=https://ubmattran-caobang.ddns.net |
| GATE-HTTP | PASS | GET / → 200; GET /admin/Account/Login → 200 |
| GATE-LOGIN | BLOCKED | login OK 5/10: admin=Y, BAN_TINH=Y, MTTQ_TINH=N, HDND_TINH=N, UBND_TINH=N, SO=Y, MTTQ_XA=N, HDND_XA=Y, UBND_XA=Y, VIEWER=N |
| GATE-CANARY | PASS | GET /admin/Home status=200 url=https://ubmattran-caobang.ddns.net/admin/Home |
| E2E01-PUB-HOME | PASS | mở / · url=https://ubmattran-caobang.ddns.net/ · len=14730 |
| E2E01-PUB-TIN | PASS | mở /tin-tuc · url=https://ubmattran-caobang.ddns.net/tin-tuc · len=2975 |
| E2E01-PUB-HD | PASS | mở /huong-dan · url=https://ubmattran-caobang.ddns.net/huong-dan · len=2401 |
| E2E01-PUB-TRACUU | PASS | mở /tra-cuu · url=https://ubmattran-caobang.ddns.net/tra-cuu · len=751 |
| E2E01-PUB-GUI | PASS | mở /gui-phan-anh · url=https://ubmattran-caobang.ddns.net/gui-phan-anh · len=1561 |
| E2E01-GUI-SUBMIT | BLOCKED | CAPTCHA/mã xác minh chặn automation gửi (Q-MTTQ-118) — không vượt CAPTCHA |
| E2E01-TRACUU | BLOCKED | Chưa có mã KN từ bước gửi — bỏ qua tra cứu mã mới |
| E2E02-TINH | BLOCKED | Thiếu phiên MTTQ/HĐND/UBND tỉnh |
| E2E03-XA | BLOCKED | Thiếu phiên MTTQ xã |
| E2E04 | BLOCKED | Thiếu MTTQ/HĐND tỉnh |
| E2E06-HUY | FAIL | hủy Hủy tiếp nhận → status=NEW · HTTP 403 (D-32: không tiếp nhận lại) |
| E2E09-PQ-PORTAL | FAIL | admin:Home=Y/Pet=Y · BAN_TINH:Home=Y/Pet=Y · MTTQ_TINH:Home=N/Pet=N · HDND_TINH:Home=N/Pet=N · UBND_TINH:Home=N/Pet=N · SO:Home=Y/Pet=Y · MTTQ_XA:Home=N/Pet=N · HDND_XA:Home=Y/Pet= |
| E2E10-WFCFG-READ | PASS | GET WorkflowConfig status=200 · có QT=true · (chỉ đọc, không sửa) |
| E2E-MOBILE | BLOCKED | MuMu/ADB chưa có device sẵn sàng · output=List of devices attached — cần mở instance emulator rồi chạy lại mobile |
| CLEANUP | PASS | soft-delete 1/1 · KN-20261202-D233D73A:Y |
