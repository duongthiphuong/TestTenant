# Jordan review — wave 5 (Phiếu) · 2026-10-08

> `gen-testcase` mode manual · Phase 5 → **🚪 Phase 6 (cổng cứng H-01): chưa sửa gì, chờ QA chọn.**
> 4 lượt Jordan độc lập, mỗi sheet một lượt context sạch, chỉ đọc.
> Máy kiểm trước review (`tc-data/w5-check.js`): 342/342 ID khớp plan, đúng thứ tự, mọi kỳ vọng trỏ đúng bước, mọi case có bước dọn.
> Mã gốc trong ngoặc, vd `(PLQ-#1)`. Số toàn cục: MP #1–20 · PLQ #21–50 · PLB #51–72 · PLP #73–96.

## Tổng

| Sheet | TC | Điểm | 🔴 | 🟡 | 🟢 | Số toàn cục |
|---|---|---|---|---|---|---|
| Mẫu phiếu (MP) | 85 | 7/10 | 0 | 9 | 11 | #1–#20 |
| Phiếu - Danh sách & form (PLQ) | 120 | 6/10 | 1 | 16 | 13 | #21–#50 |
| Phiếu - Biểu quyết & kết quả (PLB) | 76 | 6/10 | 1 | 12 | 9 | #51–#72 |
| Phiếu trong phiên (PLP) | 61 | 6/10 | 2 | 12 | 10 | #73–#96 |
| **Tổng** | **342** | | **4** | **49** | **43** | **96** |

TC phát sinh (ngoài blueprint, QA quyết riêng, **không** gộp vào «tất cả»): #17–20, #48–50, #70–72, #93–96.

## Mục trùng giữa các sheet — một lần sửa phủ nhiều số

| Chủ đề | Số | Cách sửa chung |
|---|---|---|
| Dọn phiếu gắn phiên không sạch: xóa phiên xong phiếu về «Độc lập» nhưng không quay lại xóa | #21, #74 | Viết lại `DON_PL_PHIEN` (_w5.js) + `DON_CHAY` (plp-chung.js): Kết thúc phiếu đang chạy → dọn phiên → quay lại `/admin/surveys` xóa mọi phiếu còn → 0 dòng ở cả hai màn. |
| Network mở SAU thao tác → vế «không có request» luôn đạt (R-17) | #1, #23, #53, #84 | Thêm tiên quyết «Mở F12 › Network, tick Preserve log TRƯỚC bước 1; quên → vế Network Blocked». |
| Nhãn gắn «Observed» không có trong báo cáo khảo sát (R-75), dù phần lớn có trong `RESULT.json` | #2, #25, #26, #57, #64, #79, #80, #81 | Bổ sung §1.2–§1.5 báo cáo khảo sát từ `RESULT.json`; nhãn không có cả ở `RESULT.json` thì bỏ «Observed», nối `NHAN_KHAC`. |
| Bước dựng (Hoàn thành / Chạy / Gửi / Kết thúc / Công bố) không khai case gốc (R-55) | #7, #35, #63, #76 | Thêm vào `P` từng sheet: «bước dựng hỏng → Blocked, gắn case gốc HKG_PLQ_88 / PLB_01 / PLB_24 / PLB_50 / PLB_58». |
| Chính tả toast chấm lặp ngoài case gốc D-29 (R-71) | #24, #59, #85 | Chỉ PLQ_42 và PLB_58 chấm chính tả; case khác «chép toast, chính tả chấm ở case gốc». |
| Case XSS thiếu `LANE_SEC` | #6, #33 | QA quyết một lần cho MP_81, MP_82, PLQ_120. |
| Phát lại body phiếu B sang phiếu A → 4xx vì sai dữ liệu, không vì quyền | #51, #52 | Lấy mẫu request trên chính phiếu A, chỉ đổi Bearer. |
| Kỳ vọng «không thấy» thiếu đối chứng (R-59) | #29, #30, #60, #88, #89 | Thêm bước đối chứng cùng từ khóa / cùng lưới. |
| Thiếu tiên quyết bộ gõ GO (R-47) | #8, #39 | Nối `GO`. |
| Ngưỡng / dung sai tự đặt (K-01) | #5, #9, #56 | Đổi sang ghi số đo, không chấm. |

## Danh sách phát hiện

