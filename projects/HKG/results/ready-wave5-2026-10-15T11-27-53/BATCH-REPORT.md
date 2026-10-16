# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo f3dd38e
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610151827
- Thời điểm: 2026-10-15T11:27:55.008Z → 2026-10-15T12:09:39.374Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: SẠCH
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 57/57 · PASS 20 · FAIL 20 · BLOCKED 14 · OBSERVED 3 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_08, HKG_PLP_16, HKG_PLP_35, HKG_PLP_36, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (20)
### HKG_PLB_18 (P1) — Nút của người biểu quyết theo trạng thái: Hoạt động · Đang biểu quyết (chưa gửi / đã gửi) · Kết thúc · Đã công
- ✗ Hoạt động: «Xem phiếu» — null
- ✓ Đang, chưa gửi: «Tham gia biểu quyết» — Tham gia biểu quyết
- ✓ Đã gửi: «Xem / sửa phiếu đã gửi» — Xem / sửa phiếu đã gửi
- · Kết thúc: nút dòng (ghi nhận) — không dòng
- ✗ Đã công bố: «Xem kết quả» và «Xem phiếu đã gửi» — null
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_18/PLB_18__hoat-dong.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_18/PLB_18__dang.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_18/PLB_18__da-gui.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_18/PLB_18__ket-thuc.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_18/PLB_18__cong-bo.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_21 (P1) — Người biểu quyết ở phiếu Kết thúc chưa công bố không thấy kết quả
- ✗ Không có «Xem kết quả» — null
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_21/PLB_21__ket-thuc.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_22 (P2) — Modal «Tham gia biểu quyết»: tiêu đề, trạng thái, thời gian, «Thời gian còn lại», gợi ý, Gửi phiếu · Hủy
- ✓ Nhãn «Tham gia biểu quyết» và «Đang biểu quyết», có tiêu đề — Tham gia biểu quyết Đang biểu quyết QA-AUTOTEST PLB_22 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:31 Nội dung phiếu Chọn phương án cho từng vấn đề, rồi bấm Gửi phiếu. Vấn đề 1: QA vấn đề 1 Phương án Đồng ý K
- ✗ Có thời gian bắt đầu, thời lượng, thời gian còn lại — Tham gia biểu quyết Đang biểu quyết QA-AUTOTEST PLB_22 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:31 Nội dung phiếu Chọn phương án cho từng vấn đề, rồi bấm Gửi phiếu. Vấn đề 1: QA vấn đề 1 Phương án Đồng ý Không đồng ý Gửi phiếu Hủy
- ✓ Có gợi ý và nút Gửi phiếu · Hủy — Gửi phiếu, Hủy
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_22/PLB_22__modal.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_23 (P2) — «Thời gian còn lại» giảm theo thời gian thực, khớp bắt đầu + thời lượng
- ✗ R1 trong (0, 01:00:00) — null
- ✗ R2 < R1 và không âm — null → null
- · Độ lệch R1−R2 (không chấm độ chính xác) — null → null
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_23/PLB_23__r1.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_23/PLB_23__r2.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_26 (P1) — Loại Chọn 1 phương án: chỉ chọn được đúng 1
- ✗ Chỉ phương án 2 được chọn — []
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_26/PLB_26__chon-1.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_27 (P1) — Loại Chọn nhiều: chọn 2 trong 3 → Gửi → kết quả ghi đủ 2 lựa chọn
- ✗ Phương án 1 và 3 = 1/1, phương án 2 = 0/1 — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_27 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:33 Thời gian biểu quyết — Người tạo admin Người điều hành QA-AUTOTEST Chủ trì Cá nhân / Đơn vị / Nhóm lấy ý kiến QA-AUTOTEST Thành viên Kết quả Vấn đề 1: QA vấn đề 1 Phương án 0/1 — 0% QA phương án 1 0/1 —
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_27/PLB_27__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_36 (P2) — Gửi lại không đổi gì → kết quả không nhân đôi
- ✗ Gửi lại không lỗi — HTTP null ·
- ✓ Đồng ý 1/1 và Đã biểu quyết 1/1 — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_36 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:43 Thời gian biểu quyết — Người tạo admin Ngư
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_36/PLB_36__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_37 (P1) — Phiếu Kết thúc → «Xem phiếu đã gửi» chỉ đọc, không sửa được
- ✗ Có nút xem phiếu đã gửi — null
- ✗ Hiện «Đồng ý», không có «Gửi phiếu»
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_37/PLB_37__nut.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_37/PLB_37__chi-doc.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_39 (P1) — Modal «Kết quả phiếu biểu quyết» khi Đang biểu quyết: đủ trường, biểu đồ, nút Xem chi tiết · Kết thúc · Đóng
- ✓ Nhãn Đang biểu quyết, tổng, đã/chưa, tiêu đề, thời gian, người — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA-AUTOTEST PLB_39 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:45 Thời gian biểu quyết — Người tạo admin Người điều hành QA-AUTOTEST Chủ trì Cá nhân / Đơn vị / Nhóm lấy ý kiến QA-AUTOTEST Th
- ✗ Có Cột/Tròn và nút Xem chi tiết · Kết thúc · Đóng — Kết thúc, Đóng
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_39/PLB_39__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_42 (P1) — Phiếu Kết thúc: modal kết quả có Công bố thay cho Kết thúc
- ✓ Nhãn «Kết thúc» — Kết quả phiếu biểu quyết Kết thúc Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA-AUTOTEST PLB_42 202610151827 Thời gian bắt đầu
- ✗ Có Xem chi tiết · Công bố · Đóng, không có nút Kết thúc — Công bố, Đóng
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_42/PLB_42__ket-thuc.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_43 (P1) — Phiếu Đã công bố: modal chỉ còn Xem chi tiết · Đóng
- ✓ Nhãn «Đã công bố» — Kết quả phiếu biểu quyết Đã công bố Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA-AUTOTEST PLB_43 20261015
- ✗ Chỉ Xem chi tiết và Đóng — Đóng
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_43/PLB_43__da-cong-bo.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_45 (P2) — Chọn nhiều: tổng % có thể vượt 100%, mỗi phương án hiện đúng số người chọn
- ✗ 1 = 2/2, 2 = 1/2, 3 = 0/2 — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 2 Đã biểu quyết 2 /2 100% Chưa biểu quyết 0 /2 0% 100% Tiêu đề QA-AUTOTEST PLB_45 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:46 Thời gian biểu quyết — Người tạo admin Người điều hành QA-AUTOTEST Chủ trì Cá nhân / Đơn vị / Nhóm lấy ý kiến QA-AUTOTEST Thành viên QA-AUTOTEST Thư ký Kết quả Vấn đề 1: QA vấn đề 1 Phương án 1/2 — 50.0
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_45/PLB_45__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_46 (P2) — «Xem chi tiết»: modal có Tổng, Đã / Chưa biểu quyết, ô tìm, «Lọc theo trạng thái», cột STT · Người biểu quyết
- ✗ Mở được «Xem chi tiết» — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA
- ✗ Tổng 1, chưa 1/1, có ô tìm và cột — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA-AUTOTEST PLB_46 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:47 Thời gian biểu quyết — Người tạo admin Người điều hành QA-AUTOTEST Chủ trì Cá nhân / Đơn vị / Nhóm lấy ý
- · Tiêu đề modal (lệch spec thì ghi, không kết luận bug) — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_46/PLB_46__chi-tiet.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_48 (P1) — Xem một người đã gửi → tiêu đề phiếu, người biểu quyết (Tên — Chức vụ — Đơn vị), thời gian gửi, phương án đã c
- ✗ Mở được dòng đã gửi — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_48 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:48 Th
- ✓ Có tên, thời gian gửi, «Đồng ý» — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_48 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:48 Thời gian biểu quyết — Người tạo admin Ngư
- · Toast gửi (không chấm) — Gửi biểu quyết thành công
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_48/PLB_48__mot-nguoi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_55 (P2) — «Thời gian còn lại» ở modal biểu quyết về 0 cùng lúc phiếu chuyển Kết thúc
- ✓ Đồng hồ về 0 hoặc modal báo hết giờ, không âm — đọc được 00:00:00 · Tham gia biểu quyết Đang biểu quyết QA-AUTOTEST PLB_55 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 18:58 Thời gian kết thúc biểu quyết 15/10/2026 19:03 Thời gian còn lại 0
- ✗ «Kết thúc», không còn «Tham gia biểu quyết» — null
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_55/PLB_55__dem-nguoc.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_55/PLB_55__sau-f5.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_59 (P1) — Sau công bố: thanh_vien thấy «Xem kết quả», số liệu khớp với admin_A
- ✓ admin Đồng ý 1/1 — Kết quả phiếu biểu quyết Đã công bố Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_59 202610151827 Thời gian bắt
- ✗ thanh_vien có Xem kết quả và cùng 1/1
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_59/PLB_59__admin.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_59/PLB_59__thanh-vien.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_62 (P1) — Người biểu quyết không có Công bố
- ✗ Không Công bố, không Xem kết quả — null
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_62/PLB_62__nut.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_67 (P1) — Công tắc Tắt: thanh_vien sau Công bố thấy kết quả tổng, không thấy lựa chọn của người khác
- ✗ Thấy kết quả tổng 1/2
- ✓ Không thấy lựa chọn của Thư ký — không có Xem chi tiết
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_67/PLB_67__tong.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_77 (P3) — Xem chi tiết: ô «Tìm theo tên người biểu quyết» — tên đúng → chỉ dòng đó; chuỗi không tồn tại → trống, không l
- ✗ Đối chứng có 2 người — 1 dòng
- ✗ Tìm «Thành»: chỉ Thành viên — QA-AUTOTEST PLB_77 202610151827 admin 15/10/2026 19:08 Độc lập Đang biểu quyết
- ✓ Chuỗi không có: trống, còn modal — 0 dòng
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_77/PLB_77__hai-dong.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_77/PLB_77__tim-dung.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_77/PLB_77__tim-khong.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_78 (P2) — Chọn 1 phương án: thanh_vien chọn phương án 2 → Gửi phiếu → kết quả phương án 1 0/1, phương án 2 1/1
- ✗ Phương án 1 = 0/1, phương án 2 = 1/1 — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_78 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 19:08 Thời gian biểu quyết — Người tạo admin Người điều hành QA-AUTOTEST Chủ trì Cá nhân / Đơn vị / Nhóm lấy
- ✓ Đã biểu quyết 1/1
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_78/PLB_78__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## BLOCKED (14)
### HKG_PLB_16 (P3) — «Phiếu của tôi»: Người tạo + Nơi sử dụng + Ngày tạo kết hợp → giao điều kiện; Xóa bộ lọc → về đủ
- blockedCause: TOOL
- Thiếu bộ lọc kết hợp. Người tạo=false (Đang biểu quyết + 0 ...|Người tạo) · Nơi=true (Đang biểu quyết + 0 ...|Người tạo|Vai trò|Nơi sử dụng) · ô ngày=2
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_16/PLB_16__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_20 (P2) — «Xem phiếu» → chỉ đọc, đủ thông tin, không sửa được
- blockedCause: DATA
- Không có «Xem phiếu»: không dòng
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_20/PLB_20__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_29 (P1) — Phiếu 3 vấn đề, bỏ trống vấn đề 2 → Gửi → ghi nhận chặn hay cho gửi thiếu
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_29/PLB_29__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_31 (P1) — Phiếu Hoạt động (chưa chạy): thanh_vien mở thẳng URL `command=Take` → không gửi được, Đã biểu quyết 0/1
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_31/PLB_31__url-take.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_31/PLB_31__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_32 (P1) — Phiếu hết giờ khi modal đang mở → Gửi phiếu → báo hết hạn, không ghi nhận
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_32/PLB_32__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_35 (P1) — Đã gửi «Đồng ý» → sửa sang «Không đồng ý» → kết quả chỉ tính lần cuối, Đã biểu quyết vẫn 1
- blockedCause: DATA
- Sửa phiếu HTTP null ·
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_35/PLB_35__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_38 (P2) — Phiếu Đã công bố → «Xem phiếu đã gửi» hiện đúng lựa chọn cuối
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_38/PLB_38__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_44 (P3) — Biểu đồ Cột ↔ Tròn → cùng số liệu
- blockedCause: TOOL
- Modal không có radio Cột/Tròn
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_44/PLB_44__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_47 (P2) — Xem chi tiết: lọc «Đã biểu quyết» / «Chưa biểu quyết» → đúng người
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_47/PLB_47__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_68 (P2) — Gán đơn vị: trưởng / đại diện đơn vị biểu quyết 1 lần cho đơn vị; Tổng thành phần đếm đơn vị là 1
- blockedCause: DATA
- Chưa đủ đơn vị/nhóm QA-AUTOTEST kèm tài khoản trưởng đã khai — không tạo đơn vị, không đổi trưởng (Q-HKG-181, Q-HKG-110). /odata/OrganizationUnits HTTP 404 · 0 dòng ; /odata/Groups HTTP 404 · 0 dòng
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_68/PLB_68__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLB_69 (P3) — Một người là trưởng của 2 đơn vị được gán → biểu quyết 1 lần, ghi nhận cho cả 2 đơn vị
- blockedCause: DATA
- Chưa đủ đơn vị/nhóm QA-AUTOTEST kèm tài khoản trưởng đã khai — không tạo đơn vị, không đổi trưởng (Q-HKG-181, Q-HKG-110). /odata/OrganizationUnits HTTP 404 · 0 dòng ; /odata/Groups HTTP 404 · 0 dòng
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_69/PLB_69__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLB_70 (P3) — Đổi trưởng đơn vị sau khi đã biểu quyết → người cũ không thấy phiếu, người mới thấy phiếu kèm lựa chọn đã gửi
- blockedCause: DATA
- Chưa đủ đơn vị/nhóm QA-AUTOTEST kèm tài khoản trưởng đã khai — không tạo đơn vị, không đổi trưởng (Q-HKG-181, Q-HKG-110). /odata/OrganizationUnits HTTP 404 · 0 dòng ; /odata/Groups HTTP 404 · 0 dòng
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_70/PLB_70__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLB_71 (P3) — Thành viên của Nhóm được gán biểu quyết → biểu quyết được
- blockedCause: DATA
- Chưa đủ đơn vị/nhóm QA-AUTOTEST kèm tài khoản trưởng đã khai — không tạo đơn vị, không đổi trưởng (Q-HKG-181, Q-HKG-110). /odata/OrganizationUnits HTTP 404 · 0 dòng ; /odata/Groups HTTP 404 · 0 dòng
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_71/PLB_71__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLB_79 (P2) — Đã gửi «Đồng ý» → «Xem / sửa phiếu đã gửi» → chọn «Không đồng ý» → «Hủy» → kết quả vẫn Đồng ý 1/1
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_79/PLB_79__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## OBSERVED (3)
### HKG_PLB_49 (P3) — Xem người chưa biểu quyết → ghi nhận hiện gì
- · Nút Xem của người chưa biểu quyết (ghi nhận) — không có nút Xem
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_49/PLB_49__chua-gui.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_63 (P3) — Công bố không hỏi xác nhận và không hoàn tác được — ghi nhận
- · Có hộp xác nhận không (Q-HKG-185, chưa chấm) — trước=false sau=false · Công bố kết của của phiếu biểu quyết thành công
- · Có nút hoàn tác không (Q-HKG-185, chưa chấm) — dòng [Xem kết quả,Xem,Sao chép,Xóa] · modal [Đóng]
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_63/PLB_63__cong-bo.png ; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_63/PLB_63__sau.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

