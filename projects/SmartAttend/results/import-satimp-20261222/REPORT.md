# SATIMP Import — SmartAttend · 2026-12-22

Môi trường: `https://i-attendance.ddns.net/sgddtlangson`  
Tài khoản: `admin_A`  
Phạm vi trường lúc chạy case học sinh/nhân viên: `82883322 - mới`

Nguồn case: `projects/SmartAttend/testcases/testcase_SmartAttend.xlsx` sheet `SATIMP-Import`  
Testdata: `projects/SmartAttend/testcases/import-excel/testdata-20261222/`  
Bằng chứng: `evidence/`

## Tổng kết

| | Số case |
|---|---|
| Tổng | 40 |
| Passed | 34 |
| Failed | 6 |
| Blocked | 0 |

Canary import học sinh 1 dòng hợp lệ: xem trước Thêm mới 1, Lỗi 0.  
Dữ liệu `QA-AUTOTEST-*` đã dọn. Học sinh gốc `HS81041684` còn trên danh sách.

QA review 22/12: SATIMP_03 chuyển Passed (thiếu cột Trạng thái không tính lỗi — `not-a-bug.md` NAB-01).

## Failed

| ID | Kết quả | Bug |
|---|---|---|
| SATIMP_06 | Form Thêm lớp bắt buộc Mã lớp; mẫu ghi Mã lớp không bắt buộc và không tô vàng. | #9405 |
| SATIMP_09 | Mẫu nhân viên thiếu Email, Số điện thoại; thừa Mã thẻ; Phòng ban, tổ bộ môn nhập nhưng không hiển thị sau import (QA thấy tay). | #9406 |
| SATIMP_13 | Trống mã + họ tên + lớp: chỉ báo thiếu mã và họ tên, không báo thiếu lớp. | #9402 (có sẵn) |
| SATIMP_19 | Lớp 12D2 đang không gắn khối; file điền Khối 99 vẫn được nhận Thêm mới 1. | #9407 |
| SATIMP_24 | Năm học có ngày kết thúc trước ngày bắt đầu bị từ chối, nhưng lý do là «Mã học sinh và họ tên là bắt buộc…». | #9408 |
| SATIMP_37 | Nhân viên Năm sinh = `abc` vẫn xem trước hợp lệ, nhập được, Năm sinh hiển thị rỗng (QA thấy tay). | #9409 |

Bug chung: Lý do lỗi ở màn xem trước hiển thị chữ đen trên mọi màn import, cần màu đỏ — #9410.

## Passed đáng chú ý

- Mẫu Trường / Khu vực / Năm học / Khối / Ca / Ngày nghỉ: cột form được phủ, cột bắt buộc nền vàng.
- Học sinh: hợp lệ đầy đủ, hợp lệ tối thiểu, thiếu 1 bắt buộc, năm sinh `abc` / `-1` / `0`, họ tên 257 ký tự, mã trường ngoài phạm vi, upsert theo mã, 2 dòng trùng mã trong file, 1 dòng nhiều lỗi báo đủ 4 lý do.
- Ngày nghỉ / ca: ngày `abc`, đến trước từ, buổi ngoài danh sách, giờ `abc`, kết thúc trước bắt đầu.
- Khối: năm học không tồn tại; thứ tự âm.

## Ghi nhận

- SATIMP_33: Loại buổi `BuoiXYZ` được nhận. Hướng dẫn mẫu ghi «Sáng, Chiều hoặc loại khác», nên không chấm Failed.
- L-01 cũ (Mã trường học sinh chưa tô vàng): mẫu 22/12 đã tô vàng Mã trường.
- L-02 cũ (một dòng nhiều lỗi chỉ báo 1 lỗi): SATIMP_22 đã báo đủ thiếu họ tên, năm sinh, trường, lớp.
