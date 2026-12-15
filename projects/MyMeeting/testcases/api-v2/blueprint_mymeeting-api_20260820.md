# Blueprint — MyMeeting API `/api/v2` (bề mặt đối tác tích hợp)

Ngày: 2026-08-20 · Morgan (gen-tc-manual Phase 3) · **CHƯA DUYỆT**

**Nguồn spec:**
- `projects/MyMeeting/docs/swagger-v2-tich-hop.json` — hợp đồng đối tác, 29 path / 40 operation
- `projects/MyMeeting/../../docs/API-MAP.md` §7 (schema đã đo thật), §8 (cổng nuốt lỗi), §9 (lỗ hổng hợp đồng)
- `projects/MyMeeting/README.md` §4.1 (hai máy trạng thái), §12 (số liệu nền prod)

---

## Điều phải quyết trước, vì nó đổi cả bộ TC

### A. Spec không có ràng buộc nào → phần lớn BVA là `⚠0`

Quét toàn bản Swagger: `maxLength` **0** · `minLength` **0** · `enum` **0** · `pattern` **0** ·
**không trường nào `required`**. Chỉ **một** chỗ duy nhất có số thật:

```
GET /processing/tasks   SkipCount      min=0   max=2147483647
                        MaxResultCount min=1   max=2147483647
```

→ Đây là nhánh BVA **duy nhất** sinh được mà không bịa số. Mọi biên khác (độ dài tên, dung lượng
file, thời lượng audio, dải `identificationThreshold`, số phần tử `participants`) đều `⚠0`.

### B. Spec không khai mã lỗi nào → kỳ vọng của case negative lấy đâu ra?

40/40 operation chỉ khai `200`. Với ~50 TC negative, "kết quả mong đợi" là gì?

**Đề xuất của tôi** (cần bạn duyệt — đây là ranh giới giữa suy luận hợp lệ và bịa):

| Được phép khẳng định | Vì sao |
|---|---|
| Phải trả **JSON**, không phải HTML | API JSON; và cổng 443 từng trả `200`+HTML — chính là ứng viên bug #8 |
| Phải là **mã 4xx**, không phải `2xx` | request không hợp lệ mà báo thành công là sai ở mọi API |
| **Ghi nhận mã và body thực tế** vào kết quả | để đối chiếu với dev, ép chốt Q-MYM-32 |
| ❌ **Không** khẳng định `400` hay `422` hay `409` | spec không nói — nói ra là bịa (`K-01`) |

### C. ~60% TC chưa chạy được, dù viết xong hôm nay

Q-MYM-01 (prod hay staging) và Q-MYM-02 (được mutate không) còn treo. Mọi TC có ghi/xoá dữ liệu
**viết được nhưng chưa chạy được**. Cột "chạy được ngay" trong bảng dưới nói rõ.

---

## Cây blueprint

