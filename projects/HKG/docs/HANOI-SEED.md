# Dữ liệu phiên họp Hà Nội

Môi trường: https://hopkhonggiay.ddns.net · thời điểm tạo: 19/10/2026 · tài khoản thực hiện: admin_A và chủ trì hư cấu · phiên bản giao diện được lưu trong `seed-hanoi.manifest.json` tại `fingerprint.bundle`.

Các hồ sơ, văn bản và nội dung trong bộ dữ liệu này là hư cấu theo yêu cầu trình bày; không đại diện cho cuộc họp hay cán bộ thực tế. Không sử dụng để báo cáo kết quả hoạt động của cơ quan.

Chạy từ thư mục gốc kho:

```powershell
node projects/HKG/seed-hanoi.cjs
```

Đối soát dữ liệu server và chụp các màn hình:

```powershell
node projects/HKG/verify-hanoi.cjs
```

Cần Node.js và các dependency đã có trong package.json, Chromium của Playwright, cùng credential quản trị cục bộ trong `account.md`. Lệnh seed không gửi email/SMS. Các bản ghi được giữ trên môi trường theo yêu cầu phục vụ chụp ảnh; người yêu cầu quản lý thời điểm kết thúc sử dụng.

Giữ nguyên `seed-hanoi.manifest.json` khi chạy lại. File này lưu ID các bản ghi thuộc bộ dữ liệu; script không tạo lại bản ghi đã có. Trùng tiêu đề với bản ghi ngoài sổ quản lý sẽ khiến script dừng, tránh nhận nhầm dữ liệu. Không đổi tên hoặc xóa các bản ghi đang dùng rồi chạy lại nếu chưa cập nhật sổ quản lý.

Tài khoản để chụp: `hn.cchc.01` (chủ trì); `hn.cchc.02` (thư ký). Mật khẩu dùng chung cho các hồ sơ hư cấu nằm tại `seed-hanoi.private.json`, trường `password`; file này đã được loại khỏi Git bằng `.git/info/exclude`. Giữ file cục bộ này khi chạy lại, không đưa lên repo hoặc chia sẻ qua ảnh. Email dùng tên miền `.invalid`, điện thoại dùng dãy không liên hệ; không dùng thông tin cá nhân thật.

## Dữ liệu đã lưu

- 24 đại biểu gắn đơn vị, có hồ sơ liên hệ hư cấu. Chức vụ được lưu trong extraProperties và sổ quản lý; vị trí hiển thị phụ thuộc giao diện hiện có.
- 14 phiên họp trong tháng 10/2026, cùng chương trình và thành phần tham dự.
- Phiên chính: “Phiên họp thường kỳ Quý III/2026 của Ban Chỉ đạo Cải cách hành chính”, ngày 19/10/2026, 14:00–18:30; chủ trì Trần Quốc Khánh, thư ký Lê Thị Minh Hằng; phòng họp số 2, tầng 5, trực tiếp kết hợp trực tuyến.
- 21 có mặt, 3 vắng: hai người có lý do được ghi trong bình luận, một người không tham dự. API hiện có chung trạng thái Vắng, không có trạng thái riêng Vắng có phép.
- 12 tài liệu tải được thật: 6 PDF, 3 DOCX, 3 XLSX. Bản cục bộ ở `presentation-files/`; dung lượng được lấy từ tệp thực tế và quy đổi theo schema upload của site.
- 5 ý kiến diễn biến và 1 kết luận.
- 4 phiếu: 2 đã đóng, 1 đang mở, 1 chưa mở. Phiếu đầu có kết quả 19/1/1 trên 21 lượt; phiếu thứ hai 20/1/0 trên 21 lượt; phiếu đang mở 17/0/1 trên 18 lượt. Lần lượt có 3, 3, 6 và 24 đại biểu chưa gửi phiếu.
- Script kiểm tra đọc câu trả lời trên server, tính lại số lượng và tỷ lệ; không chỉ dựa vào số lượt gửi được ghi cục bộ.

## Màn hình để chụp

1. Trang chủ với tài khoản chủ trì: lịch hôm nay, trong tuần, phiên đang diễn ra và danh sách sắp tới.
2. Quản lý phiên họp: lọc theo loại “Phiên họp Ban Chỉ đạo Cải cách hành chính”. Không chụp danh sách quản trị chưa lọc vì còn dữ liệu cũ của hệ thống.
3. Thông tin phiên chính: https://hopkhonggiay.ddns.net/admin/meetings/scheduler?meetingId=a465243a-f276-f8cd-e17b-74b66ff18102
4. Tab Thành phần tham dự: danh sách 24 đại biểu và trạng thái điểm danh.
5. Tab Tài liệu phiên họp: 12 tệp và thông tin tệp.
6. Tab Phiếu lấy ý kiến; mở kết quả hai phiếu đã đóng, xem danh sách người đã/chưa gửi.
7. Tham gia phiên họp: chương trình, diễn biến và kết luận.
8. Form sửa phiên chính bằng quản trị: có sẵn các trường của bản ghi đã tạo.

Ảnh đối chiếu nằm trong `presentation-shots/`. Dữ liệu đọc lại đầy đủ ở `presentation-verification.local.json`, đã được loại khỏi Git. Không chỉnh DOM hoặc thay số thống kê để tạo ảnh.

## Giới hạn chưa đáp ứng

- Chưa sửa giao diện cố định: kho hiện tại là kho kiểm thử, không có mã nguồn ứng dụng hoặc quyền triển khai giao diện.
- Chưa đặt mã hệ thống `PH-2026-0187`: DTO tạo/cập nhật phiên không có trường mã tùy chọn, sequenceNumber do backend sinh. Không giả mã này trên ảnh.
- Sáu phiên lịch sử vẫn là Công bố: API bắt đầu từ chối vì ngoài khung giờ; cập nhật Status qua cấu hình không chuyển trạng thái. Tổng hiện tại: 12 Công bố, 1 Đang diễn ra, 1 Đã hủy. Cần backend hoặc cơ chế nhập dữ liệu được hỗ trợ để có sáu phiên Đã kết thúc đúng lịch sử.
- DTO tệp không hỗ trợ đặt lượt xem hoặc số hiệu văn bản riêng. Số hiệu có trong nội dung văn bản và sổ quản lý; chưa có số lượt xem được seed.
- Giữ nguyên dữ liệu và nhãn có sẵn của site. Không đảm bảo mọi màn hình quản trị toàn hệ thống đều không có từ bị cấm hoặc đều có dữ liệu; khi chụp cần dùng tài khoản và bộ lọc ở trên.
- Thời gian trên giao diện theo format của ứng dụng; chưa ép toàn bộ màn hình về một format dd/MM/yyyy HH:mm vì thiếu mã nguồn giao diện.
