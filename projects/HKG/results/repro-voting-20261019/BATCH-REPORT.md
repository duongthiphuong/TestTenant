# Báo cáo tái hiện lỗi biểu quyết HKG

Dấu vân tay: https://hopkhonggiay.ddns.net/admin/meetings/scheduler?meetingId=8365243a-7771-d2a7-58b6-02c5a961154f&join=1 · stag · 2026-10-19T09:19:47.503Z · alias admin_A · kho test 96341f8 · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js

Self-test: ✓ measurement-integrity selftest: 29 đạt, 0 hỏng. Lane UI; không chạy bảo mật hoặc tải. Phép đo lỗi kết quả hợp lệ: đúng phiếu, có DOM, ảnh và bốn GET HTTP 200; các modal giống nhau là hai modal đồng thời của cùng một thao tác, không phải hai case đọc nhầm kết quả.

1. **Lỗi kết quả: FAIL — Application Bug.** Trên đúng phiếu gốc: Đã biểu quyết 1/2 (50%), nhưng a/b/c đều 0/2 (0%). SurveyResponse có một bản ghi với answerId abe0998d-f653-4241-8c30-614c2f225437. ID này không thuộc ba phương án hiện tại, mà khớp phương án «Đồng ý» của mẫu choosenVotingId. Chưa chứng minh được bước nào gây lệch, không khẳng định nguyên nhân mã nguồn.

Kỳ vọng: Theo QA xác nhận ngày 19/10/2026: phiếu có hai người, ba phương án; câu trả lời đã gửi phải được ghi nhận vào phương án tương ứng. Nội dung khi biểu quyết và nội dung kết quả phải nhất quán.

Bằng chứng: [ảnh](ket-qua-phieu-goc.png), [API/DOM](RESULT.json), [bundle](failure-bundle-02.json). Chưa log ADO do chờ chọn iteration; QA đã yêu cầu log, không hỏi lại xác nhận bug.

2. **Lỗi popup công bố trong phiên: BLOCKED.** Phiếu gốc đã Published trước khi AI vào nên không bấm công bố lại. Dựng phiếu riêng: API tạo độc lập không lưu linkItemId/contextId; thử gắn bằng form Lưu phiên có toast Cập nhật phiên họp thất bại nên không có phiếu tại màn phiên. Không dùng timeout selector đó làm FAIL sản phẩm. Đối chứng phiếu độc lập: bấm Công bố gọi PUT trả 200 và trạng thái Published; không có bước Đồng ý. Modal kết quả vẫn mở. Chụp toast sau 3 giây không thấy toast, không đủ kết luận chưa từng xuất hiện. Nhánh độc lập không tái hiện được popup xác nhận mà QA báo.

Giới hạn: không sửa testcase, không tuyên bố đã tái hiện mới thao tác gửi phiếu gốc; chưa có video/trace. Bug #2 mô tả đúng sự lệch giữa câu trả lời và phương án hiện tại, không tự khẳng định a phải 1/2 khi dữ liệu gửi đang là Đồng ý của mẫu.

Dọn dẹp: final sweep phiếu còn 0; phiên QA còn 0. Phiên gốc chỉ đọc.

Bài học: Tách kiểm công bố ở màn độc lập và trong phiên; form gắn phiếu phải kiểm lại linkItemId và sự hiện diện trong phiên trước bước assert. Chưa sửa testcase.

Đã log lỗi kết quả [#8378](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8378) theo yêu cầu QA. Liên quan HKG_PLB_45, không đổi verdict lịch sử.
