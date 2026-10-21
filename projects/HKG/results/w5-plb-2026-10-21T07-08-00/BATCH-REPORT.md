# Báo cáo kiểm thử — HKG Phiếu biểu quyết và kết quả

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610211408
- Thời điểm: 2026-10-21T07:08:00.212Z → 2026-10-21T07:15:47.286Z
- Run ID: 202610211408 | Môi trường: stag
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (✓ measurement-integrity selftest: 29 đạt, 0 hỏng) · chấm cục bộ 5/5 · Cổng môi trường: ĐẠT — đăng nhập 5 alias, Users 200, mở được «Phiếu lấy ý kiến»
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (8 mẫu)
- Script: projects/HKG/run-w5-plb.js + w5-handlers-plb.js + w5-lib.js

- Tiến độ: 10/10 · PASS 7 · FAIL 1 · BLOCKED 2 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0

## Giới hạn của phép đo này
- Lane security và HKG_PLB_34, PLB_72, PLB_73, PLB_74 không chạy.
- Case đã có kết quả đo trước, không chạy lại: PLB_14=PASS · PLB_15=PASS · PLB_16=BLOCKED · PLB_17=PASS · PLB_18=PASS · PLB_19=PASS · PLB_20=BLOCKED · PLB_21=PASS · PLB_22=PASS · PLB_23=PASS · PLB_25=PASS · PLB_26=PASS · PLB_27=FAIL · PLB_28=PASS · PLB_29=BLOCKED · PLB_30=PASS · PLB_31=BLOCKED · PLB_32=BLOCKED · PLB_33=PASS · PLB_35=BLOCKED · PLB_36=FAIL · PLB_37=PASS · PLB_38=BLOCKED · PLB_39=FAIL · PLB_41=PASS · PLB_42=FAIL · PLB_43=FAIL · PLB_44=BLOCKED · PLB_45=FAIL · PLB_46=FAIL · PLB_47=BLOCKED · PLB_48=FAIL · PLB_49=OBSERVED · PLB_51=PASS · PLB_52=PASS · PLB_53=PASS · PLB_54=PASS · PLB_55=PASS · PLB_56=PASS · PLB_57=PASS · PLB_59=PASS · PLB_60=PASS · PLB_61=PASS · PLB_62=PASS · PLB_63=OBSERVED · PLB_64=PASS · PLB_65=PASS · PLB_66=OBSERVED · PLB_67=PASS · PLB_68=BLOCKED · PLB_69=BLOCKED · PLB_70=BLOCKED · PLB_71=BLOCKED · PLB_76=PASS · PLB_77=FAIL · PLB_78=FAIL · PLB_79=BLOCKED · PLB_01=PASS · PLB_02=PASS · PLB_12=PASS · PLB_24=PASS · PLB_40=PASS · PLB_50=PASS · PLB_58=FAIL · PLB_03=PASS · PLB_04=PASS · PLB_05=PASS · PLB_06=FAIL · PLB_07=PASS · PLB_08=BLOCKED · PLB_09=PASS · PLB_10=PASS · PLB_11=PASS · PLB_13=PASS
- Không bấm «Bắt đầu phiên». Không đổi vai trò. FAIL là Potential Failure — chưa tạo bug ticket.
- Phần ghi «chưa chấm» là quan sát, không phải kết luận đạt/không đạt.

## FAIL (1)
### HKG_PLB_27 (P1) — Loại Chọn nhiều: chọn 2 trong 3 → Gửi → kết quả ghi đủ 2 lựa chọn
- ✗ Phương án 1 và 3 = 1/1, phương án 2 = 0/1 — Kết quả phiếu biểu quyết Đang biểu quyết Tổng thành phần 1 Đã biểu quyết 1 /1 100% Chưa biểu quyết 0 /1 0% 100% Tiêu đề QA-AUTOTEST PLB_27 202610211408 Thời gian bắt đầu biểu quyết 21/10/2026 14:14 Thời gian biểu quyết — Người tạo admin Người điều hành QA-AUTOTEST Chủ trì Cá nhân / Đơn vị / Nhóm lấy ý kiến QA-AUTOTEST Thành viên Kết quả Vấn đề 1: QA vấn đề 1 Phương án 0/1 — 0% QA phương án 1 0/1 —
- Bằng chứng: results/w5-plb-2026-10-21T07-08-00/evidence/PLB_27/PLB_27__ket-qua.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (2)
### HKG_PLB_16 (P3) — «Phiếu của tôi»: Người tạo + Nơi sử dụng + Ngày tạo kết hợp → giao điều kiện; Xóa bộ lọc → về đủ
- blockedCause: TOOL
- Thiếu bộ lọc kết hợp. Người tạo=false (Trạng thái|Người tạo) · Nơi=true (Trạng thái|Người tạo|Vai trò|Nơi sử dụng) · ô ngày=2
- Bằng chứng: results/w5-plb-2026-10-21T07-08-00/evidence/PLB_16/PLB_16__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLB_31 (P1) — Phiếu Hoạt động (chưa chạy): thanh_vien mở thẳng URL `command=Take` → không gửi được, Đã biểu quyết 0/1
- blockedCause: TOOL
- Lỗi dụng cụ đo: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: results/w5-plb-2026-10-21T07-08-00/evidence/PLB_31/PLB_31__url-take.png ; results/w5-plb-2026-10-21T07-08-00/evidence/PLB_31/PLB_31__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## OBSERVED (0)

## INVALIDATED (0)

## PASS (7)
PLB_08 · PLB_18 · PLB_20 · PLB_21 · PLB_22 · PLB_23 · PLB_29

## NOT-RUN (0)

## Dọn dẹp
- Theo từng case: xem mục trên. Cuối batch: phiếu 0 · mẫu 0 · phiên 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa phát sinh control mới ngoài bước case trong lượt này | — | chưa |