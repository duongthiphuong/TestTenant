# Báo cáo hiệu năng CCU — Lắng nghe dân nói

Một báo cáo cho toàn bộ lần đo hiệu năng CCU đã có kết quả trên production. CCU là số người thao tác cùng lúc.

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://langnghedannoi.caobang.gov.vn` |
| Commit / phiên bản | Không đọc được từ trang công khai |
| Tài khoản | alias `admin_prod` |
| Prefix hồ sơ | `QA-AUTOTEST-PROD-CCU-` |
| Chấm | OBSERVATION — chưa có ngưỡng thời gian do khách chốt, không chấm đạt/không đạt |
| Thời gian trong báo cáo | Giờ Việt Nam, trừ khi ghi nguyên mốc UTC của file nguồn |

## Các lần đo

| Lần đo | Thời điểm | Mức tải | Có số đo |
|---|---|---|---|
| Thử ramp 5 rồi 10 | 10/12/2026, 11:21 | 5 → 10 | Không. Không có kết quả kịch bản. Dọn dẹp ghi CLEANUP_FAILED vì `fetch failed`, đã xóa 0, không tạo hồ sơ |
| Ramp nhẹ | 10/12/2026, 11:23 | 5 → 10 | Có |
| Ramp mở rộng | 10/12/2026, 11:29 | 50 → 150 → 200 | Có |
| Gửi kiến nghị kèm CAPTCHA, lần chỉ có dấu vân tay | 10/12/2026, 11:59 | Dự kiến 10 → 50 → 100 | Không. Thư mục chỉ có `fingerprint.json` |
| Gửi kiến nghị kèm CAPTCHA | 10/12/2026, 12:01 | 10 → 50 | Có |
| Đợt 1, 200 người cùng lúc, 3 lần | 11/12/2026, 09:51–09:59 | 200 | Có |
| Lần chạy trước đợt 2 | 11/12/2026, 10:37 | 200 | Không. Dừng vì kết nối hết thời gian, ghi chú `fetch failed`. Không có kết quả kịch bản. Hồ sơ tạo ra: 0 |
| Đợt 2, 200 người cùng lúc, 3 lần | 11/12/2026, 10:38–10:48 | 200 | Có |

## Kịch bản đã chạy

| Mã | Kịch bản |
|---|---|
| CCU-LOGIN | Đăng nhập admin cùng lúc, rồi đăng xuất |
| CCU-HOME | Đọc trang chủ `/` cùng lúc |
| CCU-NEWS | Đọc tin tức `/tin-tuc` cùng lúc |
| CCU-LOOKUP | Mở tra cứu `/tra-cuu` cùng lúc |
| CCU-LOOKUP-CODE | Tra cứu theo mã hồ sơ cùng lúc |
| CCU-GUI-OPEN | Mở form gửi `/gui-phan-anh` cùng lúc |
| CCU-CREATE | Tạo hồ sơ thủ công cùng lúc tại `/admin/Petitions/CreateManual` |
| CCU-GUI-SUBMIT | Gửi kiến nghị công dân kèm CAPTCHA |
| CCU-CREATE-MANUAL | Tạo hồ sơ thủ công cùng lúc tại `/admin/Petitions/CreateManual`, chạy ở đợt 2 thay cho gửi kèm CAPTCHA |

CAPTCHA không tắt được. Ngày 10/12, gửi kiến nghị đọc chữ trong ảnh CAPTCHA rồi gửi. Đợt 1 ngày 11/12, gửi kiến nghị dừng ở bước xác minh CAPTCHA với HTTP 429. Đợt 2 đổi kịch bản đó sang tạo hồ sơ thủ công.

## Ngày 10/12/2026 — ramp 5 rồi 10

Nguồn: `2026-12-10T04-23-37/BATCH-REPORT.md`.