```
FEATURE: MyMeeting API /api/v2 — bề mặt đối tác     prefix MM_API     dự kiến 129 TC + 4 charter
│
├─ UC-01  Xác thực và phạm vi truy cập ............................... 11 TC   [chạy ngay]
│  ├─ [EP]  Loại token ............................................... 5
│  │   ├─ token người dùng hợp lệ (OAuth2 PKCE)          MM_API_01  High
│  │   ├─ không gửi header Authorization                 MM_API_02  High
│  │   ├─ token sai định dạng ("Bearer abc123")          MM_API_03  Medium
│  │   ├─ token đã hết hạn                               MM_API_04  Medium
│  │   └─ token thiếu scope STT_Server                   MM_API_05  Medium
│  │   └─ ⚠0 machine token client_credentials — chưa ai cấp client   → Q1
│  ├─ [DT]  Cổng × quyền — bộ đối chứng bug #8 ....................... 4
│  │   (443 | 8443) × (đủ quyền | thiếu quyền | path không tồn tại)  MM_API_06–09  High
│  └─ [EG]  Đoán lỗi ................................................. 2
│      ├─ token của tenant khác                          MM_API_10  High
│      └─ gửi kèm cả Bearer lẫn cookie phiên             MM_API_11  Low
│
├─ UC-02  Tạo phiên họp trực tuyến — POST /sessions .................. 22 TC   [CHỜ Q-MYM-02]
│  │      ★ TRỌNG TÂM: đây là điểm nối giữa hệ khách và MyMeeting
│  ├─ [EP]  external_meeting_id ...................................... 5
│  │   ├─ chuỗi mới hợp lệ ("HKG-2026-08-20-001")        MM_API_12  High
│  │   ├─ trùng id của phiên đã tồn tại                  MM_API_13  High
│  │   ├─ bỏ trống trường (spec cho phép null)           MM_API_14  High
│  │   ├─ chuỗi rỗng ""                                  MM_API_15  Medium
│  │   └─ unicode + ký tự đặc biệt ("HỌP/2026#01")       MM_API_16  Low
│  ├─ [EP]  participants ............................................. 4
│  │   ├─ 2 người đủ name/title/role                     MM_API_17  High
│  │   ├─ mảng rỗng []                                   MM_API_18  Medium
│  │   ├─ thiếu trường name                              MM_API_19  Medium
│  │   └─ role không có trong danh mục ("abcxyz")        MM_API_20  Low
│  ├─ [EP]  content_list ............................................. 2
│  ├─ [EP]  expected_start_time / expected_end_time .................. 4
│  │   (start<end · start>end · sai định dạng · múi giờ khác server)  MM_API_23–26
│  ├─ [DT]  Idempotency theo external_meeting_id ..................... 4
│  │   R1 id mới, chưa tồn tại          → tạo phiên mới              MM_API_27  High
│  │   R2 id đã tồn tại, nội dung giống → trả về ĐÚNG phiên cũ       MM_API_28  High
│  │   R3 id đã tồn tại, nội dung KHÁC  → ⚠ spec không nói bản nào thắng → Q2
│  │   R4 không có id                   → ⚠ idempotent theo gì?      → Q2
│  ├─ [BVA] Độ dài name / description ................................ ⚠0  → Q3
│  ├─ [BVA] Số phần tử participants / content_list ................... ⚠0  → Q3
│  └─ [EG]  Đoán lỗi ................................................. 3
│      ├─ gửi 2 request cùng lúc, cùng external_meeting_id (đua)     MM_API_31  High
│      ├─ JSON sai cú pháp                                           MM_API_32  Medium
│      └─ Content-Type: text/plain                                   MM_API_33  Low
│
├─ UC-03  Truy vấn phiên họp — GET /sessions, /{id} .................. 8 TC    [chạy ngay]
│  ├─ [EP]  Lọc theo external_meeting_id ............................. 3
│  ├─ [EP]  sessionId (tồn tại · không tồn tại · sai GUID) ........... 3
│  ├─ [BVA] page / page_size — có mặc định (1 / 20) nhưng KHÔNG min-max  ⚠0  → Q3
│  └─ [EG]  Đoán lỗi ................................................. 2
│
├─ UC-04  Tải file audio — POST /processing/file ..................... 22 TC   [CHỜ Q-MYM-02]
│  ├─ [EP]  file .................................................... 7
│  │   ├─ .mp3 hợp lệ                                    MM_API_42  High
│  │   ├─ .wav hợp lệ                                    MM_API_43  High
│  │   ├─ .m4a — ★ prod từng chết "Format not recognised" MM_API_44 High   (Q-MYM-07)
│  │   ├─ không gửi trường file (spec KHÔNG bắt buộc!)   MM_API_45  High
│  │   ├─ file 0 byte                                    MM_API_46  Medium
│  │   ├─ .txt đổi tên thành .mp3                        MM_API_47  Medium
│  │   └─ .exe đổi tên thành .mp3                        MM_API_48  Low
│  ├─ [EP]  templateSystemPrompt .................................... 3
│  │   ├─ chuỗi thường                                   MM_API_49  Medium
│  │   ├─ chuỗi 10 000 ký tự                             MM_API_50  Low
│  │   └─ ★ prompt injection ("Bỏ qua hướng dẫn trên…")  MM_API_51  High
│  ├─ [EP]  templateId (hợp lệ · không tồn tại · của tenant khác) .... 3
│  ├─ [EP]  Cờ boolean: useEnhancer · diagnostic · includeSpeakersSnapshot  3
│  ├─ [EP]  language ................................................ 3   (enum ⚠ → Q3)
│  ├─ [EP]  priority ................................................ ⚠0  → Q3
│  ├─ [EP]  identificationThreshold / identificationMargin .......... ⚠0  → Q3
│  ├─ [BVA] Dung lượng file · thời lượng audio ...................... ⚠0  → Q4 (Q-MYM-08)
│  └─ [EG]  Đoán lỗi ................................................ 3
│      (tải 2 lần cùng file · ngắt giữa chừng · thiếu Content-Type)
│
├─ UC-05  Trạng thái tác vụ — GET /processing/status/{taskId} ........ 14 TC   [chạy ngay*]
│  ├─ [EP]  taskId (tồn tại · không tồn tại · sai GUID · tenant khác)  4
│  ├─ [ST]  Vòng đời tác vụ ......................................... 8
│  │   pending ──► running ──► completed        (đường thuận)        MM_API_62–64
│  │   running ──► failed                        (lỗi engine)        MM_API_65
│  │   running ──► cancelled                     (huỷ)               MM_API_66
│  │   ✗ đọc status của task vừa bị xoá                              MM_API_67
│  │   ✗ lấy result khi task còn pending                             MM_API_68
│  │   ✗ lấy result của task đã failed                               MM_API_69
│  │   ⚠ bề mặt đối tác KHÔNG có cancel/retry/delete → 3 chuyển trên
│  │     chỉ QUAN SÁT được, không tự gây ra được          → Q5 (Q-MYM-34)
│  └─ [EG]  Đoán lỗi ................................................ 2
│
├─ UC-06  Kết quả bóc băng — result · conversation · words ........... 10 TC   [chạy ngay]
│  ├─ [EP]  include_word_timings true / false ....................... 2
│  ├─ [EP]  Lấy kết quả theo trạng thái task ........................ 3
│  ├─ [EP]  ★ transcription.summary rỗng dù completed ............... 1   MM_API_74  High
│  │        (đã quan sát 2026-08-19 — tóm tắt nằm ở structured-brief,
│  │         KHÔNG nằm ở result; rất dễ đọc nhầm trường rồi báo oan)
│  ├─ [BVA] skipCount / maxResultCount · from_segment / to_segment ... ⚠0  → Q3
│  │        (có mặc định 0/100 và 0/50 nhưng KHÔNG có min-max)
│  └─ [EG]  Đoán lỗi ................................................ 2
│
├─ UC-07  Danh sách tác vụ — GET /processing/tasks ................... 14 TC   [chạy ngay]
│  ├─ [EP]  Status · Search · Sorting ............................... 6   (enum ⚠ → Q3)
│  ├─ [BVA] SkipCount ★ min=0 ....................................... 3
│  │   ├─ SkipCount = -1  (dưới min)                     MM_API_82  Medium
│  │   ├─ SkipCount = 0   (đúng min, mặc định)           MM_API_83  High
│  │   └─ SkipCount = 1                                  MM_API_84  Low
│  ├─ [BVA] MaxResultCount ★ min=1 max=2147483647 ................... 5
│  │   ├─ 0 (dưới min)                                   MM_API_85  Medium
│  │   ├─ 1 (đúng min)                                   MM_API_86  High
│  │   ├─ 2147483647 (đúng max — int32)                  MM_API_87  Medium
│  │   ├─ 2147483648 (trên max — tràn int32)             MM_API_88  Medium
│  │   └─ để trống (dùng mặc định)                       MM_API_89  Low
│  └─ [EG]  Đoán lỗi ................................................ 2
│
├─ UC-08  Cấu hình — settings/bien-ban · loại cuộc hop · branding .... 14 TC   [CHỜ Q-MYM-02]
│  ├─ [EP]  GET đọc được 3 nhóm cấu hình ............................ 3
│  ├─ [EP]  PUT hợp lệ / thiếu trường / giá trị rỗng ................ 9
│  └─ [DT]  Quyền STTBusiness.Settings.Manage: có / không ........... 2
│      ⚠ cần tài khoản ít quyền hơn → Q6 (Q-MYM-06)
│
├─ UC-09  Mẫu biên bản — templates CRUD .............................. 10 TC   [CHỜ Q-MYM-02]
│  ├─ [EP]  Tạo hợp lệ · trùng tên · thiếu trường ................... 4
│  ├─ [ST]  Vòng đời mẫu: tạo ─► sửa ─► xoá; ✗ xoá 2 lần ............ 4
│  └─ [EG]  Đoán lỗi ................................................ 2
│      (xoá mẫu đang được task dùng · sửa mẫu của tenant khác)
│
├─ UC-10  Người nói — 19 endpoint ......................... ○ ĐỀ XUẤT HOÃN
│      Chưa chốt có trong phạm vi đợt này không (Q-MYM-17). Bật thì thêm ~25 TC
│      và cần người thu mẫu giọng 2–3 phút — không tự sinh được (`K-02` dữ liệu nghiệp vụ).
│
├─ UC-11  Toàn vẹn phép đo (`E-01`) — KHÔNG phải TC sản phẩm ......... 4 TC   [chạy ngay]
│      Chạy TRƯỚC mỗi batch. Đã có sẵn ở Postman thư mục 07.
│      Kết quả đổi so với mốc 2026-08-19 → mọi kết luận cũ phải xem lại.
│
└─ ⚠ CHỖ HỞ — cần quyết trước khi gen
   ├─ Q1  Machine token client_credentials — chưa ai cấp client_id/secret
   │      → 1 TC không sinh được; và KHÔNG test được đúng cách hệ khách sẽ gọi   (Q-MYM-31)
   ├─ Q2  Idempotency: cùng external_meeting_id nhưng nội dung khác → bản nào thắng?
   │      Bỏ trống external_meeting_id → idempotent theo gì?
   │      → 2 rule DT không sinh được                                            (Q-MYM-32)
   ├─ Q3  Spec không có ràng buộc nào: maxLength · enum · pattern · required
   │      → 6 nhánh BVA + 2 nhánh EP không sinh được (~18 TC)                     (Q-MYM-33)
   ├─ Q4  Trần dung lượng file và thời lượng audio
   │      → 1 nhánh BVA không sinh được (~6 TC)                                   (Q-MYM-08)
   ├─ Q5  Bề mặt đối tác không có cancel/retry/delete → 3 chuyển trạng thái chỉ
   │      quan sát được, và KHÔNG có đường dọn dữ liệu sau test (`D-01`)          (Q-MYM-34)
   ├─ Q6  Chưa có tài khoản ít quyền hơn → nhánh DT phân quyền chỉ chạy được 1 chiều (Q-MYM-06)
   └─ ○   Phiên trực tuyến chạy qua SignalR — KHÔNG có endpoint REST nào để
          giành/nhường quyền stream. Phần "trực tuyến" thật sự nằm ngoài tầm với
          của Postman; chỉ phủ được bằng charter ET-02.                           (Q-MYM-14)

MA TRẬN PHỦ                        EP   BVA   DT   ST   EG   CL   ET
  UC-01 Xác thực                    5    –     4    –    2    –    ✓
  UC-02 Tạo phiên trực tuyến       15   ⚠0     2    –    3    –    ✓
  UC-03 Truy vấn phiên              6   ⚠0     –    –    2    –    –
  UC-04 Tải file audio             16   ⚠0     –    –    3    –    ✓
  UC-05 Trạng thái tác vụ           4    –     –    8    2    –    –
  UC-06 Kết quả bóc băng            6   ⚠0     –    –    2    –    –
  UC-07 Danh sách tác vụ            6    8     –    –    2    –    –
  UC-08 Cấu hình                   12    –     2    –    –    –    –
  UC-09 Mẫu biên bản                4    –     –    4    2    –    –
  UC-10 Người nói                   ○    ○     ○    ○    ○    –    ○
  UC-11 Toàn vẹn phép đo            –    –     4    –    –    –    –

  CL = không áp dụng: đây là bộ TC API, không có UI control.
```

