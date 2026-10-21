# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js · repo 2382e76
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610211355
- Thời điểm: 2026-10-21T06:55:15.153Z → 2026-10-21T07:04:13.853Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 10/10 · PASS 0 · FAIL 0 · BLOCKED 10 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_03, HKG_PLP_04, HKG_PLP_05, HKG_PLP_07, HKG_PLP_10, HKG_PLP_12, HKG_PLP_15, HKG_PLP_17, HKG_PLP_18, HKG_PLP_21, HKG_PLP_24, HKG_PLP_25, HKG_PLP_33, HKG_PLP_14, HKG_PLP_32, HKG_PLP_06, HKG_PLP_09, HKG_PLP_11, HKG_PLP_13, HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (10)
### HKG_PLQ_69 (P2) — Chọn Nhóm → ghi nhận cây có Nhóm không; có thì thành viên nhóm vào danh sách biểu quyết
- blockedCause: FEATURE
- · Cây có «Nhóm» không (Observed, Q-HKG-181) — không · mẫu: 
- Cây người biểu quyết không có «Nhóm» — vế chọn nhóm Blocked theo TC
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_69/PLQ_69__cay.png ; results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_69/PLQ_69__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_73 (P1) — Thêm tài liệu PDF 1MB từ máy → hiện ở danh sách; Hoàn thành → mở lại còn file
- blockedCause: TOOL
- Lỗi dụng cụ đo: ctx.lesson is not a function
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_73/PLQ_73__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_74 (P2) — Chọn tệp từ Thư viện cá nhân → thêm vào danh sách
- blockedCause: TOOL
- ✓ Tệp hiện trong Thư viện cá nhân
- ✓ Thấy tệp trong hộp thư viện
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_74/PLQ_74__thu-vien.png ; results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_74/PLQ_74__chon-thu-vien.png ; results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_74/PLQ_74__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_75 (P2) — Kéo thả file vào vùng tải → thêm vào danh sách
- blockedCause: TOOL
- Headless không đưa được file vào vùng kéo-thả (DataTransfer). Hộp: Thêm tài liệu Kéo file từ máy vào. Bấm Xác nhận để thêm tài liệu. Kéo file vào đây hoặc bấm để chọn txt, doc, docx, xls, xlsx, pdf, png, jpg. Tối đa 50MB. Chọn 
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_75/PLQ_75__sau-tha.png ; results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_75/PLQ_75__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_77 (P2) — File .mp4 → ghi nhận nhận hay chặn (spec phiếu không cho, popup tài liệu phiên cho)
- blockedCause: TOOL
- Máy không có ffmpeg để sinh video 10 giây
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_77/PLQ_77__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_80 (P2) — File 0 byte; file .exe đổi đuôi .pdf → ghi nhận chặn hay nhận
- blockedCause: TOOL
- · Rong.pdf: chặn hay nhận (Observed, Q-HKG-132) — Thêm tài liệu Kéo file từ máy vào. Bấm Xác nhận để thêm tài liệu. Kéo file vào đây hoặc bấm để chọn txt, doc, docx, xls, xlsx, pdf, png, jpg. Tối đa 50MB. Chọn từ thư viện tài liệu Hủy Xác nhận
- · Gia.pdf: chặn hay nhận (Observed, Q-HKG-132) — Thêm tài liệu Kéo file từ máy vào. Bấm Xác nhận để thêm tài liệu. Kéo file vào đây hoặc bấm để chọn txt, doc, docx, xls, xlsx, pdf, png, jpg. Tối đa 50MB. Chọn từ thư viện tài liệu File chờ xác nhận (1) QA-AUTOTEST PLQ_8
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_80/PLQ_80__Rong.png ; results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_80/PLQ_80__Gia.png ; results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_80/PLQ_80__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_81 (P2) — Xem file gốc → trình xem; 2 file có nút < >, 1 file không có < >
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_81/PLQ_81__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_82 (P2) — Tải file ở danh sách và trong trình xem → đúng tên, mở được
- blockedCause: TOOL
- ✓ Hoàn thành được — Tạo phiếu biểu quyết thành công
- ✗ Tải từ danh sách: đúng tên, là PDF —  · undefined byte
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_82/PLQ_82__tai-danh-sach.png ; results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_82/PLQ_82__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_83 (P3) — Trình xem: Toàn màn hình → Thu nhỏ → X
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_83/PLQ_83__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_87 (P3) — Thêm / nhân bản / xóa vấn đề trong form phiếu như form mẫu (smoke)
- blockedCause: TOOL
- ✓ Có Vấn đề 2
- ✗ Nhân bản ra Vấn đề 3
- ✓ Xóa vấn đề giữa, còn 2 vấn đề — đếm nhãn 2
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_87/PLQ_87__con-2.png ; results/ready-wave5-2026-10-21T06-55-14/evidence/PLQ_87/PLQ_87__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610211355. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 3
