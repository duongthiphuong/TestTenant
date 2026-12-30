# Review Jordan — Nửa đầu live 24/12 · 535 TC

- Reviewer: Jordan (QA Lead), agent thứ hai, context sạch
- File reviewed: `projects/ELearning/testcases/live-bo-sung/.draft_live_nua1.json`
- Blueprint: `blueprint_live_20261224.md` (L1 309) + `blueprint_live_mai_20261224.md` (chỉ LMTQ…LMKP)
- Total TCs: 535 | Date: 2026-12-24
- Dấu vân tay: `https://elearning-dongkinh.ddns.net/` · alias `admin_dongkinh` · bundle `index-B5drEDsc.js`
- QA 24/12 chọn sửa **tất cả** `#1..#34`. Morgan đã áp dụng vào `tc-data/` và regen `.draft_live_nua1.json`. MISSING-01…07 chưa thêm ID. QA 30/12/2026 yêu cầu xuất sheet: 535 case đã vào `testcase_ELearning.xlsx` trên 19 sheet `LM - … live`.

| Metric | Số lượng |
|--------|---------|
| TC đạt | 318 |
| TC có vấn đề | 217 |
| Critical | 4 |
| Major | 22 |
| Minor | 8 |
| Missing TC | 0 ID blueprint thiếu; 7 khoảng trống live (chờ QA cấp ID) |
| Duplicated TC | 0 case trùng hành vi; 6 cặp tên trùng |

Điểm tổng: **6/10**. ID đủ 535, không lỗ, không trùng 1957 ID cũ. Happy path 19 màn đủ ID.

## Phát hiện #1..#34

