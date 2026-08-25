# Bề mặt API MyMeeting — dò ngày 2026-08-19

**Dấu vân tay lượt dò** (`E-02`)

| | |
|---|---|
| URL đã bắn vào | `https://mymeeting.vn/` · `https://mymeeting.vn:8443/` |
| Thời điểm | 2026-08-19, ~17:30–17:40 (giờ máy) |
| Tài khoản | `user_QC` — đăng nhập **thành công** (sau khi sửa mật khẩu), tenant "QC Tech Meeting Note" |
| Phiên bản / commit | chưa xác định được (không có endpoint version công khai) |
| Đã làm | GET các endpoint công khai · đăng nhập · xem dashboard · đọc request mà SPA tự gọi |
| **Không** làm | không tải file lên · không tạo/sửa/xoá gì · không gọi webhook · không chạy lane `security` |

> Đây là lượt **dò bề mặt**, không phải lượt test. **Không có PASS/FAIL nào ở đây.**
> Bản máy đọc: `api-map.mymeeting.json` (đã `.gitignore` theo quy ước kho).

---

## 1. Kiến trúc thật — ba lớp, không phải hai

`config.json` của SPA (công khai) cho biết chính xác cách hệ thống ghép lại:

```
  https://mymeeting.vn            SPA React            (clientUrl)
            │
            │  OAuth2 authorization_code + PKCE (S256)
            ▼
  https://mymeeting.vn:8443       API .NET / ABP       (baseUrl + authority + SignalR hub)
            │                     OpenIddict
            │  đẩy task sang · nhận webhook về
            ▼
  worker Python (ASR)             — không lộ ra ngoài, chỉ gọi ngược qua webhook
```

| Thành phần | Địa chỉ | Ghi chú |
|---|---|---|
| SPA React | `https://mymeeting.vn` | `client_id` = `STT_Server_React`. **Gọi endpoint sản phẩm qua chính origin này: `/api/v2/…`** (có proxy về 8443) |
| API + Auth + SignalR | `https://mymeeting.vn:8443` | **cùng một host cho cả ba** |
| Worker Python | không public | gọi ngược vào 3 endpoint webhook ở §4 |

**Xác thực:** OpenIddict (ABP). `authorization_code` + PKCE `S256`, scope
`openid profile email STT_Server roles offline_access`, token ở
`POST https://mymeeting.vn:8443/connect/token`.

> **Đáng chú ý cho việc test API:** máy chủ khai báo hỗ trợ cả grant `password` và
> `client_credentials`. Nếu grant `password` thật sự bật, QA lấy được token **không cần lái trình
> duyệt** — rẻ hơn rất nhiều cho lane `api`. **Chưa thử** — việc tiếp theo nên làm (§6).
> Hai grant `Impersonation` và `token-exchange` cũng bật — cần hỏi ai dùng, dùng để làm gì.

---

## 2. Hợp đồng API lấy được từ đâu

| Nguồn | Kết quả |
|---|---|
| `GET :8443/api/abp/api-definition` | ✅ **200, 716 KB, không cần đăng nhập** — đủ 471 endpoint kèm tham số, kiểu dữ liệu, cờ `allowAnonymous` |
| `GET :8443/swagger/index.html` | ✅ 200 — Swagger UI có deploy |
| `GET :8443/swagger/v1/swagger.json` | ❌ **500 Internal Server Error** — không sinh được tài liệu OpenAPI |
| `GET :8443/.well-known/openid-configuration` | ✅ 200 — cấu hình OIDC đầy đủ |

Nghĩa là **hiện không có bản OpenAPI/Swagger dùng được** (Q-MYM-24). `api-definition` lấp được chỗ
trống đó cho việc dựng case, nhưng nó là định dạng riêng của ABP — không nạp thẳng vào Postman được,
phải chuyển đổi.

---

## 3. 471 endpoint — chia theo module

| Module | Số endpoint | Là gì |
|---|---|---|
| **`app`** | **256** | **API của chính sản phẩm — phần cần test** |
| `identity` | 80 | ABP: người dùng, vai trò, đơn vị |
| `account` | 59 | ABP: đăng nhập, đăng ký, đổi mật khẩu |
| `auditLogging` | 15 | ABP: nhật ký |
| `openiddictpro` | 13 | ABP: quản lý ứng dụng OAuth |
| `languageManagement` | 13 | ABP: đa ngôn ngữ |
| `accountAdmin` · `multi-tenancy` · `settingManagement` · `featureManagement` · `permissionManagement` · `abp` | 35 | ABP khung |