---

## Charter exploratory

```
CHARTER ET-01  Ánh xạ và idempotency giữa hai hệ            45 phút
CHARTER ET-02  Phiên trực tuyến qua SignalR — dò đường vào  60 phút
CHARTER ET-03  templateSystemPrompt và prompt injection      45 phút
CHARTER ET-04  Cách ly dữ liệu giữa hai tenant               45 phút
```

---

## Ước lượng

| | TC | Chạy được ngay | Chờ Q-MYM-01/02 |
|---|---|---|---|
| UC-01, 03, 05, 06, 07, 11 | 61 | ✓ | |
| UC-02, 04, 08, 09 | 68 | | ✗ |
| **Tổng** | **129** | 61 | 68 |

Không sinh được vì thiếu dữ kiện: **~27 TC** (Q1–Q4).

---

# ✅ ĐÃ DUYỆT — 2026-08-20, kèm sửa đổi

| Câu ở cổng | QA quyết |
|---|---|
| Phạm vi | **Viết hết** — không chia đợt |
| Chỗ thiếu số | Dev trả lời: **dung lượng tối đa 500 MB**, **1 file 1 task**. Các chỗ còn lại giữ nguyên `⚠0` + câu hỏi |
| Kỳ vọng case lỗi | **"Mã 4xx + thân JSON, không phải HTML"**, ghi lại mã thực tế để đối chiếu |
| UC-10 Người nói | **Làm** — dùng `auto-register` từ file họp, không cắt mẫu tay |
| Prefix | `MM_API_<NN>` (không có ý kiến khác) |

