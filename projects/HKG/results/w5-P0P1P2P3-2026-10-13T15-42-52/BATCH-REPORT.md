# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · P0 → P1 → P2 → P3

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo c933c09
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610132242
- Thời điểm: 2026-10-13T15:42:52.877Z → 2026-10-13T16:32:52.755Z
- Cổng dụng cụ đo: selftest 29/29 (chạy trước batch) · Cổng môi trường: đạt (results/env-gate-2026-10-12T14-25-43)
- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js

- Tiến độ: 45 case đã xử lý · PASS 26 · FAIL 9 · BLOCKED 10 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.
- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.
- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).

## FAIL (9)
### HKG_MP_33 (P1) — Đổi sang «Chọn nhiều phương án» → 2 ô trống + «Thêm phương án»; điền 3 phương án → Lưu được
- ✓ Đổi sang «Chọn nhiều»: 2 ô phương án trống — 2 ô
- ✓ Lưu được 3 phương án — Tạo mới mẫu phiếu biểu quyết thành công. · HTTP 200
- ✗ Mở Sửa: loại «Chọn nhiều» + đủ 3 phương án — undefined · ["QA phương án 1","QA phương án 2","QA phương án 3"]
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_33/MP_33__chon-nhieu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_48 (P1) — Đủ Tiêu đề + Mô tả + 3 vấn đề 3 loại → Lưu, mở Sửa thấy Mô tả và đủ 3 vấn đề
- ✓ Lưu được — Tạo mới mẫu phiếu biểu quyết thành công. · HTTP 200
- ✓ Mô tả đúng — QA mô tả MP_48
- ✓ 3 vấn đề đúng nội dung — ["QA vấn đề 1 MP_48","QA vấn đề 2 MP_48","QA vấn đề 3 MP_48"]
- ✗ 3 loại: Biểu quyết · Chọn 1 · Chọn nhiều — []
- ✓ Phương án các vấn đề 2, 3 đúng — ["Đồng ý","Không đồng ý","QA PA 2a","QA PA 2b","QA PA 3a","QA PA 3b"]
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_48/MP_48__sua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_54 (P1) — Sửa → modal «Cập nhật mẫu phiếu biểu quyết» điền sẵn Tiêu đề, Mô tả, đủ vấn đề / loại / phương án như lúc lưu
- ✓ Tiêu đề modal «Cập nhật mẫu phiếu biểu quyết»
- ✓ URL có ?votingId= (Observed) — /admin/votings?votingId=1d48243a-f070-7073-451a-5f69cb066ead
- ✓ Tiêu đề, Mô tả điền sẵn
- ✗ 2 vấn đề đúng nội dung và loại — [["QA vấn đề 1 MP_54","QA vấn đề 2 MP_54"],[]]
- ✓ Phương án vấn đề 2 đúng — ["Đồng ý","Không đồng ý","QA PA1","QA PA2"]
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_54/MP_54__form-sua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_55 (P1) — Sửa tiêu đề + thêm vấn đề Chọn nhiều → Lưu: toast thành công, lưới đổi tiêu đề, Thời gian sửa cập nhật
- · Lưu thành công (chép chữ toast, Q-HKG-173 chưa chấm chữ) — Vui lòng nhập đầy đủ thông tin · HTTP null
- ✗ Lưới đổi tiêu đề — không thấy
- · Thời gian sửa trước/sau (Observed) — trước:  admin 13/10/2026 22:45 13/10/2026 22:45 · sau: —
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_55/MP_55__sau-luu.png ; results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_55/MP_55__luoi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_38 (P2) — Thêm phương án → ô mới ở cuối; xóa phương án giữa (3 phương án) → còn 2, giữ thứ tự
- ✓ Ô mới nằm cuối — ["QA phương án 1","QA phương án 2","QA phương án 3"]
- ✗ Xóa phương án giữa: còn 2, giữ thứ tự 1 và 3 — ["QA phương án 2","QA phương án 3"]
- ✓ Lưu được — Tạo mới mẫu phiếu biểu quyết thành công.
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_38/MP_38__sau-xoa-pa-giua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_60 (P2) — Đổi vấn đề Chọn nhiều → Biểu quyết và xóa 1 vấn đề → Lưu, mở lại đúng
- ✗ Lưu được (chép chữ toast, Q-HKG-173) —  · HTTP 200
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_60/MP_60__sau-sua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_69 (P2) — Icon Xóa trên dòng → popconfirm «Xóa mẫu phiếu — Bạn có chắc chắn muốn xóa <tên>?» (Hủy / Xóa), tên đúng dòng 
- ✗ Popconfirm «Xóa mẫu phiếu — Bạn có chắc chắn muốn xóa <tên đúng dòng>?» (Hủy / Xóa)
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_69/MP_69__popconfirm.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

