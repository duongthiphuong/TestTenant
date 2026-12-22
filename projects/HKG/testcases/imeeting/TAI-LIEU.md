# Tài liệu test case — testcases/imeeting

> Gộp tự động ngày 22/12/2026 từ 16 file .md cũ (sắp theo thời gian). Tiêu đề mỗi mục là đường dẫn file gốc.


---

## testcases/imeeting/JORDAN-REVIEW_DonVi_NhomTongHop_20261126.md

## Jordan review — Đơn vị · Nhóm tổng hợp · Mời ĐV-Nhóm (2026-11-26)

Blueprint đã duyệt: QA «gen hết».  
**Phase 6:** QA chọn **`tất cả`** 2026-11-26 → Morgan đã sửa.

### Đã sửa

| # | TC-ID / phạm vi | Trước | Sau |
|---|---|---|---|
| 1 | Checklist DV/NTG | Thiếu case UI kiểu KM | Thêm `dv-b.js` DV_30–38 · `ntg-b.js` NTG_32–41 |
| 2 | DV_10 · DV_19 | Toast hard ý / thiếu bước | Khảo sát UI + chép nguyên văn toast, không hard-code |
| 3 | DV_20 | Giả định nút Thêm TV | Bước đọc nút thật; không nút → Blocked |
| 4 | MOI P0 | Tiên quyết dài dễ Blocked | Khối «Dựng nhanh ĐV/Nhóm» đầu case |
| 5 | MOI_17…24 | Thiếu Bắt đầu phiên | `PRE_BD` + Blocked nếu không Bắt đầu (L-02) |
| 6 | UQ/PLB cũ | R-34 đại diện 1 phiếu | Siết `PLB_68`, `UQ_52/53`, `quy-chuan` 181 → D-105 |
| 12 | Charter | Chưa có | `charters_DonVi_NhomTongHop_20261126.md` |
| 13 | Sắp xếp | Chưa có | `HKG_DV_38` |
| 14 | 2 ĐV + 1 nhóm | Chưa có | `HKG_MOI_29` |

### Giữ nguyên theo Jordan (Minor / OK)

| # | TC-ID | Lý do |
|---|---|---|
| 7 | NTG_12 | Exploratory — giữ |
| 8 | DV_15 · NTG_23 | Ghi nhận biên — giữ (K-01) |
| 9 | DV_29 · NTG_31 · MOI_28 | R-43 — giữ |
| 10 | Prefix NTG ≠ NTH | Đã ghi README |

### Đếm sau sửa

| Sheet | Số HKG_* |
|---|---:|
| Đơn vị | 38 (29+9) |
| Nhóm tổng hợp | 41 (31+10) |
| Mời ĐV-Nhóm | 29 (28+MOI_29) |
| UQ thêm D-105 | 5 |
| PLB thêm D-105 | 3 |
| **Tổng mới / siết liên quan** | **~116 lá** (+ siết PLB_68, UQ_52/53) |


---

## testcases/imeeting/JORDAN-REVIEW_wave1_20261006.md

## Review Summary — Manual TC (Jordan) · wave 1 Loại phiên họp · Phòng họp · Khách mời

- Reviewer: Jordan (QA Lead) — gọi từ `gen-testcase` mode manual Phase 5 (H-01: chỉ tìm lỗi, không sửa)
- File reviewed: `projects/HKG/testcases/imeeting/.draft_wave1.json` (nguồn `tc-data/_chung.js`, `lph.js`, `ph.js`, `km.js`)
- Blueprint đối chiếu: `blueprint_wave1_LPH-PH-KM_20261006.md` (QA «ok», **G1/G2 không duyệt**)
- Spec: Test Report Loại phiên họp (LPH_1…105), Test Report Quản lý phòng họp (CHPH_1…165), Note Quản lý khách mời
- Đã đọc trước: 2 file `learnings.md`, `test-design-engine.md`, `tc-format.md`, `checklist_case_theo_loai_control.md`, README HKG §6–7, `decisions.md` D-21/D-22, `shared/upload-fixtures/README.md` + manifest
- Total TCs: **409** (LPH 153 · PH 126 · KM 130) | Date: 2026-10-06

### Điểm: **6/10**

