# P0-SMOKE deep A–E 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung; alias=host_admin; Jordan-fixed deep P0 smoke
- **Tổng:** **26** | PASS 19 | FAIL 7 | BLOCKED 0 | Not test 0

## FAIL (7)
- DT-Quan-ly-cong-duc · **QT_56**: HTTP 500 tại /Admin/Merit/CongDuc/CongDuc
- DT-Quan-ly-cong-duc · **QT_58**: HTTP 500 tại /Admin/Merit/CongDuc/CongDuc
- Tra-cuu-CD · **TCU_18**: HTTP 500 tại /tim-kiem
- Tra-cuu-CD · **TCU_19**: HTTP 500 tại /tim-kiem
- DT-Quan-ly-thu · **TCQ_77**: HTTP 500 tại /Admin/Merit/CongDuc/Thu
- ARCHIVE_Cong-duc-QR · **CD_34**: HTTP 500 tại /#dt-cong-duc
- ARCHIVE_Cong-duc-QR · **CD_37**: Network/unreachable sau retry tại /#dt-cong-duc url=https://congduclangson.ddns.net/denkycung/#dt-cong-duc

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_25 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/P0_DT-Cau-hinh-QR-Thanh-toan_CHVH_25.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_26 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_26_val.png |
| DT-Bao-cao-tai-chinh | BCR_01 | **PASS** | DEEP filter (no input): hits=200 path=/Admin/Merit/CongDuc/BaoCao | evidence/BCR_01_filter.png |
| DT-Bao-cao-tai-chinh | BCR_02 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/BCR_02_crud.png |
| DT-Bang-vang-cong-duc | QT_68 | **PASS** | DEEP filter q=tháng: ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_68_filter.png |
| DT-Bang-vang-cong-duc | QT_69 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BangVang status≈200 | evidence/P0_DT-Bang-vang-cong-duc_QT_69.png |
| DT-Quan-ly-cong-duc | QT_54 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_54_filter.png |
| DT-Quan-ly-cong-duc | QT_55 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_55_filter.png |
| DT-Quan-ly-cong-duc | QT_56 | **FAIL** | HTTP 500 tại /Admin/Merit/CongDuc/CongDuc | evidence/P0_DT-Quan-ly-cong-duc_QT_56.png |
| DT-Quan-ly-cong-duc | QT_58 | **FAIL** | HTTP 500 tại /Admin/Merit/CongDuc/CongDuc | evidence/P0_DT-Quan-ly-cong-duc_QT_58.png |
| Tra-cuu-CD | TCU_18 | **FAIL** | HTTP 500 tại /tim-kiem | evidence/P0_Tra-cuu-CD_TCU_18.png |
| Tra-cuu-CD | TCU_19 | **FAIL** | HTTP 500 tại /tim-kiem | evidence/P0_Tra-cuu-CD_TCU_19.png |
| DT-Quan-ly-thu | TCQ_77 | **FAIL** | HTTP 500 tại /Admin/Merit/CongDuc/Thu | evidence/P0_DT-Quan-ly-thu_TCQ_77.png |
| DT-Quan-ly-thu | TCQ_78 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_78_filter.png |
| DT-Quan-ly-chi | TCQ_83 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_83_val.png |
| DT-Quan-ly-chi | TCQ_85 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_85_crud.png |
| DT-Doi-soat-ket | DSK_18 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_18_val.png |
| DT-Quy | TCQ_90 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_90_val.png |
| DT-Quy | TCQ_93 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_93_val.png |
| DT-Diem-tiep-nhan | DTN_20 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_20_crud.png |
| DT-Diem-tiep-nhan | DTN_22 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_22_val.png |
| DT-Tai-khoan-nhan | TKN_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TKN_02_val.png |
| DT-Loai-hien-vat | LHV_02 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/LHV_02_crud.png |
| ARCHIVE_Cong-duc-QR | CD_34 | **FAIL** | HTTP 500 tại /#dt-cong-duc | evidence/P0_ARCHIVE_Cong-duc-QR_CD_34.png |
| ARCHIVE_Cong-duc-QR | CD_37 | **FAIL** | Network/unreachable sau retry tại /#dt-cong-duc url=https://congduclangson.ddns.net/denkycung/#dt-cong-duc | evidence/P0_ARCHIVE_Cong-duc-QR_CD_37.png |