# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net · bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js · repo d9d803e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202612031120
- Thời điểm: 2026-12-03T04:20:11.934Z → 2026-12-03T04:23:50.241Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://imeeting.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 3/3 · PASS 0 · FAIL 1 · BLOCKED 2 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_59, HKG_PLP_60, HKG_PLP_62, HKG_PLP_63.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (1)
### HKG_PLP_26 (P1) — Chỉnh sửa phiếu Hoạt động từ tab → đổi tiêu đề → Lưu phiên → lưới đổi
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu lấy ý kiến thành công
- ✗ Toast «Cập nhật phiên họp thành công» — footer=Đóng Lưu Hủy phiên họp · count=1 · enabled=true
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/w5-plp-2026-12-03T04-20-11/evidence/PLP_26/PLP_26__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## BLOCKED (2)
### HKG_PLP_03 (P2) — Tìm trong tab: tiêu đề đầy đủ / chuỗi con / không tồn tại
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Không mở form P2
- Bằng chứng: results/w5-plp-2026-12-03T04-20-11/evidence/PLP_03/PLP_03__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_19 (P1) — Thêm thành viên vào phiên sau khi tạo phiếu → người đó tự vào danh sách biểu quyết
- blockedCause: ENV
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên gắn phiếu — phiên 504c253a-5452-345f-4b0b-313a76630705 · toast Tạo phiếu lấy ý kiến thành công · nơi sử dụng Độc lập
- Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.
- Bằng chứng: results/w5-plp-2026-12-03T04-20-11/evidence/PLP_19/PLP_19__sau-gan-phieu.png ; results/w5-plp-2026-12-03T04-20-11/evidence/PLP_19/PLP_19__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202612031120. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 0
