# Log danh sách 10 mục — 9 lỗi lịch sử và 1 phép đo sai được loại

Ngày xử lý 19/10/2026. Môi trường https://hopkhonggiay.ddns.net · stag. QA duyệt log cả danh sách; KM_116 được loại vì đo lại nội dung ảnh PASS. Chín mục còn lại dựa vào hồ sơ 12–15/10, không chạy batch mới. Không có dữ liệu mới phát sinh ngoài KM_116 đã dọn.

## HKG_PH_43
Phân loại: Application Bug; QA xác nhận.
Dấu vân tay: stag · 2026-10-14T08:32:55.123Z · alias admin_A · runId 202610141513 · commit kho test bddf120; commit/bundle sản phẩm không ghi
Nguồn: results\w1-p3-ph-2026-10-14T08-13-21\RESULT.json
Mong đợi: Tự focus ô Tên phòng họp khi mở form thêm mới.
Thực tế: gõ ngay «abc» → ô Tên="" · các ô=["PH1791965724387","","","","",""]
Bằng chứng: results\w1-p3-ph-2026-10-14T08-13-21\evidence\HKG_PH_43\HKG_PH_43__ket-qua.png
Đối chiếu dụng cụ: kết quả riêng từng case, không trùng byte; không dùng số tổng batch để suy bug; có đường dẫn ảnh và code thao tác. Không gán Flaky hoặc tuyên bố tái lập hôm nay.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Cùng họ triệu chứng với #8351 ở Loại phiên họp, nhưng đây là màn Phòng họp; chưa chứng minh cùng nguyên nhân mã nguồn. Không tạo lại ticket #8351. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.
Dọn: Xem cleanup/báo cáo nguồn; lượt log không tạo hay sửa dữ liệu hệ thống.

## HKG_KM_44
Phân loại: Application Bug; QA xác nhận.
Dấu vân tay: stag · 2026-10-14T10:13:57.979Z · alias admin_A · runId 202610141705 · commit kho test nguồn không ghi; commit/bundle sản phẩm không ghi
Nguồn: results\w1-p3-km-2026-10-14T10-05-27\RESULT.json
Mong đợi: Tự focus ô Họ và tên khi mở form thêm khách mời.
Thực tế: gõ ngay sau khi mở form → Họ và tên=""
Bằng chứng: results\w1-p3-km-2026-10-14T10-05-27\evidence\HKG_KM_44\HKG_KM_44__ket-qua.png
Đối chiếu dụng cụ: kết quả riêng từng case, không trùng byte; không dùng số tổng batch để suy bug; có đường dẫn ảnh và code thao tác. Không gán Flaky hoặc tuyên bố tái lập hôm nay.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Cùng họ triệu chứng với #8351 ở Loại phiên họp, nhưng đây là màn Khách mời; chưa chứng minh cùng nguyên nhân mã nguồn. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.
Dọn: Nguồn cleanupLeft rỗng (helper dọn case và tìm lại không còn dòng).

## HKG_LPH_48
Phân loại: Application Bug; QA xác nhận.
Dấu vân tay: stag · 2026-10-12T13:57:36.579Z · alias admin_A · runId 202610122056 · commit kho test nguồn không ghi; commit/bundle sản phẩm không ghi
Nguồn: results\w1-p2-lph-a-2026-10-12T13-56-54\RESULT.json
Mong đợi: Xóa bộ lọc phải xóa cả từ khóa và trạng thái, đưa danh sách về phạm vi mặc định.
Thực tế: sau Xóa bộ lọc: từ khóa="QA-AUTOTEST" · trạng thái="Trạng thái" · tổng trước="1-10 / 19 1 2 10 / trang ĐếnTrang" sau="1-10 / 10 1 10 / trang"
Bằng chứng: results\w1-p2-lph-a-2026-10-12T13-56-54\evidence\HKG_LPH_48\HKG_LPH_48__ket-qua.png
Đối chiếu dụng cụ: kết quả riêng từng case, không trùng byte; không dùng số tổng batch để suy bug; có đường dẫn ảnh và code thao tác. Không gán Flaky hoặc tuyên bố tái lập hôm nay.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Không suy từ tổng danh sách vì môi trường có thể có lượt test khác; căn cứ chính là từ khóa vẫn còn sau Xóa bộ lọc. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.
Dọn: Nguồn cleanupLeft rỗng (helper dọn case và tìm lại không còn dòng).

