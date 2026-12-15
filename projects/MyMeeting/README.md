# MyMeeting — Bóc băng cuộc họp (Meeting Notes / ASR)

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> **Hiện trạng cập nhật tới 2026-11-04.** Đã hoàn tất đóng gói hồ sơ kỹ thuật Gói thầu 08
> (`Giai phap ky thuat Goi thau 08.docx` và `Danh_sách_chờ_duyệt_ảnh_chụp_màn_hình.docx`) với ảnh chụp UI thật (mốc 28/10).
> **Không có đợt chạy test mới sau 28/10.** UI chỉnh sửa biên bản vẫn chưa sẵn sàng test (Q-MYM-45).
>
> Nghiệp vụ dưới đây rút từ **tài liệu và hệ thống thật**. Thấy hệ thống chạy khác mô tả thì **hệ thống là căn cứ để viết
> test**, còn chênh lệch đó phải thành câu hỏi gửi khách; đừng lặng lẽ sửa README theo hệ thống.
>
> Riêng dự án này có một nguồn thứ hai đáng tin hơn tài liệu tiếp thị: **dữ liệu chạy thật trên
> prod ngày 2026-07-10** (`docs/.../Dữ liệu phân tích/`). Chỗ nào tài liệu và dữ liệu lệch nhau,
> §12 ghi rõ.

---

## 1. Hệ thống này làm gì

Biến **file ghi âm cuộc họp** thành **văn bản có tên người nói và dấu thời gian**, rồi để AI đọc
văn bản đó và viết ra **biên bản có cấu trúc**: chủ đề chính, quyết định, nhiệm vụ được giao kèm
người phụ trách, vấn đề còn treo.

Hai chế độ dùng:
- **Bóc băng hậu kỳ** — tải file ghi âm lên, hệ thống xử lý xong thì trả transcript + tóm tắt.
- **Phiên họp trực tuyến** — thu âm và bóc băng **ngay trong lúc họp** qua WebSocket; kết thúc
  phiên thì bóc băng lại toàn bộ phiên đó.

Ngoài ra có phần **cấu hình** cho việc bóc băng (⚠ CHƯA CÓ chi tiết — Q-MYM-15).

**Phạm vi đợt test này (theo PO, 2026-08-19; thu hẹp bởi dev 2026-08-24, `decisions.md` D-12):**
không phải test toàn bộ MyMeeting, mà test **việc nhúng phần *phiên họp trực tuyến*, *chi tiết bóc
băng* và *cấu hình* của MyMeeting vào hệ thống Họp không giấy của khách** — cụ thể là ba mảnh:
**phiên live (diễn biến cuộc họp)** + **chi tiết bóc băng** + **danh sách kết quả bóc băng**.

> Khách đã yêu cầu thêm **UI chỉnh sửa biên bản cuộc họp** — dev đang xử lý, **chưa sẵn sàng test**,
> chưa tính vào phạm vi đợt này (Q-MYM-45).

> ⚠ **Hệ Họp không giấy của khách là hệ của bên thứ ba, do đơn vị khác phát triển.** Nó **không
> phải** dự án [`projects/HKG`](../HKG/README.md) (eCabinet) trong kho này — hai thứ trùng tên gọi
> nghiệp vụ nhưng không liên quan nhau. **Không được lấy tài liệu, vai trò, hay vòng đời phiên họp
> của `projects/HKG` áp sang đây** (`K-01`): làm vậy là dựng cả bộ test case trên một hệ khác.
> Toàn bộ hiểu biết về hệ khách phải đến từ tài liệu tích hợp của chính họ — hiện **chưa có**
> (Q-MYM-04, Q-MYM-05).

Kế hoạch: **test tích hợp hai bên trước** → sau đó bên phát triển train lại model AI → **model xong
mới test lại chất lượng AI**. Chất lượng AI hiện tại được PO đánh giá là "khá ổn".

**Nguồn:** `FAQ Phần mềm Meeting Notes.docx` · `Hệ thống ASR - Vietnamese.pdf` (tài liệu kiến trúc) ·
`He-Thong-Meeting-Notes-...pdf` (tài liệu giới thiệu) · lời PO ngày 2026-08-19.

---

## 2. Vai trò

