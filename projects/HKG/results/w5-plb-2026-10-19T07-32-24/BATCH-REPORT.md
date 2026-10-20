# Báo cáo kiểm thử — HKG Phiếu biểu quyết và kết quả

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 96341f8 · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610191432
- Thời điểm: 2026-10-19T07:32:25.033Z → 2026-10-19T07:42:18.515Z
- Run ID: 202610191432 | Môi trường: stag
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (✓ measurement-integrity selftest: 29 đạt, 0 hỏng) · chấm cục bộ 5/5 · Cổng môi trường: ĐẠT — đăng nhập 5 alias, Users 200, mở được «Phiếu lấy ý kiến»
- Vệ sinh dữ liệu: vệ sinh dữ liệu: INVALIDATED — 1/9 mẫu (NGAN_BAT_THUONG=1) · chuỗi ngắn/trạng thái, không hủy cả batch
- Script: projects/HKG/run-w5-plb.js + w5-handlers-plb.js + w5-lib.js

- Tiến độ: 10/10 · PASS 3 · FAIL 6 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0

## Giới hạn của phép đo này
- Lane security và HKG_PLB_34, PLB_72, PLB_73, PLB_74 không chạy.
- Case đã có kết quả đo trước, không chạy lại: PLB_14=PASS · PLB_15=PASS · PLB_16=BLOCKED · PLB_17=PASS · PLB_18=FAIL · PLB_19=PASS · PLB_20=BLOCKED · PLB_21=FAIL · PLB_22=FAIL · PLB_23=FAIL · PLB_25=PASS · PLB_26=FAIL · PLB_27=FAIL · PLB_28=PASS · PLB_29=BLOCKED · PLB_30=PASS · PLB_31=BLOCKED · PLB_32=BLOCKED · PLB_33=PASS · PLB_35=BLOCKED · PLB_36=FAIL · PLB_37=FAIL · PLB_38=BLOCKED · PLB_39=FAIL · PLB_41=PASS · PLB_42=FAIL · PLB_43=FAIL · PLB_44=BLOCKED · PLB_45=FAIL · PLB_46=FAIL · PLB_47=BLOCKED · PLB_48=FAIL · PLB_49=OBSERVED · PLB_51=PASS · PLB_52=PASS · PLB_53=PASS · PLB_54=PASS · PLB_55=FAIL · PLB_56=PASS · PLB_57=PASS · PLB_59=FAIL · PLB_60=PASS · PLB_61=PASS · PLB_62=FAIL · PLB_63=OBSERVED · PLB_64=PASS · PLB_65=PASS · PLB_66=OBSERVED · PLB_67=FAIL · PLB_68=BLOCKED · PLB_69=BLOCKED · PLB_70=BLOCKED · PLB_71=BLOCKED · PLB_76=PASS · PLB_77=FAIL · PLB_78=FAIL · PLB_79=BLOCKED · PLB_01=PASS · PLB_02=PASS · PLB_12=PASS · PLB_24=PASS · PLB_40=PASS · PLB_50=PASS · PLB_58=FAIL · PLB_03=PASS · PLB_04=PASS · PLB_05=PASS · PLB_06=FAIL · PLB_07=PASS · PLB_08=BLOCKED · PLB_09=PASS · PLB_10=PASS · PLB_11=PASS · PLB_13=PASS
- Không bấm «Bắt đầu phiên». Không đổi vai trò. FAIL là Potential Failure — chưa tạo bug ticket.
- Phần ghi «chưa chấm» là quan sát, không phải kết luận đạt/không đạt.

> INVALIDATED — không trích số liệu lượt này sang báo cáo khác.

