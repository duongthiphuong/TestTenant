# Review Jordan — ELearning R-97 / R-98 / R-99 · 30/12/2026

- Reviewer: Jordan (Principal QA Lead), context sạch
- File reviewed: `projects/ELearning/testcases/cap-nhat-r97-r99/.draft_r97_r99.json`
- Nguồn case mới: `tc-data/w8.mjs` (khớp draft 225/225)
- Nguồn 98 case sửa: `draft.casesSua` + file nguồn live / w* / design-ui
- Blueprint đã duyệt: `blueprint_r97_r99_20261228.md`
- Phát sinh ngoài 225: `UIWCH_132` tách Thôn từ `UIWCH_81`
- Total TCs: 324 (225 mới + 98 sửa + UIWCH_132) | Date: 2026-12-30
- Phạm vi: chỉ review và báo cáo. Không sửa test case, không sửa blueprint, không xuất Excel.

Luật dự án đã áp dụng, không flag ngược: Priority P0–P3; R-100 thụt `   - ` và «…»; R-97 về mặc định trừ spec giữ lọc; R-98 metadata / D-31 đo không chấm / viewport–zoom–OS scaling là điều kiện đo; R-99 có `*` thì để trống phải báo lỗi và không lưu; Q-EL-197/198/199 ghi PENDING; app chưa có bản dựng → Blocked D-30; D-14 không dùng số mẫu; form chưa biết danh sách `*` được 1 case nhiều bước; EG_LUU định dạng ngoài phạm vi; mẫu learnings đã chấp nhận; Jordan live nửa đầu 24/12 #1..#34 đã áp dụng. Không flag thiếu ELR98_40–46. Tên sheet ELR97 rút gọn ≤31 ký tự chấp nhận.

| Metric | Số lượng |
|--------|---------|
| TC đạt | 168 |
| TC có vấn đề | 156 |
| 🔴 Critical | 2 |
| 🟡 Major | 18 |
| 🟢 Minor | 10 |
| Missing TC | 0 |
| Duplicated TC | 0 |

## Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** | 7/10 | Tag EP/BVA/ST/EG/CL khớp cây. ELR97 template ép ô tìm trên màn không có ô tìm. ELR98 zoom gắn BVA theo blueprint, giữ. |
| **Coverage** | 8/10 | Đủ 51 ELR97, 135 ELR99, 39 ELR98, ID liên tục. Happy path đã có ở đợt trước. Thiếu fixture lớp/buổi/Excel/điểm làm một số case R-99 không chạy được. |
| **Clarity** | 6/10 | «Mở form form …», tiên quyết đăng nhập lặp, đối chiếu không nêu tên trường `*`, 23/27 màn không liệt kê. |
| **Completeness** | 5/10 | Bước chọn không xóa trống được vẫn bắt bấm Lưu. SSO/báo cáo dùng oracle lưu. Sửa 98 case phần lớn đúng bảng blueprint nhưng nhiều expected thiếu vế Failed khi vẫn lưu. |
| **Effectiveness** | 5/10 | Case R-99 mới có Failed + Q-EL-197. Case sửa và UIWCH_132 nhiều nơi tester Pass được dù UI vẫn tạo. ELR98_34 tự đặt dung sai 2px để chấm Fail. |
| **Independence** | 7/10 | Mỗi case mới tự tạo dữ liệu «QA-AUTOTEST ID RUN_ID». Case chỉnh sửa buổi/Excel/điểm phụ thuộc fixture chưa ghi. |
| **Overall Quality** | **5/10** | Đủ ID và happy path. Còn 2 Critical (bước không chạy được; rule Fail tự đặt) và nhiều Major làm tester không chấm được. |

Ưu tiên sửa: #1 bước R-97 trên màn không có ô tìm · #2 ELR98_34 dung sai 2px · #3 mâu thuẫn trường chọn · #5/#6 fixture và dữ liệu SSO/SĐT · #18 case sửa thiếu Failed.

---

## Happy path (soát trước)

Đợt này chỉ bổ sung hành vi kiểm soát. Happy path của từng màn đã có ở các đợt trước và đủ ID nguồn:

| UC | Happy path đã đối chiếu | Kết quả |
|---|---|---|
| R-97 live nửa đầu | LMLOP_11/15, LMCT nguồn, LMDH_05, LMLICH_01, LMDK_01, LMDD_01, LMSL_02, LMHV_03, LMTDK_05, LMDT, LMKS, LMPR_01, LMKP_05 | Có |
| R-97 nửa sau / design / app | CSTL_01, TTMC_11, HLT_08, HLK_03, HLN_06, SOTD_02, HLS_01, HLS_13, SOBC_06, UIWA_11, UIWAC_01, UIWKH_05, UIWTT_02, UIWSO_06, HLC_11, TTKQ_26, TTKH_18, TTTI_09, UBBC_01, UBTI_09, THTI_08, SOBC_03, QTDL_01, UIDTC_36, UIDLP_15, UIDHT_01, UIDKQ_22, UITKH_01, UITKH_43, UITLH_03, UITDD_08, UITDD_25, UITDK_03, UITHV_01, UITKS_01, UISTQ_04, UISXA_05, UISLL_04 | Có trong `.draft_r100.json` |
| R-99 | LMLOP_03, LMCT_02, LMDT_03, LMKH_03, LMKS_03, LMKP_03, HVTK_01, UIWDK_05, UIDDK_01, UIDLP_24, UITKH_08, UITLH_12, UITBH_17, UITKQ_05, UISTAO_01 | Có |
| R-98 | HVTK_02, UIWK_01, UIM_21, UIM_22 | Có |

Màn R-97 chỉ có bộ lọc vẫn cần happy path mở màn (đã có). Vấn đề nằm ở bước thăm dò ô tìm, ghi ở #1.

---

## Đối chiếu Blueprint

| Nhánh blueprint | TC sinh ra | Trạng thái |
|---|---|---|
| UC-R97 51 nhánh ELR97_01–51 | ELR97_01–51 | ✅ đủ ID, không lỗ |
| UC-R99 135 nhánh ELR99_01–135 | ELR99_01–135 (từ 100 dùng 3 chữ số) | ✅ đủ ID |
| UC-R98 Mandatory 39 ELR98_01–39 | ELR98_01–39 | ✅ đủ ID |
| Recommended ELR98_40–46 | Không sinh (QA không chọn) | ✅ đúng chỉ dẫn |
| ⚠0 BVA cổng công khai Q-EL-198 | Không sinh; có ET-R98-01 ở blueprint | ✅ không bịa breakpoint |
| 46 form chưa biết `*` | ELR99_90–135, mỗi form 1 case nhiều bước | ✅ khớp blueprint |
| Sửa 98 ID | đủ 98 trong `casesSua` | ✅ đủ ID; nội dung xem #17–#21 |
| UIWCH_81 giữ riêng Xã; Thôn tách | UIWCH_81 Xã; UIWCH_132 Thôn ở nguồn web-3 | ✅ tách đúng; nội dung UIWCH_132 xem #18 |
| Nhánh ngoài blueprint | Không có, trừ UIWCH_132 đã ghi | ✅ |

Sheet draft: `ELR97 Rời màn về mặc định` (25), `ELR99 Trường bắt buộc dấu sao` (29), `ELR98 Responsive` (16) — đều ≤31, nội dung đủ.

Ma trận kỹ thuật draft khớp blueprint: R-97 toàn CL; R-99 59 EG + 76 CL; R-98 9 EP + 8 BVA + 9 ST + 13 CL.

---

## Chi tiết từng phát hiện

