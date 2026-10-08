# Jordan review — wave 3 (Người tham dự) · 2026-10-07

> `gen-testcase` mode manual · Phase 5 → **🚪 Phase 6 (cổng cứng H-01): chưa sửa gì, chờ QA chọn.**
> 4 lượt Jordan độc lập, mỗi sheet một lượt context sạch. Chi tiết + nội dung thay thế nguyên văn từng mục nằm ở file sheet:
> `.jordan_w3_mc.md` · `.jordan_w3_uq.md` · `.jordan_w3_dhp.md` · `.jordan_w3_dbp.md` (mã gốc trong ngoặc, vd `MC-#3`).
> Máy kiểm trước review: 356/356 ID khớp plan, 0 trùng tên, 0 trùng nội dung (R-63), mọi kỳ vọng trỏ đúng bước.

## Tổng

| Sheet | TC | Điểm | 🔴 | 🟡 | 🟢 | Missing (đã tính) | Dup | Số toàn cục |
|---|---|---|---|---|---|---|---|---|
| Màn chờ | 97 | 7/10 | 0 | 13 | 13 | 6 | 0 | #1–#26 |
| Ủy quyền | 78 | 6.5/10 | 1 | 17 | 11 | 6 | 0 | #27–#55 |
| Trong phiên - Điều hành | 100 | 7/10 | 1 | 15 | 14 | 8 | 1 | #56–#85 |
| Trong phiên - Diễn biến | 81 | 6/10 | 3 | 19 | 20 | 9 | 0 | #86–#127 |
| **Tổng** | **356** | | **5** | **64** | **58** | **29** | **1** | **127** |

## Mục trùng giữa các sheet — một lần sửa phủ nhiều số

| Chủ đề | Số | Ghi chú |
|---|---|---|
| Bước tạo phiên «hôm nay» vẫn còn «ngày mai 09:00» + phòng 202 cứng | #11, #39, #71, #89 | Sửa một chỗ `_w3.js`: `BB_NAY` thay phần ngày của `BB` (đề xuất #39). Áp cho cả 4 sheet. |
| Charter ET-W3 chưa có file | #26, #49 | Đã nằm trong Phase 7 — tạo `charters_wave3_20261007.md` đủ 4 charter. |
| Thời gian chạy (chờ 10 phút/case ≈ 20 giờ DHP, 13,5 giờ DBP) | #85, #127 | Case chỉ đọc UI dùng chung một phiên, case cuối nhóm dọn (R-34). |
| Câu hỏi mới Jordan đánh số tạm (Q-118/119/120 trùng giữa sheet) | #4, #23, #24, #30, #33, #50, #57, #65, #67, #105, #114, #125 | Khi sửa: cấp số thật nối tiếp Q-HKG-117, không dùng lại (K-03). |
| «Điền vào» của câu hỏi pending thiếu case | #20, #60, #120 | Sửa `pending/README.md` + blueprint §8. |

## Danh sách phát hiện

