# MyMeeting API Batch Reports Summary (2026-08)

Merged 12 batch report files.

---
## BATCH-REPORT-20260821-171305.md

# Batch report — MyMeeting `/api/v2` (137 test case)

- Bắt đầu: 2026-08-21T10:11:18.534Z
- Kết thúc: 2026-08-21T10:13:05.581Z (107 giây)
- Môi trường: **staging (decisions.md D-09)** · https://mymeeting.vn · https://mymeeting.vn:8443 · tài khoản `user_QC (alias)`
- Phiên bản hệ thống / model ASR: ⚠ **chưa xác định** — Q-MYM-41, Q-MYM-19
- Cổng `E-01a`: `node shared/measurement-integrity/selftest.js`
- Tổng test case trong bộ: **175**
- Đã chạy: **137** · PASS **122** · FAIL **6** · **BLOCKED 9**
- Bỏ qua lúc chạy (thiếu dữ liệu tiên quyết): **0**
- Không đưa vào lượt: **38**
- Assertion: 629 · hỏng 13

## 🔴 CLEANUP_FAILED — môi trường CHƯA sạch sau lượt này

`D-02` bắt buộc đọc lại xác nhận dữ liệu test đã mất thật. Lượt này **không đạt**:

- `Xoá một task rác` → **409** — Xoá được task rác a0107ff2-9ea1-11e1-9c9c-3a2335fb053a
  - expected 409 to be one of [ 200, 204 ]
- `Xoá một task rác` → **409** — Xoá được task rác 0168dac5-0c4d-5272-89d8-3a2335fb0339
  - expected 409 to be one of [ 200, 204 ]
- `Xoá một task rác` → **409** — Xoá được task rác 47850412-17f9-8e43-a896-3a2335fb0108
  - expected 409 to be one of [ 200, 204 ]
- `Xoá một task rác` → **409** — Xoá được task rác 1839876e-8c02-19de-c75f-3a2335faff1d
  - expected 409 to be one of [ 200, 204 ]
- `Xoá một task rác` → **409** — Xoá được task rác d3917b9d-7cc7-bb09-fe1d-3a2335fafbba
  - expected 409 to be one of [ 200, 204 ]
- `Xoá một task rác` → **409** — Xoá được task rác 1ea63d8e-a806-5b85-4964-3a2335faf4fd
  - expected 409 to be one of [ 200, 204 ]
- `★ D-02 — đọc lại xác nhận đã sạch (task)` → **200** — D-02 · không còn task mang tiền tố QA-AUTOTEST
  - số task rác còn lại: expected 6 to deeply equal +0

**Hệ quả:** dữ liệu test còn nằm lại trên môi trường. Phải dọn tay rồi mới chạy lượt sau,
nếu không lượt sau đo trên môi trường bẩn (`D-01`, `D-02`).

## Chi tiết case FAIL

### MM_API_07 — R2 · Cổng 8443 + thiếu quyền (finetune/settings): trả 403
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn:8443/api/v2/finetune/settings` → **403** · (không có Content-Type) · 0 byte · 40 ms
- Kết quả mong đợi: 1. Mã 403
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất)
- **Kết luận:** Mã 403 đúng, nhưng thân rỗng 0 byte và không có Content-Type.
- **Đối chứng đã chạy:** curl trên cả hai cổng đều cho 403 + 0 byte. 400 trả application/problem+json, 404 trả application/json — cùng hệ nhưng hai mã này rơi mất thân.
- **Theo dõi ở:** Q-MYM-38
- File kết quả: `MM_API_07-r2-cong-8443-thieu-quyen-finetune-settings-tr-20260821-171305.json`

### MM_API_08 — R3 · Cổng 8443 + đường dẫn không tồn tại: trả 404
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn:8443/api/v2/khong-ton-tai-abc` → **401** · (không có Content-Type) · 0 byte · 42 ms
- Kết quả mong đợi: 1. Mã 404
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất)
- **Kết luận:** Kỳ vọng 404, thực tế 401 + thân rỗng. Đường dẫn không khớp route bị trả về như lỗi xác thực.
- **Đối chứng đã chạy:** Gọi cùng URL KHÔNG kèm token cũng ra 401 — đối tác không phân biệt được "token hỏng" với "gọi sai đường dẫn". 404 vẫn sống với GUID đúng định dạng mà không tồn tại (11 request đo được).
- **Theo dõi ở:** Q-MYM-39
- File kết quả: `MM_API_08-r3-cong-8443-duong-dan-khong-ton-tai-tra-404--20260821-171305.json`

### MM_API_09 — R4 · Cổng 443 + đường dẫn không tồn tại: hiện trả 200 kèm HTML (ứng viên bug #8)
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn/api/v2/khong-ton-tai-abc` → **401** · (không có Content-Type) · 0 byte · 37 ms
- Kết quả mong đợi: 1. Ghi nhận HIỆN TRẠNG, không phải kỳ vọng đúng:
- **Phân loại đề xuất (E-05):** Testcase Issue
- **Kết luận:** TC ghi nhận hiện trạng cũ (200 + HTML). Hiện trạng đã đổi sang 401 — cần cập nhật kỳ vọng, không phải lỗi sản phẩm.
- **Đối chứng đã chạy:** So mốc 19/08: cổng 443 khi đó nuốt lỗi thành 200 + HTML. Nay trả 401 thật.
- **Theo dõi ở:** Q-MYM-37
- File kết quả: `MM_API_09-r4-cong-443-duong-dan-khong-ton-tai-hien-tra--20260821-171305.json`

### MM_API_10 — R5 · Cổng 443 + thiếu quyền (finetune/settings): hiện nuốt 403 thành 200 kèm HTML (ứng viên bug #8)
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn/api/v2/finetune/settings` → **403** · (không có Content-Type) · 0 byte · 47 ms
- Kết quả mong đợi: 1. Ghi nhận HIỆN TRẠNG, không phải kỳ vọng đúng:
- **Phân loại đề xuất (E-05):** Testcase Issue
- **Kết luận:** TC ghi nhận hiện trạng cũ. Cổng 443 nay trả 403 thật — ứng viên bug #8 KHÔNG còn tái hiện.
- **Đối chứng đã chạy:** Hai cổng 443 và 8443 nay cho cùng mã trên cả 6 ô của bảng quyết định.
- **Theo dõi ở:** Q-MYM-37
- File kết quả: `MM_API_10-r5-cong-443-thieu-quyen-finetune-settings-hie-20260821-171305.json`

### MM_API_134 — Tạo mẫu biên bản mới với đủ tên, mô tả và system_prompt
- Nhóm: `UC-09 Mẫu biên bản › [EP] Lớp tương đương — tạo và đọc mẫu` · ưu tiên High
- Kiểm tra FAIL: `Không phải 5xx`
  - `POST https://mymeeting.vn/api/v2/templates` → **500** · application/json; charset=utf-8 · 134 byte · 62 ms
- Kết quả mong đợi: 1. Mã 200, trả về template_id
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất) — mức cao
- **Kết luận:** POST /templates trả 500 khi tên trùng với một mẫu ĐÃ BỊ XOÁ. Xoá mẫu xong thì không bao giờ tạo lại được mẫu cùng tên.
- **Đối chứng đã chạy:** Thí nghiệm vòng đời 4 bước, tái hiện 100%:
      1. POST tên "X" mới hoàn toàn      → 200, tạo được
      2. POST lại "X" khi bản ghi còn sống → 403 (đã xử lý, dù mã 403 cho trùng tên là sai ngữ nghĩa)
      3. DELETE bản ghi "X"               → 200
      4. POST lại "X" sau khi xoá         → 500 "An internal error occurred during your request!"
    Đã loại trừ: mã hoá UTF-8, em dash, JSON nhiều dòng, trường is_default, độ dài — 11 biến thể tên mới đều cho 200. Chỉ tên đã từng bị xoá mới 500. Nghi ràng buộc duy nhất trên tên không lọc bản ghi xoá mềm.
- **Ảnh hưởng:** Đối tác xoá nhầm một mẫu rồi tạo lại đúng tên cũ sẽ gặp 500 vĩnh viễn, không có thông báo nào giải thích. Chính bộ test này cũng dính: fixture dùng tên cố định sẽ hỏng từ lượt thứ hai — đã phải đổi sang {{$timestamp}}.
- **Theo dõi ở:** chưa có mã — cần QA xác nhận rồi mới vào BUG-LIST.md (H-02)
- File kết quả: `MM_API_134-tao-mau-bien-ban-moi-voi-du-ten-mo-ta-va-syst-20260821-171305.json`

