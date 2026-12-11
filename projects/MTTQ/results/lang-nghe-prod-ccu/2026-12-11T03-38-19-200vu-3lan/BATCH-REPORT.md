# BATCH-REPORT — CCU prod 200 VU, trung bình 3 lần

## Dấu vân tay môi trường

- URL đã bắn vào: `https://langnghedannoi.caobang.gov.vn`
- Commit / phiên bản: không đọc được từ trang công khai
- Thời điểm: 2026-12-11T03:38:19.108Z → 2026-12-11T03:48:15.832Z
- Tài khoản: alias `admin_prod`
- VU: **200** cho mọi kịch bản
- Số lần chạy: **3**, kết quả lấy trung bình cộng
- Prefix: `QA-AUTOTEST-PROD-CCU-`
- Cleanup: **CLEANUP_OK**
- Chấm: **OBSERVATION** — chưa có SLA khách, không chấm đạt/không đạt

## Trung bình 3 lần ở 200 VU

| Scenario | Lần | OK TB | Err TB | Err% TB | p50 TB ms | p95 TB ms | max TB ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| CCU-LOGIN | 3 | 132.67 | 67.33 | 34.0% | 4773.33 | 5052.67 | 18412 |
| CCU-NEWS | 3 | 166.67 | 33.33 | 17.0% | 409 | 584.33 | 617 |
| CCU-HOME | 3 | 179 | 21 | 10.0% | 701.33 | 924.33 | 934.67 |
| CCU-LOOKUP | 3 | 191 | 9 | 5.0% | 1208.67 | 1387 | 15107.67 |
| CCU-GUI-OPEN | 3 | 197.33 | 2.67 | 1.0% | 446.33 | 689.33 | 1545.67 |
| CCU-CREATE | 3 | 6.33 | 193.67 | 97.0% | 10330.67 | 10805.67 | 10805.67 |
| CCU-LOOKUP-CODE | 3 | 199.33 | 0.67 | 0.0% | 1354.33 | 1519.67 | 16060.33 |
| CCU-CREATE-MANUAL | 3 | 5.67 | 194.33 | 97.0% | 10689.33 | 27769.33 | 27769.33 |

## Từng lần chạy

| Lần | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | CCU-LOGIN | 200 | 93 | 107 | 53.5% | 3557 | 3679 | 23714 |
| 1 | CCU-NEWS | 200 | 146 | 54 | 27.0% | 474 | 631 | 666 |
| 1 | CCU-HOME | 200 | 172 | 28 | 14.0% | 695 | 882 | 890 |
| 1 | CCU-LOOKUP | 200 | 188 | 12 | 6.0% | 1209 | 1379 | 22031 |
| 1 | CCU-GUI-OPEN | 200 | 197 | 3 | 1.5% | 471 | 684 | 1092 |
| 1 | CCU-CREATE | 200 | 6 | 194 | 97.0% | 10183 | 10480 | 10480 |
| 1 | CCU-LOOKUP-CODE | 200 | 198 | 2 | 1.0% | 1395 | 1548 | 22168 |
| 1 | CCU-CREATE-MANUAL | 200 | 5 | 195 | 97.5% | 10545 | 10836 | 10836 |
| 2 | CCU-LOGIN | 200 | 199 | 1 | 0.5% | 6921 | 7375 | 7413 |
| 2 | CCU-NEWS | 200 | 200 | 0 | 0.0% | 363 | 625 | 645 |
| 2 | CCU-HOME | 200 | 196 | 4 | 2.0% | 717 | 989 | 1001 |
| 2 | CCU-LOOKUP | 200 | 200 | 0 | 0.0% | 1260 | 1457 | 1496 |
| 2 | CCU-GUI-OPEN | 200 | 200 | 0 | 0.0% | 436 | 691 | 2828 |
| 2 | CCU-CREATE | 200 | 7 | 193 | 96.5% | 10320 | 11128 | 11128 |
| 2 | CCU-LOOKUP-CODE | 200 | 200 | 0 | 0.0% | 1236 | 1403 | 24375 |
| 2 | CCU-CREATE-MANUAL | 200 | 7 | 193 | 96.5% | 10686 | 61342 | 61342 |
| 3 | CCU-LOGIN | 200 | 106 | 94 | 47.0% | 3842 | 4104 | 24109 |
| 3 | CCU-NEWS | 200 | 154 | 46 | 23.0% | 390 | 497 | 540 |
| 3 | CCU-HOME | 200 | 169 | 31 | 15.5% | 692 | 902 | 913 |
| 3 | CCU-LOOKUP | 200 | 185 | 15 | 7.5% | 1157 | 1325 | 21796 |
| 3 | CCU-GUI-OPEN | 200 | 195 | 5 | 2.5% | 432 | 693 | 717 |
| 3 | CCU-CREATE | 200 | 6 | 194 | 97.0% | 10489 | 10809 | 10809 |
| 3 | CCU-LOOKUP-CODE | 200 | 200 | 0 | 0.0% | 1432 | 1608 | 1638 |
| 3 | CCU-CREATE-MANUAL | 200 | 5 | 195 | 97.5% | 10837 | 11130 | 11130 |

- Lần 1 CCU-CREATE-MANUAL: 192 × create fail status=409 url=https://langnghedannoi.caobang.gov.vn/admin/Petitions; 3 × fetch failed
- Lần 2 CCU-CREATE-MANUAL: 181 × create fail status=409 url=https://langnghedannoi.caobang.gov.vn/admin/Petitions; 4 × create fail status=200 url=https://langnghedannoi.caobang.gov.vn/admin/Petitions; 7 × create fail status=500 url=https://langnghedannoi.caobang.gov.vn/admin/Petitions; 1 × fetch failed
- Lần 3 CCU-CREATE-MANUAL: 193 × create fail status=409 url=https://langnghedannoi.caobang.gov.vn/admin/Petitions; 2 × create fail status=500 url=https://langnghedannoi.caobang.gov.vn/admin/Petitions

## Dọn dẹp

- Hồ sơ đã ghi nhận: **36**
- Đã xác nhận xóa mềm: **36**
- Còn trên danh sách sống: **0** 
- Số dòng tiền tố còn thấy khi gồm hồ sơ đã xóa: **72**
- Trạng thái: **CLEANUP_OK**

## Ghi chú

- Gửi kiến nghị công dân được đổi sang tạo hồ sơ thủ công tại /admin/Petitions/CreateManual trong phần hồ sơ kiến nghị, vì không tắt được CAPTCHA.