# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js · repo 2382e76
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610211531
- Thời điểm: 2026-10-21T08:31:08.749Z → 2026-10-21T08:34:56.252Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 4/4 · PASS 0 · FAIL 3 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_04, HKG_PLP_05, HKG_PLP_07, HKG_PLP_10, HKG_PLP_12, HKG_PLP_14, HKG_PLP_15, HKG_PLP_17, HKG_PLP_18, HKG_PLP_21, HKG_PLP_24, HKG_PLP_25, HKG_PLP_32, HKG_PLP_06, HKG_PLP_09, HKG_PLP_11, HKG_PLP_13, HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (3)
### HKG_PLP_21 (P2) — Tắt đồng bộ → thành phần đồng bộ bị gỡ, thêm tay được
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Bật đồng bộ thì có thành phần — QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ
- ✓ Tắt đồng bộ thì gỡ thành phần đã đồng bộ — còn: —
- ✓ Thêm tay QA-AUTOTEST Thành viên — QA-AUTOTEST Thành viên
×
- ✓ Thẻ thêm tay có nút X — X=1
- ✗ Toast «Tạo phiếu biểu quyết thành công» — Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- Bằng chứng: results/w5-plp-2026-10-21T08-31-07/evidence/PLP_21/PLP_21__tat-dong-bo.png ; results/w5-plp-2026-10-21T08-31-07/evidence/PLP_21/PLP_21__danh-sach-thanh-vien-them-tay.png ; results/w5-plp-2026-10-21T08-31-07/evidence/PLP_21/PLP_21__hoan-thanh.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_05 (P2) — Nội dung ND1 có khối phiếu riêng (tạo, chọn, tìm) tách với phiếu của phiên
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — Không đạt
- ✗ Nơi sử dụng gắn phiên và nội dung — Độc lập
- Bằng chứng: results/w5-plp-2026-10-21T08-31-07/evidence/PLP_05/PLP_05__tab-noi-dung.png ; results/w5-plp-2026-10-21T08-31-07/evidence/PLP_05/PLP_05__khoi-phieu-nd1.png ; results/w5-plp-2026-10-21T08-31-07/evidence/PLP_05/PLP_05__sau-luu-nd1.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_14 (P1) — Chọn phiếu cho nội dung ND1 → Lưu phiên → Nơi sử dụng ghi ND1
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — Không đạt
- ✗ Nơi sử dụng ghi ND1 — Độc lập
- Bằng chứng: results/w5-plp-2026-10-21T08-31-07/evidence/PLP_14/PLP_14__noi-su-dung-nd1.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## BLOCKED (1)
### HKG_PLP_32 (P2) — Xóa phiếu khỏi ND1 → «Độc lập»
- blockedCause: DATA
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên sau khi tạo phiếu ND1 — Không đạt
- Không thấy phiếu ND1 trong danh sách để xóa
- Bằng chứng: results/w5-plp-2026-10-21T08-31-07/evidence/PLP_32/PLP_32__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610211531. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 3