### #1 · ELR97_04, ELR97_05, ELR97_06, ELR97_12, ELR97_13, ELR97_14, ELR97_15, ELR97_26, ELR97_27, ELR97_29, ELR97_30, ELR97_32, ELR97_35, ELR97_36, ELR97_44, ELR97_49 — Bước 3 bắt nhập ô tìm trên màn chỉ có bộ lọc
**Severity:** 🔴 Critical   **Kỹ thuật:** CL
**Vấn đề:** Helper `r97()` luôn ghi bước 2–3 «Ghi mặc định của ô tìm…» và «Nhập «R97KHONGCO» vào ô tìm…», rồi expected «Ô tìm chứa «R97KHONGCO»» / «Ô tìm trống». Blueprint từng dòng các màn này không nêu ô tìm: Lịch học (Từ ngày, Đến ngày, giáo viên, thôn), Đăng ký học (lọc theo lớp), Điểm danh (ngày học, điểm học), Dữ liệu cá nhân (trạng thái), Kinh phí (năm, kỳ, loại), CS6 (năm, hình thức), Báo cáo Trung tâm/xã/Sở, tab Tin tức, tab cổng Sở, Đánh giá, Mời giảng, Nhật ký, Điểm danh app, Tổng quan app Sở. Case nguồn live cũng chỉ có lọc, không có ô tìm tên. Tester không nhập được «R97KHONGCO» nên case không chạy được.
**Đề xuất:** Với 16 ID trên, thay bước 2–4 và 6, expected tương ứng. Mẫu ELR97_04:

```
Test Data: «Từ ngày», «Đến ngày», giáo viên, thôn (không có từ khóa thăm dò)
2. Ghi mặc định từng bộ lọc và số dòng danh sách
   → Chép mặc định bộ lọc và số dòng lúc mới mở
3. Đổi «Từ ngày», «Đến ngày», giáo viên, thôn sang giá trị khác mặc định
   → Bộ lọc đã đổi. Bộ lọc không có giá trị khác mặc định → dựng dữ liệu QA-AUTOTEST hoặc Blocked riêng bộ lọc đó
4. Đọc danh sách sau khi lọc
   → Danh sách đã lọc theo bộ lọc vừa đặt
6. Quay lại màn «Lịch học» bằng menu
   → Mọi bộ lọc về mặc định đã ghi; danh sách như lúc mới mở; trang 1
```

Áp cùng mẫu cho 15 ID còn lại, chỉ đổi tên màn và danh sách bộ lọc đúng blueprint. ELR97_26/27 kỳ vọng tab về tab mặc định đã ghi.

### #2 · ELR98_34 — Tự đặt dung sai 2px để chấm Fail tràn ngang
**Severity:** 🔴 Critical   **Kỹ thuật:** CL
**Vấn đề:** Expected bước 1 thêm «scrollWidth ≤ clientWidth (dung sai 2px)». Spec/decisions không chốt ngưỡng px. R-98 và D-31 yêu cầu đo, ghi PENDING, không chấm. Review §7: rule bố cục hoặc ngưỡng px tự đặt để chấm Fail vẫn Critical. Bước 2 chỉ ghi «không tràn ngang», không cùng oracle.
**Đề xuất:** Expected bước 1 và 2:

```
1. [PENDING D-31] Ghi nhận kèm số đo tại 1366×768: innerWidth × innerHeight thực tế
   - scrollWidth và clientWidth của trang
   - nút chính nằm trong viewport
   - chồng lấn
   - cắt chữ. Sàn chung: không 5xx, không stack trace, không lỗi JS mới
2. [PENDING D-31] Ghi nhận kèm số đo tại 390×844 cùng các số đo trên
```

Không ghi «≤», không ghi «dung sai 2px», không Failed theo px.

### #3 · ELR99_15, _16, _18, _20–_22, _26–_29, _36, _39–_42, _45, _46, _55, _56, _62–_64, _70, _73, _84 và mọi case `boTrong` có trường chọn — Bước 2 cấm bấm lưu, bước 3 vẫn bắt bấm
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Expected bước 2: «Trường chọn có giá trị sẵn và không xóa trống được → chỉ kiểm dấu * và ghi nhận, không bấm lưu». Bước 3 luôn «Bấm «Lưu»» / «Gửi» / «Đăng ký». Tester không biết dừng hay bấm. Blueprint cho nhánh ghi nhận khi không xóa trống được.
**Đề xuất:** Viết lại bước 2–3 (mẫu ELR99_15):

```
2. Để trống riêng «Lĩnh vực» nếu control cho xóa; điền hợp lệ mọi trường * còn lại bằng «QA-AUTOTEST ELR99_15 <RUN_ID>»
   → Chỉ «Lĩnh vực» trống. Nếu droplist có giá trị sẵn và không xóa trống được: chép giá trị đang hiện, chỉ kiểm dấu *, ghi nhận, dừng case ở bước này, không bấm Lưu
3. Chỉ chạy khi bước 2 đã để trống được «Lĩnh vực»: bấm «Lưu»
   → Lỗi tại trường «Lĩnh vực», giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]
```

Áp cùng câu điều kiện cho mọi case để trống trường chọn.

### #4 · ELR99_18 — Báo cáo hoạt động dùng oracle lưu/tạo bản ghi
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Tên và expected: «không lưu», «vẫn lưu → Failed», đối chứng «Lưu hoặc gửi được», dọn «0 bản ghi». Hành động là xem hoặc xuất báo cáo. «Năm» nhiều khả năng là droplist. Tester Pass/Fail nhầm vì tìm bản ghi không tồn tại.
**Đề xuất:**

```
Case Name: Báo cáo hoạt động: bỏ trống riêng «Năm» → lỗi tại trường, không xem/xuất được
Test Data: Bỏ trống riêng «Năm»; các bộ lọc khác giữ mặc định hoặc giá trị hợp lệ đang hiện
3. Bấm nút xem hoặc xuất báo cáo
   → Lỗi tại trường «Năm», giữ nguyên form, không mở báo cáo và không tải tệp. Không hiện lỗi hoặc vẫn xem/xuất được → Failed. Chỉ câu chữ là [PENDING Q-EL-197]
   → Nếu «Năm» có giá trị sẵn và không xóa trống được: chỉ kiểm dấu *, ghi nhận, không bấm xem/xuất
4. Đối chứng: chọn «Năm» hợp lệ đang có trên list rồi bấm xem hoặc xuất
   → Báo cáo hiện hoặc tệp tải được. Không xem được vì lý do khác trường đang kiểm → Blocked, chép nguyên văn
5. Sau case: không tạo bản ghi. Nếu lỡ sinh tệp xuất, xóa tệp mang «QA-AUTOTEST ELR99_18 <RUN_ID>»
```

### #5 · ELR99_49, ELR99_50 — SSO đối chứng điền mật khẩu/tên bằng chuỗi QA và kỳ vọng «Lưu hoặc gửi được»
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Bước 2 «điền hợp lệ mọi trường * còn lại bằng dữ liệu «QA-AUTOTEST ELR99_xx <RUN_ID>»» biến mật khẩu/tên thành chuỗi không phải tài khoản alias. Đối chứng «điền đủ … hợp lệ» không nêu alias BGD_A / mật khẩu theo account.md. Expected «Lưu hoặc gửi được» và dọn «0 bản ghi» không phải oracle đăng nhập.
**Đề xuất:** ELR99_49:

```
Test Data: Tên đăng nhập để trống; Mật khẩu của alias BGD_A theo account.md (không ghi mật khẩu trần)
2. Để trống riêng «Tên đăng nhập»; nhập mật khẩu của BGD_A
   → Chỉ «Tên đăng nhập» trống
3. Bấm «Đăng nhập»
   → Lỗi tại trường «Tên đăng nhập», giữ form, không vào được hệ thống. Không hiện lỗi hoặc vẫn vào được → Failed. Câu chữ [PENDING Q-EL-197]
4. Đối chứng: nhập tên đăng nhập BGD_A và mật khẩu BGD_A, bấm «Đăng nhập»
   → Vào được trang sau đăng nhập của BGD_A
5. Sau case: đăng xuất. Không tạo bản ghi
```