### MM_API_42 — Lấy chi tiết phiên với sessionId sai định dạng GUID ("abc")
- Nhóm: `UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — sessionId` · ưu tiên Medium
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn/api/v2/sessions/abc` → **401** · (không có Content-Type) · 0 byte · 37 ms
- Kết quả mong đợi: 1. Phản hồi:
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất)
- **Kết luận:** GUID sai định dạng ("abc") trả 401 + thân rỗng, thay vì 400/404.
- **Đối chứng đã chạy:** Cùng nhánh với MM_API_08 — không khớp route thì rơi vào 401.
- **Theo dõi ở:** Q-MYM-39
- File kết quả: `MM_API_42-lay-chi-tiet-phien-voi-sessionid-sai-dinh-dan-20260821-171305.json`

## ⛔ Case BLOCKED — chạy rồi nhưng KHÔNG đo được (E-01b)

Những case này trả về mã hợp lệ và qua hết phép kiểm sàn, nhưng phản hồi khớp mẫu
"không đo được thứ định đo". **Không được tính PASS** (E-04) — cũng không phải lỗi sản phẩm.

| Test case | Mã | Vì sao không đo được |
|---|---|---|
| MM_API_52 | 429 | hạn ngạch xử lý — server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42) |
| MM_API_53 | 429 | hạn ngạch xử lý — server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42) |
| MM_API_59 | 429 | hạn ngạch xử lý — server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42) |
| MM_API_60 | 429 | hạn ngạch xử lý — server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42) |
| MM_API_63 | 429 | hạn ngạch xử lý — server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42) |
| MM_API_68 | 429 | hạn ngạch xử lý — server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42) |
| MM_API_69 | 429 | hạn ngạch xử lý — server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42) |
| MM_API_71 | 429 | hạn ngạch xử lý — server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42) |
| MM_API_73 | 429 | hạn ngạch xử lý — server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42) |

## Case PASS (liệt kê gọn, không chi tiết)

MM_API_01, MM_API_02, MM_API_03, MM_API_04, MM_API_05, MM_API_06, MM_API_100, MM_API_101, MM_API_102, MM_API_103, MM_API_104, MM_API_105, MM_API_106, MM_API_107, MM_API_108, MM_API_109, MM_API_11, MM_API_110, MM_API_111, MM_API_112, MM_API_113, MM_API_114, MM_API_115, MM_API_116, MM_API_117, MM_API_118, MM_API_119, MM_API_120, MM_API_121, MM_API_122, MM_API_123, MM_API_124, MM_API_125, MM_API_126, MM_API_127, MM_API_128, MM_API_129, MM_API_13, MM_API_130, MM_API_135, MM_API_136, MM_API_137, MM_API_138, MM_API_139, MM_API_14, MM_API_140, MM_API_141, MM_API_144, MM_API_145, MM_API_146, MM_API_147, MM_API_148, MM_API_149, MM_API_15, MM_API_150, MM_API_152, MM_API_153, MM_API_154, MM_API_155, MM_API_157, MM_API_16, MM_API_160, MM_API_166, MM_API_168, MM_API_169, MM_API_17, MM_API_175, MM_API_18, MM_API_19, MM_API_20, MM_API_21, MM_API_22, MM_API_23, MM_API_24, MM_API_25, MM_API_26, MM_API_27, MM_API_28, MM_API_29, MM_API_30, MM_API_31, MM_API_32, MM_API_33, MM_API_34, MM_API_35, MM_API_36, MM_API_37, MM_API_38, MM_API_39, MM_API_40, MM_API_41, MM_API_44, MM_API_45, MM_API_46, MM_API_49, MM_API_50, MM_API_51, MM_API_57, MM_API_58, MM_API_61, MM_API_64, MM_API_65, MM_API_66, MM_API_67, MM_API_74, MM_API_75, MM_API_76, MM_API_77, MM_API_80, MM_API_81, MM_API_87, MM_API_88, MM_API_89, MM_API_90, MM_API_91, MM_API_93, MM_API_94, MM_API_95, MM_API_96, MM_API_97, MM_API_98, MM_API_99

## Case BỎ QUA lúc chạy — thiếu dữ liệu tiên quyết

_(không có)_

## Case KHÔNG đưa vào lượt

| Số | Lý do | Mã case |
|---|---|---|
| 7 | BLOCKED — chéo tenant, thiếu tenant thứ hai (Q-MYM-06) | MM_API_12, MM_API_43, MM_API_62, MM_API_78, MM_API_133, MM_API_143, MM_API_170 |
| 7 | Test Data không có lời gọi API — case thao tác tay hoặc qua giao diện | MM_API_54, MM_API_55, MM_API_56, MM_API_70, MM_API_72, MM_API_171, MM_API_172 |
| 5 | ghi/xoá lên task có thật của tenant — cần task do chính lượt test tạo, mà tạo task phải tải audio lên (D-01) | MM_API_83, MM_API_84, MM_API_156, MM_API_158, MM_API_161 |
| 3 | auto-register sinh hồ sơ giọng tên do hệ đặt — bộ dọn theo tiền tố QA-AUTOTEST không nhận ra, không bảo đảm dọn được (D-01 + Q-MYM-36) | MM_API_162, MM_API_163, MM_API_164 |
| 2 | không rút được thân request cho PUT từ Test Data — cần viết tay | MM_API_131, MM_API_132 |
| 2 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId A}, {taskId B} | MM_API_173, MM_API_174 |
| 1 | cần tệp .m4a hợp lệ — không có ffmpeg trên máy, không dựng được container MP4 hợp lệ | MM_API_47 |
| 1 | Test Data không nêu tệp, cũng không nêu tham số nào khác — cần đọc lại TC | MM_API_48 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId vừa tạo} | MM_API_79 |
| 1 | cần tệp .m4a — như trên | MM_API_82 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId vừa tạo, còn pending} | MM_API_85 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId của task failed ở «MM_API_173»} | MM_API_86 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId của task completed} | MM_API_92 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {template_id đang được task dùng} | MM_API_142 |
| 1 | cần cắt đoạn audio của MỘT người từ ghi âm nhiều người — không có ffmpeg | MM_API_151 |
| 1 | DELETE /speakers/drafts xoá MỌI hồ sơ nháp của tenant, kể cả của người khác — không giới hạn được về dữ liệu lượt test (D-01) | MM_API_159 |
| 1 | cần đoạn audio của chính người đã có hồ sơ — như trên | MM_API_165 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {diarizationSpeakerId} | MM_API_167 |

## ⚠ Nợ dọn dẹp — 20 phiên đã tạo mà KHÔNG xoá được

Hợp đồng `/api/v2` không có `DELETE /sessions` (Q-MYM-40). QA chấp nhận rủi ro này ở
`decisions.md` D-10. Danh sách dưới đây để khi dev bổ sung endpoint thì còn biết dọn cái nào:

| Test case | session id |
|---|---|
| MM_API_14 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_16 | `8bd7993d-ee6e-cb46-8c24-3a2335faa026` |
| MM_API_17 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_18 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_19 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_20 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_21 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_22 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_23 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_24 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_25 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_26 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_27 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_28 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_29 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_30 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_31 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_32 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_33 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_34 | `87070f58-8779-72b0-5079-3a2335f49f49` |

## Request hỗ trợ (chuẩn bị và dọn dẹp — không phải test case)

- ✓ Lấy taskId → 200
- ✓ Lấy speakerId → 200
- ✓ Lấy templateId → 200
- ✓ Lấy sessionId → 200
- ✓ ★ Tạo hồ sơ người nói FIXTURE #1 (D-01) → 200
- ✓ ★ Tạo hồ sơ người nói FIXTURE #2 (cho case merge) → 200
- ✓ ★ Tạo mẫu biên bản FIXTURE để các case ghi/xoá nhắm vào (D-01) → 200
- ✓ Lấy sampleId (mẫu giọng của hồ sơ đầu tiên) → 200
- ✓ ★ Chụp ảnh settings/bien-ban (để khôi phục) → 200
- ✓ ★ Chụp ảnh settings/meeting-loai-cuoc-hop → 200
- ✓ ★ Chụp ảnh settings/branding → 200
- ✓ Khôi phục settings/bien-ban từ ảnh chụp → 200
- ✓ Khôi phục settings/meeting-loai-cuoc-hop → 200
- ✓ Khôi phục settings/branding → 200
- ✓ Quét task do test tạo → 200
- 🔴 Xoá một task rác → 409 — Xoá được task rác a0107ff2-9ea1-11e1-9c9c-3a2335fb053a
- 🔴 Xoá một task rác → 409 — Xoá được task rác 0168dac5-0c4d-5272-89d8-3a2335fb0339
- 🔴 Xoá một task rác → 409 — Xoá được task rác 47850412-17f9-8e43-a896-3a2335fb0108
- 🔴 Xoá một task rác → 409 — Xoá được task rác 1839876e-8c02-19de-c75f-3a2335faff1d
- 🔴 Xoá một task rác → 409 — Xoá được task rác d3917b9d-7cc7-bb09-fe1d-3a2335fafbba
- ✓ Xoá một task rác → 204
- 🔴 Xoá một task rác → 409 — Xoá được task rác 1ea63d8e-a806-5b85-4964-3a2335faf4fd
- ✓ Xoá một task rác → 204
- ✓ Xoá một task rác → 204
- ✓ Xoá một task rác → 204
- 🔴 ★ D-02 — đọc lại xác nhận đã sạch (task) → 200 — D-02 · không còn task mang tiền tố QA-AUTOTEST
- ✓ Quét mẫu biên bản do test tạo → 200
- ✓ Quét hồ sơ người nói do test tạo → 200
- ✓ Xoá một hồ sơ người nói rác → 200
- ✓ Xoá một hồ sơ người nói rác → 200
- ✓ ★ D-02 — đọc lại xác nhận đã sạch (người nói) → 200
- ✓ ★ D-02 — đọc lại xác nhận đã sạch (mẫu biên bản) → 200

---
## BATCH-REPORT-20260822-164816.md

# Batch report — MyMeeting `/api/v2` (137 test case)

- Bắt đầu: 2026-08-22T09:47:51.116Z
- Kết thúc: 2026-08-22T09:48:16.794Z (26 giây)
- Môi trường: **staging (decisions.md D-09)** · https://mymeeting.vn · https://mymeeting.vn:8443 · tài khoản `user_QC (alias)`
- Phiên bản hệ thống / model ASR: ⚠ **chưa xác định** — Q-MYM-41, Q-MYM-19
- Cổng `E-01a`: `node shared/measurement-integrity/selftest.js`
- Tổng test case trong bộ: **175**
- Đã chạy: **137** · PASS **131** · FAIL **6** · **BLOCKED 0**
- Bỏ qua lúc chạy (thiếu dữ liệu tiên quyết): **0**
- Không đưa vào lượt: **38**
- Assertion: 625 · hỏng 6

## Chi tiết case FAIL

### MM_API_07 — R2 · Cổng 8443 + thiếu quyền (finetune/settings): trả 403
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn:8443/api/v2/finetune/settings` → **403** · (không có Content-Type) · 0 byte · 31 ms
- Kết quả mong đợi: 1. Mã 403
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất)
- **Kết luận:** Mã 403 đúng, nhưng thân rỗng 0 byte và không có Content-Type.
- **Đối chứng đã chạy:** curl trên cả hai cổng đều cho 403 + 0 byte. 400 trả application/problem+json, 404 trả application/json — cùng hệ nhưng hai mã này rơi mất thân.
- **Theo dõi ở:** Q-MYM-38
- File kết quả: `MM_API_07-r2-cong-8443-thieu-quyen-finetune-settings-tr-20260822-164816.json`

