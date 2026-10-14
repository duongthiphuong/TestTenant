# Báo cáo kiểm thử — HKG Phiếu biểu quyết và kết quả

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610141514
- Thời điểm: 2026-10-14T08:14:39.306Z → 2026-10-14T08:15:59.104Z
- Run ID: 202610141514 | Môi trường: stag
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (✓ measurement-integrity selftest: 29 đạt, 0 hỏng) · chấm cục bộ 5/5 · Cổng môi trường: KHÔNG ĐẠT — me=200 canary=false
- Vệ sinh dữ liệu: (chưa chốt)
- Script: projects/HKG/run-w5-plb.js + w5-handlers-plb.js + w5-lib.js

- Tiến độ: 0/68 · PASS 0 · FAIL 0 · BLOCKED 0 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0

## Giới hạn của phép đo này
- Lane security và HKG_PLB_34, PLB_72, PLB_73, PLB_74 không chạy.
- Case đã có kết quả đo trước, không chạy lại: PLB_01=PASS · PLB_02=PASS · PLB_12=PASS · PLB_24=PASS · PLB_40=PASS · PLB_50=PASS · PLB_58=FAIL
- Không bấm «Bắt đầu phiên». Không đổi vai trò. FAIL là Potential Failure — chưa tạo bug ticket.
- Phần ghi «chưa chấm» là quan sát, không phải kết luận đạt/không đạt.

## FAIL (0)

## BLOCKED (0)

## OBSERVED (0)

## INVALIDATED (0)

## PASS (0)
—

## NOT-RUN (0)

## Dọn dẹp
- Theo từng case: xem mục trên. Cuối batch: (chưa quét cuối)

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa phát sinh control mới ngoài bước case trong lượt này | — | chưa |