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

**Phải hỏi dev bảo vệ bằng gì**, không tự kiểm chứng.

### 4.2 Xuất danh sách người dùng mở ẩn danh — Q-MYM-27

```
GET api/identity/users/export-as-excel   allowAnonymous: true
GET api/identity/users/export-as-csv     allowAnonymous: true
```

Đây là endpoint của module ABP Identity. ABP **thường** để ẩn danh nhưng chặn bằng **token tải một
lần** sinh ra từ một lời gọi đã xác thực trước đó. Cần dev xác nhận đúng là như vậy.
**Không tự thử** — nếu không có token thì lượt thử đó kéo về dữ liệu người dùng thật (`D-04`).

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
