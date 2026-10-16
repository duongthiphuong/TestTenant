> Mốc lịch sử — xem sổ trạng thái hiện tại: [RUN-STATUS](../RUN-STATUS.md). Không dùng tổng tại mốc này làm số case chưa chạy hiện tại.

# HKG — Kết quả chạy tiếp và dừng ngày 16/10/2026

- URL thực tế: https://hopkhonggiay.ddns.net · stag · commit runner f3dd38e, có sửa cục bộ.
- Bundle: app-DGInWKRp.js · tài khoản: admin_A và alias QA trong từng báo cáo.
- Thời điểm đóng: 2026-10-16T07:06:47.889Z.
- Dừng theo yêu cầu QA: hoàn tất case hiện tại, không mở case tiếp theo. SDC chưa bắt đầu trong hàng đợi ngày 16/10.
- Self-test chung 29/29; cổng môi trường 11/11 alias, canary Công bố và cleanup còn 0.

## Kết quả hợp lệ ngày 16/10

- 29 ID khác nhau; PASS 14 · BLOCKED 8 · OBSERVED 1 · RECORDED 5 · FAIL 1.
- Lấy trạng thái mới nhất theo ID, không cộng các lượt chạy lại. Không trích verdict từ lô PLP INVALIDATED.

| ID | Kết quả | Quan sát | Nguồn |
|---|---|---|---|
| HKG_PLP_06 | PASS | Setup: phiên Công bố: true trạng thái ANNOUNCED; Tiêu đề ngăn kéo «Chọn từ danh sách phiếu»: true Chọn từ danh sách phiếu Biểu quyết: Kế hoạch thanh tra liên ngành — [DEMO-5] Đang diễn ra — Phiên họp Thường kỳ UBND tháng 10/2026 Thời gian chỉnh sửa: 01/10/2026 - Người tạo: admi; Có ô tìm, nút «Xác nhận» và «Hủy»: true ; Thẻ phiếu có ô tick: true QA-AUTOTEST PLP_06 202610161359 DL; «Hủy» đóng ngăn kéo: true  | [ready-wave5-2026-10-16T06-59-35](../ready-wave5-2026-10-16T06-59-35/BATCH-REPORT.md) |
| HKG_PLP_09 | BLOCKED | Không mở được ngăn kéo | [ready-wave5-2026-10-16T06-54-11](../ready-wave5-2026-10-16T06-54-11/BATCH-REPORT.md) |
| HKG_PLP_11 | BLOCKED | Không mở được ngăn kéo | [ready-wave5-2026-10-16T06-54-11](../ready-wave5-2026-10-16T06-54-11/BATCH-REPORT.md) |
| HKG_PLP_13 | BLOCKED | Không mở được ngăn kéo | [ready-wave5-2026-10-16T06-54-11](../ready-wave5-2026-10-16T06-54-11/BATCH-REPORT.md) |
| HKG_PLQ_101 | PASS | Setup Đang biểu quyết, 2 người: true HTTP 200; Đã gửi, nút đổi «Xem / sửa phiếu đã gửi»: null  · Tham gia biểu quyết; Bỏ thẻ Thành viên và Lưu: true Cập nhật phiếu thành công; Tổng thành phần / Đã biểu quyết còn tính phiếu đã gửi không (Observed, Q-HKG-179): null  | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_102 | PASS | Setup Đang biểu quyết: true HTTP 200; Rút còn 0 giờ 1 phút: chặn hay lưu (Observed, Q-HKG-179): null HTTP 200 · Cập nhật phiếu thành công; Không 5xx: true —; Trạng thái sau đó (Observed, Q-HKG-179): null QA-AUTOTEST PLQ_102 202610161332 admin 16/10/2026 13:36 Độc lập Kết thúc | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_103 | OBSERVED | Ô nội dung còn sửa được không (Observed, Q-HKG-179): null disabled=true readonly=null | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_104 | PASS | KT không có icon Sửa: true Xem kết quả, Xem, Sao chép, Xóa; CB không có icon Sửa: true Xem kết quả, Xem, Sao chép, Xóa; URL Edit KT không lưu được nội dung mới: true disabled=true · bấm=false · HTTP null; URL Edit CB không lưu được nội dung mới: true disabled=true · bấm=false · HTTP null | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_105 | PASS | Tạo được: true Tạo phiếu biểu quyết thành công; Hủy không đổi tiêu đề: true QA-AUTOTEST PLQ_105 202610161332; Đóng (X) không đổi giờ: true giờ=1 | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_106 | PASS | Tạo phiếu có tệp: true Tạo phiếu biểu quyết thành công; Form «Tạo mới phiếu biểu quyết»: true ; Nội dung vấn đề được chép: true QA vấn đề 1 PLQ_106; Tiêu đề / thành phần / tệp (Observed): null tiêu đề «(trống)» · thẻ QA-AUTOTEST Chủ trì / QA-AUTOTEST Thành viên · tệp có; Đóng không lưu bản sao: true  | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_107 | PASS | Tạo bản gốc: true Tạo phiếu biểu quyết thành công; Lưu nháp bản sao: true Tạo phiếu biểu quyết thành công; Bản sao Bản nháp, bản gốc vẫn Hoạt động: true QA-AUTOTEST PLQ_107 202610161332 Sao Draft / QA-AUTOTEST PLQ_107 202610161332 Gốc Active | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_108 | PASS | Tạo bản gốc: true Tạo phiếu biểu quyết thành công; Hoàn thành bản sao: true Tạo phiếu biểu quyết thành công; Chạy được bản sao, «Đang biểu quyết»: true Chạy phiếu thành công · QA-AUTOTEST PLQ_108 202610161332 Sao admin 16/10/2026 13:42 Độc lập Đang biểu quyết | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_109 | BLOCKED | Không gắn được phiếu vào phiên. Không bấm «Bắt đầu phiên». | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_113 | PASS | Dòng Bản nháp: true QA-AUTOTEST PLQ_113 202610161332 admin 16/10/2026 13:43 Độc lập Bản nháp; Xóa được bản nháp, tìm lại 0: true Xóa thành công | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_114 | PASS | A và B mất: true 1 dòng; C không tick vẫn còn: true  | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_115 | PASS | Phiếu Đang biểu quyết (B) còn: true Processing; Cách xử lý cả lô (Observed): null A còn=1 · B còn=1 ·  · nút «Xóa» | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_PLQ_116 | PASS | Hủy popconfirm: dòng còn, không DELETE: true DELETE 0 | [ready-wave5-2026-10-16T06-54-11](../ready-wave5-2026-10-16T06-54-11/BATCH-REPORT.md) |
| HKG_PLQ_123 | PASS | Setup phiếu có dấu: true QA-AUTOTEST PLQ_123 202610161332 Phiếu Đợt Một; Tìm chữ thường (Observed, Q-HKG-76): null 1 dòng; Tìm không dấu (Observed, Q-HKG-76): null 0 dòng; Không 5xx: true — | [ready-wave5-2026-10-16T06-32-55](../ready-wave5-2026-10-16T06-32-55/BATCH-REPORT.md) |
| HKG_QTP_40 | RECORDED | Sau Từ chối, còn nút Duyệt=true. bấm Duyệt trên bản bị từ chối → APPROVED, note còn «». | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_41 | RECORDED | Sau khi Đã duyệt (APPROVED), nút còn [Từ chối: 0/1, Duyệt, Từ chối, Từ chối duyệt]. | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_42 | RECORDED | Q-HKG-134 chưa chấm chữ thông báo. chu_tri số thông báo trước=20, sau khi có file chờ, 5 dòng đầu: [[Đã Hủy] Phiên họp "QA-AUTOTEST PLP_06 202610161357" diễn ra từ 09:00 17/10/2026 (GMT+7) đến 11:00 17/10/2026 (GMT+7) tại PH-04 Phòng làm việc Thường trực HĐND xã Mường Nhé (12 chỗ) đã bị hủy bởi "admin" / [Mời] Bạn được admin mời làm chủ trì cho phiên họp "QA-AUTOTEST QTP_42 202610161352" diễn ra từ 09:00 17/10/2026 (GMT+7) đến 11:00 17/10/2026 (GMT+7) tại PH-04 Phòng làm việc | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_45 | BLOCKED | API status=REJECTED. thanh_vien thấy TL1 ở Tài liệu phiên họp=false. File do admin tải, không phải thanh_vien — nếu không thấy thì không Failed. | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_46 | BLOCKED | DATA: tài liệu không còn sau Lưu (toast «Cập nhật phiên họp thành công») | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_49 | BLOCKED | không thêm được chủ đề | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_50 | PASS | Toast «Từ chối tài liệu thành công». status=REJECTED, lý do API «Khánh QC 1234323232 $%$#^&$%». | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_51 | FAIL | Lý do API «  QA-AUTOTEST QTP_51 202610161352 thiếu chữ ký  ». Đã cắt hai đầu=false. | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_52 | RECORDED | 5000 ký tự không phải ngưỡng. Toast «Từ chối tài liệu thành công». status=REJECTED. Độ dài lý do lưu=5000. | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_54 | RECORDED | Q-HKG-68: sau Esc textarea còn=false; sau bấm góc màn textarea còn=true. Status=WAIT_APPROVE (kỳ vọng giữ Chờ duyệt). | [w4-qtp-a-2026-10-16T06-52-07](../w4-qtp-a-2026-10-16T06-52-07/BATCH-REPORT.md) |
| HKG_QTP_64 | BLOCKED | Tiên quyết «thanh_vien tải TL1» chưa dựng (menu «Thêm tài liệu Thêm nhóm tài liệu»). Quan sát thêm, không chấm: chu_tri thấy file admin tải=true; thanh_vien thấy=false; ho_tro thấy=false. | [w4-qtp-b-2026-10-16T07-04-18](../w4-qtp-b-2026-10-16T07-04-18/BATCH-REPORT.md) |

## Phân loại FAIL và kết quả bị hủy

- QTP_51: nghi Application Bug; lý do API còn 2 dấu cách đầu/cuối sau Từ chối. Nguồn gốc: docs/HKG_doc/14. Họp không giấy/1. Tài liệu dự án/Tài liệu Test/Module Họp không giấy/[Test report - Meeting] Quản trị phiên họp.xlsx, sheet Tài liệu, dòng 106: «Thực hiện trim space ở đầu và cuối trường dữ liệu». Có ảnh trước/popup/sau và API status REJECTED. Chưa có video/trace của FAIL; QA cần xác nhận trước khi ghi sổ bug hoặc tạo ticket. Không gọi Flaky, không tự retry.
- Lô ready-wave5-2026-10-16T06-46-01: INVALIDATED do selector PLP_06/09 bắt nhầm div con và dialog cha. Ảnh cho thấy checkbox có và Hủy đã đóng ngăn kéo. Dừng runner, giữ hồ sơ gốc kèm cảnh báo, cleanup phục hồi còn 0.
- Selector sửa theo DOM thật: ant-drawer-section; PLP_06 chạy lại PASS. PLP_09/11/13 chưa kiểm lại sau sửa cuối vì QA yêu cầu dừng.
- PLQ_116: lần đầu BLOCKED TOOL; ảnh cho thấy tooltip icon Xóa che nút Hủy. Sửa đường click/di chuyển chuột; lượt thay thế PASS, đã dọn.

## Dọn dẹp

- Các lô hoàn tất có cleanup riêng và quét cuối trong báo cáo nguồn.
- Phục hồi các lượt cũ: SDC 202610151941, QTP 202610151929 và PLQ 202610151909 đều đọc lại còn 0.
- Lô PLP bị hủy 202610161346: đọc lại còn 0 qua cleanup-wave5-interrupted-20261016.js.
- Lô QTP bị đóng cùng tiến trình xếp hàng 202610161359: ghi nhận chưa có verdict; dọn theo đúng run ID. QTP_64 được chạy riêng để hoàn tất case dở.
- Fixture READY-KEEP đã đăng ký tiếp tục theo hạn/cờ dọn trong README; không trộn với dữ liệu phát sinh của lượt này.

## Phần còn lại

- Hàng đợi dừng theo yêu cầu QA; không tuyên bố đã chạy hết HKG. Danh sách dự kiến và trạng thái dừng: STATE.json cục bộ.
- QTP nửa sau còn lại, SDC 22 case, các case PLP bị hủy/chưa thực thi và các chặn cũ giữ lại để tiếp tục sau.
- SDC_28–42: runner dùng form Chỉnh sửa trong khi TC yêu cầu Thêm mới; không dùng verdict cũ để kết luận đúng/sai.
- Security, tải lớn, hộp thư GME_109, chờ hết hạn TLT_52 và các nhánh chưa đủ phép đo vẫn ngoài phần hoàn tất.
- Remote có bổ sung D-40/D-41: phải phân tích ảnh hưởng trước lượt kế tiếp, nhất là chọn tất cả và tìm không dấu. Không sửa testcase trong lượt này.

## Thu hoạch tri thức

- Nghiệp vụ mới chốt trong lượt này: không có; D-40/D-41 là cập nhật QA có sẵn trên remote.
- Kết luận sản phẩm không phải bug mới: không có; lỗi đo PLP được giữ INVALIDATED.
- Câu hỏi nghiệp vụ mới: không có.
- Trạng thái defect: chưa tạo/chốt bug mới; không tạo ADO.
- Bài học: xác minh container bằng DOM thật; ancestor chứa chữ có thể là dialog cha sau khi drawer đóng; kiểm tooltip trước khi quy timeout cho nút.
- Dừng trên Windows: dừng process cha có thể đóng runner con; phục hồi bằng run ID và chạy riêng case dở.