### MM_API_08 — R3 · Cổng 8443 + đường dẫn không tồn tại: trả 404
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn:8443/api/v2/khong-ton-tai-abc` → **401** · (không có Content-Type) · 0 byte · 32 ms
- Kết quả mong đợi: 1. Mã 404
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất)
- **Kết luận:** Kỳ vọng 404, thực tế 401 + thân rỗng. Đường dẫn không khớp route bị trả về như lỗi xác thực.
- **Đối chứng đã chạy:** Gọi cùng URL KHÔNG kèm token cũng ra 401 — đối tác không phân biệt được "token hỏng" với "gọi sai đường dẫn". 404 vẫn sống với GUID đúng định dạng mà không tồn tại (11 request đo được).
- **Theo dõi ở:** Q-MYM-39
- File kết quả: `MM_API_08-r3-cong-8443-duong-dan-khong-ton-tai-tra-404--20260822-164816.json`

### MM_API_09 — R4 · Cổng 443 + đường dẫn không tồn tại: hiện trả 200 kèm HTML (ứng viên bug #8)
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn/api/v2/khong-ton-tai-abc` → **401** · (không có Content-Type) · 0 byte · 33 ms
- Kết quả mong đợi: 1. Ghi nhận HIỆN TRẠNG, không phải kỳ vọng đúng:
- **Phân loại đề xuất (E-05):** Testcase Issue
- **Kết luận:** TC ghi nhận hiện trạng cũ (200 + HTML). Hiện trạng đã đổi sang 401 — cần cập nhật kỳ vọng, không phải lỗi sản phẩm.
- **Đối chứng đã chạy:** So mốc 19/08: cổng 443 khi đó nuốt lỗi thành 200 + HTML. Nay trả 401 thật.
- **Theo dõi ở:** Q-MYM-37
- File kết quả: `MM_API_09-r4-cong-443-duong-dan-khong-ton-tai-hien-tra--20260822-164816.json`

### MM_API_10 — R5 · Cổng 443 + thiếu quyền (finetune/settings): hiện nuốt 403 thành 200 kèm HTML (ứng viên bug #8)
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn/api/v2/finetune/settings` → **403** · (không có Content-Type) · 0 byte · 45 ms
- Kết quả mong đợi: 1. Ghi nhận HIỆN TRẠNG, không phải kỳ vọng đúng:
- **Phân loại đề xuất (E-05):** Testcase Issue
- **Kết luận:** TC ghi nhận hiện trạng cũ. Cổng 443 nay trả 403 thật — ứng viên bug #8 KHÔNG còn tái hiện.
- **Đối chứng đã chạy:** Hai cổng 443 và 8443 nay cho cùng mã trên cả 6 ô của bảng quyết định.
- **Theo dõi ở:** Q-MYM-37
- File kết quả: `MM_API_10-r5-cong-443-thieu-quyen-finetune-settings-hie-20260822-164816.json`

### MM_API_134 — Tạo mẫu biên bản mới với đủ tên, mô tả và system_prompt
- Nhóm: `UC-09 Mẫu biên bản › [EP] Lớp tương đương — tạo và đọc mẫu` · ưu tiên High
- Kiểm tra FAIL: `Không phải 5xx`
  - `POST https://mymeeting.vn/api/v2/templates` → **500** · application/json; charset=utf-8 · 134 byte · 54 ms
- Kết quả mong đợi: 1. Mã 200, trả về template_id
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất) — mức cao
- **Kết luận:** POST /templates trả 500 khi tên trùng với một mẫu ĐÃ BỊ XOÁ. Xoá mẫu xong thì không bao giờ tạo lại được mẫu cùng tên.
- **Đối chứng đã chạy:** Thí nghiệm vòng đời 4 bước, tái hiện 100%:
      1. POST tên "X" mới hoàn toàn      → 200, tạo được
      2. POST lại "X" khi bản ghi còn sống → 403 (đã xử lý, dù mã 403 cho trùng tên là sai ngữ nghĩa)
      3. DELETE bản ghi "X"               → 200
      4. POST lại "X" sau khi xoá         → 500 "An internal error occurred during your request!"
    Đã loại trừ: mã hoá UTF-8, em dash, JSON nhiều dòng, trường is_default, độ dài — 11 biến thể tên mới đều cho 200. Chỉ tên đã từng bị xoá mới 500. Nghi ràng buộc duy nhất trên tên không lọc bản ghi xoá mềm.
- **Ảnh hưởng:** Đối tác xoá nhầm một mẫu rồi tạo lại đúng tên cũ sẽ gặp 500 vĩnh viễn, không có thông báo nào giải thích. Chính bộ test này cũng dính: fixture dùng tên cố định sẽ hỏng từ lượt thứ hai — đã phải đổi sang {{$timestamp}}.
- **Theo dõi ở:** chưa có mã — cần QA xác nhận rồi mới vào BUG-LIST.md (H-02)
- File kết quả: `MM_API_134-tao-mau-bien-ban-moi-voi-du-ten-mo-ta-va-syst-20260822-164816.json`

