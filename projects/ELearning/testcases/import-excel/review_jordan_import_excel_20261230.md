# Review Manual TC — ELearning Nhập từ Excel (đợt 10, Phần 2)

## Review Summary — Manual TC
- Reviewer: Jordan (QA Lead)
- File reviewed: `projects/ELearning/testcases/import-excel/.draft_import_excel.json` · nguồn `tc-data/w10.mjs`
- Kịch bản đã duyệt: `phan-2-kich-ban-20261228.md` (QA 30/12, không chọn G1)
- Oracle: `phan-1-tra-loi-20261228.md` · Testdata: `phan-4-testdata-20261230.md` · Ma trận: `phan-5-ma-tran-20261230.md`
- Case cũ đã sửa: `nguoi-hoc/tc-data/w2.mjs` (HVHS_09/10/11, HVHST_02) · `design-ui/tc-data/mbtt-2.mjs` (UITHV_32–44)
- Total TCs: 292 case mới + 17 case cũ đã sửa | Date: 2026-12-30
- Phạm vi: chỉ review và báo cáo. Không sửa test case, không xuất Excel.

| Metric | Số lượng |
|--------|---------|
| TC đạt | 90 |
| TC có vấn đề | 219 |
| 🔴 Critical | 4 |
| 🟡 Major | 27 |
| 🟢 Minor | 10 |
| Missing TC | 0 |
| Duplicated TC | 0 |

Quy ước không tính là lỗi gen khi case đã ghi đúng: Priority P0–P3; nhãn «theo đề xuất câu n» / `[CHỐT]` / quan sát / chờ BA; Live 24/12 chưa nút → Blocked Spec mismatch; app chưa bản dựng → Blocked D-30; thiếu THON_A / QTHT_A / XA_A → Blocked Q-EL-01; case ⚠0 số dòng → Blocked đến khi có ngưỡng; lane security → Not test khi chưa gọi tên; ô trống = ô rỗng thật; D-31 cấm bỏ dòng im lặng; D-27 trùng = trùng CCCD, design lệch thì `[PENDING D-27]`. Không đòi BVA giả cho ⚠0.

## Scorecard
| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** (áp đúng EP/BVA/DT/ST) | 7/10 | Tag và priority khớp Phần 2 trên cả 292 case. BVA số dòng giữ ⚠0. Case tuổi gắn BVA nhưng Test Data còn CCCD 12 số và năm/ngày 1990. |
| **Coverage** (độ phủ requirement) | 8/10 | 292 kịch bản = 292 case, ID liên tục, đủ 5 sheet. App phủ đủ A–N vì QA không chọn G1. |
| **Clarity** (độ rõ ràng) | 6/10 | Tên case rõ, tiếng Việt có dấu. Test Data còn «CCCD theo Test Data», «như mô tả», «0912…», serial không số, «SĐT sai». |
| **Completeness** (đầy đủ thông tin) | 4/10 | 195 case nhập thiếu bước mở màn. Happy path và case trùng app thiếu bước dựng / đếm. |
| **Effectiveness** (khả năng bắt bug) | 5/10 | Luật CCCD theo tuổi, trùng CCCD trên app, hết phiên trên app chưa đo được với dữ liệu/bước hiện tại. |
| **Independence** (độc lập giữa các TC) | 6/10 | Mỗi case mới có tiền tố riêng và bước dọn. Case trùng «Hồ sơ A đã có» không tạo A trong case. |
| **Happy path** | 5/10 | HVW_81, HVA_79, HVAT_01, TKN_29 có mặt, P0, đọc lại trường. Kỳ vọng còn «hoặc báo kết quả rõ»; nhiều luồng thiếu bước mở màn. |
| **Overall Quality** | **6/10** | Khung 292/292 khớp Phần 2 và oracle đề xuất/`[CHỐT]`. Cần sửa Test Data tuổi/trùng, bước hết phiên app, happy path và bước mở màn trước khi giao chạy. |

## Happy path (soát trước)

| Luồng | Case | Kết quả soát |
|---|---|---|
| Web TT 1 dòng | HVW_81 | Có P0, 1 dòng nền, đọc mã và từng trường, dọn QA-AUTOTEST. Thiếu mở màn; kỳ vọng bước 1 còn nhánh «hoặc báo kết quả rõ». Xem #1, #7. |
| App TT 1 dòng | HVA_79 | Như HVW_81, thêm Blocked D-30 đúng. Cùng lỗi bước/kỳ vọng. Xem #1, #7. |
| App TT 3 dòng | HVA_80 | Cố ý nhiều dòng, đúng Phần 2. Test Data chưa ghi CCCD/SĐT khác nhau từng dòng. Xem #34. |
| App thôn | HVAT_01 | Có mở app thôn, đọc trường, thôn T_A. Blocked D-30 và Q-EL-01 đúng điều kiện chạy. |
| Tài khoản | TKN_29 | P0, đọc định danh/đơn vị/vai trò, D-27 không chờ tỉnh. Bước chỉ «Nhập tệp», thiếu mở cổng và đếm. Xem #1, #7, #20. |
| Case cũ 3 dòng web | HVHS_09 | Đã thêm mã hồ sơ, từng cột, đơn vị giữ, trạng thái quan sát. Khớp oracle Phần 1. Còn vế CCCD khi mẫu thiếu cột. Xem #23. |
| Case cũ thôn 2 dòng | HVHST_02 | Đã thêm thông báo kết quả và đối chiếu từng trường. Khớp oracle. Cùng vế CCCD. Xem #23. |

## Đối chiếu Phần 2

| Kiểm | Kết quả |
|---|---|
| 292 KB = 292 TC | ✅ `KB_*` duy nhất, không thiếu, không thừa |
| HVW 119 · HVT 6 · HVA 115 · HVAT 2 · TKN 50 | ✅ |
| ID liên tục HVW_01–119, HVT_01–06, HVA_01–115, HVAT_01–02, TKN_01–50 | ✅ |
| Priority và kỹ thuật khớp từng dòng Phần 2 | ✅ 0 lệch |
| Sheet đúng tên yêu cầu | ✅ meta draft |
| Không regenerate HVHS_09–12, HVHST_02/05, UITHV_32–44, UIWBP_05, ELX_120–123, ELX_133 | ✅ case mới dùng prefix HVW/HVT/HVA/HVAT/TKN |
| Không chọn G1 → app đủ A–N | ✅ HVA 115 |
| ⚠0 số dòng | ✅ HVW_105–106, HVA_101–102, TKN_43 Blocked đến khi có số |

| Nhóm Phần 2 | TC | Trạng thái |
|---|---|---|
| HVW A–N | HVW_01–119 | ✅ đủ 119 KB |
| HVT A/C/I/M | HVT_01–06 | ✅ đủ 6 KB |
| HVA A–N | HVA_01–115 | ✅ đủ 115 KB |
| HVAT H/M | HVAT_01–02 | ✅ đủ 2 KB |
| TKN A–N đại diện | TKN_01–50 | ✅ đủ 50 KB |

## Chi tiết từng phát hiện

