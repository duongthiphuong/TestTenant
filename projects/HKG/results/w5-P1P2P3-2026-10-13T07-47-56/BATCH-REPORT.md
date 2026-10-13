# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · P1 → P2 → P3

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · repo c933c09
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202610131447
- Thời điểm: 2026-10-13T07:47:56.005Z → 2026-10-13T07:56:27.056Z
- Cổng dụng cụ đo: selftest 29/29 (chạy trước batch) · Cổng môi trường: đạt (results/env-gate-2026-10-12T14-25-43)
- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js

- Tiến độ: 325 case đã xử lý · PASS 22 · FAIL 5 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 297

## Giới hạn của phép đo này
- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.
- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.
- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).

## FAIL (5)
### HKG_MP_03 (P1) — chu_tri (Lãnh đạo): menu không có «Mẫu phiếu»; mở `/admin/votings` → «Không đủ quyền truy cập»
- ✗ Menu không có «Mẫu phiếu» — Mẫu phiếu, Phiếu lấy ý kiến, Phiếu của tôi
- ✗ «Không đủ quyền truy cập» — /admin/votings
- Bằng chứng: results/w5-P1P2P3-2026-10-13T07-47-56/evidence/MP_03/MP_03__votings.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_MP_72 (P1) — Tick 2 mẫu → «Xóa mẫu phiếu đã chọn» → xác nhận → cả 2 mất, mẫu không tick còn
- ✗ Cả 2 mẫu đã tick mất — 3 dòng
- ✓ Mẫu không tick còn
- Bằng chứng: results/w5-P1P2P3-2026-10-13T07-47-56/evidence/MP_72/MP_72__da-tick.png ; results/w5-P1P2P3-2026-10-13T07-47-56/evidence/MP_72/MP_72__sau-xoa.png
- Dọn dẹp: phiếu/mẫu xóa 3, còn 0; phiên còn 0

### HKG_PLQ_01 (P1) — admin_A mở «Phiếu lấy ý kiến»: đúng URL, tiêu đề, có Thêm mới · Xóa; thấy phiếu do người khác tạo
- ✓ URL /admin/votings/surveys · tiêu đề «Danh sách phiếu lấy ý kiến» — /admin/votings/surveys
- ✗ Có «Thêm mới» · «Xóa»
- · Có phiếu hiển thị trong lưới (chép số dòng; phiếu «người khác tạo»: chỉ có tài khoản admin trong dữ liệu mẫu) — 10 dòng trang đầu
- ✓ Lưới có dữ liệu
- Bằng chứng: results/w5-P1P2P3-2026-10-13T07-47-56/evidence/PLQ_01/PLQ_01__luoi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

### HKG_PLQ_02 (P1) — chu_tri xem «Phiếu lấy ý kiến» chỉ đọc: không Thêm mới / Xóa, nút dòng chỉ «Xem»; ghi nhận phạm vi phiếu
- ✗ Không có «Thêm mới»
- ✗ Thấy phiếu mình điều hành; nút dòng chỉ «Xem» — Chạy phiếu, Sao chép, Sửa, Xóa
- Bằng chứng: results/w5-P1P2P3-2026-10-13T07-47-56/evidence/PLQ_02/PLQ_02__luoi-chu-tri.png ; results/w5-P1P2P3-2026-10-13T07-47-56/evidence/PLQ_02/PLQ_02__dong.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

### HKG_PLQ_42 (P1) — Tiêu đề trống / chỉ khoảng trắng → Hoàn thành: lỗi «Tiêu đề không được bỏ trống», toast đúng chính tả
- ✓ Lỗi «Tiêu đề không được bỏ trống» — Tiêu đề không được bỏ trống
- ✓ Không tạo phiếu (không POST /api/survey) — 0 request
- ✗ Toast đúng chính tả (D-29) — toast: Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu
- Bằng chứng: results/w5-P1P2P3-2026-10-13T07-47-56/evidence/PLQ_42/PLQ_42__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên còn 0

## BLOCKED (1)
### HKG_PLQ_09 (P1) — Cột Nơi sử dụng: «Độc lập» cho phiếu độc lập, «Phiên họp: <tên>» cho phiếu gắn phiên (dạng «Phiên họp / Nội du
- blockedCause: ENV
- ✓ Phiếu độc lập: Nơi sử dụng «Độc lập» — QA-AUTOTEST PLQ_09 202610131447 admin 13/10/2026 14:52 Độc lập Hoạt động
- Vế «Phiên họp: <tên>» chưa kiểm được — không gắn được phiếu vào phiên (lưu phiên kèm phiếu bị ngắt kết nối, xem PLP_08/PLP_16)
- Bằng chứng: results/w5-P1P2P3-2026-10-13T07-47-56/evidence/PLQ_09/PLQ_09__doc-lap.png ; results/w5-P1P2P3-2026-10-13T07-47-56/evidence/PLQ_09/PLQ_09__loi.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên còn 0

## OBSERVED (0)
## PASS (22)
MP_01 · MP_10 · MP_20 · MP_21 · MP_23 · MP_26 · MP_31 · MP_34 · MP_63 · MP_64 · MP_70 · PLQ_11 · PLQ_12 · PLQ_14 · PLQ_15 · PLQ_16 · PLQ_62 · PLQ_66 · PLQ_85 · PLQ_89 · PLQ_110 · PLQ_112

