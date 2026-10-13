# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · P0

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo c933c09
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610122234
- Thời điểm: 2026-10-12T15:34:25.447Z → 2026-10-12T15:36:44.654Z
- Cổng dụng cụ đo: selftest 29/29 (chạy trước batch) · Cổng môi trường: đạt (results/env-gate-2026-10-12T14-25-43)
- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js

- Tiến độ: 2 case đã xử lý · PASS 1 · FAIL 0 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.
- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.
- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).

## FAIL (0)
## BLOCKED (1)
### HKG_MP_47 (P0) — Tiêu đề + 2 vấn đề (Biểu quyết; Chọn 1 có 2 phương án), Mô tả trống → Lưu: toast thành công, modal đóng, dòng 
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-P0-2026-10-12T15-34-25/evidence/MP_47/MP_47__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

## OBSERVED (0)
## PASS (1)
PLB_40

## NOT-RUN (0)
## Dọn dẹp cuối batch
- Còn sót theo RUN_ID 202610122234: phiếu 0 · mẫu 0 · phiên 0
- QA-AUTOTEST có sẵn trước batch (không phải của lượt này, không động tới): 0
