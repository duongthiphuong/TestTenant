# INVALIDATED
Không trích số liệu từ lượt này. PLP_06/09: selector bắt nhầm phần tử cha, ảnh chứng minh checkbox có và ngăn kéo đã đóng. Dừng runner, không trích verdict; cleanup phục hồi ghi riêng.

# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP) (đang chạy)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo f3dd38e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610161346
- Thời điểm: 2026-10-16T06:46:02.255Z → 2026-10-16T06:51:41.985Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: chưa chấm
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 5/13 · PASS 0 · FAIL 3 · BLOCKED 2 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (3)
### HKG_PLP_06 (P2) — Ngăn kéo «Chọn từ danh sách phiếu»: ô Tìm kiếm, thẻ có ô tick, nút Xác nhận · Hủy
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Tiêu đề ngăn kéo «Chọn từ danh sách phiếu» — Chọn từ danh sách phiếu QA-AUTOTEST PLP_06 202610161346 DL Thời gian chỉnh sửa: 16/10/2026 - Người tạo: admin Biểu quyết: Kế hoạch thanh tra liên ngành — [DEMO-5] Đang diễn ra — Ph
- ✓ Có ô tìm, nút «Xác nhận» và «Hủy»
- ✗ Thẻ phiếu có ô tick — QA-AUTOTEST PLP_06 202610161346 DL
- ✗ «Hủy» đóng ngăn kéo
- Bằng chứng: results/ready-wave5-2026-10-16T06-46-01/evidence/PLP_06/PLP_06__ngan-keo.png ; results/ready-wave5-2026-10-16T06-46-01/evidence/PLP_06/PLP_06__sau-huy.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_09 (P3) — Bấm vào tiêu đề thẻ → ô tick được chọn
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Bấm tiêu đề thì ô tick được chọn
- ✗ Bấm lại tiêu đề thì bỏ chọn
- Bằng chứng: results/ready-wave5-2026-10-16T06-46-01/evidence/PLP_09/PLP_09__tick-bang-tieu-de.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_10 (P2) — Tick 2 phiếu → Xác nhận → cả 2 vào lưới
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Cả DL1 và DL2 ở lưới tab — Tiêu đề Loại phiên họp Thời gian bắt đầu Thời gian kết thúc Địa điểm Trạng thái Hành động QA-AUTOTEST PLP_10 202610161346 Họp định kỳ UBND xã 09:00 17/10/2026 11:00 17/10/2026 PH-04 Phòng làm việc Thư
- ✓ Lưu phiên thành công — Cập nhật phiên họp thành công
- ✗ Nơi sử dụng của phiếu đã chọn là phiên — Độc lập · Độc lập
- Bằng chứng: results/ready-wave5-2026-10-16T06-46-01/evidence/PLP_10/PLP_10__hai-phieu.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

## BLOCKED (2)
### HKG_PLP_03 (P2) — Tìm trong tab: tiêu đề đầy đủ / chuỗi con / không tồn tại
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! | Cập nhật phiên họp thất bại
- Không mở lại tab
- Bằng chứng: results/ready-wave5-2026-10-16T06-46-01/evidence/PLP_03/PLP_03__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_07 (P1) — Danh sách chọn: có phiếu Hoạt động độc lập; không có phiếu Đang biểu quyết, Kết thúc, đã gắn phiên khác; ghi n
- blockedCause: ENV
- ✓ Setup trạng thái DB/KT — run DB 200 · run KT 200 · close 200
- · Trạng thái OData HD/NH/DB/KT — HD Active · NH Draft · DB Processing · KT Closed
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Có phiếu Hoạt động HD
- ✓ Không có phiếu Đang biểu quyết DB
- ✓ Không có phiếu Kết thúc KT
- · Bản nháp NH có trong danh sách không — có NH
- ✗ G2 đã gắn phiên khác (setup) — Độc lập
- Không gắn được phiếu G2 vào phiên thứ hai nên không chấm vế «đã gắn phiên khác». Các vế HD/DB/KT nằm ở phần trên. Không bấm Bắt đầu phiên.
- Bằng chứng: results/ready-wave5-2026-10-16T06-46-01/evidence/PLP_07/PLP_07__ngan-keo-loc.png ; results/ready-wave5-2026-10-16T06-46-01/evidence/PLP_07/PLP_07__loi.png
- Dọn dẹp: phiếu/mẫu xóa 6, còn 0; phiên dọn 2, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)
