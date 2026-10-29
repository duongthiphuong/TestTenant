# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-JXy6TVHG.js · repo bb2fb99
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610281511
- Thời điểm: 2026-10-28T08:12:00.709Z → 2026-10-28T08:13:36.283Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 1/1 · PASS 0 · FAIL 0 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_04, HKG_PLP_05, HKG_PLP_07, HKG_PLP_10, HKG_PLP_12, HKG_PLP_14, HKG_PLP_15, HKG_PLP_17, HKG_PLP_18, HKG_PLP_21, HKG_PLP_24, HKG_PLP_25, HKG_PLP_32, HKG_PLP_06, HKG_PLP_09, HKG_PLP_11, HKG_PLP_13, HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (1)
### HKG_PLQ_80 (P2) — File 0 byte và file .exe đổi đuôi .pdf → không cho nhận vào danh sách
- blockedCause: TOOL
- ✓ Rong.pdf: không cho nhận (D-97 / Q-HKG-132) — Thêm tài liệu Kéo file từ máy vào. Bấm Xác nhận để thêm tài liệu. Kéo file vào đây hoặc bấm để chọn txt, doc, docx, xls, xlsx, pdf, png, jpg. Tối đa 50MB. Chọn từ thư viện tài liệu Hủy Xác nhận → không vào chờ
- ✗ Gia.pdf: không cho nhận (D-97 / Q-HKG-132) — Thêm tài liệu Kéo file từ máy vào. Bấm Xác nhận để thêm tài liệu. Kéo file vào đây hoặc bấm để chọn txt, doc, docx, xls, xlsx, pdf, png, jpg. Tối đa 50MB. Chọn từ thư viện tài liệu File chờ xác nhận (1) QA-AUTOTEST PLQ_8 → NHẬN (Failed)
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-28T08-11-59/evidence/PLQ_80/PLQ_80__Rong.png ; results/ready-wave5-2026-10-28T08-11-59/evidence/PLQ_80/PLQ_80__Gia.png ; results/ready-wave5-2026-10-28T08-11-59/evidence/PLQ_80/PLQ_80__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610281511. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 0