### Màn chờ (HKG_MC_)
- **#1** (MC-#1) 🟡 MC_23,28,39–41,43,45,46,51,52,54–56,65,75,79,84,85,92 — chuỗi `QA-AUTOTEST…` lẫn có dấu, Telex ra «QA-AUTOTÉT» → Failed oan (R-47). → thêm hằng GO «tắt bộ gõ, dán phần ASCII, bật lại gõ phần có dấu; thấy QA-AUTOTÉT thì nhập lại».
- **#2** (MC-#2) 🟡 MC_53 — «không còn sự kiện, có thông báo hủy» ở nguoi_uy_quyen nhưng không đọc trước → PASS giả (R-59). → chèn bước đọc lịch + chuông trước khi báo vắng.
- **#3** (MC-#3) 🟡 MC_58, 59 — «Tổng 4» gán Observed sai; N≠4 không có tiêu chí. → chấm «đúng 4 dòng đã mời, Tổng≠4 thì Failed (TPTD_24)»; MC_59 tiên quyết MC_58.
- **#4** (MC-#4) 🟡 MC_59, 78 — đơn vị Phòng CNTT chứa chính 4 người đã mời → bộ đếm lệch không diễn giải được. → tiên quyết Blocked phần bộ đếm nếu đơn vị gộp người; câu hỏi mới.
- **#5** (MC-#5) 🟡 MC_12 — vế «không có Xác nhận/Báo vắng» bị khóa theo Q-49 dù R3 đã quy định (R-58). → chấm cứng theo R3.
- **#6** (MC-#6) 🟡 MC_17 — dùng Kết thúc phiên mà không khai case gốc HKG_VDP_44 (R-55). → thêm tiên quyết.
- **#7** (MC-#7) 🟡 MC_82, 83 — mỗi case 2 giá trị thăm dò (R-51). → tách 4 case (97→99).
- **#8** (MC-#8) 🟡 MC_89 — kỳ vọng «(nếu thuộc ND1)» luôn đạt. → chấm Tổng = số dòng ND1; PENDING Q-102 chỉ khóa «ND1 gồm ai».
- **#9** (MC-#9) 🟡 MC_91 — chưa kiểm XSS ở thông báo gửi người tạo phiên. → thêm bước admin_A mở chuông + Console.
- **#10** (MC-#10) 🟢 MC_89 — plan/blueprint ghi «case gốc HKG_MC_51», đúng là 58, 60, 75. → sửa `w3-plan.js`, render lại blueprint.
- **#11** (MC-#11) 🟢 MC_17, 35 — bước tạo phiên hai giá trị ngày. → *trùng #39*.
- **#12** (MC-#12) 🟢 MC_20 — tiêu đề 500 ký tự khi giới hạn chờ Q-104. → tiên quyết TSP_34/35; thêm MC_20 vào Q-104.
- **#13** (MC-#13) 🟢 MC_20, 42 — Coverage «Boundary» không có biên spec. → đổi «Validation».
- **#14** (MC-#14) 🟢 MC_42 — đo độ dài bằng copy UI. → đo `.length` trong response (Network).
- **#15** (MC-#15) 🟢 MC_72 — DT thiếu rule «vai trò khớp, từ khóa không khớp». → thêm bước «Thư ký» + `Hỗ` → rỗng.
- **#16** (MC-#16) 🟢 MC_87 — thiếu câu giờ lệch 7 tiếng → TSP_77. → thêm câu GIO.
- **#17** (MC-#17) 🟢 MC_92 — «ho_tro tự bấm lại trạng thái cũ» không làm được. → 2xx thì Failed, không cần hoàn nguyên; request không có id thì Blocked.
- **#18** (MC-#18) 🟢 MC_56 — «số chuông tăng» nhiễu trên admin_A dùng chung. → so với thông báo mới nhất ghi ở bước 4.
- **#19** (MC-#19) 🟢 MC_26, 51, 52 — không kiểm biểu tượng tích xanh / X đỏ (MTT_31/34/35). → thêm vế, lệch thì Spec mismatch.
- **#20** (MC-#20) 🟢 MC_17, 29, 35, 53, 89 — pending thiếu «Điền vào» ngược. → thêm vào Q-108/109/102/106.
- **#21** (MC-#21) 🟡 Missing — QL lịch đơn vị nhận thông báo kèm lý do vắng (MC-BR05). → case mới P1.
- **#22** (MC-#22) 🟡 Missing security — người không được mời gửi API Xác nhận tham gia. → case mới P0 lane security, kỳ vọng 4xx.
- **#23** (MC-#23) 🟡 Missing ST ✗ — báo vắng lại khi đã Vắng mặt. → case mới P2 ghi nhận + câu hỏi mới.
- **#24** (MC-#24) 🟡 Missing AUTHZ — thành phần mở URL màn chờ phiên Chờ duyệt. → case mới P1 + câu hỏi mới.
- **#25** (MC-#25) 🟢 Missing — Back/Forward trình duyệt sau Xác nhận. → case mới P3.
- **#26** (MC-#26) 🟢 Charter ET-W3-MC chưa có. → *trùng #49*.