### Mẫu phiếu (HKG_MP_)
- **#1** (MP-#1) 🟡 MP_02 (P0), 20, 21, 23, 34, 47, 51, 58, 66, 67, 71 — kiểm Network nhưng không mở trước khi bấm; MP_02 xem Network sau khi đã mở URL → luôn đạt. → tiên quyết «Mở F12 › Network, tick Preserve log TRƯỚC bước 1 (R-17); quên → vế Network Blocked»; MP_02 bước 3 «Mở F12 › Network (Preserve log) → gõ thẳng URL `/admin/votings`».
- **#2** (MP-#2) 🟡 MP_02 b3, 18, 20, 26, 31–34, 41, 42, 45, 66, 69 — «Observed» cho nhãn không có trong báo cáo (chữ «Không đủ quyền truy cập» của thanh_vien, 3 radio, icon «Nhân bản», placeholder, maxlength, lỗi dưới ô, popconfirm, toast trùng ở Sao chép); có trong `RESULT.json`. → (a) bổ sung báo cáo §1.2 từ `RESULT.json`, hoặc (b) nối `NHAN_KHAC` vào từng vế.
- **#3** (MP-#3) 🟡 MP_57, 67 — chấm cứng «Tiêu đề của mẫu không được để trống» (chỉ thấy ở Thêm mới; spec form Sửa / Sao chép ghi «Tiêu đề không được để trống»). → «Lỗi bắt buộc dưới ô Tiêu đề, không lưu; riêng chữ: [PENDING Q-HKG-173] chép nguyên văn».
- **#4** (MP-#4) 🟡 MP_55 — Thời gian sửa chỉ tới phút, sửa cùng phút → Failed oan. → chèn «chờ đồng hồ sang phút mới rồi mới mở Sửa».
- **#5** (MP-#5) 🟡 MP_40, 46 — 20 phương án / 30 vấn đề là mẫu (Q-HKG-170 chưa chốt) nhưng chấm cứng «đủ 20 (30)». → «Lưu đủ, HOẶC bị chặn ở thứ n → ghi n + chữ báo, PENDING Q-HKG-170; chấm cứng: không vỡ bố cục, không 5xx, không mất phương án đã nhận».
- **#6** (MP-#6) 🟡 MP_81, 82 — payload XSS không gắn `LANE_SEC` (blueprint §1, R-43). → thêm `LANE_SEC`; hoặc QA chốt XSS hiển thị là chức năng và ghi learnings.
- **#7** (MP-#7) 🟡 MP_62, 76, 78–82 — dựng phiếu theo luồng sheet khác, không đích danh case gốc. → MP_62, 76 «Đã chạy HKG_PLQ_37, HKG_PLQ_89 PASS»; MP_78–81 «HKG_PLQ_35»; MP_82 «HKG_PLQ_88, HKG_PLB_01, HKG_PLB_22»; Failed/Blocked → Blocked.
- **#8** (MP-#8) 🟢 MP_39, 44 — gõ `QA-AUTOTEST` thiếu GO. → đổi `P_MP` → `P`.
- **#9** (MP-#9) 🟢 MP_09 — «lệch ≤ 2 phút» tự đặt. → «Thời gian tạo nằm trong [giờ ghi bước 1, giờ thấy toast], định dạng `dd/mm/yyyy HH:mm`».
- **#10** (MP-#10) 🟢 MP_70, 77, 79 — `XOA_MAU` nhét toast vào cột Bước; MP_70 vừa ghi cứng vừa PENDING. → bỏ toast khỏi `XOA_MAU`, kỳ vọng «Toast xóa thành công (Observed «Xóa thành công»), dòng mất».
- **#11** (MP-#11) 🟢 MP_62, 76, 82 — nhập Tiêu đề rồi mới chọn Mẫu phiếu, có thể bị ghi đè. → khi có `opt.mau`, chọn mẫu trước rồi mới nhập Tiêu đề.
- **#12** (MP-#12) 🟢 MP_26 — thiếu vế «lưới hiện đủ 256». → «Ô Tiêu đề ở lưới hiện đủ, hoặc cắt «…» kèm tooltip đủ 256; chép cách hiển thị».
- **#13** (MP-#13) 🟢 MP_26, 27, 28, 30 — «Console đọc `.length`» không nói cách lấy ô. → «Bấm vào ô, Console gõ `document.activeElement.value.length`».
- **#14** (MP-#14) 🟢 MP_19 — dùng Q-HKG-70 nhưng blueprint §10 không liệt kê. → khi ghi `pending/`, thêm «wave 5: HKG_MP_19» vào «Điền vào» của Q-HKG-70.
- **#15** (MP-#15) 🟢 MP_04–06 — chưa có tài khoản chia quyền vẫn tạo mẫu rồi mới Blocked. → bước 0 «đăng nhập tài khoản ở tiên quyết, xác nhận thiếu đúng quyền; không có → Blocked ngay».
- **#16** (MP-#16) 🟢 Chưa có charter ET-W5. → sinh `charters_wave5_20261008.md` ở Phase 7 (đằng nào cũng làm).
- **#17** (MP-#17) 🟡 *Phát sinh* — Chưa đăng nhập mở thẳng `/admin/votings` → về `/auth/login`, không response 200 chứa danh sách (P0, không `LANE_SEC`).
- **#18** (MP-#18) 🟡 *Phát sinh* — thanh_vien phát lại request Sửa mẫu (ID mẫu A) → 4xx (kỳ vọng 403), mẫu A giữ tiêu đề; lane security.
- **#19** (MP-#19) 🟢 *Phát sinh* — thanh_vien phát lại request đọc danh sách / chi tiết mẫu → 4xx, không trả dữ liệu.
- **#20** (MP-#20) 🟢 *Phát sinh* — Nhân bản vấn đề loại «Biểu quyết» → vẫn khóa Đồng ý / Không đồng ý, không có «Thêm phương án».

