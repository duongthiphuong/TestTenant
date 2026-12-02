# Báo cáo chạy E2E rà soát MTTQ

| | |
|---|---|
| Thời điểm | 2026-12-02T03:42:14.079Z |
| URL | https://ubmattran-caobang.ddns.net |
| Target dự kiến | https://ubmattran-caobang.ddns.net |
| Commit | 80e2d80 |
| Mark | `QA-AUTOTEST-RASOAT-1796182903855` |
| Tài khoản (alias) | admin, QA-AUTOTEST-ban-tinh, QA-AT-mttq-tinh, QA-AT-hdnd-tinh, QA-AT-ubnd-tinh, QA-AT-songanh, QA-AT-mttq-xa-a, QA-AT-hdnd-xa-a, QA-AT-ubnd-xa-a, QA-AT-viewer-tinh |

## Tổng hợp

PASS 18 · FAIL 1 · BLOCKED 2

## Chi tiết

| ID | Kết quả | Ghi chú |
|---|---|---|
| GATE-E02 | PASS | target dự kiến=https://ubmattran-caobang.ddns.net · thực tế=https://ubmattran-caobang.ddns.net |
| GATE-HTTP | PASS | GET / → 200; GET /admin/Account/Login → 200 |
| GATE-LOGIN | PASS | login OK 10/10: admin=Y, BAN_TINH=Y, MTTQ_TINH=Y, HDND_TINH=Y, UBND_TINH=Y, SO=Y, MTTQ_XA=Y, HDND_XA=Y, UBND_XA=Y, VIEWER=Y |
| GATE-CANARY | PASS | GET /admin/Home status=200 url=https://ubmattran-caobang.ddns.net/admin/Home |
| E2E02-CREATE | PASS | tạo KN-20261202-0545D574 · holder=Ủy ban MTTQ Việt Nam tỉnh Cao Bằng · step= · status=NEW |
| E2E02-TO-HDND | PASS | KN-20261202-0545D574 → HĐND tỉnh Cao Bằng /  / CLASSIFIED_MTTQ · path=3 |
| E2E02-TO-UBND | PASS | KN-20261202-0545D574 → UBND tỉnh Cao Bằng /  |
| E2E02-TO-SO | PASS | KN-20261202-0545D574 → Sở Nội vụ /  |
| E2E02-SO-ACTIONS | PASS | actions tại sở: (không có) |
| E2E02-AFTER-SO | BLOCKED | không đi tiếp sau sở: «Sở Nội vụ» hết nút chuyển · actions=[] |
| E2E02-TINH-SUMMARY | BLOCKED | cuối: holder=Sở Nội vụ · step= · status=IN_PROGRESS (chưa bắt buộc tới công khai nếu thiếu nút) |
| E2E03-CREATE | PASS | tạo KN-20261202-256A338A · holder=Ủy ban MTTQ Việt Nam Xã Đình Phong · step= |
| E2E03-TO-HDND | PASS | KN-20261202-256A338A → HĐND Xã Đình Phong /  |
| E2E03-TO-UBND | PASS | KN-20261202-256A338A → UBND Xã Đình Phong /  |
| E2E03-XA-SUMMARY | PASS | cuối: UBND Xã Đình Phong /  / ASSIGNED_UBND |
| E2E04-TRA | PASS | action=Quay lại phân loại MTTQ → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng /  · HTTP 200 |
| E2E04-TW | PASS | action=Trình Trung ương → HĐND tỉnh Cao Bằng /  / CENTRAL_FOLLOWING |
| E2E06-HUY | FAIL | hủy Hủy tiếp nhận → status=NEW · HTTP 403 (D-32: không tiếp nhận lại) |
| E2E09-PQ-PORTAL | PASS | admin:Home=Y/Pet=Y · BAN_TINH:Home=Y/Pet=Y · MTTQ_TINH:Home=Y/Pet=Y · HDND_TINH:Home=Y/Pet=Y · UBND_TINH:Home=Y/Pet=Y · SO:Home=Y/Pet=Y · MTTQ_XA:Home=Y/Pet=Y · HDND_XA:Home=Y/Pet= |
| E2E10-WFCFG-READ | PASS | GET WorkflowConfig status=200 · có QT=true · (chỉ đọc, không sửa) |
| CLEANUP | PASS | soft-delete 5/5 · KN-20261202-0545D574:Y, KN-20261202-256A338A:Y, KN-20261202-88272BFB:Y, KN-20261202-8F483EF0:Y, KN-20261202-437CAB37:Y |
