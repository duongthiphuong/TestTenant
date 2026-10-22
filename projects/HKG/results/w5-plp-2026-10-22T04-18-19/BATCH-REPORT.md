# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net · bundle: https://imeeting.ddns.net/assets/app-CYedtNye.js · repo c1db645
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610221118
- Thời điểm: 2026-10-22T04:18:19.304Z → 2026-10-22T04:24:05.671Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://imeeting.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: chưa chấm
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 3/29 · PASS 0 · FAIL 0 · BLOCKED 3 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_06, HKG_PLP_33, HKG_PLP_03, HKG_PLP_26, HKG_PLP_29, HKG_PLP_30, HKG_PLP_55, HKG_PLP_51, HKG_PLP_58, HKG_PLP_01, HKG_PLP_02, HKG_PLP_19, HKG_PLP_20, HKG_PLP_22, HKG_PLP_23, HKG_PLP_27, HKG_PLP_28, HKG_PLP_31.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (3)
### HKG_PLP_01 (P2) — Tab «Phiếu lấy ý kiến» ở form «Cập nhật phiên họp»: ô Tìm kiếm, Tạo phiếu mới, Chọn từ danh sách phiếu, lưới đ
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T04-18-19/evidence/PLP_01/PLP_01__sau-gan-phieu.png ; results/w5-plp-2026-10-22T04-18-19/evidence/PLP_01/PLP_01__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_02 (P3) — Tổng thể tab Phiếu lấy ý kiến: bố cục, chính tả
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — toast Tạo phiếu biểu quyết thành công | Cập nhật phiên họp thất bại · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-10-22T04-18-19/evidence/PLP_02/PLP_02__sau-gan-phieu.png ; results/w5-plp-2026-10-22T04-18-19/evidence/PLP_02/PLP_02__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_19 (P1) — Thêm thành viên vào phiên sau khi tạo phiếu → người đó tự vào danh sách biểu quyết
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_19 202610221118: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"vi\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-18-19/evidence/PLP_19/PLP_19__loi.png
- Dọn dẹp: CLEANUP_FAILED: page.evaluate: Execution context was destroyed, most likely because of a navigation

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)