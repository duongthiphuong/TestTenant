# Quyết định đã chốt — MyMeeting (Bóc băng cuộc họp)

Nghiệp vụ / kỹ thuật **đã được người xác nhận** nhưng chưa (hoặc chưa đủ) trong tài liệu nguồn.
Agent bắt buộc đọc file này trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`, không phải ở đây.

Ngày ghi dạng tuyệt đối — file này sống lâu hơn trí nhớ người viết ra nó.

---

### D-01 · Phạm vi đợt test đầu là TÍCH HỢP, không phải chất lượng AI
- **Chốt:** 2026-08-19 · PO (qua QA)
- **Kết luận:** đợt này test việc nhúng **phiên họp trực tuyến · chi tiết bóc băng · cấu hình** của
  MyMeeting vào **hệ Họp không giấy của khách**.
- **Làm rõ 2026-08-19 (sửa hiểu nhầm ban đầu):** hệ đó là của **bên thứ ba, đơn vị khác phát triển**,
  **không phải** `projects/HKG` (eCabinet) trong kho này. Hai dự án chỉ trùng tên gọi nghiệp vụ.
  **Không được** mượn tài liệu/vai trò/vòng đời phiên họp của `projects/HKG` áp sang đây (`K-01`).
- **Hệ quả:** transcript sai chữ **không phải mục tiêu đợt này**. Vẫn ghi lại quan sát để làm mốc
  so sánh, nhưng không chấm đạt/không đạt (`K-01`).

### D-02 · Chất lượng AI test lại SAU khi train xong model
- **Chốt:** 2026-08-19 · PO (qua QA)
- **Kết luận:** kế hoạch là test tích hợp trước → bên phát triển train lại model AI → **model xong
  mới test lại chất lượng**. Chất lượng hiện tại được PO đánh giá "khá ổn/khá đạt".
- **Hệ quả:** mọi số đo chất lượng lấy trong đợt này chỉ có giá trị **làm mốc**, và chỉ so sánh
  được với đợt sau nếu báo cáo có ghi **phiên bản model** (`E-02`) — xem `pending/` Q-MYM-19.
- **Lưu ý khi đổi:** ngưỡng chất lượng vẫn **chưa ai chốt** (Q-MYM-09). Có model mới mà vẫn chưa có
  ngưỡng thì đợt sau lặp lại đúng thế bí này.

### D-09 · `mymeeting.vn` là **staging**, và **được mutate dữ liệu**
- **Chốt:** 2026-08-20 · QA
- **Kết luận:** hệ ở `https://mymeeting.vn` là **staging**, không phải prod. **Được phép tạo / sửa /
  xoá dữ liệu** khi test. Đóng `Q-MYM-01` và `Q-MYM-02`.
- **Hệ quả ngay:** 153/160 test case chạy được (trước đó 54). Đã gỡ dấu `⛔ CHƯA ĐƯỢC CHẠY` khỏi
  10 chỗ trong `testcases/api-v2/tc-data/`.
- **Ba kỷ luật KHÔNG mất đi vì là staging:**
  1. **Vẫn dọn ngay sau từng case** (`D-01`). Staging dùng chung với dev — để rác `QA-AUTOTEST` lại
     thì lượt sau chạy trên dữ liệu nhiễu mà không ai biết từ đâu.
  2. **Vẫn là giọng và tên người thật.** Tenant `QC Tech Meeting Note` có hồ sơ người nói tên thật và
     ghi âm họp của chính team. `D-04` giữ nguyên: alias trong mọi file kết quả. Câu hỏi về việc
     dùng giọng người thật làm mẫu nhận dạng **vẫn treo**, staging không giải quyết được chuyện đó.
  3. **Case tải nặng vẫn cần đồng ý riêng từng lượt.** Staging chạy chung với dev; bắn
     `MaxResultCount` 2 tỉ hoặc tải liên tiếp tệp 500 MB có thể làm nghẽn máy người khác.
- **Mở thêm:** lane `security` giờ **được phép** (luật kho chỉ cấm trên `prod`) — nhưng vẫn phải
  người dùng gọi tên lane đó trong chính lượt yêu cầu, không kế thừa từ quyết định này.
- **Còn chặn sau quyết định này:** 7 TC kiểm cách ly chéo tenant — `MM_API_10`, `40`, `59`, `72`,
  `120`, `130`, `155`. Cần tài khoản ở tenant thứ hai (`pending/` Q-MYM-06), staging hay prod đều
  không thay được.

### D-08 · Grant `password` không dùng được — phải OAuth2 authorization_code + PKCE
- **Chốt:** 2026-08-20 · QA đo trực tiếp
- **Kết luận:** `POST /connect/token` với `grant_type=password`, `client_id=STT_Server_React` trả
  `400 unauthorized_client` — *"This client application is not allowed to use the specified grant type"*.