ELR99_50: bước 2 nhập tên BGD_A và để trống «Mật khẩu»; đối chứng đăng nhập đủ alias BGD_A.

### #6 · ELR99_41, ELR99_42, ELR99_44, ELR99_45, ELR99_46, ELR99_51 — Số điện thoại điền chuỗi QA-AUTOTEST
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Bước 2 điền mọi trường `*` còn lại bằng «QA-AUTOTEST …». Form đăng ký có «Số điện thoại». Chuỗi đó không phải số thử QA cấp; UI có thể chặn định dạng trước khi hiện lỗi trường đang để trống. Happy path HVTK_01 / UIDDK_01 dùng «số điện thoại thử».
**Đề xuất:** Test Data và bước 2:

```
Số điện thoại: số điện thoại giả do QA cấp cho đợt test (không phải số của người thật), chưa dùng
Họ tên / địa chỉ nếu có: «QA-AUTOTEST <ID> <RUN_ID>»
2. Để trống riêng trường đang kiểm; điền hợp lệ mọi trường * còn lại: số điện thoại thử chưa dùng, các ô chữ dùng «QA-AUTOTEST <ID> <RUN_ID>»
```

### #7 · ELR99_43, ELR99_44, ELR99_45, ELR99_46, ELR99_52, ELR99_53, ELR99_54, ELR99_55, ELR99_56 — Phiếu đăng ký lớp không có lớp đang mở
**Severity:** 🟡 Major   **Kỹ thuật:** CL / EG
**Vấn đề:** Tiên quyết chỉ đăng nhập DAN_A hoặc cài app. Happy path UIDLP_24 / UIWDK_05 bắt BGD_A tạo và công bố lớp QA-AUTOTEST. Không mở được phiếu thì Blocked mơ hồ, hoặc tester dùng lớp mẫu (D-14).
**Đề xuất:** Thêm tiên quyết cho cả 9 ID:

```
- BGD_A tạo và công bố lớp «QA-AUTOTEST <ID> <RUN_ID>» hình thức Trực tiếp, sĩ số 20, khai giảng ngày mai; lớp đang mở đăng ký. Không tạo được lớp → Blocked, chép lý do
- DAN_A đã đăng nhập; mở phiếu đăng ký đúng lớp «QA-AUTOTEST <ID> <RUN_ID>»
```

Bước dọn: dọn đăng ký (nếu lỡ gửi) rồi lớp rồi dữ liệu lớp, tìm theo đúng chuỗi.

### #8 · ELR99_75, ELR99_76, ELR99_77, ELR99_78, ELR99_79 — Chỉnh sửa buổi không có buổi để mở, dọn «0 bản ghi» mâu thuẫn hoàn nguyên
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Test Data «Tạo mới trong case… không dùng bản ghi có sẵn» nhưng bước 1 «Mở form chỉnh sửa buổi học». Không có bước tạo lớp/buổi. Dọn ghi «hoàn nguyên buổi» rồi expected «0 bản ghi». Tester không biết tìm buổi nào.
**Đề xuất:** ELR99_75 (các ID kia đổi tên trường):

```
Test Data: Bỏ trống riêng «Ngày học»; buổi mang «QA-AUTOTEST ELR99_75 <RUN_ID>»
Tiên quyết thêm: BGD_A tạo lớp và một buổi «QA-AUTOTEST ELR99_75 <RUN_ID>»; không tạo được → Blocked (D-30 nếu chưa có app)
1. Mở form chỉnh sửa đúng buổi «QA-AUTOTEST ELR99_75 <RUN_ID>»; chép Ngày học, Bắt đầu, Kết thúc, Địa điểm/Link hiện có
4. Đối chứng: điền lại «Ngày học» đã chép rồi bấm «Lưu»
5. Sau case: hoàn nguyên buổi đúng bản đã chép; xóa lớp/buổi do case tạo. Còn lệch thì CLEANUP_FAILED kèm tên ô lệch. Không tìm «0 bản ghi» nếu buổi dùng chung phải giữ
```

### #9 · ELR99_81, ELR99_82, ELR99_83, ELR99_84, ELR99_85 — Chỉnh sửa hồ sơ sau nhập Excel không có file/dòng
**Severity:** 🟡 Major   **Kỹ thuật:** CL / EG
**Vấn đề:** Bước 1 «Mở form «Chỉnh sửa hồ sơ» sau nhập Excel» nhưng không có bước chọn file, không có dòng lỗi để mở Sửa. Q-EL-69: mẫu tải từ hệ thống. Case không tự dựng được fixture.
**Đề xuất:** Tiên quyết + bước 1:

```
- Tải mẫu Excel từ hệ thống; điền 1 dòng «QA-AUTOTEST ELR99_82 <RUN_ID>» đủ cột bắt buộc rồi sửa đúng một cột thành trống nếu mẫu cho; hoặc nhập dòng hợp lệ rồi mở «Sửa» trên dòng đó. Không tải được mẫu → Blocked
1. Nhập file, mở popup «Sửa» đúng dòng «QA-AUTOTEST ELR99_82 <RUN_ID>»
```

ELR99_81 bước 1 cùng đường mở form. Dọn: bỏ dòng nhập / không bấm «Lưu N học viên»; nếu lỡ lưu thì xóa hồ sơ mang chuỗi case.

### #10 · ELR99_86, ELR99_87 — Nhập điểm không có lớp, bài kiểm tra, học viên
**Severity:** 🟡 Major   **Kỹ thuật:** CL / EG
**Vấn đề:** Happy path UITKQ_05 dựng lớp, điều kiện điểm, học viên rồi mới mở «Nhập điểm kiểm tra». ELR99_87 chỉ «Mở form nhập điểm kiểm tra». Không có dòng học viên thì không có ô điểm.
**Đề xuất:** Tiên quyết:

```
- Lớp «QA-AUTOTEST ELR99_87 <RUN_ID>» đã kết thúc hoặc đang cho nhập điểm; có bài kiểm tra; học viên «QA-AUTOTEST ELR99_87 <RUN_ID> HV» đã có mặt. Không dựng được → Blocked (D-30 nếu chưa có app)
1. Mở hộp «Nhập điểm kiểm tra» của học viên đó
4. Đối chứng: nhập 7,5 rồi «Lưu điểm»
5. Sau case: xóa điểm nếu lỡ lưu, rồi dọn lớp/học viên do case tạo
```

ELR99_86 dùng cùng fixture chỉ để đọc dấu `*`.

### #11 · ELR99_52, ELR99_58, ELR99_60, ELR99_80, ELR99_81, ELR99_89 — Đối chiếu không nêu tên trường `*`
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** Bước 3 so với «5 trường *», «danh sách * đổi theo hình thức», «trường * thứ năm trên form». R-99 chấm «trường tài liệu ghi bắt buộc mà thiếu * → Failed». Không có tên thì tester không chấm được. Design đã đọc được danh sách.
**Đề xuất:** Bước 3 từng ID:

