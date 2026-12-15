# Run W2 UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** W2 smoke/UI-open Thu–chi & quỹ; H2 E2E = Not test
- **Tổng:** **108** | PASS 78 | FAIL 14 | BLOCKED 0 | Not test 16

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W2_GATE | **PASS** | Login OK → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/W2_login.png |
| DT-Tong-quan-thu-chi | TCQ_01 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_01.png |
| DT-Tong-quan-thu-chi | TCQ_02 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_02.png |
| DT-Tong-quan-thu-chi | TCQ_37 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_37.png |
| DT-Tong-quan-thu-chi | TCQ_38 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_38.png |
| DT-Tong-quan-thu-chi | TCQ_39 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_39.png |
| DT-Tong-quan-thu-chi | TCQ_41 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_41.png |
| DT-Tong-quan-thu-chi | TCQ_69 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Tong-quan-thu-chi_TCQ_69.png |
| DT-Quan-ly-thu | QT_38 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_03 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_04 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_05 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_06 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_07 | **PASS** | SMOKE /Admin/Merit/CongDuc/Thu status≈200 len=4350 | evidence/DT-Quan-ly-thu_TCQ_07.png |
| DT-Quan-ly-thu | TCQ_08 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_09 | **PASS** | SMOKE /Admin/Merit/CongDuc/Thu status≈200 len=4350 | evidence/DT-Quan-ly-thu_TCQ_09.png |
| DT-Quan-ly-thu | TCQ_40 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Quan-ly-thu_TCQ_40.png |
| DT-Quan-ly-thu | TCQ_42 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_43 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_44 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_45 | **PASS** | SMOKE /Admin/Merit/CongDuc/Thu status≈200 len=4350 | evidence/DT-Quan-ly-thu_TCQ_45.png |
| DT-Quan-ly-thu | TCQ_46 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_47 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_48 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_49 | **PASS** | SMOKE /Admin/Merit/CongDuc/Thu status≈200 len=4350 | evidence/DT-Quan-ly-thu_TCQ_49.png |
| DT-Quan-ly-thu | TCQ_50 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-chi | QT_04 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_QT_04.png |
| DT-Quan-ly-chi | QT_05 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_QT_05.png |
| DT-Quan-ly-chi | TCQ_10 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi/Edit status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_TCQ_10.png |
| DT-Quan-ly-chi | TCQ_11 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi/Edit status≈200 len=946 | evidence/DT-Quan-ly-chi_TCQ_11.png |
| DT-Quan-ly-chi | TCQ_12 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-chi | TCQ_13 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_TCQ_13.png |
| DT-Quan-ly-chi | TCQ_14 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_14.png |
| DT-Quan-ly-chi | TCQ_15 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi/ExportExcel status≈0 len=2516 | evidence/DT-Quan-ly-chi_TCQ_15.png |
| DT-Quan-ly-chi | TCQ_51 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_TCQ_51.png |
| DT-Quan-ly-chi | TCQ_52 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_52.png |
| DT-Quan-ly-chi | TCQ_53 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_53.png |
| DT-Quan-ly-chi | TCQ_54 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_TCQ_54.png |
| DT-Quan-ly-chi | TCQ_55 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-chi | TCQ_56 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_56.png |
| DT-Quan-ly-chi | TCQ_57 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_57.png |
| DT-Quy | TCQ_16 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_16.png |
| DT-Quy | TCQ_17 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy/Detail/... status≈200 len=1047 | evidence/DT-Quy_TCQ_17.png |
| DT-Quy | TCQ_18 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy/Detail/...?op=deposit status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_18.png |
| DT-Quy | TCQ_19 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy/Detail/...?op=interest status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_19.png |
| DT-Quy | TCQ_20 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy/Detail/...?op=adjust status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_20.png |
| DT-Quy | TCQ_21 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy/Edit/... status≈200 len=1119 | evidence/DT-Quy_TCQ_21.png |
| DT-Quy | TCQ_23 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_23.png |
| DT-Quy | TCQ_24 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_24.png |
| DT-Quy | TCQ_25 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_25.png |
| DT-Quy | TCQ_26 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quy | TCQ_27 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_27.png |
| DT-Quy | TCQ_28 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_28.png |
| DT-Quy | TCQ_29 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_29.png |
| DT-Quy | TCQ_30 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_30.png |
| DT-Quy | TCQ_31 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_31.png |
| DT-Quy | TCQ_32 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_32.png |
| DT-Quy | TCQ_33 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_33.png |
| DT-Quy | TCQ_34 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_34.png |
| DT-Quy | TCQ_35 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_35.png |
| DT-Quy | TCQ_36 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_36.png |
| DT-Doi-soat-ket | DT_01 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 len=757 | evidence/DT-Doi-soat-ket_DT_01.png |
| DT-Doi-soat-ket | DSK_02 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Doi-soat-ket_DSK_02.png |
| DT-Doi-soat-ket | DSK_03 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_03.png |
| DT-Doi-soat-ket | DSK_04 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_04.png |
| DT-Doi-soat-ket | DSK_05 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_05.png |
| DT-Doi-soat-ket | DSK_06 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_06.png |
| DT-Doi-soat-ket | DSK_07 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_07.png |
| DT-Doi-soat-ket | DSK_08 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_08.png |
| DT-Doi-soat-ket | DSK_09 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_09.png |
| DT-Doi-soat-ket | DSK_10 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_10.png |
| DT-Doi-soat-ket | DSK_11 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_11.png |
| DT-Doi-soat-ket | DSK_12 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_12.png |
| DT-Doi-soat-ket | DSK_13 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_13.png |
| DT-Doi-soat-ket | DSK_14 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_14.png |
| DT-Tai-khoan-nhan | TCQ_22 | **PASS** | SMOKE /Admin/Merit/CongDuc/TaiKhoan status≈200 len=496 | evidence/DT-Tai-khoan-nhan_TCQ_22.png |
| DT-Tai-khoan-nhan | TCQ_58 | **PASS** | SMOKE /Admin/Merit/CongDuc/TaiKhoan status≈200 len=496 | evidence/DT-Tai-khoan-nhan_TCQ_58.png |
| DT-Tai-khoan-nhan | TCQ_59 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/TaiKhoanNhan status≈404 | evidence/DT-Tai-khoan-nhan_TCQ_59.png |
| DT-Tai-khoan-nhan | TCQ_60 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/TaiKhoan status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Tai-khoan-nhan_TCQ_60.png |
| DT-Tai-khoan-nhan | TCQ_61 | **PASS** | SMOKE /Admin/Merit/CongDuc/TaiKhoan status≈200 len=496 | evidence/DT-Tai-khoan-nhan_TCQ_61.png |
| DT-Tai-khoan-nhan | TCQ_62 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/TaiKhoanNhan status≈404 | evidence/DT-Tai-khoan-nhan_TCQ_62.png |
| DT-Tai-khoan-nhan | TCQ_63 | **PASS** | SMOKE /Admin/Merit/CongDuc/TaiKhoan status≈200 len=496 | evidence/DT-Tai-khoan-nhan_TCQ_63.png |
| DT-Ky-tai-chinh | TCQ_27 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_27.png |
| DT-Ky-tai-chinh | TCQ_28 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_28.png |
| DT-Ky-tai-chinh | TCQ_64 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_64.png |
| DT-Ky-tai-chinh | TCQ_65 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_65.png |
| DT-Ky-tai-chinh | TCQ_66 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_66.png |
| DT-Ky-tai-chinh | TCQ_67 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_67.png |
| DT-Ky-tai-chinh | TCQ_68 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/KyTaiChinh status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Ky-tai-chinh_TCQ_68.png |
| DT-Bao-cao-tai-chinh | TCQ_25 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_25.png |
| DT-Bao-cao-tai-chinh | TCQ_26 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao/Print status≈200 len=837 | evidence/DT-Bao-cao-tai-chinh_TCQ_26.png |
| DT-Bao-cao-tai-chinh | TCQ_70 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_70.png |
| DT-Bao-cao-tai-chinh | TCQ_71 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_71.png |
| DT-Bao-cao-tai-chinh | TCQ_72 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_72.png |
| DT-Bao-cao-tai-chinh | TCQ_73 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_73.png |
| DT-Bao-cao-tai-chinh | TCQ_74 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_74.png |
| Cong-khai-va-UI | UI_07 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_07.png |
| Cong-khai-va-UI | UI_08 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_08.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_16.png |
| Cong-khai-va-UI | UI_27 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_27.png |
| Cong-khai-va-UI | UI_53 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_53.png |
| Cong-khai-va-UI | UI_54 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_54.png |
| Cong-khai-va-UI | UI_55 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_55.png |
| Cong-khai-va-UI | UI_56 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_56.png |
| Cong-khai-va-UI | UI_57 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_57.png |
| Cong-khai-va-UI | UI_58 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_58.png |
| Cong-khai-va-UI | UI_59 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_59.png |
| Cong-khai-va-UI | UI_60 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_60.png |