Tài liệu **không có mục phân vai trò**. Những gì suy ra được từ schema CSDL (`TenantId`, `UserId`
trong `SttAudioProcessingSubmissions`) là hệ thống **đa tenant, mỗi task thuộc về một người dùng
trong một tenant** — nhưng không nói ai được xem/sửa/xoá task của ai.

| Vai trò | Là ai ngoài đời | Làm được gì | Tài khoản test |
|---|---|---|---|
| **Quản trị tenant** | người quản lý cả tenant | **62 quyền**, gồm `AbpIdentity.Users.Create/Delete/ManagePermissions` và **18 quyền `STTBusiness.*`** (xem [`docs/API-MAP.md` §7.3](docs/API-MAP.md)) | ✓ `user_QC` — chính là tài khoản đang có |
| Người dùng thường (ít quyền hơn) | — | **KHÔNG TỒN TẠI** trong MyMeeting — QA xác nhận 2026-08-25 (`decisions.md` D-26): sản phẩm không có vai trò nào thấp quyền hơn Quản trị tenant, không phải thiếu tài khoản tạm thời | N/A — không có vai trò này để cấp tài khoản |
| Người dùng tenant khác | dùng để kiểm truy cập chéo (IDOR) | không được thấy task của tenant khác — **đã xác nhận đúng**, 6/7 TC chéo tenant PASS (D-25) | ✓ `user_DEV` — tenant khác `user_QC` |
| Vai trò phía hệ khách | ⚠ hệ thật CHƯA CÓ tài liệu — Q-MYM-05. Trên bản **mock**: `admin`, `staff` — quyền cụ thể mỗi vai trò chưa dò | ⚠ hệ thật CHƯA CÓ — Q-MYM-05 | `hkg_admin`, `hkg_staff` (mock, `account.md`) |

> Đợt này test **tích hợp**, nên thiếu tài khoản ở **một trong hai bên** là chặn cả đợt, không phải
> chặn một nửa.

**Nguồn:** `20260710_task_status_view.sql` (schema) — không có tài liệu phân quyền nào trong `docs/`.

---

## 3. Module trong phạm vi

| Module | Chức năng chính | Trong phạm vi đợt này | Nguồn |
|---|---|---|---|
| **Phiên họp trực tuyến** | thu âm + bóc băng thời gian thực qua WebSocket, kết thúc thì bóc băng cả phiên | ✓ **trọng tâm** | PO · kiến trúc §Luồng 2 |
| **Chi tiết bóc băng** | màn xem transcript: đoạn hội thoại, tên người nói, dấu thời gian, sửa tay | ✓ **trọng tâm** | PO · kiến trúc §Luồng 1 |
| **Cấu hình** | cấu hình liên quan bóc băng | ✓ **trọng tâm** — nội dung cụ thể ⚠ Q-MYM-15 | PO |
| **API tích hợp** | 471 endpoint, trong đó 256 của sản phẩm — xem [`docs/API-MAP.md`](docs/API-MAP.md). ⚠ tồn tại **hai thế hệ đường dẫn song song** (`api/app/…` và `api/v{version}/…`), chưa rõ bộ nào là hợp đồng — Q-MYM-25 | ✓ — đây là thứ QA bắn vào | `api/abp/api-definition` (dò 2026-08-19) |
| Bóc băng file hậu kỳ | upload file → transcript → tóm tắt | ✓ gián tiếp (là đường xử lý chung) | FAQ |
| Tóm tắt AI / mẫu biên bản | sinh biên bản có cấu trúc theo template | ⚠ CHƯA CÓ — Q-MYM-17 | `Quy trình tạo báo cáo.pdf` |
| Hồ sơ giọng nói (speaker profile) | đăng ký mẫu giọng 2–3 phút để gọi đúng tên người nói | ⚠ CHƯA CÓ — Q-MYM-17 | FAQ §Nhận dạng người nói |
| Chế độ chẩn đoán (`diagnostic=true`) | ghi số liệu hiệu năng từng bước | ⚠ CHƯA CÓ — Q-MYM-17 | FAQ §Chế độ chẩn đoán |

**Không có file «danh sách chức năng» nào trong `docs/`** — bảng trên dựng từ tài liệu mô tả. Nếu
tồn tại một bản danh sách chức năng chính thức thì nó là căn cứ, không phải bảng này (Q-MYM-17).

---

