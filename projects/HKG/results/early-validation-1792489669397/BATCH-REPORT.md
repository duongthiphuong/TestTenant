# Kiểm tra validation sớm — 20/10/2026

{"url":"https://hopkhonggiay.ddns.net","time":"2026-10-20T09:47:49.526Z","alias":"admin_A","bundle":["https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"]}

Self-test DOM 4/4. Đã đối chiếu ảnh: selector Ant cũ bỏ sót lỗi; lượt 1792489432096 INVALIDATED, cấm trích số.

## Phát hiện
- Phiếu độc lập: chọn hai chế độ thời gian gây lỗi thiếu Tiêu đề, thời gian, Người điều hành, người biểu quyết và Nội dung trước Lưu/Hoàn thành.
- Phiếu trong form phiên mới chưa lưu: tái hiện cùng lỗi; chưa đo trên phiên đã lưu.
- Tạo phiên: Tiêu đề báo trống ngay khi mở. Đã có #8367 và #8005; không tạo thêm ticket.
- Mẫu phiếu, loại phiên, phòng, khách mời: chưa thấy lỗi khi vừa mở; không kết luận toàn màn sạch.

## Phân loại
Application Bug cho phiếu: expected được QA chốt trong yêu cầu hiện tại; ảnh và DOM khớp, đăng nhập/đúng target đã xác minh; loại trừ lỗi selector bằng self-test và đối chiếu ảnh. Chưa khẳng định nguyên nhân mã nguồn.

## Dữ liệu và giới hạn
Không thao tác Lưu/Hoàn thành, không tạo/sửa/xóa bản ghi nghiệp vụ. Không có fixture cần dọn. Chưa kiểm các nhánh Hủy, lưu trống hay lưu hợp lệ; đang kiểm thêm đổi lựa chọn. Chưa sinh testcase do chờ duyệt blueprint K-05. Chưa tạo ADO do chờ QA xác nhận iteration theo skill.


Đã kiểm mở rộng: xem ../early-validation-1792489948743/BATCH-REPORT.md. Phát hiện thêm mẫu phiếu và tiêu đề email; chưa log khi chưa chốt QA.


Cập nhật QA xác nhận log: đã tạo [#8422](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8422) vào eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8. Ảnh đính kèm: phien-phieu-thoi-gian.png. Trạng thái chờ iteration phía trên là lịch sử, đã hoàn tất. Phạm vi testcase vẫn chờ QA duyệt.