### Ủy quyền (HKG_UQ_)
- **#27** (UQ-#1) 🟡 UQ_49–71 — PRE_QLDV dựa D-24 sai; D-22 ghi «Chưa làm» gán quan_ly QL lịch → Q-110 nhiều khả năng do môi trường. → PRE_QLDV đổi thành bước dựng môi trường có QA duyệt; thu hẹp Q-110; sửa blueprint §1.
- **#28** (UQ-#2) 🟡 UQ_24 + 32 case PRE_NHAN — tiên quyết đòi «mở được màn chờ» mà UQ_24 không kiểm. → UQ_24 thêm bước 9 mở màn chờ; PRE_NHAN viết lại; thu hẹp Q-109.
- **#29** (UQ-#3) 🟡 UQ_31, 75 — người nhận vào phòng qua thẻ Trang chủ, đúng chỗ Q-109 còn mở. → vào qua Lịch họp cá nhân.
- **#30** (UQ-#4) 🟡 UQ_45 — ủy quyền tiếp cho người thứ 3: «Thao tác màn hình chờ» dòng 6 vs MTT_6 lệch nhau mà chấm cứng. → PENDING câu hỏi mới A; thêm bước kiểm người thứ 3 đại diện cho ai.
- **#31** (UQ-#5) 🟡 UQ_76 — đọc sai «khác đơn vị đều được» (nói về người nhận từ đơn vị). → viết lại case (đổi lá đã duyệt).
- **#32** (UQ-#6) 🟡 UQ_57 — chấm MTT_49 nhưng dựng MTT_48 (không chọn người đại diện). → chọn người đại diện = nguoi_uy_quyen.
- **#33** (UQ-#7) 🟡 UQ_58 — trạng thái đơn vị khi đại diện từ chối: MTT_54 vs Note demo 20.11 lệch. → PENDING câu hỏi mới B.
- **#34** (UQ-#8) 🟡 UQ_41 — bấm thẻ bất kỳ nhưng luôn chấm ủy quyền của ho_tro bị hủy. → ghi X/Y, chấm theo người còn lại + kiểm X không bị hủy nhầm.
- **#35** (UQ-#9) 🟡 UQ_46, 47 — thông báo hủy chấm cứng ở chuông, case gốc UQ_24 để PENDING Q-109. → vế chuông PENDING Q-109.
- **#36** (UQ-#10) 🟡 UQ_26 (+UQ_04) — người «cũng được mời» lại là ho_tro đang giữ vai Hỗ trợ (quy tắc «một vai trò»). → dùng nguoi_duyet_tl làm Người tham gia thứ hai (đổi lá).
- **#37** (UQ-#11) 🟡 UQ_55 — case chính ủy quyền đơn vị dùng thanh_vien đã là cá nhân được mời (R14). → đổi sang nguoi_duyet_tl; tách tổ hợp R14 thành case ghi nhận.
- **#38** (UQ-#12) 🟡 47 case có Lưu ủy quyền — Sau case không đọc lại lịch người nhận (D-02). → `SC3_UQ` đọc lịch người nhận, còn → CLEANUP_FAILED.
- **#39** (UQ-#13) 🟡 UQ_31, 40, 44, 75, 78 — bước tạo phiên hai giá trị ngày. → `BB_NAY` trong `_w3.js` thay phần ngày (phủ cả #11, #71, #89).
- **#40** (UQ-#14) 🟡 UQ_32, 53 — ma trận control ghi «Mặc định» nhưng không đọc trạng thái mặc định popup. → tách bước mở popup + kỳ vọng mặc định.
- **#41** (UQ-#15) 🟢 UQ_02 — «Số dòng = n» đạt khi n = 0. → n ≥ 1, n = 0 thì Blocked Q-108.
- **#42** (UQ-#16) 🟢 UQ_08 — nguồn đòi cứng có ho_tro. → dùng một dòng đối chứng bất kỳ.
- **#43** (UQ-#17) 🟢 UQ_23 — double-click Lưu chỉ kiểm phía người ủy quyền. → Network + đếm sự kiện ở lịch người nhận.
- **#44** (UQ-#18) 🟢 UQ_25 — «Tổng = số đã mời» không có con số. → Tổng = 4; 5 thì ghi nhận.
- **#45** (UQ-#19) 🟢 UQ_46, 48 — một bước gộp 5 thao tác. → tách 4 bước.
- **#46** (UQ-#20) 🟢 UQ_55, 56 — thiếu nhãn mới «Thành phần tham dự của đơn vị» (Note demo 20.11). → chấp nhận nhãn mới, nhãn cũ thì Spec mismatch.
- **#47** (UQ-#21) 🟢 UQ_54 — tra đơn vị con ở màn ngoài phạm vi (D-15). → QA cấp dữ liệu, thiếu thì Blocked.
- **#48** (UQ-#22) 🟢 UQ_18, 50 — Lưu khi «Đã ủy quyền (0)» = Q-112(b), không có kỳ vọng. → PENDING Q-112 + hướng xử lý tiếp.
- **#49** (UQ-#23) 🟢 Charter ET-W3-UQ chưa có file. → tạo ở Phase 7 (phủ #26).
- **#50** (UQ-#24) 🔴 Missing — Phân tích ủy quyền R7 «ủy quyền cho đơn vị cũng được mời» không có lá. → case mới P1 ghi nhận + câu hỏi mới C (thêm lá blueprint).
- **#51** (UQ-#25) 🟡 Missing — R16 (nhiều đơn vị, Blocked Q-01) và R17 (cá nhân + đơn vị). → 2 case mới.
- **#52** (UQ-#26) 🟡 Missing — Activity Diagram «Đơn vị nhận ủy quyền từ cá nhân» luồng tiếp sau UQ_49. → case mới P1.
- **#53** (UQ-#27) 🟡 Missing ST ✗ — đã Xác nhận rồi mới Ủy quyền. → case mới P2, thêm vế (e) vào Q-112.
- **#54** (UQ-#28) 🟢 Missing — QL lịch đơn vị cha không thấy lịch đơn vị con. → case mới P2.
- **#55** (UQ-#29) 🟢 Missing — chỉ đại diện đơn vị có «Ủy quyền đại diện đơn vị». → case mới P2 Permission.