### Nhóm quan trọng nhất trong `app`

| Nhóm | Endpoint tiêu biểu | Dùng cho |
|---|---|---|
| **Tải file & xử lý** | `POST api/v{version}/processing/file` · `GET .../processing/status/{taskId}` · `GET .../processing/result/{taskId}` · `.../result/{taskId}/conversation` · `.../result/{taskId}/words` | luồng bóc băng hậu kỳ |
| **Vòng đời task** | `GET .../processing/tasks` · `.../task-board` · `DELETE .../tasks/{taskId}` · `DELETE .../tasks/{taskId}/cancel` · `POST .../tasks/{taskId}/retry` · `POST .../tasks/{taskId}/rediarize-v2` | huỷ · thử lại · **dọn dữ liệu (`D-01`)** |
| **Phiên trực tuyến** | `GET/POST/PATCH/DELETE api/v{version}/sessions` · `.../{sessionId}/live-context` · `.../live-brief-overlay` · `.../full-process` · `.../audio` | **trọng tâm đợt test** |
| **Người nói** | 19 endpoint `api/v{version}/speakers/...` — `samples`, `identify`, `merge`, `auto-register`, `task-links` | hồ sơ giọng nói |
| **Biên bản & tóm tắt** | `api/v{version}/summary/tasks/{taskId}/meeting/...` — metadata · aspects · opinions · conclusions · `bien-ban.docx` · `regenerate-bien-ban` | biên bản có cấu trúc |
| **Trợ lý hỏi đáp** | `.../assistant/init` · `.../assistant/message` · `.../assistant/session` | hỏi đáp trên nội dung cuộc họp |
| **Tri thức** | `build-kb` · `build-kg` · `graphrag/build` · `knowledge-graph/data` | RAG + đồ thị tri thức |
| **Train model** | 14 endpoint `api/v{version}/finetune/...` — `settings` · `jobs` · `samples` · `scan-now` · `export` · `samples/{id}/review` | **đúng phần PO nói "sẽ train model"** |
| **Cấu hình** | `settings/streaming-phase1` · `settings/diarization-overlap` · `settings/bien-ban` · `settings/kb` · `settings/meeting-loai-cuoc-hop` · `admin/tenant-processing-config/{tenantId}` | **module "Cấu hình" trong phạm vi** |
| **Nội bộ / webhook** | `internal/processing/jobs/{failed,interrupted,started}` · `processing/webhooks/python-completion` · `summary/webhooks/meeting-note-completion` · `finetune/webhooks/convert-completion` | worker Python gọi ngược |
| **OCR** | `api/ocrs/analyze` · `api/files/scan-citizen-id-qr` · `ocr-data-types` | ⚠ có OCR trong sản phẩm — chưa ai nói tới, xem Q-MYM-17 |

---

## 4. Ba phát hiện cần hỏi dev trước khi làm gì tiếp

Cả ba đọc từ **metadata** (`allowAnonymous`), **không thử gọi** — thử gọi là chạm vào lane
`security`, mà lane đó có gate cứng và chưa được bật.

### 4.1 Ba webhook mở ẩn danh — Q-MYM-26

```
POST api/v{version}/processing/webhooks/python-completion      allowAnonymous: true
POST api/v{version}/summary/webhooks/meeting-note-completion   allowAnonymous: true
POST api/v{version}/finetune/webhooks/convert-completion       allowAnonymous: true
```

Đây là đường worker Python báo "task xong" về .NET. Ẩn danh **không tự nó là lỗi** — thường được bảo
vệ bằng chữ ký HMAC, secret trong header, hoặc chặn IP ở tầng mạng. Nhưng nếu **không có** lớp nào
trong số đó thì bất kỳ ai cũng gửi được kết quả bóc băng giả vào hệ thống.

