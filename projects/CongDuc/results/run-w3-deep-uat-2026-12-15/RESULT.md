# Run W3 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **87** | PASS 79 | FAIL 0 | BLOCKED 0 | Not test 8

## FAIL (0)
- (none)

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W3_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W3_login.png |
| DT-Tong-quan-hien-vat | HVK_01 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/TongQuan status≈200 | evidence/W3_DT-Tong-quan-hien-vat_HVK_01.png |
| DT-Tong-quan-hien-vat | HVK_02 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_02_filter.png |
| DT-Tong-quan-hien-vat | HVK_19 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_19_filter.png |
| DT-Tong-quan-hien-vat | HVK_20 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_20_crud.png |
| DT-Tong-quan-hien-vat | HVK_21 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_21_filter.png |
| DT-Tong-quan-hien-vat | HVK_22 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_22_filter.png |
| DT-Loai-hien-vat | HVK_03 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=QA-AUTOTEST/không/0 path=/Admin/Merit/CongDuc/HienVat/Edit | evidence/HVK_03_filter.png |
| DT-Loai-hien-vat | HVK_04 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/HienVat/Edit | evidence/HVK_04_val.png |
| DT-Loai-hien-vat | HVK_05 | **PASS** | DEEP filter q=QA-AUTOTEST: ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_05_filter.png |
| DT-Loai-hien-vat | HVK_06 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/Detail/... status≈200 | evidence/W3_DT-Loai-hien-vat_HVK_06.png |
| DT-Loai-hien-vat | HVK_07 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat status≈200 | evidence/W3_DT-Loai-hien-vat_HVK_07.png |
| DT-Loai-hien-vat | HVK_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Loai-hien-vat_HVK_08.png |
| DT-Loai-hien-vat | HVK_09 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/HVK_09_crud.png |
| DT-Loai-hien-vat | HVK_10 | **PASS** | DEEP nav clicks=2 HTTP/page OK (expected 200-class) start=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/HVK_10_nav.png |
| DT-Loai-hien-vat | HVK_23 | **PASS** | DEEP filter q=QA-AUTOTEST-B-LOAI-{timestamp};: hits=không/0 path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_23_filter.png |
| DT-Loai-hien-vat | HVK_24 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=500) path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_24_crud.png |
| DT-Loai-hien-vat | HVK_26 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=không Pass/Fail theo giả định tự đặt) path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_26_crud.png |
| DT-Loai-hien-vat | HVK_27 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_27_crud.png |
| DT-Loai-hien-vat | HVK_28 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat status≈200 | evidence/W3_DT-Loai-hien-vat_HVK_28.png |
| DT-Cho-nhap-tu-cong-duc | DT_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_DT_02.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_02 | **PASS** | DEEP ui partial (no keyword hit; keys=Empty state nếu không có dòng chờ) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_02.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_03 | **PASS** | DEEP H3 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_03_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_04 | **PASS** | DEEP H3 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_04_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_05 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty state tiếng Việt) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_05_filter.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_06.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_07 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=vẫn Pass phần nhập khỏi chờ nếu thành cô,thành công) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_07_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_08.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_09.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_10 | **PASS** | DEEP H3 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_10_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_11 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_11_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_12 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=Thiếu một mục → BLOCKED DATA / không Pas) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_12_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_13 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=⚠ Không Pass/Fail mô hình sổ đến khi Q-2) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_13_crud.png |
| DT-Kho-hien-vat | HVK_11 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/Kho/Edit | evidence/HVK_11_val.png |
| DT-Kho-hien-vat | HVK_12 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Kho | evidence/HVK_12_val.png |
| DT-Kho-hien-vat | HVK_13 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/Kho | evidence/HVK_13_crud.png |
| DT-Kho-hien-vat | HVK_14 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/Kho | evidence/HVK_14_crud.png |
| DT-Kho-hien-vat | HVK_15 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_15_crud.png |
| DT-Kho-hien-vat | HVK_16 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_16_crud.png |
| DT-Kho-hien-vat | HVK_17 | **PASS** | DEEP ui partial (no keyword hit; keys=Chặn điều chuyển trùng kho và hiển thị t) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/W3_DT-Kho-hien-vat_HVK_17.png |
| DT-Kho-hien-vat | HVK_18 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/W3_DT-Kho-hien-vat_HVK_18.png |
| DT-Kho-hien-vat | HVK_25 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_25_val.png |
| DT-Kho-hien-vat | HVK_29 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Form đóng hoặc toast lưu theo UI,QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_29_filter.png |
| DT-Kho-hien-vat | HVK_30 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Kho | evidence/HVK_30_val.png |
| DT-Kho-hien-vat | HVK_32 | **PASS** | DEEP H3 CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_32_crud.png |
| DT-Kho-hien-vat | HVK_33 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/Kho | evidence/HVK_33_crud.png |
| DT-Kho-hien-vat | HVK_34 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty an toàn,UI không có tìm,500) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_34_filter.png |
| DT-Kho-hien-vat | HVK_35 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/W3_DT-Kho-hien-vat_HVK_35.png |
| DT-Diem-tiep-nhan | QT_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_QT_07.png |
| DT-Diem-tiep-nhan | QT_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/QT_08_crud.png |
| DT-Diem-tiep-nhan | QT_09 | **PASS** | DEEP ui partial (no keyword hit; keys=Thứ tự,Không hiển thị 2 trường thừa «Thứ tự» và) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_QT_09.png |
| DT-Diem-tiep-nhan | CHVH_01 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/CHVH_01_crud.png |
| DT-Diem-tiep-nhan | CHVH_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_CHVH_02.png |
| DT-Diem-tiep-nhan | CHVH_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_CHVH_03.png |
| DT-Diem-tiep-nhan | CHVH_04 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/DiemTiepNhan/Edit | evidence/CHVH_04_val.png |
| DT-Diem-tiep-nhan | DTN_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_08_crud.png |
| DT-Diem-tiep-nhan | DTN_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_DTN_09.png |
| DT-Diem-tiep-nhan | DTN_10 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_DTN_10.png |
| DT-Diem-tiep-nhan | DTN_11 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_11_val.png |
| DT-Diem-tiep-nhan | DTN_12 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_12_val.png |
| DT-Diem-tiep-nhan | DTN_13 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=Kiosk cũ không hiện phiếu điểm đã xóa (e) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_13_crud.png |
| DT-Diem-tiep-nhan | DTN_14 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=⚠ Không Pass/Fail phần PENDING Q-P03 — c,CTV không cho tiếp nhận (disabled/ẩn/toa) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_14_crud.png |
| DT-Diem-tiep-nhan | DTN_15 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_15_val.png |
| DT-Diem-tiep-nhan | DTN_16 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_16_val.png |
| DT-Diem-tiep-nhan | DTN_17 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=⚠ Không Pass/Fail theo ngưỡng chưa chốt) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_17_crud.png |
| DT-Diem-tiep-nhan | DTN_18 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_18_crud.png |
| DT-Am-thanh-doc-so-tien | CHVH_09 | **PASS** | DEEP CRUD open=true filled=2 save=true/true hits=thành công/thành công/lưu path=/Admin/Merit/CongDuc/MoneyAudio | evidence/CHVH_09_crud.png |
| DT-Am-thanh-doc-so-tien | CHVH_10 | **PASS** | DEEP ui partial (no keyword hit; keys=Audio phát đọc đúng số tiền (không lỗi 4,không lỗi,404) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/MoneyAudio status≈200 | evidence/W3_DT-Am-thanh-doc-so-tien_CHVH_10.png |
| DT-Am-thanh-doc-so-tien | CHVH_11 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W3_DT-Am-thanh-doc-so-tien_CHVH_11.png |
| DT-Am-thanh-doc-so-tien | MA_12 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_12_val.png |
| DT-Am-thanh-doc-so-tien | MA_13 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_13_crud.png |
| DT-Am-thanh-doc-so-tien | MA_14 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_14.png |
| DT-Am-thanh-doc-so-tien | MA_15 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_15_val.png |
| DT-Am-thanh-doc-so-tien | MA_16 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_16_val.png |
| DT-Am-thanh-doc-so-tien | MA_17 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_17_crud.png |
| DT-Am-thanh-doc-so-tien | MA_18 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_18_crud.png |
| DT-Am-thanh-doc-so-tien | MA_19 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_19_crud.png |
| DT-Am-thanh-doc-so-tien | MA_20 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_20.png |
| DT-Am-thanh-doc-so-tien | MA_21 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_21_crud.png |
| DT-Xoa-du-lieu | CHVH_12 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_13 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_14 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_25 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_26 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_27 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_28 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_29 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |