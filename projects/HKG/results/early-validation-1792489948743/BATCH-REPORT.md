# Validation sớm — kết quả kiểm mở rộng

{"url":"https://hopkhonggiay.ddns.net","time":"2026-10-20T09:52:28.837Z","alias":"admin_A","bundle":["https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"]}

Self-test 4/4. Bộ đọc theo thông báo đang hiển thị, có đối chứng ẩn/hiện; đối chiếu ảnh mẫu phiếu và phiếu trong phiên.

- Phiếu độc lập: bật Cho phép xem thông tin biểu quyết trên form trống cũng gây báo lỗi trống; chọn chế độ thời gian tái hiện lỗi gốc. Các thao tác sau chạy liên tiếp nên không kết luận từng control là nguyên nhân độc lập.
- Phiếu trong form phiên mới chưa lưu: chọn thời gian hoặc thời điểm kết thúc gây báo đỏ trước Hoàn thành, xác nhận lỗi gốc. Chưa đo từ phiên đã lưu.
- Mẫu phiếu: chuyển Loại biểu quyết sang Chọn 1 phương án gây báo trống Tiêu đề, Nội dung và phương án trước Lưu. Phát hiện mới, chờ QA xét.
- Tạo phiên: Tiêu đề báo trống ngay khi mở (#8367/#8005, không log trùng). Bật Gửi Email xuất hiện thông báo Tiêu đề email không được để trống trước Lưu; DOM đã ghi, ảnh hiện tại không cuộn tới trường email nên cần ảnh bổ sung nếu log riêng.
- Khách mời: chưa thấy lỗi khi mở và đổi 6 lựa chọn đã thao tác. Loại phiên/phòng: chỉ kiểm vừa mở, chưa có control lựa chọn phù hợp bộ chọn hiện tại; không kết luận toàn màn sạch.

## Dữ liệu và bằng chứng
Không bấm Lưu/Hoàn thành, không tạo/sửa bản ghi nghiệp vụ; đóng browser hủy form. Không có fixture cần cleanup. Không có video/trace; ảnh và DOM lưu cạnh RESULT.json. Không chạy security/perf.

## Đang chờ QA
1. Duyệt phạm vi tại [BLUEPRINT](../early-validation-1792489669397/BLUEPRINT.md) để bổ sung testcase theo K-05; chưa sửa workbook.
2. Chọn iteration mặc định eCabinet hoặc sprint đang dùng cho HKG để tạo bug phiếu đã được user yêu cầu log.
3. Hai phát hiện mới (mẫu phiếu, tiêu đề email) chưa tự tạo ticket.

Nguồn lỗi gốc: ../early-validation-1792489669397/FAILURE-BUNDLE.json. Hồ sơ đã ghi BUG-LIST trước ADO. Kiểm trùng ADO trên đúng org bpn25106 đã thành công; org s trong môi trường shell là sai, chỉ override theo bug-routing khi gọi client.


Cập nhật QA xác nhận log: đã tạo [#8422](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8422) vào eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8. Ảnh đính kèm: phien-phieu-thoi-gian.png. Trạng thái chờ iteration phía trên là lịch sử, đã hoàn tất. Phạm vi testcase vẫn chờ QA duyệt.


QA yêu cầu log nốt: [Mẫu phiếu] Đổi loại biểu quyết làm báo lỗi các trường trống trước khi Lưu → [#8423](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8423). Giới hạn bằng chứng giữ nguyên như hồ sơ.


QA yêu cầu log nốt: [Tạo phiên họp - Gửi Email] Báo lỗi Tiêu đề email trống ngay khi bật Gửi Email, trước khi Lưu → [#8424](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8424). Giới hạn bằng chứng giữ nguyên như hồ sơ.