## 4. Luồng nghiệp vụ chính

### 4.1 Vòng đời một task bóc băng — **hai máy trạng thái, không phải một**

Đây là điểm dễ hiểu sai nhất của hệ thống. Bên .NET (lớp MyMeeting) giữ một trạng thái, worker
Python (lớp ASR) giữ một trạng thái khác, và **trạng thái hiện lên UI là thứ suy ra từ cả hai**.

```
  [Người dùng tải file lên]
            │
            ▼
  ┌─────────────────────────────┐        gửi task sang worker
  │ Bản ghi Submission (.NET)   │ ─────────────────────────────►  ┌──────────────────┐
  │ DispatchStatus:             │                                  │ Worker Python    │
  │  0 Pending → 3 Dispatching  │                                  │ RunStatus:       │
  │  → 4 Queued → 1 Sent        │  ◄─── kết quả / lỗi ───────────  │  0 Pending       │
  │  → 2 Failed                 │                                  │  → 1 Running     │
  └─────────────────────────────┘                                  │  → 2 Completed   │
            │                                                      │  → 3 Failed      │
            ▼                                                      │  → 4 Cancelled   │
     UiStatus = hàm suy ra từ (DispatchStatus, RunStatus,           └──────────────────┘
                PythonFileId có đuôi "_queued" hay không,
                chuỗi trong CompletionTaskStatusJson)
            │
            ├─► completed · running · pending · cancelled · failed
            └─► **unknown**  ⚠ tài liệu không nói UI hiển thị gì — Q-MYM-13
```

| Trường | Giá trị | Ghi chú |
|---|---|---|
| `DispatchStatus` | `0` Pending · `1` Sent · `2` Failed · `3` Dispatching · `4` Queued | phía .NET |
| `RunStatus` | `0` Pending · `1` Running · `2` Completed · `3` Failed · `4` Cancelled | phía Python |
| `UiStatus` | suy ra, có nhánh `unknown` | **không lưu, tính lúc đọc** |

**Ba chỗ mong manh, đáng test nhất trong luồng này** (đọc từ chính câu `CASE` của view):
1. Suy trạng thái dựa vào **hậu tố chuỗi** `PythonFileId LIKE '%_queued'` — đổi cách đặt tên là sai
   trạng thái, không ai báo lỗi.
2. Suy trạng thái bằng cách **dò chuỗi trong JSON**: khớp cả `"status":"running"` lẫn
   `"status": "running"` (khác nhau đúng một dấu cách) — tức là đã từng gặp cả hai dạng.
3. Có nhánh `ELSE 'unknown'` — nghĩa là **tồn tại tổ hợp không phân loại được**.

**Nguồn:** `20260710_task_status_view.sql` — đây là view thật đang dùng để đọc trạng thái trên prod.

### 4.2 Pipeline xử lý audio — 6 bước

```
 file audio ──► [1] Tăng cường ──► [2] Phân tách    ──► [3] Phân đoạn ──►
                Demucs +              người nói           theo VAD
                DeepFilterNet         PyAnnote/NeMo       (Silero)
                (tuỳ chọn)
            ──► [4] Chuyển đổi ──► [5] Nhận dạng    ──► [6] Hiệu chỉnh ──► transcript
                từng đoạn            người nói            tiếng Việt
                Faster-Whisper       khớp embedding       vietnamese-post-ars
                / PhoWhisper         với hồ sơ giọng      (từng khối 200 từ)
```

**Vì sao tester cần biết 6 bước này:** khi kết quả sai, **sai ở bước nào là thông tin đắt nhất**.
Sai tên người nói (bước 2/5) khác hẳn sai chữ (bước 4), và khác hẳn sai dấu (bước 6). Báo cáo chỉ
ghi "transcript sai" thì dev không lần ra được.

**Nguồn:** `Hệ thống ASR - Vietnamese.pdf` §Luồng Chính 1.

### 4.3 Bóc băng thời gian thực — 2 giai đoạn, 1 client được nói

