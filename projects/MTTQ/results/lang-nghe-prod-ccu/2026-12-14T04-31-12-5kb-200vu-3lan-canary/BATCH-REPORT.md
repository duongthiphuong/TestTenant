# BATCH-REPORT — CCU prod, 5 kịch bản, trung bình 3 lần

## Dấu vân tay môi trường

- URL đã bắn vào: `https://langnghedannoi.caobang.gov.vn`
- URL dự kiến: `https://langnghedannoi.caobang.gov.vn`
- Commit / phiên bản: không đọc được từ trang công khai
- Thời điểm: 2026-12-14T04:31:12.897Z → 2026-12-14T04:34:49.196Z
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
| CANARY-CREATE | 1 | 1 | 0 | 0.0% | — | — | — |

## Từng lần chạy

| Lần | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 0 | CANARY-CREATE | 1 | 1 | 0 | 0.0% | — | — | — |

## Mẫu lỗi

_Không có lỗi._

## Dọn dẹp

- Hồ sơ đã ghi nhận: **1**
- Đã xác nhận xóa mềm: **1**
- Còn trên danh sách sống: **0** 
- Số dòng tiền tố còn thấy khi gồm hồ sơ đã xóa: **117**
- Trạng thái: **CLEANUP_OK**

## Ghi chú

- Canary tạo hồ sơ KN-20261214-22BE073C
- Canary tra cứu HTTP 200