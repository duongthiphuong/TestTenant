# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-JXy6TVHG.js · repo bb2fb99
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610281842
- Thời điểm: 2026-10-28T11:42:13.674Z → 2026-10-28T11:58:30.232Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 18/18 · PASS 3 · FAIL 1 · BLOCKED 12 · OBSERVED 0 · NOT-RUN 2

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_04, HKG_PLP_05, HKG_PLP_07, HKG_PLP_10, HKG_PLP_12, HKG_PLP_14, HKG_PLP_15, HKG_PLP_17, HKG_PLP_18, HKG_PLP_21, HKG_PLP_24, HKG_PLP_25, HKG_PLP_32, HKG_PLP_06, HKG_PLP_09, HKG_PLP_11, HKG_PLP_13, HKG_PLP_59, HKG_PLP_60, HKG_PLP_62, HKG_PLP_63, HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (1)
### HKG_PLB_36 (P2) — Gửi lại không đổi gì → kết quả không nhân đôi
- ✗ Gửi lại không lỗi — HTTP null · 
- ✓ Đồng ý 1/1 và Đã biểu quyết 1/1 — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_36 202610281842 Thời gian bắt đầu biểu quyết 28/10/2026 18:51 Thời gian biểu quyết — Người tạo Nguyễn Mi
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLB_36/PLB_36__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## BLOCKED (12)
### HKG_PLB_16 (P3) — «Phiếu của tôi»: Người tạo + Nơi sử dụng + Ngày tạo kết hợp → giao điều kiện; Xóa bộ lọc → về đủ
- blockedCause: TOOL
- Thiếu bộ lọc kết hợp. Người tạo=false (Trạng thái|Người tạo) · Nơi=true (Trạng thái|Người tạo|Vai trò|Nơi sử dụng) · ô ngày=2
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLB_16/PLB_16__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_31 (P1) — Phiếu Hoạt động (chưa chạy): thanh_vien mở thẳng URL `command=Take` → không gửi được, Đã biểu quyết 0/1
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLB_31/PLB_31__url-take.png ; results/ready-wave5-2026-10-28T11-42-12/evidence/PLB_31/PLB_31__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_32 (P1) — Phiếu hết giờ khi modal đang mở → Gửi phiếu → báo hết hạn, không ghi nhận
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLB_32/PLB_32__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_35 (P1) — Đã gửi «Đồng ý» → sửa sang «Không đồng ý» → kết quả chỉ tính lần cuối, Đã biểu quyết vẫn 1
- blockedCause: DATA
- Sửa phiếu HTTP null · 
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLB_35/PLB_35__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_38 (P2) — Phiếu Đã công bố → «Xem phiếu đã gửi» hiện đúng lựa chọn cuối
- blockedCause: DATA
- Gửi phiếu HTTP null —  (case gốc PLB_24)
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLB_38/PLB_38__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_09 (P1) — Cột Nơi sử dụng: «Độc lập» cho phiếu độc lập, «Phiên họp: <tên>» cho phiếu gắn phiên (dạng «Phiên họp / Nội du
- blockedCause: ENV
- ✓ Phiếu độc lập: Nơi sử dụng «Độc lập» — QA-AUTOTEST PLQ_09 202610281842 [người dùng] 28/10/2026 18:53 Độc lập Hoạt động
- Vế «Phiên họp: <tên>» chưa kiểm được — không gắn được phiếu vào phiên (lưu phiên kèm phiếu bị ngắt kết nối, xem PLP_08/PLP_16)
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_09/PLQ_09__doc-lap.png ; results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_09/PLQ_09__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_28 (P2) — Nơi sử dụng «Độc lập» / theo tên phiên → đúng phiếu; ghi nhận kiểu control
- blockedCause: ENV
- Không gắn được phiếu vào phiên nên không lọc được Nơi sử dụng theo phiên
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_28/PLQ_28__sau-gan.png ; results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_28/PLQ_28__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

### HKG_PLQ_77 (P2) — File .mp4 trên form phiếu → bị chặn, không thêm vào danh sách
- blockedCause: TOOL
- Máy không có ffmpeg để sinh video 10 giây
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_77/PLQ_77__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_81 (P2) — Xem file gốc → trình xem mở đúng nội dung; không bắt buộc nút < >
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_81/PLQ_81__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_82 (P2) — Vừa tải file là xem/tải được; tải từ danh sách và trình xem → đúng tên, mở được
- blockedCause: TOOL
- ✓ Hoàn thành được — Tạo phiếu biểu quyết thành công
- ✗ Tải từ danh sách: đúng tên, là PDF —  · undefined byte
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_82/PLQ_82__tai-danh-sach.png ; results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_82/PLQ_82__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_83 (P3) — Trình xem có nút X; Toàn màn hình → Thu nhỏ → X đóng được
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_83/PLQ_83__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLQ_87 (P3) — Thêm / nhân bản / xóa vấn đề trong form phiếu được như form mẫu (smoke)
- blockedCause: TOOL
- ✓ Có Vấn đề 2
- ✗ Nhân bản ra Vấn đề 3
- ✓ Xóa vấn đề giữa, còn 2 vấn đề — đếm nhãn 2
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_87/PLQ_87__con-2.png ; results/ready-wave5-2026-10-28T11-42-12/evidence/PLQ_87/PLQ_87__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

## OBSERVED (0)


## PASS (3)
MP_53 · MP_85 · PLB_76

## NOT-RUN (2)
- Chưa có kịch bản tự động cho case này: MP_62 · MP_76

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610281842. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 0