### #1 · HVW_81, HVA_79, TKN_29 — Happy path chưa chạy và chấm được ngay
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:**
- HVW_81 bước 1 bắt đầu bằng «Chọn tệp…», chưa mở màn nhập. Kỳ vọng bước 1: «Tạo đúng 1 hồ sơ hoặc báo kết quả rõ» — happy path Pass được dù chỉ có thông báo.
- HVA_79 cùng kỳ vọng; bước app là «Chọn tệp…, xử lý dòng nếu có xem trước, lưu».
- TKN_29 bước 1 chỉ «Nhập tệp», bước 2 «Mở tài khoản»; không đếm số tài khoản, không đọc họ tên.
**Đề xuất:**
- HVW_81 bước 1: «1. Mở «Hồ sơ học viên» trên web Trung tâm, tìm nút nhập Excel (không có nút → Blocked, Spec mismatch câu 1). 2. Clone dòng nền: họ tên «QA-AUTOTEST HVW_81 <RUN_ID>», năm sinh 1990 (mẫu ngày sinh thì 15/06/1990), giới tính Nữ đúng danh mục hệ thống, thôn T_A, SĐT kiểu chữ thử chưa dùng, CCCD 12 số thử chưa dùng. Chọn tệp 1 dòng, tải lên, xác nhận nếu UI yêu cầu.» Kỳ vọng bước nhập: «Đúng 1 hồ sơ mang tiền tố case. Không tạo hồ sơ mà chỉ hiện thông báo chung → Failed.»
- HVA_79: thêm bước «Mở app cán bộ, vào «Hồ sơ học viên», bấm «Nhập Excel»»; ngày sinh 15/06/1990; chưa bản dựng → Blocked D-30. Kỳ vọng nhập giống HVW_81.
- TKN_29 bước: «1. Mở cổng quản trị đơn vị, vào màn tài khoản, mở «Nhập từ Excel» (không có nút → Not test câu 29). 2. Nhập tệp 1 dòng nền. 3. Tìm tiền tố case trên lưới. 4. Mở tài khoản, đọc họ tên, định danh, đơn vị, vai trò.» Kỳ vọng: «Đúng 1 tài khoản; bốn trường khớp tệp; dùng được, không chờ tỉnh duyệt (D-27).»

### #2 · HVW_82–84, HVA_81–83 — Case để trống CCCD theo tuổi vẫn điền CCCD 12 số và giữ năm/ngày 1990
**Severity:** 🔴 Critical   **Kỹ thuật:** BVA
**Vấn đề:** Tên case yêu cầu để trống CCCD. Test Data clone dòng nền «năm sinh 1990 (nếu mẫu có ngày sinh thì 15/06/1990)» / app «ngày sinh 15/06/1990» và «CCCD thử 12 số chưa dùng», rồi ghi «Năm sinh/Ngày sinh tương ứng 15/13/14 tuổi; CCCD theo Test Data». Dòng nền chính là Test Data, nên tester điền CCCD và năm 1990. Case không còn đo D-33 Q-EL-11. HVHS_14/15/17 đã ghi `năm hiện tại − 15/13/14` và CCCD để trống. Kỳ vọng bước tìm «Số hồ sơ khớp luật tuổi / ghi nhận năm biên» không chốt 0 hay 1 cho 15 và 13 tuổi.
**Đề xuất:** Thay Test Data và kỳ vọng tìm (ví dụ HVW_82; các ID còn lại đổi tuổi và ID):
- «Clone dòng nền, chỉ đổi: năm sinh = năm hiện tại − 15 (nếu mẫu là ngày sinh: 15/06 của năm hiện tại − 15); ô CCCD rỗng thật. Các cột khác giữ dòng nền. SĐT kiểu chữ thử chưa dùng.»
- HVW_83 / HVA_82: năm/ngày hiện tại − 13, CCCD rỗng thật. Tìm: «1 hồ sơ, CCCD trống».
- HVW_84 / HVA_83: năm/ngày hiện tại − 14, CCCD rỗng thật. Kỳ vọng nhập giữ «ghi nhận, không chấm (D-31 Q-EL-79)».
- HVW_82 / HVA_81 tìm: «0 hồ sơ thiếu CCCD».

### #3 · HVA_94–97 — Case trùng trên app không tạo hồ sơ gốc
**Severity:** 🔴 Critical   **Kỹ thuật:** DT
**Vấn đề:** Test Data ghi «Hồ sơ A» hoặc chỉ «Cùng tên ngày sinh thôn, CCCD khác» / «Cùng SĐT, CCCD khác». Bước chỉ nhập tệp rồi dọn. Không có hồ sơ A thì không đo được trùng CCCD (D-27) hay `[PENDING D-27]`. HVW_99 đã có bước «Tạo hồ sơ A trong case».
**Đề xuất:** Thêm bước 1 cho cả bốn case: «CB_A tạo hồ sơ A «QA-AUTOTEST <ID> <RUN_ID> A», ngày sinh 15/06/1990, giới tính Nữ, thôn T_A, SĐT kiểu chữ thử chưa dùng của A, CCCD 12 số thử chưa dùng của A.» Kỳ vọng: «Có hồ sơ A».
- HVA_94 tệp: 1 dòng cùng CCCD và cùng SĐT với A.
- HVA_95 tệp: 1 dòng cùng CCCD A, SĐT khác.
- HVA_96: tạo A trước; tệp cùng họ tên, cùng ngày sinh, cùng thôn, CCCD khác.
- HVA_97: tạo A trước; tệp cùng SĐT A, CCCD khác.
- Thêm bước tìm sau nhập: HVA_94 «Không có hồ sơ thứ hai»; HVA_96 «Có thêm hồ sơ mới vì khác CCCD (D-27)»; giữ `[PENDING D-27]` nếu design lệch.

### #4 · HVA_108 — Hết phiên sau khi chọn tệp nhưng bước 1 đã lưu
**Severity:** 🔴 Critical   **Kỹ thuật:** ST
**Vấn đề:** Bước 1: «Chọn tệp theo Test Data trên app, xử lý dòng nếu có xem trước, lưu». Bước 2 mới hết phiên và bấm lưu. Hồ sơ có thể đã tạo trước khi hết phiên. HVW_112 đã tách «chưa xác nhận».
**Đề xuất:**
- Bước 1: «Chọn tệp 1 dòng nền trên app, dừng trước khi lưu / xác nhận.» Kỳ vọng: «Đã chọn tệp; chưa có hồ sơ.»
- Bước 2 giữ: «Làm hết phiên (đăng xuất hoặc hết hạn), rồi bấm lưu.» Kỳ vọng: «Không tạo hồ sơ.»
- Bước 3: tìm tiền tố → 0 hồ sơ.

### #5 · HVW_100, HVW_101 — Hồ sơ đối chứng «đã có» không được tạo trong case
**Severity:** 🔴 Critical   **Kỹ thuật:** DT
**Vấn đề:** HVW_100 Test Data «Hồ sơ A đã có»; HVW_101 «Hồ sơ A». Bước không tạo A. R-38 cấm lấy bản ghi có sẵn. Không có A thì nhánh trùng họ tên/SĐT không phát sinh.
**Đề xuất:**
- HVW_100 bước 1: «BGD_A tạo hồ sơ A «QA-AUTOTEST HVW_100 <RUN_ID> A», năm sinh 1990 (mẫu ngày sinh thì 15/06/1990), Nữ, T_A, SĐT kiểu chữ thử chưa dùng của A, CCCD 12 số thử chưa dùng của A.» Tệp: cùng họ tên và năm sinh A, CCCD khác A, SĐT khác A. Kỳ vọng giữ D-27 nhận vì khác CCCD; tìm thấy hồ sơ mới.
- HVW_101 bước 1 tạo A tương tự. Tệp: cùng SĐT A, CCCD khác A. Thêm tiên quyết CCCD_W0. Kỳ vọng `[CHỐT]` chỉ trùng SĐT; tìm không tạo hai hồ sơ im lặng nếu hệ coi là trùng.

