# BATCH-REPORT — CCU prod 200 VU, trung bình 3 lần

## Dấu vân tay môi trường

- URL đã bắn vào: `https://langnghedannoi.caobang.gov.vn`
- Commit / phiên bản: không đọc được từ trang công khai
- Thời điểm: 2026-12-11T02:51:38.333Z → 2026-12-11T02:59:00.606Z
- Tài khoản: alias `admin_prod`
- VU: **200** cho mọi kịch bản
- Số lần chạy: **3**, kết quả lấy trung bình cộng
- Prefix: `QA-AUTOTEST-PROD-CCU-`
- Cleanup: **CLEANUP_OK**
- Chấm: **OBSERVATION** — chưa có SLA khách, không chấm đạt/không đạt

## Trung bình 3 lần ở 200 VU

| Scenario | Lần | OK TB | Err TB | Err% TB | p50 TB ms | p95 TB ms | max TB ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| CCU-LOGIN | 3 | 167.33 | 32.67 | 16.0% | 5851.33 | 6214 | 19226.33 |
| CCU-NEWS | 3 | 182.67 | 17.33 | 9.0% | 406.67 | 623 | 651.67 |
| CCU-HOME | 3 | 190 | 10 | 5.0% | 820 | 1030 | 1039.33 |
| CCU-LOOKUP | 3 | 197 | 3 | 1.0% | 1422.33 | 1588 | 15212.67 |
| CCU-GUI-OPEN | 3 | 198 | 2 | 1.0% | 447.67 | 730.33 | 878.67 |
| CCU-CREATE | 3 | 6.33 | 193.67 | 97.0% | 10879.67 | 11172.33 | 11172.33 |
| CCU-LOOKUP-CODE | 3 | 200 | 0 | 0.0% | 1374 | 1537.67 | 15270.33 |
| CCU-GUI-SUBMIT | 3 | 0 | 200 | 100.0% | — | — | — |

## Từng lần chạy

| Lần | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | CCU-LOGIN | 200 | 102 | 98 | 49.0% | 4129 | 4266 | 4335 |
| 1 | CCU-NEWS | 200 | 148 | 52 | 26.0% | 439 | 576 | 627 |
| 1 | CCU-HOME | 200 | 175 | 25 | 12.5% | 774 | 927 | 944 |
| 1 | CCU-LOOKUP | 200 | 191 | 9 | 4.5% | 1233 | 1404 | 21797 |
| 1 | CCU-GUI-OPEN | 200 | 194 | 6 | 3.0% | 439 | 698 | 1091 |
| 1 | CCU-CREATE | 200 | 7 | 193 | 96.5% | 10652 | 10926 | 10926 |
| 1 | CCU-LOOKUP-CODE | 200 | 200 | 0 | 0.0% | 1267 | 1435 | 21987 |
| 1 | CCU-GUI-SUBMIT | 200 | 0 | 200 | 100.0% | — | — | — |
| 2 | CCU-LOGIN | 200 | 200 | 0 | 0.0% | 6626 | 7125 | 27384 |
| 2 | CCU-NEWS | 200 | 200 | 0 | 0.0% | 388 | 620 | 636 |
| 2 | CCU-HOME | 200 | 198 | 2 | 1.0% | 853 | 1035 | 1040 |
| 2 | CCU-LOOKUP | 200 | 200 | 0 | 0.0% | 1581 | 1729 | 1763 |
| 2 | CCU-GUI-OPEN | 200 | 200 | 0 | 0.0% | 445 | 710 | 737 |
| 2 | CCU-CREATE | 200 | 6 | 194 | 97.0% | 10721 | 11038 | 11038 |
| 2 | CCU-LOOKUP-CODE | 200 | 200 | 0 | 0.0% | 1379 | 1532 | 22153 |
| 2 | CCU-GUI-SUBMIT | 200 | 0 | 200 | 100.0% | — | — | — |
| 3 | CCU-LOGIN | 200 | 200 | 0 | 0.0% | 6799 | 7251 | 25960 |
| 3 | CCU-NEWS | 200 | 200 | 0 | 0.0% | 393 | 673 | 692 |
| 3 | CCU-HOME | 200 | 197 | 3 | 1.5% | 833 | 1128 | 1134 |
| 3 | CCU-LOOKUP | 200 | 200 | 0 | 0.0% | 1453 | 1631 | 22078 |
| 3 | CCU-GUI-OPEN | 200 | 200 | 0 | 0.0% | 459 | 783 | 808 |
| 3 | CCU-CREATE | 200 | 6 | 194 | 97.0% | 11266 | 11553 | 11553 |
| 3 | CCU-LOOKUP-CODE | 200 | 200 | 0 | 0.0% | 1476 | 1646 | 1671 |
| 3 | CCU-GUI-SUBMIT | 200 | 0 | 200 | 100.0% | — | — | — |

## Dọn dẹp

- Hồ sơ đã ghi nhận: **19**
- Đã xác nhận xóa mềm: **19**
- Còn trên danh sách sống: **0** 
- Số dòng tiền tố còn thấy khi gồm hồ sơ đã xóa: **36**
- Trạng thái: **CLEANUP_OK**

## Ghi chú

- Lần 1: lỗi đọc/login chủ yếu `fetch failed`. Trang chủ lần 1 còn có HTTP 500.
- Lần 2 và lần 3: trang chủ còn HTTP 500, số ít.
- CreateManual đồng thời: lỗi mẫu là HTTP 409.
- Gửi kiến nghị kèm CAPTCHA: cả 200 lượt mỗi lần dừng ở bước xác minh CAPTCHA với HTTP 429. Không có lượt thành công nên không có p50/p95/max.
- Tra cứu có đuôi khoảng 22 giây ở lần 1, và tra cứu theo mã có đuôi khoảng 22 giây ở lần 1 và lần 2.
- Số dòng tiền tố khi gồm hồ sơ đã xóa là 36, gồm cả hồ sơ đã xóa mềm của đợt này và các đợt CCU trước cùng tiền tố. Danh sách sống còn 0.