| # | Mức | TC-ID | Vấn đề | Đề xuất sửa |
|---|-----|-------|--------|-------------|
| 1 | Critical | LMHS_02, _03, _07–_13, _15, _16, _21, _27, _28, _31, _32, _41–_43, _46, _52 | Cleanup helper ghi «0 dòng» trong khi hồ sơ TT là bản ghi dùng chung, phải hoàn nguyên | Expected cleanup: «Form khớp bản đã chép trước khi sửa (mọi ô và tên tệp PDF). Còn lệch thì ghi CLEANUP_FAILED kèm tên ô lệch. Không tìm 0 dòng trên lưới hồ sơ.» |
| 2 | Critical | LMCN_08 | Step tìm «QA-AUTOTEST LMCN_08» nhưng LMCN_07 tạo chuỗi khác; case không tự tạo lớp | Tự tạo lớp QA-AUTOTEST LMCN_08, khóa nếu được, đọc hai cột, dọn lớp rồi chương trình |
| 3 | Critical | LMCT_27 | Tạo CT 2001 ký tự, không bước dọn; testData ghi «Chỉ đọc» | Thêm Sau case dọn chương trình; testData tạo mới QA-AUTOTEST |
| 4 | Critical | 19 case AUTHZ: LMLOP_82, LMCT_48, LMDH_17, LMLICH_14, LMDK_12, LMDD_12, LMSL_08, LMKSL_07, LMHV_12, LMTDK_14, LMCN_12, LMDT_46, LMTQ_10, LMHS_49, LMKH_47, LMCTI_13, LMKS_37, LMPR_11, LMKP_39 | Tiên quyết bắt đăng nhập admin trong khi case đo chưa đăng nhập | prerequisites: «Không đăng nhập, hoặc đã đăng xuất. Không dùng phiên admin_dongkinh.» |
| 5 | Major | LMDH_11/LMHV_07, LMLICH_05/LMKS_19, LMLICH_06/LMKS_20, LMDK_05/LMTDK_04, LMHV_04/LMTDK_06, LMCTI_05/LMPR_06 | Tên TC trùng giữa màn | Thêm tên màn vào caseName, giữ cả hai ID |
| 6 | Major | LMHS_24 | Gộp .png và .docx | Chỉ .png; .docx chờ QA cấp ID mới |
| 7 | Major | LMHS_11, LMHS_10, LMDH_07, LMLOP_35 | Gộp hai lớp giá trị trong một TC | Mỗi case một lớp; lớp còn lại chờ QA cấp ID |
| 8 | Major | LMLICH_02 | Expected «Đã chép giá trị» | Ghi khoảng D1–D2 rồi khoảng tuần kế |
| 9 | Major | LMLOP_07, LMHS_03, LMKH_04, LMDT_05, LMTDK_12 | Step «như case khác» | Chép đủ bước tạo dữ liệu của chính case |
| 10 | Major | Nhiều case validation (LMLOP_25…, LMCT_17, LMDT_15…, LMKH_08…, LMKS_12…, LMKP_11…) | Bấm lưu mà không dọn nếu UI vẫn lưu | Thêm Sau case dọn nếu còn bản ghi QA |
| 11 | Major | LMHS_14, _18, _19, _22–_26, _29, _30, _33, _40, _44, _47 | Sửa hồ sơ dùng chung không hoàn nguyên | Chép trước, hoàn nguyên sau |
| 12 | Major | LMDT_42 | Phụ thuộc LMDT_41 | Tự tạo đơn vị bỏ tick rồi tick lại |
| 13 | Major | LMLOP_03–_06 | Happy path dùng thôn có sẵn | Chọn thôn đang hiện, chép tên; list rỗng → Blocked; không bịa thôn |
| 14 | Major | LMDH_20 | Không tạo điểm QA; chỉ đọc | Đổi thành tìm theo tên đang hiện; coverage Positive |
| 15 | Major | LMKP_02, _03, _25, _26 | Form live có Loại khoản, Nội dung 0/300, chứng từ Tùy chọn, PDF/JPG/PNG tối đa 10 MB, tối đa 5 tệp — TC thiếu/nhầm 1 MB | Bám ảnh `form-kinhphi.png`; LMKP_25 chỉ PDF < 10 MB; LMKP_26 một đuôi, không .exe |
| 16 | Major | LMKS_02, LMKS_30 | Form live tên 0/200, câu hỏi 0/500 | Đọc counter; BVA 199/200/201 và 499/500/501 chờ QA cấp ID |
| 17 | Major | LMKS_20, LMLOP_62 | Expected bịa «báo quan hệ ngày» | PENDING, chép hành vi live |
| 18 | Major | Nhiều EG «Không lưu» / «Có thông báo lỗi» | Expected không chỉ chỗ quan sát | Chép nguyên văn thông báo + tìm QA 0 dòng |
| 19 | Major | LMHS_02, _03, _07, _08, _09 | Expected «Đã chép» | «Chép đủ các ô vào biên bản chạy» |
| 20 | Major | LMLOP_03, _04, _05 | Pending mã «Q-EL-mới» | «[PENDING banner điểm — chờ cấp mã Q-EL]» |
| 21 | Major | LMKH_07 | Blueprint: mỗi quý một lần lưu nếu list ≤5; TC chỉ chọn | Lưu từng quý nếu ≤5 |
| 22 | Major | LMKS_21, LMKS_22 | Ô type=date, gõ 32/04 có thể không được | Không Failed nếu trình duyệt chặn |
| 23 | Major | LMCTI_07 | Sửa chỉ tiêu thôn sẵn, không chép/hoàn nguyên | Chép V, nhập 20, hoàn nguyên V |
| 24 | Major | LMKS_34 | 0 thôn thử Lưu không tên QA, không dọn | Điền tên QA, dọn nếu lưu |
| 25 | Major | LMCT_44, LMLOP_37 | Cleanup CT lưu trữ trên lọc mặc định dễ sạch giả | Tìm cả Đang dùng và Đã lưu trữ |
| 26 | Major | LMKP_23 | Gộp dấu tiếng Việt và xuống dòng | Chỉ dấu; xuống dòng chờ ID mới |
| 27 | Minor | cả 535 | ref giống nhau | «Live 24/12 · prefix · control» |
| 28 | Minor | LMLOP_24, LMCT_02, LMKH_03, LMKS_03, LMKP_03, LMDT_04… | Một bước gói nhiều hành động | Tách bước |
| 29 | Minor | LMHS_22, LMHS_23 | 1 MB = 1048576 là giả định hệ số | Ghi giả định 1024×1024; UI từ chối thì chép, không Failed chỉ vì hệ số |
| 30 | Minor | LMKP_25 | PDF hoặc ảnh trong một happy | Chỉ PDF (trùng hướng #15) |
| 31 | Minor | LMLOP_76 | Banner live đủ hai câu | Chép «Chưa đủ dữ liệu để tạo lớp» và «Trung tâm chưa có điểm học tập đang dùng.» |
| 32 | Minor | LMKS_23 | Expected gói hai kết quả | Tách mở list / chọn thôn |
| 33 | Minor | LMCT_23 | Counter 0/2000 | Đọc counter live trước |
| 34 | Minor | LMKH_05, _06, _23 | Mặc định đọc live | Ghi probe 24/12 để đối chiếu, đọc lại lúc chạy |

## Missing (không thêm ID khi QA chưa duyệt)

| # | Ý | Vì sao |
|---|---|--------|
| MISSING-01 | LMHS đuôi .docx | R-51, #6 |
| MISSING-02 | LMHS_11 ký tự @# | R-51, #7 |
| MISSING-03 | LMKP JPG/PNG hợp lệ | UI nhận PDF/JPG/PNG |
| MISSING-04 | LMKP BVA 10 MB | UI ghi mỗi tệp tối đa 10 MB |
| MISSING-05 | LMKS BVA 200 / 500 | Ảnh form 0/200, 0/500 |
| MISSING-06 | LMKP BVA nội dung 300 | Ảnh form 0/300 |
| MISSING-07 | Mặc định từng control form KS / KP | R-23; blueprint L2 chưa in đủ 5 cột |

Lane security, mobile, UBND/thôn: Not covered theo phạm vi đã chốt.

## Ưu tiên nếu QA chọn sửa

#1 cleanup hồ sơ · #2 LMCN_08 · #3 LMCT_27 · #4 tiên quyết AUTHZ · rồi #15/#16 lệch form live.
