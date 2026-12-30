# Review Jordan — Nửa sau live · 542 TC

- Reviewer: Jordan (QA Lead), agent thứ hai, context sạch
- File reviewed: `projects/ELearning/testcases/live-bo-sung/.draft_live_nua2.json`
- Nguồn: `tc-data/nua2-tt.mjs`, `nua2-so.mjs`, `nua2-portal.mjs`, `gen-nua2.mjs`
- Blueprint: `blueprint_live_mai_20261224.md` (nhánh LMHT…LMPUB)
- Đối chiếu: `review_jordan_live_nua1.md` (QA chọn tất cả; không báo lại lỗi đã sửa trừ khi nửa sau lặp) · `.draft_r97_r99.json` (24 pointer ELR99)
- Total TCs: 542 | Date: 2026-12-30
- Dấu vân tay: Đông Kinh `admin_dongkinh` · Sở `so_admin_A` · bundle `index-B5drEDsc.js` · 24/12/2026
- Phạm vi: chỉ review và báo cáo. Không sửa test case, không sửa blueprint, không xuất Excel.

| Metric | Số lượng |
|--------|---------|
| TC đạt | 480 |
| TC có vấn đề | 62 |
| Critical | 6 |
| Major | 26 |
| Minor | 6 |
| Missing TC | 0 nhánh blueprint thiếu; 4 khoảng trống chờ QA cấp ID (bảng đếm 542 giữ nguyên) |
| Duplicated TC | 2 cặp tên; 2 cặp hành vi tìm không có |

Điểm tổng: **6/10**. ID đủ 542, không lỗ, không trùng 535 ID nửa đầu. 28 sheet ≤31 ký tự, không trùng 19 sheet nửa đầu. Happy path `_01` đứng đầu từng màn. 24 pointer ELR99 khớp ID, form và trường. Tiếng Việt có dấu. BVA chỉ quanh số UI đã ghi (2000 / 120 / 1000 / 500). D-14, Q-EL-109, Q-EL-142, tenant 1 xã được viết đúng Blocked / Not test / không chấm oracle mẫu.

Không flag: 226 case L2 đã nằm trong 535 nửa đầu; UIWCH nền; lane security §19; MIN/MAX spec không ghi; bàn phím combobox / NBSP / NFD; R-97 (đã có ELR97 cho màn nửa sau); viewport đo px theo D-31 giống mẫu nửa đầu QA đã chọn.

## Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** (áp đúng EP/BVA/DT/ST) | 7/10 | BVA đúng 12 case, đủ 3 điểm mỗi biên UI. Ba case gộp nhiều giá trị sai / nhiều ô trống. |
| **Coverage** (độ phủ requirement) | 7/10 | Đủ 28 prefix và nhánh blueprint. Happy tổ chức liên xã Blocked đúng tenant 1 xã. Một số happy phụ thuộc bước dựng chưa viết. |
| **Clarity** (độ rõ ràng) | 6/10 | Nhiều bước 1 là điều kiện («Cần lớp…», «đã có bản số») thay vì thao tác. LMHST_08 tiên quyết mâu thuẫn bước. |
| **Completeness** (đầy đủ thông tin) | 5/10 | Case CROSS / ST / tải bản số thiếu bước tạo dữ liệu của chính case. Validation bấm Gửi mà không dọn nếu UI vẫn lưu. |
| **Effectiveness** (khả năng bắt bug) | 6/10 | Happy mở màn và pointer R-99 chạy được. Case gửi giải trình, cấp quyền xong vào hồ sơ đoàn, phát hành báo cáo Sở chưa bắt được lỗi thật vì bước không chạy được hoặc không hoàn nguyên. |
| **Independence** (độc lập giữa các TC) | 5/10 | LMGT_07, LMKHO_20, LMSONN_08/_18, LMQTD_09, LMHST_03 dựa bản ghi case khác hoặc mã dùng chung `qa-xx`. |
| **Overall Quality** | **6/10** | Khung 542 case khớp blueprint. Ưu tiên sửa các case không execute được trước khi xuất. |

## Happy path từng màn

Mỗi prefix bắt đầu bằng `_01` coverage Happy path: mở màn, đọc nhãn live, không 5xx.

| Màn | Happy mở màn | Happy lưu / gửi / xuất | Ghi chú |
|---|---|---|---|
| LMHT Hỗ trợ | LMHT_01 | LMHT_02, _03 | Đủ |
| LM3 CS3 | LM3_01 | LM3_05 mở form chép ô; LM3_06 thêm khoảng | LM3_06 không execute được — #2 |
| LM6 CS6 | LM6_01 | — (màn đọc) | Đủ |
| LMMC Minh chứng | LMMC_01 | — | Q-EL-156 Blocked đúng |
| LMBC Báo cáo HĐ | LMBC_01, _02 | LMBC_16, _17, _20 | LMBC_20 thiếu bước học viên — #20 |
| LM42 TT 42 | LM42_01, _06 | — | Không chấm công thức |
| LMGT Giải trình | LMGT_01 | LMGT_06 CROSS | LMGT_07 lệch ID — #3 |
| LMQTD Đoàn TT | LMQTD_01, _02 | LMQTD_03 Blocked Q-EL-142 | Bước cấp quyền mơ hồ — #29 |
| LMHST Hồ sơ TĐ | LMHST_01 | LMHST_03 | Sai vai / sai tiên quyết — #5, #6, #1 |
| LMTB Thông báo | LMTB_01, _03 | LMTB_25 | Bước học viên mơ hồ — #21 |
| LMLX Liên xã TT | LMLX_01 | LMLX_10 Blocked 1 xã | Đúng luật tenant |
| LMTH Tự học | LMTH_01 | LMTH_02 | Đủ |
| LMKHO Kho | LMKHO_01 | LMKHO_03, _04 | Không chấm 2 / 50% |
| LMHLT Học liệu TT | LMHLT_01 | — | Đủ |
| LMSOTQ Sở TQ | LMSOTQ_01, _02, _10, _11 | Xuất CSV, lập báo cáo | Đủ |
| LMSOTN Tenant | LMSOTN_01 | Chỉ đọc cây | Đủ |
| LMSOBC Báo cáo Sở | LMSOBC_01 | LMSOBC_02 Excel nháp | LMSOBC_07 phát hành thiếu hoàn nguyên — #11 |
| LMSON Nhắc việc | LMSON_01 | LMSON_04 | Đủ |
| LMSOHK Hậu kiểm | LMSOHK_01, _02 | LMSOHK_03 | Thiếu bước dựng lớp khóa — #19 |
| LMSOTD Đoàn Sở | LMSOTD_01, _02 | LMSOTD_03 Blocked Q-EL-142 | Đủ mức form chưa dump |
| LMSOHL Học liệu Sở | LMSOHL_01, _02 | LMSOHL_03 | Đủ |
| LMSONN Ngôn ngữ | LMSONN_01, _02 | LMSONN_03 | Mã `qa-xx` dùng chung + dọn ngay — #13 |
| LMSOM Mẫu KH | LMSOM_01, _06 | LMSOM_07 | Đủ |
| LMSOGV Giảng viên | LMSOGV_01, _03 | LMSOGV_04 | Đủ |
| LMSOLX Liên xã Sở | LMSOLX_01 | LMSOLX_06 Blocked 1 xã | Đúng luật tenant |
| LMPDK Portal ĐK | LMPDK_01 | — | Header Tân Lập chỉ ghi nhận |
| LMPSO Portal Sở | LMPSO_01 | — | 128 / 42 / 36.540 / 68% chỉ ghi nhận |
| LMPUB Công khai | LMPUB_01 | — | Đủ 4 case |