```
ELR99_52: «Họ và tên», «Ngày sinh», «Số điện thoại», «Xã, phường», «Thôn, bản, tổ dân phố» và ô đồng ý xử lý dữ liệu có *. «Số điện thoại» chỉ đọc: chỉ kiểm dấu *, không bỏ trống. Địa chỉ / Ghi chú không có *
ELR99_58: lần lượt từng hình thức. Chung: «Tên khoá học», «Chương trình», «Hình thức tổ chức», «Giới thiệu», «Đối tượng», «Học phí» (khi tắt Miễn phí), «Điều kiện hoàn thành». Trực tiếp/Kết hợp: «Số buổi mỗi lớp», «Số giờ mỗi buổi». Trực tuyến/Kết hợp: «Nền tảng học trực tuyến». Video: «Thời hạn học». Hình thức chọn sẵn: chỉ kiểm dấu *
ELR99_60: Trực tiếp/Kết hợp: «Tên lớp», «Đơn vị tổ chức», «Giáo viên», «Điểm học tập», «Ngày bắt đầu», «Ngày kết thúc», «Học viên dự kiến», thứ, «Giờ bắt đầu», «Giờ kết thúc» khi bật «Cùng khung giờ»; «Khung giờ từng ngày» khi tắt. Trực tuyến: thêm URL phòng. Video: «Ngày mở», «Ngày đóng», «Điều kiện hoàn thành»; giáo viên hỗ trợ không bắt buộc theo design
ELR99_80: «Họ và tên», «Ngày sinh», «Giới tính», «Thôn», «Số điện thoại»; CCCD từ 14 tuổi theo D-33 và Q-EL-159 (design không vẽ CCCD → ghi Spec mismatch, vẫn chấm * nếu form live/app hiện CCCD khi từ 14 tuổi)
ELR99_81: «Họ và tên», «Ngày sinh», «Thôn/bản/tổ», «Số điện thoại». Trường * thứ năm nếu UI hiện thêm: chép tên, không Failed chỉ vì design không đặt tên sẵn; nếu tài liệu không ghi bắt buộc mà có * → Failed
ELR99_89: «Tên đợt», «Ngày mở», «Ngày đóng», «Phạm vi». Design đọc được 4 trường *; UI hiện trường * thứ năm thì chép tên và ghi để bổ sung case bỏ trống
```

### #12 · ELR98_26, ELR98_27 — Tiên quyết đã đăng nhập BGD_A, bước 2 lại «đi luồng đăng nhập, tìm khóa học, mở form tạo lớp»
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** Tìm khóa học là portal người dân; tạo lớp là BGD_A trên domain Trung tâm. Một bước gộp hai vai, hai site. Pre đã login BGD_A nên «luồng đăng nhập» không tái lập.
**Đề xuất:** ELR98_26 (ELR98_27 đổi Chrome Android → Safari iOS):

```
Tiên quyết: Chrome Android trên máy thật hoặc emulator. Không có máy → Blocked. Thiếu alias → Blocked (Q-EL-01)
2. Chưa đăng nhập, mở SSO cán bộ, đăng nhập BGD_A; mở form «Tạo lớp»; focus ô tên lớp để mở bàn phím ảo
   → [PENDING D-31] số đo; bàn phím ảo không che ô đang nhập và nút gửi; Back hệ thống dùng được; safe area không che nút
3. Đăng xuất. Chưa đăng nhập, mở portal Trung tâm, tìm khóa học, mở một lớp đang hiện; nếu vào được phiếu đăng ký thì focus một ô nhập
   → cùng bộ số đo D-31
```

### #13 · ELR98_30 — Không nêu form, vai, URL; Test Data «form đăng ký hoặc tạo lớp»
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** Pre không có đăng nhập hay «chưa đăng nhập». Bước 1 «mở form có ô nhập». Hai form khác vai. Tester không tái lập.
**Đề xuất:**

```
Tiên quyết: Portal Trung tâm, chưa đăng nhập; thiết bị hoặc emulator có bàn phím ảo
1. Đặt 320×568; ghi innerWidth × innerHeight; mở form đăng ký tài khoản portal
2. Focus ô «Họ và tên»; gõ «QA-AUTOTEST ELR98_30 <RUN_ID>»
   → Ô đang nhập còn thấy; nút «Đăng ký» tới được khi bàn phím mở. Sàn chung: không 5xx, không stack trace, không lỗi JS mới
```

