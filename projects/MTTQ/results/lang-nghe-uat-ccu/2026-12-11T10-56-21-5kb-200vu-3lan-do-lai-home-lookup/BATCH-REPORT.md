# BATCH-REPORT — CCU UAT, 5 kịch bản, trung bình 3 lần

## Dấu vân tay môi trường

- URL đã bắn vào: `https://ubmattran-caobang.ddns.net`
- URL dự kiến: `https://ubmattran-caobang.ddns.net`
- Commit / phiên bản: không đọc được từ trang công khai
- Thời điểm: 2026-12-11T10:56:21.677Z → 2026-12-11T10:57:00.729Z
- Tài khoản: alias `admin_uat`
- VU: **200** cho mọi kịch bản
- Số lần chạy: **3**, kết quả lấy trung bình cộng
- Prefix: `QA-AUTOTEST-UAT-CCU-`
- Cleanup: **CLEANUP_FAILED**
- Chấm: **OBSERVATION** — chưa có SLA khách, không chấm đạt/không đạt
- Kịch bản: CCU-LOGIN · CCU-HOME · CCU-LOOKUP-CODE · CCU-NEWS · CCU-CREATE

## Trung bình các lần

| Scenario | Lần | OK TB | Err TB | Err% TB | p50 TB ms | p95 TB ms | max TB ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| CCU-HOME | 3 | 130.33 | 69.67 | 35.0% | 2412 | 3165 | 3326 |
| CCU-LOOKUP-CODE | 3 | 20.33 | 113 | 56.0% | 1279.5 | 1559 | 1562 |

## Từng lần chạy

| Lần | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | CCU-HOME | 200 | 192 | 8 | 4.0% | 2662 | 3373 | 3577 |
| 1 | CCU-LOOKUP-CODE | 200 | 58 | 142 | 71.0% | 1159 | 1642 | 1648 |
| 2 | CCU-HOME | 200 | 199 | 1 | 0.5% | 2162 | 2957 | 3075 |
| 2 | CCU-LOOKUP-CODE | 200 | 3 | 197 | 98.5% | 1400 | 1476 | 1476 |
| 3 | CCU-HOME | 200 | 0 | 200 | 100.0% | — | — | — |
| 3 | CCU-LOOKUP-CODE | — | — | — | — | — | — | BLOCKED: không lấy được antiforgery token |

## Mẫu lỗi

- Lần 1 CCU-HOME: 8 × HTTP 500
- Lần 1 CCU-LOOKUP-CODE: 142 × lookup api 429
- Lần 2 CCU-HOME: 1 × HTTP 500
- Lần 2 CCU-LOOKUP-CODE: 197 × lookup api 429
- Lần 3 CCU-HOME: 200 × HTTP 502

## Dọn dẹp

- Hồ sơ đã ghi nhận: **2**
- Đã xác nhận xóa mềm: **0**
- Còn trên danh sách sống: **2** KN-20261211-4C29FEAD, KN-20261211-33D6476D
- Số dòng tiền tố còn thấy khi gồm hồ sơ đã xóa: **—**
- Trạng thái lúc chạy: **CLEANUP_FAILED**
- Đọc lại sau đó: hai mã còn thấy trên danh sách lọc đều đã xóa mềm; danh sách sống theo tiền tố còn 0. Trạng thái sau xác minh: **CLEANUP_OK**

## Ghi chú

- Đo lại CCU-HOME và CCU-LOOKUP-CODE sau khi lượt đầu bị INVALIDATED: trang chủ chứa chữ «Đang tải…» dạng placeholder, và đường API tra cứu của prod trả 404 trên UAT.
- Dọn sau lần 2: CLEANUP_FAILED
- Dọn sau lần 3: CLEANUP_FAILED