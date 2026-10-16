# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo f3dd38e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610161354
- Thời điểm: 2026-10-16T06:54:12.078Z → 2026-10-16T06:57:00.536Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 5/5 · PASS 1 · FAIL 0 · BLOCKED 4 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (4)
### HKG_PLP_06 (P2) — Ngăn kéo «Chọn từ danh sách phiếu»: ô Tìm kiếm, thẻ có ô tick, nút Xác nhận · Hủy
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Không mở được ngăn kéo «Chọn từ danh sách phiếu»
- Bằng chứng: results/ready-wave5-2026-10-16T06-54-11/evidence/PLP_06/PLP_06__ngan-keo.png ; results/ready-wave5-2026-10-16T06-54-11/evidence/PLP_06/PLP_06__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_09 (P3) — Bấm vào tiêu đề thẻ → ô tick được chọn
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Không mở được ngăn kéo
- Bằng chứng: results/ready-wave5-2026-10-16T06-54-11/evidence/PLP_09/PLP_09__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_11 (P2) — Tìm trong ngăn kéo: tiêu đề đầy đủ / chuỗi con / không có
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Không mở được ngăn kéo
- Bằng chứng: results/ready-wave5-2026-10-16T06-54-11/evidence/PLP_11/PLP_11__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

### HKG_PLP_13 (P1) — Xác nhận phiếu nhưng đóng form phiên không Lưu → phiếu vẫn «Độc lập»
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Không mở được ngăn kéo
- Bằng chứng: results/ready-wave5-2026-10-16T06-54-11/evidence/PLP_13/PLP_13__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## OBSERVED (0)


## PASS (1)
PLQ_116

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610161354. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 1
