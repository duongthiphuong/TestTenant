# Chạy lại case FAIL ngày 10/12/2026 — Công Đức

- URL đã bắn vào: `https://congduc-qc.qchub.vn` · `https://congduclangson.ddns.net/denkycung` · `https://congduclangson.ddns.net`
- Phiên bản: không đọc được commit trên giao diện
- Thời điểm: 2026-12-11
- Tài khoản: `host_admin_qc` (Product) · `host_admin` (UAT và Host)
- Phạm vi: case FAIL hôm qua chưa có mã ADO, chủ yếu các case 404 do đường dẫn bị cắt, cộng HL_07 và HT_02

## Kết quả chạy lại

| Case | Kết quả | Quan sát |
|---|---|---|
| TN_12 | FAIL | UAT: bỏ trống trường bắt buộc, form không gửi, thông báo trình duyệt «Please fill out this field.» Không có thông báo tiếng Việt. |
| TN_13 | BLOCKED | Form yêu cầu CAPTCHA ảnh, chưa gửi payload XSS. |
| QT_15 | PASS | Tạo QA-AUTOTEST QT15, Xem hiện tên và 50.000 VNĐ, sau Sửa danh sách giữ «QA-AUTOTEST da sua». |
| TCQ_17 | PASS | Mở được sổ quỹ tiền mặt và tiền gửi. |
| TCQ_18 | BLOCKED | Nộp 50.000 làm tiền mặt giảm 50.000 và tạo lệnh chờ xác nhận. Quỹ tiền gửi chưa tăng khi chưa xác nhận. Lệnh chờ đã hủy. |
| TCQ_19 | PASS | Ghi lãi 10.000, tiền gửi 10,96 tr → 10,97 tr, sổ có bút toán. Đã điều chỉnh giảm lại 10.000. |
| TCQ_20 | PASS | Bỏ trống lý do không lưu được. +10.000 rồi −10.000, tiền mặt trở lại 89,1 tr trước bước hủy lệnh nộp. |
| HVK_06 | PASS | Mở được sổ chi tiết hiện vật. |
| CMS_06 | PASS | Lọc bình luận Pending, không lỗi 500. |
| CMS_09 | PASS | Thêm, tìm và bỏ chặn email thăm dò. |
| HIOT_05 | PASS | Firmware HTTP 200, mở chi tiết KM-1 1.2.3. |
| HIOT_06 | BLOCKED | Form mở được, lưu trống bị chặn. Chưa thêm/sửa/xóa vì thiếu tệp và chữ ký gói. |
| HIOT_07 | BLOCKED | Cần thiết bị thật hoặc simulator. |
| HL_07 | PASS | HTTP 404, trang «Không tìm thấy trang», không lộ stacktrace. |
| HT_02 | FAIL | Hai mục dropdown cùng nhãn «Cài đặt tài khoản». Mục sau mở trang Change Password. |

## Dữ liệu còn lại

- Bản ghi `QA-AUTOTEST QT15` còn trên Quản lý công đức UAT vì màn hình không có xóa từng khoản. Khoản tiền mặt 50.000 của bản ghi này vẫn nằm trong số dư.
- Sổ quỹ còn bút toán lãi, điều chỉnh và hoàn tác mang tiền tố QA-AUTOTEST. Số dư tiền gửi đã về 10,96 tr VNĐ. Số dư tiền mặt sau hủy lệnh nộp là 89,2 tr VNĐ, gồm khoản 50.000 của QT_15.
- Email `qa-autotest-block@example.invalid` đã bỏ chặn và tìm lại không còn.

## Ticket ADO đã tạo sau khi QA duyệt

- TN_12 → L-72, ADO #9197 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9197
- HT_02 → L-73, ADO #9198 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9198

Iteration: `Portal\Sprint 34-2026 form 17-8 to 21-8`. Area: `Portal\Portal Merit`. Severity, Priority và AssignedTo để QA chỉnh trên ADO.
