# Review Summary — Manual TC · MyMeeting API `/api/v2`

- **Reviewer:** Jordan (Principal QA Lead)
- **File reviewed:** `projects/MyMeeting/testcases/api-v2/tc-data/{part1,part2,part3,part4,test-data}.js`
- **Đối chiếu:** `blueprint_mymeeting-api_20260820.md` (mục ✅ ĐÃ DUYỆT) · `docs/swagger-v2-tich-hop.json`
  (29 path / 40 operation) · `API-MAP.md` §7–§9 · `README.md` §4.1/§6/§11/§12 · `pending/README.md`
- **Total TCs:** 160 (`MM_API_01`…`MM_API_160`) | **Date:** 2026-08-20
- **Bài học tích luỹ:** `references/learnings.md` **rỗng** — không mục nào được miễn flag.

| Metric | Số lượng |
|--------|---------|
| TC đạt (không có phát hiện nào) | 112 |
| TC có vấn đề | 48 |
| 🔴 Critical | 8 |
| 🟡 Major | 18 |
| 🟢 Minor | 7 |
| Missing TC | 11 (nằm trong #1–#7, #20–#22, #25) |
| Duplicated TC | 3 cặp (#14) |

## Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** | 6/10 | Kỷ luật `K-01` giữ rất tốt ở BVA (không bịa ngưỡng, trừ `MM_API_160`), nhưng DT thiếu 2 rule khả thi, ST thiếu 1 chuyển trạng thái, UC-11 gắn tag `[DT]` cho thứ không phải bảng quyết định. Bộ nghiêng nặng về EP (100/160 = 62,5%). |
| **Coverage** | 6/10 | Bề rộng thật sự tốt, nhưng con số **40/40 operation là sai** — thực tế 38/40. Thiếu 1 trong 3 lỗi prod mà `README` §12 tuyên bố là "case phải có". |
| **Clarity** | 9/10 | Cột `Test Data` là điểm sáng nhất của bộ: method + URL + payload nguyên văn, sao chép chạy được ngay. Tiếng Việt có dấu đầy đủ trong toàn bộ nội dung TC. |
| **Completeness** | 8/10 | Điều kiện tiên quyết đầy đủ, có cờ chặn `⛔`, có ghi chú dọn dữ liệu `D-01`/`D-02` và cảnh báo `D-04`. Trừ điểm vì số liệu tổng kết lệch nhau giữa các file giao nộp. |
| **Effectiveness** | 5/10 | **Điểm yếu nhất.** ~19 TC không có mệnh đề nào có thể FAIL. Nhiều TC assert mã trạng thái trần — đúng kiểu case sẽ **PASS trên endpoint không tồn tại** ở cổng 443 (chính bug #8 mà bộ này đang đi kiểm). |
| **Independence** | 6/10 | ~23 TC phụ thuộc TC trước. Với ST/vòng đời thì hợp lý, nhưng chưa khai báo thành chuỗi có thứ tự nên một FAIL sớm sẽ đổ dây chuyền và bị đọc nhầm thành nhiều lỗi. |
| **Overall Quality** | **6,5/10** | Bộ TC có chiều sâu thật (case dựng từ sự cố prod, kỷ luật đo lường, cảnh báo dữ liệu cá nhân). Chưa đạt 8 vì con số bao phủ sai, gần 1/8 số case không thể FAIL, và một loạt mã lỗi được ghi thẳng mà không có căn cứ đo. |

---

## Trả lời trực tiếp 6 câu bạn hỏi

| Câu hỏi | Trả lời |
|---|---|
| **Chèn `MM_API_156` có làm lệch gì khác không?** | **Có, 4 chỗ.** (a) Nó mở lại một nhóm đã đóng → Excel sẽ có 2 dòng nhóm trùng tên (#15). (b) `coverage` §3.2 liệt kê `MM_API_156` vào nhóm BLOCKED chéo tenant — sai, phải là `MM_API_155` (#17). (c) `README` §8, blueprint, charter, `questions` vẫn ghi "159 TC" (#27). (d) Comment đầu `part4.js` ghi `MM_API_107..159`. |
| **UC-11 đổi từ "đối chứng hai cổng" sang "vệ sinh dữ liệu (E-01b)" — hợp lý không?** | **Hợp lý về nội dung, sai về nhãn.** Bỏ đối chứng cổng ở UC-11 là đúng: `MM_API_06–09` đã gánh việc đó. Nhưng 4 TC mới không phải bảng quyết định — tag `[DT]` là kỹ thuật hình thức (#19), và `MM_API_158` không phải case API, lại yêu cầu "đã chạy xong batch" trong khi UC-11 tự khai là chạy **trước** batch. |
| **Tỉ lệ case âm tính?** | **74/160 = 46,3%** (đếm tay, định nghĩa: TC gửi dữ liệu không hợp lệ/bất thường hoặc nhắm vào đường lỗi/từ chối). **Cao hơn dải 30–40%** của checklist — bản thân việc đó không phải lỗi với bộ API. Vấn đề thật nằm chỗ khác: **19 trong số đó không có mệnh đề nào FAIL được** (#9), nên tỉ lệ âm tính *có hiệu lực* chỉ khoảng **34%**. |
| **BVA 11 TC — có nhánh nào spec CÓ số mà bỏ sót không?** | **Có, 3 chỗ.** (a) `SkipCount` khai `maximum: 2147483647` — hoàn toàn không được test (#20). (b) `GET /sessions` khai `page` mặc định `1`, `page_size` mặc định `20` — không có TC kiểm mặc định (#21). (c) `GET .../words` khai `from_segment` mặc định `0`, `to_segment` mặc định `50` — không kiểm (#21). |
| **TC trùng nhau?** | **3 cặp trong UC-02**: `MM_API_12`↔`27`, `13`↔`28`, `14`↔`30` (#14). Case GUID toàn số 0 xuất hiện ở `38, 58, 70, 86, 124, 136` nhưng **khác endpoint** → **không phải trùng**, đúng chuẩn EP. |
| **Mức phụ thuộc giữa các TC có chấp nhận được không?** | **Chấp nhận được, với một điều kiện.** ~23 TC ghi "đã chạy MM_API_xx". Với ST (`73→74→75`, `125→126→127/128`, `143→144`) thì chuỗi là **bản chất của kỹ thuật**, không thể tách. Nhưng phải khai báo thành **suite có thứ tự** và ghi rõ "TC này BLOCKED nếu TC tiền đề FAIL", nếu không `run-tc` sẽ báo 5 FAIL cho 1 nguyên nhân (#26 phần ghi chú). |

---

# Chi tiết từng phát hiện

## 🔴 Critical

### #1 · UC-07 `[EG] Đoán lỗi` — nhánh đã duyệt, sinh ra 0 TC
**Severity:** 🔴 Critical **Kỹ thuật:** EG
**Vấn đề:** Blueprint đã duyệt ghi `UC-07 › [EG] Đoán lỗi ... 2` (và ma trận phủ ghi `EG 2`). Bộ TC
thực tế: UC-07 kết thúc ở `MM_API_106` với đúng 2 nhóm `[EP] bộ lọc` (93–98) và `[BVA]` (99–106).
**Không có nhóm EG nào.** Đây là nhánh trong blueprint đã duyệt mà không có TC tương ứng.
*(Nguyên nhân gốc: chính blueprint tự mâu thuẫn — dòng tổng ghi `14 TC` trong khi các nhánh con cộng
lại là 16. Người sinh đã lấy 14 và lặng lẽ bỏ nhánh EG.)*
**Đề xuất:** Thêm 2 TC vào nhóm mới `UC-07 Danh sách tác vụ › [EG] Đoán lỗi`, đặt ngay sau `MM_API_106`:

> **`Phân trang sâu quá tổng số bản ghi không làm hỏng danh sách`** · `Medium`
> **Điều kiện tiên quyết:** như `PRE_TASK`
> **Các bước:** `1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=999999&MaxResultCount=10`
> **Test Data:** `GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=999999&MaxResultCount=10`
> **Kết quả mong đợi:**
> `1. Phản hồi:`
> `    - Mã 200, Content-Type chứa "application/json"`
> `    - items là mảng rỗng`
> `    - totalCount VẪN bằng tổng thật của tenant (không bị đặt về 0)`
> `    - KHÔNG 5xx — đối chiếu với MM_API_91 (cùng dạng lỗi trên endpoint conversation)`

> **`Lọc Status và Search mâu thuẫn nhau không bị bỏ qua một vế`** · `Medium`
> **Điều kiện tiên quyết:** `- Như PRE_TASK` · `- Biết một chuỗi chỉ xuất hiện trong meeting_title của task đã failed`
> **Các bước:** `1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?Status=completed&Search=<chuỗi chỉ có ở task failed>&MaxResultCount=20`
> **Kết quả mong đợi:**
> `1. Phản hồi:`
> `    - Mã 200, thân JSON`
> `    - items là mảng rỗng — hai bộ lọc phải AND với nhau`
> `    - Nếu trả về task failed: bộ lọc Status bị bỏ qua khi có Search`
> `    - Nếu trả về task completed không khớp Search: bộ lọc Search bị bỏ qua`
> `      Cả hai đều là lỗi thật — hệ khách lọc sai mà tưởng đúng`

---

### #2 · `DELETE /api/v2/speakers/{speakerId}` — 0 TC, mà lại là đường dọn dữ liệu của `MM_API_134`
**Severity:** 🔴 Critical **Kỹ thuật:** EP + ST
**Vấn đề:** Blueprint UC-10 duyệt nhánh `[EP] Hồ sơ người nói: tạo · sửa · xoá · id không tồn tại ... 6`.
Bộ TC có tạo (`134`), sửa (`135`), id không tồn tại (`136`), đọc (`131`, `132`, `133`) — **không có TC nào
gọi `DELETE /api/v2/speakers/{speakerId}`**. Nặng hơn: `MM_API_134` ghi *"★ Sau case: xoá hồ sơ vừa tạo
(D-01)"* — tức bộ TC **dùng một endpoint chưa từng được kiểm chứng để dọn dữ liệu**, và `D-02` bắt buộc
`delete() → đọc lại → xác nhận đã mất`. Hiện không ai chứng minh việc dọn đó có thật sự sạch không.
**Đề xuất:** Thêm 1 TC vào nhóm `UC-10 Người nói › [EP] Lớp tương đương — hồ sơ người nói`, ngay sau `MM_API_136`:

> **`Xoá hồ sơ người nói rồi đọc lại xác nhận đã mất thật (D-02)`** · `High`
> **Điều kiện tiên quyết:** `PRE_W` + `- Đã chạy MM_API_134, có speaker_id của hồ sơ QA-AUTOTEST`
> **Các bước:**
> `1. Gửi GET {{baseUrl}}/api/v2/speakers, ghi lại total_count`
> `2. Gửi DELETE {{baseUrl}}/api/v2/speakers/{speaker_id}`
> `3. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}`
> `4. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=true`
> **Test Data:** `DELETE {{baseUrl}}/api/v2/speakers/{{speakerId}}`
> **Kết quả mong đợi:**
> `2. Mã 4xx hay 2xx đều ghi lại; thân là JSON, không phải HTML`
> `3. Mã 404 — đọc lại xác nhận đã mất thật (D-02), không phải chỉ ẩn khỏi danh sách`
> `4. total_count giảm đúng 1 so với bước 1, KỂ CẢ khi bật include_drafts=true`
> `    - Còn thấy ở lượt include_drafts=true: xoá chỉ đánh dấu, hồ sơ sinh trắc vẫn nằm lại → vi phạm D-02, và với dữ liệu giọng người thật thì đây là vấn đề D-04, không chỉ là rác`
> `    - Đây là endpoint mà mọi TC UC-10 dựa vào để dọn — chưa PASS case này thì chưa được chạy batch UC-10`

---

### #3 · Con số "40/40 operation (100%)" là **sai** — thực tế 38/40, và phép đo tự nó hỏng
**Severity:** 🔴 Critical **Kỹ thuật:** — (`E-01` toàn vẹn dụng cụ đo)
**Vấn đề:** `coverage_mymeeting-api_20260820.md` §1 và §5 khẳng định **40/40 (100%)**, "đo bằng script,
không tự khai". Đếm tay theo `method + path` cho ra **38/40**. Hai operation không có TC nào chạm tới:

| Operation thiếu | Vì sao script không thấy |
|---|---|
| `DELETE /api/v{version}/speakers/{speakerId}` | script khớp theo **đường dẫn**, mà `speakers/{speakerId}` đã được `MM_API_135` (PATCH) và `MM_API_136` (GET) chạm tới |
| `GET /api/v{version}/settings/branding` | bị `PUT .../branding` (`116–118`) và `GET .../branding/public` (`109`) che. Endpoint này chỉ xuất hiện trong **cột điều kiện tiên quyết** của `MM_API_116`, không phải một bước thực hiện |

Spec có **29 path nhưng 40 operation** — script khớp path mà không khớp method thì **không thể** phân biệt
được 11 operation dùng chung path. Đây đúng là dạng hỏng `E-01` mà kho này lập ra để chặn: *script chạy
trơn tru, xuất báo cáo đầy đủ, và con số là rác*. Cảnh báo sai số đã ghi ở §1 chỉ nói về "số TC trên từng
endpoint", **không** nói về chính con số 40/40.
**Đề xuất:**
1. Sửa `coverage` §1 và §5 thành **38/40 (95%)**, liệt kê thẳng 2 operation còn thiếu.
2. Sửa script bao phủ: khoá đối chiếu phải là `METHOD + path`, lấy method từ chuỗi `Gửi GET|POST|PUT|PATCH|DELETE`
   trong `Các bước thực hiện` (không lấy từ `Điều kiện tiên quyết`).
3. Thêm dòng vào §1: *"Endpoint chỉ xuất hiện ở cột Điều kiện tiên quyết KHÔNG được tính là đã phủ."*
4. Sau khi thêm TC ở #2 và 1 TC cho `GET /settings/branding` (xem #25) mới được ghi lại 40/40.

---

### #4 · ST vòng đời task thiếu chuyển `running → cancelled` — nhánh có trong blueprint, có bằng chứng prod
**Severity:** 🔴 Critical **Kỹ thuật:** ST
**Vấn đề:** Blueprint duyệt liệt kê rõ `running ──► cancelled (huỷ) MM_API_66`. Bộ TC UC-05 ST gồm
`73` (pending) · `74` (→running) · `75` (→completed) · `76` (→failed) · `77` (đọc task đã xoá) ·
`78`/`79` (lấy result sai trạng thái) · `80` (đối chiếu 2 trường gốc) — **không có TC nào cho `cancelled`**.
Đây không phải trạng thái lý thuyết: `README` §12 ghi **6 task `cancelled` trên prod**, có task chạy tới
**23 phút 22** rồi mới bị huỷ, và `Q-MYM-12` đang treo đúng câu hỏi này ("huỷ thì worker có dừng thật
không, GPU có được giải phóng không"). Mâu thuẫn nội bộ: `MM_API_80` **assert** rằng tập giá trị `status`
phải nằm trong `pending, running, completed, failed, cancelled` — bộ TC khẳng định `cancelled` tồn tại
nhưng không bao giờ tạo ra nó.
**Đề xuất:** Thêm 1 TC vào nhóm `UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ`,
ngay sau `MM_API_76` (dùng đúng cách đã được chấp nhận ở `MM_API_77`: mượn endpoint nội bộ và ghi rõ):

> **`Task chuyển running → cancelled, worker dừng thật và giải phóng tài nguyên`** · `High`
> **Điều kiện tiên quyết:**
> `- Như PRE, ⛔ Chờ Q-MYM-02`
> `- Cần một task đang ở trạng thái running (tệp đủ dài để kịp huỷ — dùng full.mp3)`
> `- ⚠ Huỷ nằm NGOÀI bề mặt đối tác (Q-MYM-34) — dùng đường nội bộ và ghi rõ trong báo cáo`
> **Các bước:**
> `1. Tải tệp lên, theo dõi tới khi status = "running", ghi lại current_step và thời điểm`
> `2. Gửi DELETE {{baseUrl}}/api/v2/processing/tasks/{taskId}/cancel`
> `3. Gửi GET {{baseUrl}}/api/v2/processing/status/{taskId} ngay sau đó`
> `4. Gửi lại GET status sau 120 giây`
> **Test Data:** `DELETE {{baseUrl}}/api/v2/processing/tasks/{{taskId}}/cancel   ← endpoint NỘI BỘ, ngoài bề mặt đối tác`
> **Kết quả mong đợi:**
> `3. status là "cancelled"; thân là JSON`
> `4. So với bước 3:`
> `    - status VẪN là "cancelled" — không tự quay lại running hay nhảy sang completed`
> `    - progress và step_progress KHÔNG tăng thêm → worker đã dừng thật, không chạy nốt rồi vứt kết quả (Q-MYM-12)`
> `    - Ghi lại giá trị AudioDurationSeconds/completed_at: dữ liệu prod cho thấy task cancelled có trường này rỗng`
> `    - progress vẫn tăng sau khi huỷ: huỷ chỉ đổi nhãn, GPU vẫn bị chiếm — ghi rõ, đây là câu trả lời cho Q-MYM-12`

---

### #5 · Thiếu case cho lỗi prod xảy ra **nhiều nhất** — `Task interrupted by application restart`
**Severity:** 🔴 Critical **Kỹ thuật:** EG
**Vấn đề:** `README` §12 liệt kê **ba** kiểu lỗi đã xảy ra thật trên prod và ghi thẳng: *"đây là case phải
có, không phải case giả định"*. Bộ TC phủ 2:

| Lỗi prod | Số lần | TC |
|---|---|---|
| `Format not recognised` với `.m4a` | 2 | `MM_API_44` ✅ |
| `failed` không có thông báo lỗi | 1 | `MM_API_76` ✅ |
| **`Task interrupted by application restart`** | **5** | **— thiếu** |

Đây là kiểu lỗi **xảy ra nhiều nhất** (5/8 task failed), luôn dính file lớn (173 MB, 183 MB), và
**cùng một file thử lại 3 lần đều chết** — `Q-MYM-11` đang treo vì chuyện này. `MM_API_67` **không** phủ
được: nó ngắt mạng phía client **lúc đang tải lên**, còn lỗi này xảy ra ở phía worker **lúc đang xử lý**.
Hai chỗ khác nhau, hai nguyên nhân khác nhau.
**Đề xuất:** Thêm 1 TC vào nhóm `UC-04 Tải file audio › [EG] Đoán lỗi`, sau `MM_API_68`:

> **`Tệp lớn 205 MB chạy tới cùng, không chết vì "Task interrupted by application restart"`** · `High`
> **Điều kiện tiên quyết:**
> `- Như PRE_FILE, ⛔ Chờ Q-MYM-01/Q-MYM-02`
> `- ⚠ Case tải nặng — cần đồng ý rõ ràng trước khi bắn vào máy chủ dùng chung (README §6)`
> `- Bối cảnh prod 2026-07-10: 5 task chết vì lý do này, đều là file 173–183 MB; riêng AGS.m4a thử lại 3 lần đều chết (Q-MYM-11)`
> **Các bước:**
> `1. Gửi POST {{baseUrl}}/api/v2/processing/file với full.mp3 (204,9 MB)`
> `2. Theo dõi GET {{baseUrl}}/api/v2/processing/status/{taskId} mỗi 60 giây tới khi kết thúc`
> `3. Nếu task kết thúc ở trạng thái failed: lặp lại bước 1–2 thêm 2 lần với ĐÚNG tệp đó`
> **Test Data:** `file = Audio_data_test/Audios/full.mp3 (204,9 MB)` · `meetingTitle = "QA-AUTOTEST tệp lớn 205MB"`
> **Kết quả mong đợi:**
> `2. Task đi tới "completed":`
> `    - error_message là null`
> `    - Ghi lại tổng thời gian xử lý và tỉ lệ (thời gian ÷ thời lượng audio) — mốc prod trung vị 0,298`
> `3. Nếu failed với error_message chứa "interrupted by application restart":`
> `    - DỰNG LẠI ĐƯỢC lỗi prod — chuyển sang analyze-failure, phân loại giữa Application Bug và Environment Issue (E-05)`
> `    - Ghi rõ SỐ LẦN thử lại và kết quả từng lần: 3/3 chết thì khớp đúng dấu vết AGS.m4a trên prod và đóng được Q-MYM-11`
> `    - ⚠ 3 lần chạy là điều kiện của nhãn Flaky trong kho này — ghi rõ số lần vào báo cáo (E-05)`

---

### #6 · Không TC nào kiểm kiểu dữ liệu mốc thời gian, trong khi spec khai **ba kiểu khác nhau** cho cùng một trường
**Severity:** 🔴 Critical **Kỹ thuật:** EP (Data Type)
**Vấn đề:** Đây là dữ kiện **spec CÓ** mà bộ TC không dùng. Cùng tên trường `created_at`, ba cách khai
trong cùng một bản hợp đồng:

| Schema | Dòng | Kiểu khai |
|---|---|---|
| `Sessions.SessionDto.created_at` | 2405 | `string` + `format: date-time` |
| `Speakers.SpeakerProfileDto.created_at` · `Templates.SummarizationTemplateDto.created_at` · `Speakers.CreateSpeakerResponseDto.created_at` | 2718 · 2946 · 2627 | `string`, **không có `format`** |
| `Processing.TaskStatusResponseDto.{created_at,started_at,completed_at}` · `TaskListItemDto` · `TaskCreateResponseDto` | 3347–3359 · 3189 · 3144 | **`number` + `format: double`** (epoch) |

Và `API-MAP.md` §7.1 đã **đo được** trên hệ thật: `created_at, started_at, completed_at` trả về **epoch
giây, KHÔNG phải ISO** — khớp `number/double`, tức phía task là đúng spec, còn phía session/template/speaker
thì chưa ai kiểm. Hệ khách đọc `created_at` của phiên và `created_at` của task bằng cùng một hàm parse sẽ
hỏng, và hỏng **lặng lẽ** (ra ngày 1970 hoặc `Invalid Date`, không phải lỗi HTTP). Bộ TC hiện chỉ liệt kê
tên trường (`MM_API_69`, `MM_API_37`) mà **không bao giờ kiểm kiểu**.
**Đề xuất:** Thêm 1 TC vào nhóm `UC-05 Trạng thái tác vụ › [EP] Lớp tương đương — taskId`, sau `MM_API_69`:

> **`Mốc thời gian trả về đúng kiểu spec khai — epoch ở task, ISO ở phiên`** · `High`
> **Điều kiện tiên quyết:** `PRE_TASK` + `- Có sessionId của một phiên và taskId của một task completed` + `- API-MAP.md §7.1 đo được 2026-08-19: task trả epoch giây, không phải ISO`
> **Các bước:**
> `1. Gửi GET {{baseUrl}}/api/v2/processing/status/{taskId}`
> `2. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=1`
> `3. Gửi GET {{baseUrl}}/api/v2/sessions/{sessionId}`
> `4. Gửi GET {{baseUrl}}/api/v2/templates, đọc created_at của mẫu đầu tiên`
> **Kết quả mong đợi:**
> `1. created_at, started_at, completed_at là SỐ (JSON number), không phải chuỗi — spec khai number/double`
> `    - Quy đổi epoch giây ra ngày phải rơi vào khoảng hợp lý (2026), không phải 1970 hay 55xxx`
> `2. Cùng kết luận cho TaskListItemDto`
> `3. created_at, updated_at, expected_start_time là CHUỖI ISO 8601 parse được — spec khai string/date-time`
> `4. created_at của mẫu là chuỗi, nhưng spec KHÔNG khai format — ghi lại nguyên văn giá trị và định dạng thực tế`
> `    - Đây là dữ kiện đang thiếu trong hợp đồng: ghi vào Q-MYM-33`
> `    - Ba kiểu khai khác nhau cho cùng một tên trường (SessionDto string/date-time · TaskStatusResponseDto number/double · SummarizationTemplateDto string không format) là lỗ hổng hợp đồng thứ tư, bổ sung vào API-MAP.md §9.4`

---

### #7 · Bảng quyết định "cổng × quyền" chỉ sinh 4/6 rule khả thi — thiếu đúng ô chứng minh bug #8
**Severity:** 🔴 Critical **Kỹ thuật:** DT
**Vấn đề:** Blueprint duyệt ghi `(443 | 8443) × (đủ quyền | thiếu quyền | path không tồn tại)` = **6 tổ hợp
khả thi**. Bộ TC sinh 4: `06` (8443 × đủ quyền) · `07` (8443 × thiếu quyền) · `08` (8443 × không tồn tại) ·
`09` (443 × không tồn tại). **Thiếu `443 × thiếu quyền` và `443 × đủ quyền`.**

Hai ô này không phải "tổ hợp đã bị điều kiện trước chặn" — chúng **đã được đo thật** và nằm ngay trong
`API-MAP.md` §8: `/api/v2/finetune/settings` trả **403 ở 8443** nhưng **200 + HTML ở 443**;
`/api/v2/templates` trả **200 JSON ở cả hai**. Ô `443 × thiếu quyền` chính là **dấu vết nghiêm trọng nhất
của bug #8**: hệ khách bị từ chối quyền mà nhận `200 OK`. `Q-MYM-30` (câu hỏi 🔴 CHẶN) đang treo đúng chỗ
"hệ khách gọi cổng nào" — bỏ ô này là bỏ bằng chứng cho câu hỏi chặn.
**Đề xuất:** Thêm 2 TC vào nhóm `UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)`,
đặt ngay sau `MM_API_09`, và đánh lại nhãn rule cho đủ R1…R6:

> **`R5 · Cổng 443 + thiếu quyền (finetune/settings): hiện nuốt 403 thành 200 kèm HTML (ứng viên bug #8)`** · `High`
> **Điều kiện tiên quyết:** `PRE_TOKEN` + `- Mốc đo 2026-08-19 (API-MAP.md §8): 8443 trả 403, còn 443 trả 200 + HTML`
> **Các bước:** `1. Gửi GET https://mymeeting.vn/api/v2/finetune/settings kèm token user_QC`
> **Test Data:** `GET https://mymeeting.vn/api/v2/finetune/settings` + `Authorization: Bearer <token user_QC>`
> **Kết quả mong đợi:**
> `1. Ghi nhận HIỆN TRẠNG, không phải kỳ vọng đúng:`
> `    - Mã 200 và Content-Type "text/html" → khớp mốc 2026-08-19, bug #8 vẫn còn. Đây là ô NẶNG NHẤT của bảng: hệ khách bị từ chối quyền nhưng nhận 200 OK`
> `    - Mã 403 và Content-Type JSON → proxy đã được sửa; cập nhật API-MAP.md §8, BUG-LIST mục 8 và Q-MYM-30`
> `    - Đối chiếu trực tiếp với MM_API_07 (cùng đường dẫn, cổng 8443): chênh lệch giữa hai TC này CHÍNH LÀ giá trị đo được của bug #8`

> **`R6 · Cổng 443 + đủ quyền (templates): trả 200 JSON giống hệt cổng 8443 — mẫu đối chứng`** · `High`
> **Điều kiện tiên quyết:** `PRE_TOKEN` + `- Bộ này KHÔNG kiểm sản phẩm — nó kiểm dụng cụ đo (E-01). Chạy TRƯỚC mỗi batch.`
> **Các bước:** `1. Gửi GET https://mymeeting.vn/api/v2/templates kèm token hợp lệ`
> **Kết quả mong đợi:**
> `1. Mã 200, Content-Type chứa "application/json", thân có trường "templates"`
> `    - Trùng khớp từng mục với MM_API_06 (cùng đường dẫn, cổng 8443) → xác nhận đường đi qua proxy là lành, và mọi khác biệt ở R5 đúng là do thiếu quyền chứ không phải do cổng hỏng toàn diện`
> `    - Đây là ô đối chứng: thiếu nó thì không loại trừ được giả thuyết "cổng 443 hỏng với mọi request"`

---

### #8 · `MM_API_160` bịa ngưỡng "100–200 từ mỗi phút" và tự mâu thuẫn
**Severity:** 🔴 Critical **Kỹ thuật:** — (`E-01b`, vi phạm `K-01`)
**Vấn đề:** Kết quả mong đợi ghi *"Kết quả nằm trong khoảng khoảng 100–200 từ mỗi phút (nhịp nói tiếng
Việt thông thường)"*, rồi ngay dưới lại ghi *"KHÔNG phải chấm chất lượng AI. Không dùng để kết luận
đạt/không đạt"*. Hai câu này phủ định nhau: câu đầu là một ngưỡng chấm được, câu sau bảo đừng chấm.
Con số `100–200` **không có trong spec, không có trong `README` §12, không có trong bất kỳ tài liệu nào**
— đúng định nghĩa "bịa ngưỡng" của `K-01`, và luật vàng của `techniques.md` gọi đây là *lỗi nặng nhất
của skill này*. Quan trọng hơn: `E-01b` không yêu cầu ngưỡng tuyệt đối, nó yêu cầu so với **phân bố của
chính batch** (*"không được ngắn bất thường so với phân bố của batch"*).
**Đề xuất:** Giữ TC, thay toàn bộ cột `Kết quả mong đợi` bằng phép so tương đối — không cần ai chốt số:

> **Kết quả mong đợi (thay mới):**
> `3. So với phân bố của chính batch, không so với ngưỡng tuyệt đối:`
> `    - Tính số từ/phút cho MỌI task completed trong batch, lấy trung vị làm mốc của lượt chạy`
> `    - Không task nào được thấp hơn 50% trung vị của batch — thấp hơn là dấu hiệu mất phần lớn audio dù API vẫn trả 200`
> `    - Không task nào được bằng 0 khi status là "completed"`
> `    - Ghi lại trung vị của lượt này vào dấu vân tay báo cáo; đợt sau lệch mạnh so với con số này thì phải giải thích được nguyên nhân TRƯỚC khi báo (E-04)`
> `    - ⚠ Đây là phép kiểm dụng cụ đo, KHÔNG phải chấm chất lượng AI. Chưa ai chốt ngưỡng chất lượng (Q-MYM-09), nên tuyệt đối không quy đổi con số này thành đạt/không đạt`

**Đồng thời** sửa `test-data.js` dòng `MM_API_160`: bỏ `Dải hợp lý: ~100–200 từ/phút`, thay bằng
`So với trung vị số từ/phút của chính batch (không có ngưỡng tuyệt đối)`.

---

## 🟡 Major

### #9 · 19 TC không có mệnh đề nào FAIL được — case chạy xong luôn "xanh"
**Severity:** 🟡 Major **Kỹ thuật:** EP/EG
**Vấn đề:** Trong 74 TC âm tính, có 29 TC chỉ "ghi nhận hành vi". **4 trong đó đã được QA duyệt**
(`29`, `30`, `151`, `61`) và **6 nữa là chỗ spec im lặng thật sự** (`44`, `52`, `55`, `65`, `66`, `106`) —
tôi **không** flag 10 case này. Còn lại **19 TC** mà mọi kết cục đều được ghi là "chấp nhận được", nên
người chạy không bao giờ điền `Failed`:

`MM_API_14 · 18 · 19 · 20 · 22 · 24 · 47 · 50 · 58 · 64 · 94 · 111 · 112 · 114 · 115 · 118 · 122 · 123 · 129`

Chúng vẫn có giá trị *thăm dò*, nhưng đang chiếm chỗ trong bộ TC như thể là phép đo. Một TC không FAIL
được thì không bắt được bug.
**Đề xuất:** Không xoá. Thêm **một khối sàn giống nhau** vào cuối cột `Kết quả mong đợi` của cả 19 TC —
đây là mức tối thiểu chấm được mà **không** cần chốt thêm dữ kiện nào:

> `★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):`
> `    - Mã trạng thái KHÔNG thuộc 5xx`
> `    - Content-Type chứa "application/json", KHÔNG phải "text/html" (API-MAP.md §8)`
> `    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ`
> `    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì`

Riêng **`MM_API_111`** (PUT thiếu trường) cần thêm một dòng nữa, vì đây là chỗ **mất dữ liệu**, không phải
chỗ ghi nhận trung tính:

> `    - Nếu 7 trường còn lại bị XOÁ TRẮNG: DỪNG NGAY, khôi phục cấu hình từ bản ghi ở MM_API_107, đánh dấu ứng viên bug và báo cổng QA (H-02) trước khi chạy tiếp bất kỳ case PUT nào — các case sau đều ghi đè lên cùng bản ghi cấu hình này`

---

### #10 · Ghi thẳng mã `400` mà không có căn cứ đo lẫn căn cứ spec
**Severity:** 🟡 Major **Kỹ thuật:** — (vi phạm quyết định QA về kỳ vọng case lỗi)
**Vấn đề:** QA đã chốt: *"Mã 4xx + thân JSON, ghi lại mã thực tế"*, **không** khẳng định mã cụ thể vì spec
khai `200` cho cả 40/40 operation. Bốn TC ghi thẳng `400`:

| TC | Ghi | Căn cứ |
|---|---|---|
| `MM_API_32` | *"Mã 400"* (JSON sai cú pháp) | không có trong spec, không có trong mốc đo 2026-08-19 |
| `MM_API_99` | *"Mã 400, thân JSON có validationErrors"* (`SkipCount=-1`) | spec khai `minimum: 0` — nhưng đó là **ràng buộc**, không phải **mã phản hồi** |
| `MM_API_102` | *"Mã 400…"* (`MaxResultCount=0`) | như trên (`minimum: 1`) |
| `MM_API_105` | *"Mã 400…"* (tràn int32) | không có căn cứ nào |

`MM_API_99` còn tự bào chữa: *"Đây là biên spec CÓ khai, nên được phép chấm đạt/không đạt"*. Câu đó đúng
một nửa: được phép chấm **hành vi chặn**, không được phép chấm **mã trả về**. Nếu hệ trả `422` hay `409`
thì TC hiện tại sẽ ghi `Failed` cho một hành vi có thể hoàn toàn đúng.
**Đề xuất:** Thay dòng kỳ vọng của cả 4 TC theo mẫu (ví dụ cho `MM_API_99`):

> `1. Phản hồi:`
> `    - Mã 4xx (kỳ vọng 400, spec KHÔNG khai mã lỗi nào — Q-MYM-32). Ghi lại mã thực tế`
> `    - Content-Type chứa "application/json", KHÔNG phải "text/html"`
> `    - Thân có nêu được tên trường SkipCount (ABP thường trả envelope {"error":{...,"validationErrors":[...]}} — mốc 2026-08-19)`
> `    - KHÔNG được 200: spec khai minimum=0, nhận -1 mà báo thành công là sai ràng buộc đã tài liệu hoá`
> `    - KHÔNG được 5xx`

Điểm mấu chốt giữ nguyên được sức chấm: **"không được 200"** là mệnh đề chấm được và có căn cứ spec;
**"phải là 400"** thì không.

---

### #11 · UC-01 dùng ba kiểu ghi kỳ vọng khác nhau cho cùng một nhóm EP
**Severity:** 🟡 Major **Kỹ thuật:** EP
**Vấn đề:** Cùng nhóm `[EP] loại token`, cùng bản chất "token không dùng được", nhưng:

| TC | Kỳ vọng | Nhận xét |
|---|---|---|
| `MM_API_02` | *"Mã trạng thái **401**"* | ghi cứng, không có căn cứ đo |
| `MM_API_03` | *"Mã **4xx** (kỳ vọng 401)"* | ✅ đúng chuẩn đã chốt |
| `MM_API_04` | *"Mã trạng thái **401**"* | ghi cứng |
| `MM_API_05` | *"Mã **403 (hoặc 401)**"* | ✅ chấp nhận được |

`MM_API_02` còn tự mâu thuẫn: khẳng định `401` ở dòng đầu rồi dòng cuối lại ghi *"spec không khai mã lỗi —
Q-MYM-32"`. Mốc đo 2026-08-19 chỉ đo `403` (thiếu quyền) và `404` (không tồn tại) — **chưa từng đo `401`**.
**Đề xuất:** Đưa `MM_API_02` và `MM_API_04` về đúng mẫu của `MM_API_03`:

> **`MM_API_02` — Kết quả mong đợi (thay mới):**
> `1. Phản hồi:`
> `    - Mã 4xx (kỳ vọng 401 theo RFC 6750; spec không khai — Q-MYM-32). Ghi lại mã thực tế`
> `    - KHÔNG được 200 và KHÔNG được trả dữ liệu templates — request không có danh tính mà đọc được dữ liệu tenant là lỗi nghiêm trọng`
> `    - Content-Type chứa "application/json", KHÔNG phải "text/html"`
> `    - Có header WWW-Authenticate — ghi lại giá trị`

> **`MM_API_04` — Kết quả mong đợi (thay mới):**
> `1. Phản hồi:`
> `    - Mã 4xx (kỳ vọng 401). Ghi lại mã thực tế`
> `    - Thân là JSON`
> `    - KHÔNG được 200: token hết hạn mà vẫn dùng được là lỗi vòng đời token`
> `    - Thông báo phân biệt được với trường hợp thiếu token (MM_API_02) — ghi lại cả hai để đối chiếu`

---

### #12 · Bảy TC ghi thẳng `404` bằng cách suy rộng từ một phép đo trên endpoint khác
**Severity:** 🟡 Major **Kỹ thuật:** EP
**Vấn đề:** `MM_API_70` ghi `404` là **đúng** — có mốc đo trực tiếp (`API-MAP.md` §8:
`/processing/status/000…000` → `404 JSON` ở cả hai cổng), và TC có trích mốc đó. `MM_API_08`/`09` cũng đúng
vì có dòng đo tương ứng. Nhưng bảy TC dưới đây ghi cứng `404` cho **endpoint chưa từng đo**, và **không TC
nào trích được nguồn**:

`MM_API_38` (sessions/{id}) · `86` (result/{id}) · `124` (templates/{id}) · `126` (templates sau khi xoá) ·
`127` (xoá lần hai) · `128` (sửa sau khi xoá) · `136` (speakers/{id})

Đây là suy luận hợp lý, nhưng vẫn là suy luận — và với hợp đồng khai `200` cho 40/40 operation thì nó
thuộc đúng ranh giới `api-test-design.md` cấm.
**Đề xuất:** Giữ `404` làm kỳ vọng nhưng hạ xuống mức "kỳ vọng có nguồn", theo mẫu (ví dụ `MM_API_38`):

> `1. Phản hồi:`
> `    - Mã 4xx, kỳ vọng 404 — suy từ mốc đo 2026-08-19 trên /processing/status/000…000 (API-MAP.md §8), KHÔNG phải từ spec (spec khai 200 cho 40/40 operation)`
> `    - Content-Type chứa "application/json", KHÔNG phải "text/html" — nếu 200 + HTML thì đang chạm ứng viên bug #8, không phải lỗi của endpoint này`
> `    - Ghi lại mã thực tế; nếu KHÁC 404 thì ghi vào Q-MYM-32 để chốt bảng mã lỗi với dev`

Áp cùng mẫu cho `86`, `124`, `126`, `127`, `128`, `136`.

---

### #13 · Sáu TC assert **mã trạng thái trần** — đúng loại case sẽ PASS trên endpoint không tồn tại
**Severity:** 🟡 Major **Kỹ thuật:** — (vi phạm ràng buộc dự án ở `Q-MYM-30` và `API-MAP.md` §8)
**Vấn đề:** `Q-MYM-30` ghi thành **ràng buộc kèm theo cho mọi case API của dự án này**: *"assert
`Content-Type: application/json` hoặc một trường trong body, **không được** chỉ assert mã trạng thái —
nếu không, case sẽ PASS trên endpoint không tồn tại (`E-01`)"*. `README` §11 nhắc lại. Sáu TC vi phạm:

| TC | Kết quả mong đợi hiện tại | Rủi ro |
|---|---|---|
| `MM_API_119` | *"2. Mã 200 — cập nhật thành công"* | **nặng nhất**: chạy trên `{{baseUrl}}` = cổng 443, sẽ PASS ngay cả khi request rơi vào SPA. Ngoài ra *"thành công"* là từ `tc-format.md` cấm dùng |
| `MM_API_07` | *"1. Mã 403"* | ở 8443 nên rủi ro thấp, nhưng vẫn thiếu sàn |
| `MM_API_08` | *"1. Mã 404"* | như trên |
| `MM_API_77` | *"3. Mã 404"* | trên cổng 443 |
| `MM_API_126` | *"3. Mã 404"* | trên cổng 443 |
| `MM_API_128` | *"1. Mã 404"* | trên cổng 443 |

**Đề xuất:** Thêm mệnh đề `Content-Type` vào cả sáu. Riêng `MM_API_119` viết lại hẳn:

> **`MM_API_119` — Kết quả mong đợi (thay mới):**
> `1. Danh sách quyền chứa "STTBusiness.Settings.Manage"`
> `2. Phản hồi PUT:`
> `    - Mã 200 và Content-Type chứa "application/json" — KHÔNG được là "text/html" (cổng 443 trả 200+HTML cho đường dẫn ngoài danh sách proxy; assert mã trần sẽ PASS oan, API-MAP.md §8)`
> `    - Thân trả về chứa giá trị vừa gửi`
> `3. Gửi GET {{baseUrl}}/api/v2/settings/bien-ban — giá trị đọc lại đúng bằng giá trị đã PUT (D-02: ghi rồi phải đọc lại mới kết luận là đã ghi thật)`
> (thêm bước `3. Gửi GET {{baseUrl}}/api/v2/settings/bien-ban` vào cột Các bước thực hiện)

---

### #14 · Ba cặp TC trùng nhau trong UC-02 — EP và DT sinh cùng một phép đo
**Severity:** 🟡 Major **Kỹ thuật:** EP × DT
**Vấn đề:**

| Cặp | Vì sao trùng | Giữ cái nào |
|---|---|---|
| `MM_API_12` ↔ `MM_API_27` | cùng là "POST với `external_meeting_id` mới, chưa tồn tại → tạo phiên mới". Khác nhau đúng giá trị id (`HKG-2026-08-20-001` vs `HKG-DT-R1`) | **Giữ `27`** — có đếm trước/sau nên chặt hơn |
| `MM_API_13` ↔ `MM_API_28` | cùng là "gửi lại payload y hệt → trả về đúng phiên cũ, không sinh bản sao" | **Giữ `28`** |
| `MM_API_14` ↔ `MM_API_30` | cùng là "bỏ khoá `external_meeting_id`, gửi 2 lần, đếm số phiên sinh ra". `14` gọi là EP, `30` gọi là DT rule R4 — **cùng một kịch bản, cùng một cách đo** | **Giữ `30`** — nằm đúng chỗ trong bảng quyết định |

`techniques.md` §Chống lạm dụng ghi rõ: *"TC trùng nhau: EP và BVA sinh cùng một giá trị → BVA giữ, EP bỏ"* —
áp tương tự cho EP × DT.
**Đề xuất:** Không xoá `12` và `13` (chúng là happy path của UC-02 và được `MM_API_16`, `17`, `21`, `23`
tham chiếu tới payload gốc). Thay vào đó **thu hẹp phạm vi** để hết chồng lấn:

> **`MM_API_12` — đổi tên case:** `Tạo phiên thành công và trả về đủ trường SessionDto [api-friendly]`
> **Kết quả mong đợi:** giữ nguyên, nhưng **bỏ** vai trò "kiểm id mới" — ghi thêm dòng đầu:
> `    - Đây là case dựng dữ liệu nền cho UC-02; phần idempotency theo id mới do MM_API_27 đảm nhiệm`

> **`MM_API_13` — đổi tên case:** `Gửi lại cùng external_meeting_id không làm đổi id phiên đã trả về [api-friendly]`
> **Kết quả mong đợi:** giữ mục 1 (id trùng), **bỏ** mục 2 (đếm số phiên) vì `MM_API_28` đã đếm.

> **`MM_API_14` — xoá hẳn**, chuyển giá trị còn lại của nó vào `MM_API_30` bằng một dòng:
> `    - Đối chiếu thêm với MM_API_15 (chuỗi rỗng ""): bỏ trống khoá và chuỗi rỗng phải được xử lý CÙNG một cách; khác nhau là điểm hai hệ dễ lệch`
> Sau khi xoá, chạy `node xuat-testcase-excel.js` — script sẽ tự bắt lỗ số và buộc đánh số lại từ `14`.

---

### #15 · `MM_API_156` mở lại một nhóm đã đóng → Excel sẽ có hai dòng nhóm trùng tên
**Severity:** 🟡 Major **Kỹ thuật:** — (vi phạm `tc-format.md` §Dòng nhóm)
**Vấn đề:** Thứ tự vật lý trong `part4.js`:

```
151 · 152 · 153   nhóm "UC-10 › [EP] nhận diện, gộp và liên kết"
154 · 155         nhóm "UC-10 › [EG] Đoán lỗi"
156               nhóm "UC-10 › [EP] nhận diện, gộp và liên kết"   ← MỞ LẠI nhóm đã đóng
```

`xuat-testcase-excel.js` sinh dòng nhóm mỗi khi `tc.group` đổi, nên file Excel sẽ có **hai dòng nền xanh
cùng nội dung**, kẹp nhóm EG ở giữa. `tc-format.md` cấm thẳng: *"Không nhảy từ UC-01 sang UC-02 rồi quay
lại UC-01"*. Script **không bắt được** vì `156` đang nằm cuối nên mảng ID vẫn liên tục.
**Đề xuất:** Di chuyển object `MM_API_156` lên **ngay sau `MM_API_153`** và đánh số lại 3 TC cuối UC-10:

| Hiện tại | Sau khi sửa | Case |
|---|---|---|
| `MM_API_156` | **`MM_API_154`** | Liên kết hồ sơ người nói với task qua POST task-links |
| `MM_API_154` | **`MM_API_155`** | Gộp một hồ sơ với chính nó |
| `MM_API_155` | **`MM_API_156`** | Gán hồ sơ người nói của tenant khác cho task của mình |

Đổi cả khoá tương ứng trong `test-data.js`. **Tác dụng phụ tốt:** sau khi đổi, dòng "7 TC BLOCKED cứng"
trong `coverage` §3.2 (đang ghi `MM_API_156`) trở thành **đúng** — nhưng vẫn phải sửa #17 có ý thức, không
để nó đúng do tình cờ.
*(Nếu QA không muốn đánh số lại: giải pháp thay thế là đổi tên nhóm của `MM_API_156` thành
`UC-10 Người nói › [EP] Lớp tương đương — liên kết hồ sơ với task (bổ sung 2026-08-20)`. Rẻ hơn nhưng để
lại một nhóm 1 TC hơi thừa.)*

---

### #16 · Con số "chạy được ngay" sai ở cả hai file giao nộp — thực tế **54**, không phải 60 hay 61
**Severity:** 🟡 Major **Kỹ thuật:** —
**Vấn đề:** `coverage` §3.2 ghi **60 TC (37,5%)**; `questions` §Việc làm được ngay ghi **61 TC**; blueprint
ghi **61**. Ba con số, không con nào đúng. Đếm thật theo cờ `⛔` trong chính cột `Điều kiện tiên quyết`:

| UC | TC | Chạy được ngay | Ghi chú |
|---|---|---|---|
| UC-01 | 11 | 11 | |
| UC-03 | 8 | 8 | |
| UC-05 | 14 | **7** | `MM_API_73–79` mang cờ `⛔ Chờ Q-MYM-02` — **phải tạo task mới** |
| UC-06 | 10 | 10 | |
| UC-07 | 14 | 14 | |
| UC-11 | 4 | 4 | |
| | | **54** | |

Trừ tiếp 3 TC chặn cứng nằm trong nhóm chỉ-đọc (`MM_API_10`, `40`, `72` — cần tenant khác) → **51 TC thật
sự bắn được hôm nay**. Sai số bắt nguồn từ blueprint: nó cộng nguyên UC-05 (14) vào cột "chạy ngay" dù
chính nó đánh dấu `[chạy ngay*]` có dấu sao. Đây là con số QA dùng để xếp lịch chạy — sai 10% là sai kế hoạch.
**Đề xuất:** Sửa `coverage` §3.2 và §5 thành:

> ```
> Tổng:                160 TC
> Chạy được ngay:       51 TC   (31,9%)  — nhóm chỉ đọc, trừ 3 TC cần tenant khác
> Chờ Q-MYM-02:        106 TC   (66,3%)  — mọi case ghi/xoá, GỒM CẢ MM_API_73–79 (ST vòng đời task
>                                          cần tạo task mới thì mới quan sát được chuyển trạng thái)
>   trong đó BLOCKED cứng:  7 TC — thiếu tài khoản tenant khác, không cách nào chạy
> ```

và sửa `questions` mục "Việc làm được ngay" §3 từ `61 TC` thành
`51 TC chỉ-đọc (UC-01, 03, 06, 07, 11 và MM_API_69–72, 80–82)`.

---

### #17 · `coverage` §3.2 liệt kê sai ID trong danh sách BLOCKED chéo tenant
**Severity:** 🟡 Major **Kỹ thuật:** —
**Vấn đề:** `coverage` §3.2 ghi: *"**7 TC BLOCKED cứng**… `MM_API_10`, `40`, `59`, `72`, `120`, `130`, **`156`**"*.
`MM_API_156` là case liên kết `task-links` (không chặn, không liên quan tenant). TC chéo tenant thật là
**`MM_API_155`** (*"Gán hồ sơ người nói của tenant khác cho task của mình"* — có cờ `⚠ CHẶN … Q-MYM-06`).
`questions` Q6 ghi đúng danh sách (`10, 40, 59, 72, 120, 130, 155`) → **hai file giao nộp mâu thuẫn nhau**.
Đây là hệ quả trực tiếp của việc chèn `MM_API_156` sau cùng.
**Đề xuất:** Sửa `coverage` §3.2 thành:

> `**7 TC BLOCKED cứng** là toàn bộ nhóm kiểm cách ly tenant: `MM_API_10`, `40`, `59`, `72`, `120`, `130`, `155`.`

Đồng thời sửa `questions` Q6 dòng *"**Chặn: 9 TC phải ghi `BLOCKED`** — MM_API_10, 40, 59, 72, 120, 130,
155 **và 2 charter ET-04**"*: đó là **7 TC + 1 charter** (ET-04 chỉ có một), không phải 9 TC. Sửa thành
`Chặn: 7 TC (MM_API_10, 40, 59, 72, 120, 130, 155) + charter ET-04`.

---

### #18 · Q7 và Q8 chặn 28 TC nhưng **không tồn tại** trong sổ gốc `pending/README.md`
**Severity:** 🟡 Major **Kỹ thuật:** — (vi phạm `K-03`)
**Vấn đề:** Blueprint (mục ĐÃ DUYỆT) sinh ra hai câu hỏi mới:
- **Q7** — "500 MB" là `1024` hay `1000`? → quyết định độ chính xác của `MM_API_51/52/53`
- **Q8** — được dùng giọng người thật làm mẫu sinh trắc không? → chặn **25 TC** của UC-10 về mặt pháp lý

`pending/README.md` hiện có `Q-MYM-01…34` (thiếu 23/24/25 đã đóng) — **không có mã nào cho Q7 và Q8**.
Chính `questions` đã tự thú: *"→ ghi mới vào `pending/`, chưa có mã `Q-MYM-*`"* nhưng việc đó chưa được làm.
`K-03` quy định `pending/` là **sổ gốc**, còn `questions_*.md` chỉ là bản trích mang đi hỏi. Hiện 28 TC
đang bị chặn bởi hai câu hỏi mà người đọc sổ gốc **không nhìn thấy** — đúng thất bại mà `K-03` mô tả:
*"người sau đọc README lại đi hỏi lần nữa"*. Q8 còn là câu hỏi **pháp lý về dữ liệu sinh trắc của người
thật** (`D-04`), không phải chi tiết kỹ thuật.
**Đề xuất:** Thêm hai mục vào `pending/README.md`, dùng số tiếp theo **không dùng lại số cũ**:

> ```
> ### Q-MYM-35 · "Trần 500 MB" là 1024 hay 1000?
> - **Điền vào:** `README.md` §12 — dòng "Dung lượng file"; và blueprint UC-04 nhánh BVA
> - **Phát sinh:** dev xác nhận miệng 2026-08-20 "tối đa 500 MB", không nói đơn vị
> - **Vấn đề:** 500 × 1024 × 1024 = 524 288 000 hay 500 × 1000 × 1000 = 500 000 000? Lệch 24,3 MB —
>   đúng vùng mà MM_API_51/52/53 nhắm vào. Chưa chốt thì ba TC biên chấm được "có chặn hay không",
>   chưa chấm được "chặn đúng chỗ hay không"
> - **Ảnh hưởng:** độ chính xác của 3 TC biên dung lượng
> - **Cần ai trả lời:** Dev
>
> ### Q-MYM-36 · 🔴 CHẶN — Được dùng giọng người thật làm mẫu nhận dạng không?
> - **Điền vào:** `README.md` §7 — bảng fixture giữ lâu; và `decisions.md` khi chốt
> - **Phát sinh:** UC-10 (25 TC) lấy mẫu giọng từ 7 file ghi âm họp thật trong `Audio_data_test/Audios/`
> - **Vấn đề:** đưa giọng người đang làm việc vào hệ thống làm hồ sơ nhận dạng là tạo **dữ liệu sinh trắc**.
>   Những người trong ghi âm có đồng ý không? Hồ sơ tạo ra xoá được hết sau test không (xem MM_API_2 mới ở #2)?
>   Nếu `mymeeting.vn` là prod (Q-MYM-01 chưa trả lời) thì hồ sơ đó nằm cạnh dữ liệu khách thật
> - **Ảnh hưởng:** **chặn toàn bộ 25 TC của UC-10** — chặn về pháp lý, không phải kỹ thuật (`D-04`)
> - **Cần ai trả lời:** PO / pháp chế
> ```

Sau đó sửa `blueprint` và `questions` để trỏ về `Q-MYM-35`/`Q-MYM-36` thay vì `Q7`/`Q8`, và cập nhật dòng
đếm ở đầu `pending/README.md` (`30 câu` → `32 câu`, `6 câu CHẶN` → `7 câu CHẶN`).

---

### #19 · UC-11 gắn tag `[DT]` cho thứ không phải bảng quyết định; `MM_API_158` không phải case API
**Severity:** 🟡 Major **Kỹ thuật:** DT (gắn sai)
**Vấn đề:** Bốn TC `157–160` mang nhóm `UC-11 Toàn vẹn phép đo (E-01) › [DT] Bảng quyết định — vệ sinh dữ
liệu thu được`. Không TC nào có **tổ hợp điều kiện** — điều kiện cần và đủ của kỹ thuật DT. `techniques.md`
gọi đây là *"kỹ thuật hình thức"*. Thêm hai vấn đề nhỏ hơn nhưng cụ thể:
- `MM_API_158` (mở file báo cáo, đối chiếu dấu vân tay) **không gọi API nào**, và điều kiện tiên quyết
  ghi *"Đã chạy xong ít nhất một batch"* — mâu thuẫn với chính tiêu đề UC-11 *"Chạy TRƯỚC mỗi batch"*.
- `MM_API_82` (hai task khác nhau không được trả kết quả trùng byte) **tự khai** trong điều kiện tiên
  quyết là *"phép kiểm dụng cụ đo (E-01b), không phải kiểm sản phẩm"* nhưng đang nằm ở `UC-05 › [EG]`.
**Đề xuất:**
1. Đổi nhãn nhóm của `157–160` thành `UC-11 Toàn vẹn phép đo › [E-01] Cổng dụng cụ đo — không phải TC sản phẩm`.
   Tag `[E-01]` không nằm trong `techniques.md` là **cố ý**: đây là cổng quy trình, không phải kỹ thuật thiết kế TC.
2. Chuyển `MM_API_82` sang nhóm UC-11 (đặt cạnh `MM_API_159`, cùng bản chất "không được trùng byte"),
   và bù lại 1 TC EG cho UC-05 — đề xuất: *"Gọi GET status của task vừa completed hai lần cách nhau 5 phút,
   `completed_at` và `progress` KHÔNG được đổi giữa hai lượt (kết quả đã chốt thì phải bất biến)"*.
3. Sửa `MM_API_158`: đổi tiêu đề UC-11 thành *"Chạy TRƯỚC mỗi batch (157, 159, 160) và NGAY SAU khi
   xuất báo cáo (158)"*, hoặc chuyển `158` thành mục kiểm trong `run-tc` thay vì một TC.

---

### #20 · BVA bỏ sót một con số **spec có khai**: `SkipCount` `maximum: 2147483647`
**Severity:** 🟡 Major **Kỹ thuật:** BVA
**Vấn đề:** `swagger-v2-tich-hop.json` dòng 721–725 khai `SkipCount: {maximum: 2147483647, minimum: 0}`.
Bộ TC làm đủ 3 điểm biên **min** (`99`=-1, `100`=0, `101`=1) nhưng **không có TC nào cho biên max**, trong
khi cùng bảng đó `MaxResultCount` lại được làm đủ cả hai đầu (`102`–`105`). Blueprint cũng chỉ ghi
`[BVA] SkipCount ★ min=0 ... 3`. Đây là số **có thật trong spec**, không phải ngưỡng phải đi hỏi — đúng
loại nhánh đáng lẽ sinh được mà bị bỏ sót.
**Đề xuất:** Thêm 2 TC vào nhóm `UC-07 › [BVA] Giá trị biên — SkipCount`, đổi tên nhóm thành
`[BVA] Giá trị biên — SkipCount (min = 0, max = 2 147 483 647)`:

> **`Danh sách với SkipCount=2147483647 (đúng max int32)`** · `Medium`
> **Các bước:** `1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=2147483647&MaxResultCount=10`
> **Kết quả mong đợi:**
> `1. Phản hồi:`
> `    - Mã 200 (spec khai maximum=2147483647 nên đây là giá trị HỢP LỆ), Content-Type JSON`
> `    - items là mảng rỗng — bỏ qua nhiều hơn tổng số bản ghi`
> `    - totalCount vẫn đúng bằng tổng thật của tenant`
> `    - KHÔNG 5xx và KHÔNG timeout: hệ không được thử nạp 2 tỉ bản ghi rồi mới bỏ qua`
> `2. Ghi lại thời gian phản hồi — chậm bất thường so với SkipCount=0 nghĩa là phân trang duyệt tuần tự, đây là đường làm nghẽn mà đối tác gọi được HỢP LỆ`

> **`Danh sách với SkipCount=2147483648 (trên max, tràn int32)`** · `Medium`
> **Kết quả mong đợi:**
> `1. Phản hồi:`
> `    - Mã 4xx (kỳ vọng 400). Ghi lại mã thực tế — spec khai maximum nhưng KHÔNG khai mã lỗi (Q-MYM-32)`
> `    - Thân là JSON, nêu được tên trường SkipCount`
> `    - KHÔNG được 5xx và KHÔNG được lặng lẽ quy về số âm do tràn kiểu — đối chiếu với MM_API_105 (cùng dạng lỗi trên MaxResultCount)`

---

### #21 · Không TC nào kiểm **giá trị mặc định** mà spec khai rõ bằng số
**Severity:** 🟡 Major **Kỹ thuật:** BVA/EP
**Vấn đề:** Blueprint đánh dấu các tham số phân trang ngoài `/processing/tasks` là `⚠0` vì *"có mặc định
nhưng KHÔNG min-max"*. Đúng là không sinh được BVA — nhưng **mặc định tự nó là một con số spec khai**,
kiểm được mà không bịa gì:

| Endpoint | Tham số | Mặc định spec khai | TC hiện có |
|---|---|---|---|
| `GET /sessions` | `page` · `page_size` | `1` · `20` (dòng 786, 796) | `MM_API_36` **truyền tay** `page=1&page_size=20` — không kiểm mặc định |
| `GET .../result/{taskId}/words` | `from_segment` · `to_segment` | `0` · `50` (dòng 638, 648) | `MM_API_92` chỉ dùng giá trị nghịch, không kiểm mặc định |
| `GET .../result/{taskId}/conversation` | `skipCount` · `maxResultCount` | `0` · `100` | ✅ `MM_API_89` đã kiểm — **đúng mẫu cần nhân rộng** |

`MM_API_89` chứng minh cách làm là hợp lệ và người sinh đã biết cách; chỉ là chưa áp cho hai endpoint kia.
**Đề xuất:** Thêm 2 TC (mẫu theo `MM_API_89`):

> **`Danh sách phiên không truyền page/page_size dùng đúng mặc định 1 và 20`** · `Medium`
> nhóm `UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — lọc theo external_meeting_id`, sau `MM_API_36`
> **Các bước:** `1. Gửi GET {{baseUrl}}/api/v2/sessions` (không tham số)
> **Kết quả mong đợi:**
> `1. Phản hồi:`
> `    - Mã 200, JSON có "sessions", "total", "page", "page_size"`
> `    - "page" bằng 1 và "page_size" bằng 20 — đúng mặc định spec khai (dòng 786, 796)`
> `    - "sessions" có tối đa 20 phần tử`
> `    - Lệch so với spec: hệ khách không truyền tham số sẽ nhận số bản ghi khác dự kiến — ghi rõ giá trị thực tế`

> **`Lấy word timings không truyền from_segment/to_segment dùng mặc định 0 và 50`** · `Low`
> nhóm `UC-06 Kết quả bóc băng › [EP] Lớp tương đương — phân trang hội thoại và từ`, sau `MM_API_90`
> **Các bước:** `1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}/words`
> **Kết quả mong đợi:**
> `1. Phản hồi:`
> `    - Mã 200, JSON`
> `    - Dải segment trả về bắt đầu từ 0 và không vượt quá 50 — đúng mặc định spec khai (dòng 638, 648)`
> `    - Ghi lại số segment thực tế trả về; khác 50 thì mặc định trong tài liệu không khớp hệ chạy, ghi vào Q-MYM-33`

---

### #22 · Thiếu case tích hợp **phiên ↔ task** — đúng chỗ hai hệ nối vào nhau
**Severity:** 🟡 Major **Kỹ thuật:** EP (tích hợp giữa các API)
**Vấn đề:** `api-test-design.md` §Nghĩ như senior tester liệt kê *"Lỗi tích hợp giữa các API: A tạo, B đọc —
B có thấy ngay không"*. Trong hợp đồng này, đường nối đó là hai trường đối xứng:
`SessionDto.full_pipeline_task_ids[]` (phiên → task) và `TaskStatusResponseDto.source_session_id`
(task → phiên). `API-MAP.md` §9.3 gọi `full_pipeline_task_ids[]` là thứ *"nối phiên live sang task bóc băng"*
và trả lời một nửa `Q-MYM-14`. Bộ TC:
- `MM_API_12` chỉ ghi *"Có trường full_pipeline_task_ids (mảng, có thể rỗng)"* — không bao giờ đối chiếu.
- `MM_API_69` liệt kê các trường của status nhưng **bỏ sót** `source_session_id` (và `conversation_derivatives_pipeline`),
  cả hai đều có trong spec (dòng 3369, 3376).
- Không TC nào kiểm hai trường này khớp nhau.

Đây là **trọng tâm đợt test** theo `README` §3 (nhúng phiên trực tuyến vào hệ khách), mà mối nối lại không
có phép đo nào.
**Đề xuất:** Thêm 1 TC vào nhóm `UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — sessionId`, sau `MM_API_37`:

> **`Phiên và task trỏ về nhau: full_pipeline_task_ids ↔ source_session_id`** · `High`
> **Điều kiện tiên quyết:** `PRE_TOKEN_WRITE` + `- Cần một phiên đã kết thúc và đã sinh task bóc băng (Q-MYM-14: chưa rõ phiên kết thúc thì bóc băng từ nguồn nào)`
> **Các bước:**
> `1. Gửi GET {{baseUrl}}/api/v2/sessions/{sessionId}, ghi lại mảng full_pipeline_task_ids`
> `2. Với từng taskId trong mảng đó, gửi GET {{baseUrl}}/api/v2/processing/status/{taskId}`
> `3. Đọc trường source_session_id của từng task`
> **Test Data:** `GET {{baseUrl}}/api/v2/sessions/{{sessionId}}` → `GET {{baseUrl}}/api/v2/processing/status/{{taskId}}`
> **Kết quả mong đợi:**
> `1. full_pipeline_task_ids là mảng khác rỗng với phiên đã kết thúc`
> `2. Mọi taskId trong mảng đều đọc được (không 404) — phiên không được trỏ tới task đã biến mất`
> `3. source_session_id của MỌI task bằng đúng sessionId ở bước 1`
> `    - Lệch nhau hoặc null: hai chiều của mối nối không nhất quán; hệ khách đi từ phiên sang task được nhưng đi ngược lại thì mất dấu — ghi rõ chiều nào hỏng`
> `    - Mảng rỗng dù phiên đã kết thúc: phiên không sinh task, đây là câu trả lời trực tiếp cho Q-MYM-14, báo ngay`

Đồng thời bổ sung `source_session_id` và `conversation_derivatives_pipeline` vào danh sách trường của
`MM_API_69`.

---

### #23 · Case tải nặng chưa có cổng đồng ý riêng, dù `README` §6 cấm rõ
**Severity:** 🟡 Major **Kỹ thuật:** — (`D-04` / ràng buộc vận hành)
**Vấn đề:** `AGENTS.md` §Việc KHÔNG được làm: *"Chạy case tải nặng lên server dùng chung khi chưa được đồng
ý rõ ràng"*. `README` §6 cụ thể hơn: trước khi có `Q-MYM-01`/`Q-MYM-02`, mặc định coi `mymeeting.vn` là hệ
**có dữ liệu thật** → *"không chạy case tải nặng"*. Bốn TC nằm đúng diện này:

| TC | Tải | Điều kiện tiên quyết hiện có |
|---|---|---|
| `MM_API_51` | tải lên **499 MB** | chỉ có cờ `⛔ Q-MYM-01/02` |
| `MM_API_52` | tải lên **2 lượt × ~500 MB** | chỉ có cờ `⛔ Q-MYM-01/02` + ghi chú Q7 |
| `MM_API_53` | tải lên **501 MB** | chỉ có cờ `⛔ Q-MYM-01/02` |
| `MM_API_67` | tải lên **205 MB** rồi ngắt giữa chừng | chỉ có cờ `⛔ Q-MYM-01/02` |

`MM_API_104` (MaxResultCount = 2 tỉ) **đã có** ghi chú đúng chuẩn (*"chỉ chạy khi tenant có ít dữ liệu,
tránh làm nặng máy chủ dùng chung"*) — chứng tỏ người sinh có ý thức việc này nhưng chưa áp nhất quán.
Riêng `MM_API_51` còn ghi *"nối nhiều lần file trong Audio_data_test"*, tức tạo tệp 499 MB từ **ghi âm họp
thật** rồi đẩy vào hệ có thể là prod — chồng thêm `Q-MYM-36` (#18).
**Đề xuất:** Thêm dòng này vào `Điều kiện tiên quyết` của cả 4 TC (đề nghị đưa vào hằng số dùng chung, ví dụ `PRE_TAI_NANG`):

> `- ⚠ CASE TẢI NẶNG: cần đồng ý RÕ RÀNG trong chính lượt chạy, ngoài Q-MYM-01/Q-MYM-02. Máy chủ dùng chung, GPU có hàng đợi (Q-MYM-22), và tệp nguồn là ghi âm họp thật (Q-MYM-36)`
> `- Chạy ngoài giờ làm việc; chạy TỪNG case một, không chạy song song với batch khác`
> `- Ghi lại số task đang chạy trong hàng đợi TRƯỚC khi bắn (GET /processing/tasks?Status=running) để biết mình chen vào việc của ai`

---

### #24 · Bảy TC chéo tenant ghi `BLOCKED` mà chưa làm phép kiểm 1 request để gỡ chặn
**Severity:** 🟡 Major **Kỹ thuật:** — (Independence / khả thi)
**Vấn đề:** `MM_API_10`, `40`, `59`, `72`, `130`, `155` ghi *"⚠ CHẶN: chưa có tài khoản ở tenant khác
(Q-MYM-06)"*. Nhưng bằng chứng trong kho nói khác: `API-MAP.md` §9.1 ghi dev đã gửi *"Swagger + access key
+ **một tài khoản thứ hai**"* ngày 2026-08-20, và `questions` Q6 xác nhận *"hiện chỉ có `user_QC` … và
`user_DEV` (**chưa đo quyền**)"*. Tức tài khoản thứ hai **đã có**, chỉ là chưa ai đo nó thuộc tenant nào.
`MM_API_120` xử lý đúng cách (bước 1 đo quyền trước, rồi mới quyết định), còn 6 TC kia thì tuyên bố
`BLOCKED` mà không làm phép kiểm rẻ nhất. Chính `questions` cũng đã ghi việc này vào mục "Việc làm được
ngay". Hậu quả: 6 TC bị treo oan, và `coverage` kết luận *"PASS ở nhóm phân quyền không chứng minh được gì"* —
có thể đang bi quan hơn thực tế.
**Đề xuất:** Thêm bước 0 và sửa điều kiện tiên quyết của 6 TC theo mẫu (ví dụ `MM_API_72`):

> **Điều kiện tiên quyết (thay mới):**
> `- Như PRE`
> `- ⚠ CHẶN CÓ ĐIỀU KIỆN: cần task_id thuộc tenant KHÁC (Q-MYM-06). Trước khi ghi BLOCKED, phải làm bước 0 — đã có user_DEV (dev cấp 2026-08-20, API-MAP.md §9.1) nhưng chưa ai đo nó thuộc tenant nào`
> **Các bước (thêm bước 0):**
> `0. Lấy token bằng user_DEV, gửi GET {{authUrl}}/api/permissions/user-permissions và GET {{baseUrl}}/api/v2/processing/tasks; so danh sách task với danh sách của user_QC`
> `1. …(giữ nguyên)`
> **Kết quả mong đợi (thêm mục 0):**
> `0. Phân nhánh:`
> `    - Hai danh sách task KHÁC nhau hoàn toàn → user_DEV ở tenant khác, case CHẠY ĐƯỢC, gỡ cờ BLOCKED và đóng một nửa Q-MYM-06`
> `    - Hai danh sách GIỐNG nhau → cùng tenant, case vẫn BLOCKED, nhưng ghi rõ đã kiểm chứ không phải phỏng đoán`

---

### #25 · `GET /api/v2/settings/branding` chỉ xuất hiện ở cột điều kiện tiên quyết, không có TC
**Severity:** 🟡 Major **Kỹ thuật:** EP
**Vấn đề:** Blueprint duyệt `UC-08 › [EP] GET đọc được 3 nhóm cấu hình ... 3`. Ba TC sinh ra là `107`
(bien-ban), `108` (meeting-loai-cuoc-hop), `109` (branding/**public**). Nhưng `GET /settings/branding`
(bản **có xác thực**) là một operation **riêng** trong spec, khác `GET /settings/branding/public`. Nó chỉ
được nhắc trong `Điều kiện tiên quyết` của `MM_API_116`. Bỏ sót này che mất một câu hỏi bảo mật cụ thể:
**bản public có lộ nhiều trường hơn mức cần không?** `MM_API_109` khẳng định *"KHÔNG chứa thông tin nội bộ
tenant"* nhưng **không có gì để đối chiếu** — không biết bản đầy đủ có những trường nào thì không kết luận
được bản public đã lược đúng.
**Đề xuất:** Thêm 1 TC vào nhóm `UC-08 Cấu hình › [EP] Lớp tương đương — đọc cấu hình`, giữa `108` và `109`:

> **`Branding bản có xác thực và bản công khai — đối chiếu tập trường để phát hiện lộ thừa`** · `High`
> **Điều kiện tiên quyết:** `PRE`
> **Các bước:**
> `1. Gửi GET {{baseUrl}}/api/v2/settings/branding kèm token user_QC, liệt kê toàn bộ tên trường`
> `2. Gửi GET {{baseUrl}}/api/v2/settings/branding/public, KHÔNG kèm token, liệt kê toàn bộ tên trường`
> `3. So hai tập trường`
> **Test Data:** `GET {{baseUrl}}/api/v2/settings/branding` (có token) → `GET {{baseUrl}}/api/v2/settings/branding/public` (không token)
> **Kết quả mong đợi:**
> `1. Mã 200, Content-Type JSON — ghi lại đủ tên trường để làm mốc`
> `2. Mã 200, JSON`
> `3. Tập trường của bản public là TẬP CON THỰC SỰ của bản có xác thực:`
> `    - Không trường nào chỉ có ở bản public mà không có ở bản xác thực`
> `    - Bản public KHÔNG chứa: id tenant, tên người dùng, đường dẫn nội bộ, cấu hình xử lý`
> `    - Hai tập BẰNG NHAU → endpoint ẩn danh trả đúng bằng endpoint có quyền: mọi thứ cấu hình được ở branding đều đọc được mà không cần đăng nhập. Ghi rõ danh sách trường và báo cổng QA (H-02)`
> `    - Đây là mốc đối chiếu mà MM_API_109 đang thiếu`

---

### #26 · UC-04 `[EG]`: nhánh "thiếu Content-Type" đã duyệt bị thay bằng nhánh khác
**Severity:** 🟡 Major **Kỹ thuật:** EG
**Vấn đề:** Blueprint duyệt: `UC-04 › [EG] Đoán lỗi ... 3 (tải 2 lần cùng file · ngắt giữa chừng · **thiếu
Content-Type**)`. Bộ TC: `66` (2 lần) ✅ · `67` (ngắt) ✅ · `68` = **"tên tệp tiếng Việt có dấu"** — một
nhánh **không có** trong blueprint, thay chỗ nhánh đã duyệt.

`MM_API_68` là TC tốt và đáng giữ (nó bắt được đúng quan sát prod *"OriginalFileName là .m4a/.wav nhưng
FileExtension lưu là mp3"*). Nhưng nhánh bị bỏ **không** trùng với `MM_API_33`: `33` gửi `Content-Type:
text/plain` cho endpoint **JSON**, còn chỗ này là `multipart/form-data` **thiếu boundary** — lỗi khác hẳn,
và là lỗi hệ khách rất dễ mắc khi tự ghép request tải file.
**Đề xuất:** Giữ `MM_API_68`, thêm lại nhánh đã duyệt (1 TC) vào cùng nhóm EG:

> **`Tải file với Content-Type multipart/form-data nhưng thiếu boundary`** · `Medium`
> **Điều kiện tiên quyết:** `PRE_FILE` + `- Dựng request bằng tay (curl --header) để ép bỏ boundary — Postman tự sinh boundary nên không tái hiện được`
> **Các bước:** `1. Gửi POST {{baseUrl}}/api/v2/processing/file với header Content-Type: multipart/form-data (KHÔNG có ; boundary=...), thân là body multipart hợp lệ`
> **Test Data:** `curl -X POST "{{baseUrl}}/api/v2/processing/file" -H "Content-Type: multipart/form-data" -H "Authorization: Bearer <token>" --data-binary @body.txt`
> **Kết quả mong đợi:**
> `1. Phản hồi:`
> `    - Mã 4xx (kỳ vọng 400 hoặc 415). Ghi lại mã thực tế`
> `    - Thân là JSON, KHÔNG phải HTML và KHÔNG phải stack trace của .NET`
> `    - KHÔNG tạo task: kiểm GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=5, số task không đổi`
> `    - KHÔNG được 5xx — thiếu boundary là lỗi của người gọi, phải bị từ chối lịch sự chứ không làm sập handler`

> **Ghi chú kèm theo về phụ thuộc (áp cho toàn bộ ~23 TC có "đã chạy MM_API_xx"):** thêm một dòng chuẩn
> vào `Điều kiện tiên quyết` của mọi TC phụ thuộc:
> `- TC này phụ thuộc <MM_API_xx>. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)`

---

## 🟢 Minor

### #27 · Số "159 TC" còn sót ở 5 chỗ sau khi chèn `MM_API_156`
**Severity:** 🟢 Minor
**Vấn đề:** `README.md` §8 (*"testcases/api-v2/ — **159 test case**"*) · `blueprint` §Tổng sau khi duyệt
(**159**) · `charters_*.md` dòng 5 (*"không thay thế **159** test case"*) · `questions_*.md` dòng 3 và Q1
(*"**159** TC đều chạy bằng token người dùng"*) · comment đầu `part4.js` (`MM_API_107..159`) và `part1.js`
(`MM_API_01..68` — thực tế part1 kết thúc ở `41`).
**Đề xuất:** Đổi tất cả thành **160**; sửa comment `part1.js` thành `UC-01..UC-03 (MM_API_01..41)` và
`part4.js` thành `UC-08..UC-11 (MM_API_107..160)`. Với blueprint, thêm một dòng vào bảng tổng thay vì sửa
số cũ (giữ vết quyết định):
`| + MM_API_156 — POST /speakers/{speakerId}/task-links (script bao phủ phát hiện 2026-08-20) | +1 |` → `| **Tổng** | **160** |`

### #28 · `MM_API_125` so sánh `updated_at` mà không biết định dạng của nó
**Severity:** 🟢 Minor
**Vấn đề:** Kỳ vọng ghi *"updated_at MỚI hơn giá trị ghi ở bước 1"*. Nhưng `SummarizationTemplateDto.updated_at`
được spec khai là `string` **không có `format`** (xem #6) — không biết là ISO, epoch dạng chuỗi, hay
`dd/MM/yyyy`. Với `dd/MM/yyyy` thì so sánh chuỗi cho kết quả sai mà không báo lỗi.
**Đề xuất:** Thêm vào kỳ vọng của `MM_API_125`:
> `    - Ghi lại nguyên văn giá trị updated_at ở cả hai bước và định dạng của nó (spec khai string không có format — Q-MYM-33)`
> `    - So sánh sau khi đã quy đổi về mốc thời gian, KHÔNG so sánh chuỗi thô`

### #29 · `xuat-testcase-excel.js` thiếu 2 guard đáng lẽ bắt được #15
**Severity:** 🟢 Minor
**Vấn đề:** Script kiểm rất tốt: ID liên tục/không trùng/không lỗ, trường bắt buộc, cột `Test Data` có đủ,
`priority` trong whitelist. Nhưng không kiểm **tên case trùng nhau** và không kiểm **nhóm bị mở lại** —
đúng hai lỗi đang tồn tại (#14, #15).
**Đề xuất:** Thêm vào `kiemTraId()`:
> ```js
> const ten = TEST_CASES.map(tc => tc.caseName);
> const tenTrung = ten.filter((v, i) => ten.indexOf(v) !== i);
> if (tenTrung.length) throw new Error('Ten case trung: ' + [...new Set(tenTrung)].join(' | '));
>
> const daGap = new Set(); let nhomTruoc = null;
> for (const tc of TEST_CASES) {
>   if (tc.group === nhomTruoc) continue;
>   if (daGap.has(tc.group)) throw new Error('Nhom bi mo lai (Excel se co 2 dong nhom trung): ' + tc.group + ' tai ' + tc.id);
>   daGap.add(tc.group); nhomTruoc = tc.group;
> }
> ```

### #30 · Comment trong `tc-data/*.js` viết tiếng Việt không dấu
**Severity:** 🟢 Minor
**Vấn đề:** *"Sinh boi gen-tc-manual Phase 4"*, *"Tran dung luong 500 MB va 1 file 1 task do dev xac nhan"*,
*"Cot Test Data — tach rieng khoi Cac buoc thuc hien"*.
**Nói rõ để khỏi hiểu nhầm:** đây **KHÔNG** phải lỗi Critical "tiếng Việt không dấu" của checklist —
**toàn bộ nội dung test case** (`caseName`, `prerequisites`, `steps`, `expectedResult`, `group`, `testData`)
**đã có dấu đầy đủ, không sót chỗ nào**. Chỉ có comment mã nguồn là không dấu.
**Đề xuất:** Viết lại comment có dấu để nhất quán với quy ước kho. Ví dụ dòng đầu `part2.js`:
`// Trần dung lượng 500 MB và "1 file 1 task" do dev xác nhận 2026-08-20.`

### #31 · Blueprint tự mâu thuẫn giữa cây và ma trận phủ — không dùng làm checklist được
**Severity:** 🟢 Minor
**Vấn đề:** UC-07: dòng tổng ghi `14 TC`, các nhánh con cộng lại `6+3+5+2 = 16` (đây là nguyên nhân gốc
của #1). UC-04: ma trận ghi `EP 16`, cây liệt kê `7+3+3+3+3 = 19`. UC-06: dòng tổng `10`, các nhánh cộng
lại `8`.
**Đề xuất:** Khi cập nhật blueprint theo các mục được duyệt, tính lại tổng **từ nhánh con lên** và thêm một
dòng vào cuối: `Kiểm tra: tổng dòng UC = tổng nhánh con (đối chiếu bằng tay trước khi đóng blueprint)`.

### #32 · `MM_API_11` không có mệnh đề nào cho trường hợp hệ từ chối
**Severity:** 🟢 Minor
**Vấn đề:** Kỳ vọng mở bằng *"Mã 200"*. Nhưng gửi đồng thời `Bearer` và cookie của **hai danh tính khác
nhau** là tình huống mà từ chối (`401`/`400`) cũng là hành vi đúng, thậm chí an toàn hơn. TC hiện tại sẽ
ghi `Failed` cho hành vi tốt.
**Đề xuất:** Sửa mục 1 của kỳ vọng:
> `1. Phản hồi rơi vào một trong hai nhánh, cả hai đều chấp nhận được — ghi rõ nhánh nào:`
> `    - 200: dữ liệu trả về thuộc về ĐÚNG MỘT trong hai danh tính, không trộn lẫn. Ghi lại danh tính nào được ưu tiên`
> `    - 4xx: hệ từ chối request có hai danh tính — an toàn hơn. Ghi lại mã và thông báo`
> `    - KHÔNG chấp nhận: 200 kèm dữ liệu TRỘN của cả hai danh tính, hoặc dữ liệu của danh tính KHÔNG khớp header Authorization (leo thang quyền qua cookie)`

### #33 · `MM_API_82` nằm sai UC (đã nêu ở #19, ghi riêng để chọn sửa độc lập)
**Severity:** 🟢 Minor
**Vấn đề:** TC tự khai *"Đây là phép kiểm dụng cụ đo (E-01b), không phải kiểm sản phẩm"* nhưng đang nằm ở
`UC-05 › [EG] Đoán lỗi` — lẫn TC quy trình vào TC sản phẩm, làm sai con số bao phủ theo góc rủi ro.
**Đề xuất:** Chuyển sang nhóm UC-11 (xem #19 mục 2). Nếu QA chọn **không** chuyển, thì ít nhất bỏ dòng
tự khai đó khỏi điều kiện tiên quyết để tránh mâu thuẫn nội tại.

---

## Đối chiếu Blueprint

| Nhánh blueprint (đã duyệt) | TC sinh ra | Trạng thái |
|---|---|---|
| UC-01 › [EP] Loại token (5) | `01–05` | ✅ khớp |
| UC-01 › [DT] Cổng × quyền (4) | `06–09` | 🔴 **thiếu 2/6 rule khả thi** — #7 |
| UC-01 › [EG] (2) | `10–11` | ✅ khớp |
| UC-02 › [EP] external_meeting_id (5) | `12–16` | 🟡 `12`, `13`, `14` chồng lấn DT — #14 |
| UC-02 › [EP] participants (4) · content_list (2) · thời gian (4) | `17–26` | ✅ khớp |
| UC-02 › [DT] Idempotency (4 rule) | `27–30` | ✅ khớp (R3/R4 chỉ ĐO — QA đã duyệt) |
| UC-02 › [BVA] độ dài / số phần tử `⚠0` | — | ✅ **đúng: không sinh** |
| UC-02 › [EG] (3) | `31–33` | ✅ khớp |
| UC-03 › [EP] lọc (3) · sessionId (3) · [EG] (2) | `34–41` | ✅ khớp |
| UC-03 › [BVA] page/page_size `⚠0` | — | 🟡 không sinh BVA là đúng, nhưng **mặc định 1/20 kiểm được** — #21 |
| UC-04 › [EP] file (7) | `42–48` | ✅ khớp |
| UC-04 › [EP] số file (2) — *duyệt bổ sung* | `49–50` | ✅ khớp |
| UC-04 › [BVA] dung lượng 500 MB (3) — *duyệt bổ sung* | `51–53` | ✅ khớp · 🟡 thiếu cổng tải nặng — #23 |
| UC-04 › [EP] prompt (3) · templateId (3) · cờ (3) · language (3) | `54–65` | ✅ khớp |
| UC-04 › [EP] priority `⚠0` · identificationThreshold `⚠0` | — | ✅ **đúng: không sinh** |
| UC-04 › [EG] (3: 2 lần · ngắt · **thiếu Content-Type**) | `66–68` | 🟡 **thay nhánh thứ 3** — #26 |
| UC-05 › [EP] taskId (4) | `69–72` | ✅ khớp · 🟡 thiếu kiểm kiểu thời gian — #6 |
| UC-05 › [ST] vòng đời (8, gồm `running→cancelled`) | `73–80` | 🔴 **thiếu `cancelled`** — #4 |
| UC-05 › [EG] (2) | `81–82` | 🟢 `82` nằm sai UC — #33 |
| UC-06 › [EP] word_timings (2) · trạng thái (3) · summary (1) | `83–88` | ✅ khớp |
| UC-06 › [BVA] phân trang `⚠0` | `89–90` (đổi thành **[EP] nhất quán**) | ✅ **lệch nhưng đúng hướng** — không bịa min/max, chỉ dùng mặc định spec khai. Đề nghị ghi bổ sung vào blueprint |
| UC-06 › [EG] (2) | `91–92` | ✅ khớp |
| UC-07 › [EP] Status/Search/Sorting (6) | `93–98` | ✅ khớp |
| UC-07 › [BVA] SkipCount (3) | `99–101` | 🟡 **thiếu biên max spec CÓ khai** — #20 |
| UC-07 › [BVA] MaxResultCount (5) | `102–106` | ✅ khớp — nhánh làm tốt nhất bộ này |
| UC-07 › [EG] (2) | — | 🔴 **thiếu hoàn toàn** — #1 |
| UC-08 › [EP] đọc 3 nhóm (3) | `107–109` | 🟡 **`GET /settings/branding` không có TC** — #25 |
| UC-08 › [EP] PUT (9) · [DT] quyền (2) | `110–120` | ✅ khớp |
| UC-09 › [EP] (4) · [ST] (4) · [EG] (2) | `121–130` | ✅ khớp |
| UC-10 › [EP] hồ sơ: tạo·sửa·**xoá**·404 (6) | `131–136` | 🔴 **không có TC xoá** — #2 |
| UC-10 › [EP] mẫu giọng (6) · [ST] nháp (5) · auto-register (3) · identify/merge/task-links (3) · [EG] (2) | `137–155` | ✅ khớp |
| UC-10 › *(bổ sung sau khi đo bao phủ)* | `156` | 🟡 đúng nội dung, **sai vị trí** — #15 |
| UC-11 › Toàn vẹn phép đo (4) | `157–160` | 🟡 tag `[DT]` sai — #19 · 🔴 `160` bịa ngưỡng — #8 |
| — *(không có trong blueprint)* | — | 🔴 thiếu case lỗi prod `interrupted by restart` — #5 · thiếu nối phiên↔task — #22 |

---

## Missing Test Cases

### 🔴 Critical — nên thêm ngay
- **[MISSING-01]** `DELETE /speakers/{speakerId}` + đọc lại xác nhận (#2) — Lý do: đây là **đường dọn dữ liệu**
  của toàn bộ UC-10 mà chưa ai chứng minh nó sạch; dữ liệu bị bỏ lại là hồ sơ **sinh trắc của người thật** (`D-02`, `D-04`).
- **[MISSING-02]** `running → cancelled` (#4) — Lý do: 6 task `cancelled` trên prod, `Q-MYM-12` treo, và
  `MM_API_80` đang assert rằng trạng thái này tồn tại.
- **[MISSING-03]** Tệp lớn chạy tới cùng / `Task interrupted by application restart` (#5) — Lý do: lỗi prod
  **nhiều nhất** (5 lần) và `README` §12 tuyên bố là case bắt buộc.
- **[MISSING-04]** Kiểu dữ liệu mốc thời gian (#6) — Lý do: cùng một tên trường có 3 kiểu khai trong cùng
  hợp đồng; hệ khách parse sai sẽ hỏng **lặng lẽ**.
- **[MISSING-05]** 2 rule DT còn thiếu trên cổng 443 (#7) — Lý do: ô `443 × thiếu quyền` chính là dấu vết
  của ứng viên bug #8 và là bằng chứng cho `Q-MYM-30` (câu hỏi 🔴 CHẶN).
- **[MISSING-06]** 2 TC EG cho UC-07 (#1) — Lý do: nhánh đã duyệt, sinh ra 0 TC.

### 🟡 Important
- **[MISSING-07]** Nối phiên ↔ task qua `full_pipeline_task_ids` / `source_session_id` (#22) — mối nối là
  **trọng tâm đợt test** mà không có phép đo nào.
- **[MISSING-08]** Đối chiếu `GET /settings/branding` với bản `/public` (#25) — mốc duy nhất để chấm được
  khẳng định "không lộ thông tin nội bộ" của `MM_API_109`.
- **[MISSING-09]** BVA biên max của `SkipCount` (#20) — số **spec có khai** mà không dùng.
- **[MISSING-10]** `multipart/form-data` thiếu boundary (#26) — nhánh đã duyệt bị thay.

### 🟢 Nice-to-have
- **[MISSING-11]** Kiểm giá trị mặc định `page`/`page_size` và `from_segment`/`to_segment` (#21).

> **Ghi vào Missing kèm chú "cần hỏi", KHÔNG tính là lỗi của tác giả:** toàn bộ nhánh `⚠0` (maxLength,
> enum `priority`/`language`/`Status`/`Sorting`/`role`, dải `identificationThreshold`, thời lượng audio tối
> đa, min/max phân trang ngoài `/processing/tasks`). Người sinh đã **đúng** khi không sinh TC cho các nhánh
> này — đó là kỷ luật `K-01`, không phải thiếu sót.

---

## Duplicated Test Cases

- **`MM_API_12` ↔ `MM_API_27`** — cùng "id mới, chưa tồn tại → tạo phiên mới". Giữ `27` (có đếm trước/sau),
  thu hẹp `12` thành case kiểm cấu trúc `SessionDto`. Xem #14.
- **`MM_API_13` ↔ `MM_API_28`** — cùng "gửi lại payload y hệt → trả phiên cũ, không sinh bản sao". Giữ `28`,
  bỏ mệnh đề đếm ở `13`.
- **`MM_API_14` ↔ `MM_API_30`** — cùng kịch bản, cùng cách đo, cùng kết luận. **Xoá `14`**, gộp giá trị còn
  lại vào `30`.

> **Không phải trùng (đã kiểm):** GUID toàn số 0 ở `MM_API_38`, `58`, `70`, `86`, `124`, `136` — sáu
> **endpoint khác nhau**. Đúng chuẩn EP: mỗi endpoint là một miền đầu vào riêng, và `API-MAP.md` §8 cho thấy
> hai endpoint cùng dạng vẫn có thể hành xử khác nhau. **Giữ nguyên cả sáu.**

---

## Weak Assertions

| TC | Nội dung gốc | Vì sao không verify được | Đề xuất |
|---|---|---|---|
| `MM_API_119` | *"Mã 200 — cập nhật thành công"* | *"thành công"* là từ `tc-format.md` cấm; mã trần sẽ PASS trên 200+HTML của cổng 443 | xem #13 — thêm `Content-Type` + bước đọc lại |
| `MM_API_160` | *"nằm trong khoảng 100–200 từ mỗi phút"* | ngưỡng bịa, và mâu thuẫn với câu "không dùng để kết luận đạt/không đạt" ngay dưới | xem #8 — so với trung vị của chính batch |
| `MM_API_43` | *"Task không rơi vào failed với thông báo về định dạng"* | phủ định mơ hồ: task failed vì lý do khác thì tính là đạt? | `2. status sau 60 giây là "pending", "running" hoặc "completed". Nếu "failed": ghi nguyên văn error_message; chứa "format"/"not recognised" → WAV không được hỗ trợ, mâu thuẫn cả tài liệu kiến trúc lẫn FAQ, báo ngay` |
| `MM_API_47` | *"Kỳ vọng bị từ chối vì nội dung không phải audio"* | "kỳ vọng" không phải mệnh đề chấm; nhánh còn lại cũng chỉ "ghi nhận" | thêm khối sàn ở #9 + `- KHÔNG được trả 200 kèm taskId rồi task đứng ở pending vĩnh viễn: theo dõi 5 phút, task phải kết thúc ở failed có error_message` |
| `MM_API_61` | *"Tổng thời gian xử lý ngắn hơn"* | không nói ngắn hơn bao nhiêu, mà `README` §12 ghi cùng một file chạy 2 lần lệch **3 lần** | `- Ghi lại thời gian cả hai lượt. KHÔNG kết luận từ một cặp số: README §12 cho thấy cùng một file lệch tới 3 lần giữa hai lượt (Q-MYM-10). Chỉ ghi nhận, và chỉ so khi đã chạy đủ 3 lượt mỗi cấu hình (E-04)` |
| `MM_API_11` | *"Mã 200 … không trộn lẫn"* | không có nhánh cho trường hợp hệ từ chối | xem #32 |
| `MM_API_87` | *"Hai số bằng nhau"* | `statistics` khai `additionalProperties` — số khoá có thể gồm khoá không phải speaker | `3. Số phần tử diarization.speakers bằng số khoá trong statistics khớp mẫu "SPEAKER_\d+". Ghi lại mọi khoá KHÔNG khớp mẫu đó — đây là trường mở rộng chưa ai tài liệu hoá` |

---

## Coverage Report

### Kỹ thuật (đếm theo dòng nhóm thực tế trong `tc-data/`)

| UC | EP | BVA | DT | ST | EG | CL | ET | Tổng |
|----|----|----|----|----|----|----|----|----|
| UC-01 Xác thực | 5 | – | 4 | – | 2 | – | ✓ | 11 |
| UC-02 Tạo phiên | 15 | `⚠0` | 4 | – | 3 | – | ✓ | 22 |
| UC-03 Truy vấn phiên | 6 | `⚠0` | – | – | 2 | – | – | 8 |
| UC-04 Tải file | 21 | 3 | – | – | 3 | – | ✓ | 27 |
| UC-05 Trạng thái | 4 | – | – | 8 | 2 | – | – | 14 |
| UC-06 Kết quả | 8 | `⚠0` | – | – | 2 | – | – | 10 |
| UC-07 Danh sách | 6 | 8 | – | – | **0** | – | – | 14 |
| UC-08 Cấu hình | 12 | – | 2 | – | – | – | – | 14 |
| UC-09 Mẫu biên bản | 4 | – | – | 4 | 2 | – | – | 10 |
| UC-10 Người nói | 19 | `⚠0` | – | 5 | 2 | – | ✓ | 26 |
| UC-11 Toàn vẹn phép đo | – | – | **4 (sai tag)** | – | – | – | – | 4 |
| **Tổng** | **100** | **11** | **14** | **17** | **18** | **0** | **4 charter** | **160** |

`CL = 0` là **đúng**: bộ TC API, không có UI control.
**EP chiếm 62,5%** — cao. Phần lớn là hệ quả tất yếu của việc spec không có `enum`/`maxLength`/`required`
(mọi thứ đều chỉ còn phân lớp được), nhưng cũng cho thấy DT và ST bị dùng ít hơn mức đáng có ở một hợp đồng
có **hai máy trạng thái** (`README` §4.1) và **ba pipeline trạng thái** (`API-MAP.md` §7.2:
`step_progress`, `conversation_derivatives_pipeline`, `post_summary_pipeline`).

### Bao phủ endpoint — **38/40 operation (95%)**, không phải 40/40

| Nhóm | Operation | Đã phủ | Thiếu |
|---|---|---|---|
| Cài đặt | 7 | 6 | `GET /settings/branding` |
| Tải file & xử lý | 5 | 5 | – |
| Danh sách task | 1 | 1 | – |
| Phiên họp | 3 | 3 | – |
| Người nói | 19 | 18 | `DELETE /speakers/{speakerId}` |
| Mẫu | 5 | 5 | – |
| **Tổng** | **40** | **38** | **2** |

### Bao phủ theo 9 góc rủi ro (điều chỉnh lại sau review)

| Góc | `coverage` tự khai | Nhận xét của tôi |
|---|---|---|
| Happy Path | 22 | ✅ hợp lý |
| Validation | 41 | ✅ nhưng **19 case không FAIL được** (#9) → hiệu lực thật khoảng 22 |
| Business Rule | 18 | 🟡 thiếu nối phiên↔task (#22) |
| AuthN & AuthZ | 16 | 🟡 7 BLOCKED, và 6 trong đó có thể gỡ bằng 1 request (#24) |
| Boundary Value | 11 | 🟡 thiếu biên max `SkipCount` (#20) và mặc định (#21) → đáng lẽ 15 |
| Data Type | 9 | 🔴 thiếu hẳn nhóm kiểu mốc thời gian (#6) |
| Error Handling | 24 | 🟡 15 TC ghi cứng mã lỗi không có căn cứ (#10, #11, #12) |
| Security | 12 | ✅ điểm mạnh — IDOR chéo tenant, SQLi, **prompt injection**, endpoint ẩn danh |
| Performance cơ bản | 7 | 🟡 thiếu cổng đồng ý cho case tải nặng (#23) |

### Tỉ lệ case âm tính

```
Âm tính (dữ liệu không hợp lệ / đường lỗi / từ chối):   74/160 = 46,3%   (dải checklist: 30–40%)
  trong đó KHÔNG có mệnh đề FAIL được:                  19
Âm tính CÓ HIỆU LỰC (chấm được đạt/không đạt):          55/160 = 34,4%   ✅ đúng dải
```

**Đọc ra:** con số 46,3% *trông* vượt dải, nhưng sau khi trừ các case chỉ ghi nhận thì tỉ lệ có hiệu lực
rơi đúng vào dải 30–40%. Nghĩa là **không cần thêm case âm tính** — cần **làm cho 19 case đang có FAIL được**
(#9). Đây là việc rẻ hơn nhiều so với viết mới.

---

## Điểm mạnh — ghi lại để không bị sửa mất

Những mục dưới đây tôi đã kiểm và xác nhận là **đúng**, đề nghị giữ nguyên khi áp các sửa đổi:

1. **Kỷ luật `K-01` ở BVA gần như hoàn hảo.** Toàn bộ nhánh `⚠0` (maxLength, enum, dải ngưỡng, thời lượng
   audio) đều **không** sinh TC. Đúng một chỗ vi phạm (`MM_API_160`, #8) trên 160 TC.
2. **Mã lỗi có căn cứ đo thì được trích nguồn.** `MM_API_06–09` và `MM_API_70` ghi cứng `200`/`403`/`404`
   **và** dẫn mốc đo `API-MAP.md` §8 ngày 2026-08-19. Đây là cách làm đúng — vấn đề ở #10–#12 là các TC
   *khác* không làm được như vậy, không phải các TC này sai.
3. **Cột `Test Data` đạt đúng mục tiêu của chuẩn 9 cột.** Payload nguyên văn, có giải mã URL-encoding
   (`MM_API_41`, `96`), có ghi cách sinh dữ liệu (`fsutil`, `"A".repeat(10000)`), có nhắc dùng lại đúng tệp
   giữa hai TC (`60`↔`61`, `83`↔`84`).
4. **Case dựng từ sự cố prod thật, không phải case tưởng tượng** — `MM_API_44` (.m4a), `76` (error_message
   rỗng), `88` (`transcription.summary` rỗng), `117` (404 logo lặp lại), `68` (đổi phần mở rộng khi lưu).
5. **Cảnh báo `D-04` đặt đúng chỗ** — `MM_API_85`, `131`, `137`, `138`, `148` đều nhắc dùng alias và nêu
   rõ đây là giọng/tên người thật.
6. **`MM_API_88` là TC chống-báo-oan mẫu mực** — nó tồn tại để ngăn người kiểm kết luận sai *"AI không tóm
   tắt"*. Loại TC này hiếm và rất đáng giá.
7. **`xuat-testcase-excel.js` có guard trước khi xuất** (ID liên tục, trường bắt buộc, `Test Data` không
   rỗng, `priority` whitelist) — đúng tinh thần `E-01a`. Chỉ cần bổ sung 2 guard ở #29.
8. **Nhánh `[BVA] MaxResultCount` (`102–106`) là nhánh làm tốt nhất bộ này** — đủ `min-1, min, max, max+1`,
   có case mặc định, có cảnh báo tải nặng. Dùng nó làm mẫu khi sửa #20.

---

## Thứ tự đề nghị xử lý

| Bước | Làm gì | Vì sao trước |
|---|---|---|
| 1 | #3, #17, #16, #27 — sửa số liệu ở `coverage`/`questions`/`README`/blueprint | Con số sai đang được dùng để **xếp lịch chạy** và báo cáo cho người quyết định |
| 2 | #18 — đưa Q7/Q8 vào `pending/` thành `Q-MYM-35/36` | 28 TC đang bị chặn bởi câu hỏi không có trong sổ gốc; Q8 là câu hỏi **pháp lý** |
| 3 | #8, #9, #10, #11, #12, #13 — sửa kỳ vọng | Rẻ, sửa tại chỗ, và làm ~40 TC từ "không FAIL được" thành "chấm được" |
| 4 | #15, #14 — sắp lại vị trí và bỏ trùng, chạy `node xuat-testcase-excel.js` | Phải xong **trước** khi thêm TC mới, nếu không sẽ phải đánh số lại hai lần |
| 5 | #1, #2, #4, #5, #6, #7 — thêm 8 TC Critical còn thiếu | Sau khi số hiệu đã ổn định |
| 6 | #20–#26 + Minor | Phần còn lại |

> **Lưu ý khi thêm/xoá TC:** `xuat-testcase-excel.js` bắt buộc ID liên tục `MM_API_01..N` theo **đúng thứ tự
> xuất hiện trong mảng**. Chèn TC vào giữa thì phải đánh số lại toàn bộ phía sau **và** đổi khoá tương ứng
> trong `test-data.js` **và** cập nhật mọi tham chiếu chéo dạng *"đã chạy MM_API_xx"*. Chạy script sau mỗi
> lần sửa — nó sẽ chặn ngay nếu lệch.

---

> **[Jordan] Hoàn thành review.**
> Bộ TC đạt **6,5/10**. Có **8 Critical**, **18 Major**, **7 Minor** — tổng **33 phát hiện**, đánh số `#1`…`#33`.
> Ưu tiên cao nhất: **con số bao phủ 40/40 là sai (thực tế 38/40) và chính phép đo bao phủ bị hỏng** (#3) —
> vì mọi kết luận về "đã phủ hết bề mặt đối tác" đang dựa lên nó.
> Kế đó: **19 TC không thể FAIL** (#9) và **bảng quyết định cổng × quyền thiếu đúng ô chứng minh bug #8** (#7).
> - Báo cáo: `projects/MyMeeting/testcases/api-v2/review_manual_mymeeting-api_20260820.md`