### Phiếu - Danh sách & form (HKG_PLQ_)
- **#21** (PLQ-#1) 🔴 PLQ_09, 13, 28, 109 (và mọi case dùng `DON_PL_PHIEN`) — câu dọn tự mâu thuẫn, không thể sạch (phiếu về «Độc lập» sau khi xóa phiên, không có bước xóa lại). → «Sau case: (1) admin_A dọn phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` (Bản nháp: Xóa; Công bố: `deletes` → 403 thì `cancel-request-publish` → `deletes`) → 0 dòng. (2) «Phiếu lấy ý kiến» tìm `QA-AUTOTEST <MÃ> <RUN_ID>` → mọi dòng kể cả phiếu vừa về «Độc lập»: Đang biểu quyết thì Kết thúc trước → Xóa → 0 dòng. Còn dòng → CLEANUP_FAILED».
- **#22** (PLQ-#2) 🟡 PLQ_09, 13, 28, 109 — `PRE_PHIEN` dựng phiên Bản nháp; khảo sát chỉ thấy tab Phiếu ở phiên Công bố → dễ Blocked oan. → dựng bằng `W3.CB` + `PRE_CB`, bỏ câu «dùng phiên Bản nháp».
- **#23** (PLQ-#3) 🟡 PLQ_03 b4, 42, 55, 62, 66, 85, 88, 94, 95, 116 — mở Network sau hành động; endpoint `POST /api/survey` chưa quan sát. → tiên quyết mở Network trước; PLQ_88 b2 «chép phương thức + URL request tạo = REQ_TAO»; case khác «Network không có REQ_TAO trả 2xx».
- **#24** (PLQ-#4) 🟡 PLQ_62, 66, 90 — chấm lặp chính tả «Vui điền…» (D-29 chỉ giao PLQ_42). → «có toast lỗi (chính tả chấm ở HKG_PLQ_42)».
- **#25** (PLQ-#5) 🟡 PLQ_55 b2, 85 b2, 99 b2, 02 b4 — chấm cứng nhãn «Observed» không có căn cứ. → bỏ «Observed», nối «nhãn khác → làm theo nhãn thật, Spec mismatch; vế chặn lưu vẫn chấm»; PLQ_99 «ghi nhận nút có trên form; vế đổi Tiêu đề vẫn chấm».
- **#26** (PLQ-#6) 🟢 PLQ_01, 08, 17, 24, 26, 28, 29, 31, 35, 44, 49, 51, 63, 67 — «Observed» cho nút / lọc / maxlength / chữ «1 đến 99999» chưa có trong báo cáo. → «(blueprint — chưa có trong báo cáo khảo sát; nhãn khác → làm theo nhãn thật, không có → Blocked)».
- **#27** (PLQ-#7) 🟡 PLQ_02 b5 — chấm cứng «Chỉ có «Xem»», ghi nhầm trạng thái, trùng PLQ_17. → «Chép nút dòng; chấm ở HKG_PLQ_17 (Q-HKG-180)».
- **#28** (PLQ-#8) 🟡 PLQ_01 b4 — «thấy phiếu người khác tạo» dựa dữ liệu có sẵn (R-38). → «Vế này Blocked tới khi Q-HKG-167 có tài khoản khác tạo `… PLQ_01 <RUN_ID> Khác`».
- **#29** (PLQ-#9) 🟡 PLQ_05 — không chứng minh thấy dòng → «không có Sao chép» luôn đạt. → chèn bước tìm dòng; không thấy → vế Blocked.
- **#30** (PLQ-#10) 🟡 PLQ_112 b6 — «0 dòng ở Phiếu của tôi» thiếu đối chứng trước khi xóa. → thanh_vien thấy KT, CB trước; không thấy → Blocked.
- **#31** (PLQ-#11) 🟡 PLQ_34 — dựa «> 10 phiếu có sẵn» (R-50). → tạo 11 phiếu Bản nháp `PLQ_34 <RUN_ID> 01…11`, kiểm 10 dòng / 2 trang, trang 2 có 1 dòng; dọn bằng DON_PL.
- **#32** (PLQ-#12) 🟡 PLQ_104 b1 — `TAO_PL` đã đóng form trước khi chép URL. → «MO_TAO_PL → DIEN_PL → Hoàn thành → chép URL `?surveyId=…&command=Edit` → đóng».
- **#33** (PLQ-#13) 🟡 PLQ_120 — XSS thiếu `LANE_SEC` (R-43, như wave 4). → thêm `LANE_SEC`, coverage «Security».
- **#34** (PLQ-#14) 🟡 PLQ_35 — case mặc định không đọc đủ từng ô theo ma trận §3.5. → thêm Mẫu phiếu trống, Người điều hành / biểu quyết trống, công tắc đồng bộ, Thời điểm kết thúc trống.
- **#35** (PLQ-#15) 🟡 PLQ_06, 14–16, 18, 24, 99–104, 106, 108, 111, 112, 114, 115 — bước dựng không trỏ case gốc. → tiên quyết «bước dựng hỏng → Blocked; chấm ở HKG_PLQ_88 / PLB_01 / PLB_50 / PLB_58».
- **#36** (PLQ-#16) 🟡 PLQ_73, 75–84, 106 — «không có dữ liệu để dọn» là giả định (tệp có thể đã lên Thư viện cá nhân). → thêm «Thư viện cá nhân admin_A tìm `QA-AUTOTEST <MÃ> <RUN_ID>` → 0 tệp; còn → xóa, đọc lại; không xóa được → CLEANUP_FAILED».
- **#37** (PLQ-#17) 🟢 PLQ_25 — D-10 cho cả «Kết thúc / Đã kết thúc». → ««Kết thúc» (hoặc «Đã kết thúc», D-10)».
- **#38** (PLQ-#18) 🟢 PLQ_59 — ngày cứng `2026-10-08`. → «`<ngày mai YYYY-MM-DD> 10:00`».
- **#39** (PLQ-#19) 🟢 PLQ_04–07, 70 — thiếu GO. → nối `GO`.
- **#40** (PLQ-#20) 🟢 PLQ_78, 79 — `FX_PRE` (`--nhe`) mâu thuẫn `PRE_50`. → bỏ `FX_PRE`, giữ `PRE_50`.
- **#41** (PLQ-#21) 🟢 PLQ_79 — chỉ đo mốc 1024²; Q-HKG-26 cần cả 10⁶. → thêm tệp 50.000.000 byte, ghi nhận nhận / chặn.
- **#42** (PLQ-#22) 🟢 PLQ_93 b3 — tự giả định «PUT». → «chép phương thức + URL; chấm ở bước 4».
- **#43** (PLQ-#23) 🟢 PLQ_88 (P0) — không mở lại kiểm dữ liệu đã lưu. → thêm bước mở lại: Tiêu đề, 1 giờ 0 phút, Người điều hành, biểu quyết, Vấn đề 1 đúng.
- **#44** (PLQ-#24) 🟢 PLQ_119 — chu_tri đang là người điều hành phiếu A, nhiễu phép thử. → `TAO_PL('PLQ_119','A',{ dh: TK })`.
- **#45** (PLQ-#25) 🟡 PLQ_04 — thiếu vế «được gán điều hành» của blueprint. → admin_A tạo `… PLQ_04 <RUN_ID> Gán` với Người điều hành = tài khoản tiên quyết; thấy «Riêng», «Gán», không thấy «Admin».
- **#46** (PLQ-#26) 🟢 PLQ_09 b5 — vế «Phiên họp / Nội dung» không bao giờ dựng. → trỏ HKG_PLP_14.
- **#47** (PLQ-#27) 🟢 PLQ_104 — thiếu URL phiếu Đã công bố. → chép URL_CB, lặp bước 5.
- **#48** (PLQ-#28) 🟡 *Phát sinh* — Case gốc «sau Hoàn thành bấm «Hủy» → form đóng, phiếu vẫn Hoạt động, dữ liệu giữ» (hơn 80 case dựa vào thao tác này).
- **#49** (PLQ-#29) 🟢 *Phát sinh* — [security] phát lại REQ_TAO với tiêu đề 300 ký tự → 4xx hoặc cắt, KHÔNG lưu đủ 300 (Q-HKG-168).
- **#50** (PLQ-#30) 🟢 *Phát sinh* — Tìm phiếu chữ thường / không dấu → ghi nhận, PENDING Q-HKG-76.

