# Báo cáo chạy E2E rà soát MTTQ

| | |
|---|---|
| Thời điểm | 2026-12-02T03:44:11.436Z |
| URL | https://ubmattran-caobang.ddns.net |
| Target dự kiến | https://ubmattran-caobang.ddns.net |
| Commit | 80e2d80 |
| Mark | `QA-AUTOTEST-RASOAT-1796182988337` |
| Tài khoản (alias) | admin, QA-AUTOTEST-ban-tinh, QA-AT-mttq-tinh, QA-AT-hdnd-tinh, QA-AT-ubnd-tinh, QA-AT-songanh, QA-AT-mttq-xa-a, QA-AT-hdnd-xa-a, QA-AT-ubnd-xa-a, QA-AT-viewer-tinh |

## Tổng hợp

PASS 28 · FAIL 0 · BLOCKED 4

## Chi tiết

| ID | Kết quả | Ghi chú |
|---|---|---|
| GATE-E02 | PASS | target dự kiến=https://ubmattran-caobang.ddns.net · thực tế=https://ubmattran-caobang.ddns.net |
| GATE-HTTP | PASS | GET / → 200; GET /admin/Account/Login → 200 |
| GATE-LOGIN | PASS | login OK 10/10: admin=Y, BAN_TINH=Y, MTTQ_TINH=Y, HDND_TINH=Y, UBND_TINH=Y, SO=Y, MTTQ_XA=Y, HDND_XA=Y, UBND_XA=Y, VIEWER=Y |
| GATE-CANARY | PASS | GET /admin/Home status=200 url=https://ubmattran-caobang.ddns.net/admin/Home |
| E2E01-PUB-HOME | PASS | mở / · url=https://ubmattran-caobang.ddns.net/ · len=14730 |
| E2E01-PUB-TIN | PASS | mở /tin-tuc · url=https://ubmattran-caobang.ddns.net/tin-tuc · len=2975 |
| E2E01-PUB-HD | PASS | mở /huong-dan · url=https://ubmattran-caobang.ddns.net/huong-dan · len=2401 |
| E2E01-PUB-TRACUU | PASS | mở /tra-cuu · url=https://ubmattran-caobang.ddns.net/tra-cuu · len=751 |
| E2E01-PUB-GUI | PASS | mở /gui-phan-anh · url=https://ubmattran-caobang.ddns.net/gui-phan-anh · len=1561 |
| E2E01-GUI-SUBMIT | BLOCKED | CAPTCHA/mã xác minh chặn automation gửi (Q-MTTQ-118) — không vượt CAPTCHA |
| E2E01-TRACUU | BLOCKED | Chưa có mã KN từ bước gửi — bỏ qua tra cứu mã mới |
| E2E02-CREATE | PASS | tạo KN-20261202-2DDB2DD4 · holder=Ủy ban MTTQ Việt Nam tỉnh Cao Bằng · step= · status=NEW |
| E2E02-TO-HDND | PASS | KN-20261202-2DDB2DD4 → HĐND tỉnh Cao Bằng /  / CLASSIFIED_MTTQ · path=3 |
| E2E02-TO-UBND | PASS | KN-20261202-2DDB2DD4 → UBND tỉnh Cao Bằng /  |
| E2E02-TO-SO | PASS | KN-20261202-2DDB2DD4 → Sở Nông nghiệp và Môi trường /  |
| E2E02-SO-ACTIONS | PASS | actions tại sở: Quay lại UBND giao việc / Gửi đánh giá |
| E2E02-AFTER-SO | PASS | Gửi đánh giá → UBND tỉnh Cao Bằng /  / WAITING_EVALUATION · HTTP 200 |
| E2E02-UBND-EVAL | PASS | UBND actions: Không đạt / Đạt |
| E2E02-UBND-DAT | PASS | Đạt → PUBLIC_DONE · HTTP 200 |
| E2E02-CONG-KHAI | BLOCKED | Sau đánh giá không thấy nút công khai · actions=[] |
| E2E02-TINH-SUMMARY | PASS | cuối: holder=Sở Nông nghiệp và Môi trường · step= · status=PUBLIC_DONE (chưa bắt buộc tới công khai nếu thiếu nút) |
| E2E03-CREATE | PASS | tạo KN-20261202-489CE55B · holder=Ủy ban MTTQ Việt Nam Xã Đình Phong · step= |
| E2E03-TO-HDND | PASS | KN-20261202-489CE55B → HĐND Xã Đình Phong /  |
| E2E03-TO-UBND | PASS | KN-20261202-489CE55B → UBND Xã Đình Phong /  |
| E2E03-XA-SUMMARY | PASS | cuối: UBND Xã Đình Phong /  / ASSIGNED_UBND |
| E2E04-TRA | PASS | action=Quay lại phân loại MTTQ → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng /  · HTTP 200 |
| E2E04-TW | PASS | action=Trình Trung ương → HĐND tỉnh Cao Bằng /  / CENTRAL_FOLLOWING |
| E2E06-HUY | PASS | form Cancel HTTP 200 → status=CANCELLED holder=Ủy ban MTTQ Việt Nam tỉnh Cao Bằng (D-32) |
| E2E09-PQ-PORTAL | PASS | admin:Home=Y/Pet=Y · BAN_TINH:Home=Y/Pet=Y · MTTQ_TINH:Home=Y/Pet=Y · HDND_TINH:Home=Y/Pet=Y · UBND_TINH:Home=Y/Pet=Y · SO:Home=Y/Pet=Y · MTTQ_XA:Home=Y/Pet=Y · HDND_XA:Home=Y/Pet= |
| E2E10-WFCFG-READ | PASS | GET WorkflowConfig status=200 · có QT=true · (chỉ đọc, không sửa) |
| E2E-MOBILE | BLOCKED | MuMu/ADB chưa có device sẵn sàng · output=List of devices attached — cần mở instance emulator rồi chạy lại mobile |
| CLEANUP | PASS | soft-delete 5/5 · KN-20261202-2DDB2DD4:Y, KN-20261202-489CE55B:Y, KN-20261202-45883725:Y, KN-20261202-2BA8DDD9:Y, KN-20261202-250CFF08:Y |