**Đã kiểm tra 2026-08-25 (lane `security`, `decisions.md` D-23):** POST ẩn danh với `taskId` giả tới
cả 3 endpoint (đúng path `api/v2/...`, xác nhận qua `api-definition`) → **cả 3 đều 401**, không xử
lý payload giả. Không tái hiện được đường tấn công bằng request trần. Cơ chế bảo vệ chính xác vẫn
chưa rõ (401 trả về HTML thay vì JSON — nghi liên quan `BUG-MYM-002`, chưa kết luận).

### 4.2 Xuất danh sách người dùng mở ẩn danh — Q-MYM-27

```
GET api/identity/users/export-as-excel   allowAnonymous: true
GET api/identity/users/export-as-csv     allowAnonymous: true
```

Đây là endpoint của module ABP Identity. ABP **thường** để ẩn danh nhưng chặn bằng **token tải một
lần** sinh ra từ một lời gọi đã xác thực trước đó.

**Đã kiểm tra 2026-08-25 (lane `security`, `decisions.md` D-23) — XÁC NHẬN AN TOÀN:** không kèm
`token` → 400 "Token field is required". Kèm token giả → 401, thân rỗng (token có validate giá trị
thật). Không có dữ liệu người dùng thật nào bị lộ (`D-04`) ở bất kỳ lượt gọi nào. Đóng Q-MYM-27.

### 4.3 Tải file công khai — Q-MYM-28

```
GET api/files/{id}/public-download        allowAnonymous: true
GET api/app/tenant-resolution/by-identifier   allowAnonymous: true
```

Cần biết: **file ghi âm cuộc họp có nằm trong diện `public-download` không**, hay chỉ ảnh/logo. Nếu
có, thì biết `id` là tải được audio cuộc họp mà không cần đăng nhập.

---

## 5. ~~Đăng nhập không thành công~~ — đã gỡ, mật khẩu ban đầu bị sai

> **Cập nhật cùng ngày:** mật khẩu đúng có thêm ký tự cuối. Đăng nhập thành công vào `/dashboard`,
> tenant **"QC Tech Meeting Note"**. Q-MYM-23 đã đóng (`decisions.md` D-05).
>
> **Dò thêm được sau khi vào:** SPA gọi endpoint sản phẩm qua **`https://mymeeting.vn/api/v2/…`**
> (cổng 443, không phải 8443), còn thông báo gọi thẳng `:8443/api/notifications/…`. Vậy `v2` là bộ
> đang sống — bộ `api/app/…` không thấy SPA gọi lần nào. Vẫn cần dev xác nhận **hệ khách** dùng bộ
> nào (Q-MYM-25).
>
> Phần bên dưới giữ lại làm bằng chứng cho ứng viên bug #4 (`defects/BUG-LIST.md`): **đăng nhập sai
> mà không hiện thông báo lỗi nào**.

### Ghi nhận gốc lúc chưa đăng nhập được

3 lần `POST /Account/Login` với `qc@mail.com` / mật khẩu được cấp:

- cả 3 lần đều trả **HTTP 200** và **hiển thị lại trang đăng nhập**
- **không có thông báo lỗi nào** trên trang — không "sai mật khẩu", không "tài khoản bị khoá"
- không có lỗi console, không có redirect

**Đã dừng ở 3 lần** để tránh chạm ngưỡng khoá tài khoản (ABP mặc định khoá sau 5 lần sai).

Hai khả năng, chưa phân biệt được:
1. **Sai thông tin đăng nhập** — và khi đó *"đăng nhập sai mà không báo gì"* là một phát hiện riêng
   về trải nghiệm người dùng.
2. **Đúng thông tin nhưng sai tenant** — hệ thống đa tenant (`tenant-resolution` có 4 endpoint;
   dữ liệu prod có 6 tenant). Giao diện đăng nhập có sẵn CSS `tenant-box` / `tenant-select` nhưng
   **không hiện ô chọn tenant** — có thể phải vào bằng đường riêng của tenant.

→ Đã gỡ: **sai mật khẩu** (khả năng 1). Khả năng 2 (sai tenant) bị loại.

---

## 6. Làm được gì tiếp, theo thứ tự

1. ~~Gỡ Q-MYM-23~~ ✅ xong. Tiếp: lấy token qua `authorization_code`, hoặc thử grant `password` để khỏi phải lái trình duyệt mỗi lượt.
2. Chuyển `api-definition` → collection Postman + `.env.example` (chỉ placeholder, `D-04`).
3. Đối chiếu **hai thế hệ API** (Q-MYM-25) để biết bộ nào là hợp đồng thật của tích hợp.
4. Dựng ma trận `endpoint × vai trò` — cần tài khoản thứ hai (Q-MYM-06).
5. Chốt Q-MYM-26/27/28 với dev **trước khi** đụng tới lane `security`.

