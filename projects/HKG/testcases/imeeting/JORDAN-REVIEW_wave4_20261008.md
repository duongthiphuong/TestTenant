# Jordan review — wave 4 (Tài liệu) · 2026-10-08

> `gen-testcase` mode manual · Phase 5 → **🚪 Phase 6 (cổng cứng H-01): chưa sửa gì, chờ QA chọn.**
> 5 lượt Jordan độc lập, mỗi sheet một lượt context sạch, chỉ đọc.
> Máy kiểm trước review (`tc-data/w4-check.js`): 549/549 ID khớp plan, đúng thứ tự, mọi kỳ vọng trỏ đúng bước, mọi case có bước dọn.
> Đã đối chiếu tay #65 (TLP-#1): `survey-wave4.js:178` xác nhận API xác thực bằng header `Authorization: Bearer`.
> Mã gốc trong ngoặc, vd `(TLT-#1)`.

## Tổng

| Sheet | TC | Điểm | 🔴 | 🟡 | 🟢 | Số toàn cục |
|---|---|---|---|---|---|---|
| Tài liệu phiên - Chủ đề, duyệt (TLC) | 97 | 6.5/10 | 2 | 8 | 9 | #1–#19 |
| Tài liệu phiên - Tệp, nhóm (TLT) | 102 | 7/10 | 1 | 8 | 9 | #20–#37 |
| Quản trị phiên (QTP) | 100 | 6/10 | 2 | 12 | 13 | #38–#64 |
| Trong phiên - Tài liệu (TLP) | 137 | 7/10 | 1 | 14 | 11 | #65–#90 |
| Ghi chú & Tài liệu cá nhân (GCN) | 113 | 6/10 | 2 | 15 | 10 | #91–#117 |
| **Tổng** | **549** | | **8** | **57** | **52** | **117** |

## Mục trùng giữa các sheet — một lần sửa phủ nhiều số

| Chủ đề | Số | Ghi chú |
|---|---|---|
| Duyệt / Từ chối viết theo icon trên dòng (spec cũ), khảo sát chỉ thấy nút trên **thanh công cụ** | #38, #71, #81, #95 | Sửa helper `DUYET`/`TUCHOI` trong `_w4.js`: tick dòng → nút thanh công cụ; icon trên dòng là đường thử thêm. |
| PASS rỗng / Failed hàng loạt do L-01 (Duyệt không có tác dụng) | #2, #39, #40, #94 | Chỉ case kiểm chính thao tác duyệt (QTP_32, 44…) Failed theo L-01; vế «giữ nguyên» và case dùng duyệt làm bước dựng → Blocked. Sửa `PRE_L01` / `PRE_DD`. |
| Lỗi «file mất sau Lưu» chỉ tái hiện ở phiên **Công bố**, case gốc TLT_01 dựng ở Bản nháp | #20, #4 | Thêm case gốc HKG_TLT_103 (Công bố); `PRE_TL` của case tải sau Công bố trỏ về 103. |
| Thời gian chạy quá dài (mỗi case tự dựng phiên) — R-34/R-69 | #9, #49, #68, #69, #80, #104, #105 | Lập nhóm dùng chung phiên cho case chỉ đọc UI; case đầu dựng, case cuối dọn; ghi thứ tự chạy vào blueprint. |
| `LANE_SEC` chặn case chức năng P0 (chặn `.exe`, chưa đăng nhập mở URL) | #33, #53, #88, #109 | QA quyết một lần cho cả 4. |
| Dọn tài liệu cá nhân / thư viện / nhóm không tiền tố chưa verify (D-02) | #36, #59, #67, #89, #91, #93, #102 | Thêm helper dọn Thư viện + Tài liệu cá nhân theo người tải; không xóa được → `CLEANUP_FAILED`, không «để mất theo phiên». |
| Thiếu tiên quyết bộ gõ GO (R-47) · bước «gõ 257 ký tự» không làm tay được | #11, #14, #98 | Thêm `GO` vào `PRE_MC`/`PRE_P`; «dán 256 rồi gõ thêm 1 ký tự». |
| Control thiếu case **mặc định** (R-23/R-46) | #61, #62, #79, #107 | Ghép bước đọc trạng thái mặc định vào case có sẵn, không thêm case. |
| R-51 nhiều giá trị sai trong 1 case | #22, #51, #115 | Tách nối cuối (R-64). |
| Nhãn / control chưa Observed nhưng chấm cứng | #21, #43, #44, #72, #76, #78, #96, #110 | Thêm câu «nhãn khác → làm theo nhãn thật; không có → Blocked, Spec mismatch». |
| Ngưỡng dung lượng | #74, #99, #100 | #99 đề xuất chấm cứng 52.428.801 B ở GCN_16 vì vượt cả hai cách tính MB và spec TLCNc_57 có số — **lệch với §13** (QA giữ ⚠0 cho TLT_17–19 vì popup «Tối đa 50MB» không phải spec). QA chốt riêng. |

## Danh sách phát hiện