### HKG_MP_40 (P3) — 20 phương án trong một vấn đề → không vỡ bố cục, Lưu rồi mở Sửa đủ 20 (20 là mẫu, không phải ngưỡng)
- · Thêm tới ô thứ n (Observed, Q-HKG-170 — chưa chấm giới hạn) — 20 ô
- ✗ Lưu được —  · HTTP 200
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_40/MP_40__20-pa.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_46 (P3) — 30 vấn đề → không vỡ, Lưu rồi mở Sửa đủ 30 (30 là mẫu, không phải ngưỡng)
- · Thêm tới vấn đề thứ n (Observed, Q-HKG-170 — chưa chấm giới hạn) — 30 khối
- ✗ Lưu được —  · 7895ms
- ✓ Mở Sửa đủ 30 vấn đề — 30
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_46/MP_46__sua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (10)
### HKG_MP_15 (P2) — Lọc Người tạo = admin_A → chỉ mẫu admin_A tạo; «Xóa bộ lọc» → về đủ danh sách
- blockedCause: TOOL
- Dropdown «Người tạo» không có lựa chọn «admin» để chọn (xem ảnh)
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_15/MP_15__dropdown-nguoi-tao.png ; results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_15/MP_15__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_65 (P2) — Sao chép, thêm vấn đề → Lưu → bản mới có thay đổi, bản gốc giữ nguyên
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_65/MP_65__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_66 (P2) — Sao chép rồi nhập lại đúng tiêu đề bản gốc → báo tiêu đề đã tồn tại
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_66/MP_66__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_68 (P2) — Sao chép → Hủy / X → không thêm mẫu
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_68/MP_68__sau-Hủy.png ; results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_68/MP_68__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_71 (P2) — Popconfirm → Hủy → không xóa, dòng còn
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_71/MP_71__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_MP_73 (P2) — Tick 1 mẫu → «Xóa mẫu phiếu đã chọn» → xóa đúng mẫu đó
- blockedCause: TOOL
- Không thấy nút «Xóa mẫu phiếu đã chọn» sau khi tick (xem ảnh)
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_73/MP_73__da-tick.png ; results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_73/MP_73__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

### HKG_MP_74 (P2) — Tick 2 mẫu → «Xóa mẫu phiếu đã chọn» → Hủy → còn đủ
- blockedCause: TOOL
- Không thấy nút «Xóa mẫu phiếu đã chọn»
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_74/MP_74__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

### HKG_MP_53 (P3) — Nhập dở → Esc / bấm ra ngoài modal → ghi nhận đóng hay giữ, có mất dữ liệu không
- blockedCause: TOOL
- Lỗi dụng cụ đo: page.goto: Target page, context or browser has been closed
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_53/MP_53__loi.png
- Dọn dẹp: CLEANUP_FAILED: page.evaluate: Target page, context or browser has been closed

### HKG_MP_75 (P3) — Không tick dòng nào → «Xóa mẫu phiếu đã chọn» mờ hoặc báo — ghi nhận
- blockedCause: TOOL
- Lỗi dụng cụ đo: page.goto: Target page, context or browser has been closed
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_75/MP_75__loi.png
- Dọn dẹp: CLEANUP_FAILED: page.evaluate: Target page, context or browser has been closed

### HKG_MP_85 (P3) — Tiêu đề có emoji «Mẫu 📊» → ghi nhận lưu / hiện
- blockedCause: TOOL
- Lỗi dụng cụ đo: page.goto: Target page, context or browser has been closed
- Bằng chứng: results/w5-P0P1P2P3-2026-10-13T15-42-52/evidence/MP_85/MP_85__loi.png
- Dọn dẹp: CLEANUP_FAILED: page.evaluate: Target page, context or browser has been closed

## OBSERVED (0)
## PASS (26)
MP_86 · MP_32 · MP_58 · MP_07 · MP_09 · MP_11 · MP_14 · MP_16 · MP_18 · MP_24 · MP_28 · MP_35 · MP_36 · MP_39 · MP_44 · MP_50 · MP_52 · MP_57 · MP_67 · MP_89 · MP_08 · MP_13 · MP_17 · MP_19 · MP_30 · MP_37

## NOT-RUN (0)