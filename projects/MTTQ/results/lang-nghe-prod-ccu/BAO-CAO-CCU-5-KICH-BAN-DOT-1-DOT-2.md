# Báo cáo CCU — 5 kịch bản, đợt 1 và đợt 2

Báo cáo này chỉ gồm năm kịch bản: đăng nhập, vào trang chủ, tra cứu theo mã, đọc tin tức, và tạo hồ sơ kiến nghị trong phần hồ sơ kiến nghị.

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://langnghedannoi.caobang.gov.vn` |
| Commit / phiên bản | Không đọc được từ trang công khai |
| Tài khoản | alias `admin_prod` |
| Số người dùng cùng lúc | 200 cho mọi kịch bản |
| Prefix hồ sơ | `QA-AUTOTEST-PROD-CCU-` |
| Chấm | OBSERVATION — chưa có ngưỡng thời gian do khách chốt, không chấm đạt/không đạt |
| Ngày đo | 11/12/2026 |

## Kịch bản trong báo cáo

| Kịch bản | Mã đo | Việc đã làm |
|---|---|---|
| Đăng nhập | CCU-LOGIN | 200 phiên đăng nhập admin cùng lúc, rồi đăng xuất |
| Vào trang chủ | CCU-HOME | 200 lượt đọc trang chủ `/` cùng lúc |
| Tra cứu theo mã | CCU-LOOKUP-CODE | 200 lượt mở `/tra-cuu` và lọc theo mã hồ sơ cùng lúc |
| Đọc tin tức | CCU-NEWS | 200 lượt đọc `/tin-tuc` cùng lúc |
| Tạo hồ sơ kiến nghị trong phần hồ sơ kiến nghị | CCU-CREATE | 200 lượt tạo hồ sơ thủ công tại `/admin/Petitions/CreateManual` cùng lúc |
| Tạo hồ sơ kiến nghị trong phần hồ sơ kiến nghị, lượt bổ sung ở đợt 2 | CCU-CREATE-MANUAL | Cùng đường tạo thủ công `/admin/Petitions/CreateManual`, chạy thêm ở đợt 2 |

## Đợt 1 — 3 lần chạy

Thời điểm: 11/12/2026, 09:51–09:59 giờ Việt Nam.

Nguồn: `2026-12-11T02-51-38-200vu-3lan/BATCH-REPORT.md` và `evidence/run-1.json`, `run-2.json`, `run-3.json`.

### Trung bình 3 lần