### Tài liệu phiên - Chủ đề, duyệt (HKG_TLC_)
- **#1** (TLC-#1) 🔴 TLC_39 — test data «không tên nào chứa `_`» nhưng tên `QA-AUTOTEST TLC_39 …` đều chứa `_` → Failed oan. → đổi tên chủ đề thành `QA-AUTOTEST TLC39 <RUN_ID> Alpha/…` (dọn theo tên mới).
- **#2** (TLC-#2) 🔴 TLC_82 (P0) — kỳ vọng 7 «sau khi thu_ky duyệt tầng chủ đề: CHƯA Đã duyệt» luôn đạt khi L-01 → PASS giả. → «có dấu hiệu tầng chủ đề đã ghi nhận VÀ chưa Đã duyệt; không có dấu hiệu → vế này Blocked L-01».
- **#3** (TLC-#3) 🟡 TLC_84 + 17/66/67/89/90/91 — TLC_84 tiên quyết «không Đã duyệt → Blocked» mâu thuẫn kỳ vọng «Chờ duyệt → Failed»; case khác không khai case gốc (R-55). → TLC_84 bỏ vế đó; 6 case còn lại thêm «Đã chạy HKG_TLC_84 và PASS».
- **#4** (TLC-#4) 🟡 TLC_61 — người tải = người tạo phiên nên «người chuẩn bị mặc định» luôn đạt (R-59); tải ở phiên Công bố mà TLT_01 dựng Bản nháp. → kiểm bằng hành vi (thanh_vien không thêm được, người tạo thêm được) hoặc tải lúc Bản nháp.
- **#5** (TLC-#5) 🟡 TLC_80 (P0), 81, 85, 86 — người duyệt chung là nguoi_duyet_tl (không thấy phiên, Q-HKG-49/146) → luôn Blocked. → thêm vế thu_ky làm người duyệt chung; vế nguoi_duyet_tl giữ Blocked Q-HKG-49.
- **#6** (TLC-#6) 🟡 TLC_40 — nhóm rỗng (Q-HKG-144 chưa chốt) + thiếu tiên quyết TLT_53. → thêm 1 file vào nhóm + «Đã chạy HKG_TLT_53 và PASS».
- **#7** (TLC-#7) 🟡 Toggle «Đồng bộ từ phiên họp» — thiếu chiều Tắt → Bật (R-46). → case mới: Tắt, xóa 1 thẻ, Lưu, Bật → đủ 4 thành phần, mở lại đọc.
- **#8** (TLC-#8) 🟡 TLC_08 — lá «tạo phiên → Thêm chủ đề → Lưu» nhưng chỉ làm ở form Cập nhật. → thêm vế lưu chủ đề ngay ở form Tạo mới.
- **#9** (TLC-#9) 🟡 TLC_01–07, 33–39, 45/47/48/50/51/53–55, 73/74/77 — case chỉ đọc UI tự dựng phiên (~12 giờ, R-34). → 4 nhóm dùng chung phiên: giao diện, tìm kiếm, combobox, Tự động duyệt.
- **#10** (TLC-#10) 🟡 TLC_95 — gần trùng TLC_78 (R-63). → gộp, hoặc 95 lấy kết quả bước 5 của 78.
- **#11** (TLC-#11) 🟢 TLC_20, 21, 23, 24, 29, 33–37, 39, 44, 46–51, 55 — gõ `QA-AUTOTEST`/có dấu thiếu tiên quyết bộ gõ (R-47). → chèn dòng GO.
- **#12** (TLC-#12) 🟢 TLC_36, 50 — chỉ thử `<b>`. → thêm `<img src=x onerror="document.title='XSS'">`, kỳ vọng tiêu đề tab không đổi.
- **#13** (TLC-#13) 🟢 TLC_97 — «Ghi trạng thái (kỳ vọng Đã duyệt…)» không rõ chấm. → «Đã duyệt, bộ đếm Đã duyệt = 1; khác → Failed».
- **#14** (TLC-#14) 🟢 TLC_24 — «gõ từng ký tự chuỗi 257» không làm tay được. → «dán 256, gõ thêm 1».
- **#15** (TLC-#15) 🟢 TLC_01 — không tạo phiên nhưng có bước dọn phiên. → «Đóng → lưới không có dòng mới».
- **#16** (TLC-#16) 🟢 TLC_17, 61, 65… — bước đăng nhập lại admin_A thừa. → bỏ.
- **#17** (TLC-#17) 🟢 TLC_66, 67, 84, 89–91 — chu_tri đăng xuất khi còn trong phòng. → thêm «Rời phòng» trước khi đổi tài khoản.
- **#18** (TLC-#18) 🟢 TLC_19 — gần trùng TLC_18 (R-63). → gộp hoặc ghi rõ điểm khác.
- **#19** (TLC-#19) 🟢 TLC_89–91 — không có ô chọn nội dung thì chưa biết đồng bộ xuống đâu. → đọc thêm ND2, chép kết quả.

