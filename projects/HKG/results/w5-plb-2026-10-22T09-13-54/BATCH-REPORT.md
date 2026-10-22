# Báo cáo kiểm thử — HKG Phiếu biểu quyết và kết quả

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 0e6f1b3 · bundle: https://hopkhonggiay.ddns.net/assets/app-BSwNv51O.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610221613
- Thời điểm: 2026-10-22T09:13:55.039Z → 2026-10-22T09:15:20.269Z
- Run ID: 202610221613 | Môi trường: stag
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (✓ measurement-integrity selftest: 29 đạt, 0 hỏng) · chấm cục bộ 5/5 · Cổng môi trường: ĐẠT — đăng nhập 5 alias, Users 200, mở được «Phiếu lấy ý kiến»
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (1 mẫu)
- Script: projects/HKG/run-w5-plb.js + w5-handlers-plb.js + w5-lib.js

- Tiến độ: 1/1 · PASS 0 · FAIL 1 · BLOCKED 0 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0

## Giới hạn của phép đo này
- Lane security và HKG_PLB_34, PLB_72, PLB_73, PLB_74 không chạy.
- Case đã có kết quả đo trước, không chạy lại: —
- Không bấm «Bắt đầu phiên». Không đổi vai trò. FAIL là Potential Failure — chưa tạo bug ticket.
- Phần ghi «chưa chấm» là quan sát, không phải kết luận đạt/không đạt.

## FAIL (1)
### HKG_PLB_75 (P2) — Gửi `POST /api/survey-response` 2 lần song song cùng người → chỉ 1 bản ghi, Đã biểu quyết vẫn 1
- ✓ Hai POST không 5xx — 200, 200
- ✗ Đã biểu quyết 1/1, một dòng Thành viên — modal Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 2 /1 200% Chưa biểu quyết 0 /1 -100% 100% Tiêu  · dòng TV=0 · Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 2 /1 20
- Bằng chứng: results/w5-plb-2026-10-22T09-13-54/evidence/PLB_75/PLB_75__chi-tiet.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (0)

## OBSERVED (0)

## INVALIDATED (0)

## PASS (0)
—

## NOT-RUN (0)

## Dọn dẹp
- Theo từng case: xem mục trên. Cuối batch: phiếu 0 · mẫu 0 · phiên 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa phát sinh control mới ngoài bước case trong lượt này | — | chưa |