```
  Client ──WebSocket──► phiên (session)
     │                     │
     │  đoạn audio         ├── Giai đoạn 1: Wav2Vec2 không LM, đoạn 1–2 giây → kết quả TẠM, độ trễ thấp
     │  mono 16kHz         └── Giai đoạn 2: Faster-Whisper / Wav2Vec2 + LM, kích hoạt khi IM LẶNG (2 giây)
     │                          → kết quả CUỐI, **thay thế** văn bản tạm
     ▼
  Nhiều client cùng vào một phiên:
     · đúng **1 client** được stream audio (audio-active-client)
     · các client còn lại ở **chế độ quan sát** — chỉ xem
```

**Điểm chưa rõ, đã ghi thành câu hỏi:** client đang stream mà rớt mạng thì phiên đi về đâu, ai được
giành quyền stream tiếp, và khi kết thúc phiên thì hệ thống bóc băng lại **từ nguồn nào** (file ghi
âm cả phiên, hay ghép các đoạn đã stream). ⚠ CHƯA CÓ — Q-MYM-14

**Nguồn:** `Hệ thống ASR - Vietnamese.pdf` §Luồng Chính 2, §Hỗ trợ Đa client.

### 4.4 Sinh biên bản tóm tắt — chia rồi gộp

```
 transcript đầy đủ ──► chia thành Segment ──► tóm tắt TỪNG segment ──► gộp thành báo cáo
                       theo: chủ đề ·           (Qwen3:8B)              cuối cùng
                       mỗi 30–45 phút ·
                       đổi người nói ·
                       không cắt giữa câu
```

Đánh đổi được tài liệu ghi thẳng: **chất lượng cao hơn nhưng tốn thời gian hơn**, và có giới hạn
phần cứng GPU.

**Nguồn:** `Hệ thống ASR - Quy trình tạo báo cáo.pdf` — ⚠ file này là **ảnh chụp bị cắt mất lề
phải**, đọc được khoảng 70%; đã xin bản gốc — Q-MYM-21.

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa | Hay bị nhầm với |
|---|---|---|
| **Phân tách người nói** (diarization) | tách audio thành các đoạn "ai nói lúc nào", chưa biết là ai | **nhận dạng người nói** — bước gán TÊN thật, cần hồ sơ giọng nói |
| **Hồ sơ giọng nói** (voice profile) | mẫu ghi âm 2–3 phút của một người, để hệ thống gọi đúng tên | tài khoản người dùng — không liên quan |
| **`Người nói_01`** | nhãn mặc định khi **không** khớp được hồ sơ nào | tên người thật |
| **VAD** | phát hiện có tiếng nói hay không, dùng để cắt đoạn và bỏ khoảng lặng | khử nhiễu — việc khác |
| **Realtime factor** | thời gian xử lý ÷ thời lượng audio. `0.3` = audio 1 giờ xử lý 18 phút | tốc độ mạng, thời gian chờ hàng đợi |
| **`DispatchStatus`** | .NET đã đẩy task sang worker Python chưa | **`RunStatus`** — worker chạy tới đâu. Hai thứ khác nhau, xem §4.1 |
| **`CompletionAssignmentRate`** | tỉ lệ đoạn được gán cho một người nói (prod: ~0,99) | độ chính xác chữ — **không phải** thước đo chất lượng văn bản |
| **Task interrupted by application restart** | worker bị khởi động lại giữa chừng, task chết | lỗi file hỏng — không phải lỗi của file |

---

## 6. Môi trường