### Tài liệu phiên - Tệp, nhóm (HKG_TLT_)
- **#20** (TLT-#1) 🔴 TLT_01 + case `PRE_TL` tải sau Công bố (42–46, 52, 65, 97) — case gốc dựng Bản nháp, lỗi chỉ thấy ở Công bố (X-01, R-32). → thêm HKG_TLT_103 (P0) tải ở phiên Công bố → Lưu → mở lại, SHA-256 khớp; `PRE_TL` các case trên trỏ về 103 (hoặc gắn tài liệu từ lúc Bản nháp).
- **#21** (TLT-#2) 🟡 Helper `UP` + TLT_08, 29, 99… — nhãn «Kéo file vào đây hoặc bấm để chọn» không có trong khảo sát (R-20). → «bấm vùng kéo thả (dưới chữ «Kéo file từ máy vào để xem trước…»)».
- **#22** (TLT-#3) 🟡 TLT_51 — hai giá trị sai «31/02/2027» + «abc» (R-51). → giữ 31/02; tách «abc» thành HKG_TLT_104.
- **#23** (TLT-#4) 🟡 TLT_79 — thiếu vế «tên toàn khoảng trắng» (TLPH_161). → HKG_TLT_105.
- **#24** (TLT-#5) 🟡 TLT_45 bước 12 — khẳng định file admin_A tải là «Chờ duyệt», không nguồn (K-01). → đưa vào tiên quyết: khác Chờ duyệt → Blocked; hoặc tải qua `CB_UP_TV`.
- **#25** (TLT-#6) 🟡 TLT_52 — kéo dài 2 ngày, sweeper có thể xóa dữ liệu (D-01). → đăng ký đủ 4 điều kiện fixture hoặc tách chạy riêng.
- **#26** (TLT-#7) 🟡 TLT_75, 98 — chỉ phát lại `uploadAttachmentBlob`; file chỉ gắn qua `PUT /api/meeting-config/<id>`. → thêm bước sửa tên trong body PUT rồi gửi.
- **#27** (TLT-#8) 🟡 TLT_98 — đọc sau Lưu nhưng thiếu `PRE_TL`. → thêm.
- **#28** (TLT-#9) 🟡 TLT_29 — đường dẫn `filenameedge_len255_aaa.a.pdf` viết tắt, không có trong manifest. → ghi `Test_ID UP-FNM-15`, tên đầy đủ theo manifest.
- **#29** (TLT-#10) 🟢 TLT_04–07, 15, 20, 26 — chỉ chấm blob 200. → thêm câu «file còn sau Lưu do TLT_01 kiểm; case này chỉ chấm nhận đuôi + dòng ở lưới».
- **#30** (TLT-#11) 🟢 TLT_21–23, 41 — chép nhầm câu «Tối đa 50MB… không dùng làm ngưỡng». → bỏ, giữ ⚠0 Blocked Q-HKG-130/131.
- **#31** (TLT-#12) 🟢 TLT_36 tự trỏ chính nó; TLT_35 «Đóng form» khi form đã đóng. → sửa tham chiếu, bỏ bước thừa.
- **#32** (TLT-#13) 🟢 TLT_27 — giả định thứ tự lưới, thiếu nhánh «không có Xóa», «lần lượt» vs Ctrl. → xác định dòng theo tên; thêm Blocked; thống nhất cách chọn.
- **#33** (TLT-#14) 🟢 TLT_11 — P0 chặn `.exe` gắn `LANE_SEC` → không bao giờ chạy. → QA cân nhắc bỏ lane cho vế UI.
- **#34** (TLT-#15) 🟢 TLT_87 b12, TLT_88 b9 — đăng nhập lại đúng tài khoản đang dùng. → «Vẫn ở thanh_vien».
- **#35** (TLT-#16) 🟢 TLT_96 b12 — «tìm request xóa» nhưng không xóa trên UI. → thêm bước xóa TL1 khi DevTools mở.
- **#36** (TLT-#17) 🟢 TLT_32–35, 87–91, 96 — dọn thư viện không kiểm thùng rác / cờ đã xóa (D-02). → tick + Lọc → 0 file.
- **#37** (TLT-#18) 🟢 TLT_77 — tên mới chỉ kiểm trên lưới. → HKG_TLT_106 có `PRE_TL`: Lưu, mở lại vẫn tên mới.

