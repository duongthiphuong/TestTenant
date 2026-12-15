# BATCH-REPORT — CCU UAT, 5 kịch bản, trung bình 3 lần

## Dấu vân tay môi trường

- URL đã bắn vào: `https://ubmattran-caobang.ddns.net`
- URL dự kiến: `https://ubmattran-caobang.ddns.net`
- Commit / phiên bản: không đọc được từ trang công khai
- Thời điểm: 2026-12-14T04:13:20.318Z → 2026-12-14T04:25:26.779Z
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
| CCU-LOGIN | 3 | 200 | 0 | 0.0% | 16295.33 | 17048.33 | 17164.67 |
| CCU-HOME | 3 | 200 | 0 | 0.0% | 911 | 951.33 | 956 |
| CCU-LOOKUP-CODE | 3 | 200 | 0 | 0.0% | 1498.33 | 1992.33 | 2034.33 |
| CCU-NEWS | 3 | 200 | 0 | 0.0% | 509.67 | 851.67 | 884.33 |
| CCU-CREATE | 3 | 200 | 0 | 0.0% | 34976.33 | 35975.67 | 36058.67 |

## Từng lần chạy

| Lần | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | CCU-LOGIN | 200 | 200 | 0 | 0.0% | 17292 | 18095 | 18178 |
| 1 | CCU-HOME | 200 | 200 | 0 | 0.0% | 899 | 949 | 952 |
| 1 | CCU-LOOKUP-CODE | 200 | 200 | 0 | 0.0% | 1621 | 2210 | 2250 |
| 1 | CCU-NEWS | 200 | 200 | 0 | 0.0% | 551 | 987 | 1023 |
| 1 | CCU-CREATE | 200 | 200 | 0 | 0.0% | 36243 | 37493 | 37561 |
| 2 | CCU-LOGIN | 200 | 200 | 0 | 0.0% | 15910 | 16657 | 16779 |
| 2 | CCU-HOME | 200 | 200 | 0 | 0.0% | 967 | 989 | 995 |
| 2 | CCU-LOOKUP-CODE | 200 | 200 | 0 | 0.0% | 1618 | 2071 | 2113 |
| 2 | CCU-NEWS | 200 | 200 | 0 | 0.0% | 513 | 803 | 836 |
| 2 | CCU-CREATE | 200 | 200 | 0 | 0.0% | 33928 | 34877 | 34942 |
| 3 | CCU-LOGIN | 200 | 200 | 0 | 0.0% | 15684 | 16393 | 16537 |
| 3 | CCU-HOME | 200 | 200 | 0 | 0.0% | 867 | 916 | 921 |
| 3 | CCU-LOOKUP-CODE | 200 | 200 | 0 | 0.0% | 1256 | 1696 | 1740 |
| 3 | CCU-NEWS | 200 | 200 | 0 | 0.0% | 465 | 765 | 794 |
| 3 | CCU-CREATE | 200 | 200 | 0 | 0.0% | 34758 | 35557 | 35673 |

## Mẫu lỗi

_Không có lỗi._

## Dọn dẹp

- Hồ sơ đã ghi nhận: **603**
- Đã xác nhận xóa mềm: **603**
- Còn trên danh sách sống: **0** 
- Số dòng tiền tố còn thấy khi gồm hồ sơ đã xóa: **2000**
- Trạng thái: **CLEANUP_OK**

## Ghi chú

_Không có._