| | |
|---|---|
| **BASE_URL (giao diện)** | `https://mymeeting.vn` — SPA React, `client_id` `STT_Server_React` |
| **BASE_URL (API + Auth + SignalR)** | `https://mymeeting.vn:8443` — .NET/ABP + OpenIddict. **Cùng một host cho cả ba**. Đây là cổng QA tự test trực tiếp API; **hệ khách (Ecabinet) sẽ gọi vào qua cổng 443** (`decisions.md` D-15, 2026-08-25 — đóng phần chặn của Q-MYM-30) |
| **Cấp môi trường** | **staging** — chốt 2026-08-20 (`decisions.md` D-09) |
| **Xác thực** | OAuth2 `authorization_code` + PKCE (S256); token: `POST :8443/connect/token`. Máy chủ khai báo hỗ trợ cả grant `password` → có thể lấy token không cần trình duyệt (chưa thử) |
| **Hợp đồng API** | **Swagger đối tác** (dev cấp 2026-08-20): [`docs/swagger-v2-tich-hop.json`](docs/swagger-v2-tich-hop.json) — 29 path / 40 operation, đây là bề mặt hệ khách gọi (`decisions.md` D-07). Toàn bộ API nội bộ 471 endpoint: `GET :8443/api/abp/api-definition`, không cần đăng nhập. Xem [`docs/API-MAP.md`](docs/API-MAP.md) §9 |
| **Hệ khác cùng tồn tại** | Không có staging riêng — `mymeeting.vn` vừa là nơi QA test vừa là môi trường mock tích hợp trỏ vào (`decisions.md` D-09 đóng Q-MYM-01, 2026-08-20). Bản nhúng cho khách: xem dòng "Hệ phía đối tác" ngay dưới |
| **Hệ phía đối tác** | Họp không giấy **của khách**, tên **"Ecabinet"** (`decisions.md` D-15, 2026-08-25) — bên thứ ba, đơn vị khác phát triển. **Không phải** [`projects/HKG`](../HKG/README.md) dù trùng tên — đã xác nhận trực tiếp với QA, hai hệ khác nhau, đừng suy diễn chéo. Yêu cầu chính của khách: Phiên Live + xem lại diễn biến phiên họp; khách chưa có yêu cầu bằng văn bản. Tên đơn vị phát triển thật · URL thật · môi trường thử thật: ⚠ CHƯA CÓ — Q-MYM-05 (phần lõi vẫn treo). **Có bản MOCK để test** (`decisions.md` D-12, 2026-08-24): `https://integration-sandbox.ddns.net/`, do chính đội dev tự dựng — **không phải hệ thật**, chưa xác nhận khớp hệ thật |
| Tài khoản | `account.md` (đã `.gitignore`, **không commit**) — dùng alias `user_QC` trong mọi file kết quả. Đăng nhập được từ 2026-08-19, tenant **"QC Tech Meeting Note"** (`decisions.md` D-05) |
| **Được mutate dữ liệu** | **CÓ** — vẫn phải dọn ngay sau từng case (`D-01`) |
| **Có dữ liệu thật của người dùng** | Không phải dữ liệu khách (staging), **nhưng có giọng và tên thật của team** — `D-04` vẫn áp dụng |

> ⛔ **Dữ liệu thật.** File `docs/.../Dữ liệu phân tích/20260710_Results.csv` là **kết xuất từ
> prod**: 51 task của **6 tenant** và **6 người dùng** khác nhau, kèm tên cuộc họp thật của khách
> ("HỘI NGHỊ BAN CHỈ ĐẠO TỈNH", tên doanh nghiệp, tên file ghi âm). Trước khi có câu trả lời cho
> Q-MYM-01/Q-MYM-02, mặc định coi `mymeeting.vn` là **hệ có dữ liệu thật**:
> **không** chạy lane `security`, **không** chạy case tải nặng, **không** đụng dữ liệu không phải
> của mình, và dùng alias trong mọi file kết quả (`D-04`).

---

## 7. Fixture giữ lâu (`D-01`)

| Fixture | Giữ vì | Ai chịu trách nhiệm | Cờ dọn |
|---|---|---|---|
| `Audio_data_test/Audios/` — 7 file `.mp3`, 738 MB | bộ audio đầu vào để chạy lặp lại được | ⚠ CHƯA CÓ — Q-MYM-16 | ⚠ CHƯA CÓ — Q-MYM-16 |

> Đây **chưa phải fixture hợp lệ** theo `D-01`: thiếu tiền tố nhận diện, thiếu người chịu trách
> nhiệm, thiếu cờ dọn, và **chưa rõ có được phép dùng/lưu hay không** vì là ghi âm họp thật.
> Chốt xong Q-MYM-16 mới điền đủ bảng này.
>
> Dữ liệu **do QA tạo ra trên hệ thống** (task, transcript, file đã tải lên) thì **không** phải
> fixture — phải dọn ngay sau từng case, và cần biết API xoá (Q-MYM-16).

