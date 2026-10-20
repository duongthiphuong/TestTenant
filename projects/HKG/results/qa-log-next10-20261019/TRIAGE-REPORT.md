# Phân loại bảy FAIL được QA duyệt log — 19/10/2026

Đây là đối chiếu hồ sơ lịch sử 12–15/10, không chạy test mới. Môi trường https://hopkhonggiay.ddns.net (stag). Mỗi mục có fingerprint nguồn và giới hạn. Không gán Flaky. Không thao tác dữ liệu hệ thống trong lượt log này.

## HKG_LPH_51
Nhãn: Application Bug; QA xác nhận tạo ticket.
Dấu vân tay: stag · commit kho test bddf120; phiên bản sản phẩm không ghi · 2026-10-14T10:31:00.794Z · alias admin_A · runId 202610141731
Nguồn: results\w1-p3-lph-2026-10-14T10-31-00\RESULT.json
Mong đợi: Tự focus ô Tên loại phiên họp khi mở form Thêm mới, để người dùng gõ ngay.
Thực tế: gõ abc không bấm chuột → ô Tên=""
Bằng chứng: results\w1-p3-lph-2026-10-14T10-31-00\evidence\HKG_LPH_51\HKG_LPH_51__ket-qua.png
Đối chiếu phép đo: dữ liệu các case độc lập, không trùng byte hoặc chuỗi tải; có ảnh theo case và kết quả riêng. Đã đọc code thao tác; không tự suy có network/video nếu nguồn không có.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Ảnh cho thấy focus ở nút đóng và ô tên trống; chuỗi phím abc nằm trong script/RESULT, không có video. Ảnh gốc chứa email ở thanh bên nên giữ cục bộ.
Dọn: Báo cáo nguồn ghi quét runId 202610141731 còn 0.

## HKG_LPH_54
Nhãn: Application Bug; QA xác nhận tạo ticket.
Dấu vân tay: stag · commit kho test bddf120; phiên bản sản phẩm không ghi · 2026-10-14T10:31:00.794Z · alias admin_A · runId 202610141731
Nguồn: results\w1-p3-lph-2026-10-14T10-31-00\RESULT.json
Mong đợi: Nhấn Enter trong ô Tên khi dữ liệu hợp lệ phải thực hiện Lưu.
Thực tế: Enter trong ô Tên → bản ghi=0 · modal còn=1 · thông báo=""
Bằng chứng: results\w1-p3-lph-2026-10-14T10-31-00\evidence\HKG_LPH_54\HKG_LPH_54__ket-qua.png
Đối chiếu phép đo: dữ liệu các case độc lập, không trùng byte hoặc chuỗi tải; có ảnh theo case và kết quả riêng. Đã đọc code thao tác; không tự suy có network/video nếu nguồn không có.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Ảnh chụp danh sách sau khi runner chủ động đóng modal để tìm lại; không dùng ảnh này để chứng minh modal còn mở. Trạng thái modal=1 trước đóng và bản ghi=0 ghi trong RESULT/script. Ảnh có email nên giữ cục bộ.
Dọn: Báo cáo nguồn ghi quét runId 202610141731 còn 0.

## HKG_TLC_18
Nhãn: Application Bug; QA xác nhận tạo ticket.
Dấu vân tay: stag · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 2026-10-12T13:50:49.089Z · alias admin_A · runId 202610122045
Nguồn: results\w4-s1-2026-10-12T13-45-42\RESULT.json
Mong đợi: Đóng form khi có chủ đề thay đổi chưa lưu phải hỏi xác nhận bỏ thay đổi.
Thực tế: ✗ Đóng khi có thay đổi → hộp hỏi hủy thay đổi (Observed) · ✓ Mở lại không có chủ đề · ✓ Thêm chủ đề rồi F5 → không có chủ đề · Trình duyệt có hỏi «rời trang?» khi F5 — không có hộp thoại native bắt được trong headless (Q-HKG-92, D-31 R-2).
Bằng chứng: results\w4-s1-2026-10-12T13-45-42\evidence\HKG_TLC_18\HKG_TLC_18__hop-hoi.png
Đối chiếu phép đo: dữ liệu các case độc lập, không trùng byte hoặc chuỗi tải; có ảnh theo case và kết quả riêng. Đã đọc code thao tác; không tự suy có network/video nếu nguồn không có.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Ảnh chụp sau Đóng, không có video quá trình hoặc trace. Chỉ log thao tác Đóng; không log riêng F5. Ảnh có dữ liệu nền nên giữ cục bộ.
Dọn: Nguồn ghi cleanup dữ liệu phiên và đọc lại còn 0.

## HKG_DHP_38
Nhãn: Application Bug; QA xác nhận tạo ticket.
Dấu vân tay: stag · commit/bundle sản phẩm không ghi trong nguồn · 2026-10-13T06:38:27.886Z · alias chu_tri · runId 202610131333
Nguồn: results\wave3-dh-time-2026-10-13T06-33-44\RESULT.json
Mong đợi: Giờ kết thúc 10:60 phải báo phút không hợp lệ và không được tự đổi thành 11:00 rồi lưu.
Thực tế: Giờ kết thúc ĐÃ bị đổi dù giá trị không hợp lệ · giá trị nhập: ngày=(giữ) giờ=10:60 | lỗi trước Lưu: «» | Lưu: đã bấm, thông báo «Phiên họp QA-AUTOTEST DH_T2 202610131333: Thời gian kết thúc mới là 11:00 13/10/2026» | giờ kết thúc server ĐỔI → 11:00
Bằng chứng: results\wave3-dh-time-2026-10-13T06-33-44\evidence\HKG_DHP_38\HKG_DHP_38__sau-luu.png
Đối chiếu phép đo: dữ liệu các case độc lập, không trùng byte hoặc chuỗi tải; có ảnh theo case và kết quả riêng. Đã đọc code thao tác; không tự suy có network/video nếu nguồn không có.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Chưa chạy lại hiện tại. Fingerprint nguồn không ghi commit/bundle sản phẩm; alias chu_tri đối chiếu runner. Ảnh chứng minh toast giờ mới 11:00, chuỗi nhập 10:60 và kết quả API nằm trong RESULT/script. Sau lưu, phiên đã kết thúc nên các case sau BLOCKED, không dùng chúng làm bằng chứng cho case này.
Dọn: Nguồn ghi cleanup dữ liệu phiên và đọc lại còn 0.