### Quản trị phiên (HKG_QTP_)
- **#38** (QTP-#1) 🔴 QTP_32–36, 38–40, 44–54, 56, 97 (helper `DUYET`/`TUCHOI`/`POP_TC`, «?») — icon trên dòng chưa Observed, khảo sát chỉ thấy nút trên thanh công cụ. → dòng không có tích → tick ô chọn → «Duyệt»/«Từ chối» thanh công cụ; «?» không có → vế lý do Blocked, Spec mismatch.
- **#39** (QTP-#2) 🔴 QTP_46, 48, 49, 54, 57, 60, 63 (vế TL2), 93, 94, 96 — «giữ Chờ duyệt / không đổi» luôn đạt khi L-01 (R-59). → vế này chỉ chấm khi QTP_32/44 PASS cùng build; không thì Blocked L-01.
- **#40** (QTP-#3) 🟡 QTP_50–53, 71, 93, 94, 96 — `PRE_L01` (Failed) đặt ở case kiểm thứ khác → Failed hàng loạt cùng lỗi (R-32); QTP_71 mâu thuẫn. → chỉ giữ ở 32, 34–36, 38, 39, 44, 55, 56, 61–63; còn lại «bước dựng không đổi → Blocked theo QTP_32/44».
- **#41** (QTP-#4) 🟡 `PRE_CHO` (~45 case), `PRE_TLCT` (~30), `XN`/`BV` — không khai case gốc (R-55). → «Đã chạy HKG_GCN_41 / HKG_QTP_37 / HKG_MC_26 / HKG_MC_51 và PASS».
- **#42** (QTP-#5) 🟡 QTP_37 — `PRE_THEM` khiến happy path gần chắc Blocked (panel không có nút thêm). → nhánh chu_tri tải trong phòng (`VAO_CT` + `DA`), kiểm Đã duyệt + bộ đếm «Tổng 1 · Đã duyệt 1 · 0 · 0»; QTP_37 thành case gốc của `PRE_TLCT`.
- **#43** (QTP-#6) 🟡 QTP_76–80, 83–91, 98 — tab Thành phần chỉ Observed «Tham gia / Vắng mặt / Chưa phản hồi» + 3 cột; ô tìm, lọc vai trò, «Tổng», dropdown đổi trạng thái chưa thấy. → QTP_77 tách vế Observed / Spec cũ; `TPk` «Tổng thiếu → Spec mismatch, chấm 3 số còn lại»; thêm `PRE_TP_UI`.
- **#44** (QTP-#7) 🟡 QTP_67, 73–75 — icon Sửa/Xóa/Xem/Tải ở panel chưa Observed. → «nút ở cột Hành động hoặc trong «Thêm hành động»; không có → Blocked».
- **#45** (QTP-#8) 🟡 QTP_34–36, 38, 56, 61–63, 74, 71 — bộ đếm thiếu mốc trước. → thêm `DEM` trước thao tác với số cụ thể (bảng số ở review gốc, vd 56/62 «Tổng 2 · 0 · 0 · 2»).
- **#46** (QTP-#9) 🟡 QTP_31 — không dòng nào chỉ bị loại bởi «người chuẩn bị». → thêm thu_ky làm người chuẩn bị thứ hai tải TL4; kỳ vọng chỉ TL2.
- **#47** (QTP-#10) 🟡 QTP_62 — thiếu vế «Từ chối tất cả». → bước A Từ chối tất cả, bước B Duyệt tất cả TL3.
- **#48** (QTP-#11) 🟡 QTP_10 — phiên Hoàn thành không có tài liệu (R-59). → thêm `CFG` + `CHO` cho phiên B trước khi Bắt đầu.
- **#49** (QTP-#12) 🟡 Cả sheet — ~25–30 giờ (R-34/R-69). → nhóm `QTP_UI` (12, 15, 16, 18–25, 28, 30, 47, 82, 92) và `QTP_TP_UI` (76, 77, 79, 80, 86).
- **#50** (QTP-#13) 🟡 QTP_81, 66 — «không thấy» vẫn đạt khi cấu hình không lưu. → thêm bước mở lại form đọc cấu hình; lệch → Blocked.
- **#51** (QTP-#14) 🟡 QTP_22 — 4 giá trị thăm dò (R-51). → tách `📁` thành HKG_QTP_101.
- **#52** (QTP-#15) 🟢 QTP_04, 05 — phiên không tài liệu → «không thấy» luôn đạt. → thêm TL1 + đối chứng admin_A thấy.
- **#53** (QTP-#16) 🟢 QTP_100 — `LANE_SEC` cho case chưa đăng nhập mở URL. → QA quyết bỏ lane.
- **#54** (QTP-#17) 🟢 QTP_27 — BVA thiếu điểm 10. → thêm vế 10 người chuẩn bị.
- **#55** (QTP-#18) 🟢 QTP_25 — vế «mục khác… chưa chấm» không gắn câu hỏi (R-07). → câu hỏi mới: người tạo phiên chưa thêm tài liệu có trong danh sách lọc không.
- **#56** (QTP-#19) 🟢 QTP_39 — request lặp «ghi lại» không chấm. → «Đã duyệt +1 → đạt; +2 hoặc 2 dòng → Failed».
- **#57** (QTP-#20) 🟢 Cả sheet — chỉ QTP_17 có `FX_PRE`. → thêm vào `PR`.
- **#58** (QTP-#21) 🟢 `CHO`, QTP_68 — nhãn «Gửi duyệt»/«Thu hồi» lệch GCN_41 «Gửi Duyệt»/«Hủy Duyệt». → thống nhất, ghi nhãn thật.
- **#59** (QTP-#22) 🟢 Case chu_tri tải trong phòng — không dọn Thư viện cá nhân chu_tri (D-02). → thêm bước tìm → 0 file.
- **#60** (QTP-#23) 🟢 QTP_64 ↔ TLP_06 trùng vế (R-63). → giữ QTP_64, TLP_06 trỏ về.
- **#61** (QTP-#24) 🟢 QTP_01 — không chấm tab chọn sẵn (R-46). → «tab Tài liệu đang chọn khi vừa mở».
- **#62** (QTP-#25) 🟢 QTP_84/88 — popup lý do vắng không đọc mặc định. → bước đầu QTP_88 đọc tiêu đề, ô trống, *, nút.
- **#63** (QTP-#26) 🟢 QTP_12 b2 — gắn «Observed KS» cho header nhưng khảo sát không ghi. → nguồn «QTPH R28 · HKG_VDP_37».
- **#64** (QTP-#27) 🟢 QTP_08 — không chấm trạng thái TL2. → thêm «TL2 Chờ duyệt, Thành phần chuẩn bị = …».