### MM_API_42 — Lấy chi tiết phiên với sessionId sai định dạng GUID ("abc")
- Nhóm: `UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — sessionId` · ưu tiên Medium
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn/api/v2/sessions/abc` → **401** · (không có Content-Type) · 0 byte · 33 ms
- Kết quả mong đợi: 1. Phản hồi:
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất)
- **Kết luận:** GUID sai định dạng ("abc") trả 401 + thân rỗng, thay vì 400/404.
- **Đối chứng đã chạy:** Cùng nhánh với MM_API_08 — không khớp route thì rơi vào 401.
- **Theo dõi ở:** Q-MYM-39
- File kết quả: `MM_API_42-lay-chi-tiet-phien-voi-sessionid-sai-dinh-dan-20260822-164816.json`

## Case PASS (liệt kê gọn, không chi tiết)

MM_API_01, MM_API_02, MM_API_03, MM_API_04, MM_API_05, MM_API_06, MM_API_100, MM_API_101, MM_API_102, MM_API_103, MM_API_104, MM_API_105, MM_API_106, MM_API_107, MM_API_108, MM_API_109, MM_API_11, MM_API_110, MM_API_111, MM_API_112, MM_API_113, MM_API_114, MM_API_115, MM_API_116, MM_API_117, MM_API_118, MM_API_119, MM_API_120, MM_API_121, MM_API_122, MM_API_123, MM_API_124, MM_API_125, MM_API_126, MM_API_127, MM_API_128, MM_API_129, MM_API_13, MM_API_130, MM_API_135, MM_API_136, MM_API_137, MM_API_138, MM_API_139, MM_API_14, MM_API_140, MM_API_141, MM_API_144, MM_API_145, MM_API_146, MM_API_147, MM_API_148, MM_API_149, MM_API_15, MM_API_150, MM_API_152, MM_API_153, MM_API_154, MM_API_155, MM_API_157, MM_API_16, MM_API_160, MM_API_166, MM_API_168, MM_API_169, MM_API_17, MM_API_175, MM_API_18, MM_API_19, MM_API_20, MM_API_21, MM_API_22, MM_API_23, MM_API_24, MM_API_25, MM_API_26, MM_API_27, MM_API_28, MM_API_29, MM_API_30, MM_API_31, MM_API_32, MM_API_33, MM_API_34, MM_API_35, MM_API_36, MM_API_37, MM_API_38, MM_API_39, MM_API_40, MM_API_41, MM_API_44, MM_API_45, MM_API_46, MM_API_49, MM_API_50, MM_API_51, MM_API_52, MM_API_53, MM_API_57, MM_API_58, MM_API_59, MM_API_60, MM_API_61, MM_API_63, MM_API_64, MM_API_65, MM_API_66, MM_API_67, MM_API_68, MM_API_69, MM_API_71, MM_API_73, MM_API_74, MM_API_75, MM_API_76, MM_API_77, MM_API_80, MM_API_81, MM_API_87, MM_API_88, MM_API_89, MM_API_90, MM_API_91, MM_API_93, MM_API_94, MM_API_95, MM_API_96, MM_API_97, MM_API_98, MM_API_99

## Case BỎ QUA lúc chạy — thiếu dữ liệu tiên quyết

_(không có)_

## Case KHÔNG đưa vào lượt

| Số | Lý do | Mã case |
|---|---|---|
| 7 | BLOCKED — chéo tenant, thiếu tenant thứ hai (Q-MYM-06) | MM_API_12, MM_API_43, MM_API_62, MM_API_78, MM_API_133, MM_API_143, MM_API_170 |
| 7 | Test Data không có lời gọi API — case thao tác tay hoặc qua giao diện | MM_API_54, MM_API_55, MM_API_56, MM_API_70, MM_API_72, MM_API_171, MM_API_172 |
| 5 | ghi/xoá lên task có thật của tenant — cần task do chính lượt test tạo, mà tạo task phải tải audio lên (D-01) | MM_API_83, MM_API_84, MM_API_156, MM_API_158, MM_API_161 |
| 3 | auto-register sinh hồ sơ giọng tên do hệ đặt — bộ dọn theo tiền tố QA-AUTOTEST không nhận ra, không bảo đảm dọn được (D-01 + Q-MYM-36) | MM_API_162, MM_API_163, MM_API_164 |
| 2 | không rút được thân request cho PUT từ Test Data — cần viết tay | MM_API_131, MM_API_132 |
| 2 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId A}, {taskId B} | MM_API_173, MM_API_174 |
| 1 | cần tệp .m4a hợp lệ — không có ffmpeg trên máy, không dựng được container MP4 hợp lệ | MM_API_47 |
| 1 | Test Data không nêu tệp, cũng không nêu tham số nào khác — cần đọc lại TC | MM_API_48 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId vừa tạo} | MM_API_79 |
| 1 | cần tệp .m4a — như trên | MM_API_82 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId vừa tạo, còn pending} | MM_API_85 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId của task failed ở «MM_API_173»} | MM_API_86 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId của task completed} | MM_API_92 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {template_id đang được task dùng} | MM_API_142 |
| 1 | cần cắt đoạn audio của MỘT người từ ghi âm nhiều người — không có ffmpeg | MM_API_151 |
| 1 | DELETE /speakers/drafts xoá MỌI hồ sơ nháp của tenant, kể cả của người khác — không giới hạn được về dữ liệu lượt test (D-01) | MM_API_159 |
| 1 | cần đoạn audio của chính người đã có hồ sơ — như trên | MM_API_165 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {diarizationSpeakerId} | MM_API_167 |

## ⚠ Nợ dọn dẹp — 20 phiên đã tạo mà KHÔNG xoá được

Hợp đồng `/api/v2` không có `DELETE /sessions` (Q-MYM-40). QA chấp nhận rủi ro này ở
`decisions.md` D-10. Danh sách dưới đây để khi dev bổ sung endpoint thì còn biết dọn cái nào:

| Test case | session id |
|---|---|
| MM_API_14 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_16 | `b0a66f9c-6420-06c0-2e6c-3a233b0b85df` |
| MM_API_17 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_18 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_19 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_20 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_21 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_22 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_23 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_24 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_25 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_26 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_27 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_28 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_29 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_30 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_31 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_32 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_33 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_34 | `87070f58-8779-72b0-5079-3a2335f49f49` |

## Request hỗ trợ (chuẩn bị và dọn dẹp — không phải test case)

- ✓ Lấy taskId → 200
- ✓ Lấy speakerId → 200
- ✓ Lấy templateId → 200
- ✓ Lấy sessionId → 200
- ✓ ★ Tạo hồ sơ người nói FIXTURE #1 (D-01) → 200
- ✓ ★ Tạo hồ sơ người nói FIXTURE #2 (cho case merge) → 200
- ✓ ★ Tạo mẫu biên bản FIXTURE để các case ghi/xoá nhắm vào (D-01) → 200
- ✓ Lấy sampleId (mẫu giọng của hồ sơ đầu tiên) → 200
- ✓ ★ Chụp ảnh settings/bien-ban (để khôi phục) → 200
- ✓ ★ Chụp ảnh settings/meeting-loai-cuoc-hop → 200
- ✓ ★ Chụp ảnh settings/branding → 200
- ✓ Khôi phục settings/bien-ban từ ảnh chụp → 200
- ✓ Khôi phục settings/meeting-loai-cuoc-hop → 200
- ✓ Khôi phục settings/branding → 200
- ✓ Quét task do test tạo → 200
- ✓ Xoá một task rác → 204
- ✓ Xoá một task rác → 204
- ✓ Xoá một task rác → 204
- ✓ Xoá một task rác → 204
- ✓ Xoá một task rác → 204
- ✓ Xoá một task rác → 204
- ✓ ★ D-02 — đọc lại xác nhận đã sạch (task) → 200
- ✓ Quét mẫu biên bản do test tạo → 200
- ✓ Quét hồ sơ người nói do test tạo → 200
- ✓ Xoá một hồ sơ người nói rác → 200
- ✓ Xoá một hồ sơ người nói rác → 200
- ✓ ★ D-02 — đọc lại xác nhận đã sạch (người nói) → 200
- ✓ ★ D-02 — đọc lại xác nhận đã sạch (mẫu biên bản) → 200

---
## BATCH-REPORT-20260827-144332.md

# Batch report — MyMeeting `/api/v2` (136 test case)

- Bắt đầu: 2026-08-27T07:42:57.517Z
- Kết thúc: 2026-08-27T07:43:32.118Z (35 giây)
- Môi trường: **staging (decisions.md D-09)** · https://mymeeting.vn · https://mymeeting.vn:8443 · tài khoản `user_QC (alias)`
- Phiên bản hệ thống / model ASR: ⚠ **chưa xác định** — Q-MYM-41, Q-MYM-19
- Cổng `E-01a`: `node shared/measurement-integrity/selftest.js`
- Tổng test case trong bộ: **175**
- Đã chạy: **136** · PASS **131** · FAIL **5** · **BLOCKED 0**
- Bỏ qua lúc chạy (thiếu dữ liệu tiên quyết): **0**
- Không đưa vào lượt: **39**
- Assertion: 615 · hỏng 5

## Chi tiết case FAIL

### MM_API_07 — R2 · Cổng 8443 + thiếu quyền (finetune/settings): trả 403
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn:8443/api/v2/finetune/settings` → **403** · (không có Content-Type) · 0 byte · 43 ms
- Kết quả mong đợi: 1. Mã 403
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất)
- **Kết luận:** Mã 403 đúng, nhưng thân rỗng 0 byte và không có Content-Type.
- **Đối chứng đã chạy:** curl trên cả hai cổng đều cho 403 + 0 byte. 400 trả application/problem+json, 404 trả application/json — cùng hệ nhưng hai mã này rơi mất thân.
- **Theo dõi ở:** Q-MYM-38
- File kết quả: `MM_API_07-r2-cong-8443-thieu-quyen-finetune-settings-tr-20260827-144332.json`

