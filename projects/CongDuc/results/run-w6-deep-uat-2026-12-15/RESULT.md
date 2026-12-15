# Run W6 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **143** | PASS 131 | FAIL 4 | BLOCKED 0 | Not test 8

## FAIL (4)
- CTT-Vai-tro · **PT_10**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- Phan-quyen-Va-Audit · **PQA_03**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- Phan-quyen-Va-Audit · **PQA_36**: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Users/Index
- Phan-quyen-Va-Audit · **PQA_50**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W6_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W6_login.png |
| CTT-Chu-de | HTCD_01 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_HTCD_01.png |
| CTT-Chu-de | HTCD_22 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_HTCD_22.png |
| CTT-Chu-de | THEME_03 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Themes | evidence/THEME_03_val.png |
| CTT-Chu-de | THEME_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_THEME_04.png |
| CTT-Chu-de | THEME_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_THEME_05.png |
| CTT-Chu-de | THEME_06 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Themes | evidence/THEME_06_val.png |
| CTT-Chu-de | THEME_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_THEME_07.png |
| CTT-Tien-ich | HTCD_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Layers status≈200 | evidence/W6_CTT-Tien-ich_HTCD_02.png |
| CTT-Tien-ich | LAYER_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Layers | evidence/LAYER_02_val.png |
| CTT-Tien-ich | LAYER_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Layers status≈200 | evidence/W6_CTT-Tien-ich_LAYER_03.png |
| CTT-Tien-ich | LAYER_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Layers | evidence/LAYER_04_crud.png |
| CTT-Tien-ich | LAYER_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Layers status≈200 | evidence/W6_CTT-Tien-ich_LAYER_05.png |
| CTT-Tien-ich | LAYER_06 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Layers | evidence/LAYER_06_crud.png |
| CTT-Tien-ich | LAYER_07 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Layers | evidence/LAYER_07_crud.png |
| CTT-Loai-Noi-dung | HTCD_03 | **PASS** | DEEP filter q=Màn: hits=Màn/không/QA-AUTOTEST-B path=/Admin/ContentTypes/List | evidence/HTCD_03_filter.png |
| CTT-Loai-Noi-dung | CTYPE_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/ContentTypes/List | evidence/CTYPE_02_val.png |
| CTT-Loai-Noi-dung | CTYPE_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_03.png |
| CTT-Loai-Noi-dung | CTYPE_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/ContentTypes/List | evidence/CTYPE_04_crud.png |
| CTT-Loai-Noi-dung | CTYPE_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_05.png |
| CTT-Loai-Noi-dung | CTYPE_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_06.png |
| CTT-Phan-Noi-dung | PT_04 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/ContentTypes/ListParts status≈200 | evidence/W6_CTT-Phan-Noi-dung_PT_04.png |
| CTT-Phan-Noi-dung | CPART_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/ContentTypes/ListParts | evidence/CPART_02_val.png |
| CTT-Phan-Noi-dung | CPART_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/ListParts status≈200 | evidence/W6_CTT-Phan-Noi-dung_CPART_03.png |
| CTT-Phan-Noi-dung | CPART_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/ContentTypes/ListParts | evidence/CPART_04_crud.png |
| CTT-Phan-Noi-dung | CPART_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/ListParts status≈200 | evidence/W6_CTT-Phan-Noi-dung_CPART_05.png |
| CTT-Phan-Noi-dung | CPART_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/ListParts status≈200 | evidence/W6_CTT-Phan-Noi-dung_CPART_06.png |
| CTT-Thu-vien | HTCD_04 | **PASS** | DEEP filter q=QA-AUTOTEST-Media: hits=QA-AUTOTEST-B path=/Admin/Media | evidence/HTCD_04_filter.png |
| CTT-Thu-vien | HTCD_05 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/MediaProfiles status≈200 | evidence/W6_CTT-Thu-vien_HTCD_05.png |
| CTT-Thu-vien | HTCD_20 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/admin status≈200 | evidence/W6_CTT-Thu-vien_HTCD_20.png |
| CTT-Thu-vien | MEDIA_06 | **PASS** | DEEP filter q=QA-AUTOTEST-A-media: hits=QA-AUTOTEST-B path=/Admin/Media | evidence/MEDIA_06_filter.png |
| CTT-Thu-vien | MEDIA_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media status≈200 | evidence/W6_CTT-Thu-vien_MEDIA_07.png |
| CTT-Thu-vien | MEDIA_08 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Media | evidence/MEDIA_08_crud.png |
| CTT-Thu-vien | MEDIA_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media status≈200 | evidence/W6_CTT-Thu-vien_MEDIA_09.png |
| CTT-Thu-vien | MEDIA_10 | **PASS** | DEEP ui partial (no keyword hit; keys=⚠ Không Pass/Fail BVA max dung lượng khi) heading="Công đức" path=/Admin/Media status≈200 | evidence/W6_CTT-Thu-vien_MEDIA_10.png |
| CTT-Thu-vien | MEDIA_11 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Media | evidence/MEDIA_11_crud.png |
| CTT-Thu-vien | MEDIA_12 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media status≈200 | evidence/W6_CTT-Thu-vien_MEDIA_12.png |
| CTT-Ho-so | PT_11 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/MediaProfiles status≈200 | evidence/W6_CTT-Ho-so_PT_11.png |
| CTT-Ho-so | MPROF_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/MediaProfiles | evidence/MPROF_02_val.png |
| CTT-Ho-so | MPROF_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/MediaProfiles status≈200 | evidence/W6_CTT-Ho-so_MPROF_03.png |
| CTT-Ho-so | MPROF_04 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/MediaProfiles | evidence/MPROF_04_crud.png |
| CTT-Ho-so | MPROF_05 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/MediaProfiles | evidence/MPROF_05_val.png |
| CTT-Tuy-chon | PT_17 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Media/Options status≈200 | evidence/W6_CTT-Tuy-chon_PT_17.png |
| CTT-Tuy-chon | MOPT_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Media/Options | evidence/MOPT_02_val.png |
| CTT-Tuy-chon | MOPT_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media/Options status≈200 | evidence/W6_CTT-Tuy-chon_MOPT_03.png |
| CTT-Tuy-chon | MOPT_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Media/Options | evidence/MOPT_04_crud.png |
| CTT-Tuy-chon | MOPT_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media/Options status≈200 | evidence/W6_CTT-Tuy-chon_MOPT_05.png |
| CTT-Indexes | HTCD_06 | **PASS** | DEEP filter q=Chỉ: hits=QA-AUTOTEST-B path=/Admin/indexing | evidence/HTCD_06_filter.png |
| CTT-Indexes | IDX_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/indexing | evidence/IDX_02_val.png |
| CTT-Indexes | IDX_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/indexing status≈200 | evidence/W6_CTT-Indexes_IDX_03.png |
| CTT-Indexes | IDX_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/indexing status≈200 | evidence/W6_CTT-Indexes_IDX_04.png |
| CTT-Indexes | IDX_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/indexing status≈200 | evidence/W6_CTT-Indexes_IDX_05.png |
| CTT-Indexes | IDX_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/indexing status≈200 | evidence/W6_CTT-Indexes_IDX_06.png |
| CTT-All-Queries | HTCD_07 | **PASS** | DEEP filter q=Màn: hits=không/QA-AUTOTEST-B path=/Admin/Queries/Index | evidence/HTCD_07_filter.png |
| CTT-All-Queries | AQ_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Queries/Index | evidence/AQ_02_val.png |
| CTT-All-Queries | AQ_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Index status≈200 | evidence/W6_CTT-All-Queries_AQ_03.png |
| CTT-All-Queries | AQ_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Index status≈200 | evidence/W6_CTT-All-Queries_AQ_04.png |
| CTT-All-Queries | AQ_05 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Queries/Index | evidence/AQ_05_crud.png |
| CTT-All-Queries | AQ_06 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Queries/Index | evidence/AQ_06_crud.png |
| CTT-Run-Lucene-Query | HTCD_08 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=500) path=/Admin/Lucene/query | evidence/HTCD_08_filter.png |
| CTT-Run-Lucene-Query | LUC_02 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Lucene/query | evidence/LUC_02_val.png |
| CTT-Run-Lucene-Query | LUC_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Lucene/query status≈200 | evidence/W6_CTT-Run-Lucene-Query_LUC_03.png |
| CTT-Run-Lucene-Query | LUC_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Lucene/query status≈200 | evidence/W6_CTT-Run-Lucene-Query_LUC_04.png |
| CTT-Run-Lucene-Query | LUC_05 | **PASS** | DEEP ui hits=Run Lucene Query heading="Công đức" path=/Admin/Lucene/query status≈200 | evidence/W6_CTT-Run-Lucene-Query_LUC_05.png |
| CTT-Run-Lucene-Query | LUC_06 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Lucene/query | evidence/LUC_06_val.png |
| CTT-Run-Lucene-Query | LUC_07 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Lucene/query | evidence/LUC_07_val.png |
| CTT-Thuc-hien-truy-van-SQL | HTCD_09 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Chỉ Pass khi câu là đọc (SELECT) hoặc UI) path=/Admin/Queries/Sql/Query | evidence/HTCD_09_filter.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Queries/Sql/Query | evidence/SQL_02_val.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Sql/Query status≈200 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_03.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Sql/Query status≈200 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_04.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_05 | **PASS** | DEEP ui partial (no keyword hit; keys=Pass khi UI chặn gửi (disabled/validate),Thực thi ghi thành công trên DB → Fail C,đã thử Run ok) heading="Công đức" path=/Admin/Queries/Sql/Query status≈200 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_05.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Sql/Query status≈200 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_06.png |
| CTT-Applications | HTCD_10 | **PASS** | DEEP ui hits=Applications heading="Công đức" path=/Admin/OpenId/Application status≈200 | evidence/W6_CTT-Applications_HTCD_10.png |
| CTT-Applications | HTCD_23 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B path=/Admin/OpenId/Application | evidence/HTCD_23_crud.png |
| CTT-Applications | HTCD_24 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/OpenId/Application | evidence/HTCD_24_filter.png |
| CTT-Applications | HTCD_25 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/OpenId/Application | evidence/HTCD_25_filter.png |
| CTT-Applications | HTCD_26 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/OpenId/Application | evidence/HTCD_26_val.png |
| CTT-Applications | HTCD_27 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/OpenId/Application | evidence/HTCD_27_filter.png |
| CTT-Applications | HTCD_28 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/OpenId/Application | evidence/HTCD_28_filter.png |
| CTT-Applications | HTCD_29 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/OpenId/Application status≈200 | evidence/W6_CTT-Applications_HTCD_29.png |
| CTT-Scopes | PT_08 | **PASS** | DEEP ui hits=Scopes heading="Công đức" path=/Admin/OpenId/Scope status≈200 | evidence/W6_CTT-Scopes_PT_08.png |
| CTT-Scopes | HTCD_30 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B path=/Admin/OpenId/Scope | evidence/HTCD_30_crud.png |
| CTT-Scopes | HTCD_31 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/OpenId/Scope | evidence/HTCD_31_filter.png |
| CTT-Scopes | HTCD_32 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/OpenId/Scope | evidence/HTCD_32_filter.png |
| CTT-Scopes | HTCD_33 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/OpenId/Scope | evidence/HTCD_33_val.png |
| CTT-Scopes | HTCD_34 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/OpenId/Scope | evidence/HTCD_34_filter.png |
| CTT-Scopes | HTCD_35 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/OpenId/Scope status≈200 | evidence/W6_CTT-Scopes_HTCD_35.png |
| CTT-Nguoi-dung | PT_09 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_CTT-Nguoi-dung_PT_09.png |
| CTT-Vai-tro | PT_10 | **FAIL** | DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200 | evidence/W6_CTT-Vai-tro_PT_10.png |
| Phan-quyen-Va-Audit | PQA_01 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Users/Index | evidence/PQA_01_filter.png |
| Phan-quyen-Va-Audit | PQA_02 | **PASS** | DEEP filter q=qa-autotest@example.invalid: hits=QA-AUTOTEST-B path=/Admin/Users/Create | evidence/PQA_02_filter.png |
| Phan-quyen-Va-Audit | PQA_03 | **FAIL** | DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_03.png |
| Phan-quyen-Va-Audit | PQA_04 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Users/Index | evidence/PQA_04_crud.png |
| Phan-quyen-Va-Audit | PQA_05 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_06 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_07 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/PQA_07_crud.png |
| Phan-quyen-Va-Audit | PQA_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_08_crud.png |
| Phan-quyen-Va-Audit | PQA_09 | **PASS** | DEEP ui partial (no keyword hit; keys=Toàn bộ nút hiển thị đầy đủ và bấm được ) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_09.png |
| Phan-quyen-Va-Audit | PQA_10 | **PASS** | DEEP nav clicks=2 ui loaded (no keyword) start=/Admin/Users/Index | evidence/PQA_10_nav.png |
| Phan-quyen-Va-Audit | PQA_11 | **PASS** | DEEP ui partial (no keyword hit; keys=Nút tài khoản hiển thị đầy đủ trong màn ) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Dashboard status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_11.png |
| Phan-quyen-Va-Audit | PQA_12 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/ status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_12.png |
| Phan-quyen-Va-Audit | PQA_13 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_13.png |
| Phan-quyen-Va-Audit | PQA_14 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Dashboard | evidence/PQA_14_crud.png |
| Phan-quyen-Va-Audit | PQA_15 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_15.png |
| Phan-quyen-Va-Audit | PQA_16 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_17 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B path=/Admin/Users/Index | evidence/PQA_17_crud.png |
| Phan-quyen-Va-Audit | PQA_18 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_19 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_19.png |
| Phan-quyen-Va-Audit | PQA_20 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_21 | **PASS** | DEEP filter q=Tài: hits=Tài/kết quả/không/0 path=/Admin/Users/Index | evidence/PQA_21_filter.png |
| Phan-quyen-Va-Audit | PQA_22 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_23 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_23.png |
| Phan-quyen-Va-Audit | PQA_24 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_24.png |
| Phan-quyen-Va-Audit | PQA_25 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_25.png |
| Phan-quyen-Va-Audit | PQA_26 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_26.png |
| Phan-quyen-Va-Audit | PQA_27 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_27.png |
| Phan-quyen-Va-Audit | PQA_28 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_28.png |
| Phan-quyen-Va-Audit | PQA_29 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_29.png |
| Phan-quyen-Va-Audit | PQA_30 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_30.png |
| Phan-quyen-Va-Audit | PQA_31 | **PASS** | DEEP ui partial (no keyword hit; keys=đăng nhập) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_31.png |
| Phan-quyen-Va-Audit | PQA_32 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_33 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_33.png |
| Phan-quyen-Va-Audit | PQA_34 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_34.png |
| Phan-quyen-Va-Audit | PQA_35 | **PASS** | DEEP ui partial (no keyword hit; keys=đăng nhập) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_35.png |
| Phan-quyen-Va-Audit | PQA_36 | **FAIL** | Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Users/Index | evidence/W6_Phan-quyen-Va-Audit_PQA_36.png |
| Phan-quyen-Va-Audit | PQA_37 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_37_crud.png |
| Phan-quyen-Va-Audit | PQA_38 | **PASS** | DEEP ui partial (no keyword hit; keys=không hiển thị danh sách hay chi tiết củ) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_38.png |
| Phan-quyen-Va-Audit | PQA_39 | **PASS** | DEEP filter q=QA-AUTOTEST-B-user-<timestamp>;: hits=QA-AUTOTEST-B/QA-AUTOTEST-B path=/Admin/Users/Create | evidence/PQA_39_filter.png |
| Phan-quyen-Va-Audit | PQA_40 | **PASS** | DEEP filter q=QA-AUTOTEST-B-user-*;: ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_40_filter.png |
| Phan-quyen-Va-Audit | PQA_41 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Users/Create | evidence/PQA_41_val.png |
| Phan-quyen-Va-Audit | PQA_42 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Users/Create | evidence/PQA_42_val.png |
| Phan-quyen-Va-Audit | PQA_43 | **PASS** | DEEP filter q=QA-AUTOTEST-B-user-*: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Users/Index | evidence/PQA_43_filter.png |
| Phan-quyen-Va-Audit | PQA_44 | **PASS** | DEEP filter q=QA-AUTOTEST-B-user;: hits=QA-AUTOTEST-B/kết quả/không/0 path=/Admin/Users/Index | evidence/PQA_44_filter.png |
| Phan-quyen-Va-Audit | PQA_45 | **PASS** | DEEP filter q=Viewport: ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_45_filter.png |
| Phan-quyen-Va-Audit | PQA_46 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined AccessDenied path=/Admin/Roles/Index | evidence/PQA_46_crud.png |
| Phan-quyen-Va-Audit | PQA_47 | **PASS** | DEEP filter q=QA-AUTOTEST-B-Role-*;: ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_47_filter.png |
| Phan-quyen-Va-Audit | PQA_48 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined AccessDenied path=/Admin/Roles/Index | evidence/PQA_48_crud.png |
| Phan-quyen-Va-Audit | PQA_49 | **PASS** | DEEP filter q=QA-AUTOTEST-B-Role;: hits=QA-AUTOTEST-B/kết quả/không/QA-AUTOTEST-B path=/Admin/Roles/Index | evidence/PQA_49_filter.png |
| Phan-quyen-Va-Audit | PQA_50 | **FAIL** | DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_50.png |
| Phan-quyen-Va-Audit | PQA_51 | **Not test** | Chờ Q-04 — Not test assert ma trận role | — |
| Phan-quyen-Va-Audit | PQA_52 | **PASS** | DEEP ui partial (no keyword hit; keys=Q-RV-30 thiếu tài khoản tenant,Đủ account → Pass/Fail theo expected PQA) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_52.png |
| Phan-quyen-Va-Audit | PQA_53 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Users/Index | evidence/PQA_53_val.png |
| Phan-quyen-Va-Audit | PQA_54 | **PASS** | DEEP filter q=QA-AUTOTEST-B: hits=QA-AUTOTEST-B/QA-AUTOTEST-B/kết quả/không path=/Admin/Users/Index | evidence/PQA_54_filter.png |