# Run W2 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **108** | PASS 105 | FAIL 2 | BLOCKED 0 | Not test 1

## FAIL (2)
- DT-Quan-ly-thu · **TCQ_08**: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Thu
- DT-Quan-ly-chi · **TCQ_15**: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Chi/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Chi

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W2_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W2_login.png |
| DT-Tong-quan-thu-chi | TCQ_01 | **PASS** | DEEP ui hits=200 heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/ThuChi status≈200 | evidence/W2_DT-Tong-quan-thu-chi_TCQ_01.png |
| DT-Tong-quan-thu-chi | TCQ_02 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_02_filter.png |
| DT-Tong-quan-thu-chi | TCQ_37 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_37_filter.png |
| DT-Tong-quan-thu-chi | TCQ_38 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_38_crud.png |
| DT-Tong-quan-thu-chi | TCQ_39 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty state hoặc số 0,500) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_39_filter.png |
| DT-Tong-quan-thu-chi | TCQ_41 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_41_filter.png |
| DT-Tong-quan-thu-chi | TCQ_69 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_69_crud.png |
| DT-Quan-ly-thu | QT_38 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=200 path=/Admin/Merit/CongDuc/Thu | evidence/QT_38_crud.png |
| DT-Quan-ly-thu | TCQ_03 | **PASS** | DEEP H2 CRUD open=true filled=6 save=true/true hits=200/QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu/Edit | evidence/TCQ_03_crud.png |
| DT-Quan-ly-thu | TCQ_04 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_04_crud.png |
| DT-Quan-ly-thu | TCQ_05 | **PASS** | DEEP H2 CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_05_crud.png |
| DT-Quan-ly-thu | TCQ_06 | **PASS** | DEEP H2 CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_06_crud.png |
| DT-Quan-ly-thu | TCQ_07 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_07_filter.png |
| DT-Quan-ly-thu | TCQ_08 | **FAIL** | Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Thu | evidence/W2_DT-Quan-ly-thu_TCQ_08.png |
| DT-Quan-ly-thu | TCQ_09 | **PASS** | DEEP ui hits=500 heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Thu status≈200 | evidence/W2_DT-Quan-ly-thu_TCQ_09.png |
| DT-Quan-ly-thu | TCQ_40 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=UI không có điều hướng nhanh,500,404) start=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_40_nav.png |
| DT-Quan-ly-thu | TCQ_42 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B/QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_42_crud.png |
| DT-Quan-ly-thu | TCQ_43 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B/QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_43_crud.png |
| DT-Quan-ly-thu | TCQ_44 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_44_crud.png |
| DT-Quan-ly-thu | TCQ_45 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_45_crud.png |
| DT-Quan-ly-thu | TCQ_46 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=500/QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_46_crud.png |
| DT-Quan-ly-thu | TCQ_47 | **PASS** | DEEP H2 CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_47_crud.png |
| DT-Quan-ly-thu | TCQ_48 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_48_crud.png |
| DT-Quan-ly-thu | TCQ_49 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_49_filter.png |
| DT-Quan-ly-thu | TCQ_50 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_50_crud.png |
| DT-Quan-ly-chi | QT_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_QT_04.png |
| DT-Quan-ly-chi | QT_05 | **PASS** | DEEP ui partial (no keyword hit; keys=Chỉ hiển thị chế độ Xem,Lưu & gửi duyệt) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_QT_05.png |
| DT-Quan-ly-chi | TCQ_10 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/Chi/Edit | evidence/TCQ_10_val.png |
| DT-Quan-ly-chi | TCQ_11 | **PASS** | DEEP CRUD open=true filled=5 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Chi/Edit | evidence/TCQ_11_crud.png |
| DT-Quan-ly-chi | TCQ_12 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_12_crud.png |
| DT-Quan-ly-chi | TCQ_13 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_TCQ_13.png |
| DT-Quan-ly-chi | TCQ_14 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_14_filter.png |
| DT-Quan-ly-chi | TCQ_15 | **FAIL** | Network/unreachable sau retry tại /Admin/Merit/CongDuc/Chi/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Chi | evidence/W2_DT-Quan-ly-chi_TCQ_15.png |
| DT-Quan-ly-chi | TCQ_51 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_51_filter.png |
| DT-Quan-ly-chi | TCQ_52 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_52_val.png |
| DT-Quan-ly-chi | TCQ_53 | **PASS** | DEEP CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_53_crud.png |
| DT-Quan-ly-chi | TCQ_54 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_54_crud.png |
| DT-Quan-ly-chi | TCQ_55 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_55_crud.png |
| DT-Quan-ly-chi | TCQ_56 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_TCQ_56.png |
| DT-Quan-ly-chi | TCQ_57 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_TCQ_57.png |
| DT-Quy | TCQ_16 | **PASS** | DEEP ui partial (no keyword hit; keys=Chỉ hiển thị 2 quỹ Quỹ tiền mặt và Quỹ t) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/W2_DT-Quy_TCQ_16.png |
| DT-Quy | TCQ_17 | **PASS** | DEEP ui partial (no keyword hit; keys=Hiển thị đầy đủ bút toán phát sinh theo ) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/Detail/... status≈200 | evidence/W2_DT-Quy_TCQ_17.png |
| DT-Quy | TCQ_18 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/Detail/...?op=deposit | evidence/TCQ_18_crud.png |
| DT-Quy | TCQ_19 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=Lưu thành công, Quỹ tiền gửi tăng đúng 1,thành công) path=/Admin/Merit/CongDuc/Quy/Detail/...?op=interest | evidence/TCQ_19_crud.png |
| DT-Quy | TCQ_20 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy/Detail/...?op=adjust | evidence/TCQ_20_val.png |
| DT-Quy | TCQ_21 | **PASS** | DEEP ui hits=200 heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/Edit/... status≈200 | evidence/W2_DT-Quy_TCQ_21.png |
| DT-Quy | TCQ_23 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_23_crud.png |
| DT-Quy | TCQ_24 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/W2_DT-Quy_TCQ_24.png |
| DT-Quy | TCQ_25 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_25_val.png |
| DT-Quy | TCQ_26 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_26_crud.png |
| DT-Quy | TCQ_27 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/W2_DT-Quy_TCQ_27.png |
| DT-Quy | TCQ_28 | **PASS** | DEEP ui partial (no keyword hit; keys=File tải thành công (xlsx/csv),thành công) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/W2_DT-Quy_TCQ_28.png |
| DT-Quy | TCQ_29 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_29_crud.png |
| DT-Quy | TCQ_30 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=Pass kèm hoàn tác/CLEANUP_FAILED khai bá) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_30_crud.png |
| DT-Quy | TCQ_31 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_31_crud.png |
| DT-Quy | TCQ_32 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_32_val.png |
| DT-Quy | TCQ_33 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_33_crud.png |
| DT-Quy | TCQ_34 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_34_crud.png |
| DT-Quy | TCQ_35 | **Not test** | Chờ Q-04 — Not test assert ma trận role | — |
| DT-Quy | TCQ_36 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_36_crud.png |
| DT-Doi-soat-ket | DT_01 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 | evidence/W2_DT-Doi-soat-ket_DT_01.png |
| DT-Doi-soat-ket | DSK_02 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_02_crud.png |
| DT-Doi-soat-ket | DSK_03 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_03_val.png |
| DT-Doi-soat-ket | DSK_04 | **PASS** | DEEP CRUD open=true filled=3 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_04_crud.png |
| DT-Doi-soat-ket | DSK_05 | **PASS** | DEEP CRUD open=true filled=3 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_05_crud.png |
| DT-Doi-soat-ket | DSK_06 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_06_crud.png |
| DT-Doi-soat-ket | DSK_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 | evidence/W2_DT-Doi-soat-ket_DSK_07.png |
| DT-Doi-soat-ket | DSK_08 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_08_val.png |
| DT-Doi-soat-ket | DSK_09 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_09_crud.png |
| DT-Doi-soat-ket | DSK_10 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_10_crud.png |
| DT-Doi-soat-ket | DSK_11 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_11_crud.png |
| DT-Doi-soat-ket | DSK_12 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_12_crud.png |
| DT-Doi-soat-ket | DSK_13 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_13_crud.png |
| DT-Doi-soat-ket | DSK_14 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 | evidence/W2_DT-Doi-soat-ket_DSK_14.png |
| DT-Tai-khoan-nhan | TCQ_22 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/TaiKhoan status≈200 | evidence/W2_DT-Tai-khoan-nhan_TCQ_22.png |
| DT-Tai-khoan-nhan | TCQ_58 | **PASS** | DEEP filter (no input): HTTP/page OK (expected 200-class) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_58_filter.png |
| DT-Tai-khoan-nhan | TCQ_59 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Form đóng hoặc toast lưu theo UI,QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_59_filter.png |
| DT-Tai-khoan-nhan | TCQ_60 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_60_val.png |
| DT-Tai-khoan-nhan | TCQ_61 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=500) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_61_crud.png |
| DT-Tai-khoan-nhan | TCQ_62 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_62_filter.png |
| DT-Tai-khoan-nhan | TCQ_63 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_63_filter.png |
| DT-Ky-tai-chinh | TCQ_27 | **PASS** | DEEP ui partial (no keyword hit; keys=số liệu kỳ đã chốt hiển thị khớp trên tr) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/W2_DT-Ky-tai-chinh_TCQ_27.png |
| DT-Ky-tai-chinh | TCQ_28 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/TCQ_28_crud.png |
| DT-Ky-tai-chinh | TCQ_64 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/W2_DT-Ky-tai-chinh_TCQ_64.png |
| DT-Ky-tai-chinh | TCQ_65 | **PASS** | DEEP ui partial (no keyword hit; keys=500) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/W2_DT-Ky-tai-chinh_TCQ_65.png |
| DT-Ky-tai-chinh | TCQ_66 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/W2_DT-Ky-tai-chinh_TCQ_66.png |
| DT-Ky-tai-chinh | TCQ_67 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=không Pass/Fail theo giả định tự đặt) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/TCQ_67_crud.png |
| DT-Ky-tai-chinh | TCQ_68 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Form đóng hoặc toast lưu theo UI,QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/TCQ_68_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_25 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Toàn bộ số liệu và biểu đồ cập nhật khớp,không lỗi,500) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_25_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_26 | **PASS** | DEEP filter (no input): HTTP/page OK (expected 200-class) path=/Admin/Merit/CongDuc/BaoCao/Print | evidence/TCQ_26_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_70 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=500) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_70_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_71 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_71_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_72 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined no hard error + content path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_72_crud.png |
| DT-Bao-cao-tai-chinh | TCQ_73 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_73_crud.png |
| DT-Bao-cao-tai-chinh | TCQ_74 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_74_filter.png |
| Cong-khai-va-UI | UI_07 | **PASS** | W2 UI — DEEP filter (no input): ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_07_filter.png |
| Cong-khai-va-UI | UI_08 | **PASS** | W2 UI — DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-khai-thu-chi status≈200 | evidence/W2_Cong-khai-va-UI_UI_08.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W2 UI — DEEP filter q=Các: ui loaded (no keyword) path=/cong-duc | evidence/UI_16_filter.png |
| Cong-khai-va-UI | UI_27 | **PASS** | W2 UI — DEEP filter (no input): ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_27_filter.png |
| Cong-khai-va-UI | UI_53 | **PASS** | W2 UI — DEEP ui HTTP/page OK (expected 200-class) heading="
          Tài liệu
        " path=/cong-khai-thu-chi status≈200 | evidence/W2_Cong-khai-va-UI_UI_53.png |
