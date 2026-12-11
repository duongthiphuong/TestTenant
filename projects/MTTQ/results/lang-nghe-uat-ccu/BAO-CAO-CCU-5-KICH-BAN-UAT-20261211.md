# Báo cáo CCU UAT — 5 kịch bản

Năm kịch bản: đăng nhập, vào trang chủ, tra cứu theo mã, đọc tin tức, và tạo hồ sơ kiến nghị trong phần hồ sơ kiến nghị.

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` |
| URL dự kiến | `https://ubmattran-caobang.ddns.net` |
| Commit / phiên bản | Không đọc được từ trang công khai |
| Tài khoản | alias `admin_uat` |
| Số người dùng cùng lúc | 200 cho mọi kịch bản |
| Số lần | 3 |
| Prefix hồ sơ | `QA-AUTOTEST-UAT-CCU-` |
| Chấm | OBSERVATION — chưa có ngưỡng thời gian do khách chốt, không chấm đạt/không đạt |
| Thời điểm | 11/12/2026, 17:42–17:57 giờ Việt Nam |

## Kịch bản

| Kịch bản | Mã đo | Việc đã làm |
|---|---|---|
| Đăng nhập | CCU-LOGIN | 200 phiên đăng nhập admin cùng lúc, rồi đăng xuất |
| Vào trang chủ | CCU-HOME | 200 lượt đọc trang chủ `/` cùng lúc |
| Tra cứu theo mã | CCU-LOOKUP-CODE | 200 lượt mở `/tra-cuu` và gọi `/api/public/petitions/{mã}` cùng lúc |
| Đọc tin tức | CCU-NEWS | 200 lượt đọc `/tin-tuc` cùng lúc |
| Tạo hồ sơ kiến nghị | CCU-CREATE | 200 lượt tạo hồ sơ thủ công tại `/admin/Petitions/CreateManual` cùng lúc |

## Kết quả dùng được

Đăng nhập, đọc tin tức và tạo hồ sơ lấy từ lượt 17:42–17:55. Trang chủ và tra cứu theo mã của lượt đó bị hủy số liệu vì phép đo sai, rồi đo lại lúc 17:56–17:57.

### Trung bình 3 lần — đăng nhập, tin tức, tạo hồ sơ

| Kịch bản | Thành công trung bình / 200 | Lỗi trung bình | Tỷ lệ lỗi trung bình | p50 trung bình (ms) | p95 trung bình (ms) | max trung bình (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Đăng nhập | 200 | 0 | 0,0% | 16.515 | 17.578 | 17.785 |
| Đọc tin tức | 200 | 0 | 0,0% | 901 | 1.553 | 1.616 |
| Tạo hồ sơ kiến nghị | 199,33 | 0,67 | 0,3% | 45.126 | 46.409 | 46.487 |

### Từng lần — đăng nhập, tin tức, tạo hồ sơ

| Lần | Kịch bản | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Đăng nhập | 200 | 200 | 0 | 0,0% | 16.427 | 17.478 | 17.675 |
| 1 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 837 | 1.444 | 1.498 |
| 1 | Tạo hồ sơ kiến nghị | 200 | 200 | 0 | 0,0% | 43.220 | 44.572 | 44.700 |
| 2 | Đăng nhập | 200 | 200 | 0 | 0,0% | 16.976 | 18.015 | 18.219 |
| 2 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 959 | 1.551 | 1.595 |
| 2 | Tạo hồ sơ kiến nghị | 200 | 200 | 0 | 0,0% | 46.579 | 47.900 | 47.965 |
| 3 | Đăng nhập | 200 | 200 | 0 | 0,0% | 16.142 | 17.240 | 17.461 |
| 3 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 906 | 1.664 | 1.756 |
| 3 | Tạo hồ sơ kiến nghị | 200 | 198 | 2 | 1,0% | 45.579 | 46.754 | 46.795 |

Lần 3, tạo hồ sơ có 2 lượt HTTP 500 trên `/admin/Petitions/CreateManual`.

### Trang chủ — đo lại

| Lần | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) | Quan sát |
|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | 200 | 192 | 8 | 4,0% | 2.662 | 3.373 | 3.577 | 8 lượt HTTP 500. Độ dài body thành công từ 27.989 đến 68.038 |
| 2 | 200 | 199 | 1 | 0,5% | 2.162 | 2.957 | 3.075 | 1 lượt HTTP 500. Độ dài body thành công từ 27.989 đến 68.038 |
| 3 | 200 | 0 | 200 | 100,0% | — | — | — | Cả 200 lượt HTTP 502 |