## HKG_KM_78
Phân loại: Application Bug; QA xác nhận.
Dấu vân tay: stag · 2026-10-12T15:49:34.670Z · alias admin_A · runId 202610122248 · commit kho test nguồn không ghi; commit/bundle sản phẩm không ghi
Nguồn: results\w1-p2-km-2026-10-12T15-48-21\RESULT.json
Mong đợi: Email hợp lệ có khoảng trắng đầu/cuối phải được trim trước khi kiểm tra và lưu.
Thực tế: Email có khoảng trắng hai đầu → KHÔNG lưu: lỗi=["Email không hợp lệ"] · toast="" · bản ghi=0 (EXP: trim rồi lưu)
Bằng chứng: results\w1-p2-km-2026-10-12T15-48-21\evidence\HKG_KM_78\HKG_KM_78__ket-qua.png
Đối chiếu dụng cụ: kết quả riêng từng case, không trùng byte; không dùng số tổng batch để suy bug; có đường dẫn ảnh và code thao tác. Không gán Flaky hoặc tuyên bố tái lập hôm nay.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Ảnh và thông báo validation chứng minh bị chặn; chưa đo việc trim phía API nếu gửi payload trực tiếp. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.
Dọn: Nguồn cleanupLeft rỗng (helper dọn case và tìm lại không còn dòng).

## HKG_PH_95
Phân loại: Application Bug; QA xác nhận.
Dấu vân tay: stag · 2026-10-12T14:55:41.271Z · alias admin_A · runId 202610122155 · commit kho test nguồn không ghi; commit/bundle sản phẩm không ghi
Nguồn: results\w1-p2-ph-2026-10-12T14-55-13\RESULT.json
Mong đợi: Tệp ảnh sơ đồ 0 byte phải bị từ chối kèm thông báo rõ; không yêu cầu nguyên văn.
Thực tế: ảnh 0 byte (EXP: báo «<Tên> không hợp lệ! Không thể tải lên»): xem trước=0 · thông báo=[]
Bằng chứng: results\w1-p2-ph-2026-10-12T14-55-13\evidence\HKG_PH_95\HKG_PH_95__ket-qua.png
Đối chiếu dụng cụ: kết quả riêng từng case, không trùng byte; không dùng số tổng batch để suy bug; có đường dẫn ảnh và code thao tác. Không gán Flaky hoặc tuyên bố tái lập hôm nay.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Chỉ log thiếu phản hồi khi từ chối tệp 0 byte; không log vì không có preview, không khẳng định server đã lưu tệp. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.
Dọn: Nguồn cleanupLeft rỗng (helper dọn case và tìm lại không còn dòng).

## HKG_DSP_37
Phân loại: Application Bug; QA xác nhận.
Dấu vân tay: stag · 2026-10-14T08:12:28.908Z · alias admin_A · runId 202610141512 · commit kho test bddf120; commit/bundle sản phẩm không ghi
Nguồn: results\w2-dsp-rest-2026-10-14T08-12-28\RESULT.json
Mong đợi: Bấm Làm mới liên tiếp phải tải lại danh sách thành công, không trả HTTP 400.
Thực tế: cách bấm=aria · request odata/Meetings=7 · mã=[400,400,400,400,400,400,400] · dòng=0
Bằng chứng: results\w2-dsp-rest-2026-10-14T08-12-28\evidence\HKG_DSP_37\HKG_DSP_37__ket-qua.png
Đối chiếu dụng cụ: kết quả riêng từng case, không trùng byte; không dùng số tổng batch để suy bug; có đường dẫn ảnh và code thao tác. Không gán Flaky hoặc tuyên bố tái lập hôm nay.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Không kết luận nguyên nhân backend; chưa có response body đầy đủ để xác định lỗi cụ thể. Chỉ log HTTP 400 và lưới trống sau thao tác UI. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.
Dọn: Xem cleanup/báo cáo nguồn; lượt log không tạo hay sửa dữ liệu hệ thống.

## HKG_DSP_52
Phân loại: Application Bug; QA xác nhận.
Dấu vân tay: stag · 2026-10-15T12:13:07.575Z · alias admin_A · runId 202610151913 · commit kho test f3dd38e; commit/bundle sản phẩm không ghi
Nguồn: results\ready-dsp-ui-2026-10-15T12-13-07\RESULT.json
Mong đợi: F5 ở Danh sách phiên họp đưa bộ lọc về mặc định, mất từ khóa theo D-31 R-3; QA xác nhận lại 19/10/2026.
Thực tế: sau F5 từ khóa="QA-AUTOTEST 202610151913-P16492 DSP_45" · N=1 (R-3: F5 về mặc định, mất từ khóa)
Bằng chứng: results\ready-dsp-ui-2026-10-15T12-13-07\evidence\HKG_DSP_52\HKG_DSP_52__ket-qua.png
Đối chiếu dụng cụ: kết quả riêng từng case, không trùng byte; không dùng số tổng batch để suy bug; có đường dẫn ảnh và code thao tác. Không gán Flaky hoặc tuyên bố tái lập hôm nay.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Yêu cầu reset từ khóa theo QA xác nhận lượt này; ticket lịch sử về giữ màn hình sau F5 ở chức năng khác không đồng nghĩa trùng case này. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.
Dọn: Nguồn ghi sotSauDon=0.