### Trong phiên - Tài liệu (HKG_TLP_)
- **#65** (TLP-#1) 🔴 TLP_128, 129, 131, 132 — chỉ «thay cookie»; API dùng `Authorization: Bearer` (đã đối chiếu `survey-wave4.js:178`) → 2xx, P0 Failed oan. → thay header `Authorization` bằng token của alias (lấy ở cửa sổ ẩn danh), lỗi token → Blocked; theo mẫu `REPLAY` của `qtp-a.js`.
- **#66** (TLP-#2) 🟡 TLP_131–133, 136 — phát lại `uploadAttachmentBlob` không chứng minh gắn vào phiên. → phát lại request gắn tài liệu vào chủ đề; Failed chỉ khi F5 thấy file trong phiên.
- **#67** (TLP-#3) 🟡 TLP_06, 21–29, 33–35, 42, 47–49, 51, 53–58, 95–98, 107, 137 — file người dự tải nằm ở Tài liệu cá nhân, chỉ dọn phiên (D-01/D-02). → helper dọn Tài liệu cá nhân + Thư viện theo người tải; còn → `CLEANUP_FAILED`.
- **#68** (TLP-#4) 🟡 TLP_21–24, 28 — mỗi case tự dựng phiên Đang diễn ra trên cùng `DT4` (R-69). → nhóm `TLP_DT4`.
- **#69** (TLP-#5) 🟡 TLP_50, 108, 109, 124, 127 — như trên. → gộp vào nhóm `TLP_UI` (thêm TL2).
- **#70** (TLP-#6) 🟡 Bảng happy path «Màn chờ × Đang diễn ra» không có TC. → TC phát sinh A1.
- **#71** (TLP-#7) 🟡 TLP_33, 34 — duyệt qua menu trong phòng (chưa Observed) thay vì panel Quản trị; «không đổi → Failed L-01» trái §1. → dùng `QT()` → tick → thanh công cụ; «không đổi → bước dựng hỏng, Blocked L-01».
- **#72** (TLP-#8) 🟡 TLP_21–24, 28, 54, 95 — nguoi_duyet_tl thêm tài liệu khi không là người chuẩn bị (dính Q-HKG-164). → `cb: [TV, ND_DUYET]`.
- **#73** (TLP-#9) 🟡 TLP_100 — phiên ngày mai, chấm cứng «chọn ngày mai». Nếu Q-HKG-133(a) chốt «sau ngày phiên» → Failed oan (R-58). → dùng «ngày mai + 2»; ngày đầu tiên chọn được ghi nhận PENDING.
- **#74** (TLP-#10) 🟡 TLP_89 — «tên 200 ký tự bị chặn → Failed» là ngưỡng ngầm (K-01). → `GHI('Q-HKG-130', …)`.
- **#75** (TLP-#11) 🟡 TLP_63 — mạng nhanh tải xong 40MB trước F5 → Failed oan. → «request đã 2xx trước F5 → Blocked, không chấm».
- **#76** (TLP-#12) 🟡 TLP_94–96 — popup Nhóm có ô bắt buộc tên; panel chỉ có «Thêm hành động». → đi qua «Thêm hành động»; bắt nhập tên thì nhập `QA-AUTOTEST TLP_94 <RUN_ID> Nhóm1`.
- **#77** (TLP-#13) 🟡 TLP_36 — thiếu vế trong phòng. → thêm bước mở ND1 trong phòng, khối tài liệu nội dung.
- **#78** (TLP-#14) 🟡 TLP_05, 31, 129 — dựng bằng «Tài liệu không công khai» trong phòng (chưa Observed). → đường dự phòng: form phiên đặt «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu».
- **#79** (TLP-#15) 🟡 5 control thiếu cột Mặc định (R-23/R-46). → ghép vào TLP_38 b1, 47 b1, 97 b3, 100 b1, 62 b1.
- **#80** (TLP-#16) 🟢 UC-01, UC-03, UC-07 chỉ đọc trên phiên Công bố — mỗi case tự dựng. → mỗi UC một phiên dùng chung (R-69).
- **#81** (TLP-#17) 🟢 TLP_22–24, 28, 47 — `TU_CHOI` qua menu trong phòng không có đường thay thế. → «không có → `QT()` thanh công cụ».
- **#82** (TLP-#18) 🟢 TLP_59, 60, 85 — tên case dùng nhãn spec. → nhãn Observed «Chọn từ thư viện tài liệu», toast «File rỗng, không thể tải lên».
- **#83** (TLP-#19) 🟢 TLP_88 b4 trùng TLP_119 (R-13). → bỏ; 119 dùng lại phiên 88.
- **#84** (TLP-#20) 🟢 TLP_130 — chỉ nhận 401/403. → câu R-60 (trang đăng nhập hoặc 4xx, không 2xx kèm nội dung; URL có chữ ký tạm → ghi nhận).
- **#85** (TLP-#21) 🟢 TLP_58, 131 — chu_tri Tham gia mà chưa Xác nhận. → dùng `VAO_CT`.
- **#86** (TLP-#22) 🟢 TLP_32 — `SUA_HAN` thiếu `PRE_SUA`. → thêm.
- **#87** (TLP-#23) 🟢 TLP_19, 129–131 — không đóng cửa sổ ẩn danh trước dọn (R-67). → thêm.
- **#88** (TLP-#24) 🟢 TLP_74, 75 — chặn `.exe`/`.html` P0 gắn `LANE_SEC`. → QA quyết bỏ lane (giữ 79, 80, 93).
- **#89** (TLP-#25) 🟢 TLP_89, 90 — file `filenameedge_len…` không tiền tố, lọt khi dọn (R-49). → dọn thêm theo `filenameedge_len`.
- **#90** (TLP-#26) 🟢 TLP_38–46 — bảng happy path ghi thanh_vien nhưng chỉ có chu_tri. → TC phát sinh A4.