Lần 3 lệch mạnh so với hai lần trước. Sau lượt đó, một lần đọc trang chủ đơn lẻ trả HTTP 200, độ dài 68.038. Một lượt đọc 200 cùng lúc sau khi hệ phục hồi trả 200/200 HTTP 200, độ dài 68.038. Nội dung body dài 27.989 lúc đo lại chưa được lưu, nên chưa kết luận body đó là trang chủ đầy đủ.

Không lấy trung bình ba lần trang chủ, vì lần 3 là lúc hệ trả HTTP 502 cho toàn bộ lượt đọc.

### Tra cứu theo mã — đo lại

| Lần | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) | Quan sát |
|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | 200 | 58 | 142 | 71,0% | 1.159 | 1.642 | 1.648 | 142 lượt HTTP 429 trên `/api/public/petitions/{mã}` |
| 2 | 200 | 3 | 197 | 98,5% | 1.400 | 1.476 | 1.476 | 197 lượt HTTP 429 |
| 3 | — | — | — | — | — | — | — | BLOCKED: không lấy được antiforgery token khi tạo hồ sơ mẫu, lúc trang chủ đang trả HTTP 502 |

p50, p95 và max của tra cứu chỉ tính trên các lượt thành công. Một lượt đọc mã còn sống trước khi đo tải trả HTTP 200 và có mã hồ sơ.

## Số liệu đã hủy

Lượt 17:42 ghi trang chủ thành công 0/200 vì bộ đo coi chữ «Đang tải…» nằm sẵn trên trang chủ là trạng thái chờ. Trang chủ UAT có sẵn dòng này trong phần thống kê. Số đó không dùng.

Cùng lượt, tra cứu theo mã thành công 0/200 vì gọi `/api/app/public-petition`, đường này trả HTTP 404 trên UAT. Trang `/tra-cuu` khai báo đường tra cứu là `/api/public/petitions/`. Số đó không dùng.

## Dọn dẹp

| Mục | Số |
|---|---:|
| Hồ sơ ghi nhận ở lượt đầu, gồm 3 hồ sơ mẫu tra cứu | 601 |
| Đã xác nhận xóa mềm ở lượt đầu | 601 |
| Hồ sơ mẫu tạo thêm khi đo lại | 2 |
| Đọc lại hai hồ sơ mẫu đó | đã xóa mềm |
| Danh sách sống theo tiền tố `QA-AUTOTEST-UAT-CCU-` | 0 |
| Trạng thái sau khi đọc lại | CLEANUP_OK |

Lúc đo lại, bước dọn ghi CLEANUP_FAILED vì danh sách lọc còn thấy 2 mã mẫu. Đọc lại từng hồ sơ thì cả hai đã xóa mềm, và danh sách sống theo tiền tố còn 0.

## Nguồn

- `2026-12-11T10-42-16-5kb-200vu-3lan/BATCH-REPORT.md`
- `2026-12-11T10-56-21-5kb-200vu-3lan-do-lai-home-lookup/BATCH-REPORT.md`
- `2026-12-11T10-42-08-5kb-200vu-3lan-canary/BATCH-REPORT.md`

## Nhận xét trên các số đã đo

- Đăng nhập thành công 200/200 ở cả 3 lần, p50 khoảng 16–17 giây.
- Đọc tin tức thành công 200/200 ở cả 3 lần, p50 khoảng 0,8–1,0 giây.
- Tạo hồ sơ kiến nghị thành công 200/200 ở lần 1 và lần 2, lần 3 thành công 198/200. p50 khoảng 43–47 giây.
- Trang chủ đo lại thành công 192/200 rồi 199/200, sau đó lần 3 cả 200 lượt nhận HTTP 502.
- Tra cứu theo mã đo lại thành công 58/200 rồi 3/200. Lỗi mẫu là HTTP 429.
- Các số trên là quan sát. Chưa chấm đạt hay không đạt.
