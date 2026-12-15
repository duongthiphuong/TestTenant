# Báo cáo CCU prod — 5 kịch bản

Năm kịch bản: đăng nhập, vào trang chủ, tra cứu theo mã, đọc tin tức, và tạo hồ sơ kiến nghị trong phần hồ sơ kiến nghị.

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://langnghedannoi.caobang.gov.vn` |
| URL dự kiến | `https://langnghedannoi.caobang.gov.vn` |
| Commit / phiên bản | Không đọc được từ trang công khai |
| Tài khoản | alias `admin_prod` |
| Số người dùng cùng lúc | 200 cho mọi kịch bản |
| Số lần | 3 |
| Prefix hồ sơ | `QA-AUTOTEST-PROD-CCU-` |
| Chấm | OBSERVATION — chưa có ngưỡng thời gian do khách chốt, không chấm đạt/không đạt |
| Thời điểm | 14/12/2026, 11:35–11:49 giờ Việt Nam |

## Kịch bản

| Kịch bản | Mã đo | Việc đã làm |
|---|---|---|
| Đăng nhập | CCU-LOGIN | 200 phiên đăng nhập admin cùng lúc, rồi đăng xuất |
| Vào trang chủ | CCU-HOME | 200 lượt đọc trang chủ `/` cùng lúc |
| Tra cứu theo mã | CCU-LOOKUP-CODE | 200 lượt mở `/tra-cuu` và gọi `/api/public/petitions/{mã}` cùng lúc |
| Đọc tin tức | CCU-NEWS | 200 lượt đọc `/tin-tuc` cùng lúc |
| Tạo hồ sơ kiến nghị | CCU-CREATE | 200 lượt tạo hồ sơ thủ công tại `/admin/Petitions/CreateManual` cùng lúc |

Trang `/tra-cuu` trên prod khai báo `lookupUrl: "/api/public/petitions/"`.

## Cổng môi trường và canary

Self-test dụng cụ đo: đạt.

Lần canary đầu lúc 11:26 dừng vì kết nối tới prod hết thời gian ở bước đăng nhập. Không tạo hồ sơ. Dọn dẹp CLEANUP_OK, còn sống 0. Lượt đó không có số đo CCU.

Canary lại lúc 11:31: tạo hồ sơ `KN-20261214-22BE073C`, tra cứu HTTP 200, rồi xóa mềm. CLEANUP_OK.

## Trung bình 3 lần