## Đối chiếu Blueprint

Nhánh blueprint nửa sau đều có ID tương ứng. Không thiếu prefix. Không đòi sinh lại 226 case L2 nửa đầu.

| Nhánh blueprint | TC sinh ra | Trạng thái |
|---|---|---|
| LMHT 24 · BVA mô tả 1999/2000/2001 | LMHT_08–_10 | khớp |
| LMHT bỏ trống Tiêu đề / Mô tả | LMHT_04, _05 trỏ ELR99_09, _10 | khớp pointer, không chấm lại |
| LM3 16 · form chưa dump · bỏ trống từng ô * | LM3_05 chép ô; LM3_07 gộp lần lượt | ID đủ; nội dung LM3_07 vi phạm một invalid — #7. Blueprint hứa tách lúc gen, bảng đếm giữ 16 |
| LM6 16 | LM6_01–_16 | khớp |
| LMMC 14 · 6 tab CS | LMMC_02–_07 | khớp |
| LMBC 28 · xuất Excel/PDF/Cộng đồng | LMBC_16–_19, _23, _24 | khớp |
| LM42 14 · không chấm công thức | LM42_02, _08 | khớp |
| LMGT 12 | LMGT_01–_12 | ID đủ; LMGT_06/_07 không chạy được — #3, #18 |
| LMQTD 14 · form chép lúc mở · Q-EL-142 | LMQTD_02, _03 | ID đủ; LMQTD_04 gộp ô trống — #8 |
| LMHST 8 | LMHST_01–_08 | ID đủ; _03/_04/_08 lỗi execute — #1, #5, #6 |
| LMTB 48 · BVA 120 / 1000 · Q-EL-109 | LMTB_09–_16, _43 | khớp |
| LMLX 16 · happy tổ chức Blocked 1 xã | LMLX_10 | khớp |
| LMTH 18 | LMTH_01–_18 | khớp; LMTH_12 dữ liệu «Q» — #16 |
| LMKHO 40 · không oracle 2 / 50% | LMKHO_01, _28, _29 | khớp |
| LMHLT 16 | LMHLT_01–_16 | khớp |
| LMSOTQ 18 · tìm Đông Kinh · chip · CSV · lập BC | LMSOTQ_01–_18 | khớp cây rút gọn đã duyệt |
| LMSOTN 10 | LMSOTN_01–_10 | khớp |
| LMSOBC 16 · phát hành mutate R-35 | LMSOBC_07 | ID có; hoàn nguyên chưa viết — #11 |
| LMSON 18 · BVA 499/500/501 | LMSON_05–_07 | khớp |
| LMSOHK 28 · bỏ trống từng * · lớp khóa | LMSOHK_03–_07 trỏ ELR99_20–_23 | khớp pointer |
| LMSOTD 12 | LMSOTD_01–_12 | ID đủ; LMSOTD_04 gộp — #9 |
| LMSOHL 36 · HTTPS / javascript: | LMSOHL_13, _14, _29 | khớp |
| LMSONN 20 · BVA mã ⚠0 · đo không BVA giả | LMSONN_10 | khớp |
| LMSOM 28 · CROSS TT thấy mẫu | LMSOM_13 | khớp |
| LMSOGV 24 | LMSOGV_01–_24 | khớp |
| LMSOLX 12 · happy Blocked 1 xã | LMSOLX_06 | khớp |
| LMPDK 18 · LMPSO 14 · LMPUB 4 | đủ ID | khớp |
| Viewport 1366 + 390 từng màn | 54 case AUDIT-BU-PHU; LMPUB không yêu cầu viewport | khớp |
| AUTHZ chưa đăng nhập từng màn | 30 case AUTHZ, tiên quyết không dùng phiên admin | khớp, trừ LMHST_08 gắn AUTHZ sai — #1 |
| 24 case bỏ trống nửa sau trỏ ELR99 | 24/24 | khớp, xem bảng ELR99 |
| Ma trận control in 5 cột | Blueprint nửa sau không in bảng 5 cột như một số màn L1 | Không flag thiếu ô ma trận khi blueprint không in; form đã dump có mặc định / hợp lệ / trống (trống = pointer hoặc case riêng) |

Nhánh ngoài blueprint: không thấy prefix hay luồng mới ngoài cây đã duyệt. Case «không viết lại HLS_/HLK_/UIW_» là chốt phạm vi, không phải nhánh mới.

## Đối chiếu 24 pointer ELR99

Đọc `.draft_r97_r99.json`. Mỗi pointer tồn tại, đúng form, đúng trường. Case nửa sau chỉ xác nhận nhãn live còn trường, không chấm lại. Không phát hiện lệch.

| TC nửa sau | ELR99 | Form / trường ELR99 | Khớp |
|---|---|---|---|
| LMHT_04 | ELR99_09 | Hỗ trợ · Tiêu đề | có |
| LMHT_05 | ELR99_10 | Hỗ trợ · Mô tả | có |
| LMTH_03 | ELR99_12 | Tự học · Tên khóa học mới | có |
| LMKHO_13 | ELR99_14 | Kho · Tên | có |
| LMKHO_14 | ELR99_15 | Kho · Lĩnh vực | có |
| LMKHO_15 | ELR99_16 | Kho · Ngôn ngữ | có |
| LMBC_13 | ELR99_18 | Báo cáo HĐ · Năm | có |
| LMSOHK_04 | ELR99_20 | Hậu kiểm · Xã và Trung tâm | có |
| LMSOHK_05 | ELR99_21 | Hậu kiểm · Chỉ số | có |
| LMSOHK_06 | ELR99_22 | Hậu kiểm · Năm học bắt đầu | có |
| LMSOHK_07 | ELR99_23 | Hậu kiểm · Nội dung yêu cầu | có |
| LMSOHL_07 | ELR99_25 | Học liệu Sở · Tên | có |
| LMSOHL_08 | ELR99_26 | Học liệu Sở · Nguồn | có |
| LMSOHL_09 | ELR99_27 | Học liệu Sở · Lĩnh vực | có |
| LMSOHL_10 | ELR99_28 | Học liệu Sở · Chủ đề | có |
| LMSOHL_11 | ELR99_29 | Học liệu Sở · Ngôn ngữ | có |
| LMSOHL_12 | ELR99_30 | Học liệu Sở · Địa chỉ HTTPS | có |
| LMSONN_04 | ELR99_32 | Ngôn ngữ · Mã | có |
| LMSONN_05 | ELR99_33 | Ngôn ngữ · Tên | có |
| LMSOM_08 | ELR99_35 | Mẫu · Tên | có |
| LMSOM_09 | ELR99_36 | Mẫu · Chuyên đề | có |
| LMSOGV_05 | ELR99_38 | Giảng viên · Họ tên | có |
| LMSOGV_06 | ELR99_39 | Giảng viên · Đơn vị | có |
| LMSOGV_07 | ELR99_40 | Giảng viên · Lĩnh vực | có |

