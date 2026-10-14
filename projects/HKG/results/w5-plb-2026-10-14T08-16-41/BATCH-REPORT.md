# Báo cáo kiểm thử — HKG Phiếu biểu quyết và kết quả (đang chạy)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610141516
- Thời điểm: 2026-10-14T08:16:44.203Z → 2026-10-14T08:37:47.142Z
- Run ID: 202610141516 | Môi trường: stag
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (✓ measurement-integrity selftest: 29 đạt, 0 hỏng) · chấm cục bộ 5/5 · Cổng môi trường: ĐẠT — đăng nhập 5 alias, Users 200, mở được «Phiếu lấy ý kiến»
- Vệ sinh dữ liệu: (chưa chốt)
- Script: projects/HKG/run-w5-plb.js + w5-handlers-plb.js + w5-lib.js

- Tiến độ: 10/68 · PASS 8 · FAIL 1 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0

## Giới hạn của phép đo này
- Lane security và HKG_PLB_34, PLB_72, PLB_73, PLB_74 không chạy.
- Case đã có kết quả đo trước, không chạy lại: PLB_01=PASS · PLB_02=PASS · PLB_12=PASS · PLB_24=PASS · PLB_40=PASS · PLB_50=PASS · PLB_58=FAIL
- Không bấm «Bắt đầu phiên». Không đổi vai trò. FAIL là Potential Failure — chưa tạo bug ticket.
- Phần ghi «chưa chấm» là quan sát, không phải kết luận đạt/không đạt.

## FAIL (1)
### HKG_PLB_06 (P2) — Phiếu Hoạt động có Thời điểm kết thúc = hiện tại +5 phút, chờ quá giờ rồi Chạy → chuyển thẳng «Kết thúc»
- ✓ API lưu thời điểm kết thúc — isDateType=true toDate=2026-10-14T08:25:45.677Z hour=null minute=null
- · Toast khi bấm Chạy sau giờ — Chạy phiếu thất bại
- ✗ Chuyển «Kết thúc», không ở «Đang biểu quyết» — QA-AUTOTEST PLB_06 202610141516 admin 14/10/2026 15:20 Độc lập Hoạt động
- Bằng chứng: results/w5-plb-2026-10-14T08-16-41/evidence/PLB_06/PLB_06__truoc-chay.png ; results/w5-plb-2026-10-14T08-16-41/evidence/PLB_06/PLB_06__sau-gio.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (1)
### HKG_PLB_08 (P2) — Thời gian bắt đầu ở modal kết quả = lúc bấm Chạy (không phải lúc Hoàn thành)
- blockedCause: TOOL
- Lỗi dụng cụ đo: page.goto: Timeout 60000ms exceeded.
- Bằng chứng: results/w5-plb-2026-10-14T08-16-41/evidence/PLB_08/PLB_08__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## OBSERVED (0)

## INVALIDATED (0)

## PASS (8)
PLB_03 · PLB_04 · PLB_05 · PLB_07 · PLB_09 · PLB_10 · PLB_11 · PLB_13

## NOT-RUN (0)

## Dọn dẹp
- Theo từng case: xem mục trên. Cuối batch: (chưa quét cuối)

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa phát sinh control mới ngoài bước case trong lượt này | — | chưa |