---

## 7. Luồng thật quan sát được (lượt dò 2026-08-19, chỉ đọc)

Đăng nhập bằng `user_QC`, đi qua các màn trong phạm vi, đọc request SPA tự gọi rồi bắn lại bằng
token của chính phiên đó. **Không tải file, không tạo phiên, không sửa, không xoá.**

### 7.1 Màn "Danh sách Bóc băng" (`/tasks`)

```
GET /api/v2/processing/tasks?skipCount=0&maxResultCount=20
  -> {stats:{total,completed,running,failed,awaiting}, totalCount, items:[{
        task_id, status, progress, current_step,
        created_at, started_at, completed_at,   ← epoch giây, KHÔNG phải ISO
        error_message, meeting_title }]}

GET /api/v2/processing/task-board?queueSkip=0&runningSkip=0&doneSkip=0&lanePageSize=10
  -> {scope:"tenant", lanes:{queue:{total_count,items}, running:{…}, done:{…}}, tenant_options:[…]}
```

`task-board` có `scope` và `tenant_options` → bảng công việc **xem được theo tenant**, tức có khái
niệm xem chéo tenant cho vai trò đủ quyền. Đáng test khi có tài khoản thứ hai (Q-MYM-06).

### 7.2 Màn "Chi tiết bóc băng" — luồng gọi theo thứ tự

```
GET /api/v2/processing/status/{taskId}
  -> {task_id, file_id, status, progress, current_step, created_at, started_at, completed_at,
      error_message, meeting_title, source_session_id,
      step_progress:{preprocessing, enhancement, transcription, diarization, speaker_identification},
      conversation_derivatives_pipeline,
      post_summary_pipeline:{state, phase, chunk_done, chunk_total, started_at, finished_at, error}}

GET /api/v2/processing/result/{taskId}                 ← trả TOÀN BỘ, nặng
  -> {transcription:{text, summary, language:"vi", segments[…]},
      diarization:{segments[…], speakers:["SPEAKER_03", …]},
      speaker_identification:[{detected_speaker_id, identified_speaker_id, identified_speaker_name,
                               similarity_score, threshold_met}],
      conversation:[{speaker, start, end, text, words[…], word_count, confidence,
                     transcription_segment_index}],
      statistics:{<SPEAKER_xx>:{speaker_id, total_words, total_duration, segments_count, …}}}

GET /api/v2/processing/result/{taskId}/conversation    ← bản phân trang, nhẹ
  -> {task_id, total_count, skip, take, items:[{segment_index, speaker, start, end, text,
                                                word_count, confidence}]}

GET /api/v2/summary/tasks/{taskId}/meeting/metadata
  -> {mode:"audio_only", loai, ky_hop, nhiem_ky, ten_cuoc_hop, so_bien_ban, ngay_hop[],
      gio_bat_dau, gio_ket_thuc, dia_diem, chu_tri, thu_ky, thanh_phan_tham_du,
      thanh_phan_vang, dai_bieu_moi, bao_chi}

GET /api/v2/summary/tasks/{taskId}/meeting/full
  -> {metadata:{…}, agenda_items:[{id, stt, tieu_de, chu_tri_noi_dung, ngay_thao_luan, source:"auto"}],
      documents:[], content:{<agendaItemId>:{opinions:[…], conclusion:{…}}}}

GET /api/v2/summary/tasks/{taskId}/structured-brief
  -> {y_chinh:[{tieu_de, mo_ta, nguoi_phat_bieu}], quyet_dinh:[…],
      nguoi_phat_bieu:[{ten, chuc_danh, tom_tat}], generated_at, template_id, task_id, cached}

GET /api/v2/summary/tasks/{taskId}/knowledge-status
  -> {has_aspects, is_stale, kb_stale, kg_stale, total_aspects, total_documents,
      documents_processing, has_graph, is_graph_stale, total_entities, total_relationships,
      total_communities, graph_built_at, kb_built_at, kg_built_at}
```