- **Vì sao trước đó tưởng là được:** `.well-known/openid-configuration` có khai `password` trong
  `grant_types_supported`. **Bài học chung:** discovery nói **máy chủ hỗ trợ**, không nói **client
  được phép** — hai chuyện khác nhau.
- **Cách lấy token đúng:** OAuth2 `authorization_code` + PKCE (S256), đã cấu hình sẵn ở **auth cấp
  collection** trong bộ Postman. Tham số đầy đủ ở `account.md`.
- **Còn treo:** hệ khách sẽ dùng `client_credentials` (machine token) — chưa ai cấp
  `client_id`/`secret`, xem `pending/` Q-MYM-31.

### D-07 · Hợp đồng tích hợp là `/api/v2`, có Swagger chính thức
- **Chốt:** 2026-08-20 · dev cấp link Swagger + access key
- **Kết luận:** bản hợp đồng dành cho **đối tác tích hợp** là
  **`API STT — Tích hợp (/api/v2)`**, OpenAPI 3.0.4, **29 path / 40 operation** — tức chỉ ~8% của
  471 endpoint nội bộ. Spec đã lưu: `docs/swagger-v2-tich-hop.json`.
- **Đóng ba câu hỏi:**
  - **Q-MYM-03** — API cần test là `/api/v2` (lớp .NET/ABP). Lớp Python ASR là nội bộ, đối tác không chạm.
  - **Q-MYM-25** — `api/v2` là hợp đồng; `api/app/…` **không có** trong spec đối tác.
  - **Q-MYM-24** — Swagger đã sửa (hôm 19/08 `swagger.json` còn trả `500`) và bọc thêm trang cổng
    hỏi access key.
- **Hệ quả cho việc test:** phạm vi lane `api` co lại còn **29 path** thay vì 471 — nhưng phải test
  **đúng bằng bề mặt đối tác**, vì đó mới là thứ hệ khách gọi. Dùng endpoint nội bộ để dọn dữ liệu
  là đã ra ngoài bề mặt đó (Q-MYM-34).
- **Ba lỗ hổng của chính bản hợp đồng**, đã ghi ở `API-MAP.md` §9.4 và thành Q-MYM-32/33/34:
  40/40 operation chỉ khai `200` · không một ràng buộc nào (`maxLength`/`enum`/`pattern` đều bằng 0) ·
  không trường nào bắt buộc, kể cả `file` khi tải lên.

### D-06 · `user_QC` là quản trị tenant, không phải người dùng thường
- **Chốt:** 2026-08-19 · QA đo trực tiếp (`GET :8443/api/permissions/user-permissions`)
- **Kết luận:** tài khoản đang có mang **62 quyền**, gồm quản lý người dùng của tenant và đủ 18 quyền
  `STTBusiness.*` (danh sách đầy đủ ở `API-MAP.md` §7.3). **Không có** quyền `finetune/*`, `admin/*` —
  khớp với việc các endpoint đó trả `403`.
- **Hệ quả cho việc test:** mọi case chạy bằng tài khoản này đều là **"người có quyền"**. Chưa chứng
  minh được chiều ngược lại — cần tài khoản ít quyền hơn (`pending/` Q-MYM-06). Đừng đọc "PASS" ở đây
  thành "phân quyền đúng".

### D-05 · Đã đăng nhập được — mật khẩu ban đầu bị sai
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** mật khẩu đúng có thêm ký tự cuối; đã cập nhật `account.md` (gitignore). Đăng nhập
  thành công vào `https://mymeeting.vn/dashboard`, tenant hiển thị **"QC Tech Meeting Note"**,
  31 task trong tenant. Đóng câu hỏi Q-MYM-23.