| Kịch bản | Thành công trung bình / 200 | Lỗi trung bình | Tỷ lệ lỗi trung bình | p50 trung bình (ms) | p95 trung bình (ms) | max trung bình (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Đăng nhập | 167,33 | 32,67 | 16,0% | 5.851 | 6.214 | 19.226 |
| Vào trang chủ | 190 | 10 | 5,0% | 820 | 1.030 | 1.039 |
| Tra cứu theo mã | 200 | 0 | 0,0% | 1.374 | 1.538 | 15.270 |
| Đọc tin tức | 182,67 | 17,33 | 9,0% | 407 | 623 | 652 |
| Tạo hồ sơ kiến nghị | 6,33 | 193,67 | 97,0% | 10.880 | 11.172 | 11.172 |

### Từng lần chạy

| Lần | Kịch bản | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Đăng nhập | 200 | 102 | 98 | 49,0% | 4.129 | 4.266 | 4.335 |
| 1 | Vào trang chủ | 200 | 175 | 25 | 12,5% | 774 | 927 | 944 |
| 1 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.267 | 1.435 | 21.987 |
| 1 | Đọc tin tức | 200 | 148 | 52 | 26,0% | 439 | 576 | 627 |
| 1 | Tạo hồ sơ kiến nghị | 200 | 7 | 193 | 96,5% | 10.652 | 10.926 | 10.926 |
| 2 | Đăng nhập | 200 | 200 | 0 | 0,0% | 6.626 | 7.125 | 27.384 |
| 2 | Vào trang chủ | 200 | 198 | 2 | 1,0% | 853 | 1.035 | 1.040 |
| 2 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.379 | 1.532 | 22.153 |
| 2 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 388 | 620 | 636 |
| 2 | Tạo hồ sơ kiến nghị | 200 | 6 | 194 | 97,0% | 10.721 | 11.038 | 11.038 |
| 3 | Đăng nhập | 200 | 200 | 0 | 0,0% | 6.799 | 7.251 | 25.960 |
| 3 | Vào trang chủ | 200 | 197 | 3 | 1,5% | 833 | 1.128 | 1.134 |
| 3 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.476 | 1.646 | 1.671 |
| 3 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 393 | 673 | 692 |
| 3 | Tạo hồ sơ kiến nghị | 200 | 6 | 194 | 97,0% | 11.266 | 11.553 | 11.553 |

### Quan sát lỗi đợt 1

- Lần 1: lỗi đăng nhập và đọc tin tức trong mẫu lỗi là `fetch failed`. Trang chủ lần 1 có HTTP 500 và `fetch failed`.
- Lần 2 và lần 3: đăng nhập và đọc tin tức không còn lỗi. Trang chủ còn HTTP 500, lần 2 có 2 lượt, lần 3 có 3 lượt.
- Tra cứu theo mã thành công 200/200 ở cả 3 lần. Lần 1 có max 21.987 ms, lần 2 có max 22.153 ms, lần 3 có max 1.671 ms.
- Tạo hồ sơ kiến nghị: mẫu lỗi là HTTP 409 trên `/admin/Petitions/CreateManual`. Mỗi lần chỉ tạo được 6 hoặc 7 hồ sơ trên 200 lượt.
- Đăng nhập lần 2 có max 27.384 ms, lần 3 có max 25.960 ms.

### Dọn dẹp đợt 1

| Mục | Số |
|---|---:|
| Hồ sơ đã ghi nhận | 19 |
| Đã xác nhận xóa mềm | 19 |
| Còn trên danh sách sống | 0 |
| Trạng thái | CLEANUP_OK |

## Đợt 2 — 3 lần chạy

Thời điểm: 11/12/2026, 10:38–10:48 giờ Việt Nam.

Nguồn: `2026-12-11T03-38-19-200vu-3lan/BATCH-REPORT.md` và `evidence/run-1.json`, `run-2.json`, `run-3.json`.

Lần chạy lúc 10:37 dừng vì kết nối hết thời gian, không có số đo. Đợt 2 dưới đây là lượt đo được sau lần đó.

### Trung bình 3 lần

| Kịch bản | Thành công trung bình / 200 | Lỗi trung bình | Tỷ lệ lỗi trung bình | p50 trung bình (ms) | p95 trung bình (ms) | max trung bình (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Đăng nhập | 132,67 | 67,33 | 34,0% | 4.773 | 5.053 | 18.412 |
| Vào trang chủ | 179 | 21 | 10,0% | 701 | 924 | 935 |
| Tra cứu theo mã | 199,33 | 0,67 | 0,0% | 1.354 | 1.520 | 16.060 |
| Đọc tin tức | 166,67 | 33,33 | 17,0% | 409 | 584 | 617 |
| Tạo hồ sơ kiến nghị | 6,33 | 193,67 | 97,0% | 10.331 | 10.806 | 10.806 |
| Tạo hồ sơ kiến nghị, lượt bổ sung | 5,67 | 194,33 | 97,0% | 10.689 | 27.769 | 27.769 |

### Từng lần chạy

| Lần | Kịch bản | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Đăng nhập | 200 | 93 | 107 | 53,5% | 3.557 | 3.679 | 23.714 |
| 1 | Vào trang chủ | 200 | 172 | 28 | 14,0% | 695 | 882 | 890 |
| 1 | Tra cứu theo mã | 200 | 198 | 2 | 1,0% | 1.395 | 1.548 | 22.168 |
| 1 | Đọc tin tức | 200 | 146 | 54 | 27,0% | 474 | 631 | 666 |
| 1 | Tạo hồ sơ kiến nghị | 200 | 6 | 194 | 97,0% | 10.183 | 10.480 | 10.480 |
| 1 | Tạo hồ sơ kiến nghị, lượt bổ sung | 200 | 5 | 195 | 97,5% | 10.545 | 10.836 | 10.836 |
| 2 | Đăng nhập | 200 | 199 | 1 | 0,5% | 6.921 | 7.375 | 7.413 |
| 2 | Vào trang chủ | 200 | 196 | 4 | 2,0% | 717 | 989 | 1.001 |
| 2 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.236 | 1.403 | 24.375 |
| 2 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 363 | 625 | 645 |
| 2 | Tạo hồ sơ kiến nghị | 200 | 7 | 193 | 96,5% | 10.320 | 11.128 | 11.128 |
| 2 | Tạo hồ sơ kiến nghị, lượt bổ sung | 200 | 7 | 193 | 96,5% | 10.686 | 61.342 | 61.342 |
| 3 | Đăng nhập | 200 | 106 | 94 | 47,0% | 3.842 | 4.104 | 24.109 |
| 3 | Vào trang chủ | 200 | 169 | 31 | 15,5% | 692 | 902 | 913 |
| 3 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.432 | 1.608 | 1.638 |
| 3 | Đọc tin tức | 200 | 154 | 46 | 23,0% | 390 | 497 | 540 |
| 3 | Tạo hồ sơ kiến nghị | 200 | 6 | 194 | 97,0% | 10.489 | 10.809 | 10.809 |
| 3 | Tạo hồ sơ kiến nghị, lượt bổ sung | 200 | 5 | 195 | 97,5% | 10.837 | 11.130 | 11.130 |

### Quan sát lỗi đợt 2

- Lần 1 và lần 3: lỗi đăng nhập và đọc tin tức trong mẫu lỗi là `fetch failed`. Trang chủ có HTTP 500; lần 1 và lần 3 còn có `fetch failed`.
- Lần 2: đăng nhập còn 1 lỗi `fetch failed`. Trang chủ còn 4 lượt HTTP 500. Đọc tin tức thành công 200/200.
- Tra cứu theo mã lần 1 còn 2 lỗi `fetch failed`, max 22.168 ms. Lần 2 thành công 200/200, max 24.375 ms. Lần 3 thành công 200/200, max 1.638 ms.
- Tạo hồ sơ kiến nghị: phần lớn lỗi là HTTP 409. Phản hồi 409 là trang HTML có tiêu đề «Lắng nghe dân nói».
- Lượt bổ sung lần 1: 192 lượt HTTP 409, 3 lượt `fetch failed`.
- Lượt bổ sung lần 2: 181 lượt HTTP 409, 4 lượt HTTP 200 nhưng không lấy được mã hồ sơ, 7 lượt HTTP 500, 1 lượt `fetch failed`. Một lượt thành công mất khoảng 61 giây, nên p95 và max của lần này là 61.342 ms.
- Lượt bổ sung lần 3: 193 lượt HTTP 409, 2 lượt HTTP 500.

### Dọn dẹp đợt 2

| Mục | Số |
|---|---:|
| Hồ sơ đã ghi nhận | 36 |
| Trong đó tạo hồ sơ kiến nghị | 19 |
| Trong đó lượt bổ sung | 17 |
| Đã xác nhận xóa mềm | 36 |
| Còn trên danh sách sống | 0 |
| Trạng thái | CLEANUP_OK |

## Nhận xét trên các số đã đo

- Tra cứu theo mã ổn định nhất trong năm kịch bản: đợt 1 thành công 200/200 ở cả 3 lần; đợt 2 trung bình 199,33/200.
- Đọc tin tức và vào trang chủ có tỷ lệ lỗi thấp hơn đăng nhập, nhưng trang chủ vẫn có HTTP 500 ở các lần còn lỗi.
- Đăng nhập lần 1 của cả hai đợt lỗi nhiều hơn lần 2. Ở đợt 1, lần 2 và lần 3 không còn lỗi đăng nhập. Ở đợt 2, lần 3 lại lỗi 47,0%.
- Tạo hồ sơ kiến nghị trong phần hồ sơ kiến nghị chỉ thành công khoảng 6 đến 7 lượt trên 200 ở mỗi lần, tỷ lệ lỗi khoảng 96,5% đến 97,5%. Lỗi mẫu là HTTP 409.
- Các số trên là quan sát. Chưa chấm đạt hay không đạt.