**Ba chỗ đáng viết case ngay khi có ngưỡng:**
- `speaker_identification[].threshold_met` + `similarity_score` — **ngưỡng nhận dạng người nói lộ
  ra ở API**. Case: đổi ngưỡng ở cấu hình rồi xem `threshold_met` có đổi theo không.
- `post_summary_pipeline.{state, chunk_done, chunk_total}` — **máy trạng thái thứ ba**, riêng cho
  phần tóm tắt, độc lập với `DispatchStatus`/`RunStatus` ở §4.1 của README.
- `transcription.summary` trả **chuỗi rỗng** dù task đã `completed` — phần tóm tắt nằm ở
  `structured-brief`, không nằm ở đây. Dễ đọc nhầm trường rồi báo "AI không tóm tắt".

> `identified_speaker_name` chứa **tên người thật**. Mọi file kết quả phải thay bằng alias (`D-04`).

### 7.3 Quyền của `user_QC` — trả lời được phần lớn Q-MYM-06

`GET :8443/api/permissions/user-permissions` → **62 quyền**. Tài khoản này là **quản trị tenant**
(có cả `AbpIdentity.Users.Create/Delete/ManagePermissions`). Nhóm quyền của sản phẩm:

```
STTBusiness.TranscriptionJobs                STTBusiness.Settings
STTBusiness.TranscriptionJobs.Create         STTBusiness.Settings.Manage
STTBusiness.TranscriptionJobs.Delete         STTBusiness.Settings.Speakers
STTBusiness.Processing                       STTBusiness.Settings.Layout
STTBusiness.Processing.FileUpload            STTBusiness.Settings.Templates
STTBusiness.Processing.BocBang               STTBusiness.Settings.BienBan
STTBusiness.Processing.TaskStatus            STTBusiness.Settings.MeetingLoai
STTBusiness.Processing.TaskBoard.Tenant      STTBusiness.Settings.Maintenance
STTBusiness.Processing.MeetingNoteFromChatlog
STTBusiness.Processing.LiveSession
```

**Không có** quyền cho `finetune/*` và `admin/*` — khớp với việc các endpoint đó trả `403`.
Đây là danh sách quyền để dựng **ma trận `endpoint × quyền`**; còn thiếu tài khoản **ít quyền hơn**
để chứng minh chiều ngược lại (Q-MYM-06).

### 7.4 Chưa dò được: luồng phiên trực tuyến

`GET /api/v2/sessions` trả `{sessions:[], total:0}` — tenant này **chưa có phiên nào**. Luồng trực
tuyến chạy qua **SignalR** (`config.json` khai báo hub ở `:8443`) và chỉ quan sát được khi **tạo một
phiên thật** — tức tạo dữ liệu, nằm ngoài phạm vi lượt dò này.

→ Cần một lượt riêng, sau khi có câu trả lời Q-MYM-02 (được mutate không). Đây là **trọng tâm đợt
test** nhưng hiện là phần **trắng thông tin** lớn nhất.

---

## 8. 🔴 Cổng 443 nuốt lỗi thành `200 OK` — phát hiện nặng nhất lượt này

Cùng một đường dẫn, hai cổng, hai kết quả khác hẳn:

| Đường dẫn | `:8443` (backend) | `mymeeting.vn` (cổng 443, đường SPA đi) |
|---|---|---|
| `/api/v2/settings/streaming-phase1` | **403** | **200 + HTML** |
| `/api/v2/settings/diarization-overlap` | **403** | **200 + HTML** |
| `/api/v2/settings/kb` | **403** | **200 + HTML** |
| `/api/v2/admin/processing-metrics` | **403** | **200 + HTML** |
| `/api/v2/finetune/settings` · `/finetune/jobs` | **403** | **200 + HTML** |
| `/api/v2/khong-ton-tai-abc` (bịa ra) | **404** | **200 + HTML** |
| `/api/v2/templates` (đối chứng, có quyền) | **200 JSON** | **200 JSON** |
| `/api/v2/processing/status/000…000` (đối chứng, id không có) | **404 JSON** | **404 JSON** |

**Đọc ra:** cổng 443 chỉ chuyển tiếp một **danh sách tiền tố** sang backend. Đường dẫn ngoài danh
sách đó **rơi vào SPA** và trả về `200` kèm `index.html`.

