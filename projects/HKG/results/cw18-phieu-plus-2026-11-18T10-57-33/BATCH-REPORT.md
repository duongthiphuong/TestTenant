# CW18 — Phiếu + / Lưu giờ tương lai / B6

- Prefix: QA-AUTOTEST CW18 P2611181057
- Summary: {"PASS":8,"OBSERVED":1,"FAIL":1}

| ID | KQ | Tiêu đề | Chi tiết |
|---|---|---|---|
| 0 | PASS | Login | https://imeeting.ddns.net/admin |
| B1 | PASS | Chọn loại phiên | {"n":6} |
| room | OBSERVED | Chọn phòng | {"n":0,"via":"nth1"} |
| time | PASS | Set giờ tương lai | {"start":"18/11/2026 19:58","end":"18/11/2026 21:58","pickerCount":4,"values":["18/11/2026","19:58","18/11/2026","23:58"]} |
| 9.plus | PASS | Sau click + | {"mode":"menu","menu":["Tạo phiếu mới","Chọn từ danh sách phiếu"],"dump":[{"clickedEval":{"ok":true,"cls":"ant-dropdown-trigger _iconWrap_jz |
| 9.1 | PASS | Tạo/chọn phiếu qua + | {"ok":true,"via":"chon-danh-sach","body":"Tạo mới phiên họp A Người tạo admin Bản nháp Thông tin phiên họp Nội dung phiên họp Tài liệu Phiếu |
| 9.2 | PASS | Xem trước có phiếu | Tạo mới phiên họp A Người tạo admin Bản nháp Thông tin phiên họp Nội dung phiên họp Tài liệu Phiếu lấy ý kiến Sơ đồ chỗ ngồi Xem trước Bản n |
| 7.2 | PASS | Lưu phiên giờ tương lai | url=https://imeeting.ddns.net/admin/meetings/7c00253a-f69d-20fb-ed70-40ed56d0de5f/config toast=[] errs=[] net=[{"status":200,"url":"https:// |
| B6 | FAIL | Deep link /meetings/{id} | url=https://imeeting.ddns.net/admin/meetings/7c00253a-f69d-20fb-ed70-40ed56d0de5f Not found |
| cleanup | PASS | Cleanup CW18 | {"meetings":6,"guests":6,"surveys":6} |