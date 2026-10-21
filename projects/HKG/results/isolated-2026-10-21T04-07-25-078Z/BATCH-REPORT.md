> **INVALIDATED (E-04)**: E-04: Đo vế request phiên cũ nhưng chưa đủ chuỗi nâng/hạ quyền và khóa/mở khóa; D-31 R-8 không cho tự chấm hiệu lực tức thì. Giữ dữ liệu gốc; chạy lại đủ case.

# HKG — tài khoản cô lập

URL: https://hopkhonggiay.ddns.net · alias admin_A và isolated_PQ58/PQ59 · 2026-10-21T04:07:25.082Z

## FAIL
### HKG_PQ_58
{"id":"HKG_PQ_58","account":"isolated_PQ_58","before":{"status":200,"path":"/odata/MeetingCalendar"},"change":{"http":204,"verified":true},"nextRequest":{"status":200,"path":"/odata/MeetingCalendar"},"sameSession":true}
Bằng chứng: evidence\PQ_58.json; evidence\PQ_58.png

## PASS
### HKG_PQ_59
{"id":"HKG_PQ_59","account":"isolated_PQ_59","before":{"status":200,"path":"/odata/MeetingCalendar"},"change":{"http":200,"verified":true},"nextRequest":{"status":401,"path":"/odata/MeetingCalendar"},"sameSession":true}
Bằng chứng: evidence\PQ_59.json; evidence\PQ_59.png

## Dọn dẹp
{"id":"HKG_PQ_58","userGone":true,"roleGone":true,"status":"SẠCH"}
{"id":"HKG_PQ_59","userGone":true,"roleGone":true,"status":"SẠCH"}
Kết thúc 2026-10-21T04:08:04.682Z