**Vì sao nghiêm trọng với chính đợt test này:**
1. Hệ khách gọi nhầm đường dẫn, hoặc gọi đúng nhưng **không đủ quyền**, đều nhận `200 OK`. Client nào
   kiểm `if (status === 200)` sẽ coi **từ chối quyền là thành công**.
2. Mất luôn khả năng phân biệt ba tình huống khác hẳn nhau: *chưa định tuyến* · *không có quyền* ·
   *không tồn tại*. Backend phân biệt đúng cả ba, proxy xoá sạch.
3. Với bộ test của chính mình: đây đúng là bẫy `E-01` — case assert `200` sẽ **PASS trên một endpoint
   không hề tồn tại**. Mọi case API của dự án này bắt buộc phải assert **`Content-Type: application/json`**
   (hoặc một trường trong body), **không được** chỉ assert mã trạng thái.

Ghi thành ứng viên bug #8 trong `defects/BUG-LIST.md`. **Chưa log** — chờ cổng QA (`H-02`).

---

## 9. Hợp đồng tích hợp chính thức — Swagger dev cấp 2026-08-20

Dev gửi link Swagger + access key + một tài khoản thứ hai. **Đây là thứ Q-MYM-03 chờ từ đầu.**

### 9.1 Lấy được bằng cách nào

Swagger giờ **có trang cổng chắn**, nhập access key mới vào được (hôm 2026-08-19 chưa có, và
`swagger/v1/swagger.json` khi đó trả **500** — hệ đã đổi giữa hai ngày, xem §9.5):

```bash
curl -sk -c cj.txt "https://mymeeting.vn:8443/swagger/index.html?access_key=<KEY>"
curl -sk -b cj.txt "https://mymeeting.vn:8443/swagger/v1/swagger.json" -o swagger.json
```

Access key nằm ở `account.md` (đã `.gitignore`). Bản spec đã tải về:
[`docs/swagger-v2-tich-hop.json`](docs/swagger-v2-tich-hop.json) — commit được, **không chứa key**.

### 9.2 Spec này là gì

> **`API STT — Tích hợp (/api/v2)`** · `openapi 3.0.4` · version `v2`
> *"REST cho đối tác tích hợp: (1) phiên live — truy vấn/tạo, (2) task bóc băng — truy vấn/tạo,
> (3) cấu hình — settings/mẫu/người nói."*

**29 path · 40 operation** — tức **chỉ ~8% của 471 endpoint** ở §3. Đây là **bề mặt dành cho đối
tác**, không phải toàn bộ API nội bộ. Chốt luôn hai câu hỏi cũ:

| Câu hỏi | Trả lời |
|---|---|
| Q-MYM-03 · API nào là API tích hợp | **`/api/v2`**, lớp .NET/ABP. Lớp Python ASR trong `FAQ.docx` là chuyện nội bộ, đối tác không chạm |
| Q-MYM-25 · hai thế hệ đường dẫn | **`api/v2` là hợp đồng**. `api/app/…` **không có trong spec đối tác** |

**Xác thực** (khai ở cấp toàn spec, mọi path như nhau):
- `oauth2` — authorizationCode, scope **`STT_Server` = "API STT (đối tác)"**
- `Bearer` — JWT, mô tả ghi rõ *"user Bearer hoặc **machine token client_credentials**"*
  → **đây là đường hệ khách sẽ dùng**. Chưa ai cấp `client_id`/`secret` cho máy — Q-MYM-31.

### 9.3 Trái tim của tích hợp: `POST /api/v2/sessions`

```
POST /api/v2/sessions        "Tạo phiên họp (idempotent theo external_meeting_id)"
{
  "name":                  string?,
  "description":           string?,
  "external_meeting_id":   string?,   ← KHOÁ ÁNH XẠ giữa hai hệ
  "participants":          [{ "name": string?, "title": string?, "role": string? }],
  "content_list":          [string],  ← nội dung / chương trình họp
  "expected_start_time":   date-time?,
  "expected_end_time":     date-time?
}
```

Trả về `SessionDto`, trong đó đáng chú ý:
`id` · `status` · `is_active` · `is_recording` · `host_client_id` · `actual_start_time/end_time` ·
`total_transcriptions` · `total_duration` · `speaker_identification_threshold` ·
**`full_pipeline_task_ids[]`** ← nối phiên live sang task bóc băng · `audio_download_url` ·
`live_brief_auto_dismiss_seconds` / `live_brief_extract_notes` / `live_brief_extract_tasks`.

