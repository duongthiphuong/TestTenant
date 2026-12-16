# CongDuc — tổng hợp kết quả ALL (2026-12-16)

- **Base:** `https://congduclangson.ddns.net/denkycung` · **Acc:** `host_admin`
- **Runs gộp:** 16 · raw 2001 → **unique 1042**
- **PASS** 928 | **FAIL** 58 | **BLOCKED** 1 | **Not test** 55
- **Excel chính:** `testcases/testcase_CongDuc.xlsx` (cột kết quả + Report)
- **Excel rollup:** `testcases/CongDuc_ALL_RESULTS_ROLLUP_2026-12-16.xlsx`

## Theo run
| Run | Rows | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|---:|
| run-w1-uat-2026-12-15 | 185 | 163 | 9 | 1 |
| run-w2-uat-2026-12-15 | 108 | 78 | 14 | 0 |
| run-w3-w7-uat-2026-12-15 | 637 | 478 | 98 | 0 |
| run-w1-deep-uat-2026-12-15 | 185 | 178 | 6 | 1 |
| run-w2-deep-uat-2026-12-15 | 108 | 105 | 2 | 0 |
| run-w3-deep-uat-2026-12-15 | 87 | 79 | 0 | 0 |
| run-w4-deep-uat-2026-12-15 | 172 | 158 | 14 | 0 |
| run-w5-deep-uat-2026-12-15 | 113 | 87 | 26 | 0 |
| run-w6-deep-uat-2026-12-15 | 143 | 131 | 4 | 0 |
| run-w7-deep-uat-2026-12-15 | 126 | 82 | 6 | 0 |
| run-deep-p0-smoke-2026-12-16 | 26 | 19 | 7 | 0 |
| run-deep-p0-continue-2026-12-16 | 35 | 29 | 6 | 0 |
| run-deep-p0-supplement-2026-12-16 | 12 | 12 | 0 | 0 |
| run-deep-p1-2026-12-16 | 43 | 43 | 0 | 0 |
| run-deep-p2-2026-12-16 | 12 | 12 | 0 | 0 |
| run-hard-mutate-p0-2026-12-16 | 9 | 8 | 0 | 1 |

