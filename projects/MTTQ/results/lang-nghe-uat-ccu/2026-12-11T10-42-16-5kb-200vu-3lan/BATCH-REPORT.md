# BATCH-REPORT — CCU UAT, 5 kịch bản, trung bình 3 lần

## Dấu vân tay môi trường

- URL đã bắn vào: `https://ubmattran-caobang.ddns.net`
- URL dự kiến: `https://ubmattran-caobang.ddns.net`
- Commit / phiên bản: không đọc được từ trang công khai
- Thời điểm: 2026-12-11T10:42:16.504Z → 2026-12-11T10:55:16.691Z
- Tài khoản: alias `admin_uat`
- VU: **200** cho mọi kịch bản
- Số lần chạy: **3**, kết quả lấy trung bình cộng
- Prefix: `QA-AUTOTEST-UAT-CCU-`
- Cleanup: **CLEANUP_OK**
- Chấm: **OBSERVATION** — chưa có SLA khách, không chấm đạt/không đạt
- Kịch bản: CCU-LOGIN · CCU-HOME · CCU-LOOKUP-CODE · CCU-NEWS · CCU-CREATE

## Trung bình các lần

| Scenario | Lần | OK TB | Err TB | Err% TB | p50 TB ms | p95 TB ms | max TB ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| CCU-LOGIN | 3 | 200 | 0 | 0.0% | 16515 | 17577.67 | 17785 |
| CCU-HOME | 3 | 0 | 200 | 100.0% | — | — | — |
| CCU-LOOKUP-CODE | 3 | 0 | 200 | 100.0% | — | — | — |
| CCU-NEWS | 3 | 200 | 0 | 0.0% | 900.67 | 1553 | 1616.33 |
| CCU-CREATE | 3 | 199.33 | 0.67 | 0.0% | 45126 | 46408.67 | 46486.67 |

## Từng lần chạy

| Lần | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | CCU-LOGIN | 200 | 200 | 0 | 0.0% | 16427 | 17478 | 17675 |
| 1 | CCU-HOME | 200 | 0 | 200 | 100.0% | — | — | — |
| 1 | CCU-LOOKUP-CODE | 200 | 0 | 200 | 100.0% | — | — | — |
| 1 | CCU-NEWS | 200 | 200 | 0 | 0.0% | 837 | 1444 | 1498 |
| 1 | CCU-CREATE | 200 | 200 | 0 | 0.0% | 43220 | 44572 | 44700 |
| 2 | CCU-LOGIN | 200 | 200 | 0 | 0.0% | 16976 | 18015 | 18219 |
| 2 | CCU-HOME | 200 | 0 | 200 | 100.0% | — | — | — |
| 2 | CCU-LOOKUP-CODE | 200 | 0 | 200 | 100.0% | — | — | — |
| 2 | CCU-NEWS | 200 | 200 | 0 | 0.0% | 959 | 1551 | 1595 |
| 2 | CCU-CREATE | 200 | 200 | 0 | 0.0% | 46579 | 47900 | 47965 |
| 3 | CCU-LOGIN | 200 | 200 | 0 | 0.0% | 16142 | 17240 | 17461 |
| 3 | CCU-HOME | 200 | 0 | 200 | 100.0% | — | — | — |
| 3 | CCU-LOOKUP-CODE | 200 | 0 | 200 | 100.0% | — | — | — |
| 3 | CCU-NEWS | 200 | 200 | 0 | 0.0% | 906 | 1664 | 1756 |
| 3 | CCU-CREATE | 200 | 198 | 2 | 1.0% | 45579 | 46754 | 46795 |

## Mẫu lỗi

- Lần 1 CCU-HOME: 199 × chuỗi chờ; 1 × HTTP 500
- Lần 1 CCU-LOOKUP-CODE: 200 × lookup api 404
- Lần 2 CCU-HOME: 199 × chuỗi chờ; 1 × HTTP 500
- Lần 2 CCU-LOOKUP-CODE: 200 × lookup api 404
- Lần 3 CCU-HOME: 193 × chuỗi chờ; 7 × HTTP 500
- Lần 3 CCU-LOOKUP-CODE: 200 × lookup api 404
- Lần 3 CCU-CREATE: 2 × create fail status=500 url=https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual 

## Dọn dẹp

- Hồ sơ đã ghi nhận: **601**
- Đã xác nhận xóa mềm: **601**
- Còn trên danh sách sống: **0** 
- Số dòng tiền tố còn thấy khi gồm hồ sơ đã xóa: **602**
- Trạng thái: **CLEANUP_OK**

## Ghi chú

- **INVALIDATED** cho CCU-HOME và CCU-LOOKUP-CODE của lượt này. Không trích tỷ lệ thành công hay thời gian của hai kịch bản đó từ file này.
- CCU-HOME bị chấm lỗi vì trang chủ có sẵn chữ «Đang tải…».
- CCU-LOOKUP-CODE gọi `/api/app/public-petition`, đường này trả HTTP 404 trên UAT.
- Số dùng được nằm ở `../BAO-CAO-CCU-5-KICH-BAN-UAT-20261211.md`.