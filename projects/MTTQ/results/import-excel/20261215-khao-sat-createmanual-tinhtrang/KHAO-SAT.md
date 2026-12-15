# Khảo sát CreateManual — tình trạng và đơn vị xử lý chính

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- URL dự kiến: https://ubmattran-caobang.ddns.net
- Thời điểm: 2026-12-15T03:24:52.009Z
- Tài khoản: `admin`
- Phạm vi: mở `/admin/Petitions/CreateManual`, đọc form. Không lưu hồ sơ trong lượt này.

## Cổng đo
- Đăng nhập: được
- CreateManual HTTP: 200

## Quan sát form
Form «Thêm hồ sơ thủ công» có ô **Tình trạng hồ sơ** với đúng 8 giá trị như import:
- Mới tiếp nhận
- Đang xử lý tại xã/phường
- Đã giải quyết tại xã/phường
- MTTQ tỉnh tiếp nhận
- Đã nộp lên HĐND tỉnh
- Đã trình UBND tỉnh
- Đã giao sở/ngành
- Đã trình trung ương

Chữ trên form, đọc được trên ảnh:
- «Thêm hồ sơ theo cấp xử lý, địa bàn, tình trạng, đơn vị xử lý chính và đơn vị phối hợp — cùng tập trạng thái như khi import.»
- «Chọn đủ tình trạng như lúc import. Đơn vị xử lý chính chỉ bắt buộc với Đã giải quyết tại xã/phường và Đã giao sở/ngành.»
- «Bắt buộc khi tình trạng Đã giải quyết tại xã/phường hoặc Đã giao sở/ngành. Các tình trạng khác có thể để trống — hệ thống gán theo cấp/địa bàn.»

Nhãn **Đơn vị xử lý chính** không có dấu `*`. Option đầu của droplist là giá trị rỗng.

Lượt này dừng trước khi chọn tình trạng khác «Mới tiếp nhận» và trước khi bấm Lưu. Không tạo hồ sơ. Dọn: 0 tạo / 0 sót.

## Ảnh
- `01-createmanual.png`
