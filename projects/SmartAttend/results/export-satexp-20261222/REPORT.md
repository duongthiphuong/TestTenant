# Báo cáo chạy Export Excel (SATEXP) — 22/12/2026

## Môi trường (E-02)
- URL: https://i-attendance.ddns.net/sgddtlangson
- Tài khoản: admin_A
- Phạm vi: trường 82883322 (SATEXP_01/21 chạy lại ở «Tất cả các trường»)
- Phiên bản: Phiên bản v1.1.2.2 · UTC+07:00
- Thời điểm chạy: 2026-12-22T09:20:45.907Z (+ chạy lại SATEXP_01/21 cùng ngày)
- Blueprint: `testcases/import-excel/blueprint_SATEXP_20261222.md` · Quyết định D-05 (file xuất đủ mọi cột trên danh sách)

## Tổng kết
- Failed: 6
- Passed: 24
- Ghi nhận: 2

## Chi tiết
| ID | Test case | Kết quả | Phân loại | Ghi chú / thực tế |
|---|---|---|---|---|
| SATEXP_01 | Trường học — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp (regression #9321 cột Trạng thái) | Failed | Application Bug #9411 | File thiếu cột: Cập nhật (chạy lại phạm vi Tất cả các trường: 8/8 dòng khớp, chỉ thiếu Cập nhật; mã 00000000 giữ dạng text). · file=truong-hoc_2026-12-22-162238.xlsx · sheet=Truong/Hướng dẫn · header file=Mã trường/Tên trường/Mô tả/Trạng thái · lưới 1 dòng / file 1 dòng |
| SATEXP_02 | Khu vực điểm danh — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp | Passed |  | file=khu-vuc_2026-12-22-162240.xlsx · sheet=Khu vực/Hướng dẫn · header file=Mã trường/Mã khu vực/Tên khu vực · lưới 1 dòng / file 1 dòng |
| SATEXP_03 | Học sinh — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp (regression #9344 không có cột Mã thẻ) | Failed | Application Bug #9411 | File thiếu cột: PIN trên máy, Họ tên trên máy, Thẻ trên máy, Trạng thái, Máy đồng bộ · file=hoc-sinh_2026-12-22-162243.xlsx · sheet=Học sinh/Hướng dẫn · header file=Mã học sinh/Họ tên/Năm sinh/Mã trường/Năm học/Khối/Lớp/Mã CSDLN/Khuôn mặt/Cập nhật · lưới 10 dòng / file 13 dòng |
| SATEXP_04 | Năm học — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp | Passed |  | file=nam-hoc_2026-12-22-162246.xlsx · sheet=Năm học/Hướng dẫn · header file=Mã trường/Năm học/Ngày bắt đầu/Ngày kết thúc · lưới 2 dòng / file 2 dòng |
| SATEXP_05 | Khối — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp | Passed |  | file=khoi_2026-12-22-162249.xlsx · sheet=Khối/Hướng dẫn · header file=Mã trường/Năm học/Khối/Thứ tự · lưới 1 dòng / file 1 dòng |
| SATEXP_06 | Lớp — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp (regression #9327 cột Sĩ số) | Passed |  | file=lop_2026-12-22-162252.xlsx · sheet=Lớp/Hướng dẫn · header file=Mã trường/Năm học/Khối/Mã lớp/Tên lớp/Sĩ số · lưới 3 dòng / file 3 dòng |
| SATEXP_07 | Thời gian điểm danh — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp | Failed | Application Bug #9411 | File thiếu cột: Trạng thái. · Lệch MỐC VỀ SỚM «Không» (lưới) / rỗng (file) là cách hiển thị tương đương — Testcase Issue, đã chuẩn hóa, không tính lỗi. |
| SATEXP_08 | Ngày nghỉ — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp (regression #9335 toàn sở có mã trường) | Passed |  | Phạm vi: lưới hiển thị tên trường «mới», file ghi «Một trường» + cột Mã trường 82883322 — tương đương (Testcase Issue, đã chuẩn hóa). |
| SATEXP_09 | Giáo viên/ nhân viên — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp | Failed | Application Bug #9411 | File thiếu cột: PIN trên máy, Họ tên trên máy, Thẻ trên máy, Email, Điện thoại, Trạng thái, Máy đồng bộ · File thừa cột: Mã thẻ (liên quan #9406). · file=nhan-vien_2026-12-22-162300.xlsx · sheet=Giáo viên nhân viên/Hướng dẫn · header file=Mã nhân viên/Họ tên/Năm sinh/Mã trường/Phòng ban, tổ bộ môn/Chức danh/Mã thẻ/Khuôn mặt/Cập nhật · lưới 10 dòng / file 12 dòng |
| SATEXP_10 | Trường học — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi | Passed |  | Tổng 1 · Thêm 0 · Cập nhật 0 · Không đổi 1 · Lỗi 0 (file 1 dòng) |
| SATEXP_11 | Khu vực điểm danh — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi | Passed |  | Tổng 1 · Thêm 0 · Cập nhật 0 · Không đổi 1 · Lỗi 0 (file 1 dòng) |
| SATEXP_12 | Học sinh — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi | Failed | Application Bug #9412 | Nhập lại đúng file vừa xuất (dữ liệu không đổi): xem trước Tổng 13 · Cập nhật 13 · Không đổi 0 · Lỗi 0. 7 màn khác báo Không đổi đúng. · Tổng 13 · Thêm 0 · Cập nhật 13 · Không đổi 0 · Lỗi 0 (file 13 dòng) |
| SATEXP_13 | Năm học — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi | Passed |  | Tổng 2 · Thêm 0 · Cập nhật 0 · Không đổi 2 · Lỗi 0 (file 2 dòng) |
| SATEXP_14 | Khối — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi | Passed |  | Tổng 1 · Thêm 0 · Cập nhật 0 · Không đổi 1 · Lỗi 0 (file 1 dòng) |
| SATEXP_15 | Lớp — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi | Passed |  | Tổng 3 · Thêm 0 · Cập nhật 0 · Không đổi 3 · Lỗi 0 (file 3 dòng) |
| SATEXP_16 | Thời gian điểm danh — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi | Passed |  | Tổng 6 · Thêm 0 · Cập nhật 0 · Không đổi 6 · Lỗi 0 (file 6 dòng) |
| SATEXP_17 | Ngày nghỉ — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi | Passed |  | Tổng 5 · Thêm 0 · Cập nhật 0 · Không đổi 5 · Lỗi 0 (file 5 dòng) |
| SATEXP_18 | Giáo viên/ nhân viên — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi | Failed | Application Bug #9412 | Nhập lại đúng file vừa xuất (dữ liệu không đổi): xem trước Tổng 12 · Cập nhật 12 · Không đổi 0 · Lỗi 0. · Tổng 12 · Thêm 0 · Cập nhật 12 · Không đổi 0 · Lỗi 0 (file 12 dòng) |
| SATEXP_19 | Học sinh — Tìm theo mã rồi Xuất: file chỉ chứa dòng khớp | Passed |  | lưới 1 dòng · file 1 dòng |
| SATEXP_20 | Giáo viên/ nhân viên — Tìm theo mã rồi Xuất: file chỉ chứa dòng khớp | Passed |  | lưới 1 dòng · file 1 dòng |
| SATEXP_21 | Trường học — Lọc Trạng thái = Vô hiệu rồi Xuất: file chỉ chứa trường Vô hiệu | Passed |  | Chạy lại ở phạm vi «Tất cả các trường» (bộ lọc M03 ẩn khi chọn 1 trường — #9358): lọc Vô hiệu → lưới 1 dòng, file 1 dòng, Trạng thái file = Vô hiệu. |
| SATEXP_22 | Học sinh — Tìm ra 0 dòng rồi Xuất: không lỗi, file chỉ có header hoặc thông báo rõ | Passed |  | file header-only (10 cột) |
| SATEXP_23 | Màn theo phạm vi trường — file xuất chỉ chứa dữ liệu trường đang chọn | Passed |  | Đọc từ file xuất W0 |
| SATEXP_24 | Học sinh — 11 dòng (10/trang): Xuất Excel đủ 11 dòng, không chỉ trang đang xem | Passed |  | lưới trang 1: 10 dòng · Hiển thị 1–10 / tổng 11 · file 11/11 |
| SATEXP_25 | Giáo viên/ nhân viên — 11 dòng (10/trang): Xuất Excel đủ 11 dòng | Passed |  | lưới trang 1: 10 dòng · Hiển thị 1–10 / tổng 11 · file 11/11 |
| SATEXP_26 | Năm học / Ngày nghỉ — cột ngày hiển thị dd/MM/yyyy, khớp lưới | Passed |  | 14 ô ngày · ví dụ Ngày bắt đầu=01/09/2097, Ngày bắt đầu=05/09/2026, Ngày kết thúc=31/05/2098 |
| SATEXP_27 | Thời gian điểm danh — cột giờ hiển thị HH:mm, khớp lưới | Passed |  | 6 dòng × 4 cột giờ |
| SATEXP_28 | Cột Cập nhật — đúng giờ Việt Nam, khớp lưới (regression #9297 lệch 7 tiếng) | Passed |  | so 20 dòng ở: Học sinh, Giáo viên/ nhân viên |
| SATEXP_29 | Mã trường / Mã CSDLN — giữ dạng chữ, không mất số 0 đầu, không ký hiệu khoa học | Passed |  | 44 ô Mã trường kiểu chữ |
| SATEXP_30 | Tiếng Việt có dấu trong ô dữ liệu, tên file, tên sheet | Passed |  | Tên file / sheet: truong-hoc_2026-12-22-162238.xlsx [Truong], khu-vuc_2026-12-22-162240.xlsx [Khu vực], hoc-sinh_2026-12-22-162243.xlsx [Học sinh], nam-hoc_2026-12-22-162246.xlsx [Năm học], khoi_2026-12-22-162249.xlsx [Khối], lop_2026-12-22-162252.xlsx [Lớp], thoi-gian-diem-danh_2026-12-22-162254.xlsx [Ca], ngay-nghi_2026-12-22-162258.xlsx [Ngày nghỉ], nhan-vien_2026-12-22-162300.xlsx [Giáo viên nhân viên] |
| SATEXP_31 | Học sinh — Ẩn cột Mã CSDLN qua nút Cột rồi Xuất: ghi nhận file có/không có cột | Ghi nhận |  | Ẩn cột Mã CSDLN (Học sinh) rồi Xuất: file vẫn có cột Mã CSDLN. Chỉ ghi nhận (Q-SA-14). |
| SATEXP_32 | Trường học — Ẩn cột Mô tả qua nút Cột rồi Xuất: ghi nhận file có/không có cột | Ghi nhận |  | Ẩn cột Mô tả (Trường) rồi Xuất: file vẫn có cột Mô tả. Chỉ ghi nhận (Q-SA-14). |

## Bug (QA 22/12)
1. **Đã log #9411 (L-29, gộp 1 bug)** — Xuất Excel thiếu cột so với danh sách (D-05): Trường (Cập nhật); Học sinh (PIN trên máy, Họ tên trên máy, Thẻ trên máy, Trạng thái, Máy đồng bộ); Thời gian điểm danh (Trạng thái); Nhân viên (PIN trên máy, Họ tên trên máy, Thẻ trên máy, Email, Điện thoại, Trạng thái, Máy đồng bộ) + thừa cột Mã thẻ (liên quan #9406).
2. **Đã log #9412 (L-30, luật D-06)** — Nhập lại chính file vừa xuất của Học sinh / Nhân viên: xem trước báo toàn bộ «Cập nhật», «Không đổi 0» dù dữ liệu không đổi (7 màn còn lại báo Không đổi đúng).

## Ghi nhận (Q-SA-14)
- Ẩn cột trên lưới rồi Xuất: file vẫn chứa cột bị ẩn (Học sinh / Mã CSDLN, Trường / Mô tả).
- Tên sheet file Trường là «Truong» (không dấu) — lưu ý nhỏ.

## Dọn dữ liệu (D-01/D-02)
- Toàn bộ dữ liệu QA-AUTOTEST-EXP-* đã xóa và kiểm lại = 0; trường seed QA-AUTOTEST-EXP-TR-VOHIEU đã xóa (kiểm lại 0).
- **Còn sót**: trường `30123554 QA-AUTOTEST-TRUONG-1797394501960` (Vô hiệu, tạo 17/12 bởi lượt chạy trước) — xóa bị chặn `Attendance:SchoolInUse` (còn HS/NV/thiết bị/lượt điểm danh). QA 22/12: để nguyên, QA tự xử lý.

## Bằng chứng
`results/export-satexp-20261222/evidence/` — SATEXP_xx-grid.png, SATEXP_xx-export.xlsx, SATEXP_xx-preview.png, after-cleanup-*.png, legacy-truong-delete-result.png.