### #6 · HVW_16 — Tệp đang mở: kỳ vọng bước 2 rộng hơn câu 12, bước 3 bắt 0 hồ sơ
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Câu 12 đề xuất: báo lỗi dễ hiểu, không tạo bản ghi. Kỳ vọng bước 2 hiện «báo lỗi dễ hiểu hoặc nhận được». Bước 3 luôn «0 hồ sơ». Hai bước mâu thuẫn nếu hệ nhận tệp đang mở và tạo 1 hồ sơ.
**Đề xuất:** Kỳ vọng bước 2: ««theo đề xuất câu 12»: báo lỗi dễ hiểu, không lỗi máy chủ, không tạo bản ghi. Không chấm Pass/Fail phần đề xuất cho đến khi QA/BA chốt. Sàn: không lỗi máy chủ.» Kỳ vọng bước 3 giữ «0 hồ sơ mang tiền tố «QA-AUTOTEST HVW_16 <RUN_ID>»».

### #7 · 195 case nhập không mở màn trước khi chọn/nhập tệp
**Severity:** 🟡 Major   **Kỹ thuật:** Chung
**Vấn đề:** HVW_01–39, HVA_01–39, TKN_01–09 có bước mở màn. Từ HVW_40 / HVA_40, bước bắt đầu bằng «Chọn tệp…», «THON_A nhập…» hoặc «Nhập tệp». R-80: helper dựng bắt đầu bằng điều hướng tới đúng màn. Tester chưa đứng ở màn nhập thì không chạy được case độc lập.
**Đề xuất:** Chèn bước 1 cho mọi ID trong danh sách cuối báo cáo, đánh số lại:
- Web TT: «Mở «Hồ sơ học viên» trên web Trung tâm, tìm nút nhập Excel.»
- Web thôn: «Mở «Hồ sơ học viên» trên web thôn, tìm nút nhập Excel.»
- App TT: «Mở app cán bộ, vào «Hồ sơ học viên», bấm «Nhập Excel».»
- App thôn HVAT_02: «Mở app thôn, vào hồ sơ học viên thôn, tìm chức năng nhập Excel.»
- Tài khoản: «Mở cổng quản trị đơn vị, tìm «Nhập từ Excel» trên màn tài khoản.»
Kỳ vọng bước mở: «Mở được chức năng nhập hoặc Blocked / Not test theo tiên quyết.»

### #8 · HVW_85, HVA_84 — Case ngược 13 tuổi vẫn điền CCCD không ghi năm/ngày
**Severity:** 🟡 Major   **Kỹ thuật:** DT
**Vấn đề:** Test Data vẫn năm 1990 / 15/06/1990 và «CCCD theo Test Data». Case ngược cần dưới 14 tuổi và CCCD có giá trị để đọc lại.
**Đề xuất:** «Năm sinh = năm hiện tại − 13 (app: ngày 15/06 của năm hiện tại − 13). CCCD giữ 12 số thử chưa dùng của case. Các cột khác giữ dòng nền.» Kỳ vọng đề xuất câu 16 giữ nguyên; bước tìm đổi: «Nếu lưu: đúng 1 hồ sơ; mở và đọc CCCD khớp số đã nhập.»

### #9 · HVW_46, HVA_46 — Đo độ dài họ tên «dài dần», không có một giá trị thăm dò
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Câu 22 / R-96: ghi số đo, không bịa mốc. Case bảo «Thử họ tên dài dần» và không đọc lại họ tên đã lưu. R-78 cấm dò lần lượt khi chưa có ngưỡng.
**Đề xuất:** Test Data: «Một tệp 1 dòng, họ tên = «QA-AUTOTEST <ID> <RUN_ID> » + chuỗi «Nguyễn» sao cho tổng độ dài đúng 80 ký tự (giá trị thăm dò, không phải ngưỡng spec).» Bước: nhập; mở hồ sơ nếu tạo; ghi độ dài lưu được hoặc thông báo từ chối. Kỳ vọng: «quan sát độ dài nhận được; không Pass/Fail theo 80 hay theo mốc tự đặt.»

### #10 · HVW_50, HVA_50 — SĐT thừa một chữ số thiếu bước tìm/đọc và thiếu số cụ thể
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** HVW_49 có bước tìm và «không lưu số sai lệch im lặng». HVW_50 / HVA_50 chỉ nhập rồi dọn. Test Data «SĐT thừa 1 chữ số» không nêu số nền và số thử.
**Đề xuất:** Test Data: «SĐT nền kiểu chữ 10 chữ số thử chưa dùng; ô thử = số nền thêm đúng 1 chữ số ở cuối (11 chữ số). Ghi cả hai số vào Test Data lúc chạy.» Thêm bước: «Tìm tiền tố; nếu có hồ sơ thì mở và đọc SĐT.» Kỳ vọng: «[CHỐT] từ chối hay nhận; nếu lưu thì ghi SĐT thực tế; không lưu lệch im lặng so với tệp.»

### #11 · HVW_53, HVA_53 — SĐT kiểu chữ ghi «0912…»
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** Đại diện EP bị cắt. Không đối chiếu được số 0 đầu với một số đủ 10 chữ số.
**Đề xuất:** Test Data: «Ô SĐT kiểu chữ: 10 chữ số bắt đầu 0, thử chưa dùng; chép nguyên số đã nhập.» Kỳ vọng bước đọc: «SĐT còn đúng số đã nhập, không mất số 0 đầu.»

### #12 · HVW_69, HVA_67 — Ngày serial General không có số serial; HVA_67 không đọc hồ sơ
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Test Data chỉ «Ngày sinh serial General» / «Serial General». Không có số thì tester không clone được tệp. HVA_67 dừng ở bước nhập.
**Đề xuất:** Test Data: «Ô ngày sinh kiểu General, giá trị số 33038 (tương ứng 15/06/1990 trên Excel hệ 1900).» Kỳ vọng giữ `[CHỐT]` câu 18. HVA_67 thêm bước: «Mở hồ sơ nếu tạo, đọc ngày sinh thực tế.» Kỳ vọng: «Nếu lưu: ghi ngày hệ thống hiểu được.»

