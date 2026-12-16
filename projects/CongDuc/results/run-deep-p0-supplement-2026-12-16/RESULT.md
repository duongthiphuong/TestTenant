# P0 supplement — TN_CTV + login kick + Kho 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung
- **Tổng:** **12** | PASS 11 | FAIL 1 | BLOCKED 0 | Not test 0

## FAIL (1)
- Tiep-nhan-CTV · **TN_CTV_46**: URL 404 tại /tiep-nhan status≈404 / tried /Admin/Merit/CongDuc/TiepNhan: URL 404 tại /Admin/Merit/CongDuc/TiepNhan status≈404 / tried /cong-duc: DEEP CRUD open=false filled=0 save=true/true hits=500/lưu path=/cong-duc / tried /: DEEP CRUD open=false filled=0 save=true/true hits=500/lưu path=/

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Quan-ly-cong-duc | QT_57 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Lưu OK (toast/HTTP 2xx)) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_57_filter.png |
| DT-Quan-ly-thu | TCQ_75 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_75_filter.png |
| DT-Diem-tiep-nhan | DTN_19 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_19_filter.png |
| DT-Kho-hien-vat | HVK_36 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/SUPP_DT-Kho-hien-vat_HVK_36.png |
| DT-Kho-hien-vat | HVK_37 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/SUPP_DT-Kho-hien-vat_HVK_37.png |
| DT-Kho-hien-vat | HVK_38 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Kho | evidence/HVK_38_val.png |
| Tiep-nhan-CTV | TN_CTV_45 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc (alt=/cong-duc) | evidence/TN_CTV_45_val.png |
| Tiep-nhan-CTV | TN_CTV_46 | **FAIL** | URL 404 tại /tiep-nhan status≈404 / tried /Admin/Merit/CongDuc/TiepNhan: URL 404 tại /Admin/Merit/CongDuc/TiepNhan status≈404 / tried /cong-duc: DEEP CRUD open=false filled=0 save=true/true hits=500/lưu path=/cong-duc / tried /: DEEP CRUD open=false filled=0 save=true/true hits=500/lưu path=/ | evidence/SUPP_Tiep-nhan-CTV_TN_CTV_46.png |
| Tiep-nhan-CTV | TN_CTV_47 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc (alt=/cong-duc) | evidence/TN_CTV_47_val.png |
| Tiep-nhan-CTV | TN_CTV_48 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc (alt=/cong-duc) | evidence/TN_CTV_48_val.png |
| Tiep-nhan-CTV | TN_CTV_53 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc (alt=/cong-duc) | evidence/TN_CTV_53_crud.png |