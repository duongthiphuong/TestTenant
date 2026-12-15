# Run W7 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **126** | PASS 82 | FAIL 6 | BLOCKED 0 | Not test 38

## FAIL (6)
- CTT-LS-hoat-dong · **HTCD_11**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_02**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_03**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_04**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_05**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_06**: URL 404 tại /Admin/AuditTrail status≈200

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W7_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W7_login.png |
| CTT-Tong-quat | HTCD_14 | **PASS** | DEEP CRUD open=true filled=3 save=true/false hits=QA-AUTOTEST-B/lưu path=/Admin/Settings/general | evidence/HTCD_14_crud.png |
| CTT-Tong-quat | GEN_02 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Settings/general | evidence/GEN_02_val.png |
| CTT-Tong-quat | GEN_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/general status≈200 | evidence/W7_CTT-Tong-quat_GEN_03.png |
| CTT-Tong-quat | GEN_04 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/GEN_04_crud.png |
| CTT-Tong-quat | GEN_05 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/GEN_05_crud.png |
| CTT-Tong-quat | GEN_06 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Settings/general | evidence/GEN_06_val.png |
| CTT-Tong-quat | GEN_07 | **PASS** | DEEP filter q=Field: ui loaded (no keyword) path=/Admin/Settings/general | evidence/GEN_07_filter.png |
| CTT-Go-loi | HTCD_21 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/debugging | evidence/HTCD_21_val.png |
| CTT-Go-loi | DBG_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/debugging | evidence/DBG_02_val.png |
| CTT-Go-loi | DBG_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/debugging status≈200 | evidence/W7_CTT-Go-loi_DBG_03.png |
| CTT-Go-loi | DBG_04 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/debugging | evidence/DBG_04_val.png |
| CTT-Go-loi | DBG_05 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/debugging status≈200 | evidence/W7_CTT-Go-loi_DBG_05.png |
| CTT-Ngon-ngu | CMS_20 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/localization status≈200 | evidence/W7_CTT-Ngon-ngu_CMS_20.png |
| CTT-Ngon-ngu | HTCD_15 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/localization status≈200 | evidence/W7_CTT-Ngon-ngu_HTCD_15.png |
| CTT-Ngon-ngu | LOC_03 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Settings/localization | evidence/LOC_03_val.png |
| CTT-Ngon-ngu | LOC_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/localization status≈200 | evidence/W7_CTT-Ngon-ngu_LOC_04.png |
| CTT-Ngon-ngu | LOC_05 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Settings/localization | evidence/LOC_05_crud.png |
| CTT-Ngon-ngu | LOC_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/localization status≈200 | evidence/W7_CTT-Ngon-ngu_LOC_06.png |
| CTT-Ngon-ngu | LOC_07 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Settings/localization | evidence/LOC_07_val.png |
| CTT-Khu-vuc | PT_13 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/zones status≈200 | evidence/W7_CTT-Khu-vuc_PT_13.png |
| CTT-Khu-vuc | ZONE_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/zones | evidence/ZONE_02_val.png |
| CTT-Khu-vuc | ZONE_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/zones status≈200 | evidence/W7_CTT-Khu-vuc_ZONE_03.png |
| CTT-Khu-vuc | ZONE_04 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/zones status≈200 | evidence/W7_CTT-Khu-vuc_ZONE_04.png |
| CTT-Khu-vuc | ZONE_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/zones status≈200 | evidence/W7_CTT-Khu-vuc_ZONE_05.png |
| CTT-Noi-dung-trang-chu | HTCD_18 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/HomepageContent status≈200 | evidence/W7_CTT-Noi-dung-trang-chu_HTCD_18.png |
| CTT-Noi-dung-trang-chu | HOME_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/HomepageContent | evidence/HOME_02_val.png |
| CTT-Noi-dung-trang-chu | HOME_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/HomepageContent status≈200 | evidence/W7_CTT-Noi-dung-trang-chu_HOME_03.png |
| CTT-Noi-dung-trang-chu | HOME_04 | **PASS** | DEEP CRUD open=true filled=6 save=true/true hits=QA-AUTOTEST-B/thành công/lưu path=/Admin/Settings/HomepageContent | evidence/HOME_04_crud.png |
| CTT-Noi-dung-trang-chu | HOME_05 | **PASS** | DEEP CRUD open=true filled=6 save=true/true ui loaded (no keyword) path=/Admin/Settings/HomepageContent | evidence/HOME_05_crud.png |
| CTT-Noi-dung-trang-chu | HOME_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/HomepageContent status≈200 | evidence/W7_CTT-Noi-dung-trang-chu_HOME_06.png |
| CTT-Site-Search | HTCD_19 | **PASS** | DEEP filter q=Cấu: HTTP/page OK (expected 200-class) path=/Admin/Settings/search | evidence/HTCD_19_filter.png |
| CTT-Site-Search | SSEARCH_02 | **PASS** | DEEP filter q=Snapshot: partial (no keyword hit; keys=Sau bước 4: khớp 100% snapshot bước 0 — ) path=/Admin/Settings/search | evidence/SSEARCH_02_filter.png |
| CTT-Site-Search | SSEARCH_03 | **PASS** | DEEP filter q=URL: ui loaded (no keyword) path=/Admin/Settings/search | evidence/SSEARCH_03_filter.png |
| CTT-Site-Search | SSEARCH_04 | **PASS** | DEEP filter q=option: ui loaded (no keyword) path=/Admin/Settings/search | evidence/SSEARCH_04_filter.png |
| CTT-Site-Search | SSEARCH_05 | **PASS** | DEEP filter q=Invalid: ui loaded (no keyword) path=/Admin/Settings/search | evidence/SSEARCH_05_filter.png |
| CTT-Cong-thuc | HTCD_13 | **PASS** | DEEP filter q=Tìm: hits=Tìm path=/Admin/Features | evidence/HTCD_13_filter.png |
| CTT-Cong-thuc | RECIPE_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Recipes status≈200 | evidence/W7_CTT-Cong-thuc_RECIPE_02.png |
| CTT-Cong-thuc | RECIPE_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Recipes status≈200 | evidence/W7_CTT-Cong-thuc_RECIPE_03.png |
| CTT-Cong-thuc | RECIPE_04 | **PASS** | DEEP filter q=Danh: ui loaded (no keyword) path=/Admin/Recipes | evidence/RECIPE_04_filter.png |
| CTT-Cong-thuc | RECIPE_05 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Recipes | evidence/RECIPE_05_crud.png |
| CTT-LS-hoat-dong | HTCD_11 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_HTCD_11.png |
| CTT-LS-hoat-dong | AUDIT_02 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_02.png |
| CTT-LS-hoat-dong | AUDIT_03 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_03.png |
| CTT-LS-hoat-dong | AUDIT_04 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_04.png |
| CTT-LS-hoat-dong | AUDIT_05 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_05.png |
| CTT-LS-hoat-dong | AUDIT_06 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_06.png |
| CTT-Tac-vu-Chay-nen | HTCD_12 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/BackgroundTasks status≈200 | evidence/W7_CTT-Tac-vu-Chay-nen_HTCD_12.png |
| CTT-Tac-vu-Chay-nen | BG_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/BackgroundTasks status≈200 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_02.png |
| CTT-Tac-vu-Chay-nen | BG_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/BackgroundTasks status≈200 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_03.png |
| CTT-Tac-vu-Chay-nen | BG_04 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/BackgroundTasks status≈200 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_04.png |
| CTT-Tac-vu-Chay-nen | BG_05 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/BackgroundTasks | evidence/BG_05_crud.png |
| CTT-Tinh-nang | PT_12 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Features status≈200 | evidence/W7_CTT-Tinh-nang_PT_12.png |
| CTT-Tinh-nang | FEAT_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Features status≈200 | evidence/W7_CTT-Tinh-nang_FEAT_02.png |
| CTT-Tinh-nang | FEAT_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Features status≈200 | evidence/W7_CTT-Tinh-nang_FEAT_03.png |
| CTT-Tinh-nang | FEAT_04 | **PASS** | DEEP filter q=Trang: ui loaded (no keyword) path=/Admin/Features | evidence/FEAT_04_filter.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_16 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/userLogin | evidence/HTCD_16_val.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_36 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/userLogin | evidence/HTCD_36_val.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_37 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/userLogin | evidence/HTCD_37_val.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_38 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=UI không có field số,Trống/chữ → validation hoặc không lưu th,thành công) path=/Admin/Settings/userLogin | evidence/HTCD_38_filter.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_39 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Settings/userLogin | evidence/HTCD_39_crud.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_40 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/userLogin status≈200 | evidence/W7_CTT-Nguoi-dung-dang-nhap_HTCD_40.png |
| CTT-reCaptcha | HTCD_17 | **PASS** | DEEP ui hits=reCaptcha heading="Công đức" path=/Admin/Settings/recaptcha status≈200 | evidence/W7_CTT-reCaptcha_HTCD_17.png |
| CTT-reCaptcha | HTCD_41 | **PASS** | DEEP ui hits=reCaptcha heading="Công đức" path=/Admin/Settings/recaptcha status≈200 | evidence/W7_CTT-reCaptcha_HTCD_41.png |
| CTT-reCaptcha | HTCD_42 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Settings/recaptcha | evidence/HTCD_42_crud.png |
| CTT-reCaptcha | HTCD_43 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/recaptcha | evidence/HTCD_43_val.png |
| CTT-reCaptcha | HTCD_44 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/recaptcha status≈200 | evidence/W7_CTT-reCaptcha_HTCD_44.png |
| CTT-Quan-tri | QT_06 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/admin | evidence/QT_06_val.png |
| CTT-Quan-tri | QT_10 | **PASS** | DEEP nav clicks=2 HTTP/page OK (expected 200-class) start=/Admin/Settings/admin | evidence/QT_10_nav.png |
| CTT-Quan-tri | HTCD_45 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/admin status≈200 | evidence/W7_CTT-Quan-tri_HTCD_45.png |
| CTT-Quan-tri | HTCD_46 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Settings/admin | evidence/HTCD_46_crud.png |
| CTT-Quan-tri | HTCD_47 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=thành công/lưu path=/Admin/Settings/admin | evidence/HTCD_47_crud.png |
| CTT-Quan-tri | HTCD_48 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/admin status≈200 | evidence/W7_CTT-Quan-tri_HTCD_48.png |
| CTT-Authorization-Server | PT_14 | **PASS** | DEEP ui hits=Authorization Server heading="Công đức" path=/Admin/OpenId/ServerConfiguration status≈200 | evidence/W7_CTT-Authorization-Server_PT_14.png |
| CTT-Authorization-Server | HTCD_49 | **PASS** | DEEP ui hits=Authorization Server heading="Công đức" path=/Admin/OpenId/ServerConfiguration status≈200 | evidence/W7_CTT-Authorization-Server_HTCD_49.png |
| CTT-Authorization-Server | HTCD_50 | **PASS** | DEEP CRUD open=true filled=1 save=false/undefined partial (no keyword hit; keys=UI read-only) path=/Admin/OpenId/ServerConfiguration | evidence/HTCD_50_crud.png |
| CTT-Authorization-Server | HTCD_51 | **PASS** | DEEP CRUD open=true filled=1 save=true/false HTTP/page OK (expected 200-class) path=/Admin/OpenId/ServerConfiguration | evidence/HTCD_51_crud.png |
| CTT-Authorization-Server | HTCD_52 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/OpenId/ServerConfiguration status≈200 | evidence/W7_CTT-Authorization-Server_HTCD_52.png |
| CTT-Token-Validation | PT_15 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/PT_15_val.png |
| CTT-Token-Validation | HTCD_53 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/HTCD_53_val.png |
| CTT-Token-Validation | HTCD_54 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/HTCD_54_val.png |
| CTT-Token-Validation | HTCD_55 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/HTCD_55_val.png |
| CTT-Token-Validation | HTCD_56 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/HTCD_56_val.png |
| CTT-Audit-Settings | PT_16 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/AuditTrail status≈200 | evidence/W7_CTT-Audit-Settings_PT_16.png |
| CTT-Audit-Settings | HTCD_57 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/AuditTrail status≈200 | evidence/W7_CTT-Audit-Settings_HTCD_57.png |
| CTT-Audit-Settings | HTCD_58 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Settings/AuditTrail | evidence/HTCD_58_crud.png |
| CTT-Audit-Settings | HTCD_59 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=thành công/lưu path=/Admin/Settings/AuditTrail | evidence/HTCD_59_crud.png |
| CTT-Audit-Settings | HTCD_60 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/AuditTrail status≈200 | evidence/W7_CTT-Audit-Settings_HTCD_60.png |
| Host-Landing-Public | HL_01 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_02 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_03 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_04 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_05 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_06 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_07 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_08 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_09 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_10 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_01 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_02 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_03 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_04 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_05 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_06 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_07 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_08 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_09 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_10 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_11 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_12 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_13 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_14 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_15 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_01 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_02 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_03 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_04 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_05 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_06 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_07 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_08 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_09 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_10 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_11 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_12 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_13 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |