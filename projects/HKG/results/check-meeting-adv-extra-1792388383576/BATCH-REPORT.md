# Kiểm hai lỗi người dùng báo và tìm kiếm nâng cao phiên họp

URL: https://hopkhonggiay.ddns.net · stag · kho test 96341f8 · bundle app-DGInWKRp.js · alias admin_A.
Thời điểm: 2026-10-19T05:32:49.557Z → 2026-10-19T05:43:35.063Z. Self-test 29/29 trước các lượt; canary phiên Công bố/Đã hủy đã đọc lại và dọn.

## Ba phát hiện đề xuất QA xác nhận

1. Tạo mới: bấm Thêm mới, chưa nhập/chưa Lưu, đã hiện Tiêu đề không được để trống. Phần tử thực tế li.meetings-native-error-text; lỗi được chụp riêng form. Bằng chứng projects/HKG/results/check-new-meeting-title-1792388596849/RESULT.json và tao-moi-vua-mo.png.
2. Lọc trạng thái: cả 7 lựa chọn đều gửi OData status eq 0..6; HTTP 400 do so MeetingStatus enum với Edm.Int32. Có phiên ANNOUNCED/CANCELLED thật vẫn trả trống. Gộp một bug, không tách bảy. Nguồn ../check-meeting-adv-1792387969556/RESULT.json và ảnh ADV_STATUS_4.png, ADV_STATUS_6.png.
3. Xóa bộ lọc: năm ô nâng cao đã xóa nhưng vẫn giữ từ khóa tiêu đề, trái HKG_DSP_70. Nguồn ../check-meeting-adv-1792387969556/ADV_CLEAR_ALL.png.

## Phần kiểm bổ sung

- Loại phiên / Địa điểm: lọc đúng giá trị đối chứng thì có phiên; chọn giá trị khác thì không còn phiên.
- Ngày bắt đầu = kết thúc cùng ngày: có phiên đúng ngày. Lọc riêng một đầu mốc: OBSERVED; không suy diễn nghĩa từ/đến hay đúng ngày.
- Đóng/mở panel giữ lựa chọn trạng thái; request của trạng thái vẫn lỗi theo phát hiện 2.

## Truy vết và giới hạn

- HKG_DSP_55/59: control và 7 lựa chọn; HKG_DSP_58/60: request trạng thái lỗi. Không dựng Đang diễn ra/Hoàn thành để kiểm dữ liệu dương; HTTP 400 của hai lựa chọn đó đã đo.
- HKG_DSP_56/57: Loại/Địa điểm; HKG_DSP_64/65: ghi nhận mốc ngày; HKG_DSP_67: cùng ngày; HKG_DSP_70: xóa bộ lọc; HKG_DSP_71: đóng/mở panel.
- Chưa chạy loại/phòng không hoạt động, tìm trong dropdown, ngày sai, toàn bộ tổ hợp DSP_69; không tuyên bố phủ hết.
- Kết luận PASS cũ của mở form bị INVALIDATED vì selector bỏ sót lớp lỗi mới. Kết quả thay thế projects/HKG/results/check-new-meeting-title-1792388596849/RESULT.json. Ảnh cũ che thanh bên chồng lên form nên dùng ảnh chụp riêng form mới.
- PASS cũ của các trạng thái không có fixture dương không được dùng: request HTTP 400 đã chứng minh phép lọc hỏng. Dùng FINAL-REVIEW.json làm kết luận cuối.
- Lượt bổ sung 1792388297612 INVALIDATED do giữ điều kiện giữa case và định dạng ngày sai; cleanup đã 0.

## Dọn dẹp

- Hai phiên lượt chính và một phiên bổ sung đã xóa, đọc lại 0; sweeper HTTP 200 còn 0. Lượt chụp form không tạo dữ liệu.

## Bài học

- Kiểm DOM thực tế và ảnh trước khi kết luận không có lỗi; không chỉ dựa selector Ant Design.
- Không che sidebar nếu vùng che chồng form; chụp riêng form và chỉ che PII trong form.
- Kiểm HTTP trước khi chấm danh sách rỗng; đặt lại bộ lọc giữa case; input date nhận yyyy-MM-dd.
- Chưa tạo ticket ADO, chưa sửa testcase/workbook.

## QA xác nhận và ADO

QA yêu cầu log cả ba phát hiện ngày 19/10/2026. Đã tạo và đọc lại đúng sprint/area, đính kèm ảnh; lỗi trạng thái có thêm HTTP JSON.
- [Phiên họp - Tạo mới] Hiện lỗi Tiêu đề không được để trống ngay khi mở form: #8367 · https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8367
- [Phiên họp - Tìm kiếm nâng cao] Cả 7 bộ lọc trạng thái trả HTTP 400 và lưới trống: #8368 · https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8368
- [Phiên họp - Tìm kiếm nâng cao] Xóa bộ lọc vẫn giữ từ khóa tiêu đề: #8369 · https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8369
