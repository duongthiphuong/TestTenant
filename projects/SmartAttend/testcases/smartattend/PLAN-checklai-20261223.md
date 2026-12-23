# Plan check lại — SmartAttend (23/12/2026)

- Nguồn: `docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx`, các dòng cột Tester = «Check lại» (6 mục).
- Hệ: `https://i-attendance.ddns.net/sgddtlangson` · giả lập máy: `https://qc-gialap.ddns.net/Terminals`.
- Tài khoản: `admin_A`. Môi trường giả lập, được mutate (D-02).
- Prefix dữ liệu seed: `QA-AUTOTEST-CL1223-`. Dọn sau từng case và đọc lại để xác nhận (D-01, D-02).
- Xong mỗi wave thì dừng, báo kết quả, hỏi Phuong rồi mới sang wave sau.

Thứ tự theo phụ thuộc dữ liệu: W2 tạo học sinh cho W3 và W4; lượt chấm của W3 dùng cho W5.

| Wave | Mục (dòng Excel) | Cách check | Data seed | Chưa rõ / rủi ro | Trạng thái |
|---|---|---|---|---|---|
| W1 | b.4 Quản lý người dùng (dòng 42) | Tạo tài khoản → tab «Vai trò và phạm vi trường» → gán vai trò + trường → tải lại kiểm còn lưu → đăng nhập bằng tài khoản mới, kiểm chỉ thấy trường được gán → sửa / khóa | 1–2 tài khoản test, mật khẩu chỉ lưu trong file gitignore | Tài khoản có thể chỉ khóa được, không xóa được. Chưa có ma trận quyền (Q-SA-04) | Xong 23/12: phần gán đạt; bước 8, 12 hỏi dev, chưa log bug (Phuong chốt) |
| W2 | a.8 Mã HS, thẻ, trạng thái khuôn mặt / vân tay (dòng 32) | Tạo HS → khai báo mặt + vân tay → kiểm trạng thái trên web → đẩy xuống máy → đọc lại, kiểm họ tên trên máy | 2 HS, ảnh mặt tổng hợp (không dùng ảnh người thật) | Lab không có thẻ (D-03): phần thẻ là Not test | Đã chạy 23/12: web đạt; đẩy xuống máy và trạng thái vân tay cần dev xem (Q-SA-16–18); chờ Phuong chốt |
| W3 | a.10 Phân quyền theo thiết bị, khu vực (dòng 34) | HS được gán khu vực A chấm ở máy khu A và máy khu B → đối chiếu lịch sử. Tắt tùy chọn «Cho phép PIN không có trên máy» | 2 khu vực, dùng HS của W2 | Spec không ghi: chấm sai khu vực thì chặn hay chỉ ghi nhãn. Chưa thấy chỗ gán máy vào khu vực, cần dò UI | Đã chạy 23/12 15:08–15:33: ngoài khu vực không bị chặn; đạt / lỗi chờ Q-SA-19 |
| W4 | b.5 Đồng bộ nhận dạng giữa thiết bị (dòng 43) | Máy nguồn có HS + mặt + vân tay → «Chuyển dữ liệu» → đọc lại máy đích → chấm thử trên máy đích | Dùng HS của W2 | Cần 2 máy giả lập cùng trường. Phải xác nhận trước là không ghi vào máy thật | Đã chạy 23/12 15:41–16:14: học sinh, mặt không sang máy nhận, lô «đang chờ»; đã ghi BUG-LIST L-31, chưa log ADO (Q-SA-20) |
| W5 | b.19 Báo cáo lịch sử đồng bộ điểm danh (dòng 57) | Gửi lệnh «Đồng bộ điểm danh» từ máy để sinh lô → kiểm lô, số thành công / lỗi, lọc theo ngày | Lượt chấm của W3 | Chưa chắc lệnh này sinh lô, cần đo | Đã chạy 23/12: báo cáo sinh lô đúng số, xem lỗi và đồng bộ lại chạy; chưa đo bên kết nối lấy lại (Q-SA-21, 22); chờ Phuong chốt |
| W6 | a.12 Cảnh báo mất kết nối, bất thường (dòng 36) | Đặt webhook nhận → cho máy giả lập ngắt kết nối → đo thời gian tới khi nhận cảnh báo → trả webhook về giá trị cũ | 1 địa chỉ webhook test | «Bất thường» chưa định nghĩa (Q-SA-06). Không có ngưỡng giây (Q-SA-08): chỉ ghi số đo | Đã đo 23/12 phần trong web (mất kết nối, ngoại tuyến, kết nối lại); phần gửi cảnh báo BLOCKED, chờ địa chỉ nhận nội bộ (Q-SA-23) |
