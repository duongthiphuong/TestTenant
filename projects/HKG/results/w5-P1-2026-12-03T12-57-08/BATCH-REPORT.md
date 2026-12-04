# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · P1

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net · bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js · repo d9d803e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202612031957
- Thời điểm: 2026-12-03T12:57:08.143Z → 2026-12-03T12:58:21.934Z
- Cổng dụng cụ đo: selftest 29/29 (chạy trước batch) · Cổng môi trường: đạt (results/env-gate-2026-10-12T14-25-43)
- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js

- Tiến độ: 1 case đã xử lý · PASS 0 · FAIL 0 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.
- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.
- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).

## FAIL (0)
## BLOCKED (1)
### HKG_PLQ_09 (P1) — Cột Nơi sử dụng: «Độc lập» cho phiếu độc lập, «Phiên họp: <tên>» cho phiếu gắn phiên (dạng «Phiên họp / Nội du
- blockedCause: ENV
- ✓ Phiếu độc lập: Nơi sử dụng «Độc lập» — QA-AUTOTEST PLQ_09 202612031957 admin 03/12/2026 19:58 Độc lập Hoạt động
- Vế «Phiên họp: <tên>» chưa kiểm được — không gắn được phiếu vào phiên (lưu phiên kèm phiếu bị ngắt kết nối, xem PLP_08/PLP_16)
- Bằng chứng: results/w5-P1-2026-12-03T12-57-08/evidence/PLQ_09/PLQ_09__doc-lap.png ; results/w5-P1-2026-12-03T12-57-08/evidence/PLQ_09/PLQ_09__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

## OBSERVED (0)
## PASS (0)
—

## NOT-RUN (0)
## Dọn dẹp cuối batch
- Còn sót theo RUN_ID 202612031957: phiếu 0 · mẫu 0 · phiên 0
- QA-AUTOTEST có sẵn trước batch (không phải của lượt này, không động tới): 3