| Mức tải | Kịch bản | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 5 | Đăng nhập | 5 | 4 | 1 | 20,0% | 571 | 629 | 629 |
| 5 | Đọc tin tức | 5 | 5 | 0 | 0,0% | 87 | 91 | 91 |
| 5 | Vào trang chủ | 5 | 5 | 0 | 0,0% | 66 | 83 | 83 |
| 5 | Tra cứu | 5 | 5 | 0 | 0,0% | 116 | 141 | 141 |
| 5 | Mở form gửi | 5 | 5 | 0 | 0,0% | 109 | 110 | 110 |
| 5 | Tạo hồ sơ kiến nghị | 5 | 1 | 4 | 80,0% | 1.396 | 1.396 | 1.396 |
| 5 | Tra cứu theo mã | 5 | 5 | 0 | 0,0% | 77 | 111 | 111 |
| 10 | Đăng nhập | 10 | 8 | 2 | 20,0% | 481 | 601 | 601 |
| 10 | Đọc tin tức | 10 | 10 | 0 | 0,0% | 75 | 360 | 360 |
| 10 | Vào trang chủ | 10 | 10 | 0 | 0,0% | 57 | 67 | 67 |
| 10 | Tra cứu | 10 | 10 | 0 | 0,0% | 105 | 21.148 | 21.148 |
| 10 | Mở form gửi | 10 | 10 | 0 | 0,0% | 114 | 126 | 126 |
| 10 | Tạo hồ sơ kiến nghị | 10 | 2 | 8 | 80,0% | 1.184 | 1.447 | 1.447 |
| 10 | Tra cứu theo mã | 10 | 10 | 0 | 0,0% | 93 | 21.103 | 21.103 |

Quan sát: đăng nhập lỗi khoảng 20%, mẫu lỗi là `fetch failed` hoặc hết thời gian chờ. Tạo hồ sơ lỗi khoảng 80%, phần lớn HTTP 409 trên `/admin/Petitions/CreateManual`. Tra cứu ở mức 10 có p95 và max khoảng 21 giây dù không có lỗi. Tra cứu theo mã ở mức 10 cũng có p95 và max khoảng 21 giây.

Dọn dẹp: tạo 3 hồ sơ, đã xóa mềm 3, còn trên danh sách sống 0, CLEANUP_OK.

## Ngày 10/12/2026 — ramp 50, 150, 200

Nguồn: `2026-12-10T04-29-32/BATCH-REPORT.md`.

| Mức tải | Kịch bản | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 50 | Đăng nhập | 50 | 25 | 25 | 50,0% | 1.131 | 1.220 | 1.230 |
| 50 | Đọc tin tức | 50 | 40 | 10 | 20,0% | 140 | 172 | 177 |
| 50 | Vào trang chủ | 50 | 44 | 6 | 12,0% | 188 | 268 | 271 |
| 50 | Tra cứu | 50 | 48 | 2 | 4,0% | 388 | 429 | 21.297 |
| 50 | Mở form gửi | 50 | 50 | 0 | 0,0% | 179 | 255 | 258 |
| 50 | Tạo hồ sơ kiến nghị | 50 | 1 | 49 | 98,0% | 3.200 | 3.200 | 3.200 |
| 50 | Tra cứu theo mã | 50 | 50 | 0 | 0,0% | 372 | 420 | 424 |
| 150 | Đăng nhập | 150 | 101 | 49 | 32,7% | 3.743 | 3.935 | 3.951 |
| 150 | Đọc tin tức | 150 | 132 | 18 | 12,0% | 344 | 481 | 500 |
| 150 | Vào trang chủ | 150 | 137 | 13 | 8,7% | 645 | 817 | 818 |
| 150 | Tra cứu | 150 | 144 | 6 | 4,0% | 1.006 | 1.129 | 21.633 |
| 150 | Mở form gửi | 150 | 149 | 1 | 0,7% | 405 | 631 | 646 |
| 150 | Tạo hồ sơ kiến nghị | 150 | 3 | 147 | 98,0% | 7.845 | 8.047 | 8.047 |
| 150 | Tra cứu theo mã | 150 | 150 | 0 | 0,0% | 1.194 | 1.332 | 21.705 |
| 200 | Đăng nhập | 200 | 175 | 25 | 12,5% | 6.141 | 6.601 | 6.636 |
| 200 | Đọc tin tức | 200 | 192 | 8 | 4,0% | 438 | 664 | 1.059 |
| 200 | Vào trang chủ | 200 | 194 | 6 | 3,0% | 729 | 1.052 | 1.056 |
| 200 | Tra cứu | 200 | 198 | 2 | 1,0% | 1.393 | 22.010 | 22.025 |
| 200 | Mở form gửi | 200 | 200 | 0 | 0,0% | 472 | 748 | 775 |
| 200 | Tạo hồ sơ kiến nghị | 200 | 6 | 194 | 97,0% | 10.500 | 10.787 | 10.787 |
| 200 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.407 | 1.567 | 1.584 |

