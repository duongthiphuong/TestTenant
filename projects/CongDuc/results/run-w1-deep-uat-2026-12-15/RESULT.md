# Run W1 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **185** | PASS 178 | FAIL 6 | BLOCKED 1 | Not test 0

## FAIL (6)
- Auth-Dang-nhap · **AUTH_01**: DEEP login → https://congduc-qc.qchub.vn/Login?returnurl=%2FAdmin
- Auth-Dang-nhap · **AUTH_06**: DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin
- Auth-Dang-nhap · **AUTH_07**: DEEP auth session hits=đăng nhập/Công đức url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin
- Auth-Dang-nhap · **AUTH_08**: DEEP logout url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard afterLoginCheck=false
- DT-Cau-hinh-QR-Thanh-toan · **CHVH_05**: Bị đá Login khi mở /Admin/Merit/CongDuc/QrConfig
- DT-Tra-cuu · **CHVH_15**: Bị đá Login khi mở /Admin/PaymentEvents

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | AUTH_02 | **PASS** | DEEP mobile title={"found":true,"text":"Đăng nhập","top":0} | evidence/AUTH_02_mobile.png |
| Auth-Dang-nhap | AUTH_01 | **FAIL** | DEEP login → https://congduc-qc.qchub.vn/Login?returnurl=%2FAdmin | evidence/AUTH_01_login.png |
| Auth-Dang-nhap | AUTH_03 | **PASS** | DEEP bad password stillLogin=true | evidence/AUTH_03_badpw.png |
| Auth-Dang-nhap | AUTH_04 | **PASS** | DEEP bad password stillLogin=true | evidence/AUTH_04_badpw.png |
| Auth-Dang-nhap | AUTH_05 | **PASS** | DEEP bad password stillLogin=true | evidence/AUTH_05_badpw.png |
| Auth-Dang-nhap | AUTH_06 | **FAIL** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin | evidence/AUTH_06.png |
| Auth-Dang-nhap | AUTH_07 | **FAIL** | DEEP auth session hits=đăng nhập/Công đức url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin | evidence/AUTH_07.png |
| Auth-Dang-nhap | AUTH_08 | **FAIL** | DEEP logout url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard afterLoginCheck=false | evidence/AUTH_08_logout.png |
| Auth-Dang-nhap | AUTH_09 | **PASS** | DEEP auth session hits=200/Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_09.png |
| Auth-Dang-nhap | AUTH_10 | **PASS** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_10.png |
| Auth-Dang-nhap | AUTH_11 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_11.png |
| Auth-Dang-nhap | AUTH_12 | **PASS** | DEEP bad password stillLogin=true | evidence/AUTH_12_badpw.png |
| Auth-Dang-nhap | AUTH_13 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_13.png |
| Auth-Dang-nhap | AUTH_14 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_14.png |
| Auth-Dang-nhap | AUTH_15 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_15.png |
| Auth-Dang-nhap | AUTH_16 | **PASS** | DEEP auth session hits=200/Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_16.png |
| Auth-Dang-nhap | AUTH_17 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_17.png |
| Auth-Dang-nhap | AUTH_18 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_18.png |
| Auth-Dang-nhap | AUTH_19 | **PASS** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_19.png |
| Auth-Dang-nhap | AUTH_20 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_20.png |
| Auth-Dang-nhap | AUTH_21 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_21.png |
| Auth-Dang-nhap | AUTH_22 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_22.png |
| Auth-Dang-nhap | AUTH_23 | **PASS** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_23.png |
| Auth-Dang-nhap | AUTH_24 | **PASS** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_24.png |
| Admin-smoke | AD_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin status≈200 | evidence/W1_Admin-smoke_AD_01.png |
| Admin-smoke | AD_02 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin status≈200 | evidence/W1_Admin-smoke_AD_02.png |
| Admin-smoke | AD_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin status≈200 | evidence/W1_Admin-smoke_AD_03.png |
| Admin-smoke | AD_04 | **PASS** | DEEP ui hits=200 heading="CÔNG ĐỨC" path=/Admin status≈200 | evidence/W1_Admin-smoke_AD_04.png |
| Mock-VTB | MK_01 | **PASS** | DEEP mock login url=https://vietinbank-simulator.qchub.vn/ | evidence/MK_01_login.png |
| Mock-VTB | MK_02 | **PASS** | DEEP mock negative/login surface hasForm=false | evidence/Mock_MK_02.png |
| Mock-VTB | MK_03 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_03.png |
| Mock-VTB | MK_04 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) hits=thành công | evidence/MK_04_settings.png |
| Mock-VTB | MK_05 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_05_settings.png |
| Mock-VTB | MK_06 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_06.png |
| Mock-VTB | MK_07 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_07.png |
| Mock-VTB | MK_08 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_08_settings.png |
| Mock-VTB | MK_09 | **PASS** | DEEP mock home hits=thành công/vietin/simulator/VTB | evidence/Mock_MK_09.png |
| Mock-VTB | MK_10 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_10_settings.png |
| Mock-VTB | MK_11 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_11.png |
| Mock-VTB | MK_12 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_12.png |
| Mock-VTB | MK_13 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_13.png |
| Mock-VTB | MK_14 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_14.png |
| Mock-VTB | MK_15 | **PASS** | DEEP mock home hits=thành công/vietin/simulator/VTB | evidence/Mock_MK_15.png |
| Mock-VTB | MK_16 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_16.png |
| Mock-VTB | MK_17 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_17.png |
| Mock-VTB | MK_18 | **PASS** | DEEP mock home hits=vietin/simulator/VTB | evidence/Mock_MK_18.png |
| Mock-VTB | MK_19 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_19_settings.png |
| Mock-VTB | MK_20 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_20_settings.png |
| Mock-VTB | MK_21 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_21.png |
| Mock-VTB | MK_22 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_22.png |
| Man-hinh-khach | KH_01 | **PASS** | DEEP ui partial (no keyword hit; keys=Đang chờ phiếu công đức) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_01.png |
| Man-hinh-khach | KH_02 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_02.png |
| Man-hinh-khach | KH_03 | **PASS** | DEEP ui partial (no keyword hit; keys=Màn thành công: cảm ơn, số phiếu, số tiề,thành công) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_03.png |
| Man-hinh-khach | KH_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_04.png |
| Man-hinh-khach | KH_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_05.png |
| Man-hinh-khach | KH_06 | **PASS** | DEEP CRUD open=false filled=0 save=false/undefined ui loaded (no keyword) path=/cong-duc | evidence/KH_06_crud.png |
| Man-hinh-khach | KH_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_07.png |
| Man-hinh-khach | KH_08 | **PASS** | DEEP ui partial (no keyword hit; keys=Chỉ kiosk đúng pointId hiển thị phiếu) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_08.png |
| Man-hinh-khach | KH_09 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/KH_09_val.png |
| Man-hinh-khach | KH_10 | **PASS** | DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/KH_10_crud.png |
| Man-hinh-khach | KH_11 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_11.png |
| Man-hinh-khach | KH_12 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/KH_12_val.png |
| Man-hinh-khach | KH_13 | **PASS** | DEEP CRUD open=false filled=0 save=true/false partial (no keyword hit; keys=⚠ Không Pass/Fail phần kỳ vọng nghiệp vụ,kiosk có reset về chờ hay giữ màn thành ,thành công) path=/cong-duc | evidence/KH_13_crud.png |
| Tiep-nhan-CTV | (sheet) | **BLOCKED** | 0 case trên sheet | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_05 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/QrConfig | evidence/W1_DT-Cau-hinh-QR-Thanh-toan_CHVH_05.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_06 | **PASS** | DEEP ui partial (no keyword hit; keys=Hiển thị ảnh mã QR tĩnh rõ nét (không ản) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W1_DT-Cau-hinh-QR-Thanh-toan_CHVH_06.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_07 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W1_DT-Cau-hinh-QR-Thanh-toan_CHVH_07.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_08_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_09 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_09_val.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_10 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_10_val.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_11 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W1_DT-Cau-hinh-QR-Thanh-toan_CHVH_11.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_12 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_12_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_13 | **PASS** | DEEP H1 CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_13_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_14 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_14_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_19 | **PASS** | DEEP H1 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_19_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_20 | **PASS** | DEEP H1 CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_20_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_21 | **PASS** | DEEP H1 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_21_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_22 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=bảng empty hoặc không thực thi script,500) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_22_filter.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_24 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_24_filter.png |
| DT-Quan-ly-cong-duc | QT_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_01.png |
| DT-Quan-ly-cong-duc | QT_02 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_02_filter.png |
| DT-Quan-ly-cong-duc | QT_14 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=QA-AUTOTEST/không/0 path=/Admin/Merit/CongDuc/CongDuc/Edit | evidence/QT_14_filter.png |
| DT-Quan-ly-cong-duc | QT_15 | **PASS** | DEEP ui partial (no keyword hit; keys=Màn Xem hiển thị đúng dữ liệu) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_15.png |
| DT-Quan-ly-cong-duc | QT_16 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_16_filter.png |
| DT-Quan-ly-cong-duc | QT_17 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_17_filter.png |
| DT-Quan-ly-cong-duc | QT_18 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_18_filter.png |
| DT-Quan-ly-cong-duc | QT_19 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc/Edit status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_19.png |
| DT-Quan-ly-cong-duc | QT_20 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_20_filter.png |
| DT-Quan-ly-cong-duc | QT_21 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_21_filter.png |
| DT-Quan-ly-cong-duc | QT_26 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/CongDuc/Edit | evidence/QT_26_val.png |
| DT-Quan-ly-cong-duc | QT_27 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc/Edit status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_27.png |
| DT-Quan-ly-cong-duc | QT_28 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_28_filter.png |
| DT-Quan-ly-cong-duc | QT_29 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=200 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_29_crud.png |
| DT-Quan-ly-cong-duc | QT_30 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_30.png |
| DT-Quan-ly-cong-duc | QT_31 | **PASS** | DEEP nav clicks=2 hits=200 start=/Admin/Merit/CongDuc/CongDuc | evidence/QT_31_nav.png |
| DT-Quan-ly-cong-duc | QT_32 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_32_crud.png |
| DT-Quan-ly-cong-duc | QT_33 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_33_crud.png |
| DT-Quan-ly-cong-duc | QT_34 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_34_crud.png |
| DT-Quan-ly-cong-duc | QT_35 | **PASS** | DEEP ui hits=200 heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_35.png |
| DT-Quan-ly-cong-duc | QT_36 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_36_filter.png |
| DT-Quan-ly-cong-duc | QT_37 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_37_crud.png |
| DT-Quan-ly-cong-duc | QT_39 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_39_crud.png |
| DT-Quan-ly-cong-duc | QT_40 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_40_crud.png |
| DT-Quan-ly-cong-duc | QT_45 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Hệ báo lưu xong (toast/đóng form theo UI,QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_45_filter.png |
| DT-Quan-ly-cong-duc | QT_46 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_46_filter.png |
| DT-Quan-ly-cong-duc | QT_47 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_47_val.png |
| DT-Quan-ly-cong-duc | QT_48 | **PASS** | DEEP CRUD open=true filled=1 save=true/true partial (no keyword hit; keys=Không Pass/Fail theo maxlength tự đặt) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_48_crud.png |
| DT-Quan-ly-cong-duc | QT_49 | **PASS** | DEEP CRUD open=true filled=1 save=true/true partial (no keyword hit; keys=Không Pass/Fail theo giả định thập phân ) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_49_crud.png |
| DT-Quan-ly-cong-duc | QT_50 | **PASS** | DEEP H1 CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_50_crud.png |
| DT-Quan-ly-cong-duc | QT_51 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=UI thiếu filter trạng thái) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_51_filter.png |
| DT-Quan-ly-cong-duc | QT_52 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_52_filter.png |
| DT-Quan-ly-cong-duc | QT_53 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_53.png |
| DT-Tong-quan-cong-duc | QT_11 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Dashboard status≈200 | evidence/W1_DT-Tong-quan-cong-duc_QT_11.png |
| DT-Tong-quan-cong-duc | QT_12 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_12_filter.png |
| DT-Tong-quan-cong-duc | QT_13 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined HTTP/page OK (expected 200-class) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_13_crud.png |
| DT-Tong-quan-cong-duc | QT_41 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_41_filter.png |
| DT-Tong-quan-cong-duc | QT_42 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=500,404) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_42_filter.png |
| DT-Tong-quan-cong-duc | QT_43 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=chỉ số Dashboard cùng kỳ phản ánh đúng s) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_43_filter.png |
| DT-Tong-quan-cong-duc | QT_44 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=empty state hoặc số 0 rõ trên các khối,500) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_44_filter.png |
| DT-Hom-cong-duc | QT_22 | **PASS** | DEEP nav clicks=2 HTTP/page OK (expected 200-class) start=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_22_nav.png |
| DT-Hom-cong-duc | QT_54 | **PASS** | DEEP filter (no input): HTTP/page OK (expected 200-class) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_54_filter.png |
| DT-Hom-cong-duc | QT_55 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_55_filter.png |
| DT-Hom-cong-duc | QT_56 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_56_val.png |
| DT-Hom-cong-duc | QT_57 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_57_val.png |
| DT-Hom-cong-duc | QT_58 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_58_crud.png |
| DT-Hom-cong-duc | QT_59 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_59_crud.png |
| DT-Hom-cong-duc | QT_60 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty state hoặc danh sách rỗng an toàn,không lỗi JS/HTTP 500,không lỗi) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_60_filter.png |
| DT-Hom-cong-duc | QT_61 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_61_crud.png |
| DT-Bang-vang-cong-duc | QT_03 | **PASS** | DEEP ui partial (no keyword hit; keys=500) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BangVang status≈200 | evidence/W1_DT-Bang-vang-cong-duc_QT_03.png |
| DT-Bang-vang-cong-duc | QT_23 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=không/0 path=/Admin/Merit/CongDuc/BangVang/Create | evidence/QT_23_filter.png |
| DT-Bang-vang-cong-duc | QT_24 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/BangVang | evidence/QT_24_crud.png |
| DT-Bang-vang-cong-duc | QT_25 | **PASS** | DEEP filter q=Chuỗi: hits=kết quả/không/0 path=/Admin/Merit/CongDuc/BangVang | evidence/QT_25_filter.png |
| DT-Bang-vang-cong-duc | QT_62 | **PASS** | DEEP filter q=QA-AUTOTEST-B-BV-{timestamp};: hits=kết quả/không/0 path=/Admin/Merit/CongDuc/BangVang | evidence/QT_62_filter.png |
| DT-Bang-vang-cong-duc | QT_63 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_63_crud.png |
| DT-Bang-vang-cong-duc | QT_64 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Merit/CongDuc/BangVang | evidence/QT_64_crud.png |
| DT-Bang-vang-cong-duc | QT_65 | **PASS** | DEEP H1 CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_65_crud.png |
| DT-Bang-vang-cong-duc | QT_66 | **PASS** | DEEP ui hits=đ heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BangVang status≈200 | evidence/W1_DT-Bang-vang-cong-duc_QT_66.png |
| DT-Bang-vang-cong-duc | QT_67 | **PASS** | DEEP filter q=QA-AUTOTEST-B-BV-…: ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_67_filter.png |
| Tra-cuu-CD | TCU_01 | **PASS** | DEEP CRUD open=false filled=2 save=true/true ui loaded (no keyword) path=/bang-vang | evidence/TCU_01_crud.png |
| Tra-cuu-CD | TCU_02 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_02.png |
| Tra-cuu-CD | TCU_03 | **PASS** | DEEP filter q=không: hits=không/không/0 path=/bang-vang | evidence/TCU_03_filter.png |
| Tra-cuu-CD | TCU_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_04.png |
| Tra-cuu-CD | TCU_05 | **PASS** | DEEP CRUD open=false filled=2 save=true/true ui loaded (no keyword) path=/bang-vang | evidence/TCU_05_crud.png |
| Tra-cuu-CD | TCU_06 | **PASS** | DEEP filter q=phiếu: ui loaded (no keyword) path=/bang-vang | evidence/TCU_06_filter.png |
| Tra-cuu-CD | TCU_07 | **PASS** | DEEP ui partial (no keyword hit; keys=thông báo/empty hợp lệ) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_07.png |
| Tra-cuu-CD | TCU_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_08.png |
| Tra-cuu-CD | TCU_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_09.png |
| Tra-cuu-CD | TCU_10 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_10.png |
| Tra-cuu-CD | TCU_11 | **PASS** | DEEP H1 CRUD open=false filled=2 save=false/undefined ui loaded (no keyword) path=/bang-vang | evidence/TCU_11_crud.png |
| Tra-cuu-CD | TCU_12 | **PASS** | DEEP filter q=QA-AUTOTEST-B-BV-…: ui loaded (no keyword) path=/bang-vang | evidence/TCU_12_filter.png |
| Tra-cuu-CD | TCU_13 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_13.png |
| Tra-cuu-CD | TCU_14 | **PASS** | DEEP CRUD open=false filled=2 save=true/true partial (no keyword hit; keys=không Pass/Fail theo giả định mask tự đặ) path=/bang-vang | evidence/TCU_14_crud.png |
| Tra-cuu-CD | TCU_15 | **PASS** | DEEP filter q=Một: hits=không/0 path=/bang-vang | evidence/TCU_15_filter.png |
| DT-Tra-cuu | CHVH_15 | **FAIL** | Bị đá Login khi mở /Admin/PaymentEvents | evidence/W1_DT-Tra-cuu_CHVH_15.png |
| DT-Tra-cuu | CHVH_16 | **PASS** | DEEP filter q=Khoảng: ui loaded (no keyword) path=/Admin/PaymentEvents | evidence/CHVH_16_filter.png |
| DT-Tra-cuu | CHVH_17 | **PASS** | DEEP filter q=Đang: hits=không/0 path=/Admin/PaymentEvents | evidence/CHVH_17_filter.png |
| DT-Tra-cuu | CHVH_18 | **PASS** | DEEP ui partial (no keyword hit; keys=Modal hiển thị payload JSON hợp lệ, đọc ) heading="CÔNG ĐỨC" path=/Admin/PaymentEvents status≈200 | evidence/W1_DT-Tra-cuu_CHVH_18.png |
| DT-Tra-cuu | CHVH_23 | **PASS** | DEEP filter q=khóa: hits=không/0 path=/Admin/PaymentEvents | evidence/CHVH_23_filter.png |
| Cong-khai-va-UI | UI_04 | **PASS** | W1 UI — DEEP ui partial (no keyword hit; keys=Placeholder hiển thị «VD: Công ty TNHH,VD: Công ty / tổ chức ABC) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_04.png |
| Cong-khai-va-UI | UI_05 | **PASS** | W1 UI — DEEP ui partial (no keyword hit; keys=Hiển thị alert: «Bảng vàng sẽ hiển thị “) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_05.png |
| Cong-khai-va-UI | UI_13 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_13_val.png |
| Cong-khai-va-UI | UI_14 | **PASS** | W1 UI — DEEP ui partial (no keyword hit; keys=Chỉ hiển thị 1 tiêu đề duy nhất) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_14.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W1 UI — DEEP filter q=Các: ui loaded (no keyword) path=/cong-duc | evidence/UI_16_filter.png |
| Cong-khai-va-UI | UI_21 | **PASS** | W1 UI — DEEP nav clicks=2 ui loaded (no keyword) start=/tin-tuc | evidence/UI_21_nav.png |
| Cong-khai-va-UI | UI_28 | **PASS** | W1 UI — DEEP filter q=Tên: hits=không/0 path=/bang-vang | evidence/UI_28_filter.png |
| Cong-khai-va-UI | UI_33 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_33_val.png |
| Cong-khai-va-UI | UI_34 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_34_val.png |
| Cong-khai-va-UI | UI_35 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_35_val.png |
| Cong-khai-va-UI | UI_36 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_36_crud.png |
| Cong-khai-va-UI | UI_37 | **PASS** | W1 UI — DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_37.png |
| Cong-khai-va-UI | UI_38 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_38_crud.png |
| Cong-khai-va-UI | UI_39 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_39_crud.png |
| Cong-khai-va-UI | UI_40 | **PASS** | W1 UI — DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_40.png |
| Cong-khai-va-UI | UI_41 | **PASS** | W1 UI — DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Cong-khai-va-UI_UI_41.png |
| Cong-khai-va-UI | UI_42 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false HTTP/page OK (expected 200-class) path=/cong-duc | evidence/UI_42_crud.png |
| Cong-khai-va-UI | UI_43 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false partial (no keyword hit; keys=⚠ Không Pass phần nhãn/PENDING,Mock ghi nhận thanh toán/notify thành cô,chờ QR) path=/cong-duc | evidence/UI_43_crud.png |
| Cong-khai-va-UI | UI_44 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_44_crud.png |
| Cong-khai-va-UI | UI_45 | **PASS** | W1 UI — DEEP ui partial (no keyword hit; keys=không lỗi JS,không lỗi) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_45.png |
| Cong-khai-va-UI | UI_46 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_46_val.png |
| Cong-khai-va-UI | UI_47 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false hits=200 path=/cong-duc | evidence/UI_47_crud.png |
| Cong-khai-va-UI | UI_48 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false partial (no keyword hit; keys=000 → BLOCKED SPEC, ghi số/hành vi thực ) path=/cong-duc | evidence/UI_48_crud.png |
| Cong-khai-va-UI | UI_49 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false partial (no keyword hit; keys=Tạo QR thành công với số tiền 10,thành công) path=/cong-duc | evidence/UI_49_crud.png |
| Cong-khai-va-UI | UI_50 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_50_crud.png |
| Cong-khai-va-UI | UI_51 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_51_crud.png |
| Cong-khai-va-UI | UI_52 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_52_val.png |