| Metric | Số lượng |
|--------|---------|
| Phát hiện | 52 (#1…#52) |
| Critical | **5** |
| Major | **28** |
| Minor | **19** |
| TC có vấn đề riêng (ngoài lỗi dùng chung #1, #2) | ~110 |
| TC chịu lỗi dùng chung #1 (câu dọn) | ~260 |
| Missing TC (nhánh blueprint chưa sinh + phát sinh) | #3–#7 (thiếu theo blueprint) · #43–#52 (phát sinh) |
| Duplicated TC | 0 trùng hẳn; 3 case Enter không thêm giá trị (#26) |

#### Kiểm số lượng 398 ↔ 409

Bộ sinh **đúng theo cây**, blueprint đếm sai:
- PH: cây đánh số liên tục PH_01…PH_121 (đủ 121 ID, kể cả PH_119) + 5 case phân quyền UC-06 = **126**. Ghi chú blueprint «121 = 116 case liệt kê + 5» sai số học.
- KM: cây đánh số KM_01…KM_124 (đủ 124 ID) + UC-06 liệt kê 6 ý (2 CROSS + chưa đăng nhập · thanh_vien · API · XSS) = **130**. Blueprint ghi «5 case» và tổng 124 là chưa cộng UC-06. Tổng phụ từng UC của KM cũng lệch (UC-02 ghi 22, thực tế KM_19–42 = 24 ID; UC-03 ghi 66, thực tế KM_43–121 = 79 ID).
- Kết luận: 409 đúng; sửa con số ở blueprint (xem #42). Nhưng chính vì G1/G2 **không duyệt**, các nhánh blueprint ghi «← G2» mà **không cấp ID** vẫn chưa được sinh (xem #4, #5, #6) — đây mới là chỗ thiếu thật.

### Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| Technique Correctness | 6/10 | BVA bám đúng số spec (256, ±180, ±90, 50MB) và Observed có PENDING; nhưng tag BVA gắn cho probe không ngưỡng, tag nhóm không khớp cột Kỹ thuật, PH_75/83 hai giá trị sai |
| Coverage | 6/10 | Happy path đủ cho LPH/PH; KM thiếu hẳn xóa hàng loạt (BR05); nhánh G2 của PH/KM bị rơi; vài rule spec (LPH_62, LPH_102, LPH_105) bị nới hoặc dữ liệu không chạm tới |
| Clarity | 7/10 | Bước có dữ liệu thật, tiếng Việt có dấu đầy đủ; ~30 case số kỳ vọng lệch số bước; hàm `TAO(id, extra)` làm tên bản ghi mơ hồ |
| Completeness | 6/10 | 33 câu Q-HKG-51…84 chưa vào sổ gốc `pending/`; nhiều case thiếu tên bản ghi đầy đủ; case dùng fixture upload không nhắc phải sinh `data/` |
| Effectiveness | 6/10 | Chữ toast/popup lấy từ spec UI cũ chấm cứng ở ~20 case dù UI mới đã đổi chữ bắt buộc → rủi ro Failed oan hàng loạt; vài assertion luôn đạt (PH_75/83 bước 2) |
| Independence | 6/10 | Case phân trang phụ thuộc tổng bản ghi của môi trường dùng chung; phụ thuộc giữa case (LPH_05→04, LPH_13→12) chưa khai Blocked |
| **Overall Quality** | **6/10** | Khung tốt, dữ liệu QA-AUTOTEST nhất quán, R-43 lane security đầy đủ; cần sửa 5 Critical trước khi xuất |

---

### Bảng phát hiện

> Mỗi dòng tự đứng được. Lỗi lặp cùng kiểu đã gộp, liệt kê đủ TC-ID. «MÃ» = TC-ID bỏ tiền tố `HKG_` (vd `LPH_07`).

#### Critical

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa (nội dung thay thế) |
|---|---|---|---|---|---|
| 1 | Critical | Mọi case dùng `sauCase()`/`SC`/`SC_PHIEN` (~260 case cả 3 sheet) | D-02 | Câu dọn ghi «tìm lại theo «QA-AUTOTEST <TC_ID>» → không còn dòng nào». TC-ID ở cột A là `HKG_LPH_07`, còn bản ghi tạo ra tên `QA-AUTOTEST LPH_07 <RUN_ID>` (không có `HKG_`) → tìm theo TC-ID luôn ra 0 dòng = «sạch» giả, CLEANUP_FAILED không bao giờ bị phát hiện. Thêm: ID 2 chữ số là tiền tố của ID 3 chữ số (`LPH_11`↔`LPH_110…117`, `LPH_12…15`↔`LPH_12x…15x`, `PH_10…12`↔`PH_10x…12x`, `KM_10…13`↔`KM_10x…13x`) → tìm theo tiền tố ra bản ghi của case khác, người chạy có thể xóa nhầm hoặc báo bẩn oan | Sửa `sauCase()` trong `_chung.js`: `'Sau case: ' + moTa + ' → Làm mới → gõ vào ô tìm đúng chuỗi «QA-AUTOTEST <MÃ> <RUN_ID>» (<MÃ> = TC-ID bỏ tiền tố HKG_, vd LPH_07; <RUN_ID> của chính lượt chạy) → Enter → lưới 0 dòng (D-01/D-02). Còn dòng → xóa lại, vẫn còn → CLEANUP_FAILED + cảnh báo môi trường'`. Các bước `TIM('QA-AUTOTEST LPH_xx')` dùng để lọc cũng thêm ` <RUN_ID>` (vd `TIM('QA-AUTOTEST PH_12 <RUN_ID>')`) |
| 2 | Critical | ~90 case PENDING (99 lần xuất hiện `[PENDING Q&A Q-HKG-5x…8x]`) | K-03 · R-07 | Sổ gốc `projects/HKG/pending/README.md` chỉ tới `Q-HKG-50`. 33 câu Q-HKG-51…84 (trừ 66) chỉ nằm trong blueprint → mọi case PENDING trỏ tới mã không có trong sổ; lúc chốt câu hỏi không có chỗ lấp «Điền vào:», người chạy không tra được (learnings 2026-08-20 #18) | Thêm vào `pending/README.md` 33 mục `### Q-HKG-51 · <câu hỏi>` … `### Q-HKG-84 · …` chép nguyên văn bảng §6 blueprint, mỗi mục có dòng `- Điền vào: <TC-ID bị chặn>` (vd Q-HKG-51 → `HKG_LPH_36, 59, 92 · HKG_PH_30, 52, 68`) và dòng ghi «Q-HKG-66 bỏ trống có chủ đích». Làm trước khi xuất workbook |
| 3 | Critical | KM (thiếu) — KM_09 chỉ kiểm nút enable | EP · happy path | KM-BR05 «Có xóa hàng loạt khách mời» (Note demo: «Danh sách khách mời: Thêm xóa hàng loạt») không có case nào bấm «Xóa đã chọn» thành công. UC có BR mà thiếu case thành công = Critical (R-23). Blueprint gạt sang «← G2 dùng LPH» nhưng G2 không duyệt | Thêm `HKG_KM_131` (nối cuối, K-06) · P0 · `UC-04 Sửa · UC-05 Xóa › [ST]`: Test Data `QA-AUTOTEST KM_131 <RUN_ID> A` / `… B` tạo trong case. Bước: 1. Thêm khách A (chỉ Họ và tên) → Lưu 2. Thêm khách B → Lưu 3. Gõ `QA-AUTOTEST KM_131 <RUN_ID>` vào ô tìm → Enter 4. Chọn 2 dòng → «Xóa đã chọn» 5. Xác nhận 6. Làm mới, tìm lại. Kỳ vọng: 4. Popup nêu đúng số 2 khách — chép nguyên văn (✅ #11) 5. Thông báo xóa — `[PENDING Q&A Q-HKG-69]` 6. Không còn dòng nào. Kèm `HKG_KM_132` «Xóa đã chọn» → Hủy → cả 2 khách còn |
| 4 | Critical | PH (thiếu) | blueprint ← G2 | G2 không duyệt nhưng các nhánh blueprint PH ghi «← G2» mà không cấp ID chưa có case: (a) Làm mới «3 case còn lại» — sửa ở tab khác rồi Làm mới · đang check rồi Làm mới (Q-74) · bấm liên tục; (b) droplist Trạng thái «phần cơ chế» — Esc/click ngoài/đổi giá trị; (c) «F5 ← G2» khi sửa; (d) «xóa thật/mềm, hai tab cùng xóa ← dùng LPH_134/137»; cùng các cơ chế LPH có mà PH thiếu: Esc/click ngoài modal khi nhập dở (Q-68), Back sau Lưu, X/Esc popup xóa (Q-68), hai tab cùng sửa (Q-81), sửa xóa trống Tên | Thêm nối cuối `HKG_PH_127…PH_138`, chép khuôn đúng case LPH tương ứng, đổi màn/route/tiền tố: PH_127 ← LPH_26 · PH_128 ← LPH_27 · PH_129 ← LPH_28 · PH_130 ← LPH_49 · PH_131 ← LPH_128 (F5 khi sửa) · PH_132 ← LPH_114 · PH_133 ← LPH_117 · PH_134 ← LPH_132 · PH_135 ← LPH_134 · PH_136 ← LPH_137 · PH_137 ← LPH_129 · PH_138 ← LPH_123 (Sửa xóa trống Tên → lỗi như HKG_PH_52). Mỗi case tạo phòng `QA-AUTOTEST PH_1xx <RUN_ID>` + Sau case |
| 5 | Critical | KM (thiếu) | blueprint ← G2 | Như #4 cho KM: «(Xóa đã chọn nhiều, Hủy, hai tab ← G2 dùng LPH)» không sinh; thiếu Hủy popup xóa, X/Esc popup, hai tab cùng xóa, xóa thật/mềm, F5 khi nhập/khi sửa, Hủy/X khi sửa, Back sau Lưu, bấm Làm mới liên tục, đang check rồi Làm mới; UC-04 Sửa chỉ có 1 case — thiếu sửa xóa trống Họ và tên, sửa SĐT sai định dạng | Thêm nối cuối (sau #3) `HKG_KM_133…KM_144`: KM_133 ← LPH_131 (Hủy popup xóa) · KM_134 ← LPH_132 · KM_135 ← LPH_137 · KM_136 ← LPH_134 · KM_137 ← LPH_115 (F5 khi nhập) · KM_138 ← LPH_128 (F5 khi sửa) · KM_139 ← LPH_127 (Hủy/X khi sửa) · KM_140 ← LPH_117 · KM_141 ← LPH_28 · KM_142 ← LPH_27 · KM_143 «Sửa xóa trống Họ và tên → «Họ và tên không được để trống», khách giữ tên cũ» · KM_144 «Sửa SĐT thành `abc123` → «Chỉ được nhập số», SĐT cũ giữ nguyên» |

#### Major

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa (nội dung thay thế) |
|---|---|---|---|---|---|
| 6 | Major | PH, KM (thiếu) | blueprint G1 | G1 không duyệt → responsive · trình duyệt · accessibility phải viết riêng cho PH và KM (blueprint: «chỉ viết một lần ở LPH_151–153 — tiết kiệm 6»). Hiện chỉ LPH có | Thêm `HKG_PH_139…141` và `HKG_KM_145…147` chép LPH_151/152/153, đổi màn (`/admin/meeting-rooms`, `/admin/meeting-guests`), giữ `[PENDING Q&A Q-HKG-70]` |
| 7 | Major | KM_124 | DT | Blueprint «Xóa khách đang có trong phiên / loại phiên» và §7 ghi KM_124 «tự tạo phiên họp», nhưng case chỉ gán khách vào loại phiên — nhánh «khách đang có trong phiên» không có | Giữ KM_124 (loại phiên); thêm `HKG_KM_148`: 1. Thêm khách `QA-AUTOTEST KM_148 <RUN_ID>` 2. «Phiên họp» → «Thêm mới», Tiêu đề `QA-AUTOTEST KM_148 PHIEN <RUN_ID>`, ô Khách mời = khách vừa tạo, ngày giờ trong tuần chạy → Lưu (Bản nháp) 3. Quay lại Khách mời, Xóa khách → Xác nhận 4. Mở Sửa phiên. Kỳ vọng: `[PENDING Q&A Q-HKG-63] chặn hay cho xóa`; sàn không 5xx; phiên không mất thành phần im lặng. Sau case: xóa phiên trước, rồi khách |
| 8 | Major | KM_98, KM_95, KM_88, LPH_66 | blueprint | Giá trị/nhánh đã duyệt bị rơi hoặc thay: KM_98 blueprint = «hiển thị ở Sửa đúng» (nhánh Xóa ngày), bộ sinh thay bằng Esc/click ngoài lịch (learnings 2026-08-20: muốn thay phải báo, không tự thay); KM_95 thiếu `2009/04/12`; email thiếu `a..b@example.com` (blueprint ghi `.a@x.com`/`a..b@x.com`); LPH_66 thiếu `undefined` | QA chọn: (a) giữ KM_98 hiện tại, ghi bảng lệch ở blueprint vì «hiển thị ở Sửa» đã nằm ở KM_91 bước 4; hoặc (b) KM_98 = «Chọn ngày 20/10/1990 → Lưu → mở Sửa → ô Ngày sinh hiện đúng 20/10/1990». KM_95 thêm bước «3. Xóa ô, gõ `2009/04/12`, bấm ra ngoài ô» + kỳ vọng 3 như bước 2. Thêm `HKG_KM_149` email `a..b@example.com` theo khuôn `emailSai`. LPH_66 thêm loại `QA-AUTOTEST LPH_66 <RUN_ID> undefined` |
| 9 | Major | LPH_11, LPH_12, LPH_16, PH_13 (kéo theo LPH_13, PH_10) | BVA · GRID | Case phụ thuộc tổng bản ghi của môi trường dùng chung: LPH_11 «M > 10 → Blocked», LPH_12 «M > 11 → Blocked», LPH_16 «đảm bảo tổng = 11», PH_13 «sắp dữ liệu sao cho trang cuối chỉ có…» — trên hệ có dữ liệu demo thì luôn Blocked hoặc không làm tay được (R-03), và không tạo dữ liệu riêng cho logic (R-38) | Khoanh phạm vi bằng ô tìm: **LPH_11** — 1. Tạo 10 loại `QA-AUTOTEST LPH_11 <RUN_ID>-01` … `-10` 2. Gõ `QA-AUTOTEST LPH_11 <RUN_ID>` → Enter 3. Đọc nhãn phân trang. Kỳ vọng 3: «1-10 / 10», không có trang 2, nút › disable. **LPH_12** — như trên với 11 bản ghi; kỳ vọng trang 1: 10 dòng «1-10 / 11», trang 2: 1 dòng «11-11 / 11». **LPH_16** — dùng 11 bản ghi như LPH_12 (tiền tố LPH_16), sang trang 2, xóa dòng duy nhất → lưới về trang 1 «1-10 / 10». **PH_13** — cùng cách với `QA-AUTOTEST PH_13 <RUN_ID>-01…11`. LPH_13/PH_10 thêm tiên quyết «tạo 11 bản ghi như LPH_12 và lọc theo tiền tố» |
| 10 | Major | LPH_11, LPH_12, PH_08 | BVA · R-32 | LPH_10 để cỡ trang mặc định là `[PENDING Q-HKG-72]`, nhưng LPH_11/12/PH_08 chấm cứng «10/trang». PH_08 còn sai kỳ vọng: nhánh «M > 11 → chỉ kiểm trang 1» bỏ mất biên N+1, và «Trang 2 có (M − 10) dòng; nhãn «11-M / M»» sai khi M > 20 | LPH_11/12 thêm tiên quyết «- N = cỡ trang đọc được ở HKG_LPH_10 (Observed 10). HKG_LPH_10 Blocked → case này Blocked» và thay «10» bằng «N». PH_08 viết lại theo #9: tạo 11 phòng `QA-AUTOTEST PH_08 <RUN_ID>-01…11`, lọc theo tiền tố, kỳ vọng trang 1 = N dòng, trang 2 = 11 − N dòng, nhãn «(N+1)-11 / 11» |
| 11 | Major | PH_75, PH_83 (và PH_73, PH_74, PH_82) | EP · BVA | PH_75/83: bước 1 «Nhập Tên trống, tọa độ ngoài khoảng» = 2 giá trị sai trong 1 case; kỳ vọng 2 «Không tạo bản ghi» luôn đạt vì Tên trống (PASS giả, E-01), không đo được hệ có lưu 200/−91 hay không; bước 2 chứa expected inline. PH_73/74/82 không có bước Lưu nên vế «không lưu» của spec không kiểm được | PH_75: 1. Bấm «Thêm mới» 2. Nhập Tên `QA-AUTOTEST PH_75 <RUN_ID>`, Kinh độ `200`, bấm ra ngoài ô 3. Đọc giá trị trong ô và chữ dưới ô 4. Bấm Lưu 5. Gõ `QA-AUTOTEST PH_75 <RUN_ID>` vào ô tìm → Enter. Kỳ vọng: 3. Spec CHPH_64 «Vui lòng nhập kinh độ từ -180 đến 180 độ!» — `[PENDING Q&A Q-HKG-58]` (Observed ô tự thành 180) 5. Không có dòng nào, hoặc có dòng với Kinh độ = 180 (ghi lại); Kinh độ lưu = 200 → Failed. Sau case. PH_83 tương tự với Vĩ độ `-91`. PH_73/74/82 thêm Tên `QA-AUTOTEST PH_7x <RUN_ID>` + bước «Bấm Lưu» + bước tìm lại, kỳ vọng ghi giá trị đã lưu |
| 12 | Major | LPH_61, 69, 71, 89, 92, 97, 99, 105, 106 · PH_49, 62, 68, 76, 84, 86, 87, 88, 89, 90, 99 · KM_74, 90, 97, 98, 101, 102, 103, 107, 109, 111, 112, 119 | tc-format · R-45 | Số kỳ vọng lệch số bước (kỳ vọng gắn vào bước trước bước thực sự quan sát) | Đánh lại khóa kỳ vọng: LPH_61 2→3 · LPH_69 2→3, 3→4 · LPH_71 2→3 và thêm bước 4 «Mở Sửa, đếm độ dài» cho vế «mở lại đủ 256» · LPH_89 tách 2 thành 2 (thanh cuộn) + 3 (kéo giãn) · LPH_92 1→2, 2→3 · LPH_97 1→2, 2→3 · LPH_99 2→3, 4→5 · LPH_105 2→3 · LPH_106 2→3, 3→4 · PH_49 2→3, 4→5 · PH_62 2→3, 3→4 · PH_68 2→3 · PH_76/PH_84 1→2, 2→3, 3→4 · PH_86 1→2, 2→3 · PH_87 1→2, 3→4 · PH_88/89/90 2→3 · PH_99 2→3, 3→4, 4→5 · KM_74 2→3 · KM_90 1→2, 2→3 · KM_97 2→3, 3→4 · KM_98 1→2, 2→3 · KM_101 1→2, 2→3, 3→4 · KM_102 1→2, 2→3 · KM_103 2→«2–3» · KM_107 1→2, 2→3 · KM_109 2→3, 3→4 · KM_111 1→2, 3→4 · KM_112 2→3 · KM_119 3→4 |
| 13 | Major | LPH_55, 56, 57, 73, 75, 119, 120, 122, 124, 126, 130, 133, 135 · PH_45, 46, 64, 66, 108, 111, 114 | R-20 · R-32 | Chữ toast/popup/trùng tên lấy nguyên từ spec UI cũ («Thêm mới loại phiên họp thành công», «Tên loại phiên họp đã tồn tại», «Xóa loại phiên họp thành công!», «Cập nhật phòng họp thành công»…) chấm cứng. Khảo sát `survey-wave1-validation` **chưa quan sát** chữ nào trong số này, và chính chữ bắt buộc đã bị UI mới đổi («Nhập tên loại phiên họp») → rủi ro ~20 case Failed oan vì một nguyên nhân | LPH_55 và PH_45 thành case gốc chữ: thêm vào kỳ vọng «Chữ lấy theo spec UI cũ (LPH_75 / CHPH_91). Khác thì chép nguyên văn vào evidence, phần chữ Blocked, gắn Q-HKG-51 (mở rộng Q-51 sang chữ toast/popup/trùng tên)»; các case còn lại thay chữ cứng bằng «Thông báo thành công/trùng — chữ: xem HKG_LPH_55 (hoặc HKG_PH_45)» và giữ phần hành vi chấm được (modal đóng, dòng mới, bản ghi không đổi). Sửa câu Q-HKG-51 trong sổ cho khớp |
| 14 | Major | LPH_102 (và LPH_103, LPH_105) | CL | Spec LPH_62/65/71: «Những người đã được chọn sẽ không hiển thị trên dropdown». LPH_102 nới thành «không còn trong danh sách **hoặc** có dấu chọn — ghi cách hiển thị» → không bao giờ Failed; LPH_103/105 không kiểm vế này | LPH_102 kỳ vọng 3: «2 thẻ `QA-AUTOTEST Thư ký`, `QA-AUTOTEST Hỗ trợ`; mở danh sách ô Thư ký: 2 người này **không còn** trong danh sách (LPH_62)». LPH_105 thêm bước «Mở lại danh sách ô Người hỗ trợ» + kỳ vọng tương tự (LPH_71); LPH_103 thêm tương tự cho Người tham gia (LPH_65) |
| 15 | Major | LPH_140 | CROSS-B | Kỳ vọng 4 «thành phần không có trong loại B được giữ nguyên» (spec LPH_105) nhưng dữ liệu không chạm tới: loại A và B đều chỉ có Địa điểm + Chủ trì, không có vai nào A có mà B không có → vế «giữ nguyên» luôn đạt | Test Data: loại A = Địa điểm phòng A, Chủ trì `QA-AUTOTEST Chủ trì`, Người tham gia `QA-AUTOTEST Thành viên`; loại B = Địa điểm phòng B, Chủ trì `QA-AUTOTEST Thư ký`, **Người tham gia để trống**. Kỳ vọng 4: «Địa điểm = phòng B; Chủ trì = `QA-AUTOTEST Thư ký`; Người tham gia vẫn `QA-AUTOTEST Thành viên` (LPH_105 «giữ nguyên … nếu loại mới không có»)» |
| 16 | Major | LPH_139 | CROSS-B | Spec LPH_102 tiên quyết loại có đủ 6 thông tin (Địa điểm, Chủ trì, Thư ký, Người tham dự, **Khách mời**, **Hỗ trợ**); case chỉ dựng 3 vai. Khách mời là bảng khác người dùng — chỗ tự điền dễ lệch nhất bị bỏ | Thêm bước 0 «Ở Khách mời tạo `QA-AUTOTEST LPH_139 KM <RUN_ID>`»; Test Data loại thêm Khách mời = khách đó, Người hỗ trợ `QA-AUTOTEST Hỗ trợ`; kỳ vọng 3: «Địa điểm đúng; thành phần đủ 5 vai đúng người (Chủ trì, Thư ký, Người tham gia, Khách mời, Người hỗ trợ)». Sau case: xóa phiên → loại → khách |
| 17 | Major | LPH_120 | EP | Tên «Sửa đủ mọi trường» (spec LPH_81 «tất cả các trường») nhưng bước chỉ sửa Địa điểm, Chủ trì, Thư ký | Bước 2: «Sửa: Tên thêm ` Đã sửa`, Mô tả `Mô tả mới 120`, Trạng thái Không hoạt động, Địa điểm phòng B, Chủ trì `QA-AUTOTEST Chủ trì`, Thư ký `QA-AUTOTEST Thư ký`, Người tham gia `QA-AUTOTEST Thành viên`, Khách mời `QA-AUTOTEST LPH_120 KM <RUN_ID>` (tạo ở bước 0), Người hỗ trợ `QA-AUTOTEST Hỗ trợ` → Lưu». Kỳ vọng 3: «Mọi ô đúng giá trị mới». Sau case xóa thêm khách |
| 18 | Major | LPH_56, 118, 120, 126, 139, 140, 141 · `TAO_PHIEN` (LPH_125, 126, 135, 136, 140; PH_113, 114, 118, 121) | R-38 · R-03 | Case logic/cross-module dựa vào phòng demo «Phòng 101/202» (không phải fixture đăng ký ở README §7, có thể bị người khác sửa/vô hiệu) và câu mơ hồ «Địa điểm = phòng bất kỳ», «Loại phiên họp bất kỳ đang Hoạt động» | Dựng trong case: phòng `QA-AUTOTEST <MÃ> PH-A <RUN_ID>` / `PH-B`; `TAO_PHIEN` của PH dùng loại `QA-AUTOTEST <MÃ> LPH <RUN_ID>` tạo ở bước trước; `TAO_PHIEN` của LPH dùng `Địa điểm = phòng QA-AUTOTEST <MÃ> PH-A <RUN_ID>`. Sau case theo thứ tự: phiên → loại → phòng. Case chỉ soi giao diện (LPH_94, 98) giữ phòng demo được |
| 19 | Major | PH_89, KM_113 · và mọi case dùng `shared/upload-fixtures/data/…` (PH_46, 87, 88, 91–95, 98, 99, 101, 102, 109, 119; KM_47, 111, 112, 114–117) | R-10 · R-03 | (a) WEBP «lưu PNG sang WEBP bằng Paint/Photos» — Paint/Photos của Windows 10 không xuất được WEBP; bộ fixture chung không có WEBP/GIF. (b) `data/` không commit (README fixture) nhưng case không nhắc phải sinh trước → người chạy không có file | (a) PH_89/KM_113 Test Data: «`valid_webp` / `valid_gif` — chưa có trong `shared/upload-fixtures`; bổ sung vào `gen-upload-testdata.js` (D-03, dùng chung). Chưa có file → Blocked». (b) Thêm tiên quyết chung `FX_PRE = '- Đã chạy `node shared/upload-fixtures/gen-upload-testdata.js --nhe` và `verify-upload-testdata.js` PASS (data/ không commit)'` vào các case trên |
| 20 | Major | KM_65, 66, 67, 69, 70, 71 | EP · D-01 | Bước «Nhập Họ và tên» không có giá trị; nếu validation không chặn thì bản ghi tên tùy ý được tạo và không có Sau case; kỳ vọng «Báo lỗi» không trỏ chữ gốc | Bước 2: «Nhập Họ và tên `QA-AUTOTEST KM_65 <RUN_ID>`, SĐT `09+12345678` → Lưu» (đổi MÃ/giá trị theo case). Kỳ vọng 2: «Chữ đỏ dưới ô SĐT (chữ: xem HKG_KM_68); không lưu; nếu lại lưu được → Failed + Sau case: xóa khách «QA-AUTOTEST KM_65…»» |
| 21 | Major | LPH_83, 84, 85, 86, 88 | R-26 · D-01 | Bước «Nhập Tên LPH_83» — không có tên đầy đủ, Test Data không ghi Tên; LPH_86 bước 3 tìm `QA-AUTOTEST LPH_86` sẽ không ra nếu người chạy gõ đúng «LPH_86»; câu dọn không bắt được | Bước 2 mỗi case: «Nhập Tên `QA-AUTOTEST LPH_8x <RUN_ID>`, …» và Test Data thêm `· Tên ` + `TEN('LPH_8x')` |
| 22 | Major | LPH_63, PH_56, KM_55, LPH_80 | D-01 · D-02 | Tên không có tiền tố QA-AUTOTEST (`<RUN_ID>063`, `<RUN_ID>056`, `<RUN_ID>055`, chuỗi NBSP/zero-width) — sweeper tiền tố không bắt, câu dọn chung tìm «QA-AUTOTEST…» không thấy | LPH_63/PH_56/KM_55: Sau case «gõ `<RUN_ID>063` vào ô tìm → Xóa dòng đó → tìm lại 0 dòng; không xóa được → CLEANUP_FAILED». LPH_80: thêm bước 0 «Ghi tổng M»; kỳ vọng «nếu tổng sau Lưu = M+1 → bản ghi mới tạo: mở trang có bản ghi mới nhất (thứ tự ở HKG_LPH_09), Xóa → tổng về M» |
| 23 | Major | KM_42 (Q-68), KM_99 (Q-71), KM_54 · KM_55 (Q-60), PH_105 (không Q) | R-07 | PENDING gắn mã Q không chứa nội dung đang hỏi: Q-68 hỏi Esc/click ngoài **modal**, không phải panel Tìm kiếm nâng cao; Q-71 hỏi Trạng thái mặc định, không phải Giới tính; Q-60 hỏi độ dài/unique/SĐT, không hỏi họ tên toàn số/ký tự đặc biệt. PH_105 «ghi nhận CHPH_43 giữ nguyên màn» không có Q dù spec PH (giữ màn) ngược LPH_79 (đóng popup) | Mở rộng câu hỏi trong sổ: Q-HKG-68 «…; panel Tìm kiếm nâng cao đóng/mở có giữ giá trị (KM_42)» · Q-HKG-71 «…; Giới tính mặc định Nam (KM_99)» · Q-HKG-60 «…; họ tên toàn số / có ký tự đặc biệt có hợp lệ (KM_54, KM_55)» · Q-HKG-55 «…; F5 khi đang mở form Thêm: CHPH_43 giữ màn vs LPH_79 đóng popup (PH_105)». PH_105 kỳ vọng 3: «Không có dòng nào. Form sau F5: `[PENDING Q&A Q-HKG-55]`» |
| 24 | Major | LPH_65, PH_58, KM_56 (emoji) · LPH_72 (xuống dòng/tab) | checklist 20 #15 · R-07 | Kỳ vọng «Lưu thành công **hoặc** báo lỗi rõ ràng» / «thay bằng khoảng trắng **hoặc** bỏ» = A-hoặc-B không có câu hỏi; checklist #15: chưa có đáp án thì không viết thành case chấm được | Mở câu hỏi mới (mã kế tiếp trong sổ, không dùng lại 66) «Tên có emoji (ký tự 4 byte) và xuống dòng/tab có được lưu không». Kỳ vọng: «`[PENDING Q&A Q-HKG-<mới>]` lưu hay báo lỗi; sàn chấm được: không 5xx; nếu lưu thì emoji/ký tự hiển thị nguyên, không thành `?` hay ô vuông; nếu báo lỗi thì chữ báo lỗi hiện dưới ô» |
| 25 | Major | KM_89 | BVA | Test Data «phần tên 64 ký tự», «65 ký tự» không viết ra chuỗi (R-03); tag BVA dựa trên số RFC chứ không phải spec (K-01) | Test Data: «A: `a+tag.km89.<RUN_ID>@example.com` · B: `a` lặp 64 lần + `@example.com` (kiểm bằng DevTools `$0.value.split('@')[0].length` = 64) · C: `a` lặp 65 lần + `@example.com` · D: email giống A». Kỹ thuật đổi `EG`; kỳ vọng giữ PENDING Q-HKG-60 + sàn |
| 26 | Major | LPH_37, PH_31, KM_28 | EP | Macro `TIM()` đã «→ Enter» ở mọi case tìm kiếm nên case «Enter kích hoạt tìm» không thêm phép đo nào; còn đường «Click biểu tượng tìm kiếm» của spec (LPH_8–12, CHPH_8) không case nào đi | Đổi 3 case thành «Gõ `QA-AUTOTEST <MÃ> <RUN_ID>` vào ô tìm, **không** nhấn Enter, bấm biểu tượng kính lúp ở cuối ô» · tên case «Bấm biểu tượng tìm kiếm (không Enter) → ra đúng bản ghi». Nếu UI không có biểu tượng → ghi nhận, Blocked phần này |

#### Minor

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa (nội dung thay thế) |
|---|---|---|---|---|---|
| 27 | Minor | Nhóm: LPH `[GRID] Cột & phân trang` (LPH_11/12 = BVA) · `[EP] Ô tìm kiếm` (LPH_41 BVA) · `[EP] Droplist` (LPH_44/48/49 CL, 47 DT) · `[CL] Tên` (67–71 BVA, 81 EG) · `[CL] Mô tả` (88 BVA) · `[CL] Nút Lưu/Hủy/X` (116–117 EG) · `[CL] Sửa mặc định` (119–120 EP) · `[EP] Unique khi sửa` (121–123 CL) · `[EG] Hủy & xung đột` (127–128 CL) · `[DT] Xóa đang dùng` (137 EG) · `[AUTHZ]` (146–148 EG); tương tự PH/KM | tc-format | Tag dòng nhóm phải khớp cột Kỹ thuật của các case trong nhóm | Dùng nhãn gộp đã chấp nhận ở HKG Full REG: vd `UC-03 Thêm mới › [CL/BVA/EG] Tên loại phiên họp`, `UC-07 … › [AUTHZ/EG] …`, `UC-02 … › [EP/CL/DT] Droplist lọc Trạng thái` |
| 28 | Minor | LPH_41, PH_36, KM_33, LPH_88, KM_96, KM_115 | BVA | Tag BVA cho phép thăm dò không có ngưỡng spec (500 ký tự ⚠0, 5.000 ký tự «không giới hạn», ngày tương lai, file 5MB+1B mượn ngưỡng MTTQ) | Kỹ thuật đổi `EG`, Coverage giữ `Boundary`/`Business rule`; KM_115 ghi rõ «5MB+1B chỉ là mẫu ảnh lớn có sẵn, không phải ngưỡng iMeeting» |
| 29 | Minor | LPH_70, 89, 138 · PH_48, 63, 73, 74, 82, 92, 93, 95, 98 · KM_60, 74, 107, 113, 114, 115, 125, 126 | R-45 | Hành động nằm trong cột Kết quả («đóng form bằng Hủy», «không lưu phiên (Hủy)») | Thêm bước cuối «N. Bấm «Hủy»» và bỏ cụm này khỏi kỳ vọng |
| 30 | Minor | LPH_05, PH_04, KM_04 · LPH_13, LPH_16 · LPH_60, LPH_123, PH_53, KM_50 | R-22 · E-05 | Case dùng kết quả case khác chưa khai Blocked: LPH_05 so với thứ tự của LPH_04; LPH_13 «dùng dữ liệu LPH_12 nếu chạy liền» mâu thuẫn Sau case của LPH_12 (R-34); «Cùng lỗi như LPH_59» khi LPH_59 Blocked phần chữ | Thêm tiên quyết «- Nếu HKG_LPH_04 Failed/Blocked → Blocked» (tương tự PH_03→04, KM_03→04, LPH_59→60/123, PH_52→53, KM_49→50). LPH_13: «tự tạo 11 bản ghi như #9, không dùng lại LPH_12» |
| 31 | Minor | LPH_146, PH_126, KM_130 | R-26 | Tên XSS thiếu `<RUN_ID>` | `QA-AUTOTEST LPH_146 <RUN_ID> <img src=x onerror=document.title='XSS'>` (đổi MÃ cho PH/KM) |
| 32 | Minor | LPH_145, PH_125, KM_129 | AUTHZ | Kỳ vọng «HTTP 401/403» cứng (mẫu đã chốt: 4xx kèm «KHÔNG được 2xx»); PH_125/KM_129 thiếu tiên quyết phiên `thanh_vien` ở trình duyệt 2 và «mở Network, tick Preserve log trước khi tạo» (R-17); «thay token» chưa chỉ lấy ở đâu | Kỳ vọng: «Mã 4xx (kỳ vọng 403), ghi lại mã thực tế; KHÔNG được 2xx; thân phản hồi không chứa SĐT/email (KM_129)». Tiên quyết thêm «- Có phiên `thanh_vien` ở trình duyệt thứ hai» + «- Mở DevTools › Network, tick Preserve log trước bước 1». Bước: «Lấy header Authorization (hoặc cookie phiên) từ một request bất kỳ của trình duyệt thanh_vien, thay vào cURL» |
| 33 | Minor | LPH_112–115, PH_103–105, KM_119–120 · LPH_130, 133, 137, PH_116, PH_120 | D-01 | Case không định tạo/hoặc tự xóa không có nhánh dọn khi hệ lỗi (lỡ tạo bản ghi, xóa không thành) | Nối cuối kỳ vọng: «; nếu vẫn còn dòng «QA-AUTOTEST <MÃ> <RUN_ID>» → Failed + Sau case: xóa dòng đó → tìm lại 0 dòng» |
| 34 | Minor | PH_120, PH_116 | ST | PH_120 thiếu kỳ vọng bước 5 dù spec CHPH_163 có chữ «Xóa các phòng họp vừa chọn thành công»; PH_116 «ghi nguyên văn» thông báo xóa mà không có Q | PH_120 thêm «5. Thông báo «Xóa các phòng họp vừa chọn thành công» (CHPH_163; chữ: xem HKG_PH_45)». PH_116 kỳ vọng 3: «Thông báo xóa thành công — chữ: `[PENDING Q&A Q-HKG-69]` (mở rộng Q-69 sang Phòng họp)» |
| 35 | Minor | LPH_28 | EG | Tên case «không gửi yêu cầu chồng» nhưng kỳ vọng chỉ «ghi số yêu cầu» — không chấm được | Kỳ vọng 2: «Số yêu cầu tải danh sách N ≤ 5 (không nhân bản quá số lần bấm); không yêu cầu nào 4xx/5xx; ghi N vào evidence» |
| 36 | Minor | LPH_54 | CL | Kỳ vọng vừa khẳng định «Loại được lưu» vừa «ghi nhận nếu Enter không lưu», không có Q | Theo khuôn LPH_51: «Loại được lưu (toast, modal đóng) theo checklist 1; Enter không lưu → Failed kèm ảnh» — hoặc PENDING với câu hỏi mới nếu QA không coi checklist 1 là chuẩn |
| 37 | Minor | KM_35, KM_43, KM_90, KM_122 | CL · R-46 | Chữ không có trong Observed của blueprint: placeholder «Nhập họ và tên», «Đơn vị», «Chức vụ», nút «Hôm nay», tiêu đề «Sửa khách mời»; KM_35 không mở droplist Trạng thái để đọc giá trị | Thêm «(chép nguyên văn nếu khác, không chấm Failed phần chữ)» sau từng chữ chưa quan sát; KM_35 thêm bước «Mở droplist Trạng thái» + kỳ vọng «Hoạt động · Không hoạt động; không trùng» |
| 38 | Minor | LPH_106, LPH_110 | CL | LPH_106 «chọn 3 người» không ghi ai; LPH_110 dùng user demo «Quản lý lịch đơn vị Nguyễn Thị Hạnh» (không phải fixture) | LPH_106: «Ô Thư ký chọn `QA-AUTOTEST Thư ký`, `QA-AUTOTEST Hỗ trợ`, `QA-AUTOTEST Thành viên`; bấm x trên thẻ `QA-AUTOTEST Hỗ trợ`». LPH_110: 7 user `QA-AUTOTEST <vai trò>` (D-22) + 3 đơn vị đang có |
| 39 | Minor | LPH_42, PH_32, KM_24 | EP | Kỳ vọng trộn «spec nói X» với PENDING — người chạy không biết chấm theo vế nào | «Chấm theo spec LPH_17 (về danh sách mặc định); lệch → chép nguyên văn, Blocked, gắn Q-HKG-55» (PH_32: CHPH_17 giữ nguyên; KM_24: LPH_9 tìm không dấu, Q-76) |
| 40 | Minor | PH_119 | EG | Case bảo mật SVG nằm trong nhóm `UC-05 Xóa › [ST]` do giữ ID cây | Đổi nhãn nhóm thành `UC-05 Xóa · UC-06 An toàn › [ST/EG]` hoặc ghi chú ở cột Ref «thuộc UC-06, giữ ID theo blueprint» |
| 41 | Minor | PH_118 | DT | Ref CHPH_164 là xóa **nhiều** phòng đã gán; xóa 1 phòng không có chữ riêng trong spec; chữ spec có lỗi «được sử dụng cho, không thể xóa!» | Ref: «CHPH_164 (spec chỉ có cho xóa nhiều)»; kỳ vọng: «Thông báo chặn xóa — chép nguyên văn; spec CHPH_164 «Phòng họp này đang được sử dụng cho, không thể xóa!» có lỗi câu, không chấm Failed phần chữ (R-20)» |
| 42 | Minor | blueprint §3, §4, §5 | — | Con số blueprint lệch bộ sinh (xem «Kiểm số lượng»): 398 → 409; PH «121 = 116 + 5» → «126 = 121 + 5»; KM «124» → «130 = 124 + 6», UC-02 22 → 24, UC-03 66 → 79 | Sửa con số ở blueprint khi QA duyệt (blueprint là cổng — chỉ sửa sau khi QA chọn mục này) |

---

### Thiếu so với blueprint

| Nhánh blueprint | TC sinh ra | Trạng thái |
|---|---|---|
| PH UC-01 › Làm mới «3 case còn lại ← G2» | — | thiếu (#4) |
| PH UC-02 › Droplist «phần cơ chế ← G2» | — | thiếu (#4) |
| PH UC-04 › «F5 ← G2» | — | thiếu (#4) |
| PH UC-05 › «xóa thật/mềm, hai tab cùng xóa ← G2» | — | thiếu (#4) |
| KM UC-04/05 › «Xóa đã chọn nhiều, Hủy, hai tab ← G2» | — | thiếu (#3, #5) |
| G1 (không duyệt) › responsive/trình duyệt/accessibility cho PH, KM | — | thiếu (#6) |
| KM UC-05 › «Xóa khách đang có trong **phiên** / loại phiên» | KM_124 (chỉ loại phiên) | một nửa (#7) |
| KM_97–98 › «hiển thị ở Sửa đúng» | KM_98 thay bằng Esc lịch | lệch (#8) |
| KM_95 › `2009/04/12` · KM_81–88 › `a..b@x.com` · LPH_66 › `undefined` | — | rơi giá trị (#8) |
| LPH_120 › «Sửa đủ trường» | LPH_120 sửa 3 trường | nội dung lệch tên (#17) |
| LPH UC-06 › LPH_102 tự điền đủ thành phần | LPH_139 (3/5 vai) | một phần (#16) |
| Các nhánh còn lại LPH UC-01…08, PH, KM | khớp ID cây | khớp |

### TC phát sinh nên thêm (chưa thêm — ngoài blueprint đã duyệt, QA quyết riêng, không gộp «tất cả»)

| # | Mức | Đề xuất | Lý do |
|---|---|---|---|
| 43 | Major | Ô tìm kiếm nhập thẻ HTML/script `</table><b>QA</b>` ở cả 3 màn (LPH, PH, KM) → gửi được, không lỗi, không thực thi; từ khóa hiện lại dạng chữ | Spec LPH_16 / BR16 «HTML», PH-BR12 «HTML», checklist 2.6 + mục 20 #3 (✅ ĐÃ CHỐT). Blueprint bỏ sót, không case nào phủ |
| 44 | Major | SĐT `1e10` (ký hiệu khoa học) → báo lỗi, không lưu thành số | Quy tắc team learnings 2026-08-27 (số 0 đầu · âm · thập phân · `1e10` — bất biến chấm ngay). Bộ có 3/4 |
| 45 | Minor | Vĩ độ `-90.0000001` (ngay dưới biên dưới) | R-11: case vi phạm phải nằm ngay sau biên; Kinh độ có `-180.0000001`, Vĩ độ chỉ có `-91` (xa biên) |
| 46 | Major | Sơ đồ SVG 40–50MB (upload trực tiếp và từ thư viện) → không treo/giật màn | Lỗi đã xảy ra thật: CHPH_86/87 **fail** «Giật lag màn hình khi upload SVG 40–50MB» (#4389). Learnings: lỗi thật là case bắt buộc. Chưa có file → Blocked |
| 47 | Major | Kinh/Vĩ độ trùng phòng khác → cho phép (CHPH_62/71); khoảng trắng đầu/cuối và toàn khoảng trắng → tự bỏ (CHPH_58/59/67/68); dán (CHPH_63/72) | PH-BR06 «được trùng» và spec trim không có case |
| 48 | Major | Sơ đồ trùng ảnh đã upload → cho phép (CHPH_80/88); chọn nhiều ảnh kèm thư mục → bỏ thư mục (CHPH_81/89); chọn từ thư viện ảnh > 50MB / 0 byte (CHPH_85, 90) | PH-BR07/BR08 liệt kê nhưng cây không có nhánh |
| 49 | Minor | Loại «Không hoạt động» không có trong ô Loại khi **chỉnh sửa** phiên | Spec LPH_46 «thêm mới/chỉnh sửa phiên»; LPH_138 chỉ phủ thêm mới |
| 50 | Major | KM: lọc theo cột trên lưới khách mời — có hay không (ghi nhận, câu hỏi mới) | KM-BR04 / Note demo «Thêm tìm kiếm theo filter cột trên danh sách khách mời»; blueprint chỉ phủ Tìm kiếm nâng cao |
| 51 | Major | Phiên đã nhập tay Địa điểm/thành phần, rồi chọn loại có mặc định → ưu tiên thông tin của loại | Spec LPH_103 «Ưu tiên cho thông tin mặc định của loại phiên họp vừa thêm»; LPH_140 chỉ phủ đổi loại A→B |
| 52 | Minor | Popup xem loại phiên (vai chỉ xem): nút Đóng · X · F5 | Spec LPH_92–94; PENDING Q-HKG-54 như LPH_149 |

### Chỗ hở còn treo

- Sổ gốc `pending/` chưa có Q-HKG-51…84 (#2) — phải lấp trước khi xuất, nếu không mọi PENDING mất truy vết.
- Phạm vi Q-HKG-51 nên mở rộng sang chữ toast/popup/trùng tên (#13); Q-68, Q-71, Q-60, Q-55, Q-69 cần thêm vế (#23, #34).
- Câu hỏi mới cần mã kế tiếp (không dùng lại 66): emoji/xuống dòng ở tên (#24), Enter lưu form (#36, nếu QA không coi checklist 1 là chuẩn), lọc theo cột KM (#50).
- Cách hiểu «G2 không duyệt»: Jordan coi là «mọi cơ chế lưới/form/popup chạy đủ ở từng màn» → #4, #5. Nếu QA chỉ muốn giữ các ID đã có trong cây thì #4/#5 hạ thành ghi chú.
- Fixture thiếu: WEBP, GIF (#19), ảnh 50MB / 50MB+1B (PH_96/97 đã Blocked), SVG 40–50MB (#46). Đề xuất bổ sung vào `shared/upload-fixtures/gen-upload-testdata.js` + `limits.json` (D-03), không tạo bản sao trong dự án.
- `shared/upload-fixtures/README.md` ghi «dùng cho Portal, Lumina, MTTQ» — HKG đang dùng; nên thêm HKG vào danh sách dự án dùng.
- Phòng demo «Phòng 101/202» dùng ở nhiều case không phải fixture đăng ký (#18) — hoặc dựng QA-AUTOTEST trong case, hoặc đăng ký đủ 4 mục D-01 ở README §7.
- Blueprint cần sửa con số (#42) — chỉ làm sau khi QA chọn.
- Sau khi bổ sung case (#3–#8, #43+): nối cuối theo `bo-sung` (K-06), không đánh lại ID 01…153/126/130; chạy guard ID liên tục, tên không trùng, không mở lại nhóm.

### Ghi chú đã kiểm, không thành lỗi

- Tiếng Việt có dấu đầy đủ trong mọi case và comment mã nguồn; chuỗi không dấu chỉ là dữ liệu thăm dò (`xyz123khongtontai`, `MoTaRieng31`, phím Telex) — đúng mục đích.
- D-04: chỉ dùng alias (`admin_A`, `thanh_vien`, `quan_ly`), email `example.com`; không có mật khẩu/secret.
- R-43: mọi case XSS/SQLi/DevTools/cURL trái quyền có tiên quyết lane security.
- R-38: case luồng/logic đều tạo bản ghi QA-AUTOTEST trong case (ngoại trừ phòng demo ở #18).
- Fixture đã kiểm có trong manifest: `valid_jpg_500KB.jpg`, `valid_png_500KB.png`, `valid_pdf_100KB.pdf`, `filenameedge_ext_hoa_anh.JPG`, `invalid_exe_10KB.exe`, `mismatch_pe_content_as_jpg.jpg`, `empty_png_0B.png`, `security_svg_co_script.svg`, `boundary_jpg_IMG5MB_MAX_plus_1B.jpg`. User fixture `QA-AUTOTEST Chủ trì/Thư ký/Thành viên/Hỗ trợ` có trong `seed-users-imeeting.js` (D-22).
- Happy path: LPH và PH đủ cho mọi UC; KM thiếu xóa hàng loạt (#3).
- Ma trận control: mỗi control có case mặc định và hợp lệ điển hình như blueprint; riêng droplist Trạng thái trong Tìm kiếm nâng cao KM chưa đọc giá trị (#37).
- Tỉ lệ negative/validation/error/permission ≈ 35% — trong khoảng 30–40%.
- Không flag lại mục «QA giữ nguyên» trong learnings (case nhiều giá trị sai đọc tuần tự như PH_76/84; expected «như mong đợi» có bối cảnh).


---

## testcases/imeeting/JORDAN-REVIEW_wave4_20261008.md

## Jordan review — wave 4 (Tài liệu) · 2026-10-08

> `gen-testcase` mode manual · Phase 5 → **🚪 Phase 6 (cổng cứng H-01): chưa sửa gì, chờ QA chọn.**
> 5 lượt Jordan độc lập, mỗi sheet một lượt context sạch, chỉ đọc.
> Máy kiểm trước review (`tc-data/w4-check.js`): 549/549 ID khớp plan, đúng thứ tự, mọi kỳ vọng trỏ đúng bước, mọi case có bước dọn.
> Đã đối chiếu tay #65 (TLP-#1): `survey-wave4.js:178` xác nhận API xác thực bằng header `Authorization: Bearer`.
> Mã gốc trong ngoặc, vd `(TLT-#1)`.

### Tổng

| Sheet | TC | Điểm | 🔴 | 🟡 | 🟢 | Số toàn cục |
|---|---|---|---|---|---|---|
| Tài liệu phiên - Chủ đề, duyệt (TLC) | 97 | 6.5/10 | 2 | 8 | 9 | #1–#19 |
| Tài liệu phiên - Tệp, nhóm (TLT) | 102 | 7/10 | 1 | 8 | 9 | #20–#37 |
| Quản trị phiên (QTP) | 100 | 6/10 | 2 | 12 | 13 | #38–#64 |
| Trong phiên - Tài liệu (TLP) | 137 | 7/10 | 1 | 14 | 11 | #65–#90 |
| Ghi chú & Tài liệu cá nhân (GCN) | 113 | 6/10 | 2 | 15 | 10 | #91–#117 |
| **Tổng** | **549** | | **8** | **57** | **52** | **117** |

### Mục trùng giữa các sheet — một lần sửa phủ nhiều số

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

### Danh sách phát hiện

#### Tài liệu phiên - Chủ đề, duyệt (HKG_TLC_)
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

#### Tài liệu phiên - Tệp, nhóm (HKG_TLT_)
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

#### Quản trị phiên (HKG_QTP_)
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

#### Trong phiên - Tài liệu (HKG_TLP_)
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

#### Ghi chú & Tài liệu cá nhân (HKG_GCN_)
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

### Thiếu so với blueprint

- TLC_08 thiếu vế form Tạo mới (#8); TLC_61 vế người chuẩn bị mặc định chưa đo thật (#4); luật R3/R4 chỉ chạy qua nguoi_duyet_tl (#5).
- TLT_79 thiếu vế toàn khoảng trắng (#23).
- QTP_62 thiếu «Từ chối tất cả» (#47); QTP_10 không đo được ở phiên Hoàn thành (#48).
- TLP: bảng happy path «Màn chờ × Đang diễn ra» 0 TC (#70); TLP_33 thiếu đường duyệt panel (#71); TLP_36 thiếu vế trong phòng (#77); 5 ô Mặc định (#79).
- GCN_09, GCN_101 thiếu một vế (#111). Blueprint tự mâu thuẫn: §7 xếp «Comment / chỉnh sửa PDF» ngoài phạm vi nhưng UC-08 (GCN_96–106) đang phủ — **QA chốt và sửa §7**.

### TC phát sinh đề xuất (nối cuối theo R-64 — chỉ thêm khi QA chọn)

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

### 🚪 Cổng Phase 6 — **QA (Trang) đã chốt 2026-10-08**

- Sửa **tất cả #1–#117** · thêm **cả 28 TC phát sinh** (nối cuối, R-64) · **bỏ `LANE_SEC`** ở TLT_11, QTP_100, TLP_74, TLP_75, GCN_14 · **#99: GCN_16 giữ Blocked** (GCN_116 chỉ ghi nhận số đo) · #115 chưa tách (chờ Q-HKG-157).
- Kết quả: `w4-check.js` ✓ TLC 102 · TLT 107 · QTP 106 · TLP 144 · GCN 118 = **577 TC** · blueprint render lại · `testcase_HKG.xlsx` thêm 5 sheet · `charters_wave4_20261008.md` · `questions_wave4_20261008.md` · `pending/` Q-HKG-129…166 · learnings R-70…R-75.

### Phát hiện thêm lúc sửa — **QA chọn sửa 2026-10-08** («sửa đi»)

Đã sửa: #118 QTP_22 đổi `_` → `T_1` (+ lá plan) · #119 `PDF()` trong `tlp-a.js` chọn file mẫu theo đuôi (TLP_117 giờ dùng `valid_doc_50KB.doc`) · #120 GCN_116 dùng `UP-BND-08` · #121 README `shared/upload-fixtures` 17 file `valid/`, tổng 118. #122 là việc QA soát — bảng priority 28 case mới ở cuối file.

| # | Chỗ | Vấn đề | Đề xuất |
|---|---|---|---|
| #118 | HKG_QTP_22 | Từ khóa `_` kỳ vọng 0 dòng, nhưng mọi tên tài liệu trong nhóm `QTP_UI` đều chứa `_` (giống #1) → Failed oan | Đổi kỳ vọng: «chỉ ra dòng thực sự chứa `_`, không ra toàn bộ như ký tự đại diện», hoặc đặt tên không có `_` |
| #119 | `CT_TL` trong `tlp-a.js` | Mọi file tải lên đều lấy nội dung PDF mẫu, nên case cần `X.docx` thực chất tải PDF đổi tên. Nhóm `TLP_XEM` đã sửa riêng | Cho `CT_TL` nhận đường file mẫu theo đuôi |
| #120 | HKG_GCN_116 | Kho đã có sẵn file đúng 52.428.800 B (`UP-BND-08`), case vẫn sinh file lúc chạy | Dùng lại fixture `UP-BND-08` |
| #121 | `shared/upload-fixtures/README` | Vẫn ghi `valid/` 16 file; đã thêm `valid_pdf_2trang.pdf` (UP-VAL-17) | Sửa thành 17 |
| #122 | Priority 28 TC phát sinh | Bảng đề xuất chỉ ghi priority cho vài case; phần còn lại subagent tự gán (theo lá gốc khi tách) | QA soát cột priority các ID mới |

#### Priority 28 case phát sinh — chờ QA soát (#122)

| P0 | P1 | P2 | P3 |
|---|---|---|---|
| TLT_103, GCN_114, GCN_117 | TLC_99, TLC_102, TLT_106, QTP_105, TLP_138, TLP_141, GCN_115 | TLC_98, TLC_100, TLT_104, TLT_105, TLT_107, QTP_102, QTP_103, QTP_104, QTP_106, TLP_139, TLP_140, TLP_142, TLP_143, TLP_144, GCN_116, GCN_118 | TLC_101, QTP_101 |


---

## testcases/imeeting/JORDAN-REVIEW_wave5_20261008.md

## Jordan review — wave 5 (Phiếu) · 2026-10-08

> `gen-testcase` mode manual · Phase 5 → **🚪 Phase 6 (cổng cứng H-01): chưa sửa gì, chờ QA chọn.**
> 4 lượt Jordan độc lập, mỗi sheet một lượt context sạch, chỉ đọc.
> Máy kiểm trước review (`tc-data/w5-check.js`): 342/342 ID khớp plan, đúng thứ tự, mọi kỳ vọng trỏ đúng bước, mọi case có bước dọn.
> Mã gốc trong ngoặc, vd `(PLQ-#1)`. Số toàn cục: MP #1–20 · PLQ #21–50 · PLB #51–72 · PLP #73–96.

### Tổng

| Sheet | TC | Điểm | 🔴 | 🟡 | 🟢 | Số toàn cục |
|---|---|---|---|---|---|---|
| Mẫu phiếu (MP) | 85 | 7/10 | 0 | 9 | 11 | #1–#20 |
| Phiếu - Danh sách & form (PLQ) | 120 | 6/10 | 1 | 16 | 13 | #21–#50 |
| Phiếu - Biểu quyết & kết quả (PLB) | 76 | 6/10 | 1 | 12 | 9 | #51–#72 |
| Phiếu trong phiên (PLP) | 61 | 6/10 | 2 | 12 | 10 | #73–#96 |
| **Tổng** | **342** | | **4** | **49** | **43** | **96** |

TC phát sinh (ngoài blueprint, QA quyết riêng, **không** gộp vào «tất cả»): #17–20, #48–50, #70–72, #93–96.

### Mục trùng giữa các sheet — một lần sửa phủ nhiều số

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

### Danh sách phát hiện

#### Mẫu phiếu (HKG_MP_)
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

#### Phiếu - Danh sách & form (HKG_PLQ_)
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

#### Phiếu - Biểu quyết & kết quả (HKG_PLB_)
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

#### Phiếu trong phiên (HKG_PLP_)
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

### Thiếu so với blueprint

Không sheet nào thiếu lá: 342/342 khớp plan. Thiếu vế trong case đã có: #12 (MP_26), #34 (PLQ_35), #45 (PLQ_04), #46 (PLQ_09).


---

## testcases/imeeting/blueprint_DonVi_NhomTongHop_gap_20261127.md

## Blueprint gia tăng — Gap checklist ĐV/Nhóm (D-105b)

> `gen-testcase` mode **manual** · Morgan · 2026-11-27  
> QA Phuong: **«gen luôn»** — duyệt gen gap từ CASE-LIST (không chờ vòng blueprint riêng).  
> Rule: `decisions.md` **D-105** + **D-105b**.  
> Không regenerate sheet Đơn vị / Nhóm tổng hợp — chỉ **gia tăng** sheet `Mời ĐV-Nhóm`.

### 0. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Gap G1–G16 (CASE-LIST 26/11) → `HKG_MOI_30…56` | CRUD ĐV/NTG đã có (`DV_*`, `NTG_*`) |
| Ma trận §I.5 + một bản ghi + vòng đời nguồn | Gen lại MOI_01…29 |
| Fixture A–E trong tiên quyết case | Seed DB cố định ngoài `QA-AUTOTEST` |

### 1. Cây scope (ASCII)

```
Mời ĐV-Nhóm (gia tăng)
├─ UC-07 Ma trận nguồn ĐV×Nhóm [DT] ........ MOI_30…33  P0
├─ UC-08 Một bản ghi · hiển thị nguồn [EP] . MOI_34…37  P0
├─ UC-09 Vòng đời phân công / nguồn [ST] ... MOI_38…43  P1
├─ UC-10 Trưởng vs Nhóm · membership [EP] .. MOI_44…48  P1
└─ UC-11 TB đổi/hủy · biên bản · toàn vẹn .. MOI_49…56  P2
```

### 2. Checklist control

Không mở control CRUD mới. Giữ workflow mời → TB → phân công → attribution đã có ở blueprint D-105.  
MOI_46 (thêm TV sau mời): **ghi nhận** nếu spec chưa chốt nhánh (K-01).

### 3. Output

- `tc-data/moi-b.js` → nối sheet `Mời ĐV-Nhóm` trong `testcase_HKG.xlsx`
- Jordan review: `JORDAN-REVIEW_DonVi_NhomTongHop_gap_20261127.md`


---

## testcases/imeeting/blueprint_bo-sung-rule_20261014.md

## Blueprint bổ sung sau khi chốt rule — HKG iMeeting

Ngày 2026-10-14 · mode manual · phạm vi **sửa gia tăng case hiện có**, giữ nguyên ID và cột kết quả chạy.

### Nguồn và giới hạn

- Bộ đang dùng: `../testcase_HKG.xlsx` (2.939 case, 28 sheet chức năng).
- Quyết định đã chốt: `../../decisions.md` D-31, D-33, D-36, D-38, D-39; câu còn mở trong `../../pending/README.md` chỉ có Q-HKG-10.
- Các case `Blocked` cũ **không tự đổi thành Passed/Failed** khi rule được chốt. Chỉ cập nhật điều kiện và kỳ vọng; trạng thái cũ là lịch sử đo cũ, phải chạy lại mới có kết quả mới.
- Không sinh ID trùng cho hành vi đã có testcase. Chưa xét các `Blocked` do tài khoản, dữ liệu, dụng cụ, môi trường hoặc tính năng chưa hoạt động.

### Cây phạm vi

```text
HKG — bổ sung rule đã chốt                           ID mới dự kiến: 0
│
├─ UC-01  Rule đã chốt cho case trước đây Blocked(SPEC)  20 ID hiện có
│  ├─ Loại phiên họp: LPH_101/103/109/143/144           5
│  ├─ Phòng họp: PH_123/124                              2
│  └─ Khách mời: KM_15/16/33/34/42/55/64/89/106/115/118/120/128  13
│      Kỳ vọng trong Excel đã được cập nhật bởi quy-chuan.js.
│      Việc còn lại: rà soát câu chữ «ghi nhận» và chạy lại từng ID khi site mở.
│
├─ UC-02  D-38 · Q-HKG-108 — danh sách có thể ủy quyền  70 ID có tham chiếu
│  ├─ [DT] Cùng đơn vị × chưa được mời → hiện            UQ_03 và các case phụ thuộc
│  ├─ [DT] Đã được mời → không hiện                       UQ_04 đổi kỳ vọng
│  ├─ [CL] Mở danh sách / đếm / tìm / chọn                UQ_02, các case dùng PRE_UQ
│  └─ ⚠ Danh sách ĐƠN VỊ ở UQ_05: D-38 nói «tài khoản cùng đơn vị
│     chưa được mời», chưa đủ căn cứ để kết luận đơn vị nào hiện.
│
└─ UC-03  D-39 · Q-HKG-182 — phiếu và trạng thái phiên  28 ID có tham chiếu
   ├─ [ST] Công bố → được chạy phiếu                    PLP_37 và case dùng PRE_37
   ├─ [ST] Kết thúc phiên → phiếu tiếp tục chạy          PLP_56/58
   ├─ [DT] Hủy phiên có phiếu đang chạy → cảnh báo 2 hướng PLP_57
   └─ ⚠ Chạy phiếu của ND1 khi ND1 chưa bắt đầu: D-39 chỉ chốt
      trạng thái PHIÊN, chưa chốt trạng thái NỘI DUNG; giữ ghi nhận.
```

### Ma trận phủ phần thay đổi

| Rule | Positive | Negative/đối chứng | Ghi nhận, không chấm | ID mới |
|---|---|---|---|---:|
| D-31/D-36 đã áp lên Blocked(SPEC) | LPH_101; KM_15/16/34/42/64/120 | LPH_109/143; PH_123; KM_128 | LPH_103/144; PH_124; KM_33/55/89/106/115/118 | 0 |
| D-38 danh sách ủy quyền | UQ_03: người cùng đơn vị chưa được mời có mặt | UQ_04: người đã được mời vắng mặt | UQ_05: dòng đơn vị cần làm rõ | 0 |
| D-39 phiếu trong phiên | PLP_37: phiên Công bố chạy được; PLP_56/58: phiếu tiếp tục | PLP_57: cảnh báo khi hủy, 2 hướng xử lý | PLP_43: ND1 chưa bắt đầu | 0 |

### Phân tích ảnh hưởng và cách sửa sau cổng QA

1. **UC-01:** giữ 20 ID và `Blocked` lịch sử. Chuẩn hóa tên/expected chỉ khi còn câu «chờ Q đã đóng» làm người chạy hiểu sai. Trường không có ngưỡng (KM_33/89/106/115) chỉ ghi số đo; không tạo ngưỡng mới. `KM_55` họ tên toàn số cũng chỉ ghi nhận theo D-31 R-6.
2. **UC-02:** đưa D-38 vào `tc-data/quy-chuan.js`; sửa nguồn `uq.js`, `_w3.js` và case phụ thuộc. `UQ_04` đổi từ mong đợi «người cũng được mời xuất hiện» sang «không xuất hiện»; `UQ_03` giữ đối chứng dương. Không tự chấm `UQ_05` về đơn vị cho tới khi có câu trả lời.
3. **UC-03:** D-39 đã có trong `quy-chuan.js` nhưng `plp-chung.js` còn nói «chờ Q-HKG-182». Thay tiên quyết này; rà `plp-b.js` cho PLP_37/56/57/58. Không biến Q về trạng thái ND1 thành kết luận của D-39.
4. Chỉ sửa ô A–J của ID bị ảnh hưởng trong workbook, giữ nguyên cột K/L và sheet Report. Không chạy lại script xuất toàn bộ workbook (`K-06`). Sau sửa, chạy review Jordan; nếu Jordan có phát hiện thì đánh số và chờ QA chọn trước khi sửa thêm (`H-01`).

### Chỗ cần QA chốt ở blueprint này

1. `UQ_05`: danh sách «có thể ủy quyền» có cho chọn **đơn vị** không, và nếu có thì điều kiện đơn vị hợp lệ là gì? D-38 hiện chỉ chốt **tài khoản**.
2. Chấp nhận giữ `UQ_05` ở dạng ghi nhận/Blocked theo rule đơn vị, để các case cá nhân và phiếu được cập nhật trước?

**Cổng K-05:** chưa chỉnh testcase/workbook trong blueprint này. QA duyệt phạm vi rồi mới sửa các ID nêu trên.

### Phụ lục QA sau review (2026-10-14)

- QA duyệt blueprint ban đầu bằng «ok». Review độc lập H-01 có 4 phát hiện; QA chọn «tất cả trừ UQ_76».
- D-39 ghi rõ phiên Công bố được chạy phiếu kể cả nội dung chưa diễn ra: `PLP_43` và `PLP_64` phải chấm theo rule.
- Tách hướng 2 của popup Hủy phiên thành **ID mới `HKG_PLP_57b`** với phiên/phiếu riêng; `PLP_57` chỉ đo hướng 1. Tổng ID mới trong delta: **1**.
- `PLP_56` kiểm phiếu tiếp tục sau Hủy; sau Xóa chỉ ghi nhận vì D-39 không chốt tác động của Xóa.
- QA tiếp tục duyệt sửa `UQ_76` thành đối chứng âm: người khác đơn vị không được chọn; đồng thời xác nhận không tự ủy quyền, người đã được mời dù chưa xác nhận cũng không nhận ủy quyền. Do đó sửa gia tăng cả `UQ_26`, `UQ_27`, `UQ_29` đang giữ kỳ vọng cũ trái D-38.
- QA duyệt phát hiện review #5: ở `PLP_56`, bước chỉ đọc trạng thái sau Hủy chấm «Đang biểu quyết»; không khẳng định đã đo khả năng gửi biểu quyết.
- QA duyệt phát hiện review #7: `UQ_76` Failed nếu tài khoản khác đơn vị xuất hiện, kể cả dòng bị vô hiệu hóa.
- QA duyệt phát hiện review #6: `UQ_26` (phiên HT), `UQ_27` (trước và sau xác nhận), `UQ_29` thêm đối chứng dương `nguoi_uy_quyen` có mặt; nếu đối chứng không hiện thì Blocked, không chấm vế âm.


---

## testcases/imeeting/charters_DonVi_NhomTongHop_20261126.md

## Charter ET — Đơn vị · Nhóm tổng hợp · Mời ĐV-Nhóm (2026-11-26)

Jordan #12 · sau QA chọn «tất cả».

### ET-DV-01 · Khám phá màn Đơn vị (15–20′)
- **Mục tiêu:** Xác nhận 4 tab, trưởng ở Cấu hình, thêm thành viên, Sắp xếp.
- **Không làm:** Xóa đơn vị dùng chung / đổi trưởng fixture READY-KEEP.
- **Ghi:** LESSONS vào CASE-LIST nếu thấy control mới.

### ET-NTG-01 · Khám phá Nhóm tổng hợp (15′)
- **Mục tiêu:** Lọc Mã/Tên/Thành phần, mã tự sinh, Thêm thành viên, counter mô tả 1000.
- **Dọn:** mọi `QA-AUTOTEST NTG-*` tạo trong phiên.

### ET-MOI-01 · Mời ĐV vs Nhóm trên form phiên (20–25′)
- **Mục tiêu:** So control dropdown; TB trưởng vs subset nhóm; deep-link người chưa cử.
- **Tiên quyết:** D-105; không chạy lane security trừ khi được gọi tên.


---

## testcases/imeeting/charters_wave4_20261008.md

## Charter Exploratory — wave 4 (Tài liệu: Chủ đề & duyệt · Tệp & nhóm · Quản trị phiên · Trong phiên · Ghi chú & Tài liệu cá nhân)

> Lấy từ blueprint wave 4 §12 (`blueprint_wave4_TaiLieu_20261007.md`), khảo sát UI 2026-10-08 (`results/survey-wave4-2026-10-08T04-29-23/BAO-CAO-KHAO-SAT.md`) và review Jordan W4 (`JORDAN-REVIEW_wave4_20261008.md`), viết theo định dạng SBTM (`techniques.md`). Dữ liệu tạo mới mang tiền tố `QA-AUTOTEST ET-W4-<mã> <RUN_ID>` (hậu tố, nếu có, đứng sau `<RUN_ID>` — R-54) và phải dọn hết khi kết thúc phiên (D-01/D-02): phiên theo `SC` / `SC3_CHAY`, **Tài liệu cá nhân và Thư viện cá nhân theo `DON_CN` / `DON_TV`** (`tc-data/_w4.js`) — không mất theo phiên; còn sót → `CLEANUP_FAILED`, không xóa phiên trước khi báo QA.
>
> Tài khoản dùng alias (D-04). Biết trước khi chạy: **tài liệu tải ở form phiên Công bố mất sau Lưu** (FAIL tiềm năng, chưa log bug — đừng tính là phát hiện mới); **L-01** Duyệt / Từ chối không tác dụng; **L-02** Bắt đầu phiên không chạy nên `thanh_vien` chưa vào được phòng — charter cần phòng họp dùng `chu_tri` trên phiên Công bố. API xác thực bằng header `Authorization: Bearer`.

### ET-W4-TLC · Tab Tài liệu form phiên — chủ đề, người duyệt, chuẩn bị, truy cập, công tắc · 30 phút
- **Khám phá:** tab «Tài liệu» của form «Thêm mới / Cập nhật phiên họp»: «Thêm chủ đề» (tên mặc định «Chủ đề chưa đặt tên»), «Tự động duyệt», «Người duyệt tài liệu của chủ đề», «Cá nhân/ Đơn vị chuẩn bị», «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu», «Đồng bộ từ phiên họp»
- **Bằng cách:** `admin_A` dựng phiên `QA-AUTOTEST ET-W4-TLC <RUN_ID>` → bật / tắt Tự động duyệt và Đồng bộ theo nhiều thứ tự, chuyển tab giữa chừng rồi quay lại → Lưu, mở lại so sánh → đổi người duyệt sau khi đã có tài liệu Chờ duyệt (ý tưởng phát sinh lúc sinh case, chưa thành TC) → hai chủ đề cùng tên mặc định
- **Để phát hiện:** tài liệu «lọt» trạng thái, người truy cập không đồng bộ, dữ liệu mất khi chuyển tab / mở lại, nhãn lệch spec, chủ đề trùng tên lưu được
- **Không đụng:** duyệt thật ở panel (thuộc ET-W4-QTP), lane security

### ET-W4-TLT · Upload, nhóm, hạn truy cập trong form phiên · 30 phút
- **Khám phá:** popup «Thêm tài liệu» (vùng kéo thả, «Chọn từ thư viện tài liệu», khối «File chờ xác nhận»), popup «Nhóm tài liệu», nút hàng «Đổi tên · Xem file · Thêm hành động», «Hạn truy cập»
- **Bằng cách:** kéo thả file từ hệ điều hành, upload khi đang đổi chủ đề, Đóng form khi đã gắn file (ý tưởng phát sinh), đổi Hạn truy cập sau Công bố; DevTools Network (R-17) xem `POST /api/FileTopics/uploadAttachmentBlob` và `PUT /api/meeting-config/<id>` để tìm vì sao file mất sau Lưu (đối chiếu Bản nháp với Công bố); thử polyglot JPG và file nội dung HTML mang đuôi `.pdf` (ý tưởng phát sinh, dữ liệu thăm dò K-02)
- **Để phát hiện:** 5xx / stack trace khi file bị chặn, nút bị overlay che, file mồ côi trong thư viện sau khi xóa, body `PUT` thiếu danh sách file, file độc hại lọt qua kiểm đuôi
- **Không đụng:** file > 100MB lên server dùng chung, comment PDF, lane security (polyglot chỉ quan sát nhận / chặn ở UI)

### ET-W4-QTP · Panel Quản trị (3 tab) — vòng duyệt và bộ đếm · 60 phút
- **Khám phá:** panel Quản trị `/admin/meetings?administrationMeetingId=…` của `chu_tri` trên `QA-AUTOTEST ET-W4-QTP <RUN_ID>`: tab Tài liệu (thanh công cụ «Duyệt · Từ chối», «Lọc theo thành phần chuẩn bị», bộ đếm), tab Thành phần (bộ đếm «Tham gia / Vắng mặt / Chưa phản hồi»), tab Phiếu
- **Bằng cách:** đổi vai trò liên tục khi tài liệu đi qua Chờ duyệt → Đã duyệt / Bị từ chối → duyệt lại / xóa; mở song song panel và màn chờ / phòng của người khác; lọc + tìm rồi duyệt hàng loạt trên tập đang lọc; thử gửi duyệt từ «Tài liệu cá nhân» rồi soi panel (ý tưởng phát sinh)
- **Để phát hiện:** bộ đếm lệch số dòng, dòng ma (L-01), duyệt hàng loạt ăn dòng bị lọc ẩn, tài liệu Chờ duyệt / Bị từ chối lộ ra người dự, panel thiếu ô tìm theo tiêu đề (ghi lại để hỏi BA)
- **Không đụng:** tab Phiếu (wave 5), Bắt đầu / Kết thúc phiên, fixture `QA-AUTOTEST-FIX-QC*`

### ET-W4-TLP · Panel Tài liệu trong phòng + mục tài liệu ở màn chờ · 45 phút
- **Khám phá:** panel Tài liệu trong phòng (tab «Phiên họp / Cá nhân», «Thêm chủ đề», «Thêm hành động») và mục «Tài liệu phiên họp» ở màn chờ
- **Bằng cách:** `chu_tri` vào phòng khi phiên còn Công bố (Observed) cùng `thanh_vien` ở màn chờ; đổi trạng thái tài liệu khi bên kia đang mở panel; trình xem X / Esc / bấm ngoài / < >; đổi kích thước cửa sổ khi panel mở; nếu L-02 đã được sửa thì lặp lại với `thanh_vien` trong phòng
- **Để phát hiện:** panel không làm mới, trình xem treo, control bị overlay che, chữ khác report, tài liệu chưa duyệt lộ ra người xem
- **Không đụng:** lane security, tải nặng

### ET-W4-GCN · Tài liệu cá nhân, Ghi chú trong phòng và màn chờ · 45 phút
- **Khám phá:** Tài liệu cá nhân (màn chờ «Tài liệu cá nhân», trong phòng tab «Cá nhân»), panel Ghi chú («Gửi ghi chú»)
- **Bằng cách:** tìm lối vào Tài liệu cá nhân thật ở `thanh_vien` (Q-HKG-165); mở 2 tab cùng phòng rồi sửa ghi chú ở một tab; chú thích PDF rồi xóa tài liệu gốc; tìm với từ khóa «CNx» (ý tưởng phát sinh); tạo nhóm «Nhóm tài liệu mới» rồi kiểm có dọn được theo tên thật không
- **Để phát hiện:** ghi chú lệch giữa hai tab, ghi chú mồ côi, tài liệu cá nhân lệch trạng thái với phiên, nhóm không tiền tố không dọn được
- **Không đụng:** lane security, dữ liệu không có tiền tố `QA-AUTOTEST`

---

### Phiếu phiên (điền khi chạy)

| Charter | Ngày | Tester | Thời lượng thực tế | Đã làm | Phát hiện (bug / câu hỏi) | Dữ liệu đã dọn |
|---|---|---|---|---|---|---|
| ET-W4-TLC | | | | | | |
| ET-W4-TLT | | | | | | |
| ET-W4-QTP | | | | | | |
| ET-W4-TLP | | | | | | |
| ET-W4-GCN | | | | | | |

Mỗi charter: dọn phiên, Tài liệu cá nhân và file thư viện ngay sau session (D-01, D-02); phát hiện mới ghi thành TC đề xuất vào CASE-LIST + LESSONS.


---

## testcases/imeeting/charters_wave5_20261008.md

## Charter Exploratory — wave 5 (Phiếu: Mẫu phiếu · Phiếu - Danh sách & form · Phiếu - Biểu quyết & kết quả · Phiếu trong phiên)

> Lấy từ blueprint wave 5 §12 (`blueprint_wave5_Phieu_20261008.md`), khảo sát UI 2026-10-08 (`results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md`, gồm §1.6 bổ sung từ `RESULT.json`) và review Jordan W5 (`JORDAN-REVIEW_wave5_20261008.md`), viết theo định dạng SBTM (`techniques.md`). Dữ liệu tạo mới mang tiền tố `QA-AUTOTEST ET-W5-<mã> <RUN_ID>` (hậu tố, nếu có, đứng sau `<RUN_ID>` — R-54) và phải dọn hết khi kết thúc session (D-01/D-02): mẫu phiếu theo `DON_MP`, phiếu độc lập theo `DON_PL`, phiếu gắn phiên theo `DON_PL_PHIEN` (dọn phiếu → xóa phiên → quay lại xóa phiếu vừa về «Độc lập»), tệp đính kèm theo `DON_TEP` (có thể đã lên Thư viện cá nhân — R-74) (`tc-data/_w5.js`). Còn sót → `CLEANUP_FAILED`, báo QA.
>
> Tài khoản dùng alias (D-04). Biết trước khi chạy — **đừng tính là phát hiện mới**: toast Công bố sai chính tả «Công bố kết của của…» (chấm ở HKG_PLB_58, D-29); nút «Công bố» hiện ngay khi phiếu Đang biểu quyết ở panel (ứng viên bug, HKG_PLP_42); Chạy / Kết thúc / Công bố không có hộp xác nhận (Q-HKG-185); chưa xác nhận tham gia thì nút bị ẩn chứ không cảnh báo (Q-HKG-184); **L-02** Bắt đầu phiên không chạy. Mở F12 › Network, tick «Preserve log» **trước** thao tác (R-17); phát lại request bằng «Copy as fetch» (R-72); API xác thực bằng header `Authorization: Bearer`.

### ET-W5-MP · Form mẫu phiếu, loại vấn đề, nhân bản · 30 phút
- **Khám phá:** màn `/admin/votings`: modal «Tạo mới mẫu phiếu biểu quyết», loại vấn đề «Biểu quyết» / «Chọn 1 phương án» / «Chọn nhiều phương án», nút nhân bản / xóa vấn đề, «Thêm phương án», phân trang lưới
- **Bằng cách:** `admin_A` tạo `QA-AUTOTEST ET-W5-MP <RUN_ID>` → đổi loại vấn đề qua lại nhiều lần khi đã nhập phương án → nhân bản vấn đề rồi sửa bản gốc / bản sao → mở form phiếu ở tab khác chọn mẫu này, quay lại sửa mẫu rồi xem form phiếu → Sao chép mẫu cùng tiêu đề (toast trùng tiêu đề ở luồng Sao chép chưa có căn cứ khảo sát — ý tưởng phát sinh)
- **Để phát hiện:** phương án mất / lặp khi đổi loại, bản sao dính bản gốc, form phiếu giữ nội dung mẫu cũ, phân trang lệch tổng
- **Không đụng:** lane security, mẫu không có tiền tố `QA-AUTOTEST`

### ET-W5-PLQ · Form phiếu và lưới theo trạng thái · 30 phút
- **Khám phá:** màn `/admin/surveys`: form phiếu (`command=Add` / `command=Edit`), radio «Chọn thời gian biểu quyết» / «Chọn thời điểm kết thúc biểu quyết», «Mẫu phiếu», thành phần, tệp đính kèm, «Tìm kiếm nâng cao» (Người tạo, Nơi sử dụng, Thời gian tạo Từ / Đến)
- **Bằng cách:** `admin_A` tạo `QA-AUTOTEST ET-W5-PLQ <RUN_ID>` → đổi radio thời gian qua lại khi đã nhập giá trị → chọn mẫu sau khi đã nhập tay → Lưu nháp ↔ Hoàn thành nhiều vòng → F5 ở `command=Edit` → lọc «Trạng thái» chọn nhiều giá trị (khảo sát chưa quan sát — ý tưởng phát sinh); soi Network mỗi lần lưu
- **Để phát hiện:** dữ liệu mất khi đổi radio, giá trị cũ còn trong body request, nút sai theo trạng thái, request lỗi mà UI không báo, lọc chọn nhiều trả sai
- **Không đụng:** tệp > 100MB lên server dùng chung, lane security

### ET-W5-PLB · Vòng đời phiếu độc lập và kết quả · 45 phút
- **Khám phá:** Chạy → «Phiếu của tôi» → modal biểu quyết → Kết thúc / hết giờ → Công bố; modal «Kết quả phiếu biểu quyết», «Xem chi tiết», công tắc «Cho phép xem thông tin biểu quyết»
- **Bằng cách:** 2–3 người (`thanh_vien`, `thu_ky`, `ho_tro`) mở modal biểu quyết cùng lúc ở cửa sổ ẩn danh; `admin_A` Kết thúc đúng lúc một người đang bấm «Gửi phiếu»; đặt thời điểm kết thúc +5 phút (chọn sau cùng) rồi gửi sát giờ; đổi công tắc «Cho phép xem» khi đã có phiếu gửi; xem góc nhìn `thanh_vien` / `chu_tri` với phiếu Hoạt động chưa chạy (khảo sát chưa quan sát — Jordan W5 #57); theo dõi chuông thông báo
- **Để phát hiện:** kết quả lệch giữa các vai trò, phiếu gửi sau Kết thúc vẫn được tính, % sai / NaN, đồng hồ «Thời gian còn lại» âm, thiếu thông báo
- **Không đụng:** lane perf, lane security, đơn vị thật (chỉ đơn vị `QA-AUTOTEST` riêng nếu có)

### ET-W5-PLP · Phiếu trong phiên — tab Phiếu, panel Quản trị, màn chờ · 45 phút
- **Khám phá:** tab «Phiếu lấy ý kiến» và khối phiếu của nội dung trong tab «Nội dung phiên họp» ở form phiên, ngăn kéo «Chọn từ danh sách phiếu», panel Quản trị tab «Phiếu biểu quyết» (2 bảng), mục «Phiếu lấy ý kiến» ở màn chờ
- **Bằng cách:** `admin_A` dựng phiên Công bố `QA-AUTOTEST ET-W5-PLP <RUN_ID> Phiên` có ND1 → đổi thành phần phiên khi phiếu đang chạy → xác nhận / Báo vắng giữa chừng → mở song song panel `chu_tri` và màn chờ `thanh_vien`, chạy / đóng phiếu ở panel rồi xem màn chờ có tự làm mới không; thử nút biểu quyết ở màn chờ khi đã xác nhận (khảo sát chưa quan sát); toast «Đóng phiếu» ở panel (chưa khảo sát)
- **Để phát hiện:** người ngoài phiên / chưa xác nhận biểu quyết được, phiếu không cập nhật theo thành phần phiên, panel / màn chờ không làm mới, phiếu mồ côi sau khi xóa phiên
- **Không đụng:** lane security, fixture `QA-AUTOTEST-FIX-QC*`, phiên không có tiền tố `QA-AUTOTEST`

---

### Phiếu session (điền khi chạy)

| Charter | Ngày | Tester | Thời lượng thực tế | Đã làm | Phát hiện (bug / câu hỏi) | Dữ liệu đã dọn |
|---|---|---|---|---|---|---|
| ET-W5-MP | | | | | | |
| ET-W5-PLQ | | | | | | |
| ET-W5-PLB | | | | | | |
| ET-W5-PLP | | | | | | |

Mỗi charter: dọn mẫu, phiếu, phiên và tệp ngay sau session (D-01, D-02); phát hiện mới ghi thành TC đề xuất vào CASE-LIST + LESSONS.


---

## testcases/imeeting/questions_wave1_20261006.md

## Câu hỏi wave 1 — Loại phiên họp · Phòng họp · Khách mời

> Sổ gốc là `pending/README.md` (K-03). File này là bản trích để gửi BA/PO/Dev, xếp theo số TC bị chặn. Chốt câu nào thì làm đủ 3 việc ở `pending/README.md`, không sửa ở đây.

| Mã | Câu hỏi | Số TC chờ | Hỏi ai |
|---|---|---:|---|
| Q-HKG-51 | Chữ thông báo của 3 màn wave 1 (bắt buộc · toast thêm/sửa/xóa · popup xóa · trùng tên) | 26 | BA |
| Q-HKG-60 | Quy tắc trường Khách mời | 13 | BA |
| Q-HKG-70 | Responsive, trình duyệt, accessibility | 9 | PO |
| Q-HKG-76 | Tìm / so trùng HOA-thường và dấu | 8 | BA |
| Q-HKG-58 | Kinh/vĩ độ ngoài khoảng | 7 | BA |
| Q-HKG-68 | Esc / click ngoài modal / X khi nhập dở | 7 | BA |
| Q-HKG-69 | Chữ thông báo Khách mời và xóa Phòng họp | 6 | BA |
| Q-HKG-75 | Phạm vi «Tất cả» trên lưới | 6 | BA |
| Q-HKG-67 | Quyền 3 màn theo vai trò | 5 | BA |
| Q-HKG-72 | Phân trang và sắp xếp mặc định | 5 | BA |
| Q-HKG-55 | F5 sau khi tìm / khi đang mở form | 4 | BA |
| Q-HKG-59 | Sơ đồ phòng họp | 4 | BA / Dev |
| Q-HKG-71 | Giá trị mặc định khi thêm | 4 | BA |
| Q-HKG-73 | Xóa thật hay xóa mềm | 4 | Dev |
| Q-HKG-85 | Tên có emoji (4 byte) hoặc xuống dòng/tab | 4 | BA / Dev |
| Q-HKG-61 | Ảnh đại diện khách mời | 3 | BA |
| Q-HKG-74 | Đang check dòng rồi Làm mới | 3 | BA |
| Q-HKG-77 | Độ dài tối đa từ khóa ô tìm kiếm | 3 | BA |
| Q-HKG-56 | «Xóa đã chọn» lẫn bản ghi đang được dùng | 2 | BA |
| Q-HKG-57 | Tên phòng > 256 ký tự | 2 | BA |
| Q-HKG-62 | Ngày sinh khách mời | 2 | BA |
| Q-HKG-63 | Xóa khách đang có trong phiên / loại phiên | 2 | BA |
| Q-HKG-64 | Khách «Không hoạt động» ở ô chọn khách | 2 | BA |
| Q-HKG-81 | Hai người cùng sửa một bản ghi | 2 | Dev |
| Q-HKG-52 | Chủ trì mặc định của loại phiên: 1 người hay nhiều | 1 | BA |
| Q-HKG-53 | «Người tham gia» mặc định gồm cả đơn vị | 1 | BA |
| Q-HKG-54 | Vai trò «chỉ xem» loại phiên/phòng | 1 | BA |
| Q-HKG-65 | Giới hạn thật của Mô tả loại phiên | 1 | Dev |
| Q-HKG-78 | Khoảng trắng đặc biệt | 1 | Dev |
| Q-HKG-79 | Phòng «Không hoạt động» ở ô Địa điểm | 1 | BA |
| Q-HKG-80 | Một người ở hai vai mặc định | 1 | BA |
| Q-HKG-82 | Mã phòng `PH<số>` | 1 | Dev |
| Q-HKG-83 | Sửa phòng đã gán phiên | 1 | BA |
| Q-HKG-84 | «Nhận lịch họp qua Email» khi không có email | 1 | BA |
| Q-HKG-86 | Lọc theo cột trên lưới Khách mời | 1 | BA |


---

## testcases/imeeting/questions_wave2_20261007.md

## Câu hỏi wave 2 — Phiên họp: Danh sách · Tạo sửa · Vòng đời

> Sổ gốc là `pending/README.md` (K-03). File này là bản trích để gửi BA/PO/Dev, xếp theo số TC bị chặn (đếm trên 337 TC wave 2). Chốt câu nào thì làm đủ 3 việc ở `pending/README.md`, không sửa ở đây.
>
> Q-HKG-106 đếm số case để lại phiên đã chạy cần dọn. Q-HKG-105 → D-24 và Q-HKG-100 → D-25 đã đóng 2026-10-07.

| Mã | Câu hỏi | Số TC chờ | Hỏi ai |
|---|---|---:|---|
| Q-HKG-106 | Cách dọn phiên Đang diễn ra / Hoàn thành | 25 | Dev |
| Q-HKG-87 | Chữ thông báo màn Phiên họp (validation · toast · popup) | 17 | BA |
| Q-HKG-103 | Sắp xếp, phân trang, bộ lọc danh sách phiên | 11 | BA |
| Q-HKG-94 | Phạm vi danh sách phiên theo vai trò | 9 | BA |
| Q-HKG-96 | Sửa phiên Đang diễn ra | 9 | BA |
| Q-HKG-102 | Quy tắc thời gian của Nội dung phiên họp | 8 | BA |
| Q-HKG-90 | Giá trị mặc định form phiên họp và quy tắc ngày giờ | 6 | BA |
| Q-HKG-98 | Nhãn Từ chối / Hoàn thành và gửi duyệt lại sau từ chối | 6 | BA |
| Q-HKG-88 | Chủ trì / Thư ký: số lượng và bắt buộc | 4 | BA |
| Q-HKG-99 | Hủy phiên: lý do, người được hủy, trạng thái được hủy | 4 | BA |
| Q-HKG-91 | «Gửi Email» mặc định Bật chặn Lưu phiên | 3 | BA |
| Q-HKG-92 | Đóng / F5 / Esc khi đang nhập dở form phiên | 3 | BA |
| Q-HKG-101 | Trùng phòng cùng giờ và timeline phòng | 3 | BA |
| Q-HKG-95 | Bắt đầu sớm / quá giờ kết thúc | 2 | BA |
| Q-HKG-97 | Sửa phiên Công bố: thay đổi nào phải duyệt lại | 2 | BA |
| Q-HKG-104 | Giới hạn độ dài Tiêu đề phiên | 2 | Dev |
| Q-HKG-89 | Giấy mời có bắt buộc khi lưu / gửi duyệt phiên | 1 | BA |
| Q-HKG-93 | Ai được tạo phiên họp | 1 | BA |


---

## testcases/imeeting/questions_wave3_20261007.md

## Câu hỏi wave 3 — Người tham dự: Màn chờ · Ủy quyền · Trong phiên (Điều hành, Diễn biến)

> Sổ gốc là `pending/README.md` (K-03). File này là bản trích để gửi BA/PO/Dev, xếp theo số TC bị ảnh hưởng (đếm trên 402 TC wave 3). Chốt câu nào thì làm đủ 3 việc ở `pending/README.md`, không sửa ở đây.
>
> «Số TC chờ» đếm mọi case wave 3 có nhắc mã câu hỏi — gồm case PENDING ghi nhận (blueprint §8) **và** case có tiên quyết sẽ `BLOCKED` nếu câu hỏi chưa chốt (vd Q-HKG-108 chặn bước chọn người nhận ủy quyền). Q-HKG-106 đếm số case để lại phiên đã chạy cần dọn.
>
> Q-HKG-109, Q-HKG-110 đã được thu hẹp sau review Jordan W3 (#28, #27 → D-26). Q-HKG-118…128 mở mới 2026-10-07 từ review Jordan W3.

### Câu mở trong wave 3

| Mã | Câu hỏi | Số TC chờ | Hỏi ai |
|---|---|---:|---|
| Q-HKG-113 | UI điều hành trong phòng: vị trí «Chỉnh sửa thời gian», 2 nút bàn tay, Kết thúc điểm danh, Thêm thành phần | 61 | BA / Dev |
| Q-HKG-108 | Nguồn danh sách «cá nhân/đơn vị có thể ủy quyền» (Observed rỗng) | 59 | BA / Dev |
| Q-HKG-110 | Màn chờ của đại diện đơn vị: nút nào, ai đăng ký phát biểu thay đơn vị (đã thu hẹp theo D-26) | 33 | BA |
| Q-HKG-107 | Chữ thông báo màn chờ và phòng họp: theo spec UI cũ hay UI mới | 13 | BA |
| Q-HKG-112 | Quy tắc ủy quyền (a)–(e): đổi phản hồi khi đã ủy quyền, Lưu trống, nhiều người nhận, sửa sau Đồng ý, ủy quyền khi đã Tham gia | 9 | BA |
| Q-HKG-109 | Người nhận ủy quyền chưa được mời: kênh thông báo, phiên có ở Trang chủ không (đã thu hẹp) | 7 | BA |
| Q-HKG-117 | Giới hạn độ dài thật của lý do vắng / từ chối, nội dung diễn biến, chỉ định phát biểu | 6 | Dev |
| Q-HKG-111 | Nhãn trạng thái người tham dự ở màn chờ; người Báo vắng có vào phòng được không | 5 | BA |
| Q-HKG-116 | Gia hạn phiên trùng phòng: ai duyệt, duyệt ở đâu, quá giờ chưa duyệt thì sao | 5 | BA |
| Q-HKG-115 | Thao tác màn chờ theo trạng thái phiên (Đã hủy / Hoàn thành / Đang diễn ra) | 4 | BA |
| Q-HKG-122 | Trạng thái đơn vị đi theo người đại diện hay giữ «Chưa phản hồi» | 4 | BA |
| Q-HKG-124 | Cận dưới giờ kết thúc khi chỉnh phiên Đang diễn ra: giờ bắt đầu hay hiện tại | 4 | BA |
| Q-HKG-118 | Mời cả đơn vị lẫn cá nhân thuộc đơn vị: bộ đếm tính thế nào | 2 | BA |
| Q-HKG-121 | Người được ủy quyền ủy quyền tiếp cho người thứ 3 (CONFLICT nguồn) | 2 | BA |
| Q-HKG-127 | Thư ký sửa / xóa diễn biến của chủ trì và người khác | 2 | BA |
| Q-HKG-114 | Lý do từ chối đăng ký phát biểu có bắt buộc (DBPH_96 vs DBPH_47) | 1 | BA |
| Q-HKG-119 | Người đã Vắng mặt Báo vắng lại | 1 | BA |
| Q-HKG-120 | Mở URL màn chờ của phiên Chờ duyệt | 1 | BA |
| Q-HKG-123 | Cá nhân ủy quyền cho đơn vị cũng được mời (R7 vs «một thành phần một vai trò») | 1 | BA |
| Q-HKG-125 | Giờ kết thúc 00:00 — chặn hay hiểu là qua ngày | 1 | BA |
| Q-HKG-126 | Thêm thành phần khi phiên đã kết thúc (TPTD_92 vs D-09) | 1 | BA |
| Q-HKG-128 | Panel Diễn biến sau khi phiên kết thúc | 1 | BA |

### Câu đã mở từ trước, wave 3 dùng lại

| Mã | Câu hỏi | Số TC chờ (wave 3) | Hỏi ai |
|---|---|---:|---|
| Q-HKG-106 | Cách dọn phiên Đang diễn ra / Hoàn thành | 199 | Dev |
| Q-HKG-16 | UI «Chỉ định phát biểu» trên build web | 13 | BA |
| Q-HKG-102 | Quy tắc thời gian của Nội dung phiên họp | 7 | BA |
| Q-HKG-70 | Responsive, trình duyệt, accessibility | 6 | BA |
| Q-HKG-01 | Tài khoản test cho 10 vai trò (khách mời, đơn vị thứ hai) | 5 | BA |
| Q-HKG-101 | Trùng phòng cùng giờ và timeline phòng | 4 | BA |
| Q-HKG-95 | Bắt đầu sớm / quá giờ kết thúc | 3 | BA |
| Q-HKG-98 | Nhãn Từ chối / Hoàn thành và gửi duyệt lại sau từ chối | 3 | BA |
| Q-HKG-68 | Esc / click ngoài modal / X khi nhập dở | 2 | BA |
| Q-HKG-49 | Người duyệt tài liệu có thấy phiên trên trang chủ/lịch không? | 1 | BA |
| Q-HKG-76 | Tìm / so trùng HOA-thường và dấu | 1 | BA |
| Q-HKG-85 | Tên có emoji (4 byte) hoặc xuống dòng/tab | 1 | BA |
| Q-HKG-104 | Giới hạn độ dài Tiêu đề phiên | 1 | Dev |


---

## testcases/imeeting/questions_wave4_20261008.md

## Câu hỏi wave 4 — Tài liệu: Chủ đề & duyệt · Tệp & nhóm · Quản trị phiên · Trong phiên · Ghi chú & Tài liệu cá nhân

> Sổ gốc là `pending/README.md` (K-03). File này là bản trích để gửi BA/PO/Dev, xếp theo số TC bị ảnh hưởng (đếm trên 577 TC wave 4). Chốt câu nào thì làm đủ 3 việc ở `pending/README.md`, không sửa ở đây.
>
> «Số TC chờ» đếm mọi case wave 4 có nhắc mã câu hỏi — gồm case PENDING ghi nhận **và** case có tiên quyết sẽ `BLOCKED` nếu câu hỏi chưa chốt.
>
> Q-HKG-129…165 lấy từ blueprint wave 4 §10 (QA duyệt 2026-10-08). Q-HKG-166 mở mới từ Jordan W4 #55. Q-HKG-148 đã trả lời một phần nhờ khảo sát UI 2026-10-08 (có cấp Chủ đề; còn treo Nhóm tài liệu ở panel / trong phòng).

### Câu mở trong wave 4

| Mã | Câu hỏi | Số TC chờ | Hỏi ai |
|---|---|---:|---|
| Q-HKG-157 | Ô «Tiêu đề ghi chú» | 46 | BA |
| Q-HKG-165 | Lối vào Tài liệu cá nhân trong phòng | 42 | BA / PO |
| Q-HKG-146 | Đường vào panel Quản trị của người duyệt / chuẩn bị / QL lịch | 29 | BA |
| Q-HKG-148 | Cấp Chủ đề và Nhóm tài liệu trên iMeeting | 17 | BA |
| Q-HKG-131 | Độ dài tối đa tên tài liệu / tên nhóm tài liệu cá nhân | 8 | BA / Dev |
| Q-HKG-143 | Chuyển trạng thái tài liệu ngoài luồng chính | 8 | BA |
| Q-HKG-164 | Thành viên ngoài danh sách chuẩn bị thêm tài liệu trong phòng | 8 | BA |
| Q-HKG-129 | Danh sách định dạng tải lên chính thức | 7 | BA |
| Q-HKG-133 | Hạn truy cập tài liệu | 7 | BA |
| Q-HKG-130 | Số file, tổng dung lượng, độ dài tên file khi tải lên | 6 | PO / Dev |
| Q-HKG-160 | Thu hồi tài liệu cá nhân Đã duyệt | 6 | BA |
| Q-HKG-136 | Luồng duyệt khi cấu hình chồng nhau | 5 | BA |
| Q-HKG-132 | Kiểm định dạng theo nội dung, quét virus, file 0 byte ở form phiên | 4 | Dev |
| Q-HKG-134 | Thông báo về tài liệu | 4 | BA |
| Q-HKG-144 | Nhóm tài liệu ở form phiên: Hủy, nhóm rỗng, trùng tên | 4 | BA |
| Q-HKG-149 | Duyệt / Từ chối hàng loạt | 4 | BA / Dev |
| Q-HKG-135 | Nhập thẻ HTML ở tên chủ đề / tên nhóm / ô tìm | 3 | BA |
| Q-HKG-156 | Nội dung ghi chú có bắt buộc không | 3 | BA |
| Q-HKG-138 | Xóa chủ đề đang có tài liệu | 2 | BA |
| Q-HKG-139 | Chữ đúng trên UI tab Tài liệu | 2 | BA |
| Q-HKG-147 | Panel Quản trị theo trạng thái phiên | 2 | BA |
| Q-HKG-155 | Popup Thêm / Sửa tài liệu ở panel và form phiên dùng chung không | 2 | Dev / QA |
| Q-HKG-158 | Người hỗ trợ có được thêm tài liệu phiên không | 2 | BA |
| Q-HKG-161 | Xóa tài liệu cá nhân đang Chờ duyệt / Đã duyệt | 2 | BA |
| Q-HKG-163 | Tài liệu và ghi chú của phiên Đã kết thúc | 2 | BA |
| Q-HKG-137 | Tải file trùng tên ở form phiên | 1 | BA |
| Q-HKG-140 | Hai hàng TLPH R65, R66 bỏ trống kỳ vọng | 1 | QA khách |
| Q-HKG-141 | Công tắc «Chuẩn bị tài liệu sau khi công bố» chặn bằng cách nào | 1 | BA / Dev |
| Q-HKG-142 | Tìm theo tên tài liệu / tên nhóm ở form phiên | 1 | BA |
| Q-HKG-145 | Chọn từ thư viện cá nhân: sao chép hay liên kết | 1 | Dev |
| Q-HKG-150 | Ai thấy tài liệu Bị từ chối | 1 | BA |
| Q-HKG-151 | Trạng thái «Bản nháp», «Thu hồi» của tài liệu | 1 | BA |
| Q-HKG-152 | Bộ đếm khi chuyển Tham gia → Vắng mặt (MHQT_41) | 1 | BA |
| Q-HKG-153 | Lý do vắng toàn khoảng trắng khi đổi trạng thái hộ | 1 | BA |
| Q-HKG-154 | «Đồng bộ thành phần» của nội dung | 1 | BA / QA |
| Q-HKG-159 | Thêm nhóm tài liệu cá nhân: popup hay tự đặt tên | 1 | BA |
| Q-HKG-162 | Chủ trì xóa tài liệu của thành viên khỏi phiên | 1 | BA |
| Q-HKG-166 | Người tạo / quản trị / thư ký trong ô «Lọc theo thành phần chuẩn bị» | 1 | BA |

### Câu đã mở từ wave trước, wave 4 dùng lại (R-29)

| Mã | Số TC wave 4 chờ |
|---|---:|
| Q-HKG-42 | 55 |
| Q-HKG-49 | 21 |
| Q-HKG-01 | 9 |
| Q-HKG-107 | 9 |
| Q-HKG-26 | 8 |
| Q-HKG-85 | 6 |
| Q-HKG-76 | 5 |
| Q-HKG-102 | 4 |
| Q-HKG-55 | 3 |
| Q-HKG-68 | 3 |
| Q-HKG-117 | 3 |
| Q-HKG-70 | 2 |
| Q-HKG-73 | 2 |
| Q-HKG-77 | 2 |
| Q-HKG-92 | 2 |
| Q-HKG-81 | 1 |
| Q-HKG-90 | 1 |
| Q-HKG-110 | 1 |
| Q-HKG-115 | 1 |
| Q-HKG-118 | 1 |

### Chặn diện rộng cần biết trước khi chạy

- **FAIL tiềm năng «tài liệu tải ở form phiên mất sau Lưu»** (khảo sát 2026-10-08, 3/3 lượt ở phiên Công bố — chưa log bug theo yêu cầu QA): case gốc HKG_TLT_01 (Bản nháp) và HKG_TLT_103 (Công bố); mọi case có tiên quyết `PRE_TL` / `PRE_TL_CB` sẽ `BLOCKED` theo hai case này.
- **L-01 (ADO #7981)** — Duyệt / Từ chối không có tác dụng: chỉ case kiểm chính thao tác duyệt (HKG_QTP_32, 44…) Failed gắn L-01; case dùng duyệt làm bước dựng → `BLOCKED`. Cần Q-HKG-42 (build đã gồm fix chưa).
- **L-02 (ADO #7982)** — Bắt đầu phiên không chạy: mọi case `thanh_vien` trong phòng (`PRE_THAMGIA`) `BLOCKED`; happy path phía `chu_tri` trên phiên Công bố vẫn chạy được (HKG_GCN_114, 115, HKG_TLP_139).
- **Q-HKG-49 / Q-HKG-146** — `nguoi_duyet_tl` không thấy phiên: vế người duyệt chung / chủ đề thao tác `BLOCKED`; nhiều case đã có vế thay bằng `thu_ky`.
- **Q-HKG-165** — lối vào Tài liệu cá nhân trong phòng ở `thanh_vien`.


---

## testcases/imeeting/questions_wave5_20261008.md

## Câu hỏi wave 5 — Phiếu: Mẫu phiếu · Phiếu - Danh sách & form · Phiếu - Biểu quyết & kết quả · Phiếu trong phiên

> Sổ gốc là `pending/README.md` (K-03). File này là bản trích để gửi BA/PO/Dev, xếp theo số TC bị ảnh hưởng (đếm trên 356 TC wave 5). Chốt câu nào thì làm đủ 3 việc ở `pending/README.md`, không sửa ở đây.
>
> «Số TC chờ» đếm mọi case wave 5 có nhắc mã câu hỏi — gồm case PENDING ghi nhận **và** case có tiên quyết sẽ `BLOCKED` nếu câu hỏi chưa chốt.
>
> Q-HKG-167…186 lấy từ blueprint wave 5 §10 (QA duyệt 2026-10-08). Q-HKG-174 đóng ngay khi duyệt → D-28. Q-HKG-187 mở mới từ Jordan W5 #96.

### Câu mở trong wave 5

| Mã | Câu hỏi | Số TC chờ | Hỏi ai |
|---|---|---:|---|
| Q-HKG-182 | Phiếu trong phiên × trạng thái phiên: chạy phiếu khi phiên mới Công bố có được không; hủy / xóa / kết thúc phiên khi phiếu đang chạy thì phiếu ra sao | 28 | BA |
| Q-HKG-173 | Chữ đúng các thông báo phiếu / mẫu phiếu (xóa mẫu, cập nhật, danh sách trống, lỗi bắt buộc, popconfirm) | 12 | BA |
| Q-HKG-167 | Bộ quyền phiếu gán cho vai trò nào; dựng tài khoản chia quyền lẻ thế nào | 10 | BA / Dev |
| Q-HKG-178 | Thành phần phiếu: Người điều hành ↔ Người theo dõi; đồng bộ từ phiên đưa ai vào đâu; Người hỗ trợ có vào mẫu số không | 8 | BA |
| Q-HKG-170 | Giới hạn nội dung phiếu: số vấn đề, số phương án, độ dài; gửi khi bỏ trống | 7 | BA |
| Q-HKG-175 | Thời gian biểu quyết: đơn vị, «1–99999», phút > 59, thời lượng ngắn nhất | 6 | BA / Dev |
| Q-HKG-181 | Biểu quyết theo đơn vị / nhóm: ai biểu quyết, trưởng đơn vị trên iMeeting, đơn vị test riêng | 6 | BA / Dev |
| Q-HKG-184 | Chưa xác nhận tham gia: ẩn nút (build) hay hiện nút rồi cảnh báo (spec); phiếu ủy quyền ghi cho ai | 5 | BA |
| Q-HKG-168 | Tiêu đề vượt 256 ký tự: cắt ở khoảng trắng hay bỏ phần sau 256 | 4 | BA |
| Q-HKG-169 | So trùng tiêu đề mẫu phiếu / phiếu: HOA-thường, khoảng trắng, dấu | 3 | BA |
| Q-HKG-176 | Thời điểm kết thúc: định dạng, biên sát giờ hiện tại, mốc tính | 3 | BA |
| Q-HKG-177 | Tệp đính kèm phiếu: định dạng, 50MB theo 1024² hay 10⁶, chữ thông báo | 3 | BA / Dev |
| Q-HKG-179 | Sửa phiếu Đang biểu quyết: trường nào sửa được, bỏ người đã gửi, rút thời gian | 3 | BA |
| Q-HKG-180 | Nút trên dòng phiếu theo vai trò × trạng thái | 3 | BA |
| Q-HKG-185 | Chạy / Kết thúc / Công bố không hỏi xác nhận, không hoàn tác | 3 | BA / PO |
| Q-HKG-172 | Phiếu tạo từ mẫu: bản sao hay liên kết; xóa mẫu đang dùng | 2 | Dev |
| Q-HKG-183 | Ngăn kéo «Chọn từ danh sách phiếu» liệt kê phiếu nào; chọn nhiều được không | 2 | BA |
| Q-HKG-186 | Cách tính % kết quả, làm tròn; ai xem chi tiết khi công tắc Tắt | 2 | BA |
| Q-HKG-171 | Xóa vấn đề cuối cùng của mẫu / phiếu | 1 | BA |
| Q-HKG-187 | Báo vắng sau khi đã gửi phiếu: phiếu còn được tính không | 1 | BA |

### Câu đã mở từ wave trước — wave 5 dùng lại (R-29)

| Mã | Case wave 5 | Số TC |
|---|---|---:|
| Q-HKG-55 | MP_17, PLQ_33, PLQ_97, PLB_17 | 4 |
| Q-HKG-110 | PLB_68, PLB_69, PLB_70, PLB_71 | 4 |
| Q-HKG-45 | MP_04, MP_05, MP_06 | 3 |
| Q-HKG-68 | MP_52, MP_53, PLQ_96 | 3 |
| Q-HKG-85 | MP_14, MP_85, PLQ_23 | 3 |
| Q-HKG-26 | PLQ_78, PLQ_79 | 2 |
| Q-HKG-42 | PLP_51, PLP_58 (L-02: phòng họp Đang diễn ra không dựng được) | 2 |
| Q-HKG-72 | MP_09, PLQ_34 | 2 |
| Q-HKG-76 | MP_13, PLQ_123 | 2 |
| Q-HKG-81 | MP_77, PLB_76 | 2 |
| Q-HKG-108 | PLP_39, PLP_50 | 2 |
| Q-HKG-70 | MP_19 | 1 |
| Q-HKG-112 | PLP_39 | 1 |
| Q-HKG-132 | PLQ_80 | 1 |
| Q-HKG-145 | PLQ_74 | 1 |
| Q-HKG-154 | PLP_23 | 1 |

### Chặn diện rộng cần biết trước khi chạy

- **Q-HKG-182** — 23 case PLP dựng bằng «chạy phiếu khi phiên còn Công bố». Build chặn việc này thì các case đó `BLOCKED` (HKG_PLP_37 là case gốc, chạy trước).
- **L-02 (#7982)** — phòng họp Đang diễn ra không dựng được: PLP_51, PLP_58 `BLOCKED`.
- **Q-HKG-167** — không có tài khoản chia quyền lẻ: MP_04–MP_06, PLQ_01, PLQ_02, PLQ_04–PLQ_07, PLP_33 `BLOCKED`.
- **Q-HKG-181** — chưa có đơn vị `QA-AUTOTEST` riêng / trưởng đơn vị / nhóm: PLB_68–PLB_71 `BLOCKED`.
- **HKG_UQ_24** (wave 3) phải PASS vế 8–9 thì PLP_39, PLP_50 mới chạy được (người nhận ủy quyền chưa được mời).


---

## testcases/imeeting/questions_wave6_20261008.md

## Câu hỏi wave 6 — Giấy mời & Email · Sơ đồ chỗ ngồi · Kết luận · Thư viện tài liệu

> Sổ gốc là `pending/README.md` (K-03). File này là bản trích để gửi BA/PO/Dev, xếp theo số TC bị ảnh hưởng (đếm trên 494 TC wave 6). Chốt câu nào thì làm đủ 3 việc ở `pending/README.md`, không sửa ở đây.
>
> «Số TC chờ» đếm mọi case wave 6 có nhắc mã câu hỏi — gồm case PENDING ghi nhận **và** case có tiên quyết sẽ `BLOCKED` nếu câu hỏi chưa chốt.
>
> Q-HKG-188…219 mở từ blueprint wave 6, Q-HKG-220…229 mở từ review Jordan W6 — QA ủy quyền bỏ cổng duyệt (D-30). Q-HKG-190 đã rút (spec BMTPH_53 đã trả lời).

### Câu mở trong wave 6

| Mã | Sheet | Câu hỏi | Số TC chờ | Hỏi ai |
|---|---|---|---:|---|
| Q-HKG-206 | Kết luận | Kết luận theo trạng thái phiên: (a) Chủ trì / Thư ký có được tạo, sửa, xóa kết luận và văn bản kết luận khi phiên còn «Công bố» (chưa bắt đầu) không? Khảo sát 2026-10-08 vào được tab «Kết luận» khi phiên còn Công bố, có ô «Nhập kết luận...» nhưng chưa thử lưu. (b) Sau khi phiên kết thúc: còn thêm / sửa / xóa kết luận không; người tham gia còn xem kết luận ở đâu? (c) Phiên bị «Hủy phiên họp» khi Chủ trì đang mở tab «Kết luận»: còn tạo / sửa kết luận được không, hay phải chặn và báo phiên đã hủy? Phương án 1: chỉ thao tác khi phiên «Đang diễn ra», kết thúc thì khóa (chỉ xem). Phương án 2: thao tác từ lúc Công bố đến khi kết thúc, sau kết thúc vẫn cho Chủ trì / Thư ký sửa. | 64 | BA / PO |
| Q-HKG-213 | Thư viện tài liệu | Tên thư mục / tệp trong thư viện: (a) độ dài tối đa bao nhiêu ký tự; (b) ký tự bị cấm (/ \ : * ? " < > / và tên «..»); (c) có cắt khoảng trắng đầu / cuối không, tên chỉ gồm khoảng trắng có chặn như tên trống không; (d) trùng tên cùng cấp khi tạo thư mục, tải lên, đổi tên — phương án: chặn / tự đổi tên thêm «(1)» / ghi đè / hỏi người dùng; trùng có phân biệt HOA-thường không; (e) đổi tên có được đổi hoặc bỏ đuôi tệp (vd .pdf → .exe) không? | 13 | BA / Dev |
| Q-HKG-210 | Thư viện tài liệu | Màn Thư viện tài liệu — «Đưa vào thư viện chung», «Duyệt», «Hủy duyệt»: (a) Đưa vào thư viện chung là sao chép (tệp gốc còn ở Thư viện cá nhân) hay di chuyển? (b) Có cần duyệt không; nếu có, ai được duyệt (vai trò / quyền nào)? Khảo sát thấy `thanh_vien` (Cán bộ) cũng có nút «Duyệt» · «Hủy duyệt» — phương án 1: đúng thiết kế (ai cũng duyệt được); phương án 2: lỗi phân quyền, chỉ vai trò quản lý thư viện mới thấy nút. (c) Tệp chờ duyệt ai thấy, hiển thị trạng thái thế nào? (d) «Duyệt» / «Hủy duyệt» áp dụng cho tệp ở đâu (chỉ ở Thư viện dùng chung?) và sau «Hủy duyệt» tệp về đâu (về cá nhân / ẩn khỏi dùng chung / xóa)? | 9 | BA / PO |
| Q-HKG-211 | Thư viện tài liệu | Quyền trên «Thư viện dùng chung»: ai xem được (mọi tài khoản / cùng đơn vị / theo quyền)? Ai được tạo thư mục, tải lên trực tiếp, đổi tên, xóa ở dùng chung? Một người có được đổi tên / xóa tệp người khác đưa vào không? Phương án 1: chỉ người đưa vào và quản trị. Phương án 2: mọi người có quyền Thư viện tài liệu. | 6 | BA / PO |
| Q-HKG-212 | Thư viện tài liệu | Giới hạn tải lên ở màn Thư viện tài liệu (ngưỡng dung lượng một tệp đã hỏi ở Q-HKG-26): (a) danh sách đuôi chính thức — ô chọn tệp nhận doc, docx, xls, xlsx, txt, ppt, pptx, pdf, jpg, png, jpeg, mp4, mp3, zip (rộng hơn tài liệu phiên / giấy mời); có đúng không? (b) Hệ thống kiểm theo nội dung tệp hay chỉ theo đuôi? Đuôi viết hoa (.PDF) có được nhận? (c) Tệp 0 byte chặn hay nhận? (d) Số tệp tối đa một lần chọn, tổng dung lượng / hạn mức mỗi người? (e) Một lần chọn lẫn tệp hợp lệ và không hợp lệ: nhận tệp hợp lệ và báo riêng tệp lỗi, hay từ chối cả lô? | 6 | BA / Dev |
| Q-HKG-196 | Giấy mời & Email | Tiêu đề email: CHGES_20 ghi «không giới hạn» — giới hạn thật ở server là bao nhiêu ký tự? CHGES_22 đưa nhiều phương án về khoảng trắng đầu / cuối (cắt hay giữ) và CHGES_21 nhiều phương án về thẻ HTML (giữ nguyên văn / lọc / chặn) — chốt phương án nào? Nội dung email có bắt buộc khi bật «Gửi Email» không? | 5 | BA / Dev |
| Q-HKG-208 | Kết luận | Quyền trên kết luận: (a) Người hỗ trợ có xem được kết luận không? Report KL_2 nói «Người tham dự (chủ trì, thư ký, người tham gia, người hỗ trợ)» xem được, nhưng ma trận «Thao tác cho màn hình tham gia» dòng 75 chỉ liệt kê Chủ trì, Thư kí, Cá nhân / Đơn vị / Nhóm tham gia, Khách mời. (b) Thư ký có được sửa / xóa kết luận do Chủ trì tạo không? Phương án 1: Chủ trì và Thư ký sửa / xóa mọi kết luận của phiên. Phương án 2: mỗi người chỉ sửa / xóa kết luận của chính mình. | 5 | BA |
| Q-HKG-215 | Thư viện tài liệu | Tải xuống, xem và «Chi tiết»: (a) chọn nhiều tệp hoặc một thư mục rồi «Tải xuống» — tải một tệp nén (tên gì) hay từng tệp? (b) Nhấp đúp một tệp — xem trước, tải về hay không làm gì? (c) Popup «Chi tiết» hiển thị những trường nào; bấm «Chi tiết» khi không chọn dòng thì hiện gì? (d) Cột «Mô tả» được nhập ở đâu? (e) Khi chọn một thư mục, thanh công cụ có những nút nào? | 5 | BA / Dev |
| Q-HKG-216 | Thư viện tài liệu | Thư mục gốc và điều hướng: (a) tải lên tại gốc «Thư viện văn bản» báo «Đã hủy tải lên tệp» — có phải chữ đúng không, hay nên báo như tạo thư mục («Không thể tạo thư mục mới tại đây…»)? (b) Hai thư mục «Thư viện cá nhân», «Thư viện dùng chung» có bị chặn đổi tên / xóa không? (c) Bấm mục ở cây trái có phải điều hướng vào thư mục không (khảo sát: không đổi đường dẫn, phải nhấp đúp ở lưới)? (d) F5 / Back trình duyệt có giữ thư mục đang đứng không? | 5 | BA / Dev |
| Q-HKG-218 | Thư viện tài liệu | «Chia sẻ tài liệu»: (a) chia sẻ được cho ai (người dùng / đơn vị / nhóm)? (b) Người nhận thấy tệp ở đâu (Thư viện cá nhân, mục riêng «Được chia sẻ»…)? (c) Người nhận có quyền gì (chỉ xem / tải; đổi tên; xóa)? (d) Có thu hồi chia sẻ không, ở đâu? (e) Có chia sẻ được thư mục không? (f) Bấm «Chia sẻ tài liệu» khi chưa chọn tệp hoặc chưa chọn người nhận thì báo gì? | 5 | BA / PO |
| Q-HKG-201 | Sơ đồ chỗ ngồi | Khi phòng chưa có ảnh sơ đồ, hoặc có ảnh nhưng chưa bấm chọn: bấm «Xác nhận» ở popup «Chọn sơ đồ phòng họp», bấm «Thêm vào sơ đồ phòng họp», và bấm «Lưu» popup «Sắp xếp chỗ ngồi» thì hệ thống (a) chặn và báo (thông báo gì) hay (b) cho qua và lưu danh sách không có ảnh? SĐCN-CH_105 (Lưu khi chưa xếp ai) và SĐCN-CH_107 (phòng chưa có sơ đồ) chưa nói rõ. | 4 | BA / Dev |
| Q-HKG-217 | Thư viện tài liệu | Ô «Tìm kiếm Thư viện văn bản»: (a) phạm vi — chỉ thư mục đang đứng, cả thư mục con, hay cả hai thư viện? (b) Tìm theo tên hay cả mô tả? (c) «*» và «?» là ký tự đại diện hay chữ thường? (d) Có cắt khoảng trắng từ khóa không? (e) Nhấp đúp dòng kết quả thì đi tới thư mục chứa hay mở tệp? | 4 | BA / Dev |
| Q-HKG-221 | Sơ đồ chỗ ngồi | Một phòng họp được cấu hình bao nhiêu ảnh sơ đồ? Report SĐCN mô tả popup «Chọn sơ đồ phòng họp» có nhiều ảnh để chọn một (SĐCN-TD_15) và vùng sơ đồ «không giới hạn số lượng» (SĐCN-TD_52), nhưng form phòng khảo sát 2026-10-08 chỉ thấy một vùng «Kéo ảnh vào đây hoặc bấm để chọn». (a) Nhiều ảnh: thêm ảnh thứ hai bằng cách nào, có giới hạn số ảnh không? (b) Một ảnh: chọn ảnh mới thì thay ảnh cũ hay báo lỗi? | 4 | BA / Dev |
| Q-HKG-224 | Kết luận | Văn bản kết luận sau khi Lưu: (a) hiện ở đâu (tab «Kết luận», «Thư viện tài liệu», cả hai)? (b) Có bắt buộc đặt tên không; để trống thì chặn hay dùng tên mặc định? (c) «Tải xuống» ra định dạng gì (.docx / .sfdt / .pdf)? (d) Mục Biểu quyết hiển thị tên phiếu hay cả kết quả; khi nào lấy kết quả (phiếu chưa chạy / đã công bố)? | 4 | BA / Dev |
| Q-HKG-191 | Giấy mời & Email | Tên giấy mời (popup «Thông tin giấy mời» và «Sửa tên giấy mời»): độ dài tối đa bao nhiêu ký tự? Có cắt khoảng trắng đầu / cuối không? Trùng tên giấy mời trong cùng phiên thì chặn, cho trùng, hay tự đổi tên? | 3 | BA / Dev |
| Q-HKG-197 | Giấy mời & Email | Trình soạn nội dung email: CHGES_50 ghi mặc định cỡ 13, CHGES_131–132 ghi xóa định dạng về cỡ 12 — cỡ nào đúng? Giới hạn độ dài nội dung email là bao nhiêu? Dán từ Word phải giữ định dạng nào (đậm, bảng, ảnh)? | 3 | BA |
| Q-HKG-200 | Sơ đồ chỗ ngồi | Phạm vi ô «Tìm kiếm theo tên» của hai danh sách trong popup sơ đồ: SĐCN-CH_82 / SĐCN-CH_98 ghi không tìm theo đơn vị, SĐT, email, vai trò; SĐCN-TD_85 / SĐCN-TD_98 ghi có tìm theo đơn vị. Bên nào đúng? Đơn vị tham gia hiện trong sơ đồ là (a) một dòng / một avatar đơn vị hay (b) từng cá nhân của đơn vị? | 3 | BA |
| Q-HKG-202 | Sơ đồ chỗ ngồi | Sau khi đã lưu sơ đồ: (1) gỡ một thành phần đã xếp khỏi phiên, (2) đổi Địa điểm phiên sang phòng khác, (3) xóa ảnh sơ đồ khỏi phòng đang được phiên dùng — sơ đồ của phiên (a) tự bỏ người / ảnh tương ứng, (b) giữ nguyên dữ liệu cũ, hay (c) chặn thao tác hoặc cảnh báo? Spec không ghi. | 3 | BA / Dev |
| Q-HKG-205 | Sơ đồ chỗ ngồi | Sơ đồ có hỗ trợ kéo-thả không (kéo người từ danh sách lên ảnh, kéo avatar đổi vị trí — KẾ-HOẠCH sheet 11 ghi «kéo-thả gán ghế»)? Khi «Thêm vào sơ đồ phòng họp» bằng nút thì avatar đặt ở đâu? «2 chế độ thay đổi bố cục» ở SĐCN-CH_11 mục 3 là gì, nhãn trên UI là gì? | 3 | BA / Dev |
| Q-HKG-209 | Kết luận | Định dạng mặc định của trình soạn văn bản kết luận: report ghi phông mặc định Times New Roman (KL_51), cỡ 13 (KL_54), nhưng «Xóa tất cả định dạng» lại đưa về cỡ 12 (KL_136); trình soạn giấy mời trên iMeeting quan sát được Calibri 11. Định dạng mặc định đúng của văn bản kết luận là gì, và «Xóa định dạng» đưa về đúng định dạng đó hay cỡ 12? Phương án 1: Times New Roman 13 cho cả hai (KL_136 là lỗi viết spec). Phương án 2: theo mặc định của thư viện soạn thảo (Calibri 11). | 3 | BA |
| Q-HKG-214 | Thư viện tài liệu | Xóa trong thư viện: (a) xóa thư mục còn tệp — chặn, cảnh báo rồi xóa cả nội dung, hay xóa luôn không hỏi? (b) Có thùng rác / khôi phục không, hay xóa vĩnh viễn? (c) Xóa tệp gốc đã chia sẻ hoặc đã đưa vào thư viện chung thì bản người nhận / bản ở dùng chung mất theo hay còn? (Tệp đã gắn vào phiên họp đã hỏi ở Q-HKG-145.) | 3 | BA |
| Q-HKG-220 | Giấy mời & Email | Ngoài 5 trường BMTPH_53 liệt kê (Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, Tất cả nội dung họp), tiêu đề / địa điểm / thành phần có được điền vào giấy mời khi «Cập nhật thông tin» không? Định dạng ngày giờ khi điền là gì? | 3 | BA |
| Q-HKG-188 | Giấy mời & Email | Trình soạn giấy mời hiện nhãn tiếng Anh (Open, Undo, Redo, Image, Table, Link, Bookmark, Table of Contents, Find) và «Xuất» / «Xuất PDF», trong khi BMTPH_39 dùng nhãn tiếng Việt (Mở, Hoàn tác, Làm lại, Hình ảnh, Bảng, Liên kết, Đánh dấu trang, Mục lục, Tìm kiếm, Tải xuống, Tải xuống PDF). Phải Việt hóa theo BMTPH_39, hay chấp nhận nhãn thư viện và sửa spec? | 2 | PO / BA |
| Q-HKG-189 | Giấy mời & Email | Danh sách đuôi được phép của giấy mời: spec BMTPH_78–79 liệt kê 9 đuôi (doc, docx, xlsx, pdf, pptx, txt, png, jpg, jpeg — không có ppt), UI modal «Thêm giấy mời» liệt kê thêm ppt. Phương án 1: ppt được phép (sửa spec). Phương án 2: ppt không được phép (sửa UI). Kèm: .xls có cần cho phép không? | 2 | BA |
| Q-HKG-192 | Giấy mời & Email | Sửa nội dung giấy mời («Lưu» ở trình soạn) hoặc sửa tên giấy mời rồi «Đóng» form phiên không Lưu: thay đổi có hiệu lực ngay (đã ghi xuống server) hay chỉ có hiệu lực khi Lưu phiên? Phương án 1: chỉ khi Lưu phiên (giống thêm / xóa giấy mời — BMTPH_55–56, BMTPH_34–37). Phương án 2: có hiệu lực ngay. | 2 | BA |
| Q-HKG-199 | Sơ đồ chỗ ngồi | Nút «Quản lý phòng họp» trong popup «Chọn sơ đồ phòng họp» mở form «Thêm mới phòng họp» trống (Observed KS 2026-10-08), trong khi spec SĐCN-CH_23 / SĐCN-TD_19 ghi mở popup chỉnh sửa phòng của phiên. Hành vi đúng là (a) sửa phòng đang gán cho phiên, có sẵn dữ liệu, thêm ảnh xong quay về chọn được ngay, hay (b) thêm phòng mới? Nếu là (b): phòng mới có tự gán cho phiên không, và ảnh của nó có hiện trong popup chọn sơ đồ của phiên không? | 2 | BA / Dev |
| Q-HKG-207 | Kết luận | Biểu mẫu văn bản kết luận: mở tab «Kết luận» hiện toast «Không thể tải danh sách biểu mẫu» (khảo sát 2026-10-08). (a) Biểu mẫu văn bản kết luận lấy từ đâu — màn cấu hình biểu mẫu đã không còn trên menu (liên quan Q-HKG-45)? (b) Toast này là lỗi hệ thống hay do chưa có biểu mẫu nào — nếu chưa có thì nên hiện gì thay toast lỗi? (c) Không chọn biểu mẫu thì «Tạo văn bản kết luận» dùng mẫu nào? Phương án 1: có mẫu mặc định hệ thống, select chỉ là tùy chọn. Phương án 2: bắt buộc chọn biểu mẫu trước khi tạo văn bản. | 2 | BA / Dev |
| Q-HKG-222 | Sơ đồ chỗ ngồi | Nút «Quản lý phòng họp» trong popup «Chọn sơ đồ phòng họp» hiện theo quyền nào: (a) quyền Phòng họp, (b) quản trị, hay (c) mọi người sắp xếp được sơ đồ? Chủ trì trong phòng có thấy nút này không (SĐCN-TD_17 / SĐCN-TD_18)? Đề nghị cấp một tài khoản chỉ có quyền Phòng họp để test lối vào sơ đồ của phiên (SĐCN-CH_4). | 2 | BA (quy tắc) + quản trị tenant (cấp tài khoản) |
| Q-HKG-228 | Thư viện tài liệu | Hai case dò đường dẫn tương đối ở tên thư mục (`..` — HKG_TVT_31, `A/B` — HKG_TVT_29) có được chạy trên môi trường test dùng chung không, kể cả khi đặt trong thư mục QA lồng hai cấp? Nếu server không chuẩn hoá tên, lỗi có thể chạm tới dữ liệu ngoài phạm vi QA. Phương án 1: chạy ở môi trường test chung sau khi Dev xác nhận server chuẩn hoá tên. Phương án 2: chỉ chạy khi có môi trường riêng. Chưa có câu trả lời → hai case Blocked. | 2 | QA lead / Dev |
| Q-HKG-193 | Giấy mời & Email | BMTPH_97–99 (lưu comment / chỉnh sửa ở chế độ xem toàn màn hình) đang ghi [Pending]: có thuộc phạm vi đợt test này không? Nếu có, comment / chỉnh sửa lưu vào bản giấy mời của phiên hay chỉ tạm thời? | 1 | PO / BA |
| Q-HKG-194 | Giấy mời & Email | BMTPH_105 (#4310) yêu cầu mở / xem tệp 45–50MB không giật lag nhưng không ghi ngưỡng. Ngưỡng thời gian hiện trang đầu cho tệp 45–50MB (và điều kiện mạng đo) là bao nhiêu giây? | 1 | PO |
| Q-HKG-195 | Giấy mời & Email | CHGES_3–4 ghi thứ tự Tab trong khối email «phải qua trái, dưới lên trên» — ngược thói quen thông thường. Phương án 1: đúng như spec. Phương án 2: trái qua phải, trên xuống dưới (Tiêu đề email → Chọn mẫu email → nội dung). | 1 | BA |
| Q-HKG-198 | Giấy mời & Email | Tài liệu nêu «Cấu hình gửi Email/SMS» nhưng form phiên chỉ có công tắc «Gửi Email». Phương án 1: SMS đã bỏ khỏi phạm vi (sửa tài liệu). Phương án 2: SMS chưa làm, sẽ có ở bản sau (giữ case chờ). | 1 | PO |
| Q-HKG-203 | Sơ đồ chỗ ngồi | Thành phần đã ủy quyền hiển thị thế nào trong sơ đồ? Spec SĐCN-TD_97 / SĐCN-TD_100 bị cắt ở «Nếu ủy quyền thì sẽ hiện…». Hiện (a) người ủy quyền, (b) người được ủy quyền, hay (c) cả hai kèm nhãn ủy quyền? | 1 | BA |
| Q-HKG-204 | Sơ đồ chỗ ngồi | «Đồng bộ từ phiên họp» ở sơ đồ của nội dung (SĐCN-CH_9) là (a) chép một lần tại thời điểm bấm, hay (b) liên kết — sửa sơ đồ phiên thì sơ đồ nội dung đổi theo? | 1 | BA / Dev |
| Q-HKG-219 | Thư viện tài liệu | Thư viện có hỗ trợ di chuyển / sao chép tệp giữa các thư mục (kéo thả, Cắt / Sao chép / Dán ở menu chuột phải) không? Phương án 1: có — cần quy tắc trùng tên ở thư mục đích. Phương án 2: không — ẩn mọi thao tác liên quan. | 1 | PO / Dev |
| Q-HKG-223 | Sơ đồ chỗ ngồi | Bộ nhãn vai trò chuẩn cho toàn hệ là gì? Popup sơ đồ hiện «Thư kí» (khảo sát 2026-10-08) và ma trận quyền của khách cũng viết «Thư kí», trong khi report SĐCN, form phiên và tên tài khoản dùng «Thư ký». (a) «Thư kí» ở ma trận quyền là chủ ý — nhãn chuẩn là «Thư kí», hay (b) lỗi gõ — nhãn chuẩn là «Thư ký»? Theo D-29 HKG_SDC_15 hiện chấm Failed với «Thư kí». Ngoài ra «Cá nhân tham gia» / «Người hỗ trợ» trên UI có phải tên chính thức thay «Người tham gia» / «Hỗ trợ» trong report không? | 1 | BA phía khách |
| Q-HKG-225 | Kết luận | Mẫu văn bản kết luận lấy những gì từ phiên: nội dung phiên (ND1, ND2), danh sách kết luận đã tạo ở tab «Kết luận», hay cả hai? Kết luận tạo / sửa sau khi đã lưu văn bản có cập nhật vào văn bản không? (Report KL_40 chỉ liệt kê Tiêu đề, Thành phần tham dự, Nội dung, Biểu quyết.) | 1 | BA |
| Q-HKG-229 | Thư viện tài liệu | `admin_A` (quản trị) có được xem Thư viện cá nhân của người dùng khác (lưới hoặc ô tìm kiếm) không? HDSD người dùng v2.4 III.3.12.3 ghi tài liệu cá nhân «chỉ hiển thị với cá nhân đó», nhưng quyền quản trị rộng hơn chưa ai chốt. Phương án 1: không — admin thấy là lộ dữ liệu cá nhân (Failed). Phương án 2: có — quản trị được xem để hỗ trợ / kiểm soát. | 1 | BA / PO |
| Q-HKG-226 | Kết luận | Trong phiên Đang diễn ra, Cá nhân tham gia / Khách mời xem kết luận ở đâu: panel Điều hành › tab «Kết luận» (giống Chủ trì, ẩn nút), hay màn khác? Có thấy kết luận theo thời gian thực không? (Ma trận «Thao tác cho màn hình tham gia» dòng 75 cho quyền «Xem» nhưng chưa chỉ màn; Q-HKG-206 (b) chỉ hỏi phần sau khi phiên kết thúc.) | 0 | BA |
| Q-HKG-227 | Thư viện tài liệu | Được phép dùng Thư viện cá nhân của 3 tài khoản test (`admin_A`, `chu_tri`, `thanh_vien`) để tạo / xóa thư mục và tệp QA không, hay cần tài khoản riêng chỉ dùng cho thư viện? Thư viện cá nhân của 3 tài khoản này trên hệ test hiện có dữ liệu thật (không phải `QA-AUTOTEST`) không? Các case xóa nhiều dòng (HKG_TVT_71–74) và bước «Sau case» xóa theo kết quả tìm kiếm — nếu tìm kiếm khớp lỏng (Q-HKG-217) thì có rủi ro xóa nhầm. Tạm thời: chỉ xóa dòng có đúng tiền tố `QA-AUTOTEST <MÃ> <RUN_ID>`, chụp lưới Thư viện cá nhân trước lô làm mốc. | 0 | QA lead / chủ môi trường |

### Câu cũ wave 6 cũng chờ (R-29)

| Mã | Số TC wave 6 chờ |
|---|---:|
| Q-HKG-25 | 49 |
| Q-HKG-45 | 20 |
| Q-HKG-55 | 8 |
| Q-HKG-68 | 7 |
| Q-HKG-106 | 7 |
| Q-HKG-38 | 6 |
| Q-HKG-16 | 6 |
| Q-HKG-107 | 6 |
| Q-HKG-76 | 5 |
| Q-HKG-01 | 4 |
| Q-HKG-167 | 4 |
| Q-HKG-26 | 4 |
| Q-HKG-145 | 4 |
| Q-HKG-81 | 4 |
| Q-HKG-72 | 3 |
| Q-HKG-85 | 3 |
| Q-HKG-94 | 2 |
| Q-HKG-135 | 2 |
| Q-HKG-132 | 2 |
| Q-HKG-58 | 2 |
| Q-HKG-59 | 2 |
| Q-HKG-117 | 2 |
| Q-HKG-130 | 1 |
| Q-HKG-137 | 1 |
| Q-HKG-70 | 1 |
| Q-HKG-108 | 1 |
| Q-HKG-37 | 1 |


---

## testcases/imeeting/questions_wave7_20261009.md

## Câu hỏi wave 7 — Đăng nhập · Trang chủ · Lịch họp · Nhắn tin & Hỗ trợ · Phân quyền tổng

> Sổ gốc là `pending/README.md` (K-03). File này là bản trích để gửi BA/PO/Dev, xếp theo số TC bị ảnh hưởng (đếm trên 312 TC wave 7). Chốt câu nào thì làm đủ 3 việc ở `pending/README.md`, không sửa ở đây.
>
> «Số TC chờ» đếm mọi case wave 7 có nhắc mã câu hỏi. Q-HKG-230…270 mở từ blueprint và review Jordan wave 7 — QA ủy quyền bỏ cổng duyệt (D-30). Các câu cũ được bổ sung ý sau review ghi ở `pending/README.md` (dòng «Bổ sung (wave 7, review Jordan)»).

### Câu mở mới trong wave 7

| Mã | Sheet | Câu hỏi | Số TC chờ | Hỏi ai |
|---|---|---|---:|---|
| Q-HKG-268 | Nhắn tin & Hỗ trợ | Khảo sát UI 2026-10-09: panel Hỗ trợ (tiêu đề «Hỗ trợ», 4 tab «Tất cả / Chưa xử lý / Đang xử lý / Đã hoàn thành», rỗng «Chưa có yêu cầu hỗ trợ») của chu_tri không có nút tạo yêu cầu. Ai tạo yêu cầu hỗ trợ và từ đâu: (a) thanh_vien / khách mời bấm nút ở màn hình khác (vd icon trong phòng, trang chủ, menu)? (b) chỉ tạo qua API / hệ thống khác? (c) chu_tri không được tạo, chỉ xử lý? (d) bốn tab có phải chính là tập trạng thái yêu cầu (Chưa xử lý → Đang xử lý → Đã hoàn thành) không? PA1: mọi người tham gia phiên tạo từ nút trong phòng, chu_tri / ho_tro chỉ xử lý; bốn tab = bốn trạng thái. PA2: yêu cầu do hệ thống khác sinh, không có nút tạo trên web. | 15 | BA / PO |
| Q-HKG-238 | Trang chủ | Chuông thông báo: (a) [đã trả lời: có chuông «Thông báo» + huy hiệu số nguyên ở header mọi alias, KS 2026-10-09; chu_tri 63, thanh_vien 63, ho_tro 50, admin_A «99+»] huy hiệu đếm chưa đọc hay tổng; (b) mỗi sự kiện nào sinh thông báo (Công bố, sửa phiên, Hủy, nhắc giờ họp) và đếm theo thông báo chưa đọc hay tổng; (c) chữ thông báo mời (mẫu câu); (d) cơ chế đã đọc: bấm vào thông báo hay mở danh sách; có «Đánh dấu tất cả đã đọc» không; (e) thứ tự danh sách (mới nhất ở đầu?); (f) huy hiệu khi không còn chưa đọc: ẩn hay hiện 0, chữ danh sách rỗng; (g) cập nhật tức thời (SignalR) hay phải F5; (h) hủy phiên có gửi thông báo hủy không, thông báo mời cũ còn hay bị gỡ. PA1: có chuông, đếm chưa đọc, bấm là đã đọc, mới nhất ở đầu, cập nhật tức thời. PA2 (chỉ app mobile, web không có chuông) không còn — chuông đã thấy. | 11 | BA / Dev |
| Q-HKG-249 | Nhắn tin & Hỗ trợ | Quy tắc nhập Nhắn tin / Hỗ trợ (spec chỉ có tên UC, không có ngưỡng): (a) tin nhắn / yêu cầu rỗng hoặc chỉ khoảng trắng: chặn hay cho gửi; (b) độ dài tối đa tin nhắn và nội dung yêu cầu (số ký tự); (c) Enter gửi hay xuống dòng, Shift+Enter làm gì; (d) cắt khoảng trắng đầu / cuối không; (e) tệp đính kèm: định dạng và dung lượng cho phép; (f) có giới hạn tần suất gửi (chống spam) không, nếu có là bao nhiêu tin trong bao lâu. PA1: chặn rỗng / trắng, giữ nguyên xuống dòng, cắt khoảng trắng đầu cuối, tối đa 2.000 ký tự, Enter gửi, Shift+Enter xuống dòng. PA2: số khác do BA chốt. | 11 | BA |
| Q-HKG-230 | Đăng nhập | Chữ thông báo của trang đăng nhập: (a) sai thông tin đăng nhập — IMPACT 2026-10-06 thấy tiếng Anh «Invalid username or password!»; (b) bỏ trống ô bắt buộc; (c) tên không tồn tại và sai mật khẩu có bắt buộc dùng cùng một thông báo (không lộ tài khoản có tồn tại); (d) tên toàn khoảng trắng coi như trống hay như tên sai. PA1: Việt hóa, một thông báo chung «Tên đăng nhập hoặc mật khẩu không đúng». PA2: giữ thông báo mặc định của thư viện (ABP / OpenIddict). | 9 | BA / Dev |
| Q-HKG-237 | Trang chủ | [Đã thu hẹp theo khảo sát 2026-10-09: (a) đã thấy lời chào, ô thống kê «Lịch cá nhân» (Hôm nay / Tuần này / Đang diễn ra), «Phiên họp hôm nay», «Phiên họp sắp tới», «Lối tắt»; (b) thẻ có giờ bắt đầu, giờ kết thúc, badge, tiêu đề, phòng; (e) chữ rỗng «Không có phiên họp hôm nay» / «Không có phiên họp sắp tới».] Nội dung trang chủ `/admin` còn hỏi: (a') định nghĩa các ô thống kê — ô «Đang diễn ra 2» trong khi hai thẻ phiên hôm nay đều badge «Công bố» (cùng định nghĩa hay khác, tính theo giờ hay theo trạng thái); (c) phạm vi phiên theo vai trò — thanh_vien chỉ thấy phiên mình được mời hay thấy cả phiên không liên quan, admin_A thấy phiên mình chỉ tạo (không là thành phần) không (Observed Q-HKG-94: chu_tri / quan_ly thấy cả 12 phiên ở lưới); (d) phiên đã hủy: thẻ mất hay còn kèm «Đã hủy»; (e) chữ rỗng của ô thống kê / khối khi số khác 0 mà không có thẻ (chưa gặp); (f) link «Xem tất cả» và thẻ «Lối tắt» dẫn đi đâu (nhãn đã thấy, URL đích chưa). PA1: Trang chủ chỉ liệt kê phiên người đó là thành phần, phiên hủy ẩn, có chữ rỗng riêng. PA2: Trang chủ liệt kê theo phạm vi lưới Phiên họp (Q-HKG-94). | 8 | BA / PO |
| Q-HKG-254 | Phân quyền tổng | Hiệu lực khi đổi quyền giữa chừng: khi quản trị gỡ một người khỏi thành phần phiên, đổi Chủ trì / Thư ký sang người khác, đổi vai trò hoặc vô hiệu hóa tài khoản trong lúc người đó đang đăng nhập và đang mở màn hình. (a) Hiệu lực ngay ở request kế tiếp (server kiểm quyền mỗi request, không tin token / cache cũ); (b) chỉ có hiệu lực sau khi đăng nhập lại hoặc token hết hạn (cần nêu thời hạn token). Cũng cần: thêm người vào phiên Công bố, người đó đang đăng nhập thì F5 có thấy phiên ngay không. Hiện web không có màn quản lý người dùng / nhóm quyền (Q-HKG-45) — nếu có đường khác để đổi vai trò (API, công cụ quản trị) đề nghị cho biết. | 8 | BA / Dev |
| Q-HKG-269 | Nhắn tin & Hỗ trợ | Khảo sát UI 2026-10-09: ho_tro mở phiên «Công bố» chỉ thấy màn chờ (Thông tin, Nội dung, Tài liệu phiên họp, … «Tham gia phiên họp»), vào phòng thì thanh công cụ đáy chỉ có «logout» — không có panel Hỗ trợ; chu_tri, thu_ky vào được. ho_tro vào phòng và dùng panel Hỗ trợ bằng cách nào: (a) chỉ khi phiên «Đang diễn ra» (cần sửa L-02 trước)? (b) vào từ màn / menu khác? (c) có phải ho_tro cần được thêm vào phiên với vai trò «Người hỗ trợ» (đã dùng khi dựng) hay vai trò khác? PA1: ho_tro chỉ thấy panel khi phiên Đang diễn ra. PA2: ho_tro có màn xử lý yêu cầu riêng ngoài phòng họp. | 8 | BA / Dev |
| Q-HKG-245 | Lịch họp | Màn «QL lịch đơn vị» (`/admin/organization-unit-calendar-managers`, admin_A): (a) Một đơn vị có được nhiều người QL lịch cùng lúc không; một người QL nhiều đơn vị được không? (b) Thêm cùng một người lần 2: chặn trùng hay nhân đôi dòng; chữ báo lỗi? (c) Bấm Lưu khi chưa chọn người: chặn (chữ lỗi) hay lưu dòng rỗng? (d) Có chức năng sửa dòng (đổi người) hay chỉ thêm / gỡ? (e) Form có ô chữ tự do nào không, giới hạn độ dài? (f) Chữ hộp xác nhận gỡ, toast thêm / gỡ thành công? Phương án 1: nhiều người / nhiều đơn vị đều được; chặn trùng bằng thông báo «đã tồn tại»; bắt buộc chọn người; chỉ thêm / gỡ, không sửa. Phương án 2: mỗi đơn vị đúng 1 người QL (thêm người mới thay người cũ). | 7 | BA / Dev |
| Q-HKG-242 | Lịch họp | Định dạng hiển thị của lịch (spec UC lịch họp không ghi): (a) Nhãn thanh công cụ và tên thứ / tháng phải là tiếng Việt (Hôm nay · Ngày · Tuần · Tháng · Năm · Lịch trình …) hay chấp nhận tiếng Anh như UI mới (Today · Day · Week · Month · Year · Agenda — khảo sát 2026-10-08)? (b) Chế độ mặc định khi mở lịch, ngày đầu tuần (Thứ Hai hay Chủ nhật), định dạng ngày và giờ (24h hay 12h), chữ khi khoảng không có phiên? (c) Chế độ Year đánh dấu ngày có phiên thế nào và bấm ngày thì chuyển chế độ nào? (d) Khi chuyển Month → Day thì mở ngày nào? (e) Múi giờ: lịch hiển thị theo giờ máy chủ cố định (UTC+7) hay theo múi giờ của máy người dùng? Phương án 1: tiếng Việt toàn bộ, tuần bắt đầu Thứ Hai, 24h, múi giờ cố định UTC+7. Phương án 2: giữ nhãn tiếng Anh của thư viện lịch, còn lại như 1. | 6 | BA / Dev |
| Q-HKG-247 | Nhắn tin & Hỗ trợ | Ma trận quyền «Thao tác cho màn hình tham gia» không có dòng Nhắn tin / Hỗ trợ. Vai trò nào thấy icon và dùng được panel Nhắn tin (thu_ky, thanh_vien, ho_tro, khách mời)? Vai trò nào thấy icon và dùng được panel Hỗ trợ? Riêng Hỗ trợ: thanh_vien có thấy yêu cầu của người khác không, và ai được đổi trạng thái / thêm ghi chú (chỉ ho_tro, hay cả chu_tri, thu_ky)? PA1: mọi người trong phòng dùng Nhắn tin; Hỗ trợ — mọi người gửi và chỉ thấy yêu cầu của mình, chỉ ho_tro xử lý. PA2: chỉ chu_tri, thu_ky, ho_tro dùng Hỗ trợ. | 6 | BA / PO |
| Q-HKG-248 | Nhắn tin & Hỗ trợ | Phạm vi hội thoại Nhắn tin: (a) hội thoại chung theo từng phiên, hay một hội thoại cho cả hệ thống; (b) nhắn riêng giữa hai người — ai thấy được ngoài hai người đó (quản trị viên hệ thống?); (c) xóa hội thoại chỉ ẩn ở người xóa hay xóa hẳn với mọi người; (d) khi phiên kết thúc: còn xem và còn gửi tin không; (e) tin nhắn có mất theo phiên khi xóa phiên không (để biết dọn dữ liệu test). PA1: hội thoại gắn với phiên, riêng tư tuyệt đối, xóa là ẩn ở người xóa, phiên kết thúc thì chỉ xem. PA2: hội thoại toàn hệ thống, không gắn phiên. | 6 | BA / Dev |
| Q-HKG-235 | Đăng nhập | Quy tắc ô tên đăng nhập và mật khẩu: độ dài tối đa của ô tên; có cắt khoảng trắng đầu / cuối không; tên có phân biệt HOA / thường không; có đăng nhập bằng email được không (ô mang tên `UserNameOrEmailAddress`); ô mật khẩu có cho dán không; `autocomplete` có cho trình duyệt gợi ý lưu mật khẩu không. | 5 | Dev / BA |
| Q-HKG-250 | Nhắn tin & Hỗ trợ | Vòng đời yêu cầu hỗ trợ: (a) tên và tập trạng thái (vd Mới → Đang xử lý → Đã xử lý) và trạng thái ban đầu; (b) có cho đổi ngược trạng thái, hoặc sửa / thêm ghi chú sau khi đã xử lý xong; (c) ghi chú hỗ trợ — người gửi yêu cầu (chu_tri) có xem được không; (d) ai được xóa yêu cầu và ở trạng thái nào được xóa. PA1: Mới → Đang xử lý → Đã xử lý, không đổi ngược, ghi chú người gửi xem được, người gửi chỉ xóa yêu cầu còn «Mới». PA2: ghi chú nội bộ chỉ ho_tro xem. | 5 | BA / PO |
| Q-HKG-251 | Nhắn tin & Hỗ trợ | Thu hồi / sửa tin và thông báo: (a) ai được thu hồi và sửa tin (chỉ người gửi, hay cả chu_tri / quản trị hội thoại), có thời hạn sau khi gửi không; (b) sau thu hồi hiển thị biến mất hay «Tin nhắn đã thu hồi»; (c) sau sửa có nhãn «đã chỉnh sửa» không; (d) khi panel Nhắn tin đóng mà có tin mới: dấu báo nào (badge số, chấm, toast, âm thanh); (e) tắt thông báo hội thoại tắt những dấu báo nào. PA1: chỉ người gửi thu hồi / sửa, không thời hạn, thu hồi hiện «Tin nhắn đã thu hồi», sửa hiện «đã chỉnh sửa», dấu báo là badge số trên icon. PA2: chu_tri thu hồi được tin của người khác. | 5 | BA / PO |
| Q-HKG-231 | Đăng nhập | Quên mật khẩu trên web: có chức năng không; ô nhập nhận email hay tên đăng nhập; gửi mã OTP hay liên kết đặt lại; chữ báo bắt buộc / sai định dạng; khi email không tồn tại hệ báo gì (PA1: câu chung «nếu email tồn tại sẽ nhận được thư» — không lộ tài khoản; PA2: báo «email không tồn tại»). Đề nghị cấp một tài khoản test riêng được phép đổi mật khẩu kèm hộp thư test đọc được. | 4 | Dev / QA |
| Q-HKG-232 | Đăng nhập | Sau khi đăng nhập từ một URL được bảo vệ (vd `/admin/scheduler`), hệ quay về đúng trang đã yêu cầu (returnUrl) hay luôn về Trang chủ? Tham số chuyển hướng trỏ miền ngoài hoặc `javascript:` xử lý thế nào (PA1: bỏ qua, về Trang chủ; PA2: báo lỗi tham số)? Mở trang đăng nhập khi đã đăng nhập thì sao? | 4 | BA / Dev |
| Q-HKG-233 | Đăng nhập | Hành vi phiên đăng nhập: (a) có ô «Ghi nhớ» không, tick thì phiên giữ bao lâu sau khi đóng trình duyệt; (b) cùng tài khoản đăng nhập ở nơi thứ hai thì phiên cũ còn hay bị đăng xuất (PA1: cho nhiều phiên; PA2: chỉ một phiên); (c) đăng xuất có hộp xác nhận không; (d) đăng xuất ở một tab thì tab khác bị đẩy ra ngay hay chỉ khi gọi API. | 4 | BA / Dev |
| Q-HKG-241 | Lịch họp | Lịch họp cá nhân (`/admin/scheduler`) hiện những phiên nào cho một người? (a) Phiên ở trạng thái Bản nháp / Chờ duyệt / Từ chối duyệt có người trong thành phần có hiện trên lịch người đó không (CHNND_148 chỉ nói lời mời gửi khi Công bố)? (b) Phiên Công bố rồi bị «Hủy phiên họp» (chưa xóa): còn trên lịch không; còn thì hiện trạng thái «Đã hủy» hay giữ màu cũ? (c) Người chỉ là người tạo phiên (admin) mà không có trong thành phần: có hiện trên lịch của họ không? (d) Một người được mời vừa cá nhân vừa qua đơn vị (mọi tài khoản đều thuộc Phòng CNTT — D-22): lịch hiện 1 hay 2 sự kiện? Phương án 1: chỉ phiên Công bố / Đang diễn ra / Hoàn thành mà người đó có tên (cá nhân hoặc qua đơn vị), mỗi phiên đúng 1 sự kiện; phiên Đã hủy hiện với nhãn «Đã hủy». Phương án 2: như 1 nhưng phiên Đã hủy ẩn khỏi lịch. | 4 | BA / PO |
| Q-HKG-243 | Lịch họp | Màu sự kiện trên lịch theo trạng thái tham dự (CHÚ THÍCH có 4 mục: Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền): (a) Người nhận ủy quyền (cá nhân) CHƯA bấm «Đồng ý ủy quyền»: phiên có hiện trên lịch của họ không, màu nào? (b) Người ủy quyền sau khi người nhận Đồng ý: phiên còn trên lịch không, màu «Vắng mặt», «Được ủy quyền» hay giữ nguyên? (c) Ủy quyền từ đơn vị cho một cá nhân: lịch cá nhân của người đó dùng màu nào? (d) Lịch đơn vị sau khi đơn vị xác nhận tham gia: có CHÚ THÍCH và màu theo trạng thái của đơn vị không (liên quan Q-HKG-111, Q-HKG-122)? Phương án 1: (a) hiện màu «Được ủy quyền» ngay khi được chọn; (b) phiên còn, màu «Vắng mặt»; (c) «Được ủy quyền». Phương án 2: (a) chỉ hiện sau khi Đồng ý; (b) phiên mất khỏi lịch người ủy quyền. | 4 | BA |
| Q-HKG-244 | Lịch họp | Phạm vi Lịch họp đơn vị (`/admin/scheduler-organization`): (a) Phiên chỉ mời cá nhân (không thêm đơn vị) mà cá nhân đó thuộc đơn vị của người QL lịch có hiện trên lịch đơn vị không (sheet «Quản lý lịch đơn vị» dòng 9 chỉ ghi “Xem danh sách lịch họp của đơn vị”)? (b) admin_A (không là QL lịch của đơn vị nào) có menu «Lịch họp đơn vị» không; mở URL thì thấy gì? (c) Người QL nhiều đơn vị: màn lịch có ô chọn / chuyển đơn vị không, hay gộp mọi đơn vị (UC ghi chú “Chuyển đổi giữa các đơn vị?”)? Phương án 1: lịch đơn vị chỉ gồm phiên có MỜI ĐƠN VỊ đó; admin_A không có menu; người QL nhiều đơn vị có ô chọn đơn vị. Phương án 2: lịch đơn vị gồm cả phiên có cá nhân thuộc đơn vị; admin_A xem được mọi đơn vị. | 4 | BA / PO |
| Q-HKG-253 | Phân quyền tổng | Quyền thật của vai trò «Hỗ trợ» (ho_tro) trong phòng họp: các sheet ma trận mâu thuẫn nhau. (1) Sheet màn chờ: Hỗ trợ có Đồng ý, Báo vắng, Ủy quyền cá nhân, Tham gia phiên họp. (2) Sheet màn tham gia: Hỗ trợ chỉ có Xem màn chờ, Xem chi tiết cuộc họp, Điểm danh cá nhân, Ủy quyền cuộc họp; KHÔNG có Xác nhận tham gia, đăng ký phát biểu, biểu quyết, ghi chú cá nhân, xem tài liệu, xem kết luận. (3) README §2 nói «xem mọi thứ + thực hiện hỗ trợ; không thêm/sửa tài liệu». (4) Giao diện hiện tại (IMPACT 2026-10-06 §5.1): ho_tro có ô «Nhập nội dung phát biểu…», panel Thành phần, Ghi chú. Câu hỏi: Hỗ trợ trong phòng được làm gì? PA1: theo sheet màn tham gia (chặt) — giao diện đang hiện thừa nút; PA2: theo README/giao diện (rộng) — sheet màn tham gia thiếu cột. Lưu ý khảo sát UI 2026-10-09: `ho_tro` không vào được phòng khi phiên «Công bố» (chỉ thấy màn chờ, thanh công cụ đáy chỉ có «logout»), nên ý «giao diện đang hiện thừa nút» ở trên chưa kiểm chứng được; xem thêm Q-NEW-PQ-9. | 4 | BA |
| Q-HKG-246 | Lịch họp | Lịch họp cá nhân chỉ để xem hay có thao tác sửa trực tiếp? UC lịch cá nhân chỉ có «Xem». Thư viện lịch cho phép (a) double-click ô trống để mở hộp tạo sự kiện, (b) kéo thả sự kiện sang giờ khác, (c) kéo giãn mép dưới sự kiện, (d) phím Delete xoá sự kiện. Các thao tác này phải bị tắt hẳn (lịch chỉ đọc) hay được phép nhưng chỉ người có quyền sửa phiên mới lưu được? Phương án 1: lịch chỉ đọc — mọi thao tác trên bị tắt, không gọi API ghi. Phương án 2: cho thao tác với Chủ trì / Thư ký, và sửa giờ phiên Công bố vẫn phải qua duyệt lại (CHNND_165). | 3 | BA / Dev |
| Q-HKG-256 | Phân quyền tổng | Mã HTTP khi truy cập tài nguyên không được phép qua API: (a) 403 cho cả «có tồn tại nhưng không có quyền» và 401 cho chưa đăng nhập; (b) 404 cho tài nguyên người gọi không có quyền thấy (ẩn sự tồn tại, chống dò id); (c) thân phản hồi lỗi không chứa tên bảng / đường dẫn máy chủ / số bản ghi. Hiện chưa có quy ước nên các case chỉ chấm sàn «4xx, không 2xx, không 5xx» và ghi nhận mã thực tế. | 3 | Dev / BA |
| Q-HKG-236 | Đăng nhập | Token sau đăng xuất: bị thu hồi ngay phía server (request cũ trả 401) hay vẫn dùng được tới khi hết hạn; đăng xuất có xóa token khỏi Local / Session Storage không; thời hạn sống của access token (liên quan Q-HKG-39). | 2 | Dev |
| Q-HKG-240 | Trang chủ | Menu người dùng ở góc phải header (khảo sát chưa thấy): có những mục nào (Thông tin tài khoản, Đổi mật khẩu, Ngôn ngữ, Đăng xuất), màn «Thông tin tài khoản» hiện trường nào và có sửa được không, vì sao `/Account/Manage` trả 500 (IMPACT §3, SM_81) — lỗi hay route bỏ. PA1: có màn thông tin tài khoản nội bộ trong `/admin`, `/Account/Manage` bỏ. PA2: giữ `/Account/Manage` và phải sửa lỗi 500. | 2 | BA / Dev |
| Q-HKG-234 | Đăng nhập | Web có cho tự đăng ký tài khoản không? Figma mobile có «Chưa có tài khoản? Đăng ký ngay» (REVIEW-mobile-vs-desktop §4.1). PA1: web không có, tài khoản do quản trị tạo; PA2: web có đăng ký — cần spec form đăng ký riêng. | 1 | PO |
| Q-HKG-239 | Trang chủ | Mục menu «Tải ứng dụng»: bấm vào thì làm gì — tải thẳng tệp cài đặt (APK / IPA), mở trang chọn hệ điều hành, hiện mã QR hay chuyển sang cửa hàng ứng dụng; đường dẫn đích; tên và dung lượng tệp; vai trò nào thấy (khảo sát wave 6: mục có ở menu mọi vai trò). | 1 | BA / Dev |
| Q-HKG-252 | Phân quyền tổng | Vai trò «Người quản trị cuộc họp» (Quản trị — Thao tác quản trị phiên họp: «Xem tất cả», «Sửa tất cả (UpdateSuper)», «Quản trị tài liệu: Xem / Sửa tất cả tài liệu»): trong file «Thao tác cho từng thành phần tham gia.xlsx», sheet màn quản trị, các dòng 15–28 KHÔNG có dấu x ở cột nào (cột «Người quản trị cuộc họp» rỗng) dù mô tả nói vai trò này làm được tất cả. (a) Cột bị bỏ trống do sót — vai trò có đủ mọi quyền ở các dòng 15–28; (b) vai trò này không có trong hệ iMeeting web (admin_A thay thế). Đề nghị chỉ rõ tài khoản/nhóm quyền nào là «Người quản trị cuộc họp» trên môi trường test để dựng tài khoản (Q-HKG-01). | 1 | BA |
| Q-HKG-255 | Phân quyền tổng | Một người mang nhiều vai trò trong cùng phiên (ví dụ Người tham gia + Người chuẩn bị tài liệu + Người duyệt tài liệu của một chủ đề; hoặc Chủ trì + Người tham gia): quyền cuối cùng là hợp của các quyền (union), quyền cao nhất, hay có ưu tiên theo thứ tự nào. Đồng thời, khi hai vai trò xung đột (ví dụ vừa tải tài liệu vừa là người duyệt chính tài liệu đó) có được tự duyệt tài liệu của mình không. Chưa có quy tắc gộp thì các case chỉ ghi nhận hành vi thực tế. | 1 | BA |
| Q-HKG-257 | Phân quyền tổng | Danh bạ người dùng ở ô chọn thành phần phiên, ô chọn người ủy quyền, ô chọn điều hành phiếu: vai trò nào được tra cứu toàn bộ người dùng hệ thống; mỗi dòng được trả những trường nào (tên, đơn vị, email, số điện thoại); có giới hạn theo đơn vị của người gọi không. PA1: mọi người dùng đăng nhập đều tra được tên + đơn vị, không trả email; PA2: chỉ người có quyền tạo phiên / điều hành mới tra cứu được. | 1 | BA / PO |
| Q-HKG-259 | Trang chủ | Menu trái của `quan_ly` đã quan sát (KS 2026-10-09): Phiên họp, Loại phiên họp, Phòng họp, Lịch họp cá nhân, Lịch họp đơn vị, Phiếu lấy ý kiến, Phiếu của tôi, Thư viện tài liệu, Tải ứng dụng; không có Khách mời, Mẫu phiếu, QL lịch đơn vị (route QL lịch đơn vị bị chặn). Còn hỏi: bộ mục này có đúng thiết kế không, riêng việc `quan_ly` có «Lịch họp đơn vị» nhưng không có «QL lịch đơn vị» (D-26 gán quản lý lịch đơn vị cho quan_ly?). PA1: đúng thiết kế như đã thấy. PA2: quan_ly phải có thêm «QL lịch đơn vị» theo D-26. | 1 | BA / PO |
| Q-HKG-267 | Nhắn tin & Hỗ trợ | Khảo sát UI 2026-10-09: bấm icon «Trò chuyện» (message) trên thanh công cụ phòng họp chỉ hiện toast «Tính năng đang phát triển», không mở panel (lượt 1); lượt 2 thanh công cụ của chu_tri, thu_ky không còn icon này. Nhắn tin (UC Chat, TGPH dòng 116–140) còn nằm trong phạm vi nghiệm thu đợt này không, hay bị ẩn / bật theo cờ tính năng (cờ ở đâu, mặc định bật hay tắt)? Khi nào có bản có panel Nhắn tin để chạy lại các lá Nhắn tin đang Blocked? PA1: ngoài phạm vi đợt này, giữ Blocked tới khi có bản phát triển xong. PA2: trong phạm vi, icon ẩn / hiện theo cờ; BA nêu cờ và điều kiện hiện. | 1 | BA / Dev |
| Q-HKG-258 | Đăng nhập | Tài khoản bị vô hiệu hóa hoặc hết hạn đăng nhập: hệ báo thông báo gì, có phân biệt với «sai thông tin đăng nhập» không (PA1: cùng một thông báo chung — không lộ trạng thái tài khoản; PA2: thông báo riêng)? Đề nghị cấp một tài khoản test ở trạng thái vô hiệu hóa kèm thông báo mong đợi. | 0 | BA / Dev |
| Q-HKG-260 | Lịch họp | Một người có hai phiên «Công bố» chồng giờ nhau: hệ thống chặn, cảnh báo hay cho phép? Khi Công bố có cảnh báo trùng lịch cho người dự không? PA1: cho phép, không cảnh báo. PA2: cảnh báo khi Công bố. | 0 | BA |
| Q-HKG-261 | Lịch họp | Tham số `meetingId` trên URL `/admin/scheduler?meetingId=…` có bằng `id` phiên trong API `meeting-config` không? | 0 | Dev |
| Q-HKG-262 | Nhắn tin & Hỗ trợ | Thời gian thực của Nhắn tin / Hỗ trợ: tin nhắn, yêu cầu hỗ trợ và trạng thái mới có bắt buộc tự hiện ở người khác mà không cần F5 không, và trong bao lâu (độ trễ tối đa BA ghi số)? PA1: tự hiện, độ trễ do BA ghi số; PA2: chỉ cần F5 / mở lại panel. Spec TGPH dòng 121 chỉ có tên UC. | 0 | BA / Dev |
| Q-HKG-263 | Nhắn tin & Hỗ trợ | Nhóm trò chuyện: (a) người tạo nhóm có tự là thành viên và quản trị viên mặc định không; (b) số thành viên tối thiểu; (c) có cho tên nhóm trùng không; (d) ai ghim / bỏ ghim tin (mọi thành viên hay chỉ quản trị viên); (e) thành viên tự rời nhóm thì quản trị viên cuối cùng xử lý thế nào. | 0 | BA / PO |
| Q-HKG-264 | Phân quyền tổng | Người dùng không có quyền quản trị (thanh_vien, chu_tri…) có được đọc danh sách tra cứu Loại phiên họp và Phòng họp (phục vụ bộ lọc / ô chọn ở các màn mình được phép, ví dụ Tìm kiếm nâng cao ở «Phiên họp») qua API hay không? Riêng danh sách Khách mời (họ tên, số điện thoại, email): vai trò nào được trả, bộ trường nào? Hiện chưa có tài liệu nên các case chỉ ghi nhận mã HTTP và chỉ chấm Failed khi thân chứa dữ liệu nhạy cảm (Khách mời, email, SĐT, CCCD). | 0 | Dev / BA |
| Q-HKG-265 | Phân quyền tổng | Nhãn «Ủy quyền cá nhân» (ma trận «Thao tác cho từng thành phần tham gia») và nút «Ủy quyền thay mặt» (giao diện) có cùng một chức năng không? | 0 | BA |
| Q-HKG-266 | Trang chủ | Huy hiệu chuông đang lớn (KS 2026-10-09: chu_tri 63, thanh_vien 63, ho_tro 50, thu_ky 53; admin_A hiện «99+»). Cho phép dọn thông báo của các tài khoản QA (đánh dấu tất cả đã đọc / xóa) trước mỗi batch để đo «tăng đúng 1 / 2» từ N0 gần 0, hay chấm theo hiệu N1 − N0 trên số hiện có? Tài khoản N0 nhỏ (nguoi_duyet_tl 6, nguoi_uy_quyen 5) có dùng làm người nhận đối chứng được không (cần thêm vào thành phần phiên)? PA1: dọn trước batch. PA2: chỉ đo hiệu N1 − N0, không dọn. Nếu thông báo có trần hiển thị «99+», case đo số chỉ chạy khi N0 ≤ 96. | 0 | QA / Dev |
| Q-HKG-270 | Phân quyền tổng | Vai trò «Hỗ trợ» (ho_tro) có được vào phòng họp khi phiên đang ở trạng thái «Công bố» không? Khảo sát 2026-10-09 (hai lượt): ho_tro chỉ thấy màn chờ (Thông tin, Nội dung, Tài liệu phiên họp, Phiếu lấy ý kiến, Thành phần tham dự, Tài liệu cá nhân, «Ủy quyền thay mặt», «Báo vắng», «Tham gia phiên họp»), thanh công cụ đáy chỉ có «logout»; chu_tri, thu_ky vào được cùng phiên. (a) Đúng thiết kế — Hỗ trợ không dự họp như người tham gia, quyền của Hỗ trợ trong phòng không áp dụng (các case ho_tro trong phòng bỏ khỏi phạm vi); (b) lỗi / chờ phiên chuyển «Đang diễn ra» (L-02: «Bắt đầu» không đổi trạng thái) hoặc cần gán thêm quyền; nếu (b), nêu điều kiện để ho_tro vào được phòng để chạy các case. | 0 | BA / Dev |

### Câu cũ được tái dùng trong wave 7

| Mã | Số TC wave 7 |
|---|---:|
| Q-HKG-67 | 8 |
| Q-HKG-01 | 4 |
| Q-HKG-94 | 4 |
| Q-HKG-167 | 4 |
| Q-HKG-20 | 3 |
| Q-HKG-111 | 3 |
| Q-HKG-39 | 2 |
| Q-HKG-72 | 2 |
| Q-HKG-70 | 2 |
| Q-HKG-125 | 2 |
| Q-HKG-107 | 2 |
| Q-HKG-85 | 2 |
| Q-HKG-97 | 2 |
| Q-HKG-45 | 2 |
| Q-HKG-112 | 2 |
| Q-HKG-40 | 1 |
| Q-HKG-123 | 1 |
| Q-HKG-49 | 1 |
| Q-HKG-55 | 1 |
| Q-HKG-101 | 1 |
| Q-HKG-104 | 1 |
| Q-HKG-122 | 1 |
| Q-HKG-110 | 1 |
| Q-HKG-76 | 1 |
| Q-HKG-121 | 1 |
| Q-HKG-115 | 1 |
| Q-HKG-54 | 1 |
| Q-HKG-93 | 1 |
| Q-HKG-80 | 1 |
| Q-HKG-118 | 1 |