### #13 · HVA_89 — Test Data «Cố ý nhiều dòng như mô tả»; thiếu bước tìm
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Tên case mô tả dòng 2 hợp lệ, dòng 3 trống, dòng 4 lỗi, nhưng Test Data không liệt kê giá trị. Không có bước tìm hồ sơ. HVW_89 đã ghi họ tên OK, dòng trống, SĐT sai (vẫn cần cụ thể hóa — xem #33, #41).
**Đề xuất:** «Cố ý nhiều dòng: dòng 2 «QA-AUTOTEST HVA_89 <RUN_ID> OK» đủ cột nền, SĐT và CCCD thử riêng của dòng 2; dòng 3 mọi ô rỗng thật; dòng 4 họ tên «QA-AUTOTEST HVA_89 <RUN_ID> L», SĐT «09#12@3456», các cột khác như dòng nền.» Thêm bước tìm tiền tố; kỳ vọng `[CHỐT]` số dòng được báo + không bỏ dòng im lặng.

### #14 · HVA_90 — «Lần 1 lỗi, lần 2 sửa» không nêu giá trị; thiếu tìm sau lần 2
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:** Không biết lần 1 sai cột nào. HVW_90 ít ra ghi «SĐT sai» / «SĐT hợp lệ». Không có bước tìm hồ sơ sau lần 2.
**Đề xuất:** «Lần 1: 1 dòng nền, SĐT «09#12@3456». Lần 2: cùng tệp, SĐT kiểu chữ thử chưa dùng.» Bước 1 kỳ vọng: «Lần 1 báo lỗi, 0 hồ sơ.» Bước 2: «Sửa SĐT thành số hợp lệ đã ghi, nhập lại; không bỏ dòng im lặng.» Thêm bước tìm: «1 hồ sơ nếu lần 2 nhận.»

### #15 · HVA_93 — Nhật ký không có bước mở nhật ký
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** HVW_98 có «Mở nhật ký thao tác nếu có». HVA_93 chỉ nhập tệp, kỳ vọng «quan sát: ghi nhận nhật ký (câu 13)». Không bước thì không ghi nhận được người nhập, thời điểm, số dòng.
**Đề xuất:** Thêm bước 2: «Mở nhật ký thao tác trên app nếu có.» Kỳ vọng: «quan sát: ghi nhận người nhập, thời điểm, số dòng (câu 13), không chấm. Không có màn nhật ký → ghi nhận, sàn không lỗi máy chủ.»

### #16 · HVW_88, TKN_34 — Case báo dòng/cột/lý do không tìm lại bản ghi; TKN_34 không nêu giá trị điện thoại
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** HVW_88 nhập SĐT «09#12@3456» rồi dọn, không tìm 0 hồ sơ. TKN_34 Test Data «1 dòng điện thoại đặc biệt» không ghi «09#12@3456», cũng không tìm lưới.
**Đề xuất:**
- HVW_88 thêm bước tìm tiền tố. Kỳ vọng: «0 hồ sơ.»
- TKN_34 Test Data: «Điện thoại «09#12@3456», các cột khác dòng nền.» Thêm bước tìm. Kỳ vọng: «0 tài khoản.»

### #17 · HVW_86, HVA_85 — Thiếu phiếu đồng ý không có nhánh mẫu/UI không có chỗ ghi
**Severity:** 🟡 Major   **Kỹ thuật:** DT
**Vấn đề:** Test Data «nếu mẫu/UI có chỗ» nhưng bước chỉ nhập. HVHS_19 kiểm chỗ ghi nhận trên form. Import chưa biết mẫu có cột phiếu.
**Đề xuất:** Bước 1: «Đối chiếu mẫu và UI nhập: có cột hoặc ô phiếu giấy đồng ý không.» Kỳ vọng: «Không có chỗ ghi nhận → Not test kèm lý do.» Bước nhập giữ D-33 Q-EL-73: cảnh báo, không chặn, 1 hồ sơ nếu dòng hợp lệ.

### #18 · HVW_41, HVA_41 — C07 không có lối khi mọi cột đều bắt buộc
**Severity:** 🟡 Major   **Kỹ thuật:** DT
**Vấn đề:** Test Data «chỉ một cột không * (nếu có) giữ giá trị». Nếu W0/form không còn cột tùy chọn, tester không dựng được dòng. Case vẫn kỳ vọng 0 hồ sơ.
**Đề xuất:** Kỳ vọng bước đọc cột *: «Không còn cột không bắt buộc → Not test kèm lý do. Có cột tùy chọn thì để mọi cột * rỗng thật, chỉ điền đúng một cột tùy chọn (ghi tên cột lúc chạy).»

### #19 · HVW_115, HVA_111 — Payload công thức thiếu ngoặc để tính ra 2
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Ô chữ «=1+1&QA-AUTOTEST …». Công thức hợp lệ cần `=1+1&"{T}"` thì Excel mới ra `2` + tiền tố (learnings ELX, QA chọn sửa). Payload sai cú pháp làm kỳ vọng «không thành 2…» luôn đạt. Phần 4 ghi payload lane security `=1+1&«QA-AUTOTEST …»` — vẫn không phải công thức hợp lệ.
**Đề xuất:** Test Data: «Ô họ tên kiểu chữ, giá trị `=1+1&"QA-AUTOTEST HVW_115 <RUN_ID>"`.» Kỳ vọng: «Lưu nguyên chuỗi hoặc từ chối; không hiện `2QA-AUTOTEST HVW_115 <RUN_ID>`.» Làm tương tự HVA_111.

### #20 · TKN_10–14, TKN_17, TKN_20–49 (các case «Nhập tệp») — Không chọn tệp; nhiều case không đếm sau nhập
**Severity:** 🟡 Major   **Kỹ thuật:** Chung
**Vấn đề:** Ngoài #7, nhiều case TKN bước chỉ «Nhập tệp» / «Nhập lần 1» / «Nhập, bấm xác nhận hai lần». TKN_33 (lẫn đúng/lỗi) không đếm tài khoản sau nhập. TKN_36 không tìm lưới sau hai dòng trùng định danh. TKN_37 không đếm sau nhập lại. TKN_32 không mở tài khoản để ghi cách kiêm nhiệm. TKN_35 tạo A nhưng không tìm sau nhập trùng.
**Đề xuất:**
- Mọi case TKN nhập: bước chọn tệp theo Test Data, tải lên, xác nhận nếu UI yêu cầu.
- TKN_33 thêm tìm tiền tố. Kỳ vọng: «Báo dòng thiếu định danh; tổng thành công + lỗi (+ bỏ qua) = 2; số tài khoản = 0 hoặc 1 tùy lưu dòng đúng hay hủy cả tệp (D-31).»
- TKN_36 thêm tìm. Kỳ vọng: «Không có hai tài khoản cùng định danh.»
- TKN_37 thêm tìm. Kỳ vọng: «Đúng 1 tài khoản.»
- TKN_32 thêm bước mở tài khoản nếu tạo. Kỳ vọng `[CHỐT]` câu 33 giữ; ghi số tài khoản và đơn vị thực tế.
- TKN_35 thêm tìm. Kỳ vọng: «Không có tài khoản thứ hai cùng định danh A.»

### #21 · TKN_31 — Kỳ vọng vừa từ chối vừa ghi nhận
**Severity:** 🟡 Major   **Kỹ thuật:** DT
**Vấn đề:** Phần 2 có kịch bản «Vai cán bộ thôn nhưng đơn vị không phải thôn». Kỳ vọng hiện «Từ chối tổ hợp vai thôn với đơn vị không phải thôn (câu 31) hoặc ghi nhận nếu UI cho chọn» — hai nhánh đều chấp nhận, không sàn rõ. Câu 31 không chốt tổ hợp này.
**Đề xuất:** Kỳ vọng: «`[CHỐT]` Ghi nhận từ chối, nhận, hay UI không cho chọn tổ hợp này. Sàn: không lỗi máy chủ; không tạo tài khoản im lặng với đơn vị/vai lệch tệp. Nếu tạo: mở tài khoản, ghi đơn vị và vai thực tế.»

### #22 · TKN_39 — Mục tiêu tài khoản xã bị thay bằng dòng nền cán bộ Trung tâm
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:** Tên case và D-27 nói tài khoản xã dùng được, không chờ tỉnh duyệt. Test Data: «Vai/đơn vị xã nếu mẫu cho phép; không thì dùng dòng nền cán bộ Trung tâm». Đổi sang Trung tâm thì không còn đo câu 32.
**Đề xuất:** Test Data: «1 dòng: đơn vị = UBND xã A (tên thật trên hệ thống), vai = cán bộ xã / UBND xã đúng danh mục, định danh chưa dùng, điện thoại thử chưa dùng. Mẫu không có đơn vị/vai xã → Blocked, ghi W0, không đổi sang cán bộ Trung tâm.» Bước 2: «Đăng xuất QTHT_A, đăng nhập bằng định danh vừa nhập nếu hệ cấp mật khẩu tạm; không có mật khẩu → ghi nhận cách kích hoạt, không chấm vế đăng nhập.» Kỳ vọng bước 1 giữ D-27.

### #23 · HVHS_09, HVHST_02 — Sửa đọc CCCD nhưng chưa Blocked khi mẫu không có cột CCCD
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** Phần 1 yêu cầu đọc lại đủ cột kể cả CCCD. Câu 17: mẫu không có cột CCCD thì case CCCD Blocked (Q-EL-159). Hai case cũ kỳ vọng «CCCD khớp từng dòng» mà không có lối Blocked vế CCCD. Các sửa khác đã khớp oracle: HVHS_09 đọc mã + đơn vị giữ; HVHS_10 tệp trùng 1 dòng + tệp đối chứng; HVHS_11 tổng thành công + lỗi = 2; HVHST_02 thông báo + đối chiếu trường.
**Đề xuất:** Thêm tiên quyết: «W0 không thấy cột CCCD trên mẫu → riêng vế đối chiếu CCCD Blocked (câu 17, Q-EL-159); các cột còn lại vẫn chấm.» Kỳ vọng bước mở hồ sơ giữ nguyên danh sách trường, thêm câu Blocked vế CCCD.

### #24 · UITHV_32–44 — Ghi dữ liệu trùng đã khớp; chưa có bước tạo hồ sơ gốc C0/S0
**Severity:** 🟡 Major   **Kỹ thuật:** ST / CL
**Vấn đề:** Các sửa đã khớp oracle Phần 1: UITHV_32 ghi T1 cùng CCCD+SĐT, T2 cùng CCCD khác SĐT và `[PENDING D-27]`; UITHV_35/37/38/39 đổi tệp 1 dòng (R-93); UITHV_36/40 gắn `[PENDING D-27]` cho «Thêm hồ sơ mới» lệch HVHS_05; UITHV_42 xử lý hết dòng chờ trước khi lưu. Tiên quyết module vẫn «Hồ sơ gốc … CCCD thử C0, SĐT thử S0» nhưng không bước tạo gốc, C0/S0 không ra số. Không có gốc thì dòng trùng không phát sinh.
**Đề xuất:** Thêm bước 1 cho UITHV_32–36, 40–44: «CB_A tạo hồ sơ gốc «QA-AUTOTEST <ID> <RUN_ID> gốc», ngày sinh 15/06/1990, Nữ, T_A, CCCD C0 = 12 số thử chưa dùng bắt đầu 000, SĐT S0 = 10 số thử chưa dùng bắt đầu 0 kiểu chữ. S2 = SĐT thử khác S0.» Kỳ vọng: «Có hồ sơ gốc.» Giữ nguyên nội dung PENDING D-27 và tệp 1 dòng đã sửa. UITHV_37–39 không phụ thuộc trùng: bỏ GOC khỏi tiên quyết các case đó.

### #25 · HVW_03, HVA_03 — Lệch dấu `*` mẫu/form ghi Spec mismatch thay vì Failed (R-99)
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** R-99: trường bắt buộc thiếu `*` hoặc lệch `*` → Failed. Kỳ vọng bước 3: «lệch thì ghi Spec mismatch, không tự đổi oracle». Spec mismatch dùng khi design lệch D-xx.
**Đề xuất:** Kỳ vọng bước 3: «Cột `*` trên mẫu khớp trường `*` trên form thêm học viên. Trường form có `*` mà mẫu không có, hoặc ngược lại → Failed, chép hai danh sách. Không tự đổi oracle trường bắt buộc (vẫn theo dấu `*` form, D-31 Q-EL-66).»

### #26 · TKN_42 — Đo dung lượng chỉ đọc UI, không thử tệp
**Severity:** 🟡 Major   **Kỹ thuật:** BVA
**Vấn đề:** Phần 2 / Phần 5: đo dung lượng quanh giới hạn UI theo cả 1024² và 10⁶. HVW_107 có bước thử quanh mốc. TKN_42 bước 1 chỉ «Đọc giới hạn UI».
**Đề xuất:** Thêm bước: «Nếu UI ghi số chưa rõ đơn vị: thử tệp ít dòng quanh cả n×1024² và n×10^6 byte, nhỏ hơn 1 / đúng / lớn hơn 1. UI không ghi số: tải một tệp lớn về dung lượng, ít dòng, ghi dung lượng nhận được.» Kỳ vọng: «quan sát từng mốc; không chọn một cách hiểu để chấm Pass/Fail (câu 4, R-96).»

### #27 · TKN_48 — Lane security lấy mẫu request quá mơ hồ
**Severity:** 🟡 Major   **Kỹ thuật:** AUTHZ
**Vấn đề:** HVW_113: phiên có quyền nhập 1 dòng đối chứng, Copy as cURL, gửi lại token GV_A, 4xx kỳ vọng 403, 400 antiforgery → Blocked. TKN_48 bước 1 «Lấy mẫu request bằng phiên có quyền», kỳ vọng chỉ «Đối chứng»; bước 2 thiếu «kỳ vọng 403» và nhánh antiforgery. Vẫn Not test khi chưa gọi lane — đúng luật chạy.
**Đề xuất:**
- Bước 1: «QTHT_A nhập 1 dòng đối chứng «QA-AUTOTEST TKN_48 <RUN_ID> DC», Copy as cURL request nhập.» Kỳ vọng: «Đối chứng tạo được tài khoản hoặc 2xx.»
- Bước 2: «Gửi lại cùng request bằng token GV_A, giữ cookie/token đúng phiên GV_A.» Kỳ vọng: «4xx (kỳ vọng 403), KHÔNG 2xx tạo tài khoản. 400 antiforgery → Blocked.»

### #28 · HVT_06 — Cảnh báo trùng thôn khác chưa nói SĐT và chưa đối chứng cảnh báo có hiện
**Severity:** 🟡 Major   **Kỹ thuật:** AUTHZ
**Vấn đề:** Test Data «Tệp THON_A trùng CCCD với B» không nói SĐT giống hay khác. D-27 / HVHS_04–05 xử lý khác nhau. Kỳ vọng «Cảnh báo không lộ CCCD đầy đủ» không có đối chứng dương: cảnh báo phải hiện trước khi chấm vế che (R-87). Bước «CB_A tạo hồ sơ B thôn T_B» chưa đủ trường.
**Đề xuất:** «CB_A tạo hồ sơ B «QA-AUTOTEST HVT_06 <RUN_ID> B» thôn T_B, năm sinh 1990, Nữ, SĐT và CCCD thử riêng của B. Tệp THON_A: 1 dòng T_A, cùng CCCD B, SĐT khác B.» Bước 2 kỳ vọng: «Có cảnh báo trùng (đối chứng có cảnh báo). Trên cảnh báo, CCCD hồ sơ B chỉ dạng che, không đủ 12 số (D-33 Q-EL-11, đối chứng HVHST_07). Không hiện cảnh báo → Blocked vế che CCCD, ghi nhận.»

### #29 · HVA_98, HVA_99, HVA_100 — Trùng trong tệp / nhập lại / hai phiên không đếm hồ sơ
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** HVW_102/103/104 có bước tìm và đếm. HVA_98 hai dòng trùng không tìm. HVA_99 nhập hai lần rồi dọn. HVA_100 «Hai phiên cùng nhập» Test Data «Hai phiên cùng người», không nêu CCCD/SĐT chung, không tìm.
**Đề xuất:**
- HVA_98 Test Data: «Cố ý nhiều dòng: «QA-AUTOTEST HVA_98 <RUN_ID> A» và «… B», cùng CCCD, cùng SĐT.» Thêm bước tìm. Kỳ vọng đề xuất câu 24 + «Không tạo hai hồ sơ im lặng.»
- HVA_99 thêm bước tìm. Kỳ vọng: «Đúng 1 hồ sơ hoặc báo trùng rõ; không nhân đôi im lặng.» Giữ `[PENDING D-27]`.
- HVA_100 Test Data: «Hai phiên CB_A và BGD_A cùng nhập 1 dòng, cùng CCCD, cùng SĐT, họ tên «QA-AUTOTEST HVA_100 <RUN_ID>».» Thêm bước tìm. Kỳ vọng đề xuất câu 24 + đếm hồ sơ.

### #30 · HVW_99, HVT_03, HVT_04, TKN_35 — Bước tạo gốc không nêu trường / người tạo đủ
**Severity:** 🟡 Major   **Kỹ thuật:** DT
**Vấn đề:** Có bước tạo gốc nên không Critical như #5, nhưng «Tạo hồ sơ A trong case» / «CB_A tạo hồ sơ A» / «Tạo hồ sơ A» / «Tạo tài khoản A trong case» không ghi vai, trường bắt buộc, CCCD/SĐT. HVT_04 còn thiếu tiên quyết W0 không có cột CCCD → Blocked, và thiếu bước tìm không có hồ sơ thứ hai.
**Đề xuất:** Thay bước tạo:
- HVW_99: «BGD_A tạo hồ sơ A «QA-AUTOTEST HVW_99 <RUN_ID> A», năm sinh 1990 (mẫu ngày sinh thì 15/06/1990), Nữ, T_A, SĐT và CCCD thử của A. Tệp 1 dòng: CCCD giống A, SĐT khác A.»
- HVT_03 / HVT_04: «CB_A tạo hồ sơ A đủ dòng nền, thôn T_A, SĐT và CCCD ghi rõ. Tệp THON_A 1 dòng trùng theo đúng nhánh case.» Thêm CCCD_W0. Sau nhập: «Tìm tiền tố; không có hồ sơ thứ hai im lặng.»
- TKN_35: «QTHT_A tạo tài khoản A «QA-AUTOTEST TKN_35 <RUN_ID> A», định danh chưa dùng, đơn vị Trung tâm xã A, vai cán bộ Trung tâm, điện thoại thử. Tệp trùng định danh A.»

### #31 · HVW_55, HVW_56, HVA_55, HVA_56 — CCCD 11 / 13 chữ số không ghi số cụ thể
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** Test Data chỉ «CCCD 11 số» / «CCCD 13 số». Tester không biết nhập chuỗi nào để ghi nhận `[CHỐT]` câu 21.
**Đề xuất:**
- 11 số: «CCCD «00000000055» (11 chữ số).»
- 13 số: «CCCD «0000000000556» (13 chữ số).»
- Thêm bước tìm; nếu có hồ sơ thì đọc CCCD thực tế. Kỳ vọng `[CHỐT]` giữ nguyên.

### #32 · HVW_01–03, HVW_25, HVA_01–03, HVA_25, nhóm thôn F/I06 — Tiên quyết lặp
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** Dòng «Dùng mẫu tải từ hệ thống…» xuất hiện hai lần trên HVW_01–03, HVW_25, HVA_01–03, HVA_25. Dòng «T_A, T_B là hai thôn…» lặp trên HVW_72, 76–80, 92 và HVA_70, 74–78. Không đổi nghĩa, gây nhiễu khi đọc.
**Đề xuất:** Giữ một dòng MAU: «Dùng mẫu tải từ hệ thống (D-31 Q-EL-69); không có mẫu → Blocked.» Giữ một dòng T_A/T_B.

### #33 · HVW_90, HVW_89, HVW_95 — «SĐT sai» chưa neo vào một giá trị
**Severity:** 🟢 Minor   **Kỹ thuật:** ST / EG / CL
**Vấn đề:** HVW_88 đã dùng «09#12@3456». HVW_90 «SĐT sai», HVW_89 «dòng 4 SĐT sai», HVW_95 «1 dòng SĐT sai» không lặp lại giá trị đó.
**Đề xuất:** Cả ba Test Data ghi «SĐT «09#12@3456»». HVW_90 lần 2: «SĐT kiểu chữ thử chưa dùng (ghi số lúc chạy)».

### #34 · HVA_80, TKN_30 — Happy path nhiều dòng chưa ghi khóa khác nhau từng dòng
**Severity:** 🟢 Minor   **Kỹ thuật:** EP
**Vấn đề:** HVA_80 liệt kê X1/X2/X3 nhưng không nói CCCD và SĐT khác nhau. TKN_30 đã ghi định danh khác nhau, chưa ghi điện thoại từng dòng. HVHS_09 đã ghi CCCD và SĐT khác nhau.
**Đề xuất:** HVA_80: «X1/X2/X3 mỗi dòng SĐT và CCCD thử riêng, chưa dùng; ngày sinh 15/06/1990, Nữ, T_A.» TKN_30: mỗi dòng một điện thoại thử chưa dùng, ghi ba số lúc chạy.

### #35 · HVW_80, HVA_78 — Thôn bằng mã: «nếu hệ có mã» chưa Not test
**Severity:** 🟢 Minor   **Kỹ thuật:** EP
**Vấn đề:** Test Data phụ thuộc hệ có mã thôn. Không bước kiểm; `[CHỐT]` vẫn chạy với ô tên.
**Đề xuất:** Bước 1: «Đọc danh mục thôn trên hệ thống: có mã tách tên không.» Kỳ vọng: «Không có mã → Not test kèm lý do. Có mã → điền đúng mã của T_A vào ô thôn.»

### #36 · HVW_49, HVA_49 — SĐT thiếu một chữ số chưa ghi số nền và số thử
**Severity:** 🟢 Minor   **Kỹ thuật:** EP
**Vấn đề:** «thiếu 1 chữ số so với số thử dòng nền» trong khi dòng nền không chốt số.
**Đề xuất:** «SĐT nền kiểu chữ 10 chữ số thử chưa dùng; ô thử = bỏ chữ số cuối của số nền (9 chữ số). Ghi cả hai số lúc chạy.» Giữ `[CHỐT]` câu 20.

### #37 · TKN_23 — «Ô số mất 0 đầu» không có số
**Severity:** 🟢 Minor   **Kỹ thuật:** EG
**Vấn đề:** HVW_52 ghi «912345678 (mất 0 đầu của 0912345678)». TKN_23 chỉ «Ô số mất 0 đầu».
**Đề xuất:** «Điện thoại ô kiểu số: bỏ số 0 đầu của số nền 10 chữ số (ghi cả số gốc và số ô kiểu số lúc chạy).» Giữ `[CHỐT]`; nếu tạo thì đọc số thực tế.

### #38 · HVW_54–56, HVA_54–56 — Case CCCD sai định dạng không tìm/đọc lại
**Severity:** 🟢 Minor   **Kỹ thuật:** EP
**Vấn đề:** Các case `[CHỐT]` câu 21 chỉ nhập rồi dọn. Nếu hệ lưu im lặng thì khó thấy. Câu 20 đã có sàn «không lưu sai lệch im lặng» ở case mất số 0.
**Đề xuất:** Thêm bước tìm tiền tố; nếu có hồ sơ thì đọc CCCD. Kỳ vọng: «Ghi CCCD thực tế; `[CHỐT]` câu 21.»

### #39 · HVW_91 — Quan sát xem trước chưa nói nếu hệ lưu ngay
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** HVW_91 nhập 1 dòng nền để xem có bước xem trước. Nếu hệ lưu ngay không xem trước, hồ sơ được tạo; bước dọn theo tiền tố vẫn đúng. Kỳ vọng bước nhập chỉ quan sát.
**Đề xuất:** Kỳ vọng bước 1 thêm: «Ghi nhận có/không xem trước. Nếu hệ lưu ngay: đúng 1 hồ sơ dòng nền; dọn sau case.»

### #40 · UITHV_37 — Test Data «SĐT thiếu số» chưa ra số
**Severity:** 🟢 Minor   **Kỹ thuật:** EG
**Vấn đề:** Đã đổi tệp 1 dòng (R-93) đúng oracle. «SĐT thiếu số» chưa ghi số cụ thể để bước «nhập SĐT còn sai» lặp lại được.
**Đề xuất:** «Tệp 1 dòng: SĐT 9 chữ số (ghi số lúc chạy); các cột khác hợp lệ. Bước sửa: nhập lại số 9 chữ số khác, vẫn sai.»

### #41 · HVW_89 — Dòng 3 ghi «trống» thay vì ô rỗng thật
**Severity:** 🟢 Minor   **Kỹ thuật:** EG
**Vấn đề:** R-93: ô trống = ô rỗng thật. Test Data «dòng 3 trống» dễ bị hiểu là ghi chữ vào ô.
**Đề xuất:** «dòng 3 mọi ô rỗng thật (không ghi chữ «trống» / «null»).»

## Đối chiếu case cũ với oracle Phần 1

| Case | Yêu cầu sửa | Kết quả |
|---|---|---|
| HVHS_09 | Đọc lại từng cột, mã hồ sơ, đơn vị giữ | ✅ đã sửa; còn #23 vế CCCD khi thiếu cột |
| HVHS_10 | Tệp trùng 1 dòng; đối chứng tệp riêng (R-93) | ✅ |
| HVHS_11 | Tổng thành công + lỗi = tổng dòng | ✅ |
| HVHST_02 | Thông báo kết quả + đối chiếu từng trường | ✅ đã sửa; còn #23 |
| UITHV_32–44 | Ghi dữ liệu hai dòng trùng; `[PENDING D-27]` | ✅ chữ oracle; còn #24 dựng gốc |
| UITHV_35, 37, 38, 39 | Tệp một dòng | ✅ còn #40 số SĐT UITHV_37 |
| UITHV_42 | Xử lý hết dòng trước khi lưu | ✅ |
| UITHV_36, 40 | `[PENDING D-27]` «Thêm hồ sơ mới» lệch HVHS_05 | ✅ |

HVHS_12, HVHST_05 không nằm danh sách sửa đợt này; không mở lại.

## Missing Test Cases
Không thiếu so với 292 kịch bản Phần 2 đã duyệt. Các mục 13.7 mà Phần 2 cố ý không bung cho HVT / HVAT / TKN (đại diện) không tính Missing. Ngưỡng số dòng giữ ⚠0, không thêm BVA giả.

## Duplicated Test Cases
Không có cặp TC mới trùng hẳn (cùng bước + cùng dữ liệu + cùng kỳ vọng). HVW_81 (1 dòng) và HVHS_09 (3 dòng) khác số dòng, giữ cả hai. HVA_* validate ô giữ vì QA không chọn G1.

## Weak Assertions
Đã đưa vào #1 (happy path «hoặc báo kết quả rõ»), #6 (HVW_16), #21 (TKN_31 hai nhánh). Các expected «theo đề xuất câu n» / `[CHỐT]` / quan sát / chờ BA giữ đúng R-92, không đưa vào Weak nếu đã có sàn không lỗi máy chủ và không bỏ dòng im lặng.

## Coverage Report
### Kỹ thuật (case mới)
| Sheet | Ghi chú phủ |
|---|---|
| HVW | Đủ A–N theo Phần 2; L01–L02 ⚠0 Blocked |
| HVA | Đủ A–N, không G1; trùng gắn `[PENDING D-27]` |
| HVT / HVAT | Chỉ phần khác theo Phần 2 |
| TKN | Đại diện 13.7; L02 ⚠0 Blocked |

### Điều kiện chạy (không phải lỗi gen)
| Check | Covered? | Ghi chú |
|---|---|---|
| Live 24/12 chưa nút nhập | Có trên case web | Blocked Spec mismatch |
| App chưa bản dựng | Có trên HVA/HVAT/UITHV | Blocked D-30 |
| Thiếu TK thôn / quản trị / xã | Có Q-EL-01 | Blocked |
| Lane security | HVW_113–116, HVA_109–112, TKN_48–49 | Not test khi chưa gọi tên |
| Ô trống = rỗng thật | Có trên nhóm C | R-93 |
| Một điều kiện một dòng | Có, trừ case cố ý nhiều dòng | R-93 |

## Bảng đầy đủ #1..#41

| # | Mức | TC-ID | Vấn đề ngắn |
|---|---|---|---|
| 1 | Major | HVW_81, HVA_79, TKN_29 | Happy path thiếu mở màn / kỳ vọng «hoặc báo kết quả rõ» / TKN thiếu đếm |
| 2 | Critical | HVW_82–84, HVA_81–83 | Để trống CCCD theo tuổi nhưng Test Data vẫn CCCD 12 số và năm/ngày 1990 |
| 3 | Critical | HVA_94–97 | Case trùng app không tạo hồ sơ A |
| 4 | Critical | HVA_108 | Hết phiên nhưng bước 1 đã lưu |
| 5 | Critical | HVW_100, HVW_101 | Hồ sơ A không được tạo trong case |
| 6 | Major | HVW_16 | Kỳ vọng bước 2 rộng hơn câu 12, bước 3 bắt 0 hồ sơ |
| 7 | Major | 195 case nhập thiếu mở màn | Danh sách ID ở cuối mục này |
| 8 | Major | HVW_85, HVA_84 | Case ngược 13 tuổi thiếu năm/ngày cụ thể |
| 9 | Major | HVW_46, HVA_46 | Đo độ dài «dài dần», không một giá trị thăm dò |
| 10 | Major | HVW_50, HVA_50 | SĐT thừa số thiếu số cụ thể và bước đọc lại |
| 11 | Major | HVW_53, HVA_53 | SĐT «0912…» bị cắt |
| 12 | Major | HVW_69, HVA_67 | Serial General không có số 33038; HVA_67 không đọc hồ sơ |
| 13 | Major | HVA_89 | Test Data «như mô tả»; thiếu tìm |
| 14 | Major | HVA_90 | Lần 1 lỗi không nêu giá trị; thiếu tìm |
| 15 | Major | HVA_93 | Không mở nhật ký |
| 16 | Major | HVW_88, TKN_34 | Báo lỗi không tìm lại; TKN thiếu giá trị ĐT |
| 17 | Major | HVW_86, HVA_85 | Phiếu đồng ý thiếu nhánh Not test |
| 18 | Major | HVW_41, HVA_41 | C07 không lối khi mọi cột bắt buộc |
| 19 | Major | HVW_115, HVA_111 | Payload `=1+1&T` thiếu ngoặc công thức |
| 20 | Major | TKN_10–49 (case «Nhập tệp») | Thiếu chọn tệp / đếm sau nhập |
| 21 | Major | TKN_31 | Kỳ vọng vừa từ chối vừa ghi nhận |
| 22 | Major | TKN_39 | Đổi sang tài khoản Trung tâm, mất mục tiêu xã |
| 23 | Major | HVHS_09, HVHST_02 | Đọc CCCD chưa Blocked khi mẫu thiếu cột |
| 24 | Major | UITHV_32–44 | Sửa oracle đúng; thiếu bước tạo hồ sơ gốc C0/S0 |
| 25 | Major | HVW_03, HVA_03 | Lệch `*` ghi Spec mismatch, R-99 cần Failed |
| 26 | Major | TKN_42 | Đo dung lượng chỉ đọc UI |
| 27 | Major | TKN_48 | Mẫu request security mơ hồ hơn HVW_113 |
| 28 | Major | HVT_06 | Trùng thôn khác chưa chốt SĐT và đối chứng cảnh báo |
| 29 | Major | HVA_98, HVA_99, HVA_100 | Không đếm hồ sơ sau trùng / nhập lại / hai phiên |
| 30 | Major | HVW_99, HVT_03, HVT_04, TKN_35 | Bước tạo gốc thiếu trường |
| 31 | Major | HVW_55, HVW_56, HVA_55, HVA_56 | CCCD 11/13 số không ghi số cụ thể |
| 32 | Minor | HVW_01–03, HVW_25, HVA_01–03, HVA_25, nhóm thôn | Tiên quyết MAU / T_A T_B lặp |
| 33 | Minor | HVW_90, HVW_89, HVW_95 | «SĐT sai» chưa neo «09#12@3456» |
| 34 | Minor | HVA_80, TKN_30 | Nhiều dòng thiếu SĐT/CCCD hoặc ĐT từng dòng |
| 35 | Minor | HVW_80, HVA_78 | Thôn bằng mã chưa Not test khi hệ không có mã |
| 36 | Minor | HVW_49, HVA_49 | SĐT thiếu số chưa ghi số nền/số thử |
| 37 | Minor | TKN_23 | Mất số 0 đầu không ghi số |
| 38 | Minor | HVW_54–56, HVA_54–56 | CCCD sai định dạng không đọc lại |
| 39 | Minor | HVW_91 | Quan sát xem trước chưa nói nếu hệ lưu ngay |
| 40 | Minor | UITHV_37 | «SĐT thiếu số» chưa ra số cụ thể |
| 41 | Minor | HVW_89 | «dòng 3 trống» chưa ghi ô rỗng thật |

### Danh sách 195 ID thuộc #7
HVW_40, HVW_41, HVW_42, HVW_43, HVW_44, HVW_45, HVW_46, HVW_47, HVW_48, HVW_49, HVW_50, HVW_51, HVW_52, HVW_53, HVW_54, HVW_55, HVW_56, HVW_57, HVW_58, HVW_59, HVW_60, HVW_61, HVW_62, HVW_63, HVW_64, HVW_65, HVW_66, HVW_67, HVW_68, HVW_69, HVW_70, HVW_71, HVW_72, HVW_73, HVW_74, HVW_75, HVW_76, HVW_77, HVW_78, HVW_79, HVW_80, HVW_81, HVW_82, HVW_83, HVW_84, HVW_85, HVW_86, HVW_87, HVW_88, HVW_89, HVW_90, HVW_91, HVW_92, HVW_93, HVW_94, HVW_95, HVW_96, HVW_97, HVW_98, HVW_99, HVW_100, HVW_101, HVW_102, HVW_103, HVW_104, HVW_105, HVW_106, HVW_107, HVW_108, HVW_109, HVW_110, HVW_111, HVW_112, HVW_113, HVW_114, HVW_115, HVW_116, HVW_118, HVT_02, HVT_03, HVT_04, HVT_05, HVT_06, HVA_40, HVA_41, HVA_42, HVA_43, HVA_44, HVA_45, HVA_46, HVA_47, HVA_48, HVA_49, HVA_50, HVA_51, HVA_52, HVA_53, HVA_54, HVA_55, HVA_56, HVA_57, HVA_58, HVA_59, HVA_60, HVA_61, HVA_62, HVA_63, HVA_64, HVA_65, HVA_66, HVA_67, HVA_68, HVA_69, HVA_70, HVA_71, HVA_72, HVA_73, HVA_74, HVA_75, HVA_76, HVA_77, HVA_78, HVA_79, HVA_80, HVA_81, HVA_82, HVA_83, HVA_84, HVA_85, HVA_86, HVA_87, HVA_88, HVA_89, HVA_90, HVA_91, HVA_92, HVA_93, HVA_94, HVA_95, HVA_96, HVA_97, HVA_98, HVA_99, HVA_100, HVA_101, HVA_102, HVA_103, HVA_104, HVA_105, HVA_106, HVA_107, HVA_108, HVA_109, HVA_110, HVA_111, HVA_112, HVA_114, HVA_115, HVAT_02, TKN_10, TKN_11, TKN_12, TKN_13, TKN_14, TKN_17, TKN_20, TKN_21, TKN_22, TKN_23, TKN_24, TKN_25, TKN_26, TKN_27, TKN_28, TKN_29, TKN_30, TKN_31, TKN_32, TKN_33, TKN_34, TKN_35, TKN_36, TKN_37, TKN_38, TKN_39, TKN_40, TKN_41, TKN_42, TKN_43, TKN_44, TKN_45, TKN_46, TKN_47, TKN_48, TKN_49.

Ưu tiên sửa: #2 #3 #4 #5 trước, rồi #1 happy path, rồi #7 bước mở màn, rồi các Major Test Data còn lại.

> **[Jordan] Hoàn thành review.**
> Bộ TC đạt **6/10**. Có **4 Critical**, **27 Major**, **10 Minor**.
> Ưu tiên cao nhất: Test Data case CCCD theo tuổi vẫn điền CCCD; case trùng app không dựng hồ sơ gốc; HVA_108 lưu trước khi hết phiên; HVW_100/101 không tạo hồ sơ A.
> Báo cáo: `projects/ELearning/testcases/import-excel/review_jordan_import_excel_20261230.md`