LMTB_26 / LMTB_27 bỏ trống Tiêu đề / Nội dung thông báo **không** nằm trong 24 pointer; ELR99 không có case soạn thông báo. Hai case này chấm native — đúng phạm vi. Lỗi còn lại của chúng nằm ở #17.

## Phát hiện #1..#42

| # | Mức | TC-ID | Vấn đề | Đề xuất NỘI DUNG THAY THẾ |
|---|-----|-------|--------|---------------------------|
| 1 | Critical | LMHST_08 | Gắn `AUTHZ` nên tiên quyết thành «Không đăng nhập… Không dùng phiên admin_dongkinh», trong khi bước 1 là «Đăng nhập admin_dongkinh». Case không chạy được. Đây là kiểm vai Trung tâm, không phải chưa đăng nhập (đã có LMHST_05). | `technique`: `CL`. `prerequisites`: `- Đăng nhập alias admin_dongkinh trên https://elearning-dongkinh.ddns.net`. `steps`: `1. Mở /admin/appraisal/mine`. `expectedResult`: `1. Câu live đúng vai Trung tâm («Bạn chưa có quyền tra cứu còn hiệu lực.» hoặc chép nếu UI đổi chữ); không liệt kê hồ sơ đoàn.` |
| 2 | Critical | LM3_06 | Bước chỉ «Đọc câu mốc» rồi «Tìm QA-AUTOTEST…». Việc điền khoảng và Lưu nằm trong expected bước 1. R-45: expected chấm việc không có bước nào làm. Tester làm đúng Steps sẽ tìm chuỗi chưa từng tạo. | `steps`: `1. Mở /admin/elearning/source-data; đọc câu mốc`<br>`2. Nếu chưa mốc: dừng, Blocked, chép câu. Nếu đã mốc: bấm «Thêm khoảng thời gian»; form không mở thì Blocked, chép`<br>`3. Điền mọi ô * đã chép ở LM3_05 bằng «QA-AUTOTEST LM3_06 <RUN_ID>»; bấm Lưu nếu UI cho`<br>`4. Tìm «QA-AUTOTEST LM3_06 <RUN_ID>»`<br>`5. Sau case (chạy dù đạt hay không): dọn khoảng thời gian CS3 nếu UI cho xóa mang «QA-AUTOTEST LM3_06 <RUN_ID>», tìm lại theo đúng chuỗi`<br>`expectedResult`: `1. Chép câu mốc`<br>`2. Chưa mốc hoặc form không mở: Blocked`<br>`3. Lưu được hoặc chép thông báo; không 5xx`<br>`4. Có dòng nếu đã lưu; không lưu được thì 0 dòng`<br>`5. 0 dòng; không xóa được thì CLEANUP_FAILED kèm tên` |
| 3 | Critical | LMGT_07 | Bước mở hồ sơ «QA-AUTOTEST LMGT_07 <RUN_ID>» trong khi LMGT_06 tạo «QA-AUTOTEST LMGT_06 <RUN_ID>». Việc gửi giải trình nằm ở expected, không có bước gửi. Dọn tìm chuỗi LMGT_07. Case không execute được. | `prerequisites`: thêm `- Đã chạy LMGT_06 và gửi được yêu cầu «QA-AUTOTEST LMGT_06 <RUN_ID>»; LMGT_06 Failed/Blocked → case này Blocked (E-05)`<br>`steps`: `1. Đăng nhập admin_dongkinh; mở /admin/elearning/post-checks; mở dòng «QA-AUTOTEST LMGT_06 <RUN_ID>»`<br>`2. Nếu có nút gửi: nhập nội dung «QA-AUTOTEST LMGT_07 <RUN_ID>»; gửi. Không có nút: Blocked, chép danh sách nút`<br>`3. Sau case: dọn hồ sơ giải trình mang «QA-AUTOTEST LMGT_06 <RUN_ID>» nếu UI cho; tìm lại`<br>`expectedResult`: `1. Hồ sơ LMGT_06 mở`<br>`2. Gửi được và thấy nội dung «QA-AUTOTEST LMGT_07 <RUN_ID>»; không có nút thì Blocked`<br>`3. 0 dòng LMGT_06 hoặc CLEANUP_FAILED` |
| 4 | Critical | LMKHO_20 | Bước 1 là trạng thái «Tài liệu … đã có bản số», không phải thao tác. «Bấm tải» nằm ở expected. Không tạo tài liệu, không đính kèm. R-45. | `steps`: `1. Mở /admin/elearning/library; tạo tài liệu «QA-AUTOTEST LMKHO_20 <RUN_ID>» đủ Tên, Lĩnh vực, Ngôn ngữ; Lưu vào danh mục`<br>`2. Mở tài liệu vừa tạo; đính kèm một PDF nhỏ hợp lệ; lưu nếu UI tách bước`<br>`3. Bấm tải bản số`<br>`4. Sau case: dọn tài liệu kho mang «QA-AUTOTEST LMKHO_20 <RUN_ID>»; tìm lại`<br>`expectedResult`: `1. Có dòng QA`<br>`2. Tên tệp hiện hoặc chép UI đính kèm; không đính kèm được thì Blocked bước tải`<br>`3. Nhận được tệp; không 5xx`<br>`4. 0 dòng hoặc CLEANUP_FAILED` |
| 5 | Critical | LMHST_03 | Tiên quyết chỉ `admin_dongkinh`. `/admin/appraisal/mine` là màn đoàn. LMHST_08 yêu cầu admin thấy câu chưa quyền. Chạy LMHST_03 bằng admin sẽ luôn thấy câu chưa quyền dù LMQTD_03 cấp cho tài khoản đoàn — Failed oan hoặc Pass giả. Bước 1 «Tiên quyết LMQTD_03 PASS» không phải thao tác. | `prerequisites`: `- Q-EL-142: có tài khoản đoàn kiểm thử; thiếu TK → Blocked`<br>`- Đã chạy LMQTD_03 (hoặc LMSOTD_03) và PASS; Failed/Blocked → case này Blocked`<br>`- Đăng nhập đúng tài khoản đoàn đã được cấp quyền, không dùng admin_dongkinh`<br>`steps`: `1. Đăng nhập tài khoản đoàn đã cấp; mở /admin/appraisal/mine`<br>`expectedResult`: `1. Vào được hồ sơ / hết câu «Bạn chưa có quyền tra cứu còn hiệu lực.» nếu quyền còn hạn; chép heading live` |
| 6 | Critical | LMHST_04 | Cùng lỗi vai: tiên quyết admin_dongkinh, bước «khi quyền QA hết hạn hoặc đã thu hồi» không dựng quyền, không đăng nhập đoàn. | `prerequisites`: `- Q-EL-142 có TK đoàn; thiếu → Blocked`<br>`- Có quyền QA đã hết hạn hoặc đã thu hồi; chưa dựng được → Blocked`<br>`- Đăng nhập tài khoản đoàn đó`<br>`steps`: `1. Mở /admin/appraisal/mine`<br>`expectedResult`: `1. Lại câu «Bạn chưa có quyền tra cứu còn hiệu lực.» hoặc chép câu live tương đương; không còn hồ sơ xã` |
| 7 | Major | LM3_07 | Một TC bỏ trống lần lượt mọi ô `*`. Lỗi ô đầu che ô sau (một invalid / TC, R-51). Expected còn câu nội bộ «Không tách ID vì bảng đếm giữ LM3 = 16». Blueprint đã ghi tách lúc gen. | Giữ ID LM3_07 cho **ô * đầu tiên** sau khi chép form: `steps`: `1. Mở form Thêm khoảng; chép ô *`<br>`2. Điền hợp lệ mọi ô * còn lại bằng «QA-AUTOTEST LM3_07 <RUN_ID>»; bỏ trống đúng ô * đầu tiên; bấm Lưu`<br>`3. Sau case: dọn nếu UI vẫn lưu`<br>`expectedResult`: `1. Có danh sách ô * hoặc Blocked form không mở`<br>`2. Lỗi tại đúng ô đó; giữ form; không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Câu chữ [PENDING Q-EL-197]`<br>`3. 0 dòng hoặc CLEANUP_FAILED`<br>Các ô * còn lại: chờ QA cấp ID mới (#39). Xóa câu «Không tách ID…» khỏi expected. |
| 8 | Major | LMQTD_04 | Cùng lỗi gộp «lần lượt bỏ trống từng ô *» trên form cấp quyền chưa dump. | Giữ LMQTD_04 cho ô * đầu tiên sau khi chép ở LMQTD_02: bỏ trống đúng một ô, các ô khác hợp lệ, bấm cấp; lỗi tại trường; không lưu; thiếu TK đoàn → Blocked Q-EL-142; Sau case thu hồi nếu lỡ lưu. Ô * tiếp theo chờ ID mới (#40). |
| 9 | Major | LMSOTD_04 | Cùng lỗi gộp ô trống form cấp quyền Sở. | Giữ LMSOTD_04 cho ô * đầu tiên sau LMSOTD_02, cùng khuôn #8, alias `so_admin_A`. Ô * còn lại: #40. |
| 10 | Major | LM3_09 | Một bước nhập lần lượt `0`, `-1`, `abc`. `-1` và chữ là hai lớp không hợp lệ khác nhau; `0` là lớp ghi nhận riêng. | Đổi LM3_09 thành chỉ `abc`: `steps`: `1. Mở form Thêm khoảng; nếu có ô số lượt: nhập «abc»; không có ô số: ghi nhận, không bịa field`<br>`expectedResult`: `1. Ô không nhận chữ hoặc báo lỗi; chép. Không có ô số: ghi nhận`<br>`0` và `-1` chờ ID mới (#41). |
| 11 | Major | LMSOBC_07 | Bấm «Phát hành nội bộ» trên báo cáo dùng chung. Expected chỉ «Sau case hỏi hoàn nguyên». R-35 / nua1 #1 cùng họ: mutate dùng chung phải hoàn nguyên trong Sau case, chạy bất kể kết quả. Test Data đang ghi «Chỉ đọc». | `testData`: `Báo cáo nháp Sở đang mở; ghi trạng thái trước phát hành; không dùng số liệu mẫu làm oracle`<br>`steps`: `1. Đọc và chép trạng thái trước phát hành`<br>`2. Bấm «Phát hành nội bộ» chỉ khi QA cho mutate trong chính lượt chạy; chưa cho → Not test`<br>`3. Sau case (chạy dù đạt hay không): đưa trạng thái về đúng bản đã chép ở bước 1; đọc lại; lệch → CLEANUP_FAILED`<br>`expectedResult`: `1. Chép trạng thái gốc`<br>`2. Trạng thái đổi hoặc chép bị chặn`<br>`3. Trạng thái khớp bản đã chép; không hoàn nguyên được thì CLEANUP_FAILED kèm trạng thái hiện tại` |
| 12 | Major | LMKHO_23 | Test Data «Tạo mới… LMKHO_23» và Sau case dọn chuỗi đó, nhưng bước chỉ «Mở tài liệu QA hoặc form». Không tạo tài liệu. Dọn tìm 0 dòng trên bản ghi không tồn tại = sạch giả. | `steps`: `1. Mở /admin/elearning/library; bấm nút thêm; đọc Phạm vi mặc định trên form (chưa Lưu)`<br>`2. Nếu Phạm vi chỉ hiện sau khi lưu: tạo «QA-AUTOTEST LMKHO_23 <RUN_ID>» đủ 3 ô *; mở lại; đọc Phạm vi`<br>`3. Sau case: nếu đã tạo thì dọn «QA-AUTOTEST LMKHO_23 <RUN_ID>»; tìm lại`<br>`expectedResult`: `1. Phạm vi mặc định Nội bộ hoặc chép live`<br>`2. Nếu phải lưu mới thấy: cùng kết quả đọc`<br>`3. 0 dòng nếu đã tạo; hoặc CLEANUP_FAILED` |
| 13 | Major | LMSONN_03 | Happy path dùng mã cố định `qa-xx` rồi Sau case xóa ngay. LMSONN_08 / _18 cần `qa-xx`. Lần chạy sau đụng mã cũ. R-34: case nguồn hoãn dọn, case cuối dọn. | `testData`: `Mã «qa-xx»; tên «QA-AUTOTEST LMSONN_03 <RUN_ID>»; không xóa 5 ngôn ngữ sẵn. Hoãn dọn: LMSONN_08 và LMSONN_18 dùng mã này; LMSONN_18 dọn cuối.`<br>Bỏ bước Sau case xóa trên LMSONN_03. `expectedResult` bước lưu giữ nguyên; thêm `2. Giữ mã qa-xx cho LMSONN_08; không xóa ở case này`. Trùng mã từ lần trước: Blocked, ghi mã đang chiếm, không đổi oracle. |
| 14 | Major | LMSONN_08 | Bước «Có mã qa-xx» không tự tạo. Tên mới mang RUN_ID của _08 nhưng dọn tìm chuỗi _08 trong khi mã vẫn `qa-xx`. LMSONN_03 đã xóa thì case này Blocked không rõ. | `prerequisites`: thêm `- Đã chạy LMSONN_03 và còn mã qa-xx; LMSONN_03 Failed/Blocked → Blocked`<br>`steps`: `1. Mở /admin/province/material-languages; tìm mã qa-xx; Đổi tên thành «QA-AUTOTEST LMSONN_08 <RUN_ID> TN»`<br>`2. Đọc list`<br>Không dọn ở case này (R-34).<br>`expectedResult`: `1. Tên mới hiện trên dòng mã qa-xx`<br>`2. Không mất mã qa-xx` |
| 15 | Major | LMSONN_18 | «Có mã qa-xx: xóa» — phụ thuộc case trước; dọn tìm «QA-AUTOTEST LMSONN_18» trong khi bản ghi mang tên LMSONN_03 / _08. | `prerequisites`: `- LMSONN_03 đã tạo qa-xx (và LMSONN_08 nếu đã đổi tên)`<br>`steps`: `1. Tìm mã qa-xx; xóa nếu UI cho`<br>`2. Tìm lại mã qa-xx và các tên «QA-AUTOTEST LMSONN_03 <RUN_ID>», «QA-AUTOTEST LMSONN_08 <RUN_ID> TN»`<br>`expectedResult`: `1. Lệnh xóa chạy hoặc UI không có lối`<br>`2. 0 dòng mã qa-xx; không xóa được → CLEANUP_FAILED kèm mã qa-xx. Không đụng 5 ngôn ngữ sẵn.` |
| 16 | Major | LMTH_12 | Tạo khóa tên đúng `Q`, không tiền tố QA-AUTOTEST. Test Data «Chỉ đọc». Có thể đụng khóa thật tên Q; dọn «0 dòng Q» dễ xóa nhầm hoặc sót (R-38, R-49). | `testData`: `Tên «QA-AUTOTEST LMTH_12 <RUN_ID> Q» — một lớp «tên ngắn có hậu tố QA», không dùng tên trần «Q»`<br>`steps`: `1. Mở /admin/elearning/self-study; nhập «QA-AUTOTEST LMTH_12 <RUN_ID> Q»; Tạo khóa học`<br>`2. Đọc list`<br>`3. Sau case: dọn khóa mang đúng chuỗi đó; tìm lại`<br>`expectedResult`: `1. Ghi nhận tạo được hay báo`<br>`2. Nếu tạo: list có đúng chuỗi QA`<br>`3. 0 dòng hoặc CLEANUP_FAILED`<br>Nếu QA giữ đúng 1 ký tự `Q`: vẫn phải ghi nhận xung đột tên sẵn và chỉ xóa đúng bản vừa tạo, không xóa mọi dòng tên Q. |
| 17 | Major | LMHT_14, LMTH_04, LMTB_23, LMTB_26, LMTB_27, LMTB_28, LMQTD_04, LMQTD_05, LMSON_10, LMSONN_20 | Lặp nua1 #10: case validation / gửi bấm Lưu hoặc Gửi, Test Data «Chỉ đọc», không có Sau case dọn nếu UI vẫn lưu. LMTB_26 không gắn tiêu đề QA; LMTB_23 Gửi mà không điền tiêu đề / nội dung / người nhận. | Mỗi case thêm Test Data tiền tố `QA-AUTOTEST <ID> <RUN_ID>` trên trường nhận diện còn điền được. Thêm bước cuối: `Sau case (chạy dù đạt hay không): tìm «QA-AUTOTEST <ID> <RUN_ID>»; nếu UI vẫn lưu thì dọn; 0 dòng; không xóa được → CLEANUP_FAILED`. LMTB_26: tiêu đề trống, nội dung `Nội dung QA-AUTOTEST LMTB_26 <RUN_ID>`. LMTB_23: điền tiêu đề và nội dung QA, chọn người nhận nếu bắt buộc, chỉ tick Zalo (một kênh), Gửi; không chấm tin tới máy; dọn nếu list có dòng QA. Kênh SMS tách ID mới nếu QA muốn (#42). |
| 18 | Major | LMGT_06 | Bước 1 «Cần lớp đã khóa và phiên so_admin_A gửi yêu cầu» là điều kiện, không phải chuỗi thao tác. Không tạo lớp, không khóa sổ, không đăng nhập Sở, không điền form hậu kiểm. | `steps`: `1. admin_dongkinh: tạo lớp «QA-AUTOTEST LMGT_06 <RUN_ID>»; hoàn tất điều kiện khóa sổ nếu UI cho; không dựng được → Blocked, chép`<br>`2. Đăng xuất; đăng nhập so_admin_A; mở hậu kiểm; gửi yêu cầu nội dung «QA-AUTOTEST LMGT_06 <RUN_ID>» tới Đông Kinh trên lớp vừa khóa; thiếu nút / lớp → Blocked`<br>`3. Đăng xuất; đăng nhập admin_dongkinh; mở /admin/elearning/post-checks`<br>`4. Sau case: dọn yêu cầu QA nếu UI cho; dọn lớp QA`<br>`expectedResult`: `1. Có lớp khóa hoặc Blocked`<br>`2. Gửi được hoặc Blocked, chép`<br>`3. Thấy dòng «QA-AUTOTEST LMGT_06 <RUN_ID>» nếu bước 2 gửi được`<br>`4. 0 dòng yêu cầu và lớp hoặc CLEANUP_FAILED` |
| 19 | Major | LMSOHK_03 | Bước 1 «Cần lớp QA đã khóa trên Đông Kinh» không tạo lớp, không khóa. Happy gửi phụ thuộc dữ liệu sẵn (R-38). | `steps`: `1. Đăng nhập admin_dongkinh; tạo lớp «QA-AUTOTEST LMSOHK_03 <RUN_ID>»; khóa sổ nếu UI cho; không dựng được → Blocked, chép`<br>`2. Đăng nhập so_admin_A; mở form gửi hậu kiểm; chọn Đông Kinh, lớp khóa QA, chỉ số, năm, nội dung «QA-AUTOTEST LMSOHK_03 <RUN_ID>»; Gửi`<br>`3. Đọc lưới hậu kiểm`<br>`4. Sau case: dọn yêu cầu QA; đăng nhập lại TT dọn lớp QA`<br>`expectedResult`: `1. Có lớp khóa hoặc Blocked`<br>`2. Gửi được nếu đủ tiên quyết; không 5xx`<br>`3. Có dòng nội dung QA`<br>`4. 0 dòng hoặc CLEANUP_FAILED` |
| 20 | Major | LMBC_20 | Tên case «Tạo lớp QA có học viên» nhưng bước chỉ tạo chương trình và lớp, không thêm học viên. Lọc chương trình không chứng minh báo cáo có học viên. | Đổi tên thành `Tạo lớp QA rồi lọc đúng chương trình trên báo cáo` **hoặc** thêm bước: `Ghi danh học viên QA-AUTOTEST vào lớp vừa tạo nếu form cho; không ghi danh được → vẫn lọc chương trình, ghi chú thiếu học viên, không Failed vì sĩ số`. Expected bước lọc: `Dòng lớp «QA-AUTOTEST LMBC_20 <RUN_ID>» hiện hoặc chép điều kiện chưa vào báo cáo`. |
| 21 | Major | LMTB_25 | «Tạo lớp và học viên QA nếu dựng được» không ghi màn, nút, trường. Learnings ELearning: hồ sơ học viên không phải tài khoản; bước tạo phải đủ form live. Dọn «học viên» theo chuỗi lớp dễ sót. | `steps`: `1. Mở Lớp học; tạo lớp «QA-AUTOTEST LMTB_25 <RUN_ID>» đang mở nếu form cho; Blocked banner điểm → Blocked`<br>`2. Mở Hồ sơ học viên hoặc Đăng ký học; tạo học viên họ tên «QA-AUTOTEST LMTB_25 <RUN_ID> HV»; ghi danh vào lớp QA nếu UI cho; chép ô live; không dựng được người nhận → Blocked`<br>`3. Mở Soạn thông báo; tiêu đề «QA-AUTOTEST LMTB_25 <RUN_ID>»; nội dung «Nội dung …»; radio Lớp học; chọn lớp QA; kênh Trong ứng dụng; Gửi`<br>`4. Sau case: dọn thông báo, ghi danh, học viên, lớp mang đúng chuỗi; tìm lại từng lưới`<br>`expectedResult`: `1–2. Có lớp và người nhận QA hoặc Blocked`<br>`3. Gửi được; ước tính người nhận ≥ 1`<br>`4. 0 dòng từng lưới hoặc CLEANUP_FAILED` |
| 22 | Major | LMTB_23 | «Tick Zalo hoặc SMS» gộp hai kênh. Bấm Gửi khi chưa soạn tiêu đề / nội dung. Expected chỉ «Ghi nhận». Test Data chỉ đọc. | `testData`: `Tiêu đề «QA-AUTOTEST LMTB_23 <RUN_ID>»; nội dung «Nội dung QA-AUTOTEST LMTB_23 <RUN_ID>»; kênh Zalo nếu UI cho tick`<br>`steps`: `1. Mở soạn; điền tiêu đề và nội dung QA; chọn người nhận nếu form bắt buộc; tick Zalo nếu UI cho; Gửi`<br>`2. Sau case: tìm tiêu đề QA; dọn nếu đã gửi`<br>`expectedResult`: `1. Chép thông báo hoặc trạng thái kênh; không chấm tin đã tới máy; không 5xx`<br>`2. 0 dòng hoặc CLEANUP_FAILED` |
| 23 | Major | LMLX_06 / LMSOGV_09; LMLX_15 / LMSOLX_08 | Tên trùng giữa màn (lặp nua1 #5). Tester workbook không phân biệt. | LMLX_06: `Lưới lời mời liên xã TT rỗng`. LMSOGV_09: `Lưới lời mời giảng viên Sở rỗng`. LMLX_15: `Nút Tổ chức buổi TT vẫn hiện khi bị chặn`. LMSOLX_08: `Nút Tổ chức buổi Sở vẫn hiện khi bị chặn`. Giữ cả bốn ID. |
| 24 | Major | LMHT_08 | Case tên «được nhận», BVA max 2000, expected «gửi được hoặc chép thông báo» — hai kết cục đều chấp nhận, không chấm được biên hợp lệ. | `expectedResult`: `1. Counter 2000; ô nhận đủ 2000 ký tự; Gửi được; «Yêu cầu của tôi» có tiêu đề QA. UI cắt hoặc chặn gửi ở đúng 2000 → Failed`<br>`2. 0 dòng hoặc CLEANUP_FAILED` |
| 25 | Major | LMHT_09 | Expected «Ô không nhận ký tự thứ 2001, hoặc Gửi bị chặn» nhưng bước không bấm Gửi, không điền tiêu đề. Nhánh «Gửi bị chặn» không đo được. | `steps`: `1. Mở form hỗ trợ; nhập Tiêu đề «QA-AUTOTEST LMHT_09 <RUN_ID>»; dán 2001 ký tự A vào Mô tả; đọc counter và độ dài ô`<br>`2. Bấm «Gửi yêu cầu»`<br>`3. Sau case: dọn nếu vẫn lưu`<br>`expectedResult`: `1. Ô không nhận ký tự thứ 2001, hoặc counter báo vượt; chép`<br>`2. Nếu ô đã cắt còn 2000: gửi theo luật max; nếu ô giữ 2001: Gửi bị chặn, không tạo dòng QA`<br>`3. 0 dòng hoặc CLEANUP_FAILED` |
| 26 | Major | LMKHO_21, LMKHO_32, LMKHO_33 | Đính kèm / hủy tệp / tên file có dấu mà không tạo tài liệu QA, không mở form, không dọn. LMKHO_21 Test Data chỉ đọc. | Mỗi case: `1. Tạo tài liệu «QA-AUTOTEST <ID> <RUN_ID>» đủ 3 ô * (hoặc mở form thêm nếu đính kèm nằm trên form chưa lưu — chép UI)`<br>`2. Thao tác đúng mục tiêu case (exe / hủy đính kèm / tệp «Tài liệu Đông Kinh.pdf»)`<br>`3. Sau case dọn tài liệu QA`<br>LMKHO_21 expected: `Từ chối .exe hoặc chép whitelist live; không lưu tệp exe`. LMKHO_32: `Tệp không còn trên form sau hủy`. LMKHO_33: `Nhận tên «Tài liệu Đông Kinh.pdf» hoặc chép`. |
| 27 | Major | LMSOHK_12, LMSOHK_14, LMSOHK_19, LMSOHK_22, LMSOHK_23 | Bước bắt đầu bằng «Nếu gửi được» / «Form đủ nếu có lớp khóa» / chỉ nhập nội dung. Không mở form, không chọn xã / lớp / chỉ số / năm, không bấm Gửi (trừ _14 nói double-click nhưng không điền). | Với mỗi ID: viết đủ `1. Dựng lớp khóa QA như LMSOHK_03 hoặc Blocked`<br>`2. Mở form; chọn Đông Kinh, lớp khóa, chỉ số, năm; nội dung đúng dữ liệu case; Gửi (riêng _14: double-click Gửi)`<br>`3. Đọc lưới`<br>`4. Sau case dọn yêu cầu và lớp QA`<br>Expected giữ mục tiêu từng case (dấu, double-click không trùng, xuống dòng, emoji, trim) và Blocked khi thiếu lớp khóa. |
| 28 | Major | LMHLT_03, LMSOM_02, LMSOGV_02 | Coverage Positive / tên «Tìm tên…» / «Tìm mẫu theo tên» / «Tìm lĩnh vực…» nhưng dữ liệu là chuỗi không tồn tại, expected 0 dòng. Trùng việc với case Negative cùng màn (LMHLT_07, LMSOM_14, LMSOGV_10). Tìm dương không có đối chứng. | LMHLT_03: `Tìm tên học liệu đang hiện trên lưới nếu có dòng; 0 học liệu Sở chưa phát hành → ghi nhận câu rỗng, không dùng «xyz…»`. LMSOM_02: `Tạo hoặc dùng mẫu QA vừa ban hành ở LMSOM_07; tìm đúng tên QA; thấy 1 dòng` (tự ban hành trong case nếu LMSOM_07 đã dọn). LMSOGV_02: `Tìm đúng một lĩnh vực đang hiện trên dòng live; lưới còn dòng khớp; list rỗng → chép`. Giữ case Negative riêng cho chuỗi không có. |
| 29 | Major | LMQTD_03, LMSOTD_03 | «Mở form; điền QA nếu đủ ô» / «Điền form nếu đủ ô» không chép giá trị, không bấm cấp, không đọc lưới. Happy cấp quyền không verify được khi đã có TK đoàn. | `steps`: `1. Mở form cấp quyền; chép ô (đã làm ở _02)`<br>`2. Q-EL-142 thiếu TK đoàn → Blocked, chép, dừng`<br>`3. Điền từng ô live bằng giá trị QA / TK đoàn kiểm thử; hạn = ngày mai nếu có ô hạn; bấm cấp`<br>`4. Đọc lưới quyền`<br>`5. Sau case: thu hồi quyền QA nếu UI cho`<br>`expectedResult`: `3. Cấp được; không 5xx`<br>`4. Có dòng quyền QA còn hiệu lực`<br>`5. Dòng QA hết hiệu lực hoặc CLEANUP_FAILED` |
| 30 | Major | LMQTD_09, LMSOTD_08 | Thu hồi «nếu có dòng QA» — không tự cấp. LMQTD_03 dọn bằng thu hồi thì lưới trống. | `prerequisites`: `- Q-EL-142 có TK đoàn; thiếu → Blocked`<br>`steps`: `1. Cấp một quyền QA-AUTOTEST <ID> <RUN_ID> như _03`<br>`2. Trên dòng vừa cấp: bấm thu hồi nếu có nút; không có nút → ghi nhận, không Failed thiếu nút nếu UI không có`<br>`3. Sau case: nếu chưa thu hồi được thì thử lại; đọc lưới`<br>`expectedResult`: `2. Dòng đổi trạng thái hết hiệu lực hoặc biến mất`<br>`3. Không còn quyền QA còn hạn` |
| 31 | Major | LMHT_14 | Expected vừa «Báo lỗi… không lưu» vừa «hoặc chép nếu UI nhận khoảng trắng». Hai nhánh đều Pass được. | `expectedResult`: `1. Chép nguyên văn thông báo hoặc giá trị ô sau Gửi. Không lưu khoảng trắng thành tiêu đề rỗng trên list. UI nhận ba dấu cách thành yêu cầu mới → ghi nhận hành vi, không Pass im lặng; tìm «Mô tả QA-AUTOTEST LMHT_14 <RUN_ID>». `<br>Thêm Sau case dọn nếu đã lưu (gộp #17). |
| 32 | Major | LMSON_15 | Blueprint «Trim lời nhắn». Bước chỉ nhập, không Gửi, không đọc lịch sử. Không biết trim hay giữ sau lưu. | `steps`: `1. Chọn Đông Kinh; nhập lời nhắn «  QA-AUTOTEST LMSON_15 <RUN_ID>  »; Gửi nhắc việc`<br>`2. Đọc lịch sử`<br>`3. Sau case dọn nếu UI cho`<br>`expectedResult`: `2. Ghi nhận lịch sử còn khoảng trắng hay đã trim; chép nguyên văn dòng`<br>`3. 0 dòng hoặc CLEANUP_FAILED` |
| 33 | Minor | LMHT_06–_24, LMTB_02–_48, LMTH_03–_18, LMKHO_*, hầu hết sheet nửa sau | Cả sheet nằm một `group` (`[EP] Happy` hoặc `[EP] Màn live` hoặc LMHT `[BVA] Mô tả 2000`). Cột Kỹ thuật từng case đúng, nhưng dòng nhóm Excel không khớp tag (tc-format). Nửa đầu L2 cũng một nhóm / màn; QA đã nhận workbook nửa đầu — ghi Minor, không chặn xuất nếu QA giữ mẫu. | Tách group theo nhánh: Happy · mặc định/control · BVA · validation · EG · AUTHZ · viewport. Ví dụ LMHT_20 group `LMHT Hỗ trợ › [AUTHZ] Chưa đăng nhập`; LMHT_21 group `LMHT Hỗ trợ › [CL] Viewport`. |
| 34 | Minor | LMHLT_03 và LMHLT_07 | Cùng tìm chuỗi không có, cùng 0 dòng. Giữ LMHLT_07; sửa LMHLT_03 theo #28 thì hết trùng. | Nếu chưa sửa #28: xóa hành vi tìm `xyz` khỏi LMHLT_03, đổi LMHLT_03 thành tìm tên đang hiện. |
| 35 | Minor | LMSOM_02 và LMSOM_14 | Cùng tìm mẫu không có. | Sửa LMSOM_02 thành tìm dương theo #28. |
| 36 | Minor | LMSOHK_24, LMSOTD_09, LMSOLX_07; LMSOTD_06, LMSOHL_22, LMSONN_13 | Bước / expected giống hệt «Đọc breadcrumb / Chép» hoặc «Đọc cột / Chép» giữa các màn. Không phải trùng nghiệp vụ, nhưng 4 cột không phân biệt màn khi chạy lẻ. | Mỗi case ghi URL màn ở bước 1: `Mở /admin/province/post-checks; đọc breadcrumb` (và tương tự từng màn). Expected: `Chép nguyên văn breadcrumb / cột của đúng màn đó`. |
| 37 | Minor | LMKHO_22 và LMHLT_08 | Expected / bước «Đọc cột / Chép; probe ghi 4 cột» trùng 4 cột giữa hai màn khác nhau. | LMKHO_22 bước: `Mở /admin/elearning/library; đọc cột`. LMHLT_08: `Mở /admin/elearning/province-materials; đọc cột`. Expected ghi tên màn. |
| 38 | Minor | LMTB_36 | Nhập emoji tiêu đề, không đọc counter 120, không Hủy / không dọn. | `steps`: `1. Mở soạn; nhập «QA-AUTOTEST LMTB_36 <RUN_ID> 📘»; đọc counter`<br>`2. Hủy soạn`<br>`expectedResult`: `1. Ghi nhận nhận hay cắt theo counter UI; chép số counter`<br>`2. Về list; không thêm dòng QA` |
| 39 | Missing | LM3 form khoảng | Sau khi tách LM3_07, các ô * thứ 2..n chưa có ID. Bảng đếm LM3 = 16 đang khóa. | QA cấp ID mới cuối sheet LM3 hoặc nới đếm. Mỗi ô * một case trống, một invalid. Không nhét vào LM3_07. |
| 40 | Missing | LMQTD / LMSOTD ô * | Form cấp quyền chưa dump; sau khi chép, mỗi ô * cần case trống riêng. | QA cấp ID sau LMQTD_14 / LMSOTD_12 khi đã có danh sách ô live. |
| 41 | Missing | LM3 số lượt | `0` và `-1` chưa có case riêng nếu form có ô số. | QA cấp 2 ID: số lượt `0` (ghi nhận) và số lượt `-1` (không nhận hoặc báo lỗi). |
| 42 | Missing | LMTB kênh SMS khi tick gửi | #22 giữ Zalo trên LMTB_23. | QA cấp ID riêng: tick SMS chưa kết nối rồi Gửi, cùng luật không chấm tin tới máy. |

## Missing Test Cases

Không thiếu nhánh ID trong blueprint đã duyệt. Các khoảng trống dưới đây **không thêm ID** khi QA chưa nới đếm 542.

### Nên thêm khi QA cấp ID

- **#39 [MISSING-01]** LM3 — mỗi ô `*` còn lại trên form thêm khoảng, một case để trống.
- **#40 [MISSING-02]** LMQTD và LMSOTD — mỗi ô `*` form cấp quyền sau khi chép live.
- **#41 [MISSING-03]** LM3 — số lượt `0` và `-1` tách khỏi `abc`.
- **#42 [MISSING-04]** LMTB — tick SMS chưa kết nối rồi Gửi, tách khỏi Zalo.

### Không đưa vào Missing

- R-97 từng màn nửa sau: đã có ELR97_14… trên `.draft_r97_r99.json`.
- 226 case L2 nửa đầu (LMTQ…LMKP).
- Lane security, app, UIWCH, bàn phím combobox, MIN/MAX spec không ghi.

## Duplicated Test Cases

- **#23** Tên `Lưới lời mời rỗng`: LMLX_06 và LMSOGV_09 — giữ cả hai ID, đổi tên có tên màn.
- **#23** Tên `Nút Tổ chức vẫn hiện khi bị chặn`: LMLX_15 và LMSOLX_08 — giữ cả hai ID, đổi tên có tên màn.
- **#34** LMHLT_03 và LMHLT_07: cùng tìm không có. Giữ LMHLT_07; LMHLT_03 đổi thành tìm dương / ghi nhận lưới rỗng.
- **#35** LMSOM_02 và LMSOM_14: cùng tìm mẫu không có. Giữ LMSOM_14; LMSOM_02 đổi thành tìm tên mẫu QA.

Không xóa ID (bảng đếm đã chốt). Trùng 4 cột breadcrumb / cột lưới giữa màn khác nhau: #36, #37 — sửa bước, không gộp ID.

## Weak Assertions

- LM3_06, LMGT_07, LMKHO_20: expected chứa thao tác — xem #2, #3, #4.
- LMHT_08: «gửi được hoặc chép thông báo» — #24.
- LMHT_14: hai nhánh expected — #31.
- LMTB_23: «Ghi nhận» — #22.
- LMSONN_09: «Ghi nhận nhận hay báo» chấp nhận được vì spec không khóa charset mã; giữ, miễn có dọn.
- Viewport «Đo và chép… D-31»: mẫu nửa đầu QA đã giữ, không đưa vào danh sách issue.

## Coverage Report

### Kỹ thuật

| Prefix | EP | BVA | DT | ST | EG | CL | AUTHZ | CROSS |
|--------|----|-----|----|----|----|----|-------|-------|
| LMHT | 8 | 3 | 0 | 0 | 4 | 8 | 1 | 0 |
| LM3 | 2 | 0 | 0 | 0 | 2 | 11 | 1 | 0 |
| LM6 | 3 | 0 | 1 | 1 | 0 | 10 | 1 | 0 |
| LMMC | 1 | 0 | 0 | 0 | 0 | 12 | 1 | 0 |
| LMBC | 13 | 0 | 1 | 0 | 3 | 10 | 1 | 0 |
| LM42 | 2 | 0 | 0 | 0 | 0 | 11 | 1 | 0 |
| LMGT | 2 | 0 | 0 | 0 | 0 | 8 | 1 | 1 |
| LMQTD | 2 | 0 | 0 | 1 | 3 | 7 | 1 | 0 |
| LMHST | 1 | 0 | 0 | 2 | 0 | 3 | 2 | 0 |
| LMTB | 11 | 6 | 0 | 0 | 5 | 24 | 2 | 0 |
| LMLX | 2 | 0 | 0 | 0 | 2 | 11 | 1 | 0 |
| LMTH | 7 | 0 | 0 | 1 | 3 | 6 | 1 | 0 |
| LMKHO | 14 | 0 | 1 | 1 | 5 | 18 | 1 | 0 |
| LMHLT | 3 | 0 | 1 | 1 | 1 | 9 | 1 | 0 |
| LMSOTQ | 7 | 0 | 1 | 0 | 1 | 8 | 1 | 0 |
| LMSOTN | 1 | 0 | 0 | 0 | 0 | 8 | 1 | 0 |
| LMSOBC | 3 | 0 | 0 | 1 | 0 | 11 | 1 | 0 |
| LMSON | 4 | 3 | 0 | 0 | 2 | 8 | 1 | 0 |
| LMSOHK | 8 | 0 | 0 | 0 | 5 | 14 | 1 | 0 |
| LMSOTD | 2 | 0 | 0 | 1 | 1 | 7 | 1 | 0 |
| LMSOHL | 10 | 0 | 1 | 0 | 10 | 14 | 1 | 0 |
| LMSONN | 5 | 0 | 0 | 0 | 6 | 8 | 1 | 0 |
| LMSOM | 9 | 0 | 0 | 1 | 3 | 13 | 1 | 1 |
| LMSOGV | 9 | 0 | 0 | 0 | 4 | 10 | 1 | 0 |
| LMSOLX | 2 | 0 | 0 | 0 | 1 | 8 | 1 | 0 |
| LMPDK | 5 | 0 | 0 | 0 | 0 | 12 | 1 | 0 |
| LMPSO | 4 | 0 | 0 | 0 | 0 | 9 | 1 | 0 |
| LMPUB | 2 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |

BVA 12 case: LMHT mô tả, LMTB tiêu đề, LMTB nội dung, LMSON lời nhắn. Không có BVA giả.

### Business Flows / Platform Checks

| Check | Covered? | TC IDs |
|-------|----------|--------|
| Happy mở màn từng prefix | Có | `_01` mỗi sheet |
| Happy lưu form đã dump | Có | LMHT_02, LMTH_02, LMKHO_03, LMSOHL_03, LMSONN_03, LMSOM_07, LMSOGV_04, LMSON_04 |
| Happy gửi hậu kiểm / giải trình / liên xã | Có ID, một phần chưa chạy được | LMSOHK_03 (#19), LMGT_06 (#18), LMLX_10 / LMSOLX_06 Blocked 1 xã |
| Bỏ trống trường * đã biết | Pointer ELR99 | 24 case, không chấm lại |
| BVA số UI | Có | LMHT_08–_10, LMTB_10–_12, LMTB_14–_16, LMSON_05–_07 |
| Chưa đăng nhập | Có | AUTHZ từng màn + LMTB_45 compose |
| Viewport 1366 + 390 | Có | 54 case; LMPUB không yêu cầu |
| D-14 không oracle mẫu | Có | LMKHO_01/_28/_29, LMPDK_02, LMPSO_02, LMSOGV_01 |
| Q-EL-109 SMS/Zalo thật | Có | LMTB_43 Not test |
| Q-EL-142 thiếu TK đoàn | Có | LMQTD_03, LMSOTD_03 Blocked |
| R-97 rời màn | Ngoài bộ này | ELR97 |
| R-35 hoàn nguyên phát hành | Chưa đủ | LMSOBC_07 #11 |
| Đối chiếu dấu * form nửa sau | Một phần trong sheet live | LMSOHK_25, LMSOHL_35; form khác dựa ELR99 đối chiếu |

## Ưu tiên nếu QA chọn sửa

#1 LMHST_08 · #2 LM3_06 · #3 LMGT_07 · #4 LMKHO_20 · #5/#6 LMHST_03/_04 · rồi #11 LMSOBC_07 · #13–#15 chuỗi ngôn ngữ · #7–#10 một invalid · #17 dọn validation.

---

> **[Jordan] Hoàn thành review.**
> Bộ TC đạt **6/10**. Có **6 Critical**, **26 Major**, **6 Minor**.
> Ưu tiên cao nhất: các case không execute được (LMHST_08, LM3_06, LMGT_07, LMKHO_20, LMHST_03, LMHST_04).
> Báo cáo: `projects/ELearning/testcases/live-bo-sung/review_jordan_live_nua2_20261230.md`
