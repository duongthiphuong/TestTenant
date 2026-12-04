> **INVALIDATED (E-04).** Phép đo không đáng tin. Không trích số ở file này sang báo cáo khác.
> HKG_PLP_03 trùng byte case liền trước · HKG_PLP_26 trùng byte case liền trước · HKG_PLP_29 trùng byte case liền trước · HKG_PLP_30 trùng byte case liền trước · HKG_PLP_19 trùng byte case liền trước · HKG_PLP_20 trùng byte case liền trước · HKG_PLP_22 trùng byte case liền trước · HKG_PLP_23 trùng byte case liền trước · HKG_PLP_27 trùng byte case liền trước · HKG_PLP_28 trùng byte case liền trước · HKG_PLP_31 trùng byte case liền trước

# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net · bundle: https://imeeting.ddns.net/assets/app-CSnCzPtx.js · repo d9d803e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202612021819
- Thời điểm: 2026-12-02T11:19:03.715Z → 2026-12-02T11:28:17.372Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://imeeting.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: INVALIDATED
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 12/12 · PASS 0 · FAIL 0 · BLOCKED 12 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_59, HKG_PLP_60, HKG_PLP_62, HKG_PLP_63.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (12)
### HKG_PLP_33 (P2) — Người không có quyền sửa phiếu và không phải người tạo → không có Chỉnh sửa trong tab
- blockedCause: ACCOUNT
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Chưa có tài khoản không quyền Sửa phiếu và không phải người tạo (Q-HKG-01 còn treo phần quyền lẻ). Không đổi vai trò trong lượt này. Không chấm vế «không có Chỉnh sửa».
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_33/PLP_33__admin-co-tab.png ; results/w5-plp-2026-12-02T11-19-03/evidence/PLP_33/PLP_33__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_03 (P2) — Tìm trong tab: tiêu đề đầy đủ / chuỗi con / không tồn tại
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Không mở form P1
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_03/PLP_03__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_26 (P1) — Chỉnh sửa phiếu Hoạt động từ tab → đổi tiêu đề → Lưu phiên → lưới đổi
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Không mở form tạo phiếu
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_26/PLP_26__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_29 (P2) — Sao chép phiếu trong tab → phiếu mới thuộc cùng phiên
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Không mở form tạo phiếu
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_29/PLP_29__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_30 (P1) — Xóa phiếu khỏi phiên → mất khỏi tab; ở `/admin/votings/surveys` phiếu còn, Nơi sử dụng «Độc lập»
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Không mở form tạo phiếu
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_30/PLP_30__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_19 (P1) — Thêm thành viên vào phiên sau khi tạo phiếu → người đó tự vào danh sách biểu quyết
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_19/PLP_19__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_20 (P2) — Bỏ Người hỗ trợ khỏi phiên → ghi nhận có bị gỡ khỏi danh sách biểu quyết
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_20/PLP_20__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_22 (P2) — Lưu nháp phiếu trong phiên: thành phần trống, Tắt đồng bộ → «Bản nháp»
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_22/PLP_22__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_23 (P2) — Phiếu của ND1 bật đồng bộ → người biểu quyết = thành phần của ND1, không phải cả phiên
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_23/PLP_23__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_27 (P2) — Phiếu Đang biểu quyết → Chỉnh sửa → modal giới hạn như phiếu độc lập
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_27/PLP_27__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_28 (P2) — Phiếu Kết thúc / Đã công bố → không có Chỉnh sửa
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_28/PLP_28__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_31 (P2) — Xóa phiếu Đang biểu quyết khỏi phiên → ghi nhận chặn hay cho gỡ
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-12-02T11-19-03/evidence/PLP_31/PLP_31__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202612021819. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 0
