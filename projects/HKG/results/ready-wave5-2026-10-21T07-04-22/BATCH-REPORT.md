# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js · repo 2382e76
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610211404
- Thời điểm: 2026-10-21T07:04:24.134Z → 2026-10-21T07:07:51.512Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 4/4 · PASS 1 · FAIL 1 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 1

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_03, HKG_PLP_04, HKG_PLP_05, HKG_PLP_07, HKG_PLP_10, HKG_PLP_12, HKG_PLP_15, HKG_PLP_17, HKG_PLP_18, HKG_PLP_21, HKG_PLP_24, HKG_PLP_25, HKG_PLP_33, HKG_PLP_14, HKG_PLP_32, HKG_PLP_06, HKG_PLP_09, HKG_PLP_11, HKG_PLP_13, HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (1)
### HKG_PLQ_99 (P1) — Sửa phiếu Đang biểu quyết: chỉ Lưu / Hủy, không Thêm vấn đề / Nhân bản; đổi Tiêu đề → lưới đổi, vẫn Đang biểu 
- ✓ Setup Đang biểu quyết — HTTP 200
- ✓ Nhãn Đang biểu quyết
- ✓ Có Lưu và Hủy — Đóng, Clear, Thêm tài liệu, Xóa nội dung phiếu, Lưu, Hủy
- ✓ Không Thêm vấn đề, không Nhân bản — Đóng, Clear, Thêm tài liệu, Xóa nội dung phiếu, Lưu, Hủy
- ✓ Lưu được — Cập nhật phiếu thành công
- ✗ Một dòng tiêu đề Sửa, vẫn Đang biểu quyết — null
- Bằng chứng: results/ready-wave5-2026-10-21T07-04-22/evidence/PLQ_99/PLQ_99__form.png ; results/ready-wave5-2026-10-21T07-04-22/evidence/PLQ_99/PLQ_99__luoi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## BLOCKED (1)
### HKG_PLQ_109 (P2) — Sao chép phiếu gắn phiên → ghi nhận Nơi sử dụng của bản sao
- blockedCause: ENV
- ✓ Setup phiên Công bố (không bấm Bắt đầu phiên) — trạng thái ANNOUNCED
- ✗ Gắn phiếu vào phiên — link «Độc lập» · ["Tạo phiếu biểu quyết thành công","Cập nhật phiên họp thất bại"]
- Không gắn được phiếu vào phiên. Không bấm «Bắt đầu phiên».
- Bằng chứng: results/ready-wave5-2026-10-21T07-04-22/evidence/PLQ_109/PLQ_109__gan-phien.png ; results/ready-wave5-2026-10-21T07-04-22/evidence/PLQ_109/PLQ_109__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## OBSERVED (0)


## PASS (1)
PLQ_100

## NOT-RUN (1)
- Chưa có kịch bản tự động cho case này: PLQ_121

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610211404. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 3
