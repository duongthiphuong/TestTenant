# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo f3dd38e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610161332
- Thời điểm: 2026-10-16T06:32:56.253Z → 2026-10-16T06:46:00.394Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 14/14 · PASS 11 · FAIL 0 · BLOCKED 2 · OBSERVED 1 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (2)
### HKG_PLQ_109 (P2) — Sao chép phiếu gắn phiên → ghi nhận Nơi sử dụng của bản sao
- blockedCause: ENV
- ✓ Setup phiên Công bố (không bấm Bắt đầu phiên) — trạng thái ANNOUNCED
- ✗ Gắn phiếu vào phiên — link «Độc lập» · ["Tạo phiếu biểu quyết thành công","Cập nhật phiên họp thất bại"]
- Không gắn được phiếu vào phiên. Không bấm «Bắt đầu phiên».
- Bằng chứng: results/ready-wave5-2026-10-16T06-32-55/evidence/PLQ_109/PLQ_109__gan-phien.png ; results/ready-wave5-2026-10-16T06-32-55/evidence/PLQ_109/PLQ_109__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLQ_116 (P2) — Popconfirm → Hủy → phiếu còn
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-16T06-32-55/evidence/PLQ_116/PLQ_116__popconfirm.png ; results/ready-wave5-2026-10-16T06-32-55/evidence/PLQ_116/PLQ_116__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## OBSERVED (1)
### HKG_PLQ_103 (P2) — Đang biểu quyết: ghi nhận nội dung vấn đề / phương án còn sửa được không
- · Ô nội dung còn sửa được không (Observed, Q-HKG-179) — disabled=true readonly=null
- Bằng chứng: results/ready-wave5-2026-10-16T06-32-55/evidence/PLQ_103/PLQ_103__o-noi-dung.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## PASS (11)
PLQ_101 · PLQ_102 · PLQ_104 · PLQ_105 · PLQ_106 · PLQ_107 · PLQ_108 · PLQ_113 · PLQ_114 · PLQ_115 · PLQ_123

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610161332. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 1
