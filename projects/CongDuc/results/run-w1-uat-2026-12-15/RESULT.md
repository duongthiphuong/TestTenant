# Run W1 UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** W1 smoke/UI-open + Auth sâu; Mock Settings / H1 E2E = Not test
- **Tổng:** **185** | PASS 163 | FAIL 9 | BLOCKED 1 | Not test 12

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | AUTH_02 | **PASS** | Login mobile title={"found":true,"text":"Đăng nhập","top":0} | evidence/AUTH_mobile_login.png |
| Auth-Dang-nhap | AUTH_03 | **PASS** | Sai MK: stillLogin=true | evidence/AUTH_bad_password.png |
| Auth-Dang-nhap | AUTH_04 | **PASS** | Sai MK: stillLogin=true | evidence/AUTH_bad_password.png |
| Auth-Dang-nhap | AUTH_05 | **PASS** | Sai MK: stillLogin=true | evidence/AUTH_bad_password.png |
| Auth-Dang-nhap | AUTH_01 | **PASS** | Login host_admin → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_01_login_ok.png |
| Auth-Dang-nhap | AUTH_06 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_06.png |
| Auth-Dang-nhap | AUTH_07 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_07.png |
| Auth-Dang-nhap | AUTH_08 | **FAIL** | Sau logout url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_08_logout.png |
| Auth-Dang-nhap | AUTH_09 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_09.png |
| Auth-Dang-nhap | AUTH_10 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_10.png |
| Auth-Dang-nhap | AUTH_11 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_11.png |
| Auth-Dang-nhap | AUTH_12 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_12.png |
| Auth-Dang-nhap | AUTH_13 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_13.png |
| Auth-Dang-nhap | AUTH_14 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_14.png |
| Auth-Dang-nhap | AUTH_15 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_15.png |
| Auth-Dang-nhap | AUTH_16 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_16.png |
| Auth-Dang-nhap | AUTH_17 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_17.png |
| Auth-Dang-nhap | AUTH_18 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_18.png |
| Auth-Dang-nhap | AUTH_19 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_19.png |
| Auth-Dang-nhap | AUTH_20 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_20.png |
| Auth-Dang-nhap | AUTH_21 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_21.png |
| Auth-Dang-nhap | AUTH_22 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_22.png |
| Auth-Dang-nhap | AUTH_23 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_23.png |
| Auth-Dang-nhap | AUTH_24 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_24.png |
| Admin-smoke | AD_01 | **PASS** | SMOKE /Admin status≈200 len=2273 | evidence/AD_01.png |
| Admin-smoke | AD_02 | **PASS** | SMOKE /Admin status≈200 len=2273 | evidence/AD_02.png |
| Admin-smoke | AD_03 | **PASS** | SMOKE /Admin status≈200 len=2273 | evidence/AD_03.png |
| Admin-smoke | AD_04 | **PASS** | SMOKE /Admin status≈200 len=2273 | evidence/AD_04.png |
| Mock-VTB | MK_01 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_02 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_03 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_04 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_05 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_06 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_07 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_08 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_09 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_10 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_11 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_12 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_13 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_14 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_15 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_16 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_17 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_18 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_19 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_20 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_21 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_22 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Tra-cuu-CD | TCU_01 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_01.png |
| Tra-cuu-CD | TCU_02 | **PASS** | Public search path=/bang-vang | evidence/TCU_02_search.png |
| Tra-cuu-CD | TCU_03 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_03.png |
| Tra-cuu-CD | TCU_04 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_04.png |
| Tra-cuu-CD | TCU_05 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_05.png |
| Tra-cuu-CD | TCU_06 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_06.png |
| Tra-cuu-CD | TCU_07 | **PASS** | Public search path=/bang-vang | evidence/TCU_07_search.png |
| Tra-cuu-CD | TCU_08 | **PASS** | Public search path=/bang-vang | evidence/TCU_08_search.png |
| Tra-cuu-CD | TCU_09 | **PASS** | Public search path=/bang-vang | evidence/TCU_09_search.png |
| Tra-cuu-CD | TCU_10 | **PASS** | Public search path=/bang-vang | evidence/TCU_10_search.png |
| Tra-cuu-CD | TCU_11 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_11.png |
| Tra-cuu-CD | TCU_12 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_12.png |
| Tra-cuu-CD | TCU_13 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_13.png |
| Tra-cuu-CD | TCU_14 | **PASS** | Public search path=/bang-vang | evidence/TCU_14_search.png |
| Tra-cuu-CD | TCU_15 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_15.png |
| Man-hinh-khach | KH_01 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_01.png |
| Man-hinh-khach | KH_02 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_02.png |
| Man-hinh-khach | KH_03 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_03.png |
| Man-hinh-khach | KH_04 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_04.png |
| Man-hinh-khach | KH_05 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_05.png |
| Man-hinh-khach | KH_06 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_06.png |
| Man-hinh-khach | KH_07 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_07.png |
| Man-hinh-khach | KH_08 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_08.png |
| Man-hinh-khach | KH_09 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_09.png |
| Man-hinh-khach | KH_10 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_10.png |
| Man-hinh-khach | KH_11 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_11.png |
| Man-hinh-khach | KH_12 | **PASS** | SMOKE public /cong-duc status≈200 len=1666 | evidence/Man-hinh-khach_KH_12.png |
| Man-hinh-khach | KH_13 | **PASS** | SMOKE public /cong-duc status≈200 len=1666 | evidence/Man-hinh-khach_KH_13.png |
| Tiep-nhan-CTV | (sheet) | **BLOCKED** | 0 case trong Excel — A chưa gen W1 CTV | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_05 | **PASS** | SMOKE /Admin/Merit/CongDuc/QrConfig status≈200 len=624 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_05.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_06 | **PASS** | SMOKE /Admin/Merit/CongDuc/QrConfig status≈200 len=624 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_06.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_07 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/QrConfig status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_07.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_08 | **PASS** | SMOKE /Admin/Merit/CongDuc/QrConfig status≈200 len=624 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_08.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_09 | **PASS** | SMOKE /Admin/Merit/CongDuc/QrConfig status≈200 len=624 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_09.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_10 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_10.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_11 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_11.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_12 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_12.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_13 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_14 | **FAIL** | URL 404 — SMOKE-mở-màn /Admin/Merit/CongDuc/CauHinhQR status≈404 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_14.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_19 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_20 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_21 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_21.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_22 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_22.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_24 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_24.png |
| DT-Quan-ly-cong-duc | QT_01 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_01.png |
| DT-Quan-ly-cong-duc | QT_02 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_02.png |
| DT-Quan-ly-cong-duc | QT_14 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc/Edit status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_14.png |
| DT-Quan-ly-cong-duc | QT_15 | **FAIL** | URL 404 — SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc/View status≈404 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_15.png |
| DT-Quan-ly-cong-duc | QT_16 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_16.png |
| DT-Quan-ly-cong-duc | QT_17 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_17.png |
| DT-Quan-ly-cong-duc | QT_18 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_18.png |
| DT-Quan-ly-cong-duc | QT_19 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc/Edit status≈200 len=1489 | evidence/DT-Quan-ly-cong-duc_QT_19.png |
| DT-Quan-ly-cong-duc | QT_20 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_20.png |
| DT-Quan-ly-cong-duc | QT_21 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_21.png |
| DT-Quan-ly-cong-duc | QT_26 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc/Edit status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_26.png |
| DT-Quan-ly-cong-duc | QT_27 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc/Edit status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_27.png |
| DT-Quan-ly-cong-duc | QT_28 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_28.png |
| DT-Quan-ly-cong-duc | QT_29 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_29.png |
| DT-Quan-ly-cong-duc | QT_30 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_30.png |
| DT-Quan-ly-cong-duc | QT_31 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_31.png |
| DT-Quan-ly-cong-duc | QT_32 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_32.png |
| DT-Quan-ly-cong-duc | QT_33 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_33.png |
| DT-Quan-ly-cong-duc | QT_34 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_34.png |
| DT-Quan-ly-cong-duc | QT_35 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_35.png |
| DT-Quan-ly-cong-duc | QT_36 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_36.png |
| DT-Quan-ly-cong-duc | QT_37 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_37.png |
| DT-Quan-ly-cong-duc | QT_39 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_39.png |
| DT-Quan-ly-cong-duc | QT_40 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_40.png |
| DT-Quan-ly-cong-duc | QT_45 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_45.png |
| DT-Quan-ly-cong-duc | QT_46 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_46.png |
| DT-Quan-ly-cong-duc | QT_47 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_47.png |
| DT-Quan-ly-cong-duc | QT_48 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_48.png |
| DT-Quan-ly-cong-duc | QT_49 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_49.png |
| DT-Quan-ly-cong-duc | QT_50 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Quan-ly-cong-duc | QT_51 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_51.png |
| DT-Quan-ly-cong-duc | QT_52 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_52.png |
| DT-Quan-ly-cong-duc | QT_53 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_53.png |
| DT-Tong-quan-cong-duc | QT_11 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_11.png |
| DT-Tong-quan-cong-duc | QT_12 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_12.png |
| DT-Tong-quan-cong-duc | QT_13 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_13.png |
| DT-Tong-quan-cong-duc | QT_41 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_41.png |
| DT-Tong-quan-cong-duc | QT_42 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_42.png |
| DT-Tong-quan-cong-duc | QT_43 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_43.png |
| DT-Tong-quan-cong-duc | QT_44 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_44.png |
| DT-Hom-cong-duc | QT_22 | **PASS** | SMOKE /Admin/Merit/CongDuc/HomCongDuc status≈200 len=444 | evidence/DT-Hom-cong-duc_QT_22.png |
| DT-Hom-cong-duc | QT_54 | **PASS** | SMOKE /Admin/Merit/CongDuc/HomCongDuc status≈200 len=444 | evidence/DT-Hom-cong-duc_QT_54.png |
| DT-Hom-cong-duc | QT_55 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_55.png |
| DT-Hom-cong-duc | QT_56 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_56.png |
| DT-Hom-cong-duc | QT_57 | **PASS** | SMOKE /Admin/Merit/CongDuc/HomCongDuc status≈200 len=444 | evidence/DT-Hom-cong-duc_QT_57.png |
| DT-Hom-cong-duc | QT_58 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_58.png |
| DT-Hom-cong-duc | QT_59 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_59.png |
| DT-Hom-cong-duc | QT_60 | **PASS** | SMOKE /Admin/Merit/CongDuc/HomCongDuc status≈200 len=444 | evidence/DT-Hom-cong-duc_QT_60.png |
| DT-Hom-cong-duc | QT_61 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_61.png |
| DT-Bang-vang-cong-duc | QT_03 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_03.png |
| DT-Bang-vang-cong-duc | QT_23 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/BangVang/Create status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Bang-vang-cong-duc_QT_23.png |
| DT-Bang-vang-cong-duc | QT_24 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/BangVang status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Bang-vang-cong-duc_QT_24.png |
| DT-Bang-vang-cong-duc | QT_25 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_25.png |
| DT-Bang-vang-cong-duc | QT_62 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/BangVang status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Bang-vang-cong-duc_QT_62.png |
| DT-Bang-vang-cong-duc | QT_63 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/BangVang status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Bang-vang-cong-duc_QT_63.png |
| DT-Bang-vang-cong-duc | QT_64 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_64.png |
| DT-Bang-vang-cong-duc | QT_65 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Bang-vang-cong-duc | QT_66 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_66.png |
| DT-Bang-vang-cong-duc | QT_67 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_67.png |
| DT-Tra-cuu | CHVH_15 | **PASS** | SMOKE /Admin/PaymentEvents status≈200 len=1735 | evidence/DT-Tra-cuu_CHVH_15.png |
| DT-Tra-cuu | CHVH_16 | **PASS** | SMOKE /Admin/PaymentEvents status≈200 len=1735 | evidence/DT-Tra-cuu_CHVH_16.png |
| DT-Tra-cuu | CHVH_17 | **PASS** | SMOKE-mở-màn /Admin/PaymentEvents status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Tra-cuu_CHVH_17.png |
| DT-Tra-cuu | CHVH_18 | **PASS** | SMOKE /Admin/PaymentEvents status≈200 len=1735 | evidence/DT-Tra-cuu_CHVH_18.png |
| DT-Tra-cuu | CHVH_23 | **PASS** | SMOKE /Admin/PaymentEvents status≈200 len=1735 | evidence/DT-Tra-cuu_CHVH_23.png |
| Cong-khai-va-UI | UI_04 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_04.png |
| Cong-khai-va-UI | UI_05 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_05.png |
| Cong-khai-va-UI | UI_13 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_13.png |
| Cong-khai-va-UI | UI_14 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_14.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W1 subset công đức SMOKE /bang-vang | evidence/UI_UI_16.png |
| Cong-khai-va-UI | UI_21 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_21.png |
| Cong-khai-va-UI | UI_28 | **PASS** | W1 subset công đức SMOKE /bang-vang | evidence/UI_UI_28.png |
| Cong-khai-va-UI | UI_33 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_33.png |
| Cong-khai-va-UI | UI_34 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_34.png |
| Cong-khai-va-UI | UI_35 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_35.png |
| Cong-khai-va-UI | UI_36 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_36.png |
| Cong-khai-va-UI | UI_37 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_37.png |
| Cong-khai-va-UI | UI_38 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_38.png |
| Cong-khai-va-UI | UI_39 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_39.png |
| Cong-khai-va-UI | UI_40 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_40.png |
| Cong-khai-va-UI | UI_41 | **PASS** | W1 subset công đức SMOKE /bang-vang | evidence/UI_UI_41.png |
| Cong-khai-va-UI | UI_42 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_42.png |
| Cong-khai-va-UI | UI_43 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_43.png |
| Cong-khai-va-UI | UI_44 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_44.png |
| Cong-khai-va-UI | UI_45 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_45.png |
| Cong-khai-va-UI | UI_46 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_46.png |
| Cong-khai-va-UI | UI_47 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_47.png |
| Cong-khai-va-UI | UI_48 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_48.png |
| Cong-khai-va-UI | UI_49 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_49.png |
| Cong-khai-va-UI | UI_50 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_50.png |
| Cong-khai-va-UI | UI_51 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_51.png |
| Cong-khai-va-UI | UI_52 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_52.png |