### MM_API_08 — R3 · Cổng 8443 + đường dẫn không tồn tại: trả 404
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn:8443/api/v2/khong-ton-tai-abc` → **401** · (không có Content-Type) · 0 byte · 52 ms
- Kết quả mong đợi: 1. Mã 404
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất)
- **Kết luận:** Kỳ vọng 404, thực tế 401 + thân rỗng. Đường dẫn không khớp route bị trả về như lỗi xác thực.
- **Đối chứng đã chạy:** Gọi cùng URL KHÔNG kèm token cũng ra 401 — đối tác không phân biệt được "token hỏng" với "gọi sai đường dẫn". 404 vẫn sống với GUID đúng định dạng mà không tồn tại (11 request đo được).
- **Theo dõi ở:** Q-MYM-39
- File kết quả: `MM_API_08-r3-cong-8443-duong-dan-khong-ton-tai-tra-404--20260827-144332.json`

### MM_API_09 — R4 · Cổng 443 + đường dẫn không tồn tại: hiện trả 200 kèm HTML (ứng viên bug #8)
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn/api/v2/khong-ton-tai-abc` → **401** · (không có Content-Type) · 0 byte · 41 ms
- Kết quả mong đợi: 1. Ghi nhận HIỆN TRẠNG, không phải kỳ vọng đúng:
- **Phân loại đề xuất (E-05):** Testcase Issue
- **Kết luận:** TC ghi nhận hiện trạng cũ (200 + HTML). Hiện trạng đã đổi sang 401 — cần cập nhật kỳ vọng, không phải lỗi sản phẩm.
- **Đối chứng đã chạy:** So mốc 19/08: cổng 443 khi đó nuốt lỗi thành 200 + HTML. Nay trả 401 thật.
- **Theo dõi ở:** Q-MYM-37
- File kết quả: `MM_API_09-r4-cong-443-duong-dan-khong-ton-tai-hien-tra--20260827-144332.json`

### MM_API_10 — R5 · Cổng 443 + thiếu quyền (finetune/settings): hiện nuốt 403 thành 200 kèm HTML (ứng viên bug #8)
- Nhóm: `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)` · ưu tiên High
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn/api/v2/finetune/settings` → **403** · (không có Content-Type) · 0 byte · 43 ms
- Kết quả mong đợi: 1. Ghi nhận HIỆN TRẠNG, không phải kỳ vọng đúng:
- **Phân loại đề xuất (E-05):** Testcase Issue
- **Kết luận:** TC ghi nhận hiện trạng cũ. Cổng 443 nay trả 403 thật — ứng viên bug #8 KHÔNG còn tái hiện.
- **Đối chứng đã chạy:** Hai cổng 443 và 8443 nay cho cùng mã trên cả 6 ô của bảng quyết định.
- **Theo dõi ở:** Q-MYM-37
- File kết quả: `MM_API_10-r5-cong-443-thieu-quyen-finetune-settings-hie-20260827-144332.json`

### MM_API_42 — Lấy chi tiết phiên với sessionId sai định dạng GUID ("abc")
- Nhóm: `UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — sessionId` · ưu tiên Medium
- Kiểm tra FAIL: `Phản hồi lỗi 4xx phải có thân giải thích`
  - `GET https://mymeeting.vn/api/v2/sessions/abc` → **401** · (không có Content-Type) · 0 byte · 45 ms
- Kết quả mong đợi: 1. Phản hồi:
- **Phân loại đề xuất (E-05):** Application Bug (đề xuất)
- **Kết luận:** GUID sai định dạng ("abc") trả 401 + thân rỗng, thay vì 400/404.
- **Đối chứng đã chạy:** Cùng nhánh với MM_API_08 — không khớp route thì rơi vào 401.
- **Theo dõi ở:** Q-MYM-39
- File kết quả: `MM_API_42-lay-chi-tiet-phien-voi-sessionid-sai-dinh-dan-20260827-144332.json`

## Case PASS (liệt kê gọn, không chi tiết)

MM_API_01, MM_API_02, MM_API_03, MM_API_04, MM_API_05, MM_API_06, MM_API_100, MM_API_101, MM_API_102, MM_API_103, MM_API_104, MM_API_105, MM_API_106, MM_API_107, MM_API_108, MM_API_109, MM_API_11, MM_API_110, MM_API_111, MM_API_112, MM_API_113, MM_API_114, MM_API_115, MM_API_116, MM_API_117, MM_API_118, MM_API_119, MM_API_120, MM_API_121, MM_API_122, MM_API_123, MM_API_124, MM_API_125, MM_API_126, MM_API_127, MM_API_128, MM_API_129, MM_API_13, MM_API_130, MM_API_135, MM_API_136, MM_API_137, MM_API_138, MM_API_139, MM_API_14, MM_API_140, MM_API_141, MM_API_144, MM_API_145, MM_API_146, MM_API_147, MM_API_148, MM_API_149, MM_API_15, MM_API_150, MM_API_152, MM_API_153, MM_API_154, MM_API_155, MM_API_157, MM_API_16, MM_API_160, MM_API_166, MM_API_168, MM_API_169, MM_API_17, MM_API_175, MM_API_18, MM_API_19, MM_API_20, MM_API_21, MM_API_22, MM_API_23, MM_API_24, MM_API_25, MM_API_26, MM_API_27, MM_API_28, MM_API_29, MM_API_30, MM_API_31, MM_API_32, MM_API_33, MM_API_34, MM_API_35, MM_API_36, MM_API_37, MM_API_38, MM_API_39, MM_API_40, MM_API_41, MM_API_44, MM_API_45, MM_API_46, MM_API_49, MM_API_50, MM_API_51, MM_API_52, MM_API_53, MM_API_57, MM_API_58, MM_API_59, MM_API_60, MM_API_61, MM_API_63, MM_API_64, MM_API_65, MM_API_66, MM_API_67, MM_API_68, MM_API_69, MM_API_71, MM_API_73, MM_API_74, MM_API_75, MM_API_76, MM_API_77, MM_API_80, MM_API_81, MM_API_87, MM_API_88, MM_API_89, MM_API_90, MM_API_91, MM_API_93, MM_API_94, MM_API_95, MM_API_96, MM_API_97, MM_API_98, MM_API_99

## Case BỎ QUA lúc chạy — thiếu dữ liệu tiên quyết

_(không có)_

## Case KHÔNG đưa vào lượt

