# ENV-GATE-FAILED — HKG wave 5 · 13/10/2026

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · repo c933c09 · alias admin_A/chu_tri/thu_ky/thanh_vien/ho_tro

## Quan sát
- Cổng đạt lúc 21:25 (12/10): selftest 29/29, env-gate 6 vai trò (`results/env-gate-2026-10-12T14-25-43`).
- Sau đó `/auth/login` không phản hồi: `ERR_CONNECTION_TIMED_OUT`, curl 3/3 lần (60 s) mã 000.
- Chưa chạy nốt P0 (còn PLP_35/36/46/47/48) và chưa sang P1–P3.

## Trạng thái dữ liệu
- Mỗi case đã dọn + đọc lại 0 trước khi site sập (lượt cuối `w5-P0-2026-10-12T15-48-19`: phiếu 0 · mẫu 0 · phiên 0).
- Chưa quét lại được sau khi sập. Phiên/phiếu `QA-AUTOTEST EXP*` của lượt thăm dò đều đã dọn.