## HKG_TCH_35
Nhãn: Application Bug; QA xác nhận tạo ticket.
Dấu vân tay: stag · commit kho test bddf120; phiên bản sản phẩm không ghi · 2026-10-14T11:35:04.896Z · alias chu_tri · runId 202610141827
Nguồn: results\w7-tch-rest-2026-10-14T11-27-37\RESULT.json
Mong đợi: Bấm logo/tên hệ thống phải đưa về Trang chủ /admin.
Thực tế: từ /admin/meetings bấm logo/tên hệ thống → /admin/meetings
Bằng chứng: results\w7-tch-rest-2026-10-14T11-27-37\evidence\HKG_TCH_35\HKG_TCH_35__sau-bam-logo.png
Đối chiếu phép đo: dữ liệu các case độc lập, không trùng byte hoặc chuỗi tải; có ảnh theo case và kết quả riêng. Đã đọc code thao tác; không tự suy có network/video nếu nguồn không có.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Không có network/video chứng minh riêng click thành công; runner đã gọi click rồi quan sát URL và ảnh sau thao tác. Ảnh gốc có email ở thanh bên nên giữ cục bộ.
Dọn: Fingerprint nguồn cleanupLeft=0; case điều hướng không tạo dữ liệu.

## HKG_LH_12
Nhãn: Application Bug; QA xác nhận tạo ticket.
Dấu vân tay: stag · commit/bundle sản phẩm không ghi trong nguồn · 2026-10-14T08:09:55.806Z · alias chu_tri · runId 202610141504
Nguồn: results\w7-lh2-2026-10-14T08-04-14\RESULT.json
Mong đợi: Một người có hai vai trò trong cùng phiên chỉ thấy một sự kiện của phiên đó trên lịch.
Thực tế: API cho tạo phiên với chu_tri ở cả vai Chủ trì và Người tham gia; số sự kiện trên lịch chu_tri = 2 (kỳ vọng 1)
Bằng chứng: results\w7-lh2-2026-10-14T08-04-14\evidence\HKG_LH_12\HKG_LH_12__lich-chu-tri.png
Đối chiếu phép đo: dữ liệu các case độc lập, không trùng byte hoặc chuỗi tải; có ảnh theo case và kết quả riêng. Đã đọc code thao tác; không tự suy có network/video nếu nguồn không có.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Tiền đề hai vai trò dựng qua API, chưa kiểm khả năng chọn cùng người ở hai vai trò qua form. Ảnh lịch không đọc trọn tiêu đề hai sự kiện; số đếm 2 theo bộ lọc tiêu đề trong runner. Fingerprint nguồn không ghi commit/bundle sản phẩm.
Dọn: Nguồn ghi cleanup dữ liệu phiên và đọc lại còn 0.

## HKG_PLQ_94
Nhãn: Application Bug; QA xác nhận tạo ticket.
Dấu vân tay: stag · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 2026-10-15T12:09:47.731Z · alias admin_A · runId xem nguồn
Nguồn: results\ready-wave5-2026-10-15T12-09-46\results.json
Mong đợi: Bấm Hoàn thành hai lần nhanh chỉ tạo một phiếu và không gây lỗi nội bộ/HTTP 500.
Thực tế: Chỉ 1 phiếu sau double-click: lưới 1 · API 1 · POST 2 · Tạo phiếu biểu quyết thành công | Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! · Không 5xx: 500 /api/survey
Bằng chứng: results\ready-wave5-2026-10-15T12-09-46\evidence\PLQ_94\PLQ_94__double.png · results\ready-wave5-2026-10-15T12-09-46\evidence\PLQ_94\PLQ_94__luoi.png
Đối chiếu phép đo: dữ liệu các case độc lập, không trùng byte hoặc chuỗi tải; có ảnh theo case và kết quả riêng. Đã đọc code thao tác; không tự suy có network/video nếu nguồn không có.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Chỉ có một phiếu được tạo; lỗi là phản hồi HTTP 500 của request thứ hai. Ảnh chụp khi toast đã tắt; HTTP và toast được ghi trong parts của results.json. Chưa có video/network trace đầy đủ.
Dọn: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## Kết quả log ADO

- HKG_LPH_51: [#8351](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8351)
- HKG_LPH_54: [#8352](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8352)
- HKG_TLC_18: [#8353](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8353)
- HKG_DHP_38: [#8354](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8354)
- HKG_TCH_35: [#8355](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8355)
- HKG_LH_12: [#8356](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8356)
- HKG_PLQ_94: [#8357](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8357)

Không log: HKG_TCH_21 và HKG_MP_38 theo kết quả kiểm tay QA đúng kỳ vọng; HKG_PLB_58 theo ngoại lệ toast QA chấp nhận (D-54). Không chạy batch mới, không tạo dữ liệu hệ thống trong lượt log này.