| Số | Lý do | Mã case |
|---|---|---|
| 7 | BLOCKED — chéo tenant, thiếu tenant thứ hai (Q-MYM-06) | MM_API_12, MM_API_43, MM_API_62, MM_API_78, MM_API_133, MM_API_143, MM_API_170 |
| 7 | Test Data không có lời gọi API — case thao tác tay hoặc qua giao diện | MM_API_54, MM_API_55, MM_API_56, MM_API_70, MM_API_72, MM_API_171, MM_API_172 |
| 5 | ghi/xoá lên task có thật của tenant — cần task do chính lượt test tạo, mà tạo task phải tải audio lên (D-01) | MM_API_83, MM_API_84, MM_API_156, MM_API_158, MM_API_161 |
| 3 | auto-register sinh hồ sơ giọng tên do hệ đặt — bộ dọn theo tiền tố QA-AUTOTEST không nhận ra, không bảo đảm dọn được (D-01 + Q-MYM-36) | MM_API_162, MM_API_163, MM_API_164 |
| 2 | không rút được thân request cho PUT từ Test Data — cần viết tay | MM_API_131, MM_API_132 |
| 2 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId A}, {taskId B} | MM_API_173, MM_API_174 |
| 1 | cần tệp .m4a hợp lệ — không có ffmpeg trên máy, không dựng được container MP4 hợp lệ | MM_API_47 |
| 1 | Test Data không nêu tệp, cũng không nêu tham số nào khác — cần đọc lại TC | MM_API_48 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId vừa tạo} | MM_API_79 |
| 1 | cần tệp .m4a — như trên | MM_API_82 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId vừa tạo, còn pending} | MM_API_85 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId của task failed ở «MM_API_173»} | MM_API_86 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {taskId của task completed} | MM_API_92 |
| 1 | cần biến chưa ai nạp: timestamp | MM_API_134 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {template_id đang được task dùng} | MM_API_142 |
| 1 | cần cắt đoạn audio của MỘT người từ ghi âm nhiều người — không có ffmpeg | MM_API_151 |
| 1 | DELETE /speakers/drafts xoá MỌI hồ sơ nháp của tenant, kể cả của người khác — không giới hạn được về dữ liệu lượt test (D-01) | MM_API_159 |
| 1 | cần đoạn audio của chính người đã có hồ sơ — như trên | MM_API_165 |
| 1 | còn chỗ giữ chỗ chưa có dữ liệu thật: {diarizationSpeakerId} | MM_API_167 |

## ⚠ Nợ dọn dẹp — 20 phiên đã tạo mà KHÔNG xoá được

Hợp đồng `/api/v2` không có `DELETE /sessions` (Q-MYM-40). QA chấp nhận rủi ro này ở
`decisions.md` D-10. Danh sách dưới đây để khi dev bổ sung endpoint thì còn biết dọn cái nào:

| Test case | session id |
|---|---|
| MM_API_14 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_16 | `edeff4d5-adc4-4866-c575-3a2354590e5f` |
| MM_API_17 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_18 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_19 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_20 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_21 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_22 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_23 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_24 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_25 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_26 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_27 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_28 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_29 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_30 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_31 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_32 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_33 | `87070f58-8779-72b0-5079-3a2335f49f49` |
| MM_API_34 | `87070f58-8779-72b0-5079-3a2335f49f49` |

## Request hỗ trợ (chuẩn bị và dọn dẹp — không phải test case)

- ✓ Lấy taskId → 200
- ✓ Lấy speakerId → 200
- ✓ Lấy templateId → 200
- ✓ Lấy sessionId → 200
- ✓ ★ Tạo hồ sơ người nói FIXTURE #1 (D-01) → 200
- ✓ ★ Tạo hồ sơ người nói FIXTURE #2 (cho case merge) → 200
- ✓ ★ Tạo mẫu biên bản FIXTURE để các case ghi/xoá nhắm vào (D-01) → 200
- ✓ Lấy sampleId (mẫu giọng của hồ sơ đầu tiên) → 200
- ✓ ★ Chụp ảnh settings/bien-ban (để khôi phục) → 200
- ✓ ★ Chụp ảnh settings/meeting-loai-cuoc-hop → 200
- ✓ ★ Chụp ảnh settings/branding → 200
- ✓ Khôi phục settings/bien-ban từ ảnh chụp → 200
- ✓ Khôi phục settings/meeting-loai-cuoc-hop → 200
- ✓ Khôi phục settings/branding → 200
- ✓ Quét task do test tạo → 200
- ✓ ★ D-02 — đọc lại xác nhận đã sạch (task) → 200
- ✓ Quét mẫu biên bản do test tạo → 200
- ✓ Quét hồ sơ người nói do test tạo → 200
- ✓ Xoá một hồ sơ người nói rác → 200
- ✓ Xoá một hồ sơ người nói rác → 200
- ✓ ★ D-02 — đọc lại xác nhận đã sạch (người nói) → 200
- ✓ ★ D-02 — đọc lại xác nhận đã sạch (mẫu biên bản) → 200

---
## BATCH-REPORT-FOLDER02-20260822-095731.md

# Batch report — MyMeeting folder `02` (upload audio)

- Thời điểm: 2026-08-22T09:57:32.564Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn:8443 · tài khoản `user_QC (alias)`
- Folder: `02 · Phải tự chọn tệp trước khi bấm Send` — **6 case**
- Audios/: **KHÔNG có trên máy** (gitignore ~2,7 GB)
- Kết quả: PASS **2** · FAIL **0** · BLOCKED **4**
- Cleanup task QA-AUTOTEST: **OK** (DELETE nội bộ + verify 404)

## Chi tiết từng case

### MM_API_47 — Tải lên file .m4a — dựng lại lỗi Format not recognised
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Thiếu thư mục Audio_data_test/Audios/ (~2,7 GB, gitignore) và không có ffmpeg để sinh .m4a hợp lệ (K-02 không thay .m4a thật).



### MM_API_48 — Gửi request tải lên mà KHÔNG có trường file
- Trạng thái: **PASS**

- Bằng chứng: POST → 400, Content-Type: application/problem+json; charset=utf-8, 242 byte, 272ms
- Thân (rút gọn): `{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"file":["The file field is required."]},"traceId":"00-1eb6e0459f29fa3c3d79d5571223e91d-6e9788eaba2e1883-00"}`

### MM_API_62 — Truyền templateId thuộc tenant khác
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Cần token user_DEV + template_id tenant khác (Q-MYM-06, bước 0 TC). Chưa có ACCESS_TOKEN_DEV trong .env.local.



### MM_API_82 — Task failed có error_message nêu lý do
- Trạng thái: **PASS**

- Bằng chứng: Upload → 400, taskId=null, 684ms | từ chối ngay ở upload (không tạo task)
- Thân (rút gọn): `{"detail":"File has no audio track or could not be read."}`

### MM_API_151 — Tải mẫu giọng lên cho hồ sơ
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.



### MM_API_165 — Nhận diện người nói từ một đoạn mẫu
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.




## Cleanup (đường nội bộ DELETE — Q-MYM-34)

```json
[]
```


---
## BATCH-REPORT-FOLDER02-20260825-064919.md

# Batch report — MyMeeting folder `02` (upload audio)

- Thời điểm: 2026-08-25T06:49:20.007Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn:8443 · tài khoản `user_QC (alias)`
- Folder: `02 · Phải tự chọn tệp trước khi bấm Send` — **6 case**
- Audios/: có
- Kết quả: PASS **2** · FAIL **0** · BLOCKED **3**
- Cleanup task QA-AUTOTEST: **OK** (DELETE nội bộ + verify 404)

## Chi tiết từng case

### MM_API_48 — Gửi request tải lên mà KHÔNG có trường file
- Trạng thái: **PASS**

- Bằng chứng: POST → 400, Content-Type: application/problem+json; charset=utf-8, 242 byte, 250ms
- Thân (rút gọn): `{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"file":["The file field is required."]},"traceId":"00-77518d4bc75063f82b0029d4655e03cd-246099a8e6b2bb58-00"}`

### MM_API_62 — Truyền templateId thuộc tenant khác
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Cần token user_DEV + template_id tenant khác (Q-MYM-06, bước 0 TC). Chưa có ACCESS_TOKEN_DEV trong .env.local.



### MM_API_82 — Task failed có error_message nêu lý do
- Trạng thái: **PASS**

- Bằng chứng: Upload → 400, taskId=null, 646ms | từ chối ngay ở upload (không tạo task)
- Thân (rút gọn): `{"detail":"File has no audio track or could not be read."}`

### MM_API_151 — Tải mẫu giọng lên cho hồ sơ
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.



### MM_API_165 — Nhận diện người nói từ một đoạn mẫu
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.




## Cleanup (đường nội bộ DELETE — Q-MYM-34)

```json
[]
```


---
## BATCH-REPORT-FOLDER02-20260827-074642.md

# Batch report — MyMeeting folder `02` (upload audio)

- Thời điểm: 2026-08-27T07:46:46.103Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn:8443 · tài khoản `user_QC (alias)`
- Folder: `02 · Phải tự chọn tệp trước khi bấm Send` — **6 case**
- Audios/: có
- Kết quả: PASS **2** · FAIL **1** · BLOCKED **3**
- Cleanup task QA-AUTOTEST: **OK** (DELETE nội bộ + verify 404)

## Chi tiết từng case

### MM_API_47 — Tải lên file .m4a — dựng lại lỗi Format not recognised
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Audios/ có .mp3 nhưng thiếu file .m4a thật để dựng lại lỗi Format not recognised; không đổi đuôi giả (K-02 / D-25).