### Phiếu - Biểu quyết & kết quả (HKG_PLB_)
- **#51** (PLB-#1) 🔴 PLB_34 (P0) — phát lại body phiếu B (surveyId + id phương án của B) sang A → 4xx vì sai dữ liệu → PASS giả. → bỏ phiếu B; cửa sổ 1 thanh_vien gửi A «Đồng ý», Copy as fetch; cửa sổ 2 thu_ky phát lại nguyên lệnh, chỉ đổi Bearer → «4xx (kỳ vọng 403), KHÔNG 2xx; 400 lỗi dữ liệu → Blocked»; admin_A: Đã biểu quyết 1/1, Xem chi tiết không có Thư ký.
- **#52** (PLB-#2) 🟡 PLB_75 — cùng lỗi body B→A, không đo được trùng bản ghi. → thanh_vien gửi A qua UI, Copy as fetch, `Promise.all` 2 bản nguyên lệnh → không 5xx; Kết quả A Đã biểu quyết 1/1.
- **#53** (PLB-#3) 🟡 PLB_30, 32, 33 — kiểm Network không mở trước. → «F12 › Network (Preserve log) mở trước khi bấm».
- **#54** (PLB-#4) 🟡 PLB_32, 54, 55 (và 06) — mốc «+3 phút» (PLB_06 +2) đặt sớm, có thể hết giờ trước khi kiểm. → chọn thời điểm kết thúc SAU CÙNG = giờ máy +5 phút, PRE_CHO(6); PLB_32, 55 mở sẵn cửa sổ thanh_vien; PLB_32 thêm «tới 0 mà Gửi bị khóa / modal đóng → cũng đạt»; PLB_06 «Hoàn thành bị chặn → Blocked».
- **#55** (PLB-#5) 🟡 PLB_53 — `PRE_00` khóa chấm cả case, mâu thuẫn kỳ vọng cứng; vòng thử không điểm dừng. → «[PENDING Q-HKG-175] riêng thời lượng ngắn nhất: nhập 0 giờ 1 phút (dữ liệu dựng); UI chặn → Blocked, không thử giá trị khác; vế tự Kết thúc và F5 vẫn chấm»; PRE_CHO(2).
- **#56** (PLB-#6) 🟡 PLB_23 — dung sai «≤ 1 phút», «±3 giây» tự đặt; tag BVA không có biên. → «chấm cứng 0 < R1 < 01:00:00; R2 < R1, không âm; ghi R1 − R2, không chấm độ chính xác»; kỹ thuật BVA → CL.
- **#57** (PLB-#7) 🟡 PLB_04, 31, 03 — Observed sai căn cứ (chưa ai khảo sát phiếu Hoạt động ở góc thanh_vien / chu_tri). → bỏ «Observed», nối `NHAN_KHAC`; ref PLB_03 «chưa quan sát chu_tri ở phiếu Hoạt động», không có nút → Blocked.
- **#58** (PLB-#8) 🟡 PLB_46 — ghi «spec có ô tìm → Spec mismatch» nhưng build có ô «Tìm theo tên người biểu quyết». → kỳ vọng liệt kê đủ ô tìm, ô lọc, cột; chỉ tiêu đề modal khác spec mới ghi Spec mismatch.
- **#59** (PLB-#9) 🟡 PLB_60 — chấm lặp chính tả toast Công bố. → «toast chép nguyên văn; chính tả chấm ở HKG_PLB_58».
- **#60** (PLB-#10) 🟡 PLB_12 (P0) — «không hiện» thiếu đối chứng. → thêm phiếu `… PLB_12 <RUN_ID> Đối chứng` gán thanh_vien; chỉ thấy Đối chứng, không thấy phiếu chính; không thấy cả hai → Blocked.
- **#61** (PLB-#11) 🟡 PLB_70 (và 68) — đổi trưởng đơn vị thật; trả lại không nằm trong «Sau case». → tiên quyết «chỉ dùng đơn vị QA-AUTOTEST riêng; chưa có → Blocked»; «Sau case (chạy bất kể kết quả): đổi trưởng về như cũ → khớp ghi chép; lệch → CLEANUP_FAILED».
- **#62** (PLB-#12) 🟡 PLB_74 — kỳ vọng tự mâu thuẫn «KHÔNG 2xx; nếu 2xx…»; chưa chắc có request riêng khi bấm Xem. → «4xx (kỳ vọng 403). 2xx có lựa chọn của Thư ký → Failed; 2xx không có → chép thân, Blocked chờ QA»; không có request riêng → dùng `GET` của modal kết quả.
- **#63** (PLB-#13) 🟡 Cả sheet — bước dựng không khai case gốc. → thêm vào `P`: «Hoàn thành (HKG_PLQ_88), Chạy (HKG_PLB_01), Gửi (HKG_PLB_24), Kết thúc (HKG_PLB_50), Công bố (HKG_PLB_58); dựng hỏng → Blocked».
- **#64** (PLB-#14) 🟢 PLB_10, 11, 19, 22, 25, 39, 46 — nhãn Observed có trong `RESULT.json` nhưng thiếu ở báo cáo. → không sửa case; bổ sung §1.4 báo cáo khảo sát.
- **#65** (PLB-#15) 🟢 PLB_04 ≡ PLB_31. → giữ ID, đổi PLB_31: «thanh_vien mở thẳng `/admin/my-surveys?surveyId=<id>&command=Take` khi phiếu Hoạt động → không gửi được, Đã biểu quyết 0/1».
- **#66** (PLB-#16) 🟢 Test Data PLB_07, 10, 13–15, 34, 72, 73, 75 — hậu tố nằm ngoài backtick. → dùng `TEN(m,'A')`.
- **#67** (PLB-#17) 🟢 PLB_58 — ghi cứng câu đúng; D-29 chỉ chấm chính tả. → «đúng chính tả (D-29), chép nguyên văn; câu khác nhưng đúng chính tả → đạt, chữ ghi nhận theo Q-HKG-173».
- **#68** (PLB-#18) 🟢 PLB_59 — «100%» trong khi build hiện «100.0%». → ««1/1 — 100.0%»».
- **#69** (PLB-#19) 🟢 PLB_09 — lần bấm thứ hai có thể mở modal kết quả. → «modal mở ở lần bấm thứ hai là chấp nhận được; đóng rồi đọc trạng thái».
- **#70** (PLB-#20) 🟢 *Phát sinh* — Xem chi tiết: ô «Tìm theo tên người biểu quyết» đúng / không có.
- **#71** (PLB-#21) 🟢 *Phát sinh* — Chọn 1 phương án: gửi rồi đếm kết quả.
- **#72** (PLB-#22) 🟢 *Phát sinh* — Sửa phiếu đã gửi rồi «Hủy» → kết quả giữ lựa chọn cũ (PLYKCT_60).

