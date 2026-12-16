# LESSONS — FLOW26 wave P0 2026-12-16

## Đã xác nhận trên UAT

1. **Cấp xã (QT_XA):** CreateManual → holder **Ủy ban MTTQ Việt Nam Phường Thục Phán**, bước `B2` — khớp D-39 / discover. `FLOW26_01` PASS.
2. **Cấp tỉnh (QT_TINH):** CreateManual → holder **Ban dân chủ MTTQ tỉnh Cao Bằng**, bước `B1` — **lệch D-39** (kỳ vọng MTTQ xã), khớp draft QT_TINH. `FLOW26_08` BLOCKED Q-188; `FLOW26_73` PASS (đã đo).

## Runner / fixture

3. `QA-AT-mttq-xa-a` **404** trên HS Thục Phán → không đo chuyển bước (`FLOW26_02` FAIL dụng cụ / dữ liệu quyền). Wave sau dùng `QA-AT-mttq-phuong-thuc-phan` (hoặc alias đúng OU địa bàn tạo).
4. Login `QA-AUTOTEST-ban-tinh` / `QA-AT-mttq-tinh` fail trong lượt → `FLOW26_15`/`18` BLOCKED. Kiểm lại mk trong `account.md` / `.env`.
5. Soft-delete phải `POST …/soft-delete` + `reason` — `DELETE` trả 403. Đã sửa runner + dọn lại.

## L-97

6. HTML CreateManual cấp TINH vẫn có **~189** option «Đơn vị xử lý chính» (server-render). Ảnh QA / Syncfusion có thể **lọc sai theo cấp** (chỉ hiện MTTQ xã) chứ không phải list rỗng tuyệt đối — bổ sung case đo filter UI khi Cấp=Tỉnh.

## TC đề xuất

- Wave P0-b: chuyển bước xã với đúng alias OU Thục Phán.
- Case UI L-97: mở droplist Syncfusion khi Cấp=Tỉnh, đếm option hiển thị vs option HTML.
