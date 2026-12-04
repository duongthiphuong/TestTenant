# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net · bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js · repo d9d803e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202612031102
- Thời điểm: 2026-12-03T04:02:51.402Z → 2026-12-03T04:03:58.478Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://imeeting.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 4/4 · PASS 0 · FAIL 0 · BLOCKED 0 · OBSERVED 0 · NOT-RUN 4

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_59, HKG_PLP_60, HKG_PLP_62, HKG_PLP_63.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (0)


## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (4)
- Chưa có kịch bản tự động cho case này: PLP_59 · PLP_60 · PLP_62 · PLP_63

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202612031102. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 0
