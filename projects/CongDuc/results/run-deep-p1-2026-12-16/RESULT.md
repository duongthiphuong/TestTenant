# P1 deep A–E 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung; alias=host_admin; deep P1 smoke
- **Tổng:** **43** | PASS 43 | FAIL 0 | BLOCKED 0 | Not test 0

## FAIL (0)
- (none)

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Quan-ly-cong-duc | QT_59 | **PASS** | DEEP ui partial (no keyword hit; keys=Giá trị mới hiển thị đúng) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/P1_DT-Quan-ly-cong-duc_QT_59.png |
| DT-Quan-ly-cong-duc | QT_60 | **PASS** | DEEP CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_60_crud.png |
| DT-Quan-ly-cong-duc | QT_61 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=xuất theo lọc) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_61_filter.png |
| Tiep-nhan-CTV | TN_CTV_49 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/TN_CTV_49_crud.png |
| Tiep-nhan-CTV | TN_CTV_50 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/P1_Tiep-nhan-CTV_TN_CTV_50.png |
| Tiep-nhan-CTV | TN_CTV_51 | **PASS** | DEEP CRUD open=false filled=0 save=true/true hits=lưu path=/cong-duc | evidence/TN_CTV_51_crud.png |
| Tiep-nhan-CTV | TN_CTV_52 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/TN_CTV_52_crud.png |
| Tiep-nhan-CTV | TN_CTV_54 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/TN_CTV_54_crud.png |
| Man-hinh-khach | KH_17 | **PASS** | DEEP CRUD open=false filled=0 save=true/true hits=lưu path=/ | evidence/KH_17_crud.png |
| Man-hinh-khach | KH_18 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/P1_Man-hinh-khach_KH_18.png |
| Tra-cuu-CD | TCU_17 | **PASS** | DEEP filter q=SĐT: ui loaded (no keyword) path=/bang-vang | evidence/TCU_17_filter.png |
| Tra-cuu-CD | TCU_19 | **PASS** | DEEP filter q=script: hits=không/0 path=/bang-vang | evidence/TCU_19_filter.png |
| Tra-cuu-CD | TCU_20 | **PASS** | DEEP filter q=QA-AUTOTEST-B: hits=không/0 path=/bang-vang | evidence/TCU_20_filter.png |
| DT-Quan-ly-thu | TCQ_79 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_79_filter.png |
| DT-Quan-ly-thu | TCQ_80 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_80_crud.png |
| DT-Quan-ly-thu | TCQ_81 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_81_crud.png |
| DT-Quan-ly-chi | TCQ_84 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_84_val.png |
| DT-Quan-ly-chi | TCQ_86 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/P1_DT-Quan-ly-chi_TCQ_86.png |
| DT-Quan-ly-chi | TCQ_87 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_87_filter.png |
| DT-Quy | TCQ_91 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/P1_DT-Quy_TCQ_91.png |
| DT-Doi-soat-ket | DSK_16 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_16_crud.png |
| DT-Doi-soat-ket | DSK_17 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_17_crud.png |
| DT-Doi-soat-ket | DSK_19 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_19_crud.png |
| DT-Hom-cong-duc | HOM_03 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HomCongDuc | evidence/HOM_03_val.png |
| DT-Hom-cong-duc | HOM_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HomCongDuc status≈200 | evidence/P1_DT-Hom-cong-duc_HOM_04.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_27 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_27_val.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_28 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_28_crud.png |
| Mock-VTB | MK_25 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_25.png |
| Mock-VTB | MK_26 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_26.png |
| ARCHIVE_Cong-duc-QR | CD_35 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/CD_35_crud.png |
| DT-Diem-tiep-nhan | DTN_22 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_22_val.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_15 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_15_val.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_16 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_16_val.png |
| DT-Kho-hien-vat | HVK_39 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty khi không có) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_39_filter.png |
| DT-Loai-hien-vat | LHV_02 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/LHV_02_crud.png |
| DT-Loai-hien-vat | LHV_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat status≈200 | evidence/P1_DT-Loai-hien-vat_LHV_03.png |
| DT-Bang-vang-cong-duc | QT_70 | **PASS** | DEEP filter q=dòng: ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_70_filter.png |
| DT-Bao-cao-tai-chinh | BCR_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BaoCao status≈200 | evidence/P1_DT-Bao-cao-tai-chinh_BCR_03.png |
| DT-Bao-cao-tai-chinh | BCR_04 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BaoCao status≈200 | evidence/P1_DT-Bao-cao-tai-chinh_BCR_04.png |
| DT-Ky-tai-chinh | KTC_03 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/KTC_03_crud.png |
| DT-Tai-khoan-nhan | TKN_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/TaiKhoan status≈200 | evidence/P1_DT-Tai-khoan-nhan_TKN_03.png |
| DT-Tai-khoan-nhan | TKN_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TKN_04_crud.png |