### Trong phiên - Điều hành (HKG_DHP_)
- **#56** (DHP-#1) 🔴 DHP_80 — happy path «thêm vào nội dung» nhưng case bấm Hủy, TPTD_96 bước 4 không case nào phủ. → viết lại: chọn ND1, chọn nguoi_duyet_tl, Lưu, lọc ND1 thấy / ND2 không.
- **#57** (DHP-#2) 🟡 DHP_40–42 (+48) — giờ bắt đầu ở quá khứ nên giá trị biên vi phạm 2 luật cùng lúc (R-51). → tiên quyết DHP_48, chấm theo nội dung lỗi; câu hỏi mới về cận dưới giờ kết thúc.
- **#58** (DHP-#3) 🟡 DHP_15 — thiếu 2 vế DHPH_22 (giờ header = lúc bấm, màn chờ «Đang diễn ra»). → thêm vào kỳ vọng 8 + bước 11.
- **#59** (DHP-#4) 🟡 DHP_28 — khóa toàn bộ dù DHPH_27/38/26 đã định nghĩa (R-58). → `[Spec UI cũ]` chấm tự kết thúc; lệch thì Spec mismatch Q-95.
- **#60** (DHP-#5) 🟡 Q-HKG-95 — «Điền vào» thiếu DHP_20, 28; thiếu dẫn DHPH_23/27. → bổ sung pending.
- **#61** (DHP-#6) 🟡 Missing — chủ trì bấm Bắt đầu trước giờ cấu hình (DHPH_23). → case mới `[Spec UI cũ]`.
- **#62** (DHP-#7) 🟡 DHP_06 — chỉ «ghi nút nào hiện», không bao giờ Failed dù DHPH_2 cho thư ký nút Bắt đầu. → chấm cứng.
- **#63** (DHP-#8) 🟡 DHP_25 (+26) — «ND2 hiện nút Bắt đầu (DHPH_36)» không có nguồn. → `[ASSUMPTION]`; DHP_26 nhánh Blocked Q-102.
- **#64** (DHP-#9) 🟡 DHP_30 — «quan_ly không có yêu cầu duyệt» luôn đạt (R-59, Q-116). → chạy sau DHP_32, chưa chứng minh thì Blocked.
- **#65** (DHP-#10) 🟡 DHP_44 — thử 00:00 ngày mai luôn hợp lệ, bỏ 00:00 cùng ngày (DHPH_21). → thêm lượt «hôm nay 00:00» + câu hỏi mới về «cho phép qua ngày».
- **#66** (DHP-#11) 🟡 DHP_77 — từ khóa `QA-AUTOTEST` khớp mọi người, DT không loại ai. → 3 người, từ khóa «Thành viên».
- **#67** (DHP-#12) 🟡 DHP_88 — TPTD_92 mâu thuẫn D-09 mà không câu hỏi. → PENDING câu hỏi mới.
- **#68** (DHP-#13) 🟡 Missing — điểm danh Vắng → Đã điểm danh và ngược lại (TPTD_102/103). → 2 case ST.
- **#69** (DHP-#14) 🟡 Missing P0 — chưa đăng nhập mở URL phòng `&join=1`. → case mới P0.
- **#70** (DHP-#15) 🟡 Missing — bảng chọn giờ ô Giờ kết thúc (DHPH_18). → case mới P3.
- **#71** (DHP-#16) 🟢 cả 100 case — bước tạo phiên hai giá trị ngày. → *trùng #39*.
- **#72** (DHP-#17) 🟢 DHP_16/22 — trùng vế «không còn Chỉnh sửa thời gian». → bỏ ở DHP_16 (mục Duplicated duy nhất).
- **#73** (DHP-#18) 🟢 DHP_09 — «bấm lần lượt từng icon» gồm cả Rời phòng. → loại trừ icon Rời phòng.
- **#74** (DHP-#19) 🟢 DHP_45 — so «không đổi» mà không ghi giá trị trước. → bước 6 ghi giờ.
- **#75** (DHP-#20) 🟢 DHP_85 — «ND2 thay ND1» là giả định. → chấm «chỉ giữ 1».
- **#76** (DHP-#21) 🟢 DHP_86 — Ref TPTD_47 nhưng không mở ô Thư ký. → thêm bước.
- **#77** (DHP-#22) 🟢 DHP_32 — thiếu vế trạng thái ở màn người duyệt (DHPH_30). → thêm, PENDING Q-116.
- **#78** (DHP-#23) 🟢 DHP_32–35 — phiên B ở Công bố nhưng dọn kiểu phiên đã chạy. → phiên B dọn `SC3`.
- **#79** (DHP-#24) 🟢 DHP_95 — phòng 101 không kiểm còn trống. → thêm kiểm.
- **#80** (DHP-#25) 🟢 DHP_04 — cửa sổ 10 phút dễ lỡ. → +30 phút; còn < 2 phút thì Blocked.
- **#81** (DHP-#26) 🟢 Missing — biến thể `11-00`, `11:xx`, MM/DD/YYYY (DHPH_15/19/10). → 3 case.
- **#82** (DHP-#27) 🟢 Missing — bấm đúp «Bắt đầu phiên họp» (R-14). → case mới P2.
- **#83** (DHP-#28) 🟢 Missing — nút Back khi đang trong phòng. → case mới P3.
- **#84** (DHP-#29) 🟡 Missing — thu_ky điểm danh hộ và xóa thành phần (TPTD_102/103/105). → 2 case.
- **#85** (DHP-#30) 🟢 16 case chỉ đọc UI mỗi case dựng phiên + chờ 10 phút. → dùng chung phiên `QA-AUTOTEST DHP_UI <RUN_ID>`.