### #14 · ELR98_34, ELR98_35, ELR98_36 — Không liệt kê màn/modal phải mở
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** ELR98_34 «các màn và modal web chưa có case nền 1366»; ELR98_35 «23 màn app Trung tâm»; ELR98_36 «27 màn app người dân». Tên có trong blueprint design nhưng case không liệt kê, tester không biết đã đi đủ. §7 thiếu thông tin tái lập → Major. (Nội dung dung sai 2px của ELR98_34 đã ở #2.)
**Đề xuất:** Test Data / bước 1 ghi danh sách. ELR98_35 đi lần lượt 23 màn logic blueprint mbtt: Quản lý; Danh sách khoá học; Tạo khoá học; Chi tiết khoá học; Soạn bài giảng; Chi tiết lớp; Form lớp; Buổi học; Lịch học; Điểm danh; Thẻ QR; Đăng ký học; Danh sách học viên; Chi tiết học viên; Thêm học viên; Nhập Excel; Kết quả học tập; Tạo bài kiểm tra; Xem bài kiểm tra; Danh sách khảo sát; Chi tiết đợt đang mở; Kết quả khảo sát; Tạo đợt khảo sát. Viewport 1366 trên app: dùng máy/emulator rộng 1366 hoặc Blocked nếu không có.

ELR98_36 đi 27 màn blueprint mbdan §6.1–6.27: Chào mừng; Chọn trung tâm/đơn vị; Đăng nhập mật khẩu; Đăng nhập OTP; Nhập mã; Xác thực SĐT; Tạo tài khoản; Tạo tài khoản thành công; Trang chủ; Tin tức; Lịch học; Lớp học; Chi tiết lớp; Đăng ký lớp; Cá nhân dân; Cá nhân cán bộ; Đổi tài khoản; Xem lại khảo sát; Khóa học của tôi; Video bài giảng; Chi tiết bài giảng; Trực tiếp/trực tuyến; Chi tiết buổi; Kết quả; Giấy chứng nhận; Lịch sử học tập; Làm khảo sát.

ELR98_34 Test Data:

```
Các màn/modal web chưa có trong UIWBP_09/10, UIWCH_15–18, 38 case viewport LM: liệt kê từng URL hoặc tên menu lúc chạy; không có danh sách sẵn thì bước 1 lập danh sách từ menu đang hiện của BGD_A, SO_A, QT, portal, rồi mới đo
```

### #15 · ELR98_03, _06, _09, _12, _15, _18, _21, _24 — Xoay tablet thiếu bước về 768×1024
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:** Test Data ghi «Tablet 768×1024 ↔ 1024×768». Bước 4–5 chỉ 768×1024 → 1024×768, không xoay lại. Mobile đã có 390×844 → 844×390 → 390×844. Thiếu chiều về thì không bắt được mất dữ liệu khi trở lại dọc.
**Đề xuất:** Thêm bước 6 cho cả 8 ID:

```
6. Xoay lại 768×1024
   → [PENDING D-31] Ghi nhận kèm số đo tại 768×1024: innerWidth × innerHeight thực tế; scrollWidth và clientWidth; nút chính nằm trong viewport; chồng lấn; cắt chữ. Sàn chung: không 5xx, không stack trace, không lỗi JS mới; dữ liệu đã nhập còn sau xoay lại
```

### #16 · ELR98_31 — «Mở popup hoặc drawer» không nêu màn và nút
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** Pre đăng nhập BGD_A. Không nói popup nào (xác nhận xóa, tạo lớp, drawer menu). Tester chọn đại, case không độc lập.
**Đề xuất:**

```
1. Đặt 667×375; mở màn «Lớp học»; bấm «Tạo lớp»; trên form bấm «Hủy» hoặc nút đóng form nếu có; nếu không có form thì mở drawer menu quản trị
   → [PENDING D-31] số đo tại 667×375; nút đóng / Hủy nằm trong viewport hoặc cuộn tới được
2. Bấm nút đóng hoặc «Hủy»
   → Popup, form hoặc drawer đóng; không kẹt lớp phủ
```

### #17 · HVTK_04, ONKN_04, HLT_12, HLS_05, HLS_17, TTHS_15, TTHS_19, TTKH_04, TTMC_19, TTTI_05, THTI_06, DNKS_04, LMKH_43, LMCT_40, LMKP_24, LMHS_09, LMHS_52, TTMC_09, UBDH_08, UBCS_19, UIWCH_36, UIWCH_81, UIWCH_83, UIWCH_91, UIWCH_125, UIDDK_04, UIDDK_05, UIDDK_06, UIDDK_07, UIDDK_08, UIDDN_12, UIM_43, UISTAO_05, UISTAO_06, UITHV_23, HVDL_06, QTDL_13 — Nhánh có `*` chưa ghi Failed khi không hiện lỗi hoặc vẫn lưu
**Severity:** 🟡 Major   **Kỹ thuật:** EG / EP / CL
**Vấn đề:** R-99: có `*` mà để trống không báo lỗi hoặc vẫn lưu → Failed. Các ID trên đã thêm đọc `*`, báo lỗi, giữ form, không lưu/tạo, nhưng thiếu vế Failed. UIWCH_35 đã có «Không hiện lỗi hoặc vẫn tạo → Failed». Tester có thể Pass khi UI im lặng. Blueprint bảng sửa yêu cầu lỗi tại trường và không lưu; luật R-99 của đợt vẫn đòi Failed.
**Đề xuất:** Với mọi ID trên, nối vào expected của bước gửi/lưu:

```
Không hiện lỗi hoặc vẫn lưu / vẫn tạo / vẫn gửi / vẫn kết nối / vẫn đăng nhập → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]
```

Ví dụ UIWCH_81 expected bước 1:

```
Báo lỗi tại trường «Xã», giữ nguyên form, không tạo tài khoản. Không hiện lỗi hoặc vẫn tạo tài khoản → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]
```

Ví dụ HVTK_04 expected bước 1 nhánh có `*`:

```
có * → bỏ [ASSUMPTION], báo lỗi tại trường Số điện thoại, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ là [PENDING Q-EL-197]
không có * → giữ [ASSUMPTION — quy tắc chung] Không gửi được, có thông báo tại ô số điện thoại
```

Ví dụ UISTAO_05 bước 1:

```
Phải có lỗi tại đúng trường «Tên lớp», giữ nguyên form, không tạo lớp. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]
```

### #18 · UIWCH_132, LH_07, LH_08, LH_09, LH_10, HVHS_13, HLK_07, HLH_18 — Tách Thôn đúng hướng nhưng thiếu Failed; nhóm «có dấu *» thiếu «vẫn lưu → Failed»
**Severity:** 🟡 Major   **Kỹ thuật:** EP / EG
**Vấn đề:** UIWCH_132 nguồn web-3: chọn Tỉnh và Xã, bỏ trống riêng Thôn, các ô khác hợp lệ; expected «Báo lỗi tại trường «Thôn», giữ nguyên form, không tạo tài khoản». Một invalid, tách khỏi UIWCH_81 đúng blueprint. Thiếu «Không hiện lỗi hoặc vẫn tạo → Failed» và [PENDING Q-EL-197]. LH_07–10 / HVHS_13 / HLK_07 / HLH_18 đã thêm giữ form và «không hiện lỗi → Failed» nhưng chưa có «vẫn lưu → Failed» khi ô có `*`.
**Đề xuất:** UIWCH_132 expected bước 1:

```
Báo lỗi tại trường «Thôn», giữ nguyên form, không tạo tài khoản. Không hiện lỗi hoặc vẫn tạo tài khoản → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]
```

LH_07 expected bước 2 (LH_08–10, HVHS_13 đổi tên ô):

```
Ô có dấu bắt buộc: báo lỗi tại ô, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ là [PENDING Q-EL-197]. Ô không có dấu: lưu được. Không trắng trang / lỗi máy chủ
```

HLK_07 / HLH_18: sau «không hiện lỗi → Failed» thêm «hoặc vẫn lưu → Failed».

### #19 · UBTI_14 — «Để trống nội dung bắt buộc» sau khi đọc `*` của cả tiêu đề và mô tả
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Một TC phải chỉ một trường trống. Bước 1 đọc `*` của tiêu đề và mô tả rồi «để trống nội dung bắt buộc». Tester có thể xóa cả hai; lỗi đầu che lỗi sau. Tên case «Không gửi yêu cầu hỗ trợ rỗng» cũng gợi ý form trống.
**Đề xuất:**

```
Case Name: Không gửi yêu cầu hỗ trợ khi bỏ trống «Mô tả»
Test Data: «Mô tả»: để trống; «Tiêu đề» «QA-AUTOTEST UBTI_14 <RUN_ID>»; các trường khác hợp lệ
1. Đọc dấu * của «Tiêu đề» và «Mô tả»; điền «Tiêu đề» «QA-AUTOTEST UBTI_14 <RUN_ID>», để trống riêng «Mô tả», gửi
   → Đọc dấu * lúc chạy: «Mô tả» có * → bỏ [ASSUMPTION], báo lỗi tại «Mô tả», giữ form, không gửi. Không hiện lỗi hoặc vẫn gửi → Failed. «Mô tả» không có * → giữ [ASSUMPTION — quy tắc chung] Bị chặn
2. Mở danh sách yêu cầu
   → Không có yêu cầu mới mang «QA-AUTOTEST UBTI_14 <RUN_ID>»
```

Giữ nguyên ID; case bỏ trống «Tiêu đề» đã có ELR99_09 trên form dùng chung.

### #20 · LMHS_09 — Expected bước 2 bị cắt giữa câu
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Expected: «không có * → giữ cách ghi nhận hiện tại (lưu hay báo thiếu» — thiếu đóng ngoặc và vế «điền cả ba hoặc trống cả ba». Formatter tách nhầm thành bullet «đối câu «điền cả ba hoặc trống cả ba»)». Tester không đọc được oracle. Ý cũ hợp lệ bị vỡ khi sửa.
**Đề xuất:** Expected bước 2:

```
Đọc dấu * lúc chạy: có * → lỗi tại trường và không lưu. Không hiện lỗi hoặc vẫn lưu → Failed
   - không có * → giữ cách ghi nhận hiện tại (lưu hay báo thiếu); đối câu «điền cả ba hoặc trống cả ba»
```

### #21 · KSL_09, LH_06, HVHS_14, HVDDTH_06, DNKS_03, QTDV_14, UIWL_17 — Đã có Failed nhưng thiếu [PENDING Q-EL-197] cho câu chữ
**Severity:** 🟢 Minor   **Kỹ thuật:** ST / EG / BVA / DT
**Vấn đề:** Các case này đã Failed khi thiếu `*` / không hiện lỗi / vẫn lưu. Chưa ghi «Chỉ câu chữ thông báo là [PENDING Q-EL-197]». Q-EL-197 còn mở; tester dễ Fail vì câu chữ bịa. Mức Minor vì sàn Failed hành vi đã có.
**Đề xuất:** Nối vào expected bước báo lỗi: «Chỉ câu chữ thông báo là [PENDING Q-EL-197]». Mẫu KSL_09 bước 2:

```
Báo lỗi tại trường lý do, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]
```

### #22 · ELR97_01–ELR97_13, ELR99_01–ELR99_07 — Tiên quyết «Đăng nhập BGD_A trên domain Trung tâm» lặp hai dòng
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** `U(..., [BGD])` và `pre: BGD` cùng đẩy một dòng. Không đổi nghĩa, nhưng R-100 tránh dòng thừa.
**Đề xuất:** Giữ đúng một dòng:

```
- Đăng nhập BGD_A trên domain Trung tâm
- Màn chưa có trên bản dựng → Blocked, ghi Spec mismatch
- Thiếu tài khoản theo alias → Blocked (Q-EL-01)
```

### #23 · ELR99_11, _12, _41, _42, _51, _53–_57, _61–_73, _75–_79, _82–_85, _87, _90–_135 và mọi `form` đã bắt đầu bằng «form» — «Mở form form …»
**Severity:** 🟢 Minor   **Kỹ thuật:** CL / EG
**Vấn đề:** Bước 1 «Mở form form buổi học Trung tâm», «Mở form form đăng ký lớp app dân», «Mở form form lớp app Trung tâm». Lặp chữ, vẫn hiểu được.
**Đề xuất:** Bỏ chữ «form» thừa trong tham số, hoặc helper không thêm «Mở form» khi `o.form` đã có «form». Mẫu ELR99_90 bước 1: «Mở form buổi học Trung tâm». ELR99_53: «Mở form đăng ký lớp app dân». ELR99_67: «Mở form lớp app Trung tâm».

### #24 · ELR99_11–_89, ELR98_39 — Nhóm Excel mở lại sau khi đã sang nhóm khác
**Severity:** 🟢 Minor   **Kỹ thuật:** CL / EG
**Vấn đề:** ID blueprint xen CL rồi EG rồi CL, nên group «[CL] Web live nửa sau…» và «[EG] …» mở lại nhiều lần. ELR98_39 quay lại «[CL] Dùng chung và app native» sau ELR98_37/38. tc-format: không quay lại nhóm cũ. Xuất Excel sẽ tách heading. Nội dung case vẫn đúng ID.
**Đề xuất:** Khi xuất, giữ thứ tự ID, đặt group ổn định theo form: «UC-R99 … › [CL/EG] Hỗ trợ», «… › [CL/EG] Kho tài liệu»… để mỗi group chỉ mở một lần. ELR98_39 chuyển group «UC-R98 Responsive › [CL] App native nền tảng» đứng sau ELR98_38, hoặc gộp ELR98_37–39 cùng một group Mobile Platform nếu QA chấp nhận đổi nhãn group mà không đổi ID.

### #25 · UIDDK_03 — Tên còn «6 trường bắt buộc» sau khi thêm ô đồng ý
**Severity:** 🟢 Minor   **Kỹ thuật:** ST
**Vấn đề:** Expected đã liệt kê Họ và tên, Ngày sinh, Số điện thoại, Tỉnh, Xã, Thôn và ô đồng ý. Tên vẫn «dấu * ở 6 trường bắt buộc».
**Đề xuất:** Case Name: «Mặc định: ô trống, dấu * ở 6 trường và ô đồng ý xử lý dữ liệu».

### #26 · UIWCH_35 — Sửa R-99 làm mất ý cũ «focus ô»
**Severity:** 🟢 Minor   **Kỹ thuật:** EP
**Vấn đề:** Bản R-100: «Báo lỗi tại ô, focus ô, không tạo tài khoản». Bản sửa: «Báo lỗi tại trường Họ và tên, giữ nguyên form, không tạo bản ghi. Không hiện lỗi hoặc vẫn tạo → Failed». Thêm Failed đúng; mất kiểm focus. Checklist textbox thường đưa focus về ô lỗi.
**Đề xuất:** Expected bước 1:

```
Báo lỗi tại trường Họ và tên, focus về ô «Họ và tên», giữ nguyên form, không tạo bản ghi. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ là [PENDING Q-EL-197]
```

### #27 · ELR97_01, _02, _03, _07, _08, _09, _10, _11, _16, _17, _18, _19, _20, _21, _22, _23, _24, _25, _28, _31, _33, _34, _37–_43, _45–_48, _50, _51 — Bước 3 nhập ô tìm rồi «đổi ô tìm … sang giá trị khác mặc định»
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** Màn có ô tìm vẫn chạy được, nhưng bước 3 lặp: vừa nhập «R97KHONGCO» vừa «đổi ô tìm tên lớp». Expected «bộ lọc đã đổi» trong khi chỉ có ô tìm (ELR97_07, _09, _20, _21, _22).
**Đề xuất:** Bước 3 mẫu ELR97_07:

```
Nhập «R97KHONGCO» vào ô tìm tên lớp
→ Ô tìm chứa «R97KHONGCO»
```

Màn có cả ô tìm và bộ lọc (ELR97_01): «Nhập «R97KHONGCO» vào ô tìm tên lớp; đổi lọc trạng thái và phạm vi lớp sang giá trị khác mặc định».

### #28 · ELR99_90–ELR99_135 — Coverage «Positive» trong khi case vừa đối chiếu vừa để trống
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** 46 case form ẩn có bước bỏ trống và Failed; Coverage ghi Positive. Không sai ID, nhưng lọc Validation sẽ sót.
**Đề xuất:** Coverage: «Output conformance» cho cả 46 ID, giữ technique CL đúng blueprint.

### #29 · ELR97_14 — «Mở màn màn chỉ số…» / «Quay lại màn màn chỉ số…»
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** Tham số `a` đã là «màn chỉ số CS6…», helper thêm «Mở màn». Câu lắp.
**Đề xuất:** Bước 1: «Mở màn chỉ số CS6 lớp trực tuyến, kết hợp bằng menu». Bước 6: «Quay lại màn chỉ số CS6 lớp trực tuyến, kết hợp bằng menu». Expected 1: «Màn chỉ số CS6 lớp trực tuyến, kết hợp mở».

### #30 · ELR98_01, ELR98_02, ELR98_03 — Tiên quyết «Thiếu tài khoản theo alias → Blocked» trên trang SSO chưa đăng nhập
**Severity:** 🟢 Minor   **Kỹ thuật:** EP / BVA / ST
**Vấn đề:** Case chỉ mở màn đăng nhập, không dùng alias. Dòng Q-EL-01 làm tester tưởng phải có tài khoản mới chạy được layout.
**Đề xuất:** Bỏ dòng «Thiếu tài khoản theo alias → Blocked (Q-EL-01)» khỏi ba ID. Giữ «Mở trang SSO, chưa đăng nhập».

---

## Case sửa 98 — đối chiếu bảng blueprint

| Nhóm sửa | Kết quả |
|---|---|
| LMLOP_25/26/36/45/53/54/69, LMCT_17/18, LMDT_15/16/24, LMKH_08–14/16, LMKS_12–16/28, LMKP_11–14 | Expected đã thay EG_LUU bằng báo lỗi, giữ form, không lưu, Failed, Q-EL-197. LMLOP_* có banner Blocked. LMKS_14–16/28, LMKP_12–14 đã thêm điền `*` còn lại. Khớp bảng. |
| LMKH_43, LMCT_40, LMKP_24, LMHS_52 | Đọc `*` lúc chạy. LMHS_09 cùng ý nhưng expected cắt câu → #20. |
| LH_06, KSL_09, HVDDTH_06, HVHS_14, DNKS_03, QTDV_14, HVDL_06, QTDL_13, UIWL_17 | Thêm kiểm `*`, thiếu `*` → Failed. HVDL_06 / QTDL_13 thiếu Failed khi vẫn tạo → #17. Q-EL-197 thiếu → #21. |
| HVHS_15, HVHS_19 | Không `*` khi không bắt buộc; có `*` → Failed. Khớp. |
| LH_07–10, HVHS_13, HLK_07, HLH_18 | Có giữ form và Failed nếu không hiện lỗi; thiếu vẫn lưu → #18. |
| HVTK_04 họ 13 ID + TTMC_09, UBDH_08, UBCS_19 | Đọc `*` và điền trường khác. UBTI_14 một case hai trường → #19. Thiếu Failed → #17. |
| UIWCH_04, UIDDK_03, UIDLP_26 | Ô đồng ý `*` + Email có `*` → Failed. UIDDK_03 tên cũ → #25. UIDLP_26 giữ lệch design khóa nút, thêm `*`. |
| UIWCH_35/36/83/91/125, UIWCH_81 | Đủ lỗi/giữ form/không tạo ở UIWCH_35; các ID kia thiếu Failed → #17. UIWCH_35 mất focus → #26. UIWCH_81 chỉ Xã. |
| UIDDK_04–08, UIDDN_12, UIM_43 | Đã bỏ «hoặc nút khóa»; còn thiếu Failed → #17. |
| UISTAO_01/05/06, UITHV_23 | Đối chiếu 5 trường; lỗi đúng trường; D-31 Q-EL-66. UISTAO_05/06 giữ hai trường một case đúng blueprint, không flag tách. Thiếu Failed → #17. |
| UIWK_10/11, UIWCH_08, UIM_13–15/20–22 | bp+1, zoom 110/125, metadata [Responsive], số đo D-31. «Không vỡ bố cục» là câu cũ đã có, không flag lại. |

EG_LUU định dạng LMLOP_71/72/74, LMDT_30/34–36, LMKH_26/27/31/32/39, LMKP_17/18: ngoài phạm vi, nguồn live còn EG_LUU, không đưa vào 98, không flag.

Ý cũ hợp lệ còn giữ: cleanup live, fixture LH/KSL, HVHS tuổi 13/15, UIDLP_26 PENDING D-33, UIWK PENDING D-31.

---

## UIWCH_132

Nguồn `design-ui/tc-data/web-3.mjs`, chưa nằm `casesSua`. Nội dung: P1, EP, Validation; chọn Tỉnh và Xã, bỏ trống riêng «Thôn», các ô khác hợp lệ, gửi; expected báo lỗi tại «Thôn», giữ form, không tạo tài khoản; dọn tài khoản nếu lỡ tạo. Một invalid, đúng tách khỏi UIWCH_81. Thiếu Failed và Q-EL-197 → #18. Blueprint cho phép tách; không tính nhánh ngoài phạm vi.

---

## Missing Test Cases

Không thiếu ID blueprint. Không thêm ELR98_40–46. Không thêm BVA cổng ⚠0.

Không mở Missing mới cho khoảng trống ngoài cây đã duyệt.

---

## Duplicated Test Cases

Không có cặp trùng hành vi trong 225 ID mới. UIWCH_81 (Xã) và UIWCH_132 (Thôn) là hai trường khác nhau. ELR99_41/42 bổ sung Tỉnh/Thôn portal theo blueprint; UIWCH_81/132 là case checklist design — giữ cả hai vì blueprint giữ ID cũ và thêm ELR99.

Tên case mới không trùng.

---

## Weak Assertions

Đã đưa vào dãy #1..#30, không đánh số lại:

- #2 ELR98_34 dung sai 2px
- #4 ELR99_18 «Lưu hoặc gửi được» trên báo cáo
- #5 ELR99_49/50 «Lưu hoặc gửi được» trên SSO
- #17/#18 thiếu Failed khi vẫn lưu
- #20 LMHS_09 expected cắt câu

---

## Coverage Report

### Kỹ thuật (case mới 225)

| UC | EP | BVA | DT | ST | EG | CL | ET |
|----|----|-----|----|----|----|----|-----|
| R-97 | – | – | – | – | – | 51 | – |
| R-99 | – | – | – | – | 59 | 76 | – |
| R-98 | 9 | 8 | – | 9 | – | 13 | 0 (charter ET-R98-01 ngoài 225) |

### Business Flows / Platform Checks

| Check | Covered? | TC IDs |
|-------|----------|--------|
| Happy path form/màn nguồn | Có ở đợt trước | xem bảng Happy path |
| R-97 về mặc định sau sang màn khác | Có ID; 16 case không chạy được vì ô tìm | ELR97_01–51; lỗi #1 #27 |
| R-99 mỗi `*` đã biết có case để trống | Có, một invalid/TC | ELR99_09… + 98 sửa |
| R-99 đối chiếu `*` | Có; 6 case thiếu tên trường | ELR99_01–08, … #11 |
| R-99 form chưa biết `*` | Có 1 case/form đúng blueprint | ELR99_90–135 |
| R-98 Mandatory 8 chiều đợt này | Có 39 case + metadata | ELR98_01–39; lỗi #2 #12–#16 |
| Q-EL-197/198/199 | PENDING, không bịa | đúng |
| App D-30 Blocked | Có | đúng, không phải lỗi gen |
| Tiếng Việt có dấu | Có trên 225 + 98 + UIWCH_132 | không flag |

Negative/exception: R-99 EG 59/225 ≈ 26% trên case mới; cộng 98 case validation đã sửa thì error flow đủ cho phạm vi ba quy tắc.

---

## Bảng #1..#30 (một dãy)

| # | Mức | TC-ID | Vấn đề một câu | Đề xuất một câu |
|---|-----|-------|----------------|-----------------|
| 1 | Critical | ELR97_04, _05, _06, _12, _13, _14, _15, _26, _27, _29, _30, _32, _35, _36, _44, _49 | Bước 3 bắt nhập «R97KHONGCO» vào ô tìm trên màn blueprint chỉ có bộ lọc nên case không chạy được. | Bỏ bước/ô tìm; chỉ đổi đúng bộ lọc của từng màn, kỳ vọng bộ lọc về mặc định, danh sách như lúc mới mở, trang 1. |
| 2 | Critical | ELR98_34 | Expected dùng «scrollWidth ≤ clientWidth (dung sai 2px)» làm ngưỡng Fail trong khi D-31 chỉ đo. | Đổi expected thành [PENDING D-31] ghi scrollWidth và clientWidth, không ghi dung sai 2px và không Failed theo px. |
| 3 | Major | ELR99 case để trống trường chọn (15, 16, 18, 20–22, 26–29, 36, 39–42, 45, 46, 55, 56, 62–64, 70, 73, 84, …) | Expected bước 2 bảo không bấm lưu nếu không xóa trống được, bước 3 vẫn bắt bấm Lưu. | Bước 2 dừng và ghi nhận khi không xóa trống được; bước 3 chỉ bấm lưu khi trường đã trống. |
| 4 | Major | ELR99_18 | Case báo cáo dùng oracle lưu, tạo bản ghi và «Lưu hoặc gửi được». | Đổi expected thành lỗi tại «Năm», không xem/xuất; đối chứng xem/xuất được khi chọn Năm hợp lệ. |
| 5 | Major | ELR99_49, ELR99_50 | SSO điền mật khẩu/tên bằng chuỗi QA-AUTOTEST và đối chứng «Lưu hoặc gửi được». | Dùng alias BGD_A theo account.md; expected không vào hệ thống khi trống; đối chứng đăng nhập được. |
| 6 | Major | ELR99_41, _42, _44, _45, _46, _51 | Bước điền trường `*` còn lại nhét số điện thoại bằng chuỗi QA-AUTOTEST. | Số điện thoại dùng số thử QA cấp chưa dùng; ô chữ mới dùng tiền tố QA-AUTOTEST. |
| 7 | Major | ELR99_43–_46, ELR99_52–_56 | Phiếu đăng ký lớp không có tiên quyết lớp đang mở đăng ký. | Thêm BGD_A tạo và công bố lớp QA-AUTOTEST của đúng ID rồi mới mở phiếu. |
| 8 | Major | ELR99_75–_79 | Chỉnh sửa buổi không có buổi fixture; data «tạo mới» và dọn «0 bản ghi» mâu thuẫn hoàn nguyên. | Tạo lớp/buổi QA-AUTOTEST, chép giá trị, hoàn nguyên sau case, không đòi 0 bản ghi nếu phải giữ buổi. |
| 9 | Major | ELR99_81–_85 | Mở form sửa hồ sơ sau nhập Excel mà không có mẫu/dòng. | Tải mẫu hệ thống, nhập một dòng QA-AUTOTEST, mở Sửa đúng dòng đó. |
| 10 | Major | ELR99_86, ELR99_87 | Nhập điểm không có lớp, bài kiểm tra, học viên. | Dựng lớp/học viên QA-AUTOTEST như UITKQ_05 rồi mở hộp nhập điểm của học viên đó. |
| 11 | Major | ELR99_52, _58, _60, _80, _81, _89 | Đối chiếu ghi «5 trường *» hoặc «danh sách đổi theo hình thức» mà không nêu tên. | Chép tên trường `*` từ design vào bước 3 từng ID như nội dung thay thế trong báo cáo. |
| 12 | Major | ELR98_26, ELR98_27 | Pre đã login BGD_A nhưng bước gộp đăng nhập, tìm khóa portal và tạo lớp. | Tách bước SSO+tạo lớp BGD_A và bước portal tìm khóa; ghi số đo D-31 từng luồng. |
| 13 | Major | ELR98_30 | Không nêu form, vai hay URL; Test Data «đăng ký hoặc tạo lớp». | Cố định portal chưa đăng nhập, form đăng ký tài khoản, focus «Họ và tên» tại 320×568. |
| 14 | Major | ELR98_34, ELR98_35, ELR98_36 | Không liệt kê màn/modal phải đo. | Ghi danh sách 23 màn app Trung tâm, 27 màn app dân, và danh sách màn web chưa có nền 1366/390. |
| 15 | Major | ELR98_03, _06, _09, _12, _15, _18, _21, _24 | Tablet xoay 768→1024 nhưng không xoay lại 768. | Thêm bước 6 xoay lại 768×1024, ghi số đo D-31 và dữ liệu còn sau xoay lại. |
| 16 | Major | ELR98_31 | «Mở popup hoặc drawer» không nêu màn và nút. | Mở «Lớp học» / «Tạo lớp» / Hủy, hoặc drawer menu quản trị, tại 667×375. |
| 17 | Major | HVTK_04, ONKN_04, HLT_12, HLS_05, HLS_17, TTHS_15, TTHS_19, TTKH_04, TTMC_19, TTTI_05, THTI_06, DNKS_04, LMKH_43, LMCT_40, LMKP_24, LMHS_09, LMHS_52, TTMC_09, UBDH_08, UBCS_19, UIWCH_36/81/83/91/125, UIDDK_04–08, UIDDN_12, UIM_43, UISTAO_05/06, UITHV_23, HVDL_06, QTDL_13 | Nhánh có `*` chưa ghi Failed khi không hiện lỗi hoặc vẫn lưu/tạo. | Nối expected: không hiện lỗi hoặc vẫn lưu/tạo → Failed; câu chữ [PENDING Q-EL-197]. |
| 18 | Major | UIWCH_132, LH_07–10, HVHS_13, HLK_07, HLH_18 | UIWCH_132 thiếu Failed/Q-197; nhóm có `*` thiếu «vẫn lưu → Failed». | Thêm Failed khi vẫn tạo/lưu và [PENDING Q-EL-197]; giữ một invalid Thôn trên UIWCH_132. |
| 19 | Major | UBTI_14 | «Để trống nội dung bắt buộc» sau khi đọc `*` tiêu đề và mô tả, dễ trống hai trường. | Chỉ để trống «Mô tả», điền tiêu đề QA-AUTOTEST; Failed nếu có `*` mà không lỗi hoặc vẫn gửi. |
| 20 | Major | LMHS_09 | Expected bước 2 bị cắt «(lưu hay báo thiếu». | Viết đủ nhánh có `*` / không có `*` và câu «điền cả ba hoặc trống cả ba». |
| 21 | Minor | KSL_09, LH_06, HVHS_14, HVDDTH_06, DNKS_03, QTDV_14, UIWL_17 | Đã Failed hành vi nhưng thiếu [PENDING Q-EL-197] cho câu chữ. | Nối «Chỉ câu chữ thông báo là [PENDING Q-EL-197]» vào expected bước báo lỗi. |
| 22 | Minor | ELR97_01–13, ELR99_01–07 | Tiên quyết đăng nhập BGD_A lặp hai dòng. | Giữ một dòng đăng nhập BGD_A. |
| 23 | Minor | ELR99 form bắt đầu bằng chữ «form» (11, 12, 41, 42, 51, 53–57, 61–73, 75–79, 82–85, 87, 90–135) | Bước 1 viết «Mở form form …». | Viết «Mở form buổi học Trung tâm» / «Mở form lớp app Trung tâm». |
| 24 | Minor | ELR99_11–89, ELR98_39 | Group Excel mở lại sau khi đã sang group khác. | Đặt group theo form hoặc chuyển ELR98_39 sang group App native nền tảng, giữ nguyên ID. |
| 25 | Minor | UIDDK_03 | Tên còn «6 trường» sau khi thêm ô đồng ý. | Đổi tên thành «6 trường và ô đồng ý xử lý dữ liệu». |
| 26 | Minor | UIWCH_35 | Sửa R-99 làm mất ý cũ «focus ô». | Expected thêm focus về ô «Họ và tên», giữ Failed nếu vẫn tạo. |
| 27 | Minor | ELR97 màn có ô tìm (01–03, 07–11, 16–25, 28, 31, 33, 34, 37–43, 45–48, 50, 51) | Bước 3 nhập ô tìm rồi lại «đổi ô tìm sang giá trị khác mặc định». | Bước 3 chỉ nhập «R97KHONGCO»; nếu có bộ lọc thì đổi bộ lọc, không «đổi ô tìm». |
| 28 | Minor | ELR99_90–135 | Coverage Positive trong khi case có bước để trống và Failed. | Đổi Coverage thành Output conformance, giữ CL. |
| 29 | Minor | ELR97_14 | Bước viết «Mở màn màn chỉ số». | Viết «Mở màn chỉ số CS6 lớp trực tuyến, kết hợp bằng menu». |
| 30 | Minor | ELR98_01, ELR98_02, ELR98_03 | Pre «Thiếu tài khoản → Blocked» trên SSO chưa đăng nhập. | Bỏ dòng Q-EL-01; giữ «Mở trang SSO, chưa đăng nhập». |

---

## Không đưa vào issue (đã đối chiếu luật)

- P0–P3; không đòi High/Medium/Low.
- R-100: case mới đã đánh số bước, bullet `   - `, «…».
- R-97 ELR97_28 giữ ngôn ngữ theo STT 167.
- Viewport/zoom/OS scaling trên ELR98: điều kiện đo, không flag số.
- Zoom case OS Scaling 150% đi với laptop 13 inch / 1280×590 theo mẫu metadata R-98.
- Q-EL-197/198/199 PENDING.
- App Blocked D-30.
- D-14 không lấy số mẫu.
- 46 form ẩn không tách ID.
- Không sinh ELR98_40–46.
- Sheet ELR97 rút gọn.
- Expected số bước là tập con trên case wave cũ khi ý cũ còn.
- UISTAO_05/06 hai trường một case vì blueprint không bảo tách.
- Jordan live #1..#34: LMHS hoàn nguyên, cleanup validation, AUTHZ chưa đăng nhập — đã áp trên nguồn live, không báo lại.
- Draft khớp w8.mjs; ID 225 liên tục; 98 sửa đủ.

---

> **[Jordan] Hoàn thành review.**
> Bộ TC đạt **5/10**. Có **2 Critical**, **18 Major**, **10 Minor**.
> Ưu tiên cao nhất: #1 bước R-97 trên màn không có ô tìm; #2 ELR98_34 dung sai 2px; #3–#10 case R-99 không chạy được hoặc oracle sai.
> Báo cáo: `projects/ELearning/testcases/cap-nhat-r97-r99/review_jordan_r97_r99_20261230.md`