### HKG_PLB_66 (P1) — Công tắc Tắt: admin_A (người tạo) → ghi nhận thấy lựa chọn từng người hay không
- · admin thấy lựa chọn từng người hay không (Q-HKG-186, chưa chấm) — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_66 202610151827 Thời gian bắt đầu biểu quyết 15/10/2026 19:06 Thời gian biểu quyết — Người tạo admin Người điều hành QA-AUTOTEST Chủ trì Cá nhân / Đơn vị / Nhóm lấy
- Bằng chứng: results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_66/PLB_66__admin.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

## PASS (20)
PLB_14 · PLB_15 · PLB_17 · PLB_19 · PLB_25 · PLB_28 · PLB_30 · PLB_33 · PLB_41 · PLB_51 · PLB_52 · PLB_53 · PLB_54 · PLB_56 · PLB_57 · PLB_60 · PLB_61 · PLB_64 · PLB_65 · PLB_76

## NOT-RUN (0)

## Bài học UI / TC đề xuất
| L1 | Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy). | — | chưa ghi CASE-LIST |
## Dọn dẹp cuối batch
- Đã quét theo RUN_ID 202610151827. Đọc lại: phiếu còn 0 · phiên còn 0
- QA-AUTOTEST có sẵn trước batch (không đụng): 1
