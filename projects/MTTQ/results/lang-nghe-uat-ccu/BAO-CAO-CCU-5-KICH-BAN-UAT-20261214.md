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
| Thời điểm | 14/12/2026, 11:13–11:25 giờ Việt Nam |
| Cổng dụng cụ đo | ĐẠT — `shared/measurement-integrity/selftest.js` 29/29; self-test trong script đạt |
| Cổng môi trường | HTTP 200 trang chủ, warmup đăng nhập và mở CreateManual |
| Canary | Tạo hồ sơ `KN-20261214-36BA306C`, rồi dọn CLEANUP_OK |

## Kịch bản

| Kịch bản | Mã đo | Việc đã làm |
|---|---|---|
| Đăng nhập | CCU-LOGIN | 200 phiên đăng nhập admin cùng lúc, rồi đăng xuất |
| Vào trang chủ | CCU-HOME | 200 lượt đọc trang chủ `/` cùng lúc |
| Tra cứu theo mã | CCU-LOOKUP-CODE | 200 lượt mở `/tra-cuu` và gọi `/api/public/petitions/{mã}` cùng lúc |
| Đọc tin tức | CCU-NEWS | 200 lượt đọc `/tin-tuc` cùng lúc |
| Tạo hồ sơ kiến nghị | CCU-CREATE | 200 lượt tạo hồ sơ thủ công tại `/admin/Petitions/CreateManual` cùng lúc |

## Trung bình 3 lần

| Kịch bản | Thành công trung bình / 200 | Lỗi trung bình | Tỷ lệ lỗi trung bình | p50 trung bình (ms) | p95 trung bình (ms) | max trung bình (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Đăng nhập | 200 | 0 | 0,0% | 16.295 | 17.048 | 17.165 |
| Vào trang chủ | 200 | 0 | 0,0% | 911 | 951 | 956 |
| Tra cứu theo mã | 200 | 0 | 0,0% | 1.498 | 1.992 | 2.034 |
| Đọc tin tức | 200 | 0 | 0,0% | 510 | 852 | 884 |
| Tạo hồ sơ kiến nghị | 200 | 0 | 0,0% | 34.976 | 35.976 | 36.059 |

## Từng lần chạy

| Lần | Kịch bản | Số lượt | Thành công | Lỗi | Tỷ lệ lỗi | p50 (ms) | p95 (ms) | max (ms) |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Đăng nhập | 200 | 200 | 0 | 0,0% | 17.292 | 18.095 | 18.178 |
| 1 | Vào trang chủ | 200 | 200 | 0 | 0,0% | 899 | 949 | 952 |
| 1 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.621 | 2.210 | 2.250 |
| 1 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 551 | 987 | 1.023 |
| 1 | Tạo hồ sơ kiến nghị | 200 | 200 | 0 | 0,0% | 36.243 | 37.493 | 37.561 |
| 2 | Đăng nhập | 200 | 200 | 0 | 0,0% | 15.910 | 16.657 | 16.779 |
| 2 | Vào trang chủ | 200 | 200 | 0 | 0,0% | 967 | 989 | 995 |
| 2 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.618 | 2.071 | 2.113 |
| 2 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 513 | 803 | 836 |
| 2 | Tạo hồ sơ kiến nghị | 200 | 200 | 0 | 0,0% | 33.928 | 34.877 | 34.942 |
| 3 | Đăng nhập | 200 | 200 | 0 | 0,0% | 15.684 | 16.393 | 16.537 |
| 3 | Vào trang chủ | 200 | 200 | 0 | 0,0% | 867 | 916 | 921 |
| 3 | Tra cứu theo mã | 200 | 200 | 0 | 0,0% | 1.256 | 1.696 | 1.740 |
| 3 | Đọc tin tức | 200 | 200 | 0 | 0,0% | 465 | 765 | 794 |
| 3 | Tạo hồ sơ kiến nghị | 200 | 200 | 0 | 0,0% | 34.758 | 35.557 | 35.673 |

Cả 15 lượt đều thành công 200/200. Không có mẫu lỗi.

## Bằng chứng độ đo

- Trang chủ: mọi lượt thành công có độ dài body **68.032**. Sau batch, một lần đọc đơn lẻ cũng HTTP 200, độ dài 68.032, host vẫn là UAT, toàn bộ body không phải chuỗi «Đang tải…».
- Tin tức: mọi lượt thành công có độ dài body **29.981**. Sau batch, một lần đọc đơn lẻ cũng HTTP 200, độ dài 29.981.
- Tra cứu: mỗi lần dùng một mã mẫu mới (`KN-20261214-5755D7A3`, `KN-20261214-72DCAE3C`, `KN-20261214-BFC4AA78`). Script chỉ ghi thành công khi API trả HTTP 200 và body chứa đúng mã đó. Độ dài tổng hợp trang + API của lượt thành công là **18.308**.
- Tạo hồ sơ: mỗi lần tạo 200 mã `KN-20261214-*` khác nhau.
- Ba lần chạy không trùng từng số thời gian với nhau.

## Đối chiếu lượt 11/12/2026

Cùng 5 kịch bản, 200 người cùng lúc, 3 lần. Lượt 11/12 ghi trang chủ HTTP 500/502 và tra cứu HTTP 429. Lượt này không còn các mã đó. Đăng nhập vẫn p50 khoảng 16 giây. Tạo hồ sơ lần này p50 khoảng 34–36 giây, thấp hơn khoảng 43–47 giây của 11/12. Nguyên nhân lệch chưa được hệ thống UAT giải thích thêm; số liệu dưới đây là quan sát ngày 14/12.

## Dọn dẹp

| Mục | Số |
|---|---:|
| Hồ sơ ghi nhận, gồm 3 hồ sơ mẫu tra cứu | 603 |
| Đã xác nhận xóa mềm | 603 |
| Danh sách sống theo tiền tố, chế độ Đang xử lý | 0 |
| Danh sách sống theo tiền tố, chế độ Theo dõi | 0 |
| Trạng thái | CLEANUP_OK |

Sau khi xóa mềm, gọi lại API công khai mã mẫu `KN-20261214-5755D7A3` trả HTTP 403 và thông báo không tìm thấy hồ sơ.

Số dòng tiền tố khi gồm hồ sơ đã xóa là 2.000 vì bộ lọc dừng ở 2.000 dòng; đó không phải danh sách sống.

Canary tạo 1 hồ sơ riêng trước batch và đã dọn CLEANUP_OK.

## Giới hạn của phép đo này

Các số là quan sát HTTP, chưa chấm đạt hay không đạt. Phép đo dùng request HTTP đồng thời, không mở 200 trình duyệt. Tra cứu bắn cùng một mã trong mỗi lần.

## Nguồn

- `2026-12-14T04-13-00-5kb-200vu-3lan-canary/BATCH-REPORT.md`
- `2026-12-14T04-13-20-5kb-200vu-3lan/BATCH-REPORT.md`
- `2026-12-14T04-13-20-5kb-200vu-3lan/results.json`
