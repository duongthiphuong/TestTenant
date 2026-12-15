# BATCH-REPORT — CCU prod, 5 kịch bản, trung bình 3 lần

## Dấu vân tay môi trường

- URL đã bắn vào: `https://langnghedannoi.caobang.gov.vn`
- URL dự kiến: `https://langnghedannoi.caobang.gov.vn`
- Commit / phiên bản: không đọc được từ trang công khai
- Thời điểm: 2026-12-14T04:35:02.254Z → 2026-12-14T04:48:59.855Z
- Tài khoản: alias `admin_prod`
- VU: **200** cho mọi kịch bản
- Số lần chạy: **3**, kết quả lấy trung bình cộng
- Prefix: `QA-AUTOTEST-PROD-CCU-`
- Cleanup: **CLEANUP_OK**
- Chấm: **OBSERVATION** — chưa có SLA khách, không chấm đạt/không đạt
- Kịch bản: CCU-LOGIN · CCU-HOME · CCU-LOOKUP-CODE · CCU-NEWS · CCU-CREATE

## Trung bình các lần

| Scenario | Lần | OK TB | Err TB | Err% TB | p50 TB ms | p95 TB ms | max TB ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| CCU-LOGIN | 3 | 99.67 | 100.33 | 50.0% | 4170.33 | 4365.33 | 11133.67 |
| CCU-HOME | 3 | 151.33 | 48.67 | 24.0% | 770.33 | 1033 | 1046 |
| CCU-LOOKUP-CODE | 3 | 60 | 140 | 70.0% | 618.33 | 691.67 | 699.67 |
| CCU-NEWS | 3 | 189.67 | 10.33 | 5.0% | 409 | 641.33 | 673.33 |
| CCU-CREATE | 3 | 193.33 | 6.67 | 3.0% | 16593 | 17141.67 | 17301.33 |

## Từng lần chạy

| Lần | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | CCU-LOGIN | 200 | 106 | 94 | 47.0% | 4749 | 4961 | 25198 |
| 1 | CCU-HOME | 200 | 151 | 49 | 24.5% | 676 | 905 | 934 |
| 1 | CCU-LOOKUP-CODE | 200 | 60 | 140 | 70.0% | 621 | 705 | 709 |
| 1 | CCU-NEWS | 200 | 193 | 7 | 3.5% | 413 | 654 | 680 |
| 1 | CCU-CREATE | 200 | 195 | 5 | 2.5% | 17606 | 18217 | 18459 |
| 2 | CCU-LOGIN | 200 | 90 | 110 | 55.0% | 3768 | 3981 | 4038 |
| 2 | CCU-HOME | 200 | 148 | 52 | 26.0% | 976 | 1256 | 1263 |
| 2 | CCU-LOOKUP-CODE | 200 | 60 | 140 | 70.0% | 619 | 684 | 692 |
| 2 | CCU-NEWS | 200 | 186 | 14 | 7.0% | 420 | 654 | 676 |
| 2 | CCU-CREATE | 200 | 191 | 9 | 4.5% | 16060 | 16611 | 16819 |
| 3 | CCU-LOGIN | 200 | 103 | 97 | 48.5% | 3994 | 4154 | 4165 |
| 3 | CCU-HOME | 200 | 155 | 45 | 22.5% | 659 | 938 | 941 |
| 3 | CCU-LOOKUP-CODE | 200 | 60 | 140 | 70.0% | 615 | 686 | 698 |
| 3 | CCU-NEWS | 200 | 190 | 10 | 5.0% | 394 | 616 | 664 |
| 3 | CCU-CREATE | 200 | 194 | 6 | 3.0% | 16113 | 16597 | 16626 |

## Mẫu lỗi

- Lần 1 CCU-LOGIN: 94 × fetch failed
- Lần 1 CCU-HOME: 3 × HTTP 500; 46 × fetch failed
- Lần 1 CCU-LOOKUP-CODE: 120 × lookup api 429; 20 × fetch failed
- Lần 1 CCU-NEWS: 7 × fetch failed
- Lần 1 CCU-CREATE: 5 × fetch failed
- Lần 2 CCU-LOGIN: 110 × fetch failed
- Lần 2 CCU-HOME: 2 × HTTP 500; 50 × fetch failed
- Lần 2 CCU-LOOKUP-CODE: 112 × lookup api 429; 28 × fetch failed
- Lần 2 CCU-NEWS: 14 × fetch failed
- Lần 2 CCU-CREATE: 9 × fetch failed
- Lần 3 CCU-LOGIN: 97 × fetch failed
- Lần 3 CCU-HOME: 1 × HTTP 500; 44 × fetch failed
- Lần 3 CCU-LOOKUP-CODE: 120 × lookup api 429; 20 × fetch failed
- Lần 3 CCU-NEWS: 10 × fetch failed
- Lần 3 CCU-CREATE: 6 × fetch failed

## Dọn dẹp

- Hồ sơ đã ghi nhận: **583**
- Đã xác nhận xóa mềm: **583**
- Còn trên danh sách sống: **0** 
- Số dòng tiền tố còn thấy khi gồm hồ sơ đã xóa: **700**
- Trạng thái: **CLEANUP_OK**

## Ghi chú

_Không có._