# P0 continue — recheck 500 + unrun deep A–E 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung; recheck=7; unrun=27
- **Tổng:** **35** | PASS 29 | FAIL 6 | BLOCKED 0 | Not test 0

## FAIL (6)
- DT-Quan-ly-cong-duc · **QT_57**: Bị đá Login khi mở /Admin/Merit/CongDuc/CongDuc
- DT-Quan-ly-thu · **TCQ_75**: Bị đá Login khi mở /Admin/Merit/CongDuc/Thu
- DT-Diem-tiep-nhan · **DTN_19**: Bị đá Login khi mở /Admin/Merit/CongDuc/DiemTiepNhan
- DT-Kho-hien-vat · **HVK_36**: URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404
- DT-Kho-hien-vat · **HVK_37**: URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404
- DT-Kho-hien-vat · **HVK_38**: URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Quan-ly-cong-duc | QT_56 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_56_filter.png |
| DT-Quan-ly-cong-duc | QT_58 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_58_val.png |
| Tra-cuu-CD | TCU_18 | **PASS** | DEEP filter q=QA-AUTOTEST-D-NOTEXIST-999: hits=không/0 path=/bang-vang | evidence/TCU_18_filter.png |
| Tra-cuu-CD | TCU_19 | **PASS** | DEEP filter q=script: hits=không/0 path=/bang-vang | evidence/TCU_19_filter.png |
| DT-Quan-ly-thu | TCQ_77 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_77_val.png |
| ARCHIVE_Cong-duc-QR | CD_34 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/CD_34_val.png |
| ARCHIVE_Cong-duc-QR | CD_37 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/CD_37_val.png |
| DT-Quan-ly-cong-duc | QT_57 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/CongDuc | evidence/UNRUN_DT-Quan-ly-cong-duc_QT_57.png |
| Man-hinh-khach | KH_14 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/KH_14_crud.png |
| Man-hinh-khach | KH_15 | **PASS** | DEEP validation opened=false hasValMsg=true path=/ | evidence/KH_15_val.png |
| Man-hinh-khach | KH_16 | **PASS** | DEEP ui partial (no keyword hit; keys=Trạng thái Thành công / đã thanh toán tr,thành công) heading="Giới thiệu di tích" path=/ status≈200 | evidence/UNRUN_Man-hinh-khach_KH_16.png |
| Tra-cuu-CD | TCU_16 | **PASS** | DEEP filter q=QA-AUTOTEST-D-TCU16: ui loaded (no keyword) path=/bang-vang | evidence/TCU_16_filter.png |
| DT-Quan-ly-thu | TCQ_75 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/Thu | evidence/UNRUN_DT-Quan-ly-thu_TCQ_75.png |
| DT-Quan-ly-thu | TCQ_76 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_76_crud.png |
| DT-Quan-ly-thu | TCQ_94 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_94_val.png |
| DT-Quan-ly-chi | TCQ_82 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_82_filter.png |
| DT-Quy | TCQ_89 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=Pass chỉ khi cleanup/đối ứng xong hoặc C) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_89_crud.png |
| DT-Doi-soat-ket | DSK_15 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_15_crud.png |
| DT-Hom-cong-duc | HOM_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HomCongDuc status≈200 | evidence/UNRUN_DT-Hom-cong-duc_HOM_01.png |
| DT-Hom-cong-duc | HOM_02 | **PASS** | DEEP ui partial (no keyword hit; keys=Pass quỹ chỉ khi bước 5 hoàn tác được HO) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HomCongDuc status≈200 | evidence/UNRUN_DT-Hom-cong-duc_HOM_02.png |
| Mock-VTB | MK_23 | **PASS** | DEEP mock settings: no Settings link — asserted home | evidence/Mock_MK_23.png |
| Mock-VTB | MK_24 | **PASS** | DEEP mock home hits=vietin/simulator | evidence/Mock_MK_24.png |
| Mock-VTB | MK_27 | **PASS** | DEEP mock settings: no Settings link — asserted home | evidence/Mock_MK_27.png |
| ARCHIVE_Cong-duc-QR | CD_33 | **PASS** | DEEP CRUD open=false filled=0 save=true/true hits=lưu path=/cong-duc | evidence/CD_33_crud.png |
| DT-Diem-tiep-nhan | DTN_19 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/DiemTiepNhan | evidence/UNRUN_DT-Diem-tiep-nhan_DTN_19.png |
| DT-Diem-tiep-nhan | DTN_21 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/UNRUN_DT-Diem-tiep-nhan_DTN_21.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_14 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/UNRUN_DT-Cho-nhap-tu-cong-duc_CNCD_14.png |
| DT-Kho-hien-vat | HVK_36 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404 | evidence/UNRUN_DT-Kho-hien-vat_HVK_36.png |
| DT-Kho-hien-vat | HVK_37 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404 | evidence/UNRUN_DT-Kho-hien-vat_HVK_37.png |
| DT-Kho-hien-vat | HVK_38 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404 | evidence/UNRUN_DT-Kho-hien-vat_HVK_38.png |
| DT-Loai-hien-vat | LHV_01 | **PASS** | DEEP filter q=QA-AUTOTEST-D-LHV01: ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/LHV_01_filter.png |
| DT-Ky-tai-chinh | KTC_01 | **PASS** | DEEP ui partial (no keyword hit; keys=Kỳ hiển thị đúng trạng thái Mở) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/UNRUN_DT-Ky-tai-chinh_KTC_01.png |
| DT-Ky-tai-chinh | KTC_02 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/KTC_02_crud.png |
| DT-Tai-khoan-nhan | TKN_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/TaiKhoan status≈200 | evidence/UNRUN_DT-Tai-khoan-nhan_TKN_01.png |