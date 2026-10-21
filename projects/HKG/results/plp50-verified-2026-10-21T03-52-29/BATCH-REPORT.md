# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js · repo 2382e76
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610211052
- Thời điểm: 2026-10-21T03:52:30.889Z → 2026-10-21T03:57:31.013Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 8/8 · PASS 5 · FAIL 0 · BLOCKED 1 · OBSERVED 2 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_06, HKG_PLP_09, HKG_PLP_11, HKG_PLP_13, HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (1)
### HKG_PLP_21 (P2) — Tắt đồng bộ → thành phần đồng bộ bị gỡ, thêm tay được
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Bật đồng bộ thì có thành phần — QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ
- ✓ Tắt đồng bộ thì gỡ thành phần đã đồng bộ — còn: —
- Đã xác minh bật/tắt đồng bộ trên UI; handler chưa có bước thêm tay người điều hành/người biểu quyết nên chưa đủ chấm toàn case.
- Bằng chứng: results/plp50-verified-2026-10-21T03-52-29/evidence/PLP_21/PLP_21__tat-dong-bo.png ; results/plp50-verified-2026-10-21T03-52-29/evidence/PLP_21/PLP_21__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

## OBSERVED (2)
### HKG_PLP_04 (P2) — Form Tạo mới phiên (chưa lưu lần nào) → ghi nhận có tab Phiếu không, thêm phiếu trước khi lưu phiên được không
- · Tab trên form tạo phiên chưa lưu — Thông tin phiên họp | Nội dung phiên họp | Tài liệu | Phiếu lấy ý kiến | Sơ đồ chỗ ngồi
- · Mở form phiếu khi phiên chưa lưu — mở được
- · Phiếu mồ côi sau khi đóng form không Lưu — không tạo phiếu
- Bằng chứng: results/plp50-verified-2026-10-21T03-52-29/evidence/PLP_04/PLP_04__form-tao-moi.png ; results/plp50-verified-2026-10-21T03-52-29/evidence/PLP_04/PLP_04__form-phieu-chua-co-id.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_18 (P2) — Người hỗ trợ nằm trong người biểu quyết khi đồng bộ — ghi nhận
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- · Vị trí «QA-AUTOTEST Hỗ trợ» khi bật đồng bộ — thẻ: QA-AUTOTEST Thư ký, QA-AUTOTEST Chủ trì, QA-AUTOTEST Thành viên, QA-AUTOTEST Hỗ trợ · có trong form: true
- Bằng chứng: results/plp50-verified-2026-10-21T03-52-29/evidence/PLP_18/PLP_18__thanh-phan-dong-bo.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

## PASS (5)
PLP_12 · PLP_15 · PLP_17 · PLP_24 · PLP_25

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610211052. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 3
