# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js · repo 2382e76
- Tài khoản (alias): admin_A (đúng vai trò cần cho nhóm form/ngăn kéo này) · RUN_ID 202610211125
- Thời điểm: 2026-10-21T04:25:19.711Z → 2026-10-21T04:28:42.315Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 5/5 · PASS 0 · FAIL 4 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_03, HKG_PLP_04, HKG_PLP_05, HKG_PLP_07, HKG_PLP_10, HKG_PLP_12, HKG_PLP_15, HKG_PLP_17, HKG_PLP_18, HKG_PLP_21, HKG_PLP_24, HKG_PLP_25, HKG_PLP_33, HKG_PLP_06, HKG_PLP_09, HKG_PLP_11, HKG_PLP_13, HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (4)
### HKG_PLP_05 (P2) — Nội dung ND1 có khối phiếu riêng (tạo, chọn, tìm) tách với phiếu của phiên
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — Tạo phiếu biểu quyết thành công
- ✗ Nơi sử dụng gắn phiên và nội dung — Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_05/PLP_05__tab-noi-dung.png ; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_05/PLP_05__khoi-phieu-nd1.png ; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_05/PLP_05__sau-luu-nd1.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_10 (P2) — Tick 2 phiếu → Xác nhận → cả 2 vào lưới
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Cả DL1 và DL2 ở lưới tab — QA-AUTOTEST PLP_10 202610211125 DL1 admin 11:27 21/10/2026 Hoạt động QA-AUTOTEST PLP_10 202610211125 DL2 admin 11:27 21/10/2026 Hoạt động
- ✗ Lưu phiên thành công — Cập nhật phiên họp thất bại
- ✗ Nơi sử dụng của phiếu đã chọn là phiên — Độc lập · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_10/PLP_10__hai-phieu.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

### HKG_PLP_14 (P1) — Chọn phiếu cho nội dung ND1 → Lưu phiên → Nơi sử dụng ghi ND1
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — Không đạt
- ✗ Nơi sử dụng ghi ND1 — Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_14/PLP_14__noi-su-dung-nd1.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_32 (P2) — Xóa phiếu khỏi ND1 → «Độc lập»
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — Tạo phiếu biểu quyết thành công
- ✗ Nơi sử dụng gắn phiên và nội dung — Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_32/PLP_32__tab-noi-dung.png ; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_32/PLP_32__khoi-phieu-nd1.png ; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_32/PLP_32__sau-luu-nd1.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## BLOCKED (1)
### HKG_PLP_07 (P1) — Danh sách chọn: có phiếu Hoạt động độc lập; không có phiếu Đang biểu quyết, Kết thúc, đã gắn phiên khác; ghi n
- blockedCause: ENV
- ✓ Setup trạng thái DB/KT — run DB 200 · run KT 200 · close 200
- · Trạng thái OData HD/NH/DB/KT — HD Active · NH Draft · DB Processing · KT Closed
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Có phiếu Hoạt động HD — Đạt
- ✓ Không có phiếu Đang biểu quyết DB — Đạt
- ✓ Không có phiếu Kết thúc KT — Đạt
- · Bản nháp NH có trong danh sách không — có NH
- ✗ G2 đã gắn phiên khác (setup) — Độc lập
- Không gắn được phiếu G2 vào phiên thứ hai nên không chấm vế «đã gắn phiên khác». Các vế HD/DB/KT nằm ở phần trên. Không bấm Bắt đầu phiên.
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_07/PLP_07__ngan-keo-loc.png ; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_07/PLP_07__loi.png
- Dọn dẹp: phiếu/mẫu xóa 5, còn 0; phiên dọn 2, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610211125. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 3