## NOT-RUN (297)
- Chưa có kịch bản tự động cho case này: MP_32 · MP_33 · MP_48 · MP_49 · MP_54 · MP_55 · MP_58 · MP_59 · MP_78 · PLQ_04 · PLQ_06 · PLQ_13 · PLQ_17 · PLQ_18 · PLQ_19 · PLQ_24 · PLQ_37 · PLQ_47 · PLQ_50 · PLQ_51 · PLQ_55 · PLQ_56 · PLQ_58 · PLQ_63 · PLQ_67 · PLQ_73 · PLQ_76 · PLQ_78 · PLQ_86 · PLQ_90 · PLQ_91 · PLQ_93 · PLQ_98 · PLQ_99 · PLQ_100 · PLQ_104 · PLQ_106 · PLQ_121 · PLB_03 · PLB_04 · PLB_10 · PLB_11 · PLB_18 · PLB_19 · PLB_21 · PLB_25 · PLB_26 · PLB_27 · PLB_29 · PLB_31 · PLB_32 · PLB_33 · PLB_35 · PLB_37 · PLB_39 · PLB_41 · PLB_42 · PLB_43 · PLB_48 · PLB_51 · PLB_52 · PLB_53 · PLB_54 · PLB_59 · PLB_60 · PLB_61 · PLB_62 · PLB_64 · PLB_65 · PLB_66 · PLB_67 · PLP_07 · PLP_13 · PLP_14 · PLP_17 · PLP_19 · PLP_26 · PLP_30 · PLP_34 · PLP_37 · PLP_38 · PLP_40 · PLP_41 · PLP_42 · PLP_44 · PLP_49 · PLP_50 · PLP_51 · PLP_53 · PLP_55 · PLP_61 · PLP_64 · MP_04 · MP_05 · MP_06 · MP_07 · MP_09 · MP_11 · MP_12 · MP_14 · MP_15 · MP_16 · MP_18 · MP_22 · MP_24 · MP_25 · MP_27 · MP_28 · MP_29 · MP_35 · MP_36 · MP_38 · MP_39 · MP_41 · MP_42 · MP_43 · MP_44 · MP_45 · MP_50 · MP_51 · MP_52 · MP_56 · MP_57 · MP_60 · MP_61 · MP_62 · MP_65 · MP_66 · MP_67 · MP_68 · MP_69 · MP_71 · MP_73 · MP_74 · MP_76 · MP_79 · MP_89 · PLQ_05 · PLQ_07 · PLQ_08 · PLQ_20 · PLQ_21 · PLQ_22 · PLQ_23 · PLQ_25 · PLQ_26 · PLQ_28 · PLQ_29 · PLQ_31 · PLQ_32 · PLQ_35 · PLQ_38 · PLQ_40 · PLQ_43 · PLQ_44 · PLQ_46 · PLQ_48 · PLQ_49 · PLQ_52 · PLQ_53 · PLQ_54 · PLQ_57 · PLQ_59 · PLQ_60 · PLQ_65 · PLQ_68 · PLQ_69 · PLQ_71 · PLQ_74 · PLQ_75 · PLQ_77 · PLQ_79 · PLQ_80 · PLQ_81 · PLQ_82 · PLQ_84 · PLQ_92 · PLQ_94 · PLQ_95 · PLQ_101 · PLQ_102 · PLQ_103 · PLQ_105 · PLQ_107 · PLQ_108 · PLQ_109 · PLQ_113 · PLQ_114 · PLQ_115 · PLQ_116 · PLB_05 · PLB_06 · PLB_08 · PLB_13 · PLB_14 · PLB_15 · PLB_20 · PLB_22 · PLB_23 · PLB_28 · PLB_30 · PLB_36 · PLB_38 · PLB_45 · PLB_46 · PLB_47 · PLB_55 · PLB_56 · PLB_57 · PLB_68 · PLB_75 · PLB_78 · PLB_79 · PLP_01 · PLP_03 · PLP_04 · PLP_05 · PLP_06 · PLP_10 · PLP_11 · PLP_12 · PLP_15 · PLP_18 · PLP_20 · PLP_21 · PLP_22 · PLP_23 · PLP_24 · PLP_25 · PLP_27 · PLP_28 · PLP_29 · PLP_31 · PLP_32 · PLP_33 · PLP_39 · PLP_43 · PLP_45 · PLP_52 · PLP_54 · PLP_56 · PLP_57 · PLP_58 · PLP_65 · MP_08 · MP_13 · MP_17 · MP_19 · MP_30 · MP_37 · MP_40 · MP_46 · MP_53 · MP_75 · MP_77 · MP_80 · MP_85 · PLQ_10 · PLQ_27 · PLQ_30 · PLQ_33 · PLQ_34 · PLQ_36 · PLQ_39 · PLQ_41 · PLQ_45 · PLQ_61 · PLQ_64 · PLQ_70 · PLQ_72 · PLQ_83 · PLQ_87 · PLQ_96 · PLQ_97 · PLQ_123 · PLB_07 · PLB_09 · PLB_16 · PLB_17 · PLB_44 · PLB_49 · PLB_63 · PLB_69 · PLB_70 · PLB_71 · PLB_76 · PLB_77 · PLP_02 · PLP_09
- Lane security — chưa được gọi tên trong lượt này (R-43): MP_81 · MP_82 · MP_87 · PLQ_119 · PLQ_120 · PLB_74 · MP_88 · PLQ_122
## Dọn dẹp cuối batch
- Còn sót theo RUN_ID 202610131447: phiếu 0 · mẫu 0 · phiên 0
- QA-AUTOTEST có sẵn trước batch (không phải của lượt này, không động tới): 0