Quan sát: đăng nhập có p50 tăng từ 1.131 ms ở mức 50 lên 6.141 ms ở mức 200. Tạo hồ sơ thành công 1/50, 3/150 và 6/200. Tra cứu có max khoảng 21–22 giây. Tra cứu theo mã ở mức 150 có max 21.705 ms. Mở form gửi thành công 50/50 ở mức 50 và 200/200 ở mức 200.

Dọn dẹp: tạo 10 hồ sơ, đã xóa mềm 10, còn trên danh sách sống 0, CLEANUP_OK.

## Ngày 10/12/2026 — gửi kiến nghị kèm CAPTCHA

Nguồn: `2026-12-10T05-01-37-gui-captcha/BATCH-REPORT.md` và `results.json`.

Cách gửi: lấy CAPTCHA, đọc chữ trong ảnh, xác minh, rồi gửi kiến nghị. Tài khoản alias `admin_prod` đứng vai người gửi đã đăng nhập.

| Mức tải | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 10 | 2 | 8 | 80,0% | 774 | 953 | 953 |
| 50 | 50 | 1 | 49 | 98,0% | 1.254 | 1.254 | 1.254 |

p50, p95 và max ở đây là của các lượt thành công.

Quan sát mức 10: lỗi gồm `fetch failed` và HTTP 409 với nội dung «Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi. Vui lòng hủy các thay đổi bạn đã thực hiện và thử lại từ đầu.»

Quan sát mức 50: lỗi gồm `fetch failed`, HTTP 409 cùng nội dung trên, `captcha 429`, `verify 429` và `submit 429`. Phản hồi 429 là trang HTML tiêu đề «Lắng nghe dân nói».

Dọn dẹp: tạo 3 hồ sơ, đã xóa mềm 3, còn trên danh sách sống 0, CLEANUP_OK.

## Ngày 11/12/2026 — đợt 1, 200 người cùng lúc, trung bình 3 lần

Thời điểm: 09:51–09:59. Nguồn: `2026-12-11T02-51-38-200vu-3lan/BATCH-REPORT.md`.