### Trong phiên - Diễn biến (HKG_DBP_)
- **#86** (DBP-#1) 🔴 DBP_02,03,05,21,29–31,42–50,52–63,67–78,80,81 — Xác nhận tham gia sau khi phiên Đang diễn ra (đúng Q-115 chưa chốt); ho_tro/thu_ky vào phòng khi chưa xác nhận. → đưa Xác nhận vào `BATDAU` khi phiên còn Công bố.
- **#87** (DBP-#2) 🔴 DBP_01 — empty-state ★happy bị đảo thành «không hiện». → phiên Công bố chưa Bắt đầu, kỳ vọng «Hiện tại chưa có diễn biến nào để hiển thị.».
- **#88** (DBP-#3) 🔴 Missing — diễn biến hệ thống khi bắt đầu/kết thúc phiên và nội dung (DBPH_72/73). → 2 case mới.
- **#89** (DBP-#4) 🟡 cả 81 — bước tạo phiên hai giá trị ngày. → *trùng #39*.
- **#90** (DBP-#5) 🟡 cả 81 `SC3_CHAY` — admin_A đăng nhập trước rồi «Kết thúc phiên» dù không ở trong phòng; ẩn danh không đóng. → chu_tri Kết thúc trước, đóng ẩn danh, admin xóa + đọc OData 0 dòng.
- **#91** (DBP-#6) 🟡 DBP_05 — giả định không realtime. → ASSUMPTION; thấy trước Làm mới thì vế đó Blocked.
- **#92** (DBP-#7) 🟡 DBP_17, 46, 60 — kiểm trim bằng mắt luôn đạt. → so response trong Network (R-17).
- **#93** (DBP-#8) 🟡 DBP_36, 39–41 — chỉ 1 diễn biến khớp, ô Tìm không lọc vẫn đạt. → thêm diễn biến đối chứng.
- **#94** (DBP-#9) 🟡 DBP_08, 09 — gõ thẳng `@…` không tạo thẻ. → chọn từ gợi ý; không có thì Blocked.
- **#95** (DBP-#10) 🟡 DBP_42 — thiếu thu_ky thấy / người khác không thấy (DBPH_88). → thêm bước.
- **#96** (DBP-#11) 🟡 DBP_56 — người quan sát «không thấy» là ho_tro trong khi ho_tro xem mọi thứ. → đổi sang nguoi_duyet_tl + vế thư ký.
- **#97** (DBP-#12) 🟡 DBP_53 — DBPH_90 mọi người thấy, case chỉ đọc chu_tri. → đọc thêm màn thanh_vien, ho_tro.
- **#98** (DBP-#13) 🟡 DBP_62 — «không phát biểu tiếp» không quan sát được. → thanh_vien Làm mới, mất nhãn.
- **#99** (DBP-#14) 🟡 DBP_63 + mới — thiếu «bị từ chối rồi đăng ký lại». → chấm cứng DBP_63 + case mới.
- **#100** (DBP-#15) 🟡 DBP_65–75 — PENDING Q-16 khóa toàn bộ hành vi đã có spec (R-58). → bỏ `GHI(Q-16)`, chấm theo TPTD_63–68.
- **#101** (DBP-#16) 🟡 DBP_65, 66 — «được sửa nội dung» không có bước; vị trí nút (+) tự đặt. → thêm bước sửa.
- **#102** (DBP-#17) 🟡 DBP_78, 79 — không chỉ cách lấy cookie/id của thanh_vien. → thêm bước Copy as cURL.
- **#103** (DBP-#18) 🟡 DBP_49 — phiên không có nội dung nên cột «Nội dung phiên» luôn trống. → dùng `ND2_NAY`, bắt đầu ND1.
- **#104** (DBP-#19) 🟡 Missing — happy path vai thư ký (DBPH_2). → 4 case thu_ky + câu hỏi mới.
- **#105** (DBP-#20) 🟡 DBP_81 — giả định thu_ky có «Chỉnh sửa» trên diễn biến chu_tri. → tiên quyết case thu_ky mới; không có nút thì Blocked.
- **#106** (DBP-#21) 🟡 Missing ST ✗ — duyệt dòng đã hủy, hủy khi đang phát biểu, từ chối dòng đã duyệt. → 3 case.
- **#107** (DBP-#22) 🟡 Missing — khách mời đăng ký phát biểu (DBPH_3/88). → case PENDING Q-01.
- **#108** (DBP-#23) 🟢 DBP_25, 28 — căn cứ R-59 thay vì DBPH_72. → đổi căn cứ, tiên quyết case mới #88.
- **#109** (DBP-#24) 🟢 DBP_31 — bỏ vế «Xóa». → thêm.
- **#110** (DBP-#25) 🟢 DBP_22, 26 — không kiểm sau F5. → thêm bước F5.
- **#111** (DBP-#26) 🟢 DBP_34 — thiếu vế danh sách rỗng. → viết lại kỳ vọng.
- **#112** (DBP-#27) 🟢 DBP_37, 38 — «không lỗi» không nói ra gì. → 0 kết quả, ô Tìm giữ chuỗi.
- **#113** (DBP-#28) 🟢 DBP_07 — thiếu menu Thêm/Sửa/Xóa (DBPH_67) và cách chấm giờ. → thêm.
- **#114** (DBP-#29) 🟢 DBP_06 — «Phóng to» mơ hồ, không có bước thoát. → ảnh so sánh + X/Esc.
- **#115** (DBP-#30) 🟢 DBP_20 — blueprint «ghi nhận» nhưng chấm cứng Shift+Enter. → Shift+Enter ASSUMPTION.
- **#116** (DBP-#31) 🟢 DBP_71, 73 — test data không cụ thể. → dữ liệu cụ thể.
- **#117** (DBP-#32) 🟢 DBP_72 — thiếu vế Vắng mặt (TPTD_68). → thêm, Q-113 thì Blocked.
- **#118** (DBP-#33) 🟢 DBP_76 — «payload lưu lại» mơ hồ. → mở Console chu_tri trước khi gửi.
- **#119** (DBP-#34) 🟢 DBP_44–48, 59–61 — tag ST cho case kiểm ô nhập. → `CL` trong `w3-plan.js`.
- **#120** (DBP-#35) 🟢 Q-HKG-16 — «Điền vào» ghi 3 case, thực tế 11. → `HKG_DBP_65…75`.
- **#121** (DBP-#36) 🟢 DBP_21 — căn cứ DBPH_90 sai dòng. → «DBPH_3 · DBPH_67».
- **#122** (DBP-#37) 🟢 Missing — DBPH_26 (khoảng trắng khóa Gửi), DBPH_34 (chỉ định trùng người). → 2 case P3.
- **#123** (DBP-#38) 🟢 Missing — tìm theo tên người tham dự (DBPH_64). → case mới.
- **#124** (DBP-#39) 🟢 DBP_55 + mới — thiếu Từ chối 1 trong 2 (DBPH_94), nút còn lại (DBPH_91). → nối kỳ vọng + case mới.
- **#125** (DBP-#40) 🟢 Missing — diễn biến sau F5 / vào lại phòng; phiên Hoàn thành. → 2 case (1 PENDING câu hỏi mới).
- **#126** (DBP-#41) 🟢 Missing — chủ trì/thư ký sửa nội dung đăng ký (DBPH_88). → case mới.
- **#127** (DBP-#42) 🟢 chờ 10 phút/case ≈ 13,5 giờ. → DBP_04, 06, 32 dùng chung phiên (phủ cùng hướng #85).

## Ảnh hưởng nếu duyệt «tất cả»

- **Thêm case** (Missing + tách): khoảng +45 TC → tổng ~400. ID mới nối cuối nhóm UC tương ứng, kèm bảng đổi ID trong `MAP-cu-moi.md`.
- **Đổi lá đã duyệt ở Cổng 2** (#31, #36, #37, #50 thêm lá R7): sửa `w3-plan.js` + render lại blueprint (R-53).
- **Câu hỏi mới:** ~9 câu, cấp Q-HKG-118 trở đi.
- **Helper dùng chung:** #39 (`BB_NAY`), #86 (`BATDAU` có Xác nhận trước), #90 (`SC3_CHAY`), #38 (`SC3_UQ`) đổi `_w3.js` — ảnh hưởng nhiều sheet cùng lúc.
- **Môi trường:** #27 cần QA đồng ý gán `quan_ly` làm QL lịch Phòng CNTT (cấu hình dùng chung — ghi `decisions.md`).