## FAIL unique (58)
- Auth-Dang-nhap · **AUTH_01** [run-w1-deep-uat-2026-12-15]: DEEP login → https://congduc-qc.qchub.vn/Login?returnurl=%2FAdmin
- Auth-Dang-nhap · **AUTH_06** [run-w1-deep-uat-2026-12-15]: DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin
- Auth-Dang-nhap · **AUTH_07** [run-w1-deep-uat-2026-12-15]: DEEP auth session hits=đăng nhập/Công đức url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin
- Auth-Dang-nhap · **AUTH_08** [run-w1-deep-uat-2026-12-15]: DEEP logout url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard afterLoginCheck=false
- Cong-khai-va-UI · **UI_62** [run-w4-deep-uat-2026-12-15]: W4 UI — DEEP validation opened=false hasValMsg=false path=/lien-he
- Cong-thong-tin · **CT_83** [run-w4-deep-uat-2026-12-15]: DEEP validation opened=false hasValMsg=false path=/lien-he
- CTT-Danh-sach-bien-tap · **CTT_09** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **CTT_10** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_03** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_04** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_05** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_06** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_07** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows status≈404
- CTT-Dong-bo-noi-dung · **CTT_19** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_20** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_52** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_53** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_54** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_55** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Deployment status≈404
- CTT-Email-bi-chan · **EMAIL_02** [run-w4-deep-uat-2026-12-15]: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_03** [run-w4-deep-uat-2026-12-15]: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_04** [run-w4-deep-uat-2026-12-15]: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_05** [run-w4-deep-uat-2026-12-15]: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_06** [run-w4-deep-uat-2026-12-15]: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_07** [run-w4-deep-uat-2026-12-15]: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-LS-hoat-dong · **AUDIT_02** [run-w7-deep-uat-2026-12-15]: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_03** [run-w7-deep-uat-2026-12-15]: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_04** [run-w7-deep-uat-2026-12-15]: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_05** [run-w7-deep-uat-2026-12-15]: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_06** [run-w7-deep-uat-2026-12-15]: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **HTCD_11** [run-w7-deep-uat-2026-12-15]: URL 404 tại /Admin/AuditTrail status≈200
- CTT-Menu · **MENU_07** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Navigation status≈404
- CTT-Menu · **MENU_08** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Navigation status≈404
- CTT-Menu · **MENU_09** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Navigation status≈404
- CTT-Menu · **MENU_10** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Navigation status≈404
- CTT-Quy-trinh-bien-tap · **CTT_07** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **CTT_08** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_03** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_04** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_05** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_06** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_07** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_08** [run-w5-deep-uat-2026-12-15]: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Tin-tuc · **CMS_01** [run-w4-deep-uat-2026-12-15]: Bị đá Login khi mở /Admin/TinTuc
- CTT-Vai-tro-nhuan-but · **CTT_51** [run-w5-deep-uat-2026-12-15]: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- CTT-Vai-tro · **PT_10** [run-w6-deep-uat-2026-12-15]: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- DT-Cau-hinh-QR-Thanh-toan · **CHVH_05** [run-w1-deep-uat-2026-12-15]: Bị đá Login khi mở /Admin/Merit/CongDuc/QrConfig
- DT-Quan-ly-chi · **TCQ_15** [run-w2-deep-uat-2026-12-15]: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Chi/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Chi
- DT-Quan-ly-thu · **TCQ_08** [run-w2-deep-uat-2026-12-15]: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Thu
- DT-Tra-cuu · **CHVH_15** [run-w1-deep-uat-2026-12-15]: Bị đá Login khi mở /Admin/PaymentEvents
- Phan-quyen-Va-Audit · **PQA_03** [run-w6-deep-uat-2026-12-15]: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- Phan-quyen-Va-Audit · **PQA_36** [run-w6-deep-uat-2026-12-15]: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Users/Index
- Phan-quyen-Va-Audit · **PQA_50** [run-w6-deep-uat-2026-12-15]: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- Tin-tuc · **TN_10** [run-w4-deep-uat-2026-12-15]: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_11** [run-w4-deep-uat-2026-12-15]: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_12** [run-w4-deep-uat-2026-12-15]: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_14** [run-w4-deep-uat-2026-12-15]: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_15** [run-w4-deep-uat-2026-12-15]: DEEP validation opened=false hasValMsg=false path=/tin-tuc


## Hard mutate P0
- **LOGIN** PASS: logged in as admin
- **TN_CTV_45** PASS: saveOk=true; listHit=true; marker=QA-AUTOTEST-D-TN_CTV_45-97734406
- **QT_57** PASS: via=iframe:nkycung/Admin/Merit/CongDuc/CongDuc/Edit; steps=DonorName,Amount; readBack=QA-AUTOTEST-D-QT_57-97781826; save
- **TCQ_75** PASS: via=iframe:t/denkycung/Admin/Merit/CongDuc/Thu/Edit; steps=Name,Amount; readBack=QA-AUTOTEST-D-TCQ_75-97807991; saveOk=t
- **TCQ_82** PASS: via=iframe:t/denkycung/Admin/Merit/CongDuc/Chi/Edit; steps=Name,Amount; readBack=QA-AUTOTEST-D-TCQ_82-97834172; saveOk=t
- **DTN_19** PASS: via=iframe:ng/Admin/Merit/CongDuc/DiemTiepNhan/Edit; steps=Name; readBack=QA-AUTOTEST-D-DTN_19-97860264; saveOk=true; li
- **LHV_01** PASS: via=iframe:nkycung/Admin/Merit/CongDuc/HienVat/Edit; steps=Name; readBack=QA-AUTOTEST-D-LHV_01-97904135; saveOk=true; li
- **TKN_01** PASS: via=create-url; steps=FundName,AccountNo; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-TKN_01-97975967
- **CD_33** BLOCKED: Public /cong-duc tạo QR cần CAPTCHA tay