| Kịch bản | Thành công trung bình / 200 | Lỗi trung bình | Tỷ lệ lỗi trung bình | p50 trung bình (ms) | p95 trung bình (ms) | max trung bình (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Đăng nhập | 99,67 | 100,33 | 50,0% | 4.170 | 4.365 | 11.134 |
| Vào trang chủ | 151,33 | 48,67 | 24,0% | 770 | 1.033 | 1.046 |
| Tra cứu theo mã | 60 | 140 | 70,0% | 618 | 692 | 700 |
| Đọc tin tức | 189,67 | 10,33 | 5,0% | 409 | 641 | 673 |
| Tạo hồ sơ kiến nghị | 193,33 | 6,67 | 3,0% | 16.593 | 17.142 | 17.301 |

p50, p95 và max chỉ tính trên các lượt thành công.

## Từng lần chạy

| Lần | Kịch bản | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Đăng nhập | 200 | 106 | 94 | 47,0% | 4.749 | 4.961 | 25.198 |
| 1 | Vào trang chủ | 200 | 151 | 49 | 24,5% | 676 | 905 | 934 |
| 1 | Tra cứu theo mã | 200 | 60 | 140 | 70,0% | 621 | 705 | 709 |
| 1 | Đọc tin tức | 200 | 193 | 7 | 3,5% | 413 | 654 | 680 |
| 1 | Tạo hồ sơ kiến nghị | 200 | 195 | 5 | 2,5% | 17.606 | 18.217 | 18.459 |
| 2 | Đăng nhập | 200 | 90 | 110 | 55,0% | 3.768 | 3.981 | 4.038 |
| 2 | Vào trang chủ | 200 | 148 | 52 | 26,0% | 976 | 1.256 | 1.263 |
| 2 | Tra cứu theo mã | 200 | 60 | 140 | 70,0% | 619 | 684 | 692 |
| 2 | Đọc tin tức | 200 | 186 | 14 | 7,0% | 420 | 654 | 676 |
| 2 | Tạo hồ sơ kiến nghị | 200 | 191 | 9 | 4,5% | 16.060 | 16.611 | 16.819 |
| 3 | Đăng nhập | 200 | 103 | 97 | 48,5% | 3.994 | 4.154 | 4.165 |
| 3 | Vào trang chủ | 200 | 155 | 45 | 22,5% | 659 | 938 | 941 |
| 3 | Tra cứu theo mã | 200 | 60 | 140 | 70,0% | 615 | 686 | 698 |
| 3 | Đọc tin tức | 200 | 190 | 10 | 5,0% | 394 | 616 | 664 |
| 3 | Tạo hồ sơ kiến nghị | 200 | 194 | 6 | 3,0% | 16.113 | 16.597 | 16.626 |

## Quan sát lỗi

- Đăng nhập: cả 3 lần, mọi lỗi mẫu là `fetch failed`.
- Vào trang chủ: lỗi gồm `fetch failed` và HTTP 500. Lần 1 có 3 lượt HTTP 500, lần 2 có 2 lượt, lần 3 có 1 lượt. Độ dài body thành công từ 27.988 đến 59.553. Body 27.988 chưa được lưu, nên chưa kết luận đó là trang chủ đầy đủ.
- Tra cứu theo mã: mỗi lần đúng 60/200 thành công. Lần 1: 120 lượt HTTP 429 trên `/api/public/petitions/{mã}` và 20 lượt `fetch failed`. Lần 2: 112 lượt HTTP 429 và 28 lượt `fetch failed`. Lần 3: 120 lượt HTTP 429 và 20 lượt `fetch failed`.
- Đọc tin tức: lỗi mẫu là `fetch failed`.
- Tạo hồ sơ kiến nghị: lỗi mẫu là `fetch failed`. Không còn HTTP 409 trong mẫu lỗi của đợt này.
- Đăng nhập lần 1 có max 25.198 ms.

## Đối chiếu với đợt 11/12/2026 trên cùng prod

Cùng 200 người dùng đồng thời. Tạo hồ sơ ngày 11/12 thành công khoảng 6–7/200, mẫu lỗi HTTP 409. Ngày 14/12 thành công trung bình 193,33/200, lỗi còn lại là `fetch failed`. Hai đợt cùng đường `/admin/Petitions/CreateManual`. Nguyên nhân tỷ lệ tạo hồ sơ tăng mạnh chưa đo được từ script; chưa kết luận sản phẩm đã được sửa.

Tra cứu theo mã ngày 11/12 được chấm thành công khi trang `/tra-cuu` không trả 5xx. Đợt này bắt buộc API trả HTTP 200 và body chứa mã hồ sơ. Vì phép đo khác nhau, không lấy 200/200 ngày 11/12 để so với 60/200 ngày 14/12.

## Sau lượt đo

Lúc 11:53 giờ Việt Nam, đọc đơn từng trang: `/`, `/tin-tuc`, `/tra-cuu`, `/admin/Account/Login` đều HTTP 200. Trang chủ dài 59.553. Đăng nhập admin lần 1 hết thời gian kết nối, lần 2 thành công trong 464 ms và mở được `/admin/Petitions/CreateManual`. Trong cùng khoảng, `curl` IPv4 tới prod vẫn HTTP 200. Kết nối Node tới prod lúc được lúc hết thời gian; quan sát này ghi ở phía máy đo, chưa tách hết thành lỗi máy chủ.

## Dọn dẹp

| Mục | Số |
|---|---:|
| Hồ sơ đã ghi nhận, gồm 3 hồ sơ mẫu tra cứu | 583 |
| Đã xác nhận xóa mềm | 583 |
| Còn trên danh sách sống | 0 |
| Trạng thái | CLEANUP_OK |

Dọn sau lần 1: CLEANUP_OK, còn sống 0. Sau lần 2: CLEANUP_OK, còn sống 0. Sau lần 3: CLEANUP_OK, còn sống 0. Dọn cuối: CLEANUP_OK.

## Nguồn

- `2026-12-14T04-31-12-5kb-200vu-3lan-canary/BATCH-REPORT.md`
- `2026-12-14T04-35-02-5kb-200vu-3lan/BATCH-REPORT.md`
- `2026-12-14T04-35-02-5kb-200vu-3lan/evidence/run-1.json`
- `2026-12-14T04-35-02-5kb-200vu-3lan/evidence/run-2.json`
- `2026-12-14T04-35-02-5kb-200vu-3lan/evidence/run-3.json`
- `2026-12-14T04-35-02-5kb-200vu-3lan/evidence/sau-ccu.json`

## Nhận xét trên các số đã đo

- Đọc tin tức có tỷ lệ lỗi thấp nhất trong năm kịch bản: trung bình 189,67/200.
- Tạo hồ sơ kiến nghị thành công trung bình 193,33/200, p50 khoảng 16–18 giây.
- Vào trang chủ thành công trung bình 151,33/200; còn HTTP 500 lẻ.
- Đăng nhập thành công khoảng một nửa số lượt, p50 khoảng 3,8–4,7 giây trên các lượt thành công.
- Tra cứu theo mã thành công 60/200 ở cả 3 lần. Lỗi chính là HTTP 429.
- Các số trên là quan sát. Chưa chấm đạt hay không đạt.
