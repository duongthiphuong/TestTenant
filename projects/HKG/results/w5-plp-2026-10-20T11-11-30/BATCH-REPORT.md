> **INVALIDATED (E-04).** Phép đo không đáng tin. Không trích số ở file này sang báo cáo khác.
> HKG_PLP_06 chuỗi mẫu «» · HKG_PLP_06 chuỗi mẫu «»

# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js · repo 955739e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610201811
- Thời điểm: 2026-10-20T11:11:30.568Z → 2026-10-20T11:14:08.615Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: INVALIDATED
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 2/2 · PASS 1 · FAIL 0 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): —.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (1)
### HKG_PLP_04 (P2) — Form Tạo mới phiên (chưa lưu lần nào) → ghi nhận có tab Phiếu không, thêm phiếu trước khi lưu phiên được không
- blockedCause: TOOL
- · Tab trên form tạo phiên chưa lưu — Thông tin phiên họp | Nội dung phiên họp | Tài liệu | Phiếu lấy ý kiến | Sơ đồ chỗ ngồi
- · Mở form phiếu khi phiên chưa lưu — mở được
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-plp-2026-10-20T11-11-30/evidence/PLP_04/PLP_04__form-tao-moi.png ; results/w5-plp-2026-10-20T11-11-30/evidence/PLP_04/PLP_04__form-phieu-chua-co-id.png ; results/w5-plp-2026-10-20T11-11-30/evidence/PLP_04/PLP_04__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

## OBSERVED (0)


## PASS (1)
PLP_06

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610201811. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 3