## FAIL (6)
### HKG_PLB_43 (P1) — Phiếu Đã công bố: modal chỉ còn Xem chi tiết · Đóng
- ✓ Nhãn «Đã công bố» — Kết quả phiếu biểu quyết Đã công bố Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA-AUTOTEST PLB_43 20261019
- ✗ Chỉ Xem chi tiết và Đóng — Đóng
- Bằng chứng: results/w5-plb-2026-10-19T07-32-24/evidence/PLB_43/PLB_43__da-cong-bo.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_46 (P2) — «Xem chi tiết»: modal có Tổng, Đã / Chưa biểu quyết, ô tìm, «Lọc theo trạng thái», cột STT · Người biểu quyết 
- ✗ Mở được «Xem chi tiết» — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA
- ✗ Tổng 1, chưa 1/1, có ô tìm và cột — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA-AUTOTEST PLB_46 202610191432 Thời gian bắt đầu biểu quyết 19/10/2026 14:34 Thời gian biểu quyết — Người tạo admin Người điều hành QA-AUTOTEST Chủ trì Cá nhân / Đơn vị / Nhóm lấy ý
- · Tiêu đề modal (lệch spec thì ghi, không kết luận bug) — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 0 /1 0% Chưa biểu quyết 1 /1 100% 0% Tiêu đề QA
- Bằng chứng: results/w5-plb-2026-10-19T07-32-24/evidence/PLB_46/PLB_46__chi-tiet.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_48 (P1) — Xem một người đã gửi → tiêu đề phiếu, người biểu quyết (Tên — Chức vụ — Đơn vị), thời gian gửi, phương án đã c
- ✗ Mở được dòng đã gửi — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_48 202610191432 Thời gian bắt đầu biểu quyết 19/10/2026 14:34 Th
- ✓ Có tên, thời gian gửi, «Đồng ý» — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_48 202610191432 Thời gian bắt đầu biểu quyết 19/10/2026 14:34 Thời gian biểu quyết — Người tạo admin Ngư
- · Toast gửi (không chấm) — Gửi biểu quyết thành công
- Bằng chứng: results/w5-plb-2026-10-19T07-32-24/evidence/PLB_48/PLB_48__mot-nguoi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_55 (P2) — «Thời gian còn lại» ở modal biểu quyết về 0 cùng lúc phiếu chuyển Kết thúc
- ✓ Đồng hồ về 0 hoặc modal báo hết giờ, không âm — đọc được 00:00:00 · Tham gia biểu quyết Đang biểu quyết QA-AUTOTEST PLB_55 202610191432 Thời gian bắt đầu biểu quyết 19/10/2026 14:35 Thời gian kết thúc biểu quyết 19/10/2026 14:40 Thời gian còn lại 0
- ✗ «Kết thúc», không còn «Tham gia biểu quyết» — QA-AUTOTEST PLB_55 202610191432 admin 19/10/2026 14:35 Độc lập Tham dự biểu quyết Đang biểu quyết [Tham gia biểu quyết]
- Bằng chứng: results/w5-plb-2026-10-19T07-32-24/evidence/PLB_55/PLB_55__dem-nguoc.png ; results/w5-plb-2026-10-19T07-32-24/evidence/PLB_55/PLB_55__sau-f5.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_77 (P3) — Xem chi tiết: ô «Tìm theo tên người biểu quyết» — tên đúng → chỉ dòng đó; chuỗi không tồn tại → trống, không l
- ✗ Đối chứng có 2 người — 1 dòng
- ✗ Tìm «Thành»: chỉ Thành viên — QA-AUTOTEST PLB_77 202610191432 admin 19/10/2026 14:41 Độc lập Đang biểu quyết
- ✓ Chuỗi không có: trống, còn modal — 0 dòng
- Bằng chứng: results/w5-plb-2026-10-19T07-32-24/evidence/PLB_77/PLB_77__hai-dong.png ; results/w5-plb-2026-10-19T07-32-24/evidence/PLB_77/PLB_77__tim-dung.png ; results/w5-plb-2026-10-19T07-32-24/evidence/PLB_77/PLB_77__tim-khong.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_78 (P2) — Chọn 1 phương án: thanh_vien chọn phương án 2 → Gửi phiếu → kết quả phương án 1 0/1, phương án 2 1/1
- ✗ Phương án 1 = 0/1, phương án 2 = 1/1 — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_78 202610191432 Thời gian bắt đầu biểu quyết 19/10/2026 14:41 Thời gian biểu quyết — Người tạo admin Người điều hành QA-AUTOTEST Chủ trì Cá nhân / Đơn vị / Nhóm lấy
- ✓ Đã biểu quyết 1/1
- Bằng chứng: results/w5-plb-2026-10-19T07-32-24/evidence/PLB_78/PLB_78__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (1)
### HKG_PLB_45 (P2) — Chọn nhiều: tổng % có thể vượt 100%, mỗi phương án hiện đúng số người chọn
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: results/w5-plb-2026-10-19T07-32-24/evidence/PLB_45/PLB_45__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## OBSERVED (0)

## INVALIDATED (0)

## PASS (3)
PLB_59 · PLB_62 · PLB_67

## NOT-RUN (0)

## Dọn dẹp
- Theo từng case: xem mục trên. Cuối batch: phiếu 0 · mẫu 0 · phiên 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa phát sinh control mới ngoài bước case trong lượt này | — | chưa |