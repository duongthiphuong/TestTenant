# P2 deep A–E 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung; alias=host_admin; deep P2 smoke
- **Tổng:** **12** | PASS 11 | FAIL 1 | BLOCKED 0 | Not test 0

## FAIL (1)
- DT-Diem-tiep-nhan · **DTN_23**: Bị đá Login khi mở /Admin/Merit/CongDuc/DiemTiepNhan

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Quan-ly-cong-duc | QT_62 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_62_filter.png |
| Man-hinh-khach | KH_19 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/ status≈200 | evidence/P2_Man-hinh-khach_KH_19.png |
| Tra-cuu-CD | TCU_21 | **PASS** | DEEP filter q=tìm: hits=tìm/không/0 path=/bang-vang | evidence/TCU_21_filter.png |
| DT-Quan-ly-chi | TCQ_88 | **PASS** | DEEP ui partial (no keyword hit; keys=biến mất) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/P2_DT-Quan-ly-chi_TCQ_88.png |
| DT-Quy | TCQ_92 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/P2_DT-Quy_TCQ_92.png |
| ARCHIVE_Cong-duc-QR | CD_36 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/CD_36_crud.png |
| DT-Diem-tiep-nhan | DTN_23 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/DiemTiepNhan | evidence/P2_DT-Diem-tiep-nhan_DTN_23.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_17 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_17_filter.png |
| DT-Kho-hien-vat | HVK_40 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/P2_DT-Kho-hien-vat_HVK_40.png |
| DT-Loai-hien-vat | LHV_04 | **PASS** | DEEP ui partial (no keyword hit; keys=Tên mới hiển thị đúng) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat status≈200 | evidence/P2_DT-Loai-hien-vat_LHV_04.png |
| DT-Bang-vang-cong-duc | QT_71 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BangVang status≈200 | evidence/P2_DT-Bang-vang-cong-duc_QT_71.png |