---

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/README.md` | câu hỏi chưa ai chốt — số đếm nằm ở dòng đầu file, **đọc trực tiếp**, đừng chép số ra chỗ khác (dễ lệch, đã từng lệch) |
| `docs/swagger-v2-tich-hop.json` | **hợp đồng tích hợp chính thức** — Swagger dev cấp 2026-08-20 |
| `docs/API-MAP.md` | bề mặt API dò được ngày 2026-08-19 — kiến trúc 3 lớp, 471 endpoint, 3 điểm cần hỏi dev |
| `automation/postman/` | bộ Postman 42 request — có guard `E-01` và bộ đối chứng hai cổng |
| `testcases/api-v2/` | **175 test case** cho bề mặt đối tác `/api/v2` + blueprint + charter + coverage + sổ câu hỏi + báo cáo review |
| `Giai phap ky thuat Goi thau 08.docx` | Hồ sơ giải pháp kỹ thuật Gói thầu 08 (đã nhúng ảnh chụp giao diện hệ thống thực tế) |
| `Danh_sách_chờ_duyệt_ảnh_chụp_màn_hình.docx` | Danh mục ảnh chụp màn hình chờ duyệt |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — chỉ chứa lỗi hiện còn |
| `docs/` | tài liệu khách gửi (7 file) + dữ liệu phân tích prod |
| `Audio_data_test/` | audio đầu vào để chạy test — xem cảnh báo §7 |

Tài liệu nguồn, xếp theo mức tin cậy để viết test:

| Tài liệu | Loại | Dùng được cho việc gì |
|---|---|---|
| `20260710_task_status_view.sql` | view CSDL thật đang chạy | **tin cậy nhất** — trạng thái, tên trường, cách suy UiStatus |
| `20260710_Results.csv` + `..._performance_report.prod.html` | dữ liệu chạy thật trên prod | số liệu nền, các kiểu lỗi đã xảy ra thật (§12) |
| `Hệ thống ASR - Vietnamese.pdf` | tài liệu kiến trúc | pipeline, luồng, cấu hình, WebSocket |
| `FAQ Phần mềm Meeting Notes.docx` | FAQ kỹ thuật | danh sách endpoint API, giới hạn, cách hoạt động |
| `He-Thong-Meeting-Notes-...pdf` | **tài liệu giới thiệu/bán hàng** | ⚠ chứa con số cam kết chưa xác minh — xem §12 |
| `Hệ thống ASR - Lowtech.pdf` · `FAQ-ASR.pdf` · `Quy trình tạo báo cáo.pdf` | giải thích cho người không chuyên | bối cảnh; **bị cắt lề, đọc được ~70%** — Q-MYM-21 |

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** ADO project: **Portal**, team **Portal Team** — log chung board
với MTTQ, chốt 2026-08-25 (`decisions.md` D-27, đóng Q-MYM-20).
Ghi file trước, log tracker sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

**Bug tích hợp thuộc bên nào** phải chốt trước khi log. Hệ khách do **đơn vị khác** phát triển —
bug bên họ không log được lên board của mình, phải đi qua PM. Ai làm phần ghép nối cũng **chưa biết**
(Q-MYM-29). Chưa chốt thì ghi vào `BUG-LIST.md` của MyMeeting kèm ghi chú "chưa phân bên".

---

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch

# dò lại bề mặt API (không cần đăng nhập, không đụng dữ liệu):
curl -sk https://mymeeting.vn:8443/api/abp/api-definition -o api-definition.json
curl -sk https://mymeeting.vn/config.json
curl -sk https://mymeeting.vn:8443/.well-known/openid-configuration

# bộ Postman: 42 request / 9 thư mục — automation/postman/
# chạy bằng Newman (chưa thử):
newman run projects/MyMeeting/automation/postman/mymeeting.postman_collection.json \
  --folder "07 - Doi chung hai cong (E-01)"    # chạy TRƯỚC mỗi batch

# chưa có automation nào khác
```

---

## 11. Ràng buộc riêng

- **Đợt này là test TÍCH HỢP, không phải test chất lượng AI.** Chất lượng AI test lại **sau khi
  train xong model** (PO, 2026-08-19). Trong đợt này, transcript sai chữ **không phải mục tiêu** —
  nhưng vẫn ghi lại quan sát để làm mốc so sánh cho đợt sau.
- **`200 OK` không chứng minh bóc băng đúng.** Task `completed` mà transcript rỗng/cụt vẫn là
  `completed`. Mọi case phải kiểm nội dung trả về, không chỉ mã trạng thái.