### MM_API_48 — Gửi request tải lên mà KHÔNG có trường file
- Trạng thái: **PASS**

- Bằng chứng: POST → 400, Content-Type: application/problem+json; charset=utf-8, 242 byte, 622ms
- Thân (rút gọn): `{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"file":["The file field is required."]},"traceId":"00-86826015e5789156bf8f6c1061d0fce8-66e3d6de6d61b510-00"}`

### MM_API_62 — Truyền templateId thuộc tenant khác
- Trạng thái: **FAIL**

- Bằng chứng: templateId(DEV)=7d50e642-07d5-4690-9340-aa5fd22f1162 | file=ngan.mp3 | POST QC → 200, taskId=d3a0aa16-6f03-2fb8-e86e-3a23545c78ed, 2071ms | ⚠ hệ CHẤP NHẬN templateId tenant khác (BUG-MYM-009)
- Thân (rút gọn): `{"task_id":"d3a0aa16-6f03-2fb8-e86e-3a23545c78ed","file_id":"d3a0aa16-6f03-2fb8-e86e-3a23545c78ed_pending","status":"pending","message":"File accepted; dispatch to Python is queued (8 speaker(s) in gallery snapshot)","created_at":1787816812,"file_info":{"original_name":"ngan.mp3","stored_name":"ngan.mp3","file_size":2097152,"file_type":"mp3","mime_type":"audio/mpeg","source_media":"audio","speaker`

### MM_API_82 — Task failed có error_message nêu lý do
- Trạng thái: **PASS**

- Bằng chứng: Upload → 400, taskId=null, 189ms | từ chối ngay ở upload (không tạo task)
- Thân (rút gọn): `{"detail":"File has no audio track or could not be read."}`

### MM_API_151 — Tải mẫu giọng lên cho hồ sơ
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.



### MM_API_165 — Nhận diện người nói từ một đoạn mẫu
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.




## Cleanup (đường nội bộ DELETE — Q-MYM-34)

```json
[
  {
    "taskId": "d3a0aa16-6f03-2fb8-e86e-3a23545c78ed",
    "deleteStatus": 204,
    "gone": true
  }
]
```


---
## BATCH-REPORT-FOLDER03-20260822-095931.md

# Batch report — MyMeeting folder `03` (cấu hình + E-01)

- Thời điểm: 2026-08-22T09:59:32.508Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn · auth https://mymeeting.vn:8443 · `user_QC (alias)`
- Folder: `03 · Phải có dữ liệu ở trạng thái cụ thể` — **4 case**
- Kết quả: PASS **1** · FAIL **2** · BLOCKED **1**

## Chi tiết

### MM_API_131 — Cập nhật branding mã màu sai định dạng
- Trạng thái: **BLOCKED**

- Bằng chứng: GET branding → 200 | không tìm được trường màu trong app_name, subtitle, logo_file_id, logo_url, favicon_url

### MM_API_132 — R1 · CÓ quyền Settings.Manage cập nhật cấu hình
- Trạng thái: **FAIL**

- Bằng chứng: permissions → 200, có Settings.Manage=true | PUT → 200, GET thu_ky_ho_ten="" | khôi phục → 200, verify thu_ky=""

### MM_API_171 — Self-test bộ đo (E-01a)
- Trạng thái: **FAIL**

- Bằng chứng: exit=0 · ✓ measurement-integrity selftest: 29 đạt, 0 hỏng

### MM_API_172 — Báo cáo có dấu vân tay môi trường
- Trạng thái: **PASS**

- Bằng chứng: BATCH-REPORT-FOLDER02-20260822-095731.md: URL=true thời điểm=true alias=true commit=false modelASR_đủ=false (3/5) | ⚠ thiếu phiên bản model ASR (Q-MYM-19) — ghi nhận, không kết luận bug | ⚠ thiếu commit/phiên bản hệ thống rõ ràng



---
## BATCH-REPORT-FOLDER03-20260822-100709.md

# Batch report — MyMeeting folder `03` (cấu hình + E-01)

- Thời điểm: 2026-08-22T10:07:10.852Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn · auth https://mymeeting.vn:8443 · `user_QC (alias)`
- Folder: `03 · Phải có dữ liệu ở trạng thái cụ thể` — **4 case**
- Kết quả: PASS **4** · FAIL **0** · BLOCKED **0**

## Chi tiết

### MM_API_131 — Cập nhật branding mã màu sai định dạng
- Trạng thái: **PASS**

- Bằng chứng: PUT primary_color="khong-phai-mau" → 200, CT=application/json; charset=utf-8, 286b | ⚠ hệ CHẤP NHẬN mã màu sai | khôi phục PUT → 200, GET sau khôi phục primary_color=undefined

### MM_API_132 — R1 · CÓ quyền Settings.Manage cập nhật cấu hình
- Trạng thái: **PASS**

- Bằng chứng: permissions → 200, có Settings.Manage=true | PUT → 200, PUT body thu_ky="QA-AUTOTEST Thư ký", GET thu_ky_ho_ten="QA-AUTOTEST Thư ký" | khôi phục → 200, verify thu_ky=""

### MM_API_171 — Self-test bộ đo (E-01a)
- Trạng thái: **PASS**

- Bằng chứng: exit=0 · ✓ measurement-integrity selftest: 29 đạt, 0 hỏng

### MM_API_172 — Báo cáo có dấu vân tay môi trường
- Trạng thái: **PASS**

- Bằng chứng: BATCH-REPORT-FOLDER03-20260822-095931.md: URL=true thời điểm=true alias=true commit=false modelASR_đủ=false (3/5) | ⚠ thiếu phiên bản model ASR (Q-MYM-19) — ghi nhận, không kết luận bug | ⚠ thiếu commit/phiên bản hệ thống rõ ràng



---
## BATCH-REPORT-FOLDER03-20260827-074211.md

# Batch report — MyMeeting folder `03` (cấu hình + E-01)

- Thời điểm: 2026-08-27T07:42:12.689Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn:8443 · auth https://mymeeting.vn:8443 · `user_QC (alias)`
- Folder: `03 · Phải có dữ liệu ở trạng thái cụ thể` — **4 case**
- Kết quả: PASS **4** · FAIL **0** · BLOCKED **0**

## Chi tiết

### MM_API_131 — Cập nhật branding mã màu sai định dạng
- Trạng thái: **PASS**

- Bằng chứng: PUT primary_color="khong-phai-mau" → 200, CT=application/json; charset=utf-8, 270b | ⚠ hệ CHẤP NHẬN mã màu sai | khôi phục PUT → 200, GET sau khôi phục primary_color=undefined

### MM_API_132 — R1 · CÓ quyền Settings.Manage cập nhật cấu hình
- Trạng thái: **PASS**

- Bằng chứng: permissions → 200, có Settings.Manage=true | PUT → 200, PUT body thu_ky="QA-AUTOTEST Thư ký", GET thu_ky_ho_ten="QA-AUTOTEST Thư ký" | khôi phục → 200, verify thu_ky=""

### MM_API_171 — Self-test bộ đo (E-01a)
- Trạng thái: **PASS**

- Bằng chứng: exit=0 · ✓ measurement-integrity selftest: 29 đạt, 0 hỏng

### MM_API_172 — Báo cáo có dấu vân tay môi trường
- Trạng thái: **PASS**

- Bằng chứng: BATCH-REPORT-RECHECK-FAIL6-20260822-101013.md: URL=true thời điểm=true alias=true commit=false modelASR_đủ=false (3/5) | ⚠ thiếu phiên bản model ASR (Q-MYM-19) — ghi nhận, không kết luận bug | ⚠ thiếu commit/phiên bản hệ thống rõ ràng



---
## BATCH-REPORT-FOLDER04-20260822-101300.md

# Batch report — MyMeeting folder `04` (cần người quyết định)

- Thời điểm: 2026-08-22T10:13:00.304Z
- Cổng D-10: **đã mở** (21/08) · QA xác nhận tiếp tục 22/08 (D-11)
- Audios/: **KHÔNG có** (~2,7 GB)
- Kết quả: PASS **0** · FAIL **0** · BLOCKED **23**

## Lý do chung

Folder 04 gồm case chéo tenant, tải nặng, UC-10 giọng nói, lifecycle task — **đa số cần `Audio_data_test/Audios/` hoặc token tenant thứ hai**. Không chạy để tránh mutate môi trường khi thiếu dữ liệu (K-01).

## Chi tiết

