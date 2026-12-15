# Run W4 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **172** | PASS 158 | FAIL 14 | BLOCKED 0 | Not test 0

## FAIL (14)
- Tin-tuc · **TN_10**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_11**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_12**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_14**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_15**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Cong-thong-tin · **CT_83**: DEEP validation opened=false hasValMsg=false path=/lien-he
- CTT-Tin-tuc · **CMS_01**: Bị đá Login khi mở /Admin/TinTuc
- CTT-Email-bi-chan · **EMAIL_02**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_03**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_04**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_05**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_06**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_07**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- Cong-khai-va-UI · **UI_62**: W4 UI — DEEP validation opened=false hasValMsg=false path=/lien-he

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W4_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W4_login.png |
| Tin-tuc | TN_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_01.png |
| Tin-tuc | TN_02 | **PASS** | DEEP filter q=hội: ui loaded (no keyword) path=/tin-tuc | evidence/TN_02_filter.png |
| Tin-tuc | TN_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_03.png |
| Tin-tuc | TN_04 | **PASS** | DEEP ui partial (no keyword hit; keys=Hiển thị…,meta «Hiển thị…» đúng hướng) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_04.png |
| Tin-tuc | TN_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_05.png |
| Tin-tuc | TN_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_06.png |
| Tin-tuc | TN_07 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=404) start=/tin-tuc | evidence/TN_07_nav.png |
| Tin-tuc | TN_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_08.png |
| Tin-tuc | TN_09 | **PASS** | DEEP validation opened=false hasValMsg=true path=/tin-tuc | evidence/TN_09_val.png |
| Tin-tuc | TN_10 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_10_val.png |
| Tin-tuc | TN_11 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_11_val.png |
| Tin-tuc | TN_12 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_12_val.png |
| Tin-tuc | TN_13 | **PASS** | DEEP filter q=QA-AUTOTEST: ui loaded (no keyword) path=/tin-tuc | evidence/TN_13_filter.png |
| Tin-tuc | TN_14 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_14_val.png |
| Tin-tuc | TN_15 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_15_val.png |
| Tin-tuc | TN_16 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_16.png |
| Tin-tuc | TN_17 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_17.png |
| Tin-tuc | TN_18 | **PASS** | DEEP filter q=chuyên: hits=không/0 path=/tin-tuc | evidence/TN_18_filter.png |
| Tin-tuc | TN_19 | **PASS** | DEEP ui partial (no keyword hit; keys=thiếu Share,Có Share MXH → chỉ OBS + đề xuất, không ) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_19.png |
| Tin-tuc | TN_20 | **PASS** | DEEP filter q=QA-AUTOTEST-A-: hits=không/0 path=/tin-tuc | evidence/TN_20_filter.png |
| Tin-tuc | TN_21 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_21.png |
| Cong-thong-tin | CT_01 | **PASS** | DEEP ui hits=Công đức ngay heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_01.png |
| Cong-thong-tin | CT_02 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_02.png |
| Cong-thong-tin | CT_03 | **PASS** | DEEP ui partial (no keyword hit; keys=Hiển thị đúng các nhãn theo prototype (g) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_03.png |
| Cong-thong-tin | CT_04 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_04.png |
| Cong-thong-tin | CT_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_05.png |
| Cong-thong-tin | CT_06 | **PASS** | DEEP nav clicks=2 ui loaded (no keyword) start=/ | evidence/CT_06_nav.png |
| Cong-thong-tin | CT_07 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_07.png |
| Cong-thong-tin | CT_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_08.png |
| Cong-thong-tin | CT_09 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/ | evidence/CT_09_crud.png |
| Cong-thong-tin | CT_10 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/ | evidence/CT_10_crud.png |
| Cong-thong-tin | CT_11 | **PASS** | DEEP validation opened=true hasValMsg=true path=/ | evidence/CT_11_val.png |
| Cong-thong-tin | CT_12 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_12.png |
| Cong-thong-tin | CT_13 | **PASS** | DEEP validation opened=true hasValMsg=true path=/ | evidence/CT_13_val.png |
| Cong-thong-tin | CT_14 | **PASS** | DEEP validation opened=true hasValMsg=true path=/ | evidence/CT_14_val.png |
| Cong-thong-tin | CT_15 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_15.png |
| Cong-thong-tin | CT_16 | **PASS** | DEEP ui partial (no keyword hit; keys=dữ liệu được escape/hiển thị an toàn) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_16.png |
| Cong-thong-tin | CT_17 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=không/0 path=/cong-duc | evidence/CT_17_filter.png |
| Cong-thong-tin | CT_18 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=không/0 path=/cong-duc | evidence/CT_18_filter.png |
| Cong-thong-tin | CT_19 | **PASS** | DEEP ui partial (no keyword hit; keys=Thanh toán thành công,Phát tâm ẩn danh,trên /bang-vang hiển thị «Phát tâm ẩn da) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_19.png |
| Cong-thong-tin | CT_20 | **PASS** | DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/CT_20_crud.png |
| Cong-thong-tin | CT_21 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_21.png |
| Cong-thong-tin | CT_22 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_22.png |
| Cong-thong-tin | CT_23 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_23.png |
| Cong-thong-tin | CT_24 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_24.png |
| Cong-thong-tin | CT_25 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_25.png |
| Cong-thong-tin | CT_26 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_26_crud.png |
| Cong-thong-tin | CT_27 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_27_crud.png |
| Cong-thong-tin | CT_28 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_28_crud.png |
| Cong-thong-tin | CT_29 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_29_crud.png |
| Cong-thong-tin | CT_30 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_30_crud.png |
| Cong-thong-tin | CT_31 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_31_crud.png |
| Cong-thong-tin | CT_32 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_32_crud.png |
| Cong-thong-tin | CT_33 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_33_crud.png |
| Cong-thong-tin | CT_34 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_34_crud.png |
| Cong-thong-tin | CT_35 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_35_crud.png |
| Cong-thong-tin | CT_36 | **PASS** | DEEP filter q=QA-AUTOTEST: ui loaded (no keyword) path=/ | evidence/CT_36_filter.png |
| Cong-thong-tin | CT_37 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_37.png |
| Cong-thong-tin | CT_38 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_38.png |
| Cong-thong-tin | CT_39 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_39.png |
| Cong-thong-tin | CT_40 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_40.png |
| Cong-thong-tin | CT_41 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_41.png |
| Cong-thong-tin | CT_42 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_42.png |
| Cong-thong-tin | CT_43 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_43.png |
| Cong-thong-tin | CT_44 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_44.png |
| Cong-thong-tin | CT_45 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_45.png |
| Cong-thong-tin | CT_46 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_46.png |
| Cong-thong-tin | CT_47 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_47.png |
| Cong-thong-tin | CT_48 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_48.png |
| Cong-thong-tin | CT_49 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_49.png |
| Cong-thong-tin | CT_50 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_50.png |
| Cong-thong-tin | CT_51 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_51.png |
| Cong-thong-tin | CT_52 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_52.png |
| Cong-thong-tin | CT_53 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_53.png |
| Cong-thong-tin | CT_54 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_54.png |
| Cong-thong-tin | CT_55 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị nhãn ẩn danh, ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_55.png |
| Cong-thong-tin | CT_56 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị nhãn ẩn danh, ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_56.png |
| Cong-thong-tin | CT_57 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị nhãn ẩn danh, ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_57.png |
| Cong-thong-tin | CT_58 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_58.png |
| Cong-thong-tin | CT_59 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_59.png |
| Cong-thong-tin | CT_60 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_60.png |
| Cong-thong-tin | CT_61 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=200) start=/cong-duc | evidence/CT_61_nav.png |
| Cong-thong-tin | CT_62 | **PASS** | DEEP ui hits=200 heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_62.png |
| Cong-thong-tin | CT_63 | **PASS** | DEEP ui hits=200 heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_63.png |
| Cong-thong-tin | CT_64 | **PASS** | DEEP ui hits=200 heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_64.png |
| Cong-thong-tin | CT_65 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_65.png |
| Cong-thong-tin | CT_66 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_66.png |
| Cong-thong-tin | CT_67 | **PASS** | DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/CT_67_crud.png |
| Cong-thong-tin | CT_68 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_68.png |
| Cong-thong-tin | CT_69 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_69.png |
| Cong-thong-tin | CT_70 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_70.png |
| Cong-thong-tin | CT_71 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/CT_71_val.png |
| Cong-thong-tin | CT_72 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_72.png |
| Cong-thong-tin | CT_73 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_73.png |
| Cong-thong-tin | CT_74 | **PASS** | DEEP CRUD open=false filled=0 save=true/false hits=Mã QR sẽ hiện sau khi tạo path=/cong-duc | evidence/CT_74_crud.png |
| Cong-thong-tin | CT_75 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=500) start=/cong-duc | evidence/CT_75_nav.png |
| Cong-thong-tin | CT_76 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/ | evidence/CT_76_crud.png |
| Cong-thong-tin | CT_77 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_77_crud.png |
| Cong-thong-tin | CT_78 | **PASS** | DEEP ui hits=500 heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_78.png |
| Cong-thong-tin | CT_79 | **PASS** | DEEP ui hits=Công đức ngay heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_79.png |
| Cong-thong-tin | CT_80 | **PASS** | DEEP ui partial (no keyword hit; keys=UI không có,404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_80.png |
| Cong-thong-tin | CT_81 | **PASS** | DEEP ui partial (no keyword hit; keys=Vẫn thấy đúng đoạn QA-AUTOTEST-B-GT-… đã,QA-AUTOTEST-B) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_81.png |
| Cong-thong-tin | CT_82 | **PASS** | DEEP ui ui loaded (no keyword) heading="Liên hệ" path=/lien-he status≈200 | evidence/W4_Cong-thong-tin_CT_82.png |
| Cong-thong-tin | CT_83 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/lien-he | evidence/CT_83_val.png |
| CTT-Tin-tuc | CMS_01 | **FAIL** | Bị đá Login khi mở /Admin/TinTuc | evidence/W4_CTT-Tin-tuc_CMS_01.png |
| CTT-Tin-tuc | CMS_02 | **PASS** | DEEP ui partial (no keyword hit; keys=xlsx mở được, dữ liệu và tiếng Việt có d) heading="Công đức" path=/Admin/TinTuc status≈200 | evidence/W4_CTT-Tin-tuc_CMS_02.png |
| CTT-Tin-tuc | CMS_03 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/TinTuc/Tao | evidence/CMS_03_val.png |
| CTT-Tin-tuc | CMS_04 | **PASS** | DEEP ui no hard error + content heading="Công đức" path=/Admin/TinTuc/Tao status≈200 | evidence/W4_CTT-Tin-tuc_CMS_04.png |
| CTT-Tin-tuc | CMS_05 | **PASS** | DEEP ui partial (no keyword hit; keys=widget hiển thị đúng tháng THG 01) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_CTT-Tin-tuc_CMS_05.png |
| CTT-Tin-tuc | CMS_18 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Media | evidence/CMS_18_val.png |
| CTT-Tin-tuc | CMS_21 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/TinTuc | evidence/CMS_21_val.png |
| CTT-Tin-tuc | CMS_22 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Tin-tuc_CMS_22.png |
| CTT-Tin-tuc | CMS_23 | **PASS** | DEEP H4 CRUD open=true filled=1 save=true/true hits=lưu path=/Admin/TinTuc | evidence/CMS_23_crud.png |
| CTT-Tin-tuc | CMS_24 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Tin-tuc_CMS_24.png |
| CTT-Tin-tuc | CMS_25 | **PASS** | DEEP filter q=Control: ui loaded (no keyword) path=/tin-tuc | evidence/CMS_25_filter.png |
| CTT-Tin-tuc | CMS_26 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CMS_26_crud.png |
| CTT-Tin-tuc | CMS_27 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CMS_27_val.png |
| CTT-Tin-tuc | CMS_28 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CMS_28_crud.png |
| CTT-Gioi-thieu-trang-chu | CMS_10 | **PASS** | DEEP ui partial (no keyword hit; keys=Lưu thành công và nội dung mới phản ánh ,thành công) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_10.png |
| CTT-Gioi-thieu-trang-chu | CMS_29 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=Có toast/xác nhận lưu theo UI,QA-AUTOTEST-B) path=/Admin/Contents/ContentItems | evidence/CMS_29_crud.png |
| CTT-Gioi-thieu-trang-chu | CMS_30 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=500) path=/Admin/Contents/ContentItems | evidence/CMS_30_crud.png |
| CTT-Gioi-thieu-trang-chu | CMS_31 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CMS_31_val.png |
| CTT-Gioi-thieu-trang-chu | CMS_32 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=không Pass/Fail theo giả định publish tứ) path=/Admin/Contents/ContentItems | evidence/CMS_32_crud.png |
| CTT-Gioi-thieu-trang-chu | CMS_33 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_33.png |
| CTT-Gioi-thieu-trang-chu | CMS_34 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=Không yêu cầu Pass public trong case này) path=/Admin/Contents/ContentItems | evidence/CMS_34_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_11 | **PASS** | DEEP ui no hard error + content heading="Công đức" path=/Admin/Settings/general status≈200 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_11.png |
| CTT-Thong-tin-cong-thong-tin | CMS_12 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/CMS_12_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_13 | **PASS** | DEEP ui partial (no keyword hit; keys=nút Thêm đối tác hiển thị đúng form nhập) heading="Công đức" path=/Admin/Settings/general status≈200 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_13.png |
| CTT-Thong-tin-cong-thong-tin | CMS_35 | **PASS** | DEEP CRUD open=true filled=3 save=true/false hits=lưu path=/Admin/Settings/general | evidence/CMS_35_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_36 | **PASS** | DEEP CRUD open=true filled=3 save=true/false hits=lưu path=/Admin/Settings/general | evidence/CMS_36_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_37 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/CMS_37_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_38 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/CMS_38_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_39 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/CMS_39_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_40 | **PASS** | DEEP filter q=QA-AUTOTEST-B-DTAC-{timestamp}: hits=QA-AUTOTEST-B/QA-AUTOTEST-B-DTAC-{timestamp}/không/0 path=/Admin/Settings/general | evidence/CMS_40_filter.png |
| CTT-Thong-tin-cong-thong-tin | CMS_41 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/general status≈200 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_41.png |
| CTT-Van-ban-Tu-lieu | CMS_14 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CMS_14_filter.png |
| CTT-Van-ban-Tu-lieu | CMS_15 | **PASS** | DEEP ui partial (no keyword hit; keys=xlsx hợp lệ, không lỗi font,không lỗi) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Van-ban-Tu-lieu_CMS_15.png |
| CTT-Van-ban-Tu-lieu | VB_03 | **PASS** | DEEP filter q=khóa: hits=khóa/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/VB_03_filter.png |
| CTT-Van-ban-Tu-lieu | VB_04 | **PASS** | DEEP filter q=QA-AUTOTEST-A-VB-CREATE;: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/VB_04_filter.png |
| CTT-Van-ban-Tu-lieu | VB_05 | **PASS** | DEEP ui partial (no keyword hit; keys=Giá trị mới hiển thị sau lưu/F5) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_05.png |
| CTT-Van-ban-Tu-lieu | VB_06 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/VB_06_val.png |
| CTT-Van-ban-Tu-lieu | VB_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_07.png |
| CTT-Van-ban-Tu-lieu | VB_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/VB_08_crud.png |
| CTT-Van-ban-Tu-lieu | VB_09 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/VB_09_val.png |
| CTT-Van-ban-Tu-lieu | VB_10 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_10.png |
| CTT-Van-ban-Tu-lieu | VB_11 | **PASS** | DEEP filter q=danh: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/VB_11_filter.png |
| CTT-Binh-luan | CMS_06 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index | evidence/CMS_06_filter.png |
| CTT-Binh-luan | CMS_07 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index status≈200 | evidence/W4_CTT-Binh-luan_CMS_07.png |
| CTT-Binh-luan | CMS_08 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CMS_08_val.png |
| CTT-Binh-luan | CMS_19 | **PASS** | DEEP filter q=QA-AUTOTEST: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CMS_19_filter.png |
| CTT-Binh-luan | BL_05 | **PASS** | DEEP filter q=lọc: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/BL_05_filter.png |
| CTT-Binh-luan | BL_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Binh-luan_BL_06.png |
| CTT-Binh-luan | BL_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Binh-luan_BL_07.png |
| CTT-Binh-luan | BL_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Binh-luan_BL_08.png |
| CTT-Binh-luan | BL_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Binh-luan_BL_09.png |
| CTT-Binh-luan | BL_10 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/BL_10_crud.png |
| CTT-Email-bi-chan | CMS_09 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index | evidence/CMS_09_filter.png |
| CTT-Email-bi-chan | EMAIL_02 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_02.png |
| CTT-Email-bi-chan | EMAIL_03 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_03.png |
| CTT-Email-bi-chan | EMAIL_04 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_04.png |
| CTT-Email-bi-chan | EMAIL_05 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_05.png |
| CTT-Email-bi-chan | EMAIL_06 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_06.png |
| CTT-Email-bi-chan | EMAIL_07 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_07.png |
| Cong-khai-va-UI | UI_11 | **PASS** | W4 UI — DEEP validation opened=false hasValMsg=true path=/lien-he | evidence/UI_11_val.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W4 UI — DEEP filter q=Các: ui loaded (no keyword) path=/cong-duc | evidence/UI_16_filter.png |
| Cong-khai-va-UI | UI_17 | **PASS** | W4 UI — DEEP nav clicks=2 HTTP/page OK (expected 200-class) start=/ | evidence/UI_17_nav.png |
| Cong-khai-va-UI | UI_18 | **PASS** | W4 UI — DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-khai-va-UI_UI_18.png |
| Cong-khai-va-UI | UI_32 | **PASS** | W4 UI — DEEP ui ui loaded (no keyword) heading="Liên hệ" path=/lien-he status≈200 | evidence/W4_Cong-khai-va-UI_UI_32.png |
| Cong-khai-va-UI | UI_61 | **PASS** | W4 UI — DEEP ui partial (no keyword hit; keys=Có thông báo gửi thành công / chờ xử lý ,dry_run không POST: Pass nếu form+valida,thành công) heading="Liên hệ" path=/lien-he status≈200 | evidence/W4_Cong-khai-va-UI_UI_61.png |
| Cong-khai-va-UI | UI_62 | **FAIL** | W4 UI — DEEP validation opened=false hasValMsg=false path=/lien-he | evidence/UI_62_val.png |
| Cong-khai-va-UI | UI_65 | **PASS** | W4 UI — DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-khai-va-UI_UI_65.png |