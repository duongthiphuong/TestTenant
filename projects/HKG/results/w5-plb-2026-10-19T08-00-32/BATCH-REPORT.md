# Báo cáo kiểm thử — HKG Phiếu biểu quyết và kết quả

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 96341f8 · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610191500
- Thời điểm: 2026-10-19T08:00:32.749Z → 2026-10-19T08:02:00.127Z
- Run ID: 202610191500 | Môi trường: stag
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (✓ measurement-integrity selftest: 29 đạt, 0 hỏng) · chấm cục bộ 5/5 · Cổng môi trường: ĐẠT — đăng nhập 5 alias, Users 200, mở được «Phiếu lấy ý kiến»
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (1 mẫu)
- Script: projects/HKG/run-w5-plb.js + w5-handlers-plb.js + w5-lib.js

- Tiến độ: 1/1 · PASS 0 · FAIL 1 · BLOCKED 0 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0

## Giới hạn của phép đo này
- Lane security và HKG_PLB_34, PLB_72, PLB_73, PLB_74 không chạy.
- Case đã có kết quả đo trước, không chạy lại: PLB_14=PASS · PLB_15=PASS · PLB_16=BLOCKED · PLB_17=PASS · PLB_18=FAIL · PLB_19=PASS · PLB_20=BLOCKED · PLB_21=FAIL · PLB_22=FAIL · PLB_23=FAIL · PLB_25=PASS · PLB_26=FAIL · PLB_27=FAIL · PLB_28=PASS · PLB_29=BLOCKED · PLB_30=PASS · PLB_31=BLOCKED · PLB_32=BLOCKED · PLB_33=PASS · PLB_35=BLOCKED · PLB_36=FAIL · PLB_37=FAIL · PLB_38=BLOCKED · PLB_39=FAIL · PLB_41=PASS · PLB_42=FAIL · PLB_43=FAIL · PLB_44=BLOCKED · PLB_45=FAIL · PLB_46=FAIL · PLB_47=BLOCKED · PLB_48=FAIL · PLB_49=OBSERVED · PLB_51=PASS · PLB_52=PASS · PLB_53=PASS · PLB_54=PASS · PLB_55=PASS · PLB_56=PASS · PLB_57=PASS · PLB_59=PASS · PLB_60=PASS · PLB_61=PASS · PLB_62=PASS · PLB_63=OBSERVED · PLB_64=PASS · PLB_65=PASS · PLB_66=OBSERVED · PLB_67=PASS · PLB_68=BLOCKED · PLB_69=BLOCKED · PLB_70=BLOCKED · PLB_71=BLOCKED · PLB_76=PASS · PLB_77=FAIL · PLB_78=FAIL · PLB_79=BLOCKED · PLB_01=PASS · PLB_02=PASS · PLB_12=PASS · PLB_24=PASS · PLB_40=PASS · PLB_50=PASS · PLB_58=FAIL · PLB_03=PASS · PLB_04=PASS · PLB_05=PASS · PLB_06=FAIL · PLB_07=PASS · PLB_08=BLOCKED · PLB_09=PASS · PLB_10=PASS · PLB_11=PASS · PLB_13=PASS
- Không bấm «Bắt đầu phiên». Không đổi vai trò. FAIL là Potential Failure — chưa tạo bug ticket.
- Phần ghi «chưa chấm» là quan sát, không phải kết luận đạt/không đạt.

## FAIL (1)
### HKG_PLB_77 (P3) — Xem chi tiết: ô «Tìm theo tên người biểu quyết» — tên đúng → chỉ dòng đó; chuỗi không tồn tại → trống, không l
- ✗ Đối chứng có 2 người — 1 dòng
- ✗ Tìm «Thành»: chỉ Thành viên — QA-AUTOTEST PLB_77 202610191500 admin 19/10/2026 15:01 Độc lập Đang biểu quyết
- ✓ Chuỗi không có: trống, còn modal — 0 dòng
- Bằng chứng: results/w5-plb-2026-10-19T08-00-32/evidence/PLB_77/PLB_77__hai-dong.png ; results/w5-plb-2026-10-19T08-00-32/evidence/PLB_77/PLB_77__tim-dung.png ; results/w5-plb-2026-10-19T08-00-32/evidence/PLB_77/PLB_77__tim-khong.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## BLOCKED (0)

## OBSERVED (0)

## INVALIDATED (0)

## PASS (0)
—

## NOT-RUN (0)

## Dọn dẹp
- Theo từng case: xem mục trên. Cuối batch: phiếu 0 · mẫu 0 · phiên 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa phát sinh control mới ngoài bước case trong lượt này | — | chưa |