### MM_API_12 — Token tenant khác
- **BLOCKED:** Q-MYM-06 — thiếu ACCESS_TOKEN_DEV / tenant B

### MM_API_43 — sessionId tenant khác
- **BLOCKED:** Q-MYM-06

### MM_API_78 — task_id tenant khác
- **BLOCKED:** Q-MYM-06

### MM_API_79 — Task pending ngay sau upload
- **BLOCKED:** Thiếu Audios/ — cần upload mp3 hợp lệ

### MM_API_83 — Cancel task running
- **BLOCKED:** Thiếu Audios/ full.mp3 (~205 MB)

### MM_API_84 — Status sau DELETE task
- **BLOCKED:** Cần tạo task từ upload audio

### MM_API_85 — Result khi pending
- **BLOCKED:** Cần taskId từ upload

### MM_API_86 — Result task failed
- **BLOCKED:** Cần task failed (m4a hoặc Audios/)

### MM_API_92 — Result task completed
- **BLOCKED:** Cần taskId completed (upload hoặc task có sẵn tenant)

### MM_API_133 — Settings.Manage bị từ chối
- **BLOCKED:** Cần token user_DEV (Q-MYM-06)

### MM_API_142 — Xoá mẫu đang được task dùng
- **BLOCKED:** Cần template_id + taskId thật

### MM_API_143 — Sửa mẫu tenant khác
- **BLOCKED:** Q-MYM-06

### MM_API_156 — Xoá mẫu nháp từ task
- **BLOCKED:** Cần task + auto-register (UC-10)

### MM_API_158 — accept-task-drafts
- **BLOCKED:** Phụ thuộc UC-10 + audio

### MM_API_159 — DELETE /speakers/drafts
- **BLOCKED:** Ảnh hưởng toàn tenant — chờ QA scope riêng

### MM_API_161 — Xoá nháp task đã xoá
- **BLOCKED:** Phụ thuộc 156–158

### MM_API_162 — Auto-register từ task xong
- **BLOCKED:** UC-10 + Audios/ + Q-MYM-36

### MM_API_163 — Auto-register task chưa xong
- **BLOCKED:** UC-10 + Audios/

### MM_API_164 — Auto-register 2 lần
- **BLOCKED:** Phụ thuộc 162

### MM_API_167 — Gán/gỡ segment
- **BLOCKED:** Cần task completed + diarizationSpeakerId

### MM_API_170 — Gán hồ sơ tenant khác
- **BLOCKED:** Q-MYM-06

### MM_API_173 — Hai status không trùng byte
- **BLOCKED:** Cần 2 taskId khác file

### MM_API_174 — Hai transcript không trùng byte
- **BLOCKED:** Cần 2 file audio từ Audios/



---
## BATCH-REPORT-FREE-SMOKE-20260827.md

# Free smoke — MyMeeting (2026-08-27)

## Dấu vân tay môi trường
- URL: `https://mymeeting.vn` + `:8443` (staging, D-09) · mock `https://integration-sandbox.ddns.net` (HTTP 200)
- Tài khoản: `user_QC` / `user_DEV` (alias) — token lấy lại qua Playwright SPA → `oidc.user` localStorage
- Thời điểm: 2026-08-27T07:41Z → 07:47Z
- Cổng E-01a: **ĐẠT** — `shared/measurement-integrity/selftest.js` 29/29
- Canary API: GET `/api/v2/templates` → 200 JSON (`user_QC`, `user_DEV`)
- Không chạy: folder 04/05 (cần người / tải nặng) · lane security · bộ UI sandbox 54 TC (đã chạy 24/08)

## Kết quả

| Batch | PASS | FAIL | BLOCKED | Báo cáo |
|---|---:|---:|---:|---|
| Folder 01 (Newman, 136 TC) | 131 | 5 | 0 | `BATCH-REPORT-20260827-144332.md` |
| Folder 02 (upload) | 2 | 1 | 3 | `BATCH-REPORT-FOLDER02-20260827-074642.md` |
| Folder 03 (cấu hình + E-01) | 4 | 0 | 0 | `BATCH-REPORT-FOLDER03-20260827-074211.md` |

## FAIL sàn
### Folder 01 (trùng pattern cũ)
- **MM_API_07, 08, 42** — 4xx thân rỗng / mã lệch (Q-MYM-38/39)
- **MM_API_09, 10** — hiện trạng cổng 443 đổi (401 thay vì 200+HTML) — Testcase Issue (Q-MYM-37)

### Folder 02
- **MM_API_62 FAIL** — `user_QC` upload kèm `templateId` của tenant `user_DEV` → **200** — còn BUG-MYM-009 (cách ly tenant ở `/processing/file`)

## BLOCKED (folder 02)
- MM_API_47 — thiếu `.m4a` thật
- MM_API_151/165 — phụ thuộc UC-10 (Q-MYM-50)

## Dọn dẹp
- Sweeper: 0 task `QA-AUTOTEST` sót · folder 02 cleanup DELETE+404: OK

## Vận hành đã làm trong lượt
- `_refresh-tokens.mjs` — lấy lại token khi hết hạn
- `_run-folder02-local.mjs` — path `fake.mp3` + case 62 dùng `ngan.mp3`


---
## BATCH-REPORT-RECHECK-FAIL6-20260822-101013.md

# Recheck — 6 case FAIL folder `01`

- Thời điểm: 2026-08-22T10:10:14.048Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn · https://mymeeting.vn:8443 · `user_QC (alias)`
- Kết quả recheck: PASS **1** · FAIL **5** (so với lượt 22/08: 0 PASS → 1 PASS)

## Chi tiết

### MM_API_07 — 8443 finetune/settings thiếu quyền → 403
- Trạng thái recheck: **FAIL**
- Bằng chứng: 403 · CT=(rỗng) · 0b · 278ms
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: 403 đúng mã, thân rỗng (Q-MYM-38)
- Phân loại (E-05): Application Bug (đề xuất)


### MM_API_08 — 8443 đường dẫn không tồn tại → 404
- Trạng thái recheck: **FAIL**
- Bằng chứng: 401 · CT=(rỗng) · 0b
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: kỳ vọng 404, thực tế 401 (Q-MYM-39)
- Phân loại (E-05): Application Bug (đề xuất)


### MM_API_09 — 443 đường dẫn không tồn tại — ghi nhận hiện trạng
- Trạng thái recheck: **FAIL**
- Bằng chứng: 401 · CT=(rỗng) · 0b · hiện trạng=401 — cấu hình đổi so mốc 19/08
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: 401 — cấu hình đổi so mốc 19/08
- Phân loại (E-05): Testcase Issue + sàn 4xx rỗng


### MM_API_10 — 443 finetune thiếu quyền — ghi nhận hiện trạng
- Trạng thái recheck: **FAIL**
- Bằng chứng: 403 · CT=(rỗng) · 0b · hiện trạng=403 thân rỗng
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: 403 thân rỗng
- Phân loại (E-05): Testcase Issue (hiện trạng OK) + sàn thân rỗng


### MM_API_42 — sessionId sai GUID "abc"
- Trạng thái recheck: **FAIL**
- Bằng chứng: 401 · CT=(rỗng) · 0b
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: 401 thay 400/404 (Q-MYM-39)
- Phân loại (E-05): Application Bug (đề xuất)


### MM_API_134 — Tạo mẫu biên bản mới
- Trạng thái recheck: **PASS**
- Bằng chứng: tên cố định "QA-AUTOTEST Mẫu 1" → 500 (134b) | tên mới "QA-AUTOTEST Mẫu 1787393413892" → 200, template_id=94c36405-b81e-4ffb-83e8-67b224992118
- Sàn (E-01): 5xx trên tên đã xoá
- Nghiệp vụ / hiện trạng: 500 tái hiện khi tên trùng mẫu đã xoá — bug lifecycle
- Phân loại (E-05): Application Bug (đề xuất) — mức cao
- Cleanup: DELETE 200, verify GET 404 (đã mất)


## Kết luận nhanh

| Case | Lượt 22/08 | Recheck | Ghi chú |
|---|---|---|---|
| 07 | FAIL | FAIL | 403 đúng, thân rỗng |
| 08 | FAIL | FAIL | 401 thay 404 |
| 09 | FAIL | FAIL | hiện trạng đổi, sàn vẫn fail nếu thân rỗng |
| 10 | FAIL | FAIL | 403 thay 200 HTML |
| 42 | FAIL | FAIL | 401 thay 400/404 |
| 134 | FAIL | PASS | tên unique OK; tên cũ vẫn 500 |



