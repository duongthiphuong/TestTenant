# HKG — tài khoản cô lập

URL: https://hopkhonggiay.ddns.net · alias admin_A và isolated_PQ58/PQ59 · 2026-10-21T04:18:09.859Z

## OBSERVED
### HKG_PQ_58
{"id":"HKG_PQ_58","account":"isolated_PQ_58","before":{"status":200,"path":"/odata/MeetingCalendar"},"change":{"http":204,"verified":true},"nextRequest":{"status":200,"path":"/odata/MeetingCalendar"},"sameSession":true,"details":{"initialTypes":{"route":"/auth/unauthorized","rows":0},"promotedTypes":{"http":204,"route":"/admin/meetings/types","rows":10},"demotedTypes":{"route":"/auth/unauthorized","rows":0},"limit":"Đã kiểm nâng/hạ role và F5 cùng phiên. Chưa thu mẫu request ghi ở bước nâng quyền; không chấm PASS toàn case. Hiệu lực tức thì chỉ ghi nhận theo D-31 R-8."}}
Bằng chứng: evidence\PQ_58.json; evidence\PQ_58.png

## PASS
### HKG_PQ_59
{"id":"HKG_PQ_59","account":"isolated_PQ_59","before":{"status":200,"path":"/odata/MeetingCalendar"},"change":{"http":200,"verified":true},"nextRequest":{"status":401,"path":"/odata/MeetingCalendar"},"sameSession":true,"details":{"disabledLogin":{"denied":true,"message":["You are not allowed to login! Your account is inactive or needs to confirm your email/phone number.","",""]},"reenabled":{"http":200,"verified":true,"loginAndData":200},"sessionEffect":"HTTP phiên cũ chỉ ghi nhận theo D-31 R-8, không tự yêu cầu hiệu lực tức thì"}}
Bằng chứng: evidence\PQ_59.json; evidence\PQ_59.png

## Dọn dẹp
{"id":"HKG_PQ_58","userGone":true,"roleGone":true,"status":"SẠCH"}
{"id":"HKG_PQ_59","userGone":true,"roleGone":true,"status":"SẠCH"}
Kết thúc 2026-10-21T04:19:36.159Z