- **Không tự chọn ngưỡng chất lượng** (`K-01`). Các con số 95% / 90% / 85% / 75% **LÀ cam kết nghiệm
  thu** (`decisions.md` D-20, 2026-08-25) — không còn là "chỉ tài liệu bán hàng". Công thức đo cụ thể
  (WER? CER?) vẫn chưa chốt — Q-MYM-09.
- **Hai máy trạng thái** (§4.1): trước khi kết luận "trạng thái sai", phải đọc **cả hai** trường
  gốc, không chỉ nhìn UI.
- **Không commit audio và transcript họp thật** (`D-04`) — kể cả repo private. Xem Q-MYM-16.
- **Kết quả AI có thể không tất định.** Dữ liệu prod cho thấy **cùng một file** chạy hai lần lệch
  nhau **3 lần** về thời gian xử lý (§12). QA xác nhận (`decisions.md` D-21, 2026-08-25) đây **KHÔNG
  bình thường** — nghi vấn hiệu năng thật, đang chờ Dev xác nhận nguyên nhân trước khi log bug
  (Q-MYM-10 chưa đóng hẳn).
- **Model sẽ được train lại giữa chừng.** Mọi báo cáo phải ghi **phiên bản model** vào dấu vân tay
  môi trường, nếu không thì đợt sau không so sánh được với đợt này (`E-02`) — Q-MYM-19.

---

## 12. Số liệu nền từ dữ liệu prod 2026-07-10

Đây **không phải kết quả test của QA** — là kết xuất 51 task chạy thật (2026-06-02 → 2026-07-10) do
bên phát triển gửi kèm. Dùng làm **mốc đối chứng** (`E-04`) và làm nguồn ý tưởng case.

| Số đo | Giá trị | Ghi chú |
|---|---|---|
| Task | 51 (`completed` 37 · `failed` 8 · `cancelled` 6) | báo cáo HTML ghi "53 tổng task" — lệch 2, chưa rõ vì sao |
| Realtime factor (trung vị) | **0,298** | khớp mức "20–50% thời lượng" tài liệu nêu |
| Realtime factor (biên) | **14,9% → 248,6%** | **max vượt xa mức 50% tài liệu cam kết** — Q-MYM-10 |
| Dung lượng file | 0,6 MB → **293,66 MB** | **trần = 500 MB** (`decisions.md` D-19, 2026-08-25; đơn vị 1024/1000 chưa chốt — Q-MYM-35). Trần thời lượng vẫn chưa biết — Q-MYM-08 |
| Thời lượng audio | 0,4 phút → **213 phút** (3,5 giờ) | |
| `CompletionAssignmentRate` | 0,9895 → 0,9947 | luôn ~0,99, dải rất hẹp — cần hiểu nó đo gì trước khi dùng |

**Ba kiểu lỗi đã xảy ra thật trên prod — đây là case phải có, không phải case giả định:**

| Lỗi | Số lần | Chi tiết |
|---|---|---|
| `Task interrupted by application restart` | 5 | file lớn (173 MB, 183 MB); **cùng một file thử lại 3 lần đều chết** → nghi không có resume/retry — Q-MYM-11 |
| `Format not recognised` với `.m4a` | 2 | file 11 MB, chết sau 11–27 giây. **M4A CÓ trong danh sách định dạng hỗ trợ chính thức** (`decisions.md` D-19, 2026-08-25) — càng chắc đây là bug thật, xem `defects/BUG-LIST.md` § "Ứng viên — chưa qua cổng QA" #1. Q-MYM-07 đã đóng |
| `failed` **không có thông báo lỗi** | 1 | task `AGS.m4a` 173 MB, cột lỗi rỗng → người dùng không biết vì sao |

**Hai quan sát khác đáng chú ý:**
- Cùng một file `hn bcdtinh...wav` (audio 2 giờ) xử lý hai lần: **1 giờ 18 phút** và **26 phút 29** —
  chênh **~3 lần** trên cùng đầu vào. Đây là lý do phải chốt Q-MYM-10 trước khi so sánh bất kỳ số nào.
- Cột `OriginalFileName` là `.m4a` / `.wav` nhưng `FileExtension` lưu là `mp3` → hệ thống **có
  chuyển đổi định dạng**; đừng đọc `FileExtension` như định dạng người dùng đã tải lên.

**Nguồn:** `20260710_Results.csv` · `20260710_performance_report.prod.html` · `20260710_task_status_view.sql`.
