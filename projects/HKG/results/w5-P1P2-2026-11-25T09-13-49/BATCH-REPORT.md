# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · P1 → P2

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net · bundle: https://imeeting.ddns.net/assets/app-fe-Fe-BW.js · repo 060ded4
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202611251613
- Thời điểm: 2026-11-25T09:13:49.885Z → 2026-11-25T09:15:12.732Z
- Cổng dụng cụ đo: selftest 29/29 (chạy trước batch) · Cổng môi trường: đạt (results/env-gate-2026-10-12T14-25-43)
- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js

- Tiến độ: 2 case đã xử lý · PASS 2 · FAIL 0 · BLOCKED 0 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.
- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.
- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).

## FAIL (0)
## BLOCKED (0)
## OBSERVED (0)
## PASS (2)
MP_32 · MP_18

## NOT-RUN (0)
## Dọn dẹp cuối batch
- Còn sót theo RUN_ID 202611251613: phiếu 0 · mẫu 0 · phiên 0
- QA-AUTOTEST có sẵn trước batch (không phải của lượt này, không động tới): 0