- **Còn lại từ câu hỏi đó, KHÔNG đóng:** đăng nhập sai thì hệ thống **không hiện thông báo lỗi nào** —
  chuyển sang `defects/BUG-LIST.md` phần ứng viên bug (#4).
- **Dò được luôn:** SPA gọi endpoint sản phẩm qua `https://mymeeting.vn/api/v2/…` (cổng 443), còn
  thông báo thì gọi thẳng `:8443/api/notifications/…`. Tức bộ **`v2`** là bộ đang sống — liên quan
  Q-MYM-25.

### D-04 · Bộ audio test KHÔNG lên git — vì GitHub chặn, không phải vì chọn
- **Chốt:** 2026-08-19 · QA
- **Diễn biến:** ban đầu chốt là commit hết vào git. Đã thử: commit `e8b4543` thêm 9 file (2,7 GB),
  push **treo rồi timeout**. Nguyên nhân: **GitHub từ chối cứng mọi file > 100 MB** — bộ này có
  6 file vượt (`hopgoccv.aup3` 1,8 GB · `full.mp3` 204 MB · file Điện Biên 125 MB ·
  `hoptiendo_12062026.mp3` 127 MB · `team phát triển…` 104 MB · `hoptiendo_20260723.mp3` 103 MB).
- **Kết luận:** gỡ commit đó, đưa vào `.gitignore`:
  `projects/MyMeeting/Audio_data_test/Audios/` và thư mục `Video quay màn hình meeting/`.
  File **vẫn nằm nguyên trên máy**, chỉ không lên git.
- **Thay thế:** `Audio_data_test/README.md` giữ manifest đầy đủ — tên file, dung lượng, bitrate,
  sample rate, thời lượng ước tính, và file nào đã từng chạy trên prod.
- **Đường khác đã cân nhắc và bỏ:** Git LFS (đã cài 3.7.1) — gói miễn phí GitHub chỉ 1 GB
  storage + 1 GB băng thông/tháng, 2,7 GB phải mua thêm data pack và mỗi lần clone tải 2,7 GB.
- **Hệ quả tốt ngoài ý muốn:** không còn rủi ro phải viết lại lịch sử git nếu PO trả lời là
  **không được lưu ghi âm họp thật** (`pending/` Q-MYM-16 vẫn treo).

### D-03 · Tài khoản test MyMeeting đã có
- **Chốt:** 2026-08-19 · PO cấp
- **Kết luận:** có một tài khoản dùng được trên `https://mymeeting.vn/`, lưu trong `account.md`
  (đã `.gitignore`). Trong mọi file kết quả gọi là **`user_QC`** (`D-04`).
- **Còn thiếu:** tài khoản thứ hai khác chủ sở hữu (để kiểm truy cập chéo) và tài khoản phía **hệ
  khách** — xem `pending/` Q-MYM-05, Q-MYM-06.

### D-10 · QA mở cả bốn cổng người cho lượt chạy 2026-08-21
- **Chốt:** 2026-08-21 · QA trả lời trực tiếp câu hỏi phạm vi, chọn cả 4 nhóm
- **Nội dung:** cho chạy toàn bộ, gồm bốn nhóm trước đó đang bị chặn bởi cổng người:

| Nhóm | Số case | Rủi ro QA đã chấp nhận |
|---|---|---|
| Tải nặng | 5 | ~2,4 GB tải lên staging dùng chung; đồng nghiệp có thể thấy chậm |
| Lane `security` | 2 | dò SQL injection + prompt injection — chỉ trên staging, không bao giờ trên prod |
| `UC-10` giọng nói | 13 | tạo hồ sơ nhận dạng từ giọng người thật — **dữ liệu sinh trắc** |
| `UC-02` tạo phiên | 21 | để lại ~21 phiên rác **không xoá được** (hợp đồng thiếu `DELETE /sessions`) |

- **Vẫn còn treo, KHÔNG được coi là đã giải quyết:**
  - **Q-MYM-36** (đồng ý của người trong ghi âm) vẫn mở. QA chấp nhận rủi ro cho lượt test này,
    nhưng câu hỏi pháp lý chưa ai trả lời. Hồ sơ giọng tạo ra phải dọn sau lượt và **verify đã mất**
    (`D-02`); nếu xoá chỉ đánh dấu thì dấu giọng vẫn nằm trong hệ — phải báo lại.
  - **Q-MYM-40** (thiếu `DELETE /sessions`) vẫn mở. Phiên tạo ra trong lượt này là **nợ kỹ thuật**,
    phải liệt kê trong báo cáo để sau này dọn khi dev bổ sung endpoint.
- **Không mở được bằng quyết định:** 7 case chéo tenant — thiếu **tài khoản tenant thứ hai**
  (Q-MYM-06), là thiếu dữ liệu chứ không phải thiếu phép.

### D-11 · QA xác nhận log bug + cập nhật TC sau recheck 22/08
- **Chốt:** 2026-08-22 · QA (Phuong — «tất cả»)
- **Kết luận:**
  1. Ghi **4 bug** vào `defects/BUG-LIST.md` từ recheck folder 01 (07, 08, 42, 134) + quan sát 131.
  2. **Ứng viên bug #8** (cổng 443 nuốt 403/404 → 200+HTML): **không còn tái hiện** trên
     finetune/settings và đường dẫn không tồn tại (recheck trả 401/403). Chuyển sang mục «đã sửa /
     đóng» trong BUG-LIST; theo dõi hồi quy bằng MM_API_09/10.
  3. Cập nhật kỳ vọng **MM_API_09, MM_API_10** trong `tc-data/part1.js` — thêm nhánh 401/403.
  4. **MM_API_134** dùng tên `QA-AUTOTEST Mẫu {{timestamp}}` — tránh 500 do tên đã xoá mềm.
- **Hệ quả:** chưa log ADO (`bug-routing.yml` vẫn `FILL_ME`, Q-MYM-20). Dev nhận việc qua BUG-LIST
  cho tới khi có project ADO.