### Ghi chú & Tài liệu cá nhân (HKG_GCN_)
- **#91** (GCN-#1) 🔴 Mọi case dùng `XOA_CN`, `DON_GC` — «không xóa được thì để mất theo phiên» trái §1; `GC_SAU` không kiểm được (D-02). → «không xóa được → `CLEANUP_FAILED`, không xóa phiên trước khi báo QA»; ghi chú: 0 kết quả trong phòng trước kết thúc, ngoài phòng `CLEANUP_UNVERIFIED` gắn Q-HKG-157.
- **#92** (GCN-#2) 🔴 Happy path trong phòng (GCN_02, 12, 26, 42, 67, 68, 84, 87, 89, 96) khóa bởi L-02 (~75 case không chạy được) dù chu_tri vào phòng khi phiên Công bố đã Observed. → thêm HKG_GCN_114/115 chạy bằng chu_tri trên phiên Công bố.
- **#93** (GCN-#3) 🟡 GCN_50–52, 54, 60 — thu hồi Đã duyệt cần chu_tri đồng ý, `XOA_CN` thiếu bước; GCN_51 để CN1 Đã duyệt. → thêm bước chu_tri đồng ý; không có → `CLEANUP_FAILED` gắn Q-HKG-160.
- **#94** (GCN-#4) 🟡 GCN_08, 49–54, 56, 60, 61 — `PRE_DD` ghép «→ Failed» với «→ Blocked» tự mâu thuẫn. → bỏ vế Failed trong `PRE_DD`.
- **#95** (GCN-#5) 🟡 `DUYET`/`TUCHOI` — icon trên dòng (spec cũ). → tick dòng → thanh công cụ (chung với #38).
- **#96** (GCN-#6) 🟡 GCN_18, 27–29, 32 (+ nhãn ở 49, 53) — chữ thông báo spec cũ chấm cứng (R-20). → thêm câu dự phòng «chữ khác thì chép nguyên văn, chấm hành vi».
- **#97** (GCN-#7) 🟡 GCN_24, 25 — chấm cứng «giữ 256» khi Q-HKG-131 hỏi 255 hay 256 (R-58). → chấm «không giữ đủ 257/300»; 255/256 ghi nhận.
- **#98** (GCN-#8) 🟡 GCN_08, 31, 62, 22–25 + bước dọn — thiếu GO (R-47); gõ 257 ký tự tay. → `GO` vào `PRE_MC`/`PRE_P`; dán 256 + gõ 1.
- **#99** (GCN-#9) 🟡 GCN_16 — Blocked toàn bộ dù spec TLCNc_57 có số; 52.428.801 B vượt cả hai cách tính. → chấm cứng 52.428.801 B; 50.000.001 B ghi nhận Q-HKG-26. **Lệch §13 — QA chốt.**
- **#100** (GCN-#10) 🟡 GCN_71, 111 — «1.000 ký tự → rút gọn» là ngưỡng ngầm (K-01). → không rút gọn → ghi độ dài, không Failed.
- **#101** (GCN-#11) 🟡 GCN_03 — «không có tài liệu người khác» luôn đạt (R-59). → ho_tro tải CN-hotro trước.
- **#102** (GCN-#12) 🟡 GCN_20 (+ 21, 25, 29, 32, 43–45, 62) — nhóm «Nhóm tài liệu mới» không tiền tố; dọn theo tên có thể xóa nhầm. → đọc trước khi tạo, ghi tên thật nhóm sinh ra, chỉ xóa đúng tên đó.
- **#103** (GCN-#13) 🟡 GCN_72 — dọn GC-A ở phiên B; phòng 204 bị phiên A chiếm. → vào lại phòng A xóa; không còn phòng → vế 3–6 Blocked.
- **#104** (GCN-#14) 🟡 ~75 case trong phòng tự dựng phiên (>25 giờ). → nhóm `GCN_GC` (69, 71, 73–81, 85, 86, 88–94) và `GCN_TEN` (22–33).
- **#105** (GCN-#15) 🟡 GCN_02 / 67 dùng chung phiên nhưng cách 64 case, phiên 2 giờ. → «chạy 67 liền sau 02; quá giờ → 67 tự dựng».
- **#106** (GCN-#16) 🟡 GCN_96–106 — mỗi case tự soạn PDF 2 trang (D-03). → thêm `valid/valid_pdf_2trang.pdf` vào `shared/upload-fixtures` + manifest.
- **#107** (GCN-#17) 🟡 GCN_01, 08, 26, 40 — thiếu đọc mặc định (R-23/R-46). → bộ lọc chọn sẵn, tên cũ điền sẵn, Hạn truy cập trống.
- **#108** (GCN-#18) 🟢 GCN_40 — BVA thiếu «hôm nay». → thêm, gắn Q-HKG-133.
- **#109** (GCN-#19) 🟢 GCN_14 — chặn `.exe` gắn `LANE_SEC`. → bỏ lane (chung #33).
- **#110** (GCN-#20) 🟢 GCN_84, 105 — «Chỉnh sửa»/«Xóa» trong phòng chưa Observed. → «nhãn khác làm theo nhãn thật; không có → Blocked».
- **#111** (GCN-#21) 🟢 GCN_09 thiếu vế trong phòng, GCN_101 thiếu vế màn chờ. → thêm bước hoặc ghi «vế còn lại phủ ở …».
- **#112** (GCN-#22) 🟢 GCN_01 — icon theo trạng thái không bao giờ hiện. → ghi «kiểm ở GCN_41, 53; case này chỉ chép icon dòng chưa gửi».
- **#113** (GCN-#23) 🟢 GCN_96, 104 — «TL1.pdf» dạng ngắn. → `QA-AUTOTEST <MÃ> <RUN_ID> TL1.pdf`.
- **#114** (GCN-#24) 🟢 `PRE_THAMGIA`, `QT` — chưa khai «Đã chạy HKG_VDP_38» (R-55), không nói cửa sổ nào. → thêm `PRE_BD`, «ở cửa sổ 1 (chu_tri)».
- **#115** (GCN-#25) 🟢 GCN_83, 93 — hai giá trị/case (R-51), blueprint đã gộp. → QA cân nhắc tách khi Q-HKG-157 chốt.
- **#116** (GCN-#26) 🟢 Hậu tố không dấu «Nhom-huy», «CN-rong»… (R-26). → «Nhóm-hủy», «CN-rỗng»…
- **#117** (GCN-#27) 🟢 GCN_15 — toast 0 byte bật lúc chọn file, kỳ vọng gộp một bước. → tách bước chọn / Xác nhận.