| Kịch bản | Thành công trung bình / 200 | Lỗi trung bình | Tỷ lệ lỗi trung bình | p50 trung bình (ms) | p95 trung bình (ms) | max trung bình (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Đăng nhập | 167,33 | 32,67 | 16,0% | 5.851 | 6.214 | 19.226 |
| Đọc tin tức | 182,67 | 17,33 | 9,0% | 407 | 623 | 652 |
| Vào trang chủ | 190 | 10 | 5,0% | 820 | 1.030 | 1.039 |
| Tra cứu | 197 | 3 | 1,0% | 1.422 | 1.588 | 15.213 |
| Mở form gửi | 198 | 2 | 1,0% | 448 | 730 | 879 |
| Tạo hồ sơ kiến nghị | 6,33 | 193,67 | 97,0% | 10.880 | 11.172 | 11.172 |
| Tra cứu theo mã | 200 | 0 | 0,0% | 1.374 | 1.538 | 15.270 |
| Gửi kiến nghị kèm CAPTCHA | 0 | 200 | 100,0% | — | — | — |

### Đợt 1 — từng lần chạy

| Lần | Kịch bản | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Đăng nhập | 200 | 102 | 98 | 49,0% | 4.129 | 4.266 | 4.335 |
| 1 | Đọc tin tức | 200 | 148 | 52 | 26,0% | 439 | 576 | 627 |
| 1 | Vào trang chủ | 200 | 175 | 25 | 12,5% | 774 | 927 | 944 |
| 1 | Tra cứu | 200 | 191 | 9 | 4,5% | 1.233 | 1.404 | 21.797 |
| 1 | Mở form gửi | 200 | 194 | 6 | 3,0% | 439 | 698 | 1.091 |
| 1 | Tạo hồ sơ kiến nghị | 200 | 7 | 193 | 96,5% | 10.652 | 10.926 | 10.926 |
| 1 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.267 | 1.435 | 21.987 |
| 1 | Gửi kiến nghị kèm CAPTCHA | 200 | 0 | 200 | 100,0% | — | — | — |
| 2 | Đăng nhập | 200 | 200 | 0 | 0,0% | 6.626 | 7.125 | 27.384 |
| 2 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 388 | 620 | 636 |
| 2 | Vào trang chủ | 200 | 198 | 2 | 1,0% | 853 | 1.035 | 1.040 |
| 2 | Tra cứu | 200 | 200 | 0 | 0,0% | 1.581 | 1.729 | 1.763 |
| 2 | Mở form gửi | 200 | 200 | 0 | 0,0% | 445 | 710 | 737 |
| 2 | Tạo hồ sơ kiến nghị | 200 | 6 | 194 | 97,0% | 10.721 | 11.038 | 11.038 |
| 2 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.379 | 1.532 | 22.153 |
| 2 | Gửi kiến nghị kèm CAPTCHA | 200 | 0 | 200 | 100,0% | — | — | — |
| 3 | Đăng nhập | 200 | 200 | 0 | 0,0% | 6.799 | 7.251 | 25.960 |
| 3 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 393 | 673 | 692 |
| 3 | Vào trang chủ | 200 | 197 | 3 | 1,5% | 833 | 1.128 | 1.134 |
| 3 | Tra cứu | 200 | 200 | 0 | 0,0% | 1.453 | 1.631 | 22.078 |
| 3 | Mở form gửi | 200 | 200 | 0 | 0,0% | 459 | 783 | 808 |
| 3 | Tạo hồ sơ kiến nghị | 200 | 6 | 194 | 97,0% | 11.266 | 11.553 | 11.553 |
| 3 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.476 | 1.646 | 1.671 |
| 3 | Gửi kiến nghị kèm CAPTCHA | 200 | 0 | 200 | 100,0% | — | — | — |

Quan sát đợt 1:

- Lần 1: lỗi đăng nhập, tin tức, tra cứu và mở form trong mẫu lỗi là `fetch failed`. Trang chủ lần 1 có HTTP 500 và `fetch failed`.
- Lần 2 và lần 3: đăng nhập, tin tức, tra cứu và mở form không còn lỗi. Trang chủ còn HTTP 500, lần 2 có 2 lượt, lần 3 có 3 lượt.
- Tạo hồ sơ kiến nghị: mẫu lỗi là HTTP 409 trên `/admin/Petitions/CreateManual`.
- Gửi kiến nghị kèm CAPTCHA: cả 200 lượt mỗi lần dừng ở bước xác minh CAPTCHA với HTTP 429. Không có lượt thành công nên không có p50, p95, max.
- Tra cứu lần 1 có max 21.797 ms, lần 3 có max 22.078 ms. Tra cứu theo mã lần 1 có max 21.987 ms, lần 2 có max 22.153 ms.
- Đăng nhập lần 2 có max 27.384 ms, lần 3 có max 25.960 ms.

Dọn dẹp đợt 1: ghi nhận 19 hồ sơ, đã xác nhận xóa mềm 19, còn trên danh sách sống 0, CLEANUP_OK. Số dòng tiền tố khi gồm hồ sơ đã xóa là 36, gồm cả hồ sơ đã xóa mềm của các đợt CCU trước cùng tiền tố.

## Ngày 11/12/2026 — đợt 2, 200 người cùng lúc, trung bình 3 lần

Thời điểm: 10:38–10:48. Nguồn: `2026-12-11T03-38-19-200vu-3lan/BATCH-REPORT.md` và `evidence/run-1.json`, `run-2.json`, `run-3.json`.

| Kịch bản | Thành công trung bình / 200 | Lỗi trung bình | Tỷ lệ lỗi trung bình | p50 trung bình (ms) | p95 trung bình (ms) | max trung bình (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Đăng nhập | 132,67 | 67,33 | 34,0% | 4.773 | 5.053 | 18.412 |
| Đọc tin tức | 166,67 | 33,33 | 17,0% | 409 | 584 | 617 |
| Vào trang chủ | 179 | 21 | 10,0% | 701 | 924 | 935 |
| Tra cứu | 191 | 9 | 5,0% | 1.209 | 1.387 | 15.108 |
| Mở form gửi | 197,33 | 2,67 | 1,0% | 446 | 689 | 1.546 |
| Tạo hồ sơ kiến nghị | 6,33 | 193,67 | 97,0% | 10.331 | 10.806 | 10.806 |
| Tra cứu theo mã | 199,33 | 0,67 | 0,0% | 1.354 | 1.520 | 16.060 |
| Tạo hồ sơ kiến nghị, lượt thay gửi CAPTCHA | 5,67 | 194,33 | 97,0% | 10.689 | 27.769 | 27.769 |

### Đợt 2 — từng lần chạy

| Lần | Kịch bản | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Đăng nhập | 200 | 93 | 107 | 53,5% | 3.557 | 3.679 | 23.714 |
| 1 | Đọc tin tức | 200 | 146 | 54 | 27,0% | 474 | 631 | 666 |
| 1 | Vào trang chủ | 200 | 172 | 28 | 14,0% | 695 | 882 | 890 |
| 1 | Tra cứu | 200 | 188 | 12 | 6,0% | 1.209 | 1.379 | 22.031 |
| 1 | Mở form gửi | 200 | 197 | 3 | 1,5% | 471 | 684 | 1.092 |
| 1 | Tạo hồ sơ kiến nghị | 200 | 6 | 194 | 97,0% | 10.183 | 10.480 | 10.480 |
| 1 | Tra cứu theo mã | 200 | 198 | 2 | 1,0% | 1.395 | 1.548 | 22.168 |
| 1 | Tạo hồ sơ, lượt thay gửi CAPTCHA | 200 | 5 | 195 | 97,5% | 10.545 | 10.836 | 10.836 |
| 2 | Đăng nhập | 200 | 199 | 1 | 0,5% | 6.921 | 7.375 | 7.413 |
| 2 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 363 | 625 | 645 |
| 2 | Vào trang chủ | 200 | 196 | 4 | 2,0% | 717 | 989 | 1.001 |
| 2 | Tra cứu | 200 | 200 | 0 | 0,0% | 1.260 | 1.457 | 1.496 |
| 2 | Mở form gửi | 200 | 200 | 0 | 0,0% | 436 | 691 | 2.828 |
| 2 | Tạo hồ sơ kiến nghị | 200 | 7 | 193 | 96,5% | 10.320 | 11.128 | 11.128 |
| 2 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.236 | 1.403 | 24.375 |
| 2 | Tạo hồ sơ, lượt thay gửi CAPTCHA | 200 | 7 | 193 | 96,5% | 10.686 | 61.342 | 61.342 |
| 3 | Đăng nhập | 200 | 106 | 94 | 47,0% | 3.842 | 4.104 | 24.109 |
| 3 | Đọc tin tức | 200 | 154 | 46 | 23,0% | 390 | 497 | 540 |
| 3 | Vào trang chủ | 200 | 169 | 31 | 15,5% | 692 | 902 | 913 |
| 3 | Tra cứu | 200 | 185 | 15 | 7,5% | 1.157 | 1.325 | 21.796 |
| 3 | Mở form gửi | 200 | 195 | 5 | 2,5% | 432 | 693 | 717 |
| 3 | Tạo hồ sơ kiến nghị | 200 | 6 | 194 | 97,0% | 10.489 | 10.809 | 10.809 |
| 3 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.432 | 1.608 | 1.638 |
| 3 | Tạo hồ sơ, lượt thay gửi CAPTCHA | 200 | 5 | 195 | 97,5% | 10.837 | 11.130 | 11.130 |

Quan sát đợt 2:

- Lần 1 và lần 3: lỗi đăng nhập, tin tức, tra cứu và mở form trong mẫu lỗi là `fetch failed`. Trang chủ có HTTP 500; lần 1 và lần 3 còn có `fetch failed`.
- Lần 2: đăng nhập còn 1 lỗi `fetch failed`. Trang chủ còn 4 lượt HTTP 500. Tin tức, tra cứu và mở form thành công 200/200.
- Tạo hồ sơ thủ công, cả lượt cũ và lượt thay CAPTCHA: phần lớn lỗi là HTTP 409. Phản hồi 409 là trang HTML tiêu đề «Lắng nghe dân nói».
- Lượt thay CAPTCHA lần 1: 192 lượt HTTP 409, 3 lượt `fetch failed`.
- Lượt thay CAPTCHA lần 2: 181 lượt HTTP 409, 4 lượt HTTP 200 nhưng không lấy được mã hồ sơ, 7 lượt HTTP 500, 1 lượt `fetch failed`. Một lượt thành công mất khoảng 61 giây, nên p95 và max của lần này là 61.342 ms.
- Lượt thay CAPTCHA lần 3: 193 lượt HTTP 409, 2 lượt HTTP 500.
- Tra cứu lần 1 có max 22.031 ms, lần 3 có max 21.796 ms. Tra cứu theo mã lần 1 có max 22.168 ms và 2 lỗi `fetch failed`; lần 2 có max 24.375 ms.
- Mở form gửi lần 2 có max 2.828 ms.

Dọn dẹp đợt 2: ghi nhận 36 hồ sơ, trong đó 19 từ tạo hồ sơ kiến nghị và 17 từ lượt thay CAPTCHA. Đã xác nhận xóa mềm 36, còn trên danh sách sống 0, CLEANUP_OK. Số dòng tiền tố khi gồm hồ sơ đã xóa là 72.

## Nhận xét trên các số đã đo

- Tra cứu theo mã là kịch bản ít lỗi nhất ở các mức tải đã đo. Ngày 10/12 thành công đủ số lượt ở 5, 10, 50, 150 và 200. Đợt 1 ngày 11/12 thành công 200/200 ở cả 3 lần. Đợt 2 trung bình 199,33/200.
- Đọc tin tức, vào trang chủ và mở form gửi có tỷ lệ lỗi thấp hơn đăng nhập khi tải cao. Trang chủ ở ngày 11/12 vẫn có HTTP 500 ở các lần còn lỗi.
- Đăng nhập chậm hơn khi số người cùng lúc tăng. Ngày 10/12, p50 đăng nhập là 1.131 ms ở mức 50 và 6.141 ms ở mức 200.
- Tra cứu có đuôi chậm khoảng 21–22 giây ở nhiều lần đo, kể cả khi tỷ lệ lỗi thấp.
- Tạo hồ sơ kiến nghị cùng lúc chỉ thành công một phần nhỏ số lượt. Ở mức 200, số thành công mỗi lần nằm khoảng 5 đến 7 trên 200. Lỗi mẫu là HTTP 409.
- Gửi kiến nghị kèm CAPTCHA ngày 10/12 thành công 2/10 rồi 1/50. Đợt 1 ngày 11/12 thành công 0/200 vì dừng ở xác minh CAPTCHA với HTTP 429.
- Các số trên là quan sát. Chưa chấm đạt hay không đạt.

## Dọn dẹp tổng hợp

| Lần đo | Hồ sơ tạo thành công | Còn trên danh sách sống | Trạng thái |
|---|---:|---:|---|
| Thử ramp 5 rồi 10, 11:21 ngày 10/12 | 0 | 0 | CLEANUP_FAILED, lý do `fetch failed` |
| Ramp 5 rồi 10 | 3 | 0 | CLEANUP_OK |
| Ramp 50, 150, 200 | 10 | 0 | CLEANUP_OK |
| Gửi kiến nghị kèm CAPTCHA | 3 | 0 | CLEANUP_OK |
| Đợt 1 ngày 11/12 | 19 | 0 | CLEANUP_OK |
| Lần 10:37 ngày 11/12 | 0 | 0 | CLEANUP_OK |
| Đợt 2 ngày 11/12 | 36 | 0 | CLEANUP_OK |
