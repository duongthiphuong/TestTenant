# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · P0

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo c933c09
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610122248
- Thời điểm: 2026-10-12T15:48:19.595Z → 2026-10-12T15:52:15.168Z
- Cổng dụng cụ đo: selftest 29/29 (chạy trước batch) · Cổng môi trường: đạt (results/env-gate-2026-10-12T14-25-43)
- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js

- Tiến độ: 3 case đã xử lý · PASS 1 · FAIL 2 · BLOCKED 0 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.
- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.
- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).

## FAIL (2)
### HKG_PLP_08 (P0) — Tick phiếu độc lập → Xác nhận → Lưu phiên → `/admin/votings/surveys` Nơi sử dụng «Phiên họp: <tên>»
- ✓ Setup: phiếu độc lập — HTTP 200
- ✓ Nơi sử dụng ban đầu «Độc lập» — Độc lập
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Thấy phiếu trong ngăn kéo «Chọn từ danh sách phiếu»
- ✓ Phiếu hiện ở lưới tab —  QA-AUTOTEST PLP_08 202610122248 QA-AUTOTEST-FIX-LOAI-W2 09:00 13/10/2026 11:00 13/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Công bố  || QA-AUTOTEST PLP_08 202610122248 P1 admin 22:50 12/10/2026
- ✗ Toast «Cập nhật phiên họp thành công» — Cập nhật phiên họp thất bại
- ✗ Cột Nơi sử dụng «Phiên họp: <tên phiên>» — Độc lập
- Bằng chứng: results/w5-P0-2026-10-12T15-48-19/evidence/PLP_08/PLP_08__ngan-keo.png ; results/w5-P0-2026-10-12T15-48-19/evidence/PLP_08/PLP_08__sau-xac-nhan.png ; results/w5-P0-2026-10-12T15-48-19/evidence/PLP_08/PLP_08__luoi-phieu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLP_16 (P0) — Bật đồng bộ → Người điều hành = Chủ trì + Thư ký, biểu quyết = Thành viên + Hỗ trợ; Hoàn thành; Lưu phiên; lướ
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Người điều hành = Chủ trì + Thư ký (Observed; lệch spec QLPLYK_74 → Spec mismatch, không kết luận bug) — ["QA-AUTOTEST Chủ trì","QA-AUTOTEST Thư ký"]
- ✓ Người biểu quyết = Thành viên + Hỗ trợ — ["QA-AUTOTEST Hỗ trợ","QA-AUTOTEST Thành viên"]
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại
- ✗ Toast «Cập nhật phiên họp thành công» khi Lưu phiên — Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · PUT {"status":200,"body":"ERR response.text: Protocol error (Network.getResponseBody): No data found for resource with given identifier\nRespons
- ✗ Phiếu P1 «Hoạt động», Nơi sử dụng «Phiên họp: …» — Active · Độc lập
- Bằng chứng: results/w5-P0-2026-10-12T15-48-19/evidence/PLP_16/PLP_16__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (0)
## OBSERVED (0)
## PASS (1)
PLQ_88

## NOT-RUN (0)
## Dọn dẹp cuối batch
- Còn sót theo RUN_ID 202610122248: phiếu 0 · mẫu 0 · phiên 0
- QA-AUTOTEST có sẵn trước batch (không phải của lượt này, không động tới): 0