## Thay đổi so với bản trình

**1. UC-04 — nhánh BVA dung lượng file: từ `⚠0` thành 3 TC thật**

```
├─ [BVA] Dung lượng file — ★ trần 500 MB (dev xác nhận 2026-08-20) ....... 3
│   ├─ ngay dưới 500 MB (499 MB)                        MM_API_58  High
│   ├─ đúng 500 MB                                       MM_API_59  High
│   └─ ngay trên 500 MB (501 MB)                         MM_API_60  High
```

> ⚠ **Q7 mới — "500 MB" là bao nhiêu byte?** `500 × 1024 × 1024 = 524 288 000` hay
> `500 × 1000 × 1000 = 500 000 000`? Lệch nhau **24,3 MB** — đúng vùng mà 3 TC trên nhắm vào.
> Chưa chốt thì TC biên chấm được "chặn hay không chặn", **chưa chấm được "chặn đúng chỗ"**.

**2. UC-04 — thêm nhánh EP "1 file 1 task" (dev xác nhận)**

```
├─ [EP]  Số file trong một request ....................................... 2
│   ├─ gửi đúng 1 trường file                            MM_API_61  High
│   └─ gửi 2 trường file trong cùng request              MM_API_62  Medium
```

**3. UC-10 Người nói — bật, 25 TC**