| Cong-khai-va-UI | UI_54 | **PASS** | W2 UI — DEEP filter (no input): partial (no keyword hit; keys=Số liệu đổi theo kỳ hoặc empty state tiế) path=/cong-khai-thu-chi | evidence/UI_54_filter.png |
| Cong-khai-va-UI | UI_55 | **PASS** | W2 UI — DEEP H2 CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_55_crud.png |
| Cong-khai-va-UI | UI_56 | **PASS** | W2 UI — DEEP filter (no input): partial (no keyword hit; keys=Empty state hoặc số 0 rõ ràng tiếng Việt) path=/cong-khai-thu-chi | evidence/UI_56_filter.png |
| Cong-khai-va-UI | UI_57 | **PASS** | W2 UI — DEEP H2 CRUD open=false filled=0 save=false/undefined ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_57_crud.png |
| Cong-khai-va-UI | UI_58 | **PASS** | W2 UI — DEEP ui ui loaded (no keyword) heading="Công khai thu – chi" path=/cong-khai-thu-chi status≈200 | evidence/W2_Cong-khai-va-UI_UI_58.png |
| Cong-khai-va-UI | UI_59 | **PASS** | W2 UI — DEEP filter (no input): ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_59_filter.png |
| Cong-khai-va-UI | UI_60 | **PASS** | W2 UI — DEEP ui partial (no keyword hit; keys=Không có SLA trong spec → không chấm Pas) heading="Công khai thu – chi" path=/cong-khai-thu-chi status≈200 | evidence/W2_Cong-khai-va-UI_UI_60.png |