### Phiếu trong phiên (HKG_PLP_)
- **#73** (PLP-#1) 🔴 PLP_06–14 — tiên quyết đứng ở `/admin/meetings`, bước `TAO_PL` bấm «Thêm mới» mở form tạo **phiên**; bước `CB` lại đứng ở `/admin/surveys` → P0 PLP_08 không chạy được. → bước tạo phiếu = `MO_PL + ' → ' + TAO_PL(...)`; bước dựng phiên = `MO_PHIEN + ' → ' + CB(...)`; PLP_07 áp cả phiên `Phien2`.
- **#74** (PLP-#2) 🔴 Cả sheet (`DON`, `DON_CHAY`) — sau dọn phiên không quay lại xóa phiếu; `DON_CHAY` thiếu cả mệnh đề phiếu gắn phiên. → cùng câu dọn với #21, thêm «phiếu Đang biểu quyết mà modal không có Kết thúc → chu_tri bấm «Đóng phiếu» ở panel»; bước cuối kiểm `/admin/meetings` 0 dòng.
- **#75** (PLP-#3) 🟡 PLP_36 và mọi case dùng `DANG` — `DANG_OK` chấm cứng nút «Công bố» (đang là ứng viên bug ở PLP_42) → dev sửa thì ~20 case Failed oan. → «dòng có «Đóng phiếu» và «Xem kết quả»; chép nút khác (vd «Công bố» — chấm ở HKG_PLP_42)».
- **#76** (PLP-#4) 🟡 PLP_36 — chấm cứng «chạy được khi phiên còn Công bố» trong khi PLP_37 đang PENDING Q-HKG-182 cho đúng điều đó. → tiên quyết PLP_36 (và `DANG`): «được chạy khi phiên chưa Bắt đầu còn chờ Q-HKG-182, case gốc HKG_PLP_37 chạy trước; build chặn → Blocked».
- **#77** (PLP-#5) 🟡 PLP_47 — mẫu số «1/2 (Thành viên, Hỗ trợ)» phụ thuộc Q-HKG-178; kỳ vọng «POST 200» mà không mở Network. → chép danh sách biểu quyết = N ở bước 2; mở Network (Preserve log); kỳ vọng «Đã biểu quyết 1, mẫu số = N; [PENDING Q-HKG-178] riêng Hỗ trợ có tính vào mẫu số không».
- **#78** (PLP-#6) 🟡 PLP_39, 50 — `nguoi_uy_quyen` không được mời nên không có thẻ ở Trang chủ; wave 3 đã có đường chuẩn. → tiên quyết «Đã chạy HKG_UQ_24 PASS vế 8–9»; bước đồng ý «`nguoi_uy_quyen` → Lịch họp cá nhân → ngày mai → bấm sự kiện → «Đồng ý ủy quyền»»; người nhận biểu quyết cũng vào theo đường này.
- **#79** (PLP-#7) 🟡 PLP_45 (và `MC_PL`) — «2 bảng (Observed)», «menu trái» không có trong khảo sát; ND1 không có phiếu nên bảng nội dung có thể không hiện. → tạo phiếu ND1; kỳ vọng «P1 ở phần phiên, phiếu ND1 ở phần nội dung — chép nhãn; nhãn khác → theo nhãn thật; không có → Blocked»; bỏ chữ «menu trái».
- **#80** (PLP-#8) 🟡 PLP_05 — «Observed dạng «Phiên họp / Nội dung»» không có căn cứ. → «Nơi sử dụng chứa tên phiên và «ND1 QA» — chép nguyên văn»; bỏ Observed ở ref.
- **#81** (PLP-#9) 🟡 PLP_29, 01, 06 — «Observed» cho nút Sao chép / cột lưới tab / nội dung thẻ. → PLP_29 thêm câu dự phòng nhãn; PLP_01, 06 bỏ «Observed» các phần đó, giữ `NHAN_KHAC`.
- **#82** (PLP-#10) 🟡 PLP_01, 02, 15, 17, 18, 25, 34, 44, 45 — case chỉ đọc UI đều tự dựng phiên Công bố (R-69). → nhóm `PLP_UI`: PLP_34 dựng phiên dùng chung (ND1, P1, phiếu ND1), các case còn lại dùng lại, PLP_45 dọn cuối; ghi thứ tự chạy vào blueprint §5.
- **#83** (PLP-#11) 🟡 `DANG` + PLP_28, 40, 43, 47, 52, 54, 59, 60 — `XN_` xong lại «Đăng xuất, đăng nhập» cùng tài khoản. → thêm tham số «đang ở `<ai>` thì bỏ đăng xuất/đăng nhập» cho `QTP_`, `MC_PL`, `BQ_MC`.
- **#84** (PLP-#12) 🟢 PLP_60 — mở F12 rồi mới đổi tài khoản → Network bị xóa. → «F12 › Network → tick Preserve log» rồi mới `BQ_MC`.
- **#85** (PLP-#13) 🟢 PLP_41 — toast «Đóng phiếu…» ở panel chưa khảo sát; chính tả Công bố đã có case gốc PLB_58. → «Kết thúc; chép toast»; ««Đã công bố»; chép toast; sai chính tả cùng chuỗi → ghi «trùng HKG_PLB_58»».
- **#86** (PLP-#14) 🟢 PLP_54 — «Xem kết quả» ở màn chờ chưa quan sát; «số liệu giống ảnh» chung chung. → thêm đường dự phòng qua «Phiếu của tôi»; kỳ vọng «Đồng ý 1, Không đồng ý 0, Đã biểu quyết 1/N — trùng từng số với panel».
- **#87** (PLP-#15) 🟢 PLP_58 — chu_tri đang ở panel mà bước sau «Ở phòng họp». → `VAO('chu_tri','PLP_58',H)` → «Kết thúc phiên họp» → xác nhận.
- **#88** (PLP-#16) 🟢 PLP_44 — trùng phép đo HKG_PLQ_13, thiếu đối chứng. → PLQ_13 ghi «kiểm ở HKG_PLP_44»; PLP_44 thêm phiếu độc lập DL có «Chạy phiếu» làm đối chứng.
- **#89** (PLP-#17) 🟢 PLP_61 — «Không có P1» đạt cả khi gõ sai từ khóa. → thêm bước thanh_vien tìm P1 → có (đối chứng).
- **#90** (PLP-#18) 🟢 PLP_40 b4 — mở URL panel trùng lá MHQT_2 wave 4. → bỏ bước 4, ghi tiên quyết trỏ MHQT_2.
- **#91** (PLP-#19) 🟢 `BQ_MC` (PLP_47, 50, 52, 54, 60) — chưa nói làm gì nếu đã xác nhận mà không thấy nút. → «thử «Phiếu của tôi» → «Tham gia biểu quyết»; cả hai không có → Failed (D-04 mục 3), chụp màn».
- **#92** (PLP-#20) 🟢 PLP_22, 20 — PLP_22 coverage `Boundary` không có biên; tên PLP_20 «Bỏ thành viên» nhưng bước gỡ Người hỗ trợ. → PLP_22 coverage `Positive`; PLP_20 tên «Bỏ Người hỗ trợ khỏi phiên → ghi nhận có bị gỡ khỏi danh sách biểu quyết».
- **#93** (PLP-#21) 🟡 *Phát sinh* — chu_tri chưa xác nhận gọi `PUT /api/survey/run/<id>` bằng Bearer của mình → 4xx; P1 vẫn Hoạt động (P0, `LANE_SEC`, D-04 mục 3 — server có chặn không, khảo sát chỉ thấy UI ẩn nút).
- **#94** (PLP-#22) 🟡 *Phát sinh* — thanh_vien chưa xác nhận phát lại `POST /api/survey-response` → 4xx; Đã biểu quyết không tăng (P0, `LANE_SEC`).
- **#95** (PLP-#23) 🟡 *Phát sinh* — Luồng chính phiếu của nội dung ND1: chạy ở bảng ND1 → thanh_vien gửi → Đã biểu quyết 1 (P1; bị chặn → Blocked theo Q-HKG-182).
- **#96** (PLP-#24) 🟢 *Phát sinh* — thanh_vien đã gửi rồi Báo vắng → ghi nhận phiếu còn tính không (P2; cần câu hỏi mới Q-HKG-187).

## Thiếu so với blueprint

Không sheet nào thiếu lá: 342/342 khớp plan. Thiếu vế trong case đã có: #12 (MP_26), #34 (PLQ_35), #45 (PLQ_04), #46 (PLQ_09).
