# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · P1 → P2

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo c933c09
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610132124
- Thời điểm: 2026-10-13T14:24:19.024Z → 2026-10-13T14:30:20.603Z
- Cổng dụng cụ đo: selftest 29/29 (chạy trước batch) · Cổng môi trường: đạt (results/env-gate-2026-10-12T14-25-43)
- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js

- Tiến độ: 14 case đã xử lý · PASS 12 · FAIL 1 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.
- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.
- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).

## FAIL (1)
### HKG_MP_45 (P2) — Vấn đề 2 để trống Nội dung biểu quyết → Lưu: lỗi ở đúng vấn đề 2, vấn đề 1 không báo
- ✗ Báo lỗi đúng 1 chỗ «Nội dung biểu quyết không được để trống» (vấn đề 2) — []
- ✓ Không POST /api/voting — 0 request · toast Vui lòng nhập đầy đủ thông tin
- ✓ Không có mẫu nào được tạo
- Bằng chứng: results/w5-P1P2-2026-10-13T14-24-19/evidence/MP_45/MP_45__luu-van-de-2-trong.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

## BLOCKED (1)
### HKG_MP_43 (P2) — Xóa vấn đề giữa (3 vấn đề) → còn 2, đánh số lại Vấn đề 1, 2
- blockedCause: TOOL
- ✗ Còn 2 vấn đề: 1 và 3 — ["QA vấn đề 1 MP_43","QA vấn đề 2 MP_43","QA vấn đề 3 MP_43"]
- ✗ Đánh số lại «Vấn đề 1», «Vấn đề 2», không còn «Vấn đề 3»
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-P1P2-2026-10-13T14-24-19/evidence/MP_43/MP_43__sau-xoa.png ; results/w5-P1P2-2026-10-13T14-24-19/evidence/MP_43/MP_43__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

## OBSERVED (0)
## PASS (12)
MP_49 · MP_59 · MP_12 · MP_22 · MP_25 · MP_27 · MP_29 · MP_41 · MP_42 · MP_51 · MP_56 · MP_61

## NOT-RUN (0)
## Dọn dẹp cuối batch
- Còn sót theo RUN_ID 202610132124: phiếu 0 · mẫu 0 · phiên 0
- QA-AUTOTEST có sẵn trước batch (không phải của lượt này, không động tới): 0