## Thiếu so với blueprint

- TLC_08 thiếu vế form Tạo mới (#8); TLC_61 vế người chuẩn bị mặc định chưa đo thật (#4); luật R3/R4 chỉ chạy qua nguoi_duyet_tl (#5).
- TLT_79 thiếu vế toàn khoảng trắng (#23).
- QTP_62 thiếu «Từ chối tất cả» (#47); QTP_10 không đo được ở phiên Hoàn thành (#48).
- TLP: bảng happy path «Màn chờ × Đang diễn ra» 0 TC (#70); TLP_33 thiếu đường duyệt panel (#71); TLP_36 thiếu vế trong phòng (#77); 5 ô Mặc định (#79).
- GCN_09, GCN_101 thiếu một vế (#111). Blueprint tự mâu thuẫn: §7 xếp «Comment / chỉnh sửa PDF» ngoài phạm vi nhưng UC-08 (GCN_96–106) đang phủ — **QA chốt và sửa §7**.

## TC phát sinh đề xuất (nối cuối theo R-64 — chỉ thêm khi QA chọn)

| Sheet | ID đề xuất | Nội dung | Gắn với |
|---|---|---|---|
| TLC | HKG_TLC_98 | «Đồng bộ từ phiên họp» Tắt → Bật | #7 |
| TLC | HKG_TLC_99 | Tạo mới phiên kèm chủ đề, một lần Lưu | #8 |
| TLC | HKG_TLC_100 | Hai chủ đề cùng tên mặc định «Chủ đề chưa đặt tên» → Lưu (BR01 trùng tên) | — |
| TLC | HKG_TLC_101 | Giữ tên mặc định → Lưu → mở lại | — |
| TLC | HKG_TLC_102 | Người duyệt chung duyệt trước tầng chủ đề | #2 |
| TLT | HKG_TLT_103 (P0) | Case gốc «file mất sau Lưu» ở phiên Công bố | #20 |
| TLT | HKG_TLT_104 | Hạn truy cập gõ «abc» | #22 |
| TLT | HKG_TLT_105 | Đổi tên tại lưới = 3 dấu cách | #23 |
| TLT | HKG_TLT_106 | Đổi tên → Lưu → mở lại vẫn tên mới | #37 |
| TLT | HKG_TLT_107 | Popup Sửa tài liệu, tên toàn khoảng trắng | — |
| QTP | HKG_QTP_101 | Tìm emoji `📁` | #51 |
| QTP | HKG_QTP_102 | Bấm dòng thành phần → dialog chi tiết (QTP-BR18) | — |
| QTP | HKG_QTP_103 | Tab Thành phần: tìm không ra + tìm/lọc/bộ đếm kết hợp | #43 |
| QTP | HKG_QTP_104 | Từ chối theo nội dung ND1 (Q-HKG-149) | — |
| QTP | HKG_QTP_105 | Người duyệt chung thực sự bấm duyệt (PENDING Q-HKG-146/49) | #5 |
| QTP | HKG_QTP_106 | Lý do vắng có ký tự đặc biệt / khoảng trắng đầu cuối | — |
| TLP | HKG_TLP_138 (A1) | thanh_vien màn chờ phiên Đang diễn ra xem tài liệu | #70 |
| TLP | HKG_TLP_139 (A2) | chu_tri phòng phiên Công bố chọn từ thư viện → Đã duyệt | — |
| TLP | HKG_TLP_140 (A3) | thanh_vien thấy tài liệu Chờ duyệt của chính mình | — |
| TLP | HKG_TLP_141 (A4) | thanh_vien tìm «TL1» trong phòng | #90 |
| TLP | HKG_TLP_142 (A5) | Đơn vị truy cập = Phòng CNTT | — |
| TLP | HKG_TLP_143 (A6) | thu_ky bộ lọc trạng thái | — |
| TLP | HKG_TLP_144 (A7) | Tên tài liệu 256 ký tự (khi Q-HKG-131 chốt) | — |
| GCN | HKG_GCN_114 (P0) | chu_tri phòng phiên Công bố: thêm/sửa/xóa ghi chú | #92 |
| GCN | HKG_GCN_115 | chu_tri phòng phiên Công bố: tab Cá nhân thêm tài liệu | #92 |
| GCN | HKG_GCN_116 | File đúng 52.428.800 B ở màn chờ | #99 |
| GCN | HKG_GCN_117 (P0) [security] | thanh_vien gọi API sửa tài liệu cá nhân của ho_tro → 4xx | — |
| GCN | HKG_GCN_118 | Hai tab cùng phòng sửa ghi chú | — |

Ý tưởng phát sinh lúc sinh case (chưa đưa vào file, cũng chờ chọn): TLT lặp TLT_01 trên phiên Công bố (= TLT_103), Đóng form khi đã gắn file, polyglot JPG, file HTML mang đuôi `.pdf`; GCN đổi từ khóa GCN_10 sang «CNx»; QTP hỏi BA ô tìm theo tiêu đề, case gửi duyệt từ «Tài liệu cá nhân»; TLC đổi người duyệt khi đã có tài liệu Chờ duyệt.

## 🚪 Cổng Phase 6 — **QA (Trang) đã chốt 2026-10-08**

- Sửa **tất cả #1–#117** · thêm **cả 28 TC phát sinh** (nối cuối, R-64) · **bỏ `LANE_SEC`** ở TLT_11, QTP_100, TLP_74, TLP_75, GCN_14 · **#99: GCN_16 giữ Blocked** (GCN_116 chỉ ghi nhận số đo) · #115 chưa tách (chờ Q-HKG-157).
- Kết quả: `w4-check.js` ✓ TLC 102 · TLT 107 · QTP 106 · TLP 144 · GCN 118 = **577 TC** · blueprint render lại · `testcase_HKG.xlsx` thêm 5 sheet · `charters_wave4_20261008.md` · `questions_wave4_20261008.md` · `pending/` Q-HKG-129…166 · learnings R-70…R-75.

## Phát hiện thêm lúc sửa — **QA chọn sửa 2026-10-08** («sửa đi»)

Đã sửa: #118 QTP_22 đổi `_` → `T_1` (+ lá plan) · #119 `PDF()` trong `tlp-a.js` chọn file mẫu theo đuôi (TLP_117 giờ dùng `valid_doc_50KB.doc`) · #120 GCN_116 dùng `UP-BND-08` · #121 README `shared/upload-fixtures` 17 file `valid/`, tổng 118. #122 là việc QA soát — bảng priority 28 case mới ở cuối file.

| # | Chỗ | Vấn đề | Đề xuất |
|---|---|---|---|
| #118 | HKG_QTP_22 | Từ khóa `_` kỳ vọng 0 dòng, nhưng mọi tên tài liệu trong nhóm `QTP_UI` đều chứa `_` (giống #1) → Failed oan | Đổi kỳ vọng: «chỉ ra dòng thực sự chứa `_`, không ra toàn bộ như ký tự đại diện», hoặc đặt tên không có `_` |
| #119 | `CT_TL` trong `tlp-a.js` | Mọi file tải lên đều lấy nội dung PDF mẫu, nên case cần `X.docx` thực chất tải PDF đổi tên. Nhóm `TLP_XEM` đã sửa riêng | Cho `CT_TL` nhận đường file mẫu theo đuôi |
| #120 | HKG_GCN_116 | Kho đã có sẵn file đúng 52.428.800 B (`UP-BND-08`), case vẫn sinh file lúc chạy | Dùng lại fixture `UP-BND-08` |
| #121 | `shared/upload-fixtures/README` | Vẫn ghi `valid/` 16 file; đã thêm `valid_pdf_2trang.pdf` (UP-VAL-17) | Sửa thành 17 |
| #122 | Priority 28 TC phát sinh | Bảng đề xuất chỉ ghi priority cho vài case; phần còn lại subagent tự gán (theo lá gốc khi tách) | QA soát cột priority các ID mới |

### Priority 28 case phát sinh — chờ QA soát (#122)

| P0 | P1 | P2 | P3 |
|---|---|---|---|
| TLT_103, GCN_114, GCN_117 | TLC_99, TLC_102, TLT_106, QTP_105, TLP_138, TLP_141, GCN_115 | TLC_98, TLC_100, TLT_104, TLT_105, TLT_107, QTP_102, QTP_103, QTP_104, QTP_106, TLP_139, TLP_140, TLP_142, TLP_143, TLP_144, GCN_116, GCN_118 | TLC_101, QTP_101 |