**Đọc ra ba điều lớn:**
1. **`external_meeting_id` là khoá ánh xạ** — hệ khách truyền id cuộc họp của họ, MyMeeting tạo phiên
   **idempotent** theo id đó. Trả lời phần lớn Q-MYM-13.
2. **`participants[]` là đường danh sách người dự đi vào** — có `name`/`title`/`role`. Đây là nguồn
   để gọi đúng tên người nói. Liên quan Q-MYM-12/19.
3. **`full_pipeline_task_ids[]`** trả lời một nửa Q-MYM-14: kết thúc phiên thì sinh ra task bóc băng,
   và id task nằm ngay trong phiên.

### 9.4 🔴 Ba lỗ hổng của chính bản hợp đồng này

Đây **không phải lỗi sản phẩm** — là thiếu sót của tài liệu hợp đồng, mà với API dành cho đối tác
thì hậu quả ngang nhau: bên kia không biết phải xử lý gì khi có chuyện.

| # | Thiếu gì | Đo được | Hậu quả |
|---|---|---|---|
| 1 | **Không có mã lỗi nào được tài liệu hoá** | **40/40 operation chỉ khai `200`**. Không `400`, `401`, `403`, `404`, `409`, `422`, `429` | Đối tác không biết gọi sai thì nhận gì. Cộng với chuyện cổng 443 trả `200`+HTML (§8) thì thành: **không có cách nào phân biệt thành công với thất bại theo tài liệu** |
| 2 | **Không có ràng buộc dữ liệu nào** | `maxLength` 0 · `minLength` 0 · `enum` 0 · `pattern` 0 trên toàn spec (chỉ 2 chỗ `min/max`, là phân trang) | Không biết `priority` nhận giá trị gì, `language` nhận mã nào, tên dài bao nhiêu thì bị chặn → **không viết được case biên** (Q-MYM-08) |
| 3 | **Không trường nào đánh dấu bắt buộc** | `POST /processing/file` — kể cả `file` cũng **không** `required` | Gửi thiếu `file` thì sao? Gửi phiên không có `external_meeting_id` thì idempotent theo gì? |

Ngoài ra, bề mặt đối tác **không có**: xoá/huỷ/chạy lại task · biên bản & tóm tắt
(`summary/tasks/…`) · webhook. Nghĩa là theo tài liệu, đối tác **không có đường dọn dữ liệu mình
tạo ra** — chạm thẳng `D-01`/`D-02`, xem Q-MYM-16.

### 9.5 Hệ đã đổi giữa hai ngày — phải nhớ khi đọc lại số cũ (`E-02`)

| | 2026-08-19 | 2026-08-20 |
|---|---|---|
| `:8443/swagger/index.html` | `200`, Swagger UI mở tự do | `401` → trang cổng hỏi access key |
| `:8443/swagger/v1/swagger.json` | **`500`** | `200` sau khi qua cổng |

Tức bản Swagger hỏng hôm qua **đã được sửa và bọc thêm cổng**. Q-MYM-24 đóng.

> **Chưa kiểm lại được** ứng viên bug #8 (cổng 443 nuốt lỗi thành `200`+HTML): lượt đo hôm qua chạy
> **có token**, hôm nay chưa lấy được token nên **không so được** (`E-04` — đổi điều kiện thì không
> so). Phải chạy lại thư mục `07 · Đối chứng hai cổng` trong Postman sau khi có token.

### 9.6 Grant `password` — đã thử, KHÔNG dùng được

```
POST /connect/token  grant_type=password  client_id=STT_Server_React
→ {"error":"unauthorized_client",
   "error_description":"This client application is not allowed to use the specified grant type."}
```

`.well-known/openid-configuration` khai `password` trong `grant_types_supported`, nhưng đó là danh
sách **của máy chủ**, không phải của từng client. **Bài học chung:** discovery nói máy chủ *hỗ trợ*,
không nói client *được phép*.

→ Lấy token bằng **authorization_code + PKCE**, đúng như dev hướng dẫn. Tham số đã cấu hình sẵn
trong collection Postman (`00 · Xác thực`).
