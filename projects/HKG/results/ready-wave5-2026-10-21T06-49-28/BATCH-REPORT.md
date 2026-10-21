# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js · repo 2382e76
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610211349
- Thời điểm: 2026-10-21T06:49:29.844Z → 2026-10-21T06:55:06.827Z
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
### HKG_PLQ_04 (P1) — Người tạo phiếu không có quyền Xem tất cả → chỉ thấy phiếu mình tạo hoặc được gán điều hành
- blockedCause: ACCOUNT
- Chưa có tài khoản bị bỏ đúng một quyền phiếu (Q-HKG-167). Các alias đang có: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly — không tài khoản nào khớp tiên quyết «có quyền này, thiếu đúng quyền kia». Không bịa tài khoản.
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_04/PLQ_04__khong-co-tai-khoan-chia-quyen.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_04/PLQ_04__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_05 (P2) — Không có quyền Tạo phiếu → không có Thêm mới / Sao chép
- blockedCause: ACCOUNT
- Chưa có tài khoản bị bỏ đúng một quyền phiếu (Q-HKG-167). Các alias đang có: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly — không tài khoản nào khớp tiên quyết «có quyền này, thiếu đúng quyền kia». Không bịa tài khoản.
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_05/PLQ_05__khong-co-tai-khoan-chia-quyen.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_05/PLQ_05__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_06 (P1) — Không có quyền Sửa và không phải người tạo → không có icon Sửa ở mọi trạng thái
- blockedCause: ACCOUNT
- Chưa có tài khoản bị bỏ đúng một quyền phiếu (Q-HKG-167). Các alias đang có: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly — không tài khoản nào khớp tiên quyết «có quyền này, thiếu đúng quyền kia». Không bịa tài khoản.
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_06/PLQ_06__khong-co-tai-khoan-chia-quyen.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_06/PLQ_06__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_07 (P2) — Không có quyền Xóa phiếu → không có icon Xóa và nút Xóa
- blockedCause: ACCOUNT
- Chưa có tài khoản bị bỏ đúng một quyền phiếu (Q-HKG-167). Các alias đang có: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly — không tài khoản nào khớp tiên quyết «có quyền này, thiếu đúng quyền kia». Không bịa tài khoản.
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_07/PLQ_07__khong-co-tai-khoan-chia-quyen.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_07/PLQ_07__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_09 (P1) — Cột Nơi sử dụng: «Độc lập» cho phiếu độc lập, «Phiên họp: <tên>» cho phiếu gắn phiên (dạng «Phiên họp / Nội du
- blockedCause: ENV
- ✓ Phiếu độc lập: Nơi sử dụng «Độc lập» — QA-AUTOTEST PLQ_09 202610211349 admin 21/10/2026 13:51 Độc lập Hoạt động
- Vế «Phiên họp: <tên>» chưa kiểm được — không gắn được phiếu vào phiên (lưu phiên kèm phiếu bị ngắt kết nối, xem PLP_08/PLP_16)
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_09/PLQ_09__doc-lap.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_09/PLQ_09__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_13 (P1) — Phiếu Hoạt động gắn phiên: không có Chạy phiếu ở lưới `/admin/votings/surveys`
- blockedCause: ENV
- ✗ Setup gắn phiếu vào phiên — Active · Độc lập
- Không gắn được phiếu vào phiên nên không đọc được nút dòng phiếu gắn phiên
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_13/PLQ_13__sau-gan-phien.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_13/PLQ_13__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLQ_28 (P2) — Nơi sử dụng «Độc lập» / theo tên phiên → đúng phiếu; ghi nhận kiểu control
- blockedCause: ENV
- Không gắn được phiếu vào phiên nên không lọc được Nơi sử dụng theo phiên
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_28/PLQ_28__sau-gan.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_28/PLQ_28__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

### HKG_PLQ_44 (P2) — Tiêu đề 256 ký tự → lưu đủ; gõ ký tự 257 → ô giữ 256
- blockedCause: TOOL
- ✓ Gõ thêm ký tự thứ 257 thì ô giữ 256 — 256
- · Có thông báo khi gõ quá maxlength (Q-HKG-168 — chép) — (không toast)
- ✗ Hoàn thành được — Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!
- Không mở lại được phiếu
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_44/PLQ_44__do-dai.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_44/PLQ_44__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_67 (P1) — Mở cây đơn vị, chọn cá nhân thanh_vien → hiện thẻ; lưu đúng
- blockedCause: TOOL
- ✓ Chọn cá nhân Thành viên trên cây/ô lọc, hiện thẻ — QA-AUTOTEST Chủ trì thuần túy | QA-AUTOTEST Thành viên
- Lỗi dụng cụ đo: ctx.lesson is not a function
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_67/PLQ_67__the.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_67/PLQ_67__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_68 (P2) — Chọn cả đơn vị «Phòng Công nghệ thông tin» → ghi nhận thẻ đơn vị hay bung từng người
- blockedCause: DATA
- Không thấy đơn vị «Phòng Công nghệ thông tin» trong cây. Đã thấy: 
- Bằng chứng: results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_68/PLQ_68__cay.png ; results/ready-wave5-2026-10-21T06-49-28/evidence/PLQ_68/PLQ_68__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610211349. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 3
