# Báo cáo kiểm thử — HKG Phiếu biểu quyết và kết quả

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610211415
- Thời điểm: 2026-10-21T07:15:55.714Z → 2026-10-21T07:27:07.819Z
- Run ID: 202610211415 | Môi trường: stag
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (✓ measurement-integrity selftest: 29 đạt, 0 hỏng) · chấm cục bộ 5/5 · Cổng môi trường: ĐẠT — đăng nhập 5 alias, Users 200, mở được «Phiếu lấy ý kiến»
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (2 mẫu)
- Script: projects/HKG/run-w5-plb.js + w5-handlers-plb.js + w5-lib.js

- Tiến độ: 10/10 · PASS 1 · FAIL 1 · BLOCKED 8 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0

## Giới hạn của phép đo này
- Lane security và HKG_PLB_34, PLB_72, PLB_73, PLB_74 không chạy.
- Case đã có kết quả đo trước, không chạy lại: PLB_14=PASS · PLB_15=PASS · PLB_16=BLOCKED · PLB_17=PASS · PLB_18=PASS · PLB_19=PASS · PLB_20=PASS · PLB_21=PASS · PLB_22=PASS · PLB_23=PASS · PLB_25=PASS · PLB_26=PASS · PLB_27=FAIL · PLB_28=PASS · PLB_29=PASS · PLB_30=PASS · PLB_31=BLOCKED · PLB_32=BLOCKED · PLB_33=PASS · PLB_35=BLOCKED · PLB_36=FAIL · PLB_37=PASS · PLB_38=BLOCKED · PLB_39=FAIL · PLB_41=PASS · PLB_42=FAIL · PLB_43=FAIL · PLB_44=BLOCKED · PLB_45=FAIL · PLB_46=FAIL · PLB_47=BLOCKED · PLB_48=FAIL · PLB_49=OBSERVED · PLB_51=PASS · PLB_52=PASS · PLB_53=PASS · PLB_54=PASS · PLB_55=PASS · PLB_56=PASS · PLB_57=PASS · PLB_59=PASS · PLB_60=PASS · PLB_61=PASS · PLB_62=PASS · PLB_63=OBSERVED · PLB_64=PASS · PLB_65=PASS · PLB_66=OBSERVED · PLB_67=PASS · PLB_68=BLOCKED · PLB_69=BLOCKED · PLB_70=BLOCKED · PLB_71=BLOCKED · PLB_76=PASS · PLB_77=FAIL · PLB_78=FAIL · PLB_79=BLOCKED · PLB_01=PASS · PLB_02=PASS · PLB_12=PASS · PLB_24=PASS · PLB_40=PASS · PLB_50=PASS · PLB_58=FAIL · PLB_03=PASS · PLB_04=PASS · PLB_05=PASS · PLB_06=FAIL · PLB_07=PASS · PLB_08=PASS · PLB_09=PASS · PLB_10=PASS · PLB_11=PASS · PLB_13=PASS
- Không bấm «Bắt đầu phiên». Không đổi vai trò. FAIL là Potential Failure — chưa tạo bug ticket.
- Phần ghi «chưa chấm» là quan sát, không phải kết luận đạt/không đạt.

## FAIL (1)
### HKG_PLB_36 (P2) — Gửi lại không đổi gì → kết quả không nhân đôi
- ✗ Gửi lại không lỗi — HTTP null · 
- ✓ Đồng ý 1/1 và Đã biểu quyết 1/1 — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_36 202610211415 Thời gian bắt đầu biểu quyết 21/10/2026 14:23 Thời gian biểu quyết — Người tạo admin Ngư
- Bằng chứng: results/w5-plb-2026-10-21T07-15-55/evidence/PLB_36/PLB_36__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (8)
### HKG_PLB_32 (P1) — Phiếu hết giờ khi modal đang mở → Gửi phiếu → báo hết hạn, không ghi nhận
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: results/w5-plb-2026-10-21T07-15-55/evidence/PLB_32/PLB_32__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_35 (P1) — Đã gửi «Đồng ý» → sửa sang «Không đồng ý» → kết quả chỉ tính lần cuối, Đã biểu quyết vẫn 1
- blockedCause: DATA
- Sửa phiếu HTTP null · 
- Bằng chứng: results/w5-plb-2026-10-21T07-15-55/evidence/PLB_35/PLB_35__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_38 (P2) — Phiếu Đã công bố → «Xem phiếu đã gửi» hiện đúng lựa chọn cuối
- blockedCause: DATA
- Gửi phiếu HTTP null —  (case gốc PLB_24)
- Bằng chứng: results/w5-plb-2026-10-21T07-15-55/evidence/PLB_38/PLB_38__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_44 (P3) — Biểu đồ Cột ↔ Tròn → cùng số liệu
- blockedCause: TOOL
- Modal không có radio Cột/Tròn
- Bằng chứng: results/w5-plb-2026-10-21T07-15-55/evidence/PLB_44/PLB_44__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_47 (P2) — Xem chi tiết: lọc «Đã biểu quyết» / «Chưa biểu quyết» → đúng người
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: results/w5-plb-2026-10-21T07-15-55/evidence/PLB_47/PLB_47__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_68 (P2) — Gán đơn vị: trưởng / đại diện đơn vị biểu quyết 1 lần cho đơn vị; Tổng thành phần đếm đơn vị là 1
- blockedCause: DATA
- Chưa đủ đơn vị/nhóm QA-AUTOTEST kèm tài khoản trưởng đã khai — không tạo đơn vị, không đổi trưởng (Q-HKG-181, Q-HKG-110). /odata/OrganizationUnits HTTP 404 · 0 dòng ; /odata/Groups HTTP 404 · 0 dòng
- Bằng chứng: results/w5-plb-2026-10-21T07-15-55/evidence/PLB_68/PLB_68__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLB_69 (P3) — Một người là trưởng của 2 đơn vị được gán → biểu quyết 1 lần, ghi nhận cho cả 2 đơn vị
- blockedCause: DATA
- Chưa đủ đơn vị/nhóm QA-AUTOTEST kèm tài khoản trưởng đã khai — không tạo đơn vị, không đổi trưởng (Q-HKG-181, Q-HKG-110). /odata/OrganizationUnits HTTP 404 · 0 dòng ; /odata/Groups HTTP 404 · 0 dòng
- Bằng chứng: results/w5-plb-2026-10-21T07-15-55/evidence/PLB_69/PLB_69__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLB_70 (P3) — Đổi trưởng đơn vị sau khi đã biểu quyết → người cũ không thấy phiếu, người mới thấy phiếu kèm lựa chọn đã gửi
- blockedCause: DATA
- Chưa đủ đơn vị/nhóm QA-AUTOTEST kèm tài khoản trưởng đã khai — không tạo đơn vị, không đổi trưởng (Q-HKG-181, Q-HKG-110). /odata/OrganizationUnits HTTP 404 · 0 dòng ; /odata/Groups HTTP 404 · 0 dòng
- Bằng chứng: results/w5-plb-2026-10-21T07-15-55/evidence/PLB_70/PLB_70__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

## OBSERVED (0)

## INVALIDATED (0)

## PASS (1)
PLB_37

## NOT-RUN (0)

## Dọn dẹp
- Theo từng case: xem mục trên. Cuối batch: phiếu 0 · mẫu 0 · phiên 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa phát sinh control mới ngoài bước case trong lượt này | — | chưa |