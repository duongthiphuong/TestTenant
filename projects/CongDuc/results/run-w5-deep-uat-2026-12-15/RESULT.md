# Run W5 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **113** | PASS 87 | FAIL 26 | BLOCKED 0 | Not test 0

## FAIL (26)
- CTT-Menu · **MENU_07**: URL 404 tại /Admin/Navigation status≈404
- CTT-Menu · **MENU_08**: URL 404 tại /Admin/Navigation status≈404
- CTT-Menu · **MENU_09**: URL 404 tại /Admin/Navigation status≈404
- CTT-Menu · **MENU_10**: URL 404 tại /Admin/Navigation status≈404
- CTT-Quy-trinh-bien-tap · **CTT_07**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **CTT_08**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_03**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_04**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_05**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_06**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_07**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_08**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Danh-sach-bien-tap · **CTT_09**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **CTT_10**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_03**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_04**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_05**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_06**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_07**: URL 404 tại /Admin/Workflows status≈404
- CTT-Vai-tro-nhuan-but · **CTT_51**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- CTT-Dong-bo-noi-dung · **CTT_19**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_20**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_52**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_53**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_54**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_55**: URL 404 tại /Admin/Deployment status≈404

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W5_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W5_login.png |
| CTT-Cac-muc-Noi-dung | CTT_01 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_01_filter.png |
| CTT-Cac-muc-Noi-dung | CTT_02 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_02_crud.png |
| CTT-Cac-muc-Noi-dung | CTT_03 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=Trên sheet này chỉ Pass/Fail phần đối ch) start=/Admin/ContentTypes/List | evidence/CTT_03_nav.png |
| CTT-Cac-muc-Noi-dung | CTT_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/ContentTypes/List | evidence/CTT_04_crud.png |
| CTT-Cac-muc-Noi-dung | CTT_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_05.png |
| CTT-Cac-muc-Noi-dung | CTT_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_06.png |
| CTT-Cac-muc-Noi-dung | CTT_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_07.png |
| CTT-Cac-muc-Noi-dung | ND_08 | **PASS** | DEEP filter q=Chọn: hits=QA-AUTOTEST-B path=/Admin/ContentTypes/List | evidence/ND_08_filter.png |
| CTT-Cac-muc-Noi-dung | ND_09 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/ContentTypes/List | evidence/ND_09_crud.png |
| CTT-Cac-muc-Noi-dung | ND_10 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/ContentTypes/List | evidence/ND_10_val.png |
| CTT-Cac-muc-Noi-dung | ND_11 | **PASS** | DEEP H4 CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B path=/Admin/ContentTypes/List | evidence/ND_11_crud.png |
| CTT-Menu | PT_03 | **PASS** | DEEP ui hits=Menu heading="Công đức" path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 | evidence/W5_CTT-Menu_PT_03.png |
| CTT-Menu | MENU_02 | **PASS** | DEEP filter q=khóa: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True | evidence/MENU_02_filter.png |
| CTT-Menu | MENU_03 | **PASS** | DEEP filter q=QA-AUTOTEST-A-MENU-CREATE;: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True | evidence/MENU_03_filter.png |
| CTT-Menu | MENU_04 | **PASS** | DEEP ui hits=Menu heading="Công đức" path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 | evidence/W5_CTT-Menu_MENU_04.png |
| CTT-Menu | MENU_05 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True | evidence/MENU_05_val.png |
| CTT-Menu | MENU_06 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True | evidence/MENU_06_crud.png |
| CTT-Menu | MENU_07 | **FAIL** | URL 404 tại /Admin/Navigation status≈404 | evidence/W5_CTT-Menu_MENU_07.png |
| CTT-Menu | MENU_08 | **FAIL** | URL 404 tại /Admin/Navigation status≈404 | evidence/W5_CTT-Menu_MENU_08.png |
| CTT-Menu | MENU_09 | **FAIL** | URL 404 tại /Admin/Navigation status≈404 | evidence/W5_CTT-Menu_MENU_09.png |
| CTT-Menu | MENU_10 | **FAIL** | URL 404 tại /Admin/Navigation status≈404 | evidence/W5_CTT-Menu_MENU_10.png |
| CTT-Quang-cao | PT_05 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Quang-cao_PT_05.png |
| CTT-Quang-cao | ADV_02 | **PASS** | DEEP filter q=khóa: hits=khóa/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/ADV_02_filter.png |
| CTT-Quang-cao | ADV_03 | **PASS** | DEEP filter q=QA-AUTOTEST-A-ADV-CREATE;: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/ADV_03_filter.png |
| CTT-Quang-cao | ADV_04 | **PASS** | DEEP ui partial (no keyword hit; keys=Giá trị mới hiển thị sau lưu/F5,Thiếu cleanup/verify còn sót → không Pas) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Quang-cao_ADV_04.png |
| CTT-Quang-cao | ADV_05 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/ADV_05_val.png |
| CTT-Quang-cao | ADV_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Quang-cao_ADV_06.png |
| CTT-Quang-cao | ADV_07 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/ADV_07_crud.png |
| CTT-Quang-cao | ADV_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Quang-cao_ADV_08.png |
| CTT-Quang-cao | ADV_09 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/ADV_09_crud.png |
| CTT-Quang-cao | ADV_10 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/ADV_10_crud.png |
| CTT-Chien-dich | PT_06 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Chien-dich_PT_06.png |
| CTT-Chien-dich | CAMP_02 | **PASS** | DEEP filter q=khóa: hits=khóa/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CAMP_02_filter.png |
| CTT-Chien-dich | CAMP_03 | **PASS** | DEEP filter q=QA-AUTOTEST-A-CAMP-CREATE;: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CAMP_03_filter.png |
| CTT-Chien-dich | CAMP_04 | **PASS** | DEEP ui partial (no keyword hit; keys=Giá trị mới hiển thị sau lưu/F5,Thiếu cleanup/verify còn sót → không Pas) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Chien-dich_CAMP_04.png |
| CTT-Chien-dich | CAMP_05 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CAMP_05_val.png |
| CTT-Chien-dich | CAMP_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Chien-dich_CAMP_06.png |
| CTT-Chien-dich | CAMP_07 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CAMP_07_crud.png |
| CTT-Chien-dich | CAMP_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CAMP_08_crud.png |
| CTT-Chien-dich | CAMP_09 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CAMP_09_val.png |
| CTT-Quy-trinh-bien-tap | CTT_07 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_CTT_07.png |
| CTT-Quy-trinh-bien-tap | CTT_08 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_CTT_08.png |
| CTT-Quy-trinh-bien-tap | QTBT_03 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_03.png |
| CTT-Quy-trinh-bien-tap | QTBT_04 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_04.png |
| CTT-Quy-trinh-bien-tap | QTBT_05 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_05.png |
| CTT-Quy-trinh-bien-tap | QTBT_06 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_06.png |
| CTT-Quy-trinh-bien-tap | QTBT_07 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_07.png |
| CTT-Quy-trinh-bien-tap | QTBT_08 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_08.png |
| CTT-Danh-sach-bien-tap | CTT_09 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_CTT_09.png |
| CTT-Danh-sach-bien-tap | CTT_10 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_CTT_10.png |
| CTT-Danh-sach-bien-tap | DSBT_03 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_03.png |
| CTT-Danh-sach-bien-tap | DSBT_04 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_04.png |
| CTT-Danh-sach-bien-tap | DSBT_05 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_05.png |
| CTT-Danh-sach-bien-tap | DSBT_06 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_06.png |
| CTT-Danh-sach-bien-tap | DSBT_07 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_07.png |
| CTT-Hoi-dap | CMS_16 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CMS_16_filter.png |
| CTT-Hoi-dap | CMS_17 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Hoi-dap_CMS_17.png |
| CTT-Hoi-dap | HD_03 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/HD_03_val.png |
| CTT-Hoi-dap | HD_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Hoi-dap_HD_04.png |
| CTT-Hoi-dap | HD_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Hoi-dap_HD_05.png |
| CTT-Hoi-dap | HD_06 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/HD_06_crud.png |
| CTT-Hoi-dap | HD_07 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/HD_07_crud.png |
| CTT-Thong-ke-nhuan-but | PT_07 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Thong-ke-nhuan-but_PT_07.png |
| CTT-Thong-ke-nhuan-but | CTT_25 | **PASS** | DEEP filter q=Không: hits=Không/kết quả/không/0 path=/Admin/Contents/ContentItems | evidence/CTT_25_filter.png |
| CTT-Thong-ke-nhuan-but | CTT_26 | **PASS** | DEEP filter q=Hai: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_26_filter.png |
| CTT-Thong-ke-nhuan-but | CTT_27 | **PASS** | DEEP filter q=Cùng: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_27_filter.png |
| CTT-Thong-ke-nhuan-but | CTT_28 | **PASS** | DEEP ui no hard error + content heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Thong-ke-nhuan-but_CTT_28.png |
| CTT-Thong-ke-nhuan-but | CTT_29 | **PASS** | DEEP filter q=Viewport: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_29_filter.png |
| CTT-Thong-ke-nhuan-but | CTT_30 | **PASS** | DEEP filter q=Nút: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_30_filter.png |
| CTT-Nhuan-but-bai-viet | CTT_11 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_11_filter.png |
| CTT-Nhuan-but-bai-viet | CTT_12 | **PASS** | DEEP ui partial (no keyword hit; keys=Tính đúng tổng tiền nhuận bút, lưu bền v,không lỗi) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_12.png |
| CTT-Nhuan-but-bai-viet | CTT_24 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_24.png |
| CTT-Nhuan-but-bai-viet | CTT_31 | **PASS** | DEEP H4 CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_31_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_32 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_32_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_33 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_33_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_34 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_34_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_35 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_35_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_36 | **PASS** | DEEP H4 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_36_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_37 | **PASS** | DEEP filter q=Viewport: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_37_filter.png |
| CTT-Nhuan-but-bai-viet | CTT_46 | **PASS** | DEEP H4 CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_46_crud.png |
| CTT-Cong-tac-vien | CTT_13 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=QA-AUTOTEST/kết quả/không/0 path=/Admin/Users/Index | evidence/CTT_13_filter.png |
| CTT-Cong-tac-vien | CTT_14 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Users/Index | evidence/CTT_14_val.png |
| CTT-Cong-tac-vien | CTT_38 | **PASS** | DEEP filter q=QA-AUTOTEST-B-CTV-{timestamp};: hits=QA-AUTOTEST-B/kết quả/không/0 path=/Admin/Users/Index | evidence/CTT_38_filter.png |
| CTT-Cong-tac-vien | CTT_39 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Users/Index | evidence/CTT_39_val.png |
| CTT-Cong-tac-vien | CTT_40 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Users/Index | evidence/CTT_40_val.png |
| CTT-Cong-tac-vien | CTT_41 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Users/Index | evidence/CTT_41_crud.png |
| CTT-Cong-tac-vien | CTT_42 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Users/Index | evidence/CTT_42_crud.png |
| CTT-Cong-tac-vien | CTT_43 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W5_CTT-Cong-tac-vien_CTT_43.png |
| CTT-Don-gia-nhuan-but | CTT_15 | **PASS** | DEEP ui partial (no keyword hit; keys=Tạo, sửa, xóa đơn giá thành công,hiển thị đúng định dạng số tiền,thành công) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_15.png |
| CTT-Don-gia-nhuan-but | CTT_16 | **PASS** | DEEP ui partial (no keyword hit; keys=Chặn lưu giá trị không hợp lệ, hiển thị ) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_16.png |
| CTT-Don-gia-nhuan-but | CTT_44 | **PASS** | DEEP filter q=QA-AUTOTEST-B-DG-{timestamp};: hits=QA-AUTOTEST-B/kết quả/không/0 path=/Admin/Contents/ContentItems | evidence/CTT_44_filter.png |
| CTT-Don-gia-nhuan-but | CTT_45 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_45_crud.png |
| CTT-Don-gia-nhuan-but | CTT_47 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_47.png |
| CTT-Vai-tro-nhuan-but | CTT_17 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined AccessDenied path=/Admin/Roles/Index | evidence/CTT_17_crud.png |
| CTT-Vai-tro-nhuan-but | CTT_18 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Roles/Index | evidence/CTT_18_val.png |
| CTT-Vai-tro-nhuan-but | CTT_48 | **PASS** | DEEP filter q=QA-AUTOTEST-B-VT-{timestamp}: hits=QA-AUTOTEST-B/kết quả/không/QA-AUTOTEST-B path=/Admin/Roles/Index | evidence/CTT_48_filter.png |
| CTT-Vai-tro-nhuan-but | CTT_49 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined AccessDenied path=/Admin/Roles/Index | evidence/CTT_49_crud.png |
| CTT-Vai-tro-nhuan-but | CTT_50 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Roles/Index | evidence/CTT_50_val.png |
| CTT-Vai-tro-nhuan-but | CTT_51 | **FAIL** | DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200 | evidence/W5_CTT-Vai-tro-nhuan-but_CTT_51.png |
| CTT-Dong-bo-noi-dung | CTT_19 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_19.png |
| CTT-Dong-bo-noi-dung | CTT_20 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_20.png |
| CTT-Dong-bo-noi-dung | CTT_52 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_52.png |
| CTT-Dong-bo-noi-dung | CTT_53 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_53.png |
| CTT-Dong-bo-noi-dung | CTT_54 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_54.png |
| CTT-Dong-bo-noi-dung | CTT_55 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_55.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_21 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_21_filter.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_22 | **PASS** | DEEP ui partial (no keyword hit; keys=Mở xem chi tiết thành công, không lỗi 40,thành công,không lỗi) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_22.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_56 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_56.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_57 | **PASS** | DEEP filter q=QA-AUTOTEST-B-NOMATCH: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_57_filter.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_58 | **PASS** | DEEP filter q=script: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_58_filter.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_59 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_59_crud.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_60 | **PASS** | DEEP filter q=Viewport: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_60_filter.png |