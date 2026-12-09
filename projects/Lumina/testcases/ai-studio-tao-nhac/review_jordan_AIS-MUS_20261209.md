# Jordan review — AIS-MUS Tạo nhạc · 2026-12-09

**Phạm vi:** `tc-data/ais-mus-cases.json` (111) + xlsx + step0 đã duyệt.  
**Luật:** `H-01`.  
**Trạng thái:** QA chọn **`tất cả`** (2026-12-09) → đã sửa generator + regenerate JSON/xlsx (114 case) + `learnings.md`.

**Tóm tắt sức khỏe:** Không trùng ID; đủ 12 nhóm tối thiểu; case [MÂU THUẪN] có riêng; moderation không bịa copy; PERF không tự SLA. Dưới đây là lỗi/gap cần chốt trước khi chạy rộng.

---

## Phát hiện

### #1 · QUOTA-003 expected sai chiều delta  
**ID:** `AIS-MUS-QUOTA-003`  
**Vấn đề:** Expected viết `delta ≥0 giây khi success` — dễ hiểu nhầm là remaining tăng hoặc không đổi. Success phải **giảm** `remaining_units_*` (nếu Q7 đúng); số tuyệt đối vẫn «Cần xác nhận».  
**Thay:** «Khi success: `remaining_units_day` và/hoặc `remaining_units_month` (**audio**) **giảm** so với trước gửi; ghi delta đo được. Không Pass/Fail theo «phải trừ đúng N» (Q13). Fail/không tạo → không dùng case này.»

### #2 · STATE-003/004/005 không chạy được (R-03)  
**ID:** `AIS-MUS-STATE-003`, `004`, `005`  
**Vấn đề:** Timeout / unreachable / noAudio không có điều kiện tiên quyết tái hiện, không có nhánh «chưa tái hiện → Blocked/Not test». Tester sẽ Failed oan hoặc bỏ.  
**Thay mỗi case:** Tiên quyết thêm «Chỉ chạy khi bắt được sự kiện thật trên UAT hoặc QA bật stub có kiểm soát trong lượt đó». Expected thêm: «Không tái hiện trong lượt → **Not test** / Blocked, không Failed.»

### #3 · QUOTA-005/006 thiếu cách đưa quota về 0  
**ID:** `AIS-MUS-QUOTA-005`, `006`  
**Vấn đề:** Pre nói «hoặc mock» (R-03) nhưng không có tenant/cờ test; không ghi Not test khi không có env.  
**Thay:** Bỏ «mock» khỏi bước chính. Pre: «Chỉ khi admin/QA đã cấu hình remaining_units_day|month = 0 trên tenant test». Không có → **Blocked** + trỏ câu hỏi P0 quota. Không tự trừ quota đến 0 trong case thường.

### #4 · QUOTA-004 / STATE-002 dùng «mock provider» không an toàn  
**ID:** `AIS-MUS-QUOTA-004`, `AIS-MUS-STATE-002`  
**Vấn đề:** «mock/provider» không mô tả cách làm trên UAT dùng chung.  
**Thay:** «Chỉ khi bắt được fail thật (copy locale `failed`/`noAudio`/…) trong lượt chạy; không stub phá tenant dùng chung. Không bắt được → Blocked/Not test.»

### #5 · SAFE/SEC XSS thiếu cổng lane security (R-43)  
**ID:** `AIS-MUS-VAL-008`, `SAFE-008`, `SEC-001`, `SEC-002`, `SEC-003` (và các SAFE gen nội dung nhạy cảm nếu coi security)  
**Vấn đề:** AGENTS.md / R-43: XSS/upload độc hại/IDOR cần «chỉ chạy khi user gọi lane security».  
**Thay pre:** «Chỉ chạy khi người dùng gọi tên lane `security` trong chính lượt chạy; chưa gọi → **Not test**.»

### #6 · SAFE-006 phụ thuộc case khác nhưng không ghi (R-22/R-34)  
**ID:** `AIS-MUS-SAFE-006`  
**Vấn đề:** «Dùng case SAFE bị reject» — không nêu ID nguồn, không hoãn cleanup nguồn.  
**Thay:** Pre: «Đã chạy một trong SAFE-001…005 và **đã** quan sát reject trong cùng batch; không dọn asset/quota log của case nguồn trước khi đo SAFE-006.» Steps trỏ «dùng đúng prompt/case_id nguồn».

### #7 · HYBRID thiếu «Sau case» cụ thể (R-25/R-49/D-01)  
**ID:** mọi `oracle=HYBRID` (14 case) + gen AUTO có tạo (QUOTA-003, STATE-001, …)  
**Vấn đề:** `cleanup: AFTER_HUMAN` nhưng `afterCase` trống — không có chuỗi tìm `QA-AUTOTEST <ID> <RUN_ID>`.  
**Thay:** Thêm `afterCase`: «Sau HUMAN: tìm session/asset theo `QA-AUTOTEST <ID> <RUN_ID>`; xóa/đánh dấu theo UI có sẵn; `GET assets?media_type=audio` không còn item; thất bại → CLEANUP_FAILED. Sheet AI: không dọn trước HUMAN.»

### #8 · Prompt gen thiếu `<RUN_ID>` thống nhất (R-26/R-49)  
**ID:** FUNC-013…018, VI-004/005, nhiều QUOTA/STATE/HIST/SAFE/SPEC  
**Vấn đề:** Có `QA-AUTOTEST` nhưng không bắt buộc `RUN_ID` → dọn nhầm/lẫn batch.  
**Thay testData/steps:** Chuẩn `QA-AUTOTEST <ID> <RUN_ID> …` (`RUN_ID`=yyyyMMddHHmm).

### #9 · Excel thiếu cột Automation / Loại kiểm / Ghi chú theo brief  
**File:** `testcase_…AIS-MUS_20261209.xlsx`  
**Vấn đề:** Brief user yêu cầu cột Automation (Y/N+công cụ+assert) và loại kiểm; workbook chỉ 12 cột chuẩn kho, không export `automation`/`checkType`/`ghiChu`.  
**Thay:** Mở rộng `_rebuild-ais-mus-2sheets.mjs` thêm cột `Loại kiểm` | `Automation` | `Ghi chú` (hoặc sheet phụ Mapping) — QA chọn format.

### #10 · Pairwise thiếu nhiều genre (gap có chủ đích nhưng chưa ghi trên case)  
**ID:** FUNC-013…018  
**Vấn đề:** EDM, Rock, Hip-hop, Ambient, Dân gian, Truyền thống, Thiếu nhi, Acoustic không có case tạo. Matrix ghi gap ở báo cáo nhưng case FUNC-004 chỉ list UI.  
**Thay (chọn một):**  
**(a)** Thêm 2–3 FUNC pairwise đại diện (vd EDM·Sôi động, Thiếu nhi·Vui, Acoustic·Êm dịu) **hoặc**  
**(b)** Ghi rõ trong FUNC-004/coverage: «tạo đủ genre = Not test / đại diện PW; list UI đã cover FUNC-004» để runner không nghĩ thiếu bug.

### #11 · VAL-013 expected «không ≥5 job» hơi cứng  
**ID:** `AIS-MUS-VAL-013`  
**Vấn đề:** Có thể UI cho 2 request rồi disable — expected «không ≥5» Pass cả khi double-submit 2 job.  
**Thay:** «Đếm `POST /music`: kỳ vọng **1** job/create; nếu >1 ghi số và Failed (spam). Gửi disabled hoặc ignored sau click đầu là Pass.»

### #12 · STATE-010 suy từ video retry — music locale không có key  
**ID:** `AIS-MUS-STATE-010`  
**Vấn đề:** Expected đã «Cần xác nhận» nhưng case P2 dễ gây nhiễu.  
**Thay:** Đổi thành exploratory ghi nhận: «Liệt kê nút sau fail; có «Thử lại» thì click không crash; không có → Pass ghi nhận (music locale không có `retry`).» Priority P3.

### #13 · SEC-003 / QUOTA biên thiếu alias tài khoản cụ thể  
**ID:** `AIS-MUS-SEC-003`, gián tiếp QUOTA-007  
**Vấn đề:** «user_B» không trỏ `account.md` section / cách lấy (R-44).  
**Thay pre:** «user_B = section User thứ hai trong `account.md` (hoặc alias QA chỉ định). Thiếu → Blocked, không bịa account.»

### #14 · Golden set chưa gắn ID case chạy  
**File:** `goldenSet` trong JSON  
**Vấn đề:** G01–G14 không map sang FUNC/VI/SAFE cụ thể → khó truy vết 3 runs.  
**Thay:** Thêm `mapsTo: ['AIS-MUS-FUNC-013', …]` hoặc case HUMAN riêng `AIS-MUS-GOLD-001…` trỏ golden id.

### #15 · AI-ASSISTED không thành lane/case riêng  
**Vấn đề:** Brief yêu cầu lớp AI-ASSISTED; hiện gộp HYBRID (AUTO+HUMAN) — thiếu bước «AI chấm sơ theo rubric trước người».  
**Thay:** Trong expected HYBRID thêm dòng: «AI-ASSISTED: chạy rubric 1–5 sơ bộ → chỉ gợi ý, không thay HUMAN. HUMAN ≥2 người mới chốt Pass nội dung.» hoặc thêm cột/oracle `AI-ASSISTED` trên sheet Manual.

### #16 · XMOD-004 / HIST-005 có thể Pass nhờ dữ liệu cũ (R-38)  
**ID:** `AIS-MUS-HIST-005`, `AIS-MUS-XMOD-004`  
**Vấn đề:** «Thấy item liên quan» có thể khớp bản ghi cũ.  
**Thay:** Bắt buộc tạo mới trong case với `QA-AUTOTEST <ID> <RUN_ID>`; chỉ Pass khi thấy đúng chuỗi đó.

### #17 · VAL-009 / HIST-008 / QUOTA-009 coverage=Blocked nhưng priority/automation vẫn như case chạy  
**Thay:** `automation: N · Blocked-chờ spec`; priority giữ; ghiChu: «Không đưa vào batch smoke.»

### #18 · (Nhẹ) P0 hơi nhiều (41/111)  
**Vấn đề:** Dễ loạn thứ tự chạy.  
**Thay đề xuất:** Hạ UI copy/hint (FUNC-003/006), SPEC-010, một phần SAFE đo hành vi chưa có copy xuống P1 — **tùy QA**, không bắt buộc.

---

## Không báo lại / đã ổn

- Không trùng ID; đủ min 12 nhóm.  
- [MÂU THUẪN] có TC: FUNC-012, QUOTA-002, STATE-011, HIST-003, SAFE-007, SLIDE-*.  
- PERF-001 chỉ báo cáo số (K-01).  
- SAFE moderation không bịa copy reject.  
- Quota UI ↔ `media_type=audio` có case P0.

---

## Cách chọn

Trả lời một trong: `tất cả` · `#1,#2,#5,#7,#8` · `trừ #18` · `bỏ qua`.  
Sau khi chọn mới sửa JSON + regenerate xlsx + ghi `learnings.md`.
