# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · P0

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo c933c09
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610122226
- Thời điểm: 2026-10-12T15:26:49.623Z → 2026-10-12T15:31:07.732Z
- Cổng dụng cụ đo: selftest 29/29 (chạy trước batch) · Cổng môi trường: đạt (results/env-gate-2026-10-12T14-25-43)
- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js

- Tiến độ: 7 case đã xử lý · PASS 4 · FAIL 2 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.
- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.
- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).

## FAIL (2)
### HKG_PLB_40 (P0) — 1 người biểu quyết Đồng ý trên 1 thành phần → «1/1 — 100%», Đã biểu quyết 1 (100%)
- ✓ Setup: thanh_vien biểu quyết Đồng ý — HTTP 200
- ✓ Mở modal «Xem kết quả»
- ✓ Tổng thành phần 1 — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_40 202610122226 Thời gian bắt đầu biểu quyết 12/10/2026 22:29 Th
- ✗ Đã biểu quyết 1/1 100%
- ✗ Chưa biểu quyết 0/1 0%
- ✓ Đồng ý «1/1 — 100.0%»
- ✓ Không đồng ý «0/1 — 0%»
- Bằng chứng: results/w5-P0-2026-10-12T15-26-49/evidence/PLB_40/PLB_40__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_58 (P0) — Phiếu Kết thúc → Công bố → «Đã công bố»; toast phải đúng chính tả
- ✓ Setup: Kết thúc — HTTP 200
- ✓ Mở modal «Xem kết quả»
- ✓ Không hộp xác nhận
- ✓ PUT /api/survey/publish/:id trả 200 — HTTP 200
- ✗ Toast công bố đúng chính tả tiếng Việt (D-29) — toast thực tế: «Công bố kết của của phiếu biểu quyết thành công»
- ✓ Trạng thái «Đã công bố» — QA-AUTOTEST PLB_58 202610122226 admin 12/10/2026 22:30 Độc lập Đã công bố
- Bằng chứng: results/w5-P0-2026-10-12T15-26-49/evidence/PLB_58/PLB_58__sau-cong-bo.png ; results/w5-P0-2026-10-12T15-26-49/evidence/PLB_58/PLB_58__dong-sau-cong-bo.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (1)
### HKG_MP_47 (P0) — Tiêu đề + 2 vấn đề (Biểu quyết; Chọn 1 có 2 phương án), Mô tả trống → Lưu: toast thành công, modal đóng, dòng 
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-P0-2026-10-12T15-26-49/evidence/MP_47/MP_47__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

## OBSERVED (0)
## PASS (4)
PLQ_111 · PLB_12 · PLB_24 · PLB_50

## NOT-RUN (0)
## Dọn dẹp cuối batch
- Còn sót theo RUN_ID 202610122226: phiếu 0 · mẫu 0 · phiên 0
- QA-AUTOTEST có sẵn trước batch (không phải của lượt này, không động tới): 0