## HKG_VDP_16
Phân loại: Application Bug; QA xác nhận.
Dấu vân tay: stag · 2026-10-13T06:29:49.625Z · alias quan_ly · runId 202610131329 · commit kho test c933c09; commit/bundle sản phẩm không ghi
Nguồn: results\w2-p2b-2026-10-13T06-29-49\RESULT.json
Mong đợi: Lý do từ chối toàn khoảng trắng phải bị chặn như để trống; phiên vẫn Chờ duyệt.
Thực tế: lý do toàn khoảng trắng → toast="Từ chối phiên họp thành công" · trạng thái=" Nhân dân (Phòng 202) Từ chối " (kỳ vọng như để trống: lỗi, vẫn Chờ duyệt)
Bằng chứng: results\w2-p2b-2026-10-13T06-29-49\evidence\HKG_P2_B2\HKG_P2_B2__vdp16.png
Đối chiếu dụng cụ: kết quả riêng từng case, không trùng byte; không dùng số tổng batch để suy bug; có đường dẫn ảnh và code thao tác. Không gán Flaky hoặc tuyên bố tái lập hôm nay.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Không khẳng định toàn bộ luồng từ chối có lỗi; chỉ nhánh lý do toàn khoảng trắng. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.
Dọn: Nguồn ghi sotSauDon=0.

## HKG_TSP_60
Phân loại: Application Bug; QA xác nhận.
Dấu vân tay: stag · 2026-10-12T15:16:37.558Z · alias admin_A · runId 202610122216 · commit kho test c933c09; commit/bundle sản phẩm không ghi
Nguồn: results\w2-p2-2026-10-12T15-16-37\RESULT.json
Mong đợi: Nhập ngày không tồn tại 31-04-2027 phải báo lỗi ngày không hợp lệ; không âm thầm khôi phục ngày cũ.
Thực tế: gõ «31-04-2027» → ô="13-10-2026" · inline="" · toast="" (kỳ vọng báo lỗi)
Bằng chứng: results\w2-p2-2026-10-12T15-16-37\evidence\HKG_P2_A3\HKG_P2_A3__60.png
Đối chiếu dụng cụ: kết quả riêng từng case, không trùng byte; không dùng số tổng batch để suy bug; có đường dẫn ảnh và code thao tác. Không gán Flaky hoặc tuyên bố tái lập hôm nay.
Giới hạn: Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Không kết luận server lưu ngày sai; quan sát là giá trị về ngày cũ mà không có thông báo. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.
Dọn: Nguồn ghi sotSauDon=0.

## KM_116 — không log
Automation Issue của bộ chấm cũ. Đo ảnh thật: before JPEG 9fea8ade93a8b81ce60a2f8f4920a05b5279207a0d870a80795c69a020ff0b88; preview PNG eb71e1ca07da712c1dfd368acff442447f663b3f159c3f162bb2bca2bdd3e952; after PNG eb71e1ca07da712c1dfd368acff442447f663b3f159c3f162bb2bca2bdd3e952. after=preview và after khác before; HTTP 200; cleanupLeft rỗng.
Nguồn: results/recheck-km116-content-20261019-2026-10-19T05-39-22/CONTENT-COMPARISON.json

## Kết quả ADO

- Mục #1 · HKG_PH_43: [#8358](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8358)
- Mục #2 · HKG_KM_44: [#8359](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8359)
- Mục #3 · HKG_LPH_48: [#8360](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8360)
- Mục #4 · HKG_KM_78: [#8361](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8361)
- Mục #6 · HKG_PH_95: [#8362](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8362)
- Mục #7 · HKG_DSP_37: [#8363](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8363)
- Mục #8 · HKG_DSP_52: [#8364](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8364)
- Mục #9 · HKG_VDP_16: [#8365](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8365)
- Mục #10 · HKG_TSP_60: [#8366](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8366)

Mục #5 HKG_KM_116 không log: ảnh thật đọc lại khớp ảnh mới; Automation Issue của bộ so DocumentId cũ. Dữ liệu lần kiểm riêng đã dọn, cleanupLeft rỗng.
