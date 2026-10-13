# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · P0

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo c933c09
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610130947
- Thời điểm: 2026-10-13T02:47:12.619Z → 2026-10-13T03:05:24.933Z
- Cổng dụng cụ đo: selftest 29/29 (chạy trước batch) · Cổng môi trường: đạt (results/env-gate-2026-10-12T14-25-43)
- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js

- Tiến độ: 6 case đã xử lý · PASS 0 · FAIL 1 · BLOCKED 5 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.
- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.
- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).

## FAIL (1)
### HKG_PLP_16 (P0) — Bật đồng bộ → Người điều hành = Chủ trì + Thư ký, biểu quyết = Thành viên + Hỗ trợ; Hoàn thành; Lưu phiên; lướ
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Người điều hành = Chủ trì + Thư ký (Observed; lệch spec QLPLYK_74 → Spec mismatch, không kết luận bug) — ["QA-AUTOTEST Chủ trì","QA-AUTOTEST Thư ký"]
- ✓ Người biểu quyết = Thành viên + Hỗ trợ — ["QA-AUTOTEST Hỗ trợ","QA-AUTOTEST Thành viên"]
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại
- ✗ Toast «Cập nhật phiên họp thành công» khi Lưu phiên — Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · PUT {"status":200,"body":"ERR response.text: Protocol error (Network.getResponseBody): No data found for resource with given identifier\nRespons
- ✗ Phiếu P1 «Hoạt động», Nơi sử dụng «Phiên họp: …» — Active · Độc lập
- Bằng chứng: results/w5-P0-2026-10-13T02-47-12/evidence/PLP_16/PLP_16__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (5)
### HKG_PLP_35 (P0) — chu_tri chưa xác nhận tham gia → không chạy được phiếu; ghi nhận cách chặn
- blockedCause: ENV
- ✓ Setup: phiên Công bố (API, ngày mai 09:00) — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu (setup) — 3/3 lần: toast ["Tạo phiếu biểu quyết thành công","Cập nhật phiên họp thất bại"] · PUT {"status":200,"body":"ERR response.text: Protocol error (Network.getResponseBody): No data found for resource with given identifier\nResponse body is not availa · phiếu vẫn «Độc lập»
- Không gắn được phiếu vào phiên: PUT /api/meeting-config có SurveyIds trả HTTP 200 nhưng kết nối bị ngắt (net::ERR_QUIC/HTTP2_PROTOCOL_ERROR), UI báo «Cập nhật phiên họp thất bại»; lưu phiên KHÔNG kèm phiếu thì thành công — Unknown/Environment, cần dev xem log server
- Bằng chứng: results/w5-P0-2026-10-13T02-47-12/evidence/PLP_35/PLP_35__luu-phien-that-bai.png ; results/w5-P0-2026-10-13T02-47-12/evidence/PLP_35/PLP_35__loi.png
- Dọn dẹp: phiếu/mẫu xóa 3, còn 0; phiên còn 0

### HKG_PLP_36 (P0) — chu_tri xác nhận tham gia → «Chạy phiếu» → Đang biểu quyết; dòng có «Đóng phiếu» · «Xem kết quả»
- blockedCause: ENV
- ✓ Setup: phiên Công bố (API, ngày mai 09:00) — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu (setup) — 3/3 lần: toast ["Tạo phiếu biểu quyết thành công","Cập nhật phiên họp thất bại"] · PUT {"status":200,"body":"ERR response.text: Protocol error (Network.getResponseBody): No data found for resource with given identifier\nResponse body is not availa · phiếu vẫn «Độc lập»
- Không gắn được phiếu vào phiên: PUT /api/meeting-config có SurveyIds trả HTTP 200 nhưng kết nối bị ngắt (net::ERR_QUIC/HTTP2_PROTOCOL_ERROR), UI báo «Cập nhật phiên họp thất bại»; lưu phiên KHÔNG kèm phiếu thì thành công — Unknown/Environment, cần dev xem log server
- Bằng chứng: results/w5-P0-2026-10-13T02-47-12/evidence/PLP_36/PLP_36__luu-phien-that-bai.png ; results/w5-P0-2026-10-13T02-47-12/evidence/PLP_36/PLP_36__loi.png
- Dọn dẹp: phiếu/mẫu xóa 3, còn 0; phiên còn 0

### HKG_PLP_46 (P0) — thanh_vien chưa xác nhận tham gia, phiếu Đang biểu quyết → không biểu quyết được; ghi nhận cách chặn
- blockedCause: ENV
- ✓ Setup: phiên Công bố (API, ngày mai 09:00) — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu (setup) — 3/3 lần: toast ["Tạo phiếu biểu quyết thành công","Cập nhật phiên họp thất bại: Không có thực thể nào Meeting với id = 5c45243a-72ed-ea69-b8a9-0405c62ad7d6!"] · PUT {"status":404,"body":"{\"error\":{\"code\":null,\"message\":\"Không có thực thể nào Meeting với id = 5c45243a-72ed-ea69-b8a9-0405c62ad7d6!\",\"details\":null,\" · phiếu vẫn «Độc lập»
- Không gắn được phiếu vào phiên: PUT /api/meeting-config có SurveyIds trả HTTP 200 nhưng kết nối bị ngắt (net::ERR_QUIC/HTTP2_PROTOCOL_ERROR), UI báo «Cập nhật phiên họp thất bại»; lưu phiên KHÔNG kèm phiếu thì thành công — Unknown/Environment, cần dev xem log server
- Bằng chứng: results/w5-P0-2026-10-13T02-47-12/evidence/PLP_46/PLP_46__luu-phien-that-bai.png ; results/w5-P0-2026-10-13T02-47-12/evidence/PLP_46/PLP_46__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLP_47 (P0) — thanh_vien xác nhận tham gia → Đồng ý → Gửi phiếu → panel chu_tri hiện Đã biểu quyết 1
- blockedCause: ENV
- ✓ Setup: phiên Công bố (API, ngày mai 09:00) — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu (setup) — 3/3 lần: toast ["Tạo phiếu biểu quyết thành công","Cập nhật phiên họp thất bại"] · PUT {"status":200,"body":"ERR response.text: Protocol error (Network.getResponseBody): No data found for resource with given identifier\nResponse body is not availa · phiếu vẫn «Độc lập»
- Không gắn được phiếu vào phiên: PUT /api/meeting-config có SurveyIds trả HTTP 200 nhưng kết nối bị ngắt (net::ERR_QUIC/HTTP2_PROTOCOL_ERROR), UI báo «Cập nhật phiên họp thất bại»; lưu phiên KHÔNG kèm phiếu thì thành công — Unknown/Environment, cần dev xem log server
- Bằng chứng: results/w5-P0-2026-10-13T02-47-12/evidence/PLP_47/PLP_47__luu-phien-that-bai.png ; results/w5-P0-2026-10-13T02-47-12/evidence/PLP_47/PLP_47__loi.png
- Dọn dẹp: phiếu/mẫu xóa 3, còn 0; phiên còn 0

### HKG_PLP_48 (P0) — thanh_vien chưa xác nhận: thử «Tham gia biểu quyết» từ «Phiếu của tôi» → phải bị chặn như ở màn chờ
- blockedCause: ENV
- ✓ Setup: phiên Công bố (API, ngày mai 09:00) — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu (setup) — 3/3 lần: toast ["Tạo phiếu biểu quyết thành công","Cập nhật phiên họp thất bại"] · PUT {"status":200,"body":"ERR response.text: Protocol error (Network.getResponseBody): No data found for resource with given identifier\nResponse body is not availa · phiếu vẫn «Độc lập»
- Không gắn được phiếu vào phiên: PUT /api/meeting-config có SurveyIds trả HTTP 200 nhưng kết nối bị ngắt (net::ERR_QUIC/HTTP2_PROTOCOL_ERROR), UI báo «Cập nhật phiên họp thất bại»; lưu phiên KHÔNG kèm phiếu thì thành công — Unknown/Environment, cần dev xem log server
- Bằng chứng: results/w5-P0-2026-10-13T02-47-12/evidence/PLP_48/PLP_48__luu-phien-that-bai.png ; results/w5-P0-2026-10-13T02-47-12/evidence/PLP_48/PLP_48__loi.png
- Dọn dẹp: phiếu/mẫu xóa 3, còn 0; phiên còn 0

## OBSERVED (0)
## PASS (0)
—

## NOT-RUN (0)
## Dọn dẹp cuối batch
- Còn sót theo RUN_ID 202610130947: phiếu 0 · mẫu 0 · phiên 0
- QA-AUTOTEST có sẵn trước batch (không phải của lượt này, không động tới): 0