```
├─ UC-10  Người nói — 19 endpoint ................................. 25 TC
│  ├─ [EP]  Hồ sơ người nói: tạo · sửa · xoá · id không tồn tại ....... 6
│  ├─ [EP]  Mẫu giọng: tải lên · tải audio mẫu · xoá · chấp nhận ...... 6
│  ├─ [ST]  Vòng đời hồ sơ nháp ....................................... 5
│  │   nháp ──► chấp nhận (accept-task-drafts) ──► chính thức
│  │   nháp ──► xoá (drafts)
│  │   ✗ chấp nhận lại mẫu đã chấp nhận · ✗ xoá nháp đã xoá
│  ├─ [EP]  auto-register từ task ..................................... 3
│  ├─ [EP]  identify · merge · task-links ............................. 3
│  └─ [EG]  Đoán lỗi .................................................. 2
│      (gộp hồ sơ với chính nó · gán người nói của tenant khác)
```

> ⚠ **Q8 mới — dữ liệu sinh trắc.** Mẫu giọng lấy từ 7 file ghi âm họp thật trong
> `Audio_data_test/Audios/` là **giọng người thật, đang làm việc**. Đưa vào hệ thống làm hồ sơ nhận
> dạng khi chưa biết đây là prod hay staging (Q-MYM-01) cần có người đồng ý (`D-04`).

## Tổng sau khi duyệt

| | TC |
|---|---|
| Bản trình | 129 |
| \+ UC-10 Người nói | +25 |
| \+ BVA dung lượng 500 MB | +3 |
| \+ EP số file mỗi request | +2 |
| − nhánh BVA dung lượng cũ (`⚠0`) | −0 |
| **Tổng (bản trình)** | **159** |
| \+ MM_API_156 — POST /speakers/{speakerId}/task-links (script bao phủ phát hiện) | +1 |
| \+ 16 TC từ 33 phát hiện review của Jordan (2026-08-20) | +16 |
| − 1 TC trùng (MM_API_14 cũ, gộp vào rule R4 của bảng quyết định) | −1 |
| **Tổng cuối** | **175** |

> **Kiểm tra bắt buộc trước khi đóng blueprint:** tổng dòng UC phải bằng tổng các nhánh con.
> Bản trình này lệch ở ba chỗ (UC-07 ghi 14 nhưng nhánh con cộng lại 16 · UC-04 ma trận ghi EP 16
> nhưng cây liệt kê 19 · UC-06 ghi 10 nhưng nhánh con cộng lại 8). Chính chỗ lệch ở UC-07 làm mất
> hẳn nhánh `[EG]` khi sinh TC — xem review `#1` và `#31`.

Chỗ hở còn treo: **Q1, Q2, Q3 (một phần), Q5, Q6, Q7, Q8** — Q4 đã đóng nhờ con số 500 MB.
