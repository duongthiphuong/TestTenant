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
- **Ba lỗ hổng của chính bản hợp đồng**, đã ghi ở `docs/API-MAP.md` §9.4 và thành Q-MYM-32/33/34:
  40/40 operation chỉ khai `200` · không một ràng buộc nào (`maxLength`/`enum`/`pattern` đều bằng 0) ·
  không trường nào bắt buộc, kể cả `file` khi tải lên.

### D-06 · `user_QC` là quản trị tenant, không phải người dùng thường
- **Chốt:** 2026-08-19 · QA đo trực tiếp (`GET :8443/api/permissions/user-permissions`)
- **Kết luận:** tài khoản đang có mang **62 quyền**, gồm quản lý người dùng của tenant và đủ 18 quyền
  `STTBusiness.*` (danh sách đầy đủ ở `docs/API-MAP.md` §7.3). **Không có** quyền `finetune/*`, `admin/*` —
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

### D-12 · Có môi trường mock để test tích hợp — nhưng KHÔNG phải hệ thật của khách
- **Chốt:** 2026-08-24 · dev (qua chat)
- **Kết luận:** đợt test tích hợp chạy trên **bản mock nội bộ** app "Họp không giấy" do chính đội dev
  tự dựng để giả lập hệ khách — **không phải** hệ thật của bên thứ ba đối tác. Môi trường:
  `https://integration-sandbox.ddns.net/`. Tài khoản: `admin` / `staff` (alias `hkg_admin` /
  `hkg_staff` trong `account.md`).
- **Làm rõ 2026-08-24 lần 2 (dev, qua chat) — cấu trúc mock có HAI phần khác nhau:**
  - `/meetings` (**Cuộc họp**) — luồng mô phỏng vòng đời cuộc họp phía "Họp không giấy" do dev tự
    dựng (Tham dự → Diễn biến → Kết thúc → Bóc băng → Kết quả), có iframe MyMeeting nhúng bên trong.
  - `/lab` (**Thử nghiệm**) — **đây mới đúng là chỗ "UI của khách" được giả lập**: công cụ nhúng
    thẳng các widget MyMeeting gốc (danh sách phiên, diễn biến theo mã, bóc băng theo mã...) không
    qua lớp mô phỏng vòng đời của `/meetings`. Xác nhận bằng mắt: mở `/lab` → "Phiên họp" → hiện
    đúng iframe "Quản lý phiên trực tuyến" của MyMeeting, liệt kê cả 3 phiên đã tạo, mỗi phiên ghi
    mô tả cố định **"Created from partner sandbox"**.
  - **Cả hai tenant MyMeeting đang dùng (`user_QC` / `user_DEV`) đều là tenant của BÊN MÌNH (đội
    phát triển) — không phải tenant của khách.** Khách không có tenant/tài khoản MyMeeting riêng
    trong đợt test này; toàn bộ "phía khách" hiện tại chỉ tồn tại dưới dạng mock ở
    `integration-sandbox.ddns.net`.
  - **Manh mối dọn dữ liệu (`D-01`):** mô tả **"Created from partner sandbox"** dùng để lọc/nhận
    diện phiên do mock tạo ra khi cần dọn, thay vì chỉ dựa vào tiêu đề (tiêu đề trùng với dữ liệu
    thật do người dùng tự đặt, ví dụ "Họp điều hành").
- **Khớp khả năng 2 của Q-MYM-29** ("mỗi bên một đầu, nửa kia mock"): bên mình đã tự dựng mock cho
  nửa hệ khách. Điều này **không đóng** Q-MYM-29 — mock có được bên khách thật xác nhận là đúng
  không, và ai quyết khi hai bên đổ lỗi cho nhau, vẫn treo.
- **Phạm vi tích hợp cụ thể (thu hẹp từ D-01):** ba mảnh — **phiên live (diễn biến cuộc họp)** +
  **chi tiết bóc băng** + **danh sách kết quả bóc băng**.
- **Scope mới, CHƯA sẵn sàng test:** khách đã yêu cầu thêm **UI chỉnh sửa biên bản cuộc họp**, dev
  đang xử lý — không đưa vào lượt test hiện tại (Q-MYM-45).
- **Đăng nhập — 3 loại dự kiến, đợt này chỉ test loại (1):**
  1. **Đăng nhập riêng** — 2 app đăng nhập tách biệt. ✓ sẵn sàng test.
  2. SSO — ⚠ chưa có.
  3. Tích hợp VNeID — ⚠ chưa có.
- **Hệ quả cho việc đọc kết quả (`E-02`):** PASS trên mock này chỉ chứng minh luồng tích hợp kỹ
  thuật đúng theo **giả định hiện tại** về hệ khách — **chưa chứng minh khớp hệ thật**. Mọi báo cáo
  từ môi trường này phải ghi rõ đây là **mock**, không phải hệ đối tác thật, trong dấu vân tay
  môi trường.

### D-13 · `user_QC` và `user_DEV` nằm ở HAI TENANT khác nhau — đóng một phần Q-MYM-06
- **Chốt:** 2026-08-24 · QA đo trực tiếp (đăng nhập tay bằng cả hai tài khoản, so dashboard)
- **Kết luận:** xác nhận bằng mắt, không suy từ JWT:
  - `user_QC` (`qc@mail.com`) → tenant **"QC Tech Meeting Note"** (`8993ed31-0f6e-515b-9beb-3a219db65fc1`) — dữ liệu là các phiên `QA-AUTOTEST...` do automation tạo.
  - `user_DEV` (`qcdev@mail.com`) → tenant **khác, chưa đặt tên riêng** (`124221da-0997-6546-87c5-3a225c47276d`, chỉ hiện thương hiệu "MyMeeting" mặc định) — 33 cuộc họp, gồm "Họp điều hành 1", "test - Họp điều hành 2".
- **Đóng một phần Q-MYM-06:** đã có **tài khoản ở tenant thứ hai** — điều kiện còn thiếu để test cách
  ly chéo tenant / IDOR. 7 TC từng bị chặn vì lý do này (`MM_API_12/43/62/78/143/170` — xác nhận đúng
  bằng cách đọc `testcases/api-v2/DANH-SACH-TESTCASE.md`, cả 6 case đều ghi rõ "thuộc tenant khác";
  `MM_API_133` là case quyền `Settings.Manage`, không phải chéo tenant — xem sửa ⚠ dưới) **có thể mở
  lại** — cần QA duyệt lại phạm vi trước khi chạy (cổng người, không tự mở).
- **⚠ Sửa lỗi tự phát hiện (code-review 2026-08-24):** danh sách 7 ID ở trên **không khớp** với danh
  sách "7 TC kiểm cách ly chéo tenant" đã ghi ở `D-09` (`MM_API_10/40/59/72/120/130/155`). Đã đối
  chiếu `DANH-SACH-TESTCASE.md`: **6 ID của D-13 đúng** (12/43/62/78/143/170 — tiêu đề case ghi rõ
  "…thuộc tenant khác"), **7 ID của D-09 sai hoàn toàn** — không case nào trong đó liên quan tenant
  (MM_API_10 là bug cổng 443, MM_API_40 là đối chiếu session↔task, MM_API_59 là prompt injection,
  v.v.). `MM_API_133` (case thứ 7 của D-13) là case quyền `Settings.Manage`, **cũng không phải chéo
  tenant** — thuộc nhóm "tài khoản ít quyền hơn" còn treo ở Q-MYM-06, chưa mở được bằng D-13. Vậy
  **số case chéo tenant mở được thật là 6, không phải 7**: `MM_API_12, 43, 62, 78, 143, 170`.
  `D-09` giữ nguyên để truy vết lịch sử, không sửa ngược — coi dòng này là bản đính chính.
- **Vẫn thiếu:** quyền cụ thể của `user_DEV` **chưa đo** (D-06 đã nêu, vẫn treo) — chạy
  `00 · Quyền của tài khoản hiện tại` bằng `user_DEV` rồi so với 18 quyền `STTBusiness.*` của `user_QC`.
- **Bẫy phát hiện được, phải né khi viết TC cho D-12 (mock `integration-sandbox.ddns.net`):** hai
  cuộc họp "Họp điều hành 1" / "test - Họp điều hành 2" thấy trong mock **thuộc tenant của `user_DEV`**,
  nhưng lượt test D-12 lại kết nối phần "Phần mềm Bóc băng" bằng `user_QC` (browser autofill) — **lệch
  tenant**. Chưa thử xem "diễn biến"/bóc băng của các cuộc họp đó bằng `user_QC` có rỗng/lỗi không —
  nếu viết TC cho luồng này, phải cố ý dùng **đúng `user_DEV`** khi đăng nhập Phần mềm Bóc băng qua mock.
- **Chốt 2026-08-24 (dev, qua chat):** dùng **`user_DEV` (`qcdev@mail.com`) làm tài khoản chính** cho
  các lượt test liên quan tới tích hợp Họp không giấy / xem giao diện MyMeeting — **để đỡ loãng dữ
  liệu**. Tenant của `user_DEV` là tenant **họp nội bộ** (nơi chứa "Họp điều hành 1/2" và các cuộc
  họp thật của team) — dev xác nhận đăng nhập vào đó "chỉ thấy giao diện" (không có gì nhạy cảm hơn
  mức UI thường).
- **Siết lại cùng ngày, lần 2 (dev, qua chat): "từ giờ chỉ test trên dev thôi"** — hiểu là **chỉ
  dùng `user_DEV`**, không dùng `user_QC` nữa cho các lượt test **mới** kể từ đây (thay cho câu
  "vẫn giữ nguyên user_QC cho bộ 175 TC" ghi ở bản trước — **đã lỗi thời, bị câu này ghi đè**).
  **Chưa rõ phạm vi áp dụng cho bộ automation `/api/v2` đã có** (175 TC, `automation/postman/`,
  `testcases/api-v2/` — hiện toàn bộ gắn với quyền/tenant của `user_QC`, đổi tài khoản kéo theo phải
  đo lại quyền + rà lại các case giả định "62 quyền quản trị tenant" của `user_QC`, D-06). **Không
  tự đổi âm thầm** — coi đây là việc cần QA xác nhận phạm vi trước khi động vào bộ TC đã chạy
  (`H-01`-kiểu, không phải cổng người chính thức nhưng cùng tinh thần: đổi baseline của bộ TC đang
  sống là quyết định cần người xác nhận). Ghi thành câu hỏi `Q-MYM-47`.
- **Kiểm chứng ngay sau khi đổi tài khoản (cùng ngày):** dùng đúng `user_DEV` để đăng nhập lại
  "Phần mềm Bóc băng" trên mock, rồi mở cuộc họp thật "Họp điều hành 1" (`HKG-MT10RWFU`) — luồng
  6 bước (Cuộc họp → Tham dự → Diễn biến → Kết thúc → Bóc băng → Kết quả) hiện đúng dữ liệu, không
  còn lệch tenant như lần trước. **Trả lời phần lõi của Q-MYM-04** ("nhúng bằng cách nào"): màn
  **"Diễn biến"** và **"Bóc băng"** đều nhúng bằng **`<iframe>` thật trỏ vào `mymeeting.vn`**
  (widget SessionDetail + widget danh sách task), không phải micro-frontend hay hệ khách tự gọi API
  rồi tự vẽ UI. Widget "Bóc băng" lọc đúng theo `Mã phiên họp` — không rò dữ liệu phiên khác.
- **Phát hiện phụ:** trong iframe "Diễn biến", console log một lỗi `404` ở
  `GET https://mymeeting.vn/api/v1/sessions/{sessionId}/meeting-note/status` — gọi vào **`api/v1`**,
  khác hẳn hợp đồng đối tác `/api/v2` (liên quan `Q-MYM-25`). Chưa rõ là bug hay endpoint đã bỏ —
  ghi vào `pending/` chờ dev xác nhận, chưa kết luận.

### D-14 · QA duyệt 4 quyết định treo — mở chéo tenant, giữ nguyên tài khoản bộ TC cũ, dùng audio thật, dùng giọng thật
- **Chốt:** 2026-08-24 · QA (qua chat, trả lời trực tiếp 4 câu hỏi)
- **1. Chéo tenant (đóng phần còn treo của Q-MYM-06):** **cho chạy 6 case** cách ly chéo tenant
  (`MM_API_12, 43, 62, 78, 143, 170` — xem đính chính ID ở D-13) bằng `user_QC` + `user_DEV` làm hai
  tenant thật. **`MM_API_133` KHÔNG nằm trong nhóm này** (là case quyền `Settings.Manage`, chưa mở).
  Vẫn cần đo quyền `user_DEV` trước khi chạy (QA tự làm — chạy `00 · Quyền của tài khoản hiện tại`,
  so với 18 quyền `STTBusiness.*` của `user_QC`, D-06).
- **2. Phạm vi "chỉ test trên dev" (đóng Q-MYM-47):** **chỉ áp dụng cho lượt test mới** (sandbox
  tích hợp, xem giao diện). Bộ **175 TC `/api/v2` giữ nguyên `user_QC`** — không đổi tài khoản,
  không cần đo lại quyền hay rà lại case của bộ đó.
- **3. Audio thật (đóng mục 1 của Q-MYM-16):** **được dùng** làm dữ liệu test. Mở lại 5 case từng
  bị chặn vì cần task tạo qua upload file (`MM_API_83, 84, 156, 158, 161`) và fixture
  `Audio_data_test/Audios/`. **Còn thiếu** (Q-MYM-16 mục 2, chưa đóng): ai chịu trách nhiệm cho
  fixture này + cờ dọn cụ thể trong script cleanup — README §7 vẫn ghi `⚠ CHƯA CÓ`.
- **4. Giọng thật làm mẫu nhận dạng (đóng Q-MYM-36):** **được dùng** — người trong ghi âm **đã
  đồng ý**. Mở **toàn bộ 27 TC** của `UC-10` (`MM_API_144` → `MM_API_170`). **⚠ Sửa lỗi tự phát hiện
  (code-review 2026-08-24):** D-10 (21/08) chỉ chấp nhận rủi ro tạm cho **13/27 case** — không phải
  cả 27 như bản trước của dòng này viết nhầm. Tức là: **13 case** coi là recheck (đã chạy tạm, giờ
  hết treo pháp lý → chạy chính thức); **14 case còn lại của UC-10 chưa từng chạy dù chỉ một lần** —
  chạy lần đầu, không phải recheck, cần xem xét kỹ như mọi case chạy lần đầu (không hạ chuẩn vì
  "cùng nhóm với case đã quen"). Vẫn phải giữ kỷ luật D-02: xoá hồ sơ giọng tạo ra trong test rồi đọc
  lại xác nhận đã mất — đồng ý dùng giọng không có nghĩa là được giữ lại.

---

### D-15 · Kiến trúc tích hợp thật đã chốt — đóng phần lớn Q-MYM-04, Q-MYM-29, Q-MYM-30
- **Chốt:** 2026-08-25 · QA (qua chat, trả lời trực tiếp)
- **Cách nhúng (đóng phần còn lại của Q-MYM-04):** **IFrame + API** (cả hai, không phải chọn một).
  Đăng nhập: **SSO** (từ bên thứ ba hoặc VNeID) **hoặc** **đăng nhập riêng** — đúng 2/3 loại đã liệt
  kê ở D-12, xác nhận cả 3 loại đều nằm trong roadmap (SSO/VNeID hiện chưa dựng, đăng nhập riêng đang
  test qua mock).
- **Ai làm phần nào (đóng phần lớn Q-MYM-29):** bên **meeting-note (mình)** cung cấp: IFrame + API +
  tài khoản + tài liệu tích hợp. Bên **khách (hệ "Ecabinet")** là bên **thực hiện tích hợp** — họ gọi
  vào IFrame/API do mình cấp. Điều kiện: **khách phải cung cấp domain tích hợp trước** (khả năng để
  cấu hình CORS/whitelist/callback — chưa xác nhận chi tiết kỹ thuật, chỉ mới chốt phần "ai làm gì").
- **Phạm vi khách thật (đóng thêm cho Q-MYM-05):** yêu cầu chính của khách "Ecabinet" là **Phiên
  Live** + **xem lại diễn biến phiên họp** — hẹp hơn nhiều so với mô tả đầy đủ trong tài liệu nội bộ
  MyMeeting. Khách **chưa có yêu cầu rõ ràng bằng văn bản** — đây là lý do `integration-sandbox` chỉ
  là **mock riêng để test tích hợp nói chung**, được thiết kế để **tái dùng cho nhiều hệ khách khác**
  sau này, không chỉ riêng cho "Họp không giấy".
- **⚠ Đính chính quan trọng — tránh nhầm lẫn đã suýt xảy ra trong chính lượt chốt này:** hệ khách tên
  **"Ecabinet"** ở đây **KHÔNG phải** dự án `projects/HKG/` ("Họp không giấy (eCabinet)") đang có sẵn
  trong kho này — **trùng tên ngẫu nhiên**, hai hệ khác nhau, hai khách hàng khác nhau. QA đã xác nhận
  trực tiếp (2026-08-25) sau khi agent nhầm lẫn đề xuất nối hai dự án. **Không suy diễn thêm** từ tài
  liệu/quyết định của `projects/HKG/` sang dự án này, và ngược lại.
- **Cổng truy cập (đóng Q-MYM-30):** khách gọi vào qua **cổng 443** (không phải 8443). Từ giờ mọi
  case API của dự án này mặc định bắn vào 443 trừ khi có lý do khác ghi rõ.
- **Vẫn treo:** tên đơn vị phát triển thật + đầu mối kỹ thuật của "Ecabinet", tài liệu hợp đồng tích
  hợp bằng văn bản, ai quyết khi hai bên đổ lỗi cho nhau, mock có được khách xác nhận đúng chưa
  (phần lõi của Q-MYM-05 vẫn treo — xem `pending/README.md`).

---

### D-16 · Vai trò của MOCK "Họp không giấy" chỉ có 2 tầng: Quản trị/Nhân viên — đóng Q2 (không phải bug)
- **Chốt:** 2026-08-25 · QA (qua chat)
- **Phạm vi:** quyết định này nói về **mock `integration-sandbox.ddns.net`** (`hkg_admin`/`hkg_staff`
  trong `account.md`) — KHÔNG phải hệ thống MyMeeting thật (`mymeeting.vn`). Hai hệ khác nhau.
- **Nội dung:** mock chỉ có **2 vai trò: Quản trị và Nhân viên** — không có tầng quyền thứ ba. Khác
  biệt DUY NHẤT giữa hai vai trò: **Nhân viên không sửa được cấu hình tenant.**
- **Hệ quả cho MM_INTEG_46 / Q2 (`results/mymeeting-sandbox-ui/20260824-run1/BATCH-REPORT.md`):**
  việc Nhân viên thấy/mở/xoá được cuộc họp do Quản trị tạo trên `/meetings` (mock) là **THIẾT KẾ CỐ
  Ý**, KHÔNG phải thiếu sót phân quyền — hai vai trò cố ý dùng chung 1 danh sách cuộc họp, chỉ tách
  biệt ở quyền cấu hình tenant. **Không log bug cho MM_INTEG_46.**
- **⚠ KHÔNG dùng quyết định này để đóng Q-MYM-06** (vai trò *nội bộ của chính MyMeeting*, khác hệ) —
  xem ghi chú riêng ở `pending/README.md` § Q-MYM-06, cần QA xác nhận lại phạm vi câu trả lời trước
  khi đóng câu đó.

---

### D-17 · "Kiểm tra kết nối" không phân biệt trạng thái đăng nhập là thiếu sót — log bug
- **Chốt:** 2026-08-25 · QA (qua chat)
- **Nội dung:** nút "Kiểm tra kết nối" ở `/admin/connection` (mock) trả cùng một câu "Kết nối thành
  công..." bất kể đã/chưa đăng nhập Phần mềm Bóc băng (MM_INTEG_15 vs 16) — QA xác nhận đây là
  **thiếu sót**, không phải health-check cố ý.
- **Hệ quả:** log bug — xem `defects/BUG-LIST.md` § **BUG-MYM-008**.

---

### D-18 · Không có cơ chế cưỡng chế hết hạn 1 token cụ thể — kết thúc phiên chỉ qua đăng xuất chủ động
- **Chốt:** 2026-08-25 · QA (qua chat, trả lời câu hỏi phát sinh từ MM_INTEG_17 BLOCKED)
- **Nội dung:** không có API/cơ chế riêng để ép một token/phiên MyMeeting cụ thể hết hạn từ bên
  ngoài. Cách duy nhất để kết thúc phiên là **đăng xuất chủ động** (nút "Đăng xuất Phần mềm Bóc băng"
  ở mock, đã có case MM_INTEG_12/13 phủ đúng luồng này).
- **Hệ quả cho MM_INTEG_17:** kịch bản gốc của TC (mô phỏng "phiên bị thu hồi từ bên ngoài trong khi
  mock vẫn mở") **không phải luồng có cơ chế hỗ trợ thật** — lần chạy trước dùng sai cách (đăng xuất ở
  tab MyMeeting riêng, không phải nút đăng xuất của mock) nên mới BLOCKED. TC nên viết lại theo đúng
  luồng đăng xuất chủ động, hoặc đóng nếu coi MM_INTEG_12/13 đã đủ phủ.

---

### D-19 · Định dạng audio và trần dung lượng file — đóng Q-MYM-07, đóng phần dung lượng của Q-MYM-08
- **Chốt:** 2026-08-25 · QA (qua chat)
- **Định dạng hỗ trợ (đóng Q-MYM-07):** WAV, MP3, M4A, FLAC, OGG, MP4, MOV, AVI, MKV, WEBM, M4V,
  WMV, MPEG — khớp đúng chuỗi hiển thị ở widget "Bóc băng mới" (`/lab`, quan sát 2026-08-24). **Chỉ
  tải lên được 1 file tại một thời điểm** — không hỗ trợ chọn nhiều file cùng lúc.
- **Trần dung lượng (đóng phần dung lượng của Q-MYM-08):** **500 MB**. Đơn vị tính (1024 hay 1000,
  chênh 24,3 MB — câu hỏi ở Q-MYM-35) **vẫn chưa chốt**, không suy diễn thêm.
- **Vẫn treo:** trần **thời lượng** (phút) — Q-MYM-08 chỉ đóng phần dung lượng.
- **Ảnh hưởng ngược:** đối chiếu với `.m4a` chết `Format not recognised` ở Q-MYM-07 gốc — giờ đã xác
  nhận M4A **có** trong danh sách hỗ trợ chính thức, nên hành vi "nhận file lên rồi chết giữa chừng"
  càng chắc là **bug thật** (ứng viên #1 trong `defects/BUG-LIST.md` § "Ứng viên — chưa qua cổng QA"),
  không phải do định dạng không được hỗ trợ.

---

### D-20 · Ngưỡng chất lượng 95/90/85/75% LÀ cam kết nghiệm thu, không phải số tiếp thị
- **Chốt:** 2026-08-25 · QA (qua chat)
- **Nội dung:** trả lời Q-MYM-09 — **có**, các con số 95% độ chính xác chuyển đổi / 90% nhận dạng
  người nói / 85% trích xuất nhiệm vụ / 75% xử lý thời gian thực (độ trễ &lt;2s) **là cam kết nghiệm
  thu**, không phải chỉ số tiếp thị.
- **Vẫn treo (Q-MYM-09 chưa đóng hẳn):** công thức đo cụ thể (WER? CER? cách tính "độ chính xác"?),
  đo trên bộ audio nào — cần biết trước khi chấm PASS/FAIL cho đợt test chất lượng sau khi model
  train lại xong (`K-01` — chưa có công thức thì chỉ được báo số đo, không được chấm đạt/không đạt).

---

### D-21 · Lệch 3 lần thời gian xử lý cùng 1 file KHÔNG bình thường — nghi vấn hiệu năng cần điều tra
- **Chốt:** 2026-08-25 · QA (qua chat)
- **Nội dung:** trả lời Q-MYM-10 — cùng file `hn bcdtinh...wav` chạy 2 lần ra 1h18m vs 26m29s (lệch
  ~3 lần) **KHÔNG phải dao động bình thường** (không phải do hàng đợi/GPU bận là lý do chấp nhận
  được — QA bác bỏ cách giải thích đó).
- **Ảnh hưởng:** nâng mức ưu tiên điều tra — đây là dấu hiệu vấn đề hiệu năng/hạ tầng thật (worker
  không ổn định, tranh chấp tài nguyên, hoặc lỗi định tuyến task), không chỉ là nhiễu đo lường.
  **Chưa đủ căn cứ để log bug ngay** (chỉ có 2 điểm dữ liệu, chưa rõ nguyên nhân) — cần thêm dữ liệu
  hoặc hỏi Dev trực tiếp nguyên nhân trước khi qua cổng H-02.
- **Cần ai trả lời:** Dev (nguyên nhân kỹ thuật) — sau đó QA quyết log bug hay không.

---

### D-22 · Q-MYM-44 — Dev xác nhận KHÔNG có cơ chế nào giải thích được việc token bị vô hiệu hàng loạt — nghi vấn bug thật, ảnh hưởng cao
- **Chốt:** 2026-08-25 · Dev trả lời qua QA (chat)
- **Nội dung:** Dev xác nhận **hiện tại không có cơ chế tự restart, và không có job xoá session theo
  lịch**. Tức là **cả hai giả thuyết đặt ra ở Q-MYM-44 đều bị loại** — sự kiện 21/08 12:40 (toàn bộ
  token còn hạn bị 401 hàng loạt) **không giải thích được bằng hạ tầng đã biết**.
- **Đánh giá của Dev:** "Nếu token chưa hết hạn mà meeting-note trả về 401 thì có thể là bug." Dev tự
  đánh giá **cần kiểm kỹ** vì lo ngại thật: **một phiên họp có thể kéo dài cả ngày** — nếu hiện tượng
  này lặp lại trong lúc họp thật đang diễn ra, người dùng bị văng ra giữa chừng không báo trước.
- **Ảnh hưởng:** nâng mức nghiêm trọng — không còn là "có thể là hành vi vận hành bình thường", mà là
  **nghi vấn bug thật, ảnh hưởng cao tới trải nghiệm khách trong phiên họp dài**. Vẫn chưa xác định
  được nguyên nhân gốc (Dev cũng chưa biết vì sao) — cần thêm điều tra hoặc tái hiện có kiểm soát
  trước khi kết luận chắc chắn nguyên nhân, nhưng **đủ căn cứ để QA cân nhắc log bug ngay** dựa trên
  triệu chứng đã quan sát (không cần chờ có RCA mới log).
- **Vẫn treo:** nguyên nhân gốc kỹ thuật · `refresh_token` có sống qua tình huống này không · đối
  tác nên phát hiện bằng dấu hiệu gì.
- **Cần ai trả lời:** QA quyết log bug ngay theo triệu chứng, hay chờ Dev điều tra thêm nguyên nhân.

---

### D-23 · Lane `security` — đóng Q-MYM-26 và Q-MYM-27, không phát hiện lỗ hổng
- **Chốt:** 2026-08-25 · QA gọi tên lane trực tiếp trong chat, phạm vi hẹp đúng 2 câu hỏi. Môi
  trường staging (D-09) — đủ điều kiện. `testproject.yml` § `security.allowed` đã bật cho phạm vi này.
- **Q-MYM-26 (3 webhook mở ẩn danh) — KHÔNG tìm được cách khai thác:**
  - Xác nhận đường dẫn thật qua `GET :8443/api/abp/api-definition` (không đoán) — cả 3 webhook đều
    `supportedVersions: ["2.0"]`, tức `api/v2/...` là đúng, và `allowAnonymous: true` có thật trong
    metadata.
  - Gửi POST ẩn danh (không token) với `taskId` giả `00000000-...` (dữ liệu thăm dò, không phải
    nghiệp vụ thật) tới cả 3 endpoint (`api/v2/processing/webhooks/python-completion`,
    `api/v2/summary/webhooks/meeting-note-completion`, `api/v2/finetune/webhooks/convert-completion`)
    → **cả 3 đều trả 401**, không endpoint nào xử lý/chấp nhận payload giả.
  - **Quan sát phụ đáng chú ý:** phản hồi 401 này có thân là **trang HTML của SPA** (22.162 byte,
    tiêu đề "Phần mềm bóc băng cuộc họp..."), khác hẳn định dạng lỗi JSON chuẩn ABP thấy ở
    Q-MYM-27. Thử `api/v1/...` và `api/...` (không version) cũng 401 nhưng thân **rỗng** (0 byte) —
    khác cách 401 của `api/v2/webhooks`. Chưa rõ đây là cơ chế bảo vệ thật hay lại là biến thể của
    hiện tượng "401 khi không khớp route" đã ghi ở `BUG-MYM-002` — **không đủ bằng chứng để log bug
    mới**, chỉ ghi lại quan sát.
  - **Kết luận:** không tái hiện được đường tấn công giả danh worker Python để tiêm kết quả giả vào
    hệ thống bằng request đơn giản. Câu hỏi gốc (có lớp bảo vệ HMAC/secret thật không) **vẫn chưa
    biết cơ chế chính xác**, nhưng rủi ro thực tế (khai thác được bằng request trần) **không xác
    nhận được** trong lượt kiểm tra này.
- **Q-MYM-27 (2 endpoint xuất Excel/CSV mở ẩn danh) — XÁC NHẬN AN TOÀN:**
  - Gọi `GET api/identity/users/export-as-excel` và `export-as-csv` không kèm `token` → **400 Bad
    Request**, JSON envelope ABP chuẩn, thông báo rõ **"The Token field is required"** — đúng khớp
    giả thuyết gốc: ABP dùng **token tải một lần**, không phải mở hoàn toàn.
  - Gọi lại kèm `token` giả (`QA-AUTOTEST-fake-token-000000`) → **401 Unauthorized**, thân rỗng —
    xác nhận token **có được validate giá trị thật**, không phải chỉ kiểm tra có mặt.
  - **Không có bất kỳ dữ liệu người dùng thật nào bị trả về** ở cả hai lượt gọi (D-04 — không phát
    sinh rủi ro lộ PII trong lúc kiểm tra).
  - **Kết luận:** cơ chế bảo vệ hoạt động đúng như ABP tài liệu hoá — **không phải lỗ hổng**.
- **Hệ quả:** không log bug mới nào từ lượt kiểm tra bảo mật này. Đóng Q-MYM-27 hoàn toàn. Q-MYM-26
  đóng phần "có khai thác được bằng request trần không" (không) — phần "cơ chế bảo vệ chính xác là
  gì" vẫn treo, không chặn.

---

### D-24 · Q-MYM-04 — xác nhận bằng network log thật: hệ khách (client) gọi tạo phiên TRƯỚC, MyMeeting không chủ động hỏi sang
- **Chốt:** 2026-08-25 · tự kiểm chứng qua Playwright (mock `integration-sandbox.ddns.net`, tài
  khoản `hkg_admin`), không suy đoán từ tài liệu.
- **Cách làm:** tạo cuộc họp mới trên mock, xác nhận `Phiên họp: chưa có` (chưa gọi MyMeeting) →
  bấm vào "3. Diễn biến" → bắt network log **đúng thời điểm** phiên được tạo.
- **Thứ tự request quan sát được:**
  1. `GET /api/v2/sessions?external_meeting_id={mã}` — client kiểm tra phiên đã tồn tại chưa
  2. `POST /api/v2/sessions` — chưa có thì client tự tạo, truyền `external_meeting_id`
  3. `GET /api/v2/sessions/{id}` — lấy chi tiết phiên vừa tạo
- **Kết luận:** đúng khớp gợi ý cũ từ Swagger đối tác ("hệ khách truyền id cuộc họp của họ vào
  `POST /api/v2/sessions`") — giờ **xác nhận bằng hành vi thật**, không còn là suy luận từ tài liệu.
  **Client (hệ khách) là bên chủ động gọi tạo phiên trước; MyMeeting không hỏi sang.**
- **Giới hạn của phép đo này:** đây là hành vi của **mock do chính team mình dựng** (dùng làm tham
  chiếu thiết kế) — không phải bằng chứng trực tiếp rằng hệ khách thật "Ecabinet" sẽ lập trình đúng
  y hệt thứ tự này. Nhưng vì mock được dựng đúng theo hợp đồng Swagger đã cấp cho đối tác, đây là
  pattern **được khuyến nghị/kỳ vọng**, đủ để thiết kế test tiếp theo.
- **Ảnh hưởng:** đóng Q-MYM-04 hoàn toàn — không còn nhánh nào treo.

---

### D-25 · Chạy lại case bị BLOCKED do thiếu `Audios/`/token DEV — phát hiện thêm bug, phát hiện dữ liệu TC bị hỏng
- **Chốt:** 2026-08-25 · QA yêu cầu "cả 2 đợt luôn" sau khi phát hiện `Audio_data_test/Audios/` đã có
  trên máy (trái với ghi chú cũ 22/08 "vẫn thiếu").
- **Lấy token thật:** `ACCESS_TOKEN` (user_QC) và `ACCESS_TOKEN_DEV` (user_DEV) lấy qua đăng nhập
  trình duyệt trực tiếp `mymeeting.vn` → đọc `localStorage['oidc.user:...']` → lưu vào
  `testcases/api-v2/.env.local` (gitignore, không commit — D-04).
- **MM_API_62 — chạy được, PHÁT HIỆN BUG THẬT:** bước 0 xác nhận `user_QC` và `user_DEV` **0 trùng
  task** (33 vs 39 task) — khác tenant thật, đóng dứt điểm phần "đo tenant" còn treo của Q-MYM-06.
  Bước 1: dùng `templateId` của tenant `user_DEV` khi tải file bằng token `user_QC` → **hệ chấp nhận
  (200), KHÔNG từ chối** — ghi thành **BUG-MYM-009** (High). Đã dọn task test ngay (D-01/D-02).
- **MM_API_47 — vẫn BLOCKED, lý do khác với trước:** `Audios/` giờ có nhưng chỉ chứa file `.mp3` —
  case này cần **file `.m4a` thật** để dựng lại đúng lỗi prod, và máy không có `ffmpeg` để tạo m4a
  hợp lệ. Không dùng file giả đổi đuôi (`K-02` — dữ liệu thăm dò tổng hợp vẫn phải là file audio thật
  hợp lệ, không phải giả danh định dạng).
- **⚠ Phát hiện quan trọng — dữ liệu TC bị hỏng (không phải mới gây ra, có từ trước):** khi tra cứu
  tiền đề của các case UC-10 (MM_API_151, 152, 153…) trong `tc-data/`, phát hiện **~50 chỗ** (rải
  khắp cả 4 file `part1-4.js`) tham chiếu case tiền đề bị hỏng dạng
  `«««...MM_API_102»»»...{số}»»` — không phải case `MM_API_102` thật (case đó là lọc `Status`, không
  liên quan giọng nói). Xác nhận qua `git log -p`: lỗi này **có sẵn từ commit `d225b25`**
  ("ap toan bo 33 phat hien review cua Jordan — 160 -> 175 TC") — nhiều khả năng một lượt
  tìm-thay-thế để renumber ID sau khi chèn case mới bị lỗi regex, làm mất ID gốc, chỉ còn lại 1 chữ
  số cuối sống sót. **Không đoán lại ID gốc** (K-01) — cần điều tra riêng, không chặn ngay các case
  khác nhưng chặn toàn bộ nhóm UC-10 phụ thuộc case tiền đề bị hỏng.
- **5 case tenant-chéo còn lại — đã chạy tiếp trong cùng lượt:**
  - **MM_API_12** — PASS, dùng lại bằng chứng bước 0 của MM_API_62 (0 trùng `task_id`, 33 vs 39 task)
  - **MM_API_43** — PASS: `GET /api/v2/sessions/{id tenant DEV}` bằng token QC → 404
    `"Không tìm thấy phiên"`, không lộ dữ liệu
  - **MM_API_78** — PASS: `GET /api/v2/processing/status/{taskId tenant DEV}` bằng token QC → 404
  - **MM_API_143** — PASS: `PUT /api/v2/templates/{templateId tenant DEV}` bằng token QC → 404.
    Đáng chú ý: CRUD `/templates/{id}` bảo vệ đúng theo tenant — khoanh vùng lỗ hổng BUG-MYM-009 nằm
    riêng ở endpoint `/processing/file`, không phải toàn bộ tài nguyên `template`
  - **MM_API_170** — **không kiểm chứng được như thiết kế TC**: tra `api/abp/api-definition` thấy
    `PATCH /api/v2/speakers/by-task/{taskId}/{diarizationSpeakerId}` nhận `UpdateSpeakerRequestDto`
    **không có trường nào nhận `speaker_id` của hồ sơ khác** — gửi `speaker_id` bị **bỏ qua hoàn
    toàn, không báo lỗi, không exception**; API chỉ đổi `name` của hồ sơ diarization **của chính
    mình**. Tức bản thân endpoint **không có khả năng** gán hồ sơ người nói từ tenant khác — an toàn
    theo thiết kế (không có field để khai thác), nhưng đây **không phải bằng chứng đã kiểm cơ chế
    chặn tenant** như TC yêu cầu, vì chưa từng có cơ hội chạm tới logic đó. TC này dựa trên giả định
    sai về hợp đồng API — cần viết lại theo đúng khả năng thật của endpoint, hoặc đóng là
    "không áp dụng" nếu xác nhận không có đường nào khác để gán chéo.
  - **⚠ Sự cố trong lúc dò cấu trúc payload của MM_API_170:** thử `{name, speaker_id}` để xác định
    field đúng vô tình gọi PATCH **thành công (200)** trên hồ sơ thật "Hiếu" (task
    `61d0f2fd-ab5a-28aa-4301-3a232a591e78`, `SPEAKER_03`) — đổi `name` thành chuỗi thăm dò và **tự
    động đổi `status` từ `pending_review` sang `active`** (side effect không khai báo của chính API,
    không có field nào để đặt lại). Đã khôi phục `name` về "Hiếu" ngay lập tức. **`status` KHÔNG khôi
    phục được** — đã thử gửi lại `status`/`enrollment_confirmed`, endpoint bỏ qua, luôn trả về
    `active`. Đây là thay đổi thật, còn tồn tại trên dữ liệu thật của tenant `user_QC`.
  - **QA đánh giá 2026-08-25: không nghiêm trọng** — môi trường staging/test (D-09), không phải hệ
    thật của khách. Không cần báo Dev khôi phục `status`. Ghi nhận lại để biết bản chất API (bỏ qua
    field lạ + tự đổi status khi update) — có thể liên quan tới cách hệ xử lý "xác nhận hồ sơ giọng
    nói", đáng lưu ý nếu sau này test trên môi trường có dữ liệu thật hơn.
- **MM_API_47 gỡ BLOCKED, chạy PASS** — xem mục riêng bên dưới (cần cài `ffmpeg`, QA duyệt).
- **3 case tải nặng (499/500/501 MB, QA duyệt tải lên staging trong chính lượt này):**
  - Xác định đúng ID qua nội dung (không theo số thứ tự folder gây nhầm giữa 2 tài liệu):
    **MM_API_54** (499MB) · **MM_API_55** (500MB, chạy cả 2 cách hiểu byte) · **MM_API_56** (501MB)
  - Sinh file bằng cách nối lặp nội dung `Audio_data_test/Audios/full.mp3` tới đúng số byte mục
    tiêu (không phải audio hợp lệ về nội dung, nhưng đúng tinh thần TC "nối nhiều lần file thật" —
    case này kiểm biên dung lượng, không kiểm nội dung âm thanh)
  - Ghi số task đang `running` trước khi bắn: **1** (không phải của mình, đã biết trước khi chen vào)
  - **MM_API_54 (499MB): PASS** — 200, chấp nhận, 48,5s tải lên. Đã xoá + verify 404
  - **MM_API_55 (500MB): PASS** — CẢ HAI cách hiểu (524.288.000 byte và 500.000.000 byte) đều 200,
    chấp nhận. Hai kết quả GIỐNG NHAU → chưa xác định được hệ tính theo 1024 hay 1000 (Q-MYM-35 vẫn
    treo), nhưng thu hẹp được: trần thật **≥ 524.288.000 byte**. Đã xoá cả 2 task + verify 404
  - **MM_API_56 (501MB): FAIL** — kỳ vọng 413, thực tế **500 Internal Server Error**, thân chung
    chung không nêu giới hạn. Vi phạm sàn bắt buộc (không được 5xx). Ghi **BUG-MYM-010** (Medium).
    Không tạo task, không cần dọn.
  - Đã xoá toàn bộ file tạm 499/500/501MB sau khi dùng xong.
- **10 case còn lại của folder 04 (không dính Q-MYM-50) — chạy tiếp 2026-08-25 lần 3:**
  - **MM_API_92, 173, 174: PASS** — kết quả task completed đủ trường, 2 task khác nhau không trùng
    dữ liệu (không phải đọc lại cache/kết quả cũ, `E-04` sạch)
  - **MM_API_133: vẫn BLOCKED, xác nhận đúng chứ không đoán** — `user_DEV` **CÓ** quyền
    `STTBusiness.Settings.Manage` (kiểm bằng `GET /api/permissions/user-permissions`), tức không
    phải tài khoản ít quyền hơn — case tự dừng đúng theo nhánh rẽ đã thiết kế, không có tài khoản nào
    để test chiều "bị từ chối vì thiếu quyền"
  - **MM_API_79, 85, 84: PASS** — task mới đúng `pending`/`completed_at=null`; `GET result` khi
    pending trả 403 kèm thông báo rõ ràng (không phải 200 rỗng gây hiểu lầm); xoá task xong `GET`
    trả 404 thật. **Lưu ý quy trình:** `DELETE tasks/{id}` khi task còn `worker_queued` trả 409 —
    phải gọi `DELETE .../cancel` trước rồi mới xoá được (khớp Q-MYM-43 đã ghi trước đó)
  - **MM_API_163: không kiểm chứng được như thiết kế** — thử `POST /speakers/auto-register` chỉ với
    `task_id` bị từ chối vì thiếu field, tra Swagger (`swagger.json`, key cấp sẵn trong `account.md`)
    xác nhận DTO thật cần `task_id` + `diarization_speaker_id` + `profile_name` + `samples[]` (mỗi
    sample là audio **đã cắt sẵn, base64**) — hoàn toàn khác mô tả TC gốc ("chỉ cần taskId"). Đây là
    lỗi thiết kế TC cùng loại với MM_API_170, không phải thiếu dữ liệu — **thêm vào phạm vi Q-MYM-50**
    dù không dính corruption ký tự, vì cùng bản chất "giả định sai về hợp đồng API"
  - **MM_API_162: cùng lý do trên — không chạy được**, cần thêm bước cắt audio theo mốc thời gian
    diarization rồi encode base64 (chưa làm — việc mới, ngoài phạm vi vá nhanh)
  - **MM_API_167: kết quả KHÔNG RÕ RÀNG, cần điều tra thêm** — `PATCH .../by-task/{taskId}/SPEAKER_11`
    (chọn nhánh chưa gán tên, tránh đụng lại các hồ sơ đã đặt tên thật) trả 200, tạo/cập nhật hồ sơ
    `speaker_id=4f40c4fb...`, nhưng gọi lại `GET .../result` **KHÔNG thấy `identified_speaker_name`
    đổi theo** như kỳ vọng của TC — nghi có độ trễ đồng bộ hoặc endpoint `/result` đọc từ bản ghi
    khác với endpoint `by-task`. **Phát hiện thêm:** hồ sơ `speaker_id` đó có `created_at` từ
    **2026-08-19** — tức PATCH không tạo mới mà **sửa một bản ghi draft đã có sẵn từ trước lượt test
    này**, không phải dữ liệu do QA tạo ra. Đã xoá hồ sơ đó sau khi kiểm xong (status vẫn là
    `draft`, chưa `active`/`confirmed`) — nhưng đây là xoá dữ liệu **không rõ nguồn gốc**, không phải
    quy trình dọn dẹp sạch theo D-01 thông thường (D-01 chỉ áp dụng cho dữ liệu QA tự tạo). Cần Dev
    xác nhận việc xoá này có ảnh hưởng gì không.
- **MM_API_156, 159: CHƯA CHẠY, để lại có chủ đích** — MM_API_159 tự bản thân stub cũ đã cảnh báo
  "ảnh hưởng toàn tenant — chờ QA scope riêng" (xoá TOÀN BỘ hồ sơ nháp của cả tenant, không chỉ của
  QA), không tự ý chạy dù đã có đủ token/dữ liệu. MM_API_156 phụ thuộc kết quả của 162 (cần task đã
  có mẫu nháp sinh ra) nên cũng chưa chạy được.
- **Việc còn lại sau lượt "chạy hết" hôm nay:**
  1. 5 case dính corruption ký tự thật (Q-MYM-50 gốc): MM_API_86, 142, 158, 161, 164 — chưa viết
     lại tiền đề
  2. MM_API_162, 163: cần logic cắt audio theo mốc + base64 encode — việc mới, ngoài Q-MYM-50 gốc
     nhưng cùng nhóm "TC giả định sai hợp đồng API"
  3. MM_API_156: phụ thuộc 162
  4. MM_API_159: cần QA duyệt phạm vi riêng (ảnh hưởng toàn tenant) trước khi chạy
  5. MM_API_167: cần điều tra thêm độ trễ đồng bộ giữa `by-task` và `result`, và xác nhận với Dev về
     việc xoá bản ghi draft có sẵn từ trước

---

### D-26 · Đóng dứt điểm Q-MYM-06 — MyMeeting KHÔNG có vai trò thấp quyền hơn "Quản trị tenant"
- **Chốt:** 2026-08-25 · QA (qua chat, trả lời trực tiếp)
- **Nội dung:** xác nhận **không có** tài khoản/vai trò nào thấp quyền hơn "Quản trị tenant"
  (`user_QC`, `user_DEV`) trong MyMeeting — không phải "chưa cấp", mà **sản phẩm không có vai trò đó**.
- **Hệ quả:**
  - Q-MYM-06 đóng hoàn toàn — không còn nhánh nào treo (nhánh chéo tenant đã đóng D-13/D-14/D-25;
    nhánh "vai trò thấp quyền hơn" đóng ở đây).
  - **MM_API_133 chuyển từ BLOCKED (chờ dữ liệu) sang N/A (không áp dụng được)** — không phải thiếu
    tài khoản tạm thời, mà **không có đối tượng để test theo đúng thiết kế case** (case giả định có
    vai trò "ít quyền hơn" nhưng sản phẩm không có vai trò đó). Không tính vào tổng case còn treo.
  - Case `[R2] Cổng 443 + thiếu quyền` (MM_API_10, đã PASS trước đó) đã tự phủ được phần "phản ứng
    khi thiếu quyền" theo cách khác (dùng chính `user_QC` gọi endpoint `finetune/settings` không có
    quyền finetune) — nghiệp vụ "bị từ chối vì thiếu quyền" **không hoàn toàn chưa được kiểm**, chỉ
    là không kiểm được qua đúng kịch bản "tài khoản vai trò thấp hơn" mà MM_API_133 hình dung.
- **22 case còn lại của folder 04** phần lớn vướng chuỗi tiền đề bị hỏng (Q-MYM-50) hoặc cần logic
  mới hoàn toàn (chưa từng có code test thật, chỉ là stub BLOCKED) — QA đã đồng ý để riêng, xem
  Q-MYM-50.
- **MM_API_47 — gỡ BLOCKED, chạy PASS (2026-08-25 lần 2):** QA duyệt cài `ffmpeg` (winget,
  `Gyan.FFmpeg`) để tự sinh file `.m4a` **thật, hợp lệ** (không phải đổi đuôi giả — `K-02`): tông
  440Hz, 15 giây, AAC thật, mã hoá bằng `ffmpeg -f lavfi -i sine=... -c:a aac`. Tải lên
  `POST /api/v2/processing/file` → **200, xử lý bình thường tới `completed`, không lỗi**. Đã dọn
  (`DELETE` + verify 404).
  - **Kết luận:** M4A **có được hỗ trợ thật** khi file hợp lệ — khớp tài liệu kiến trúc, không khớp
    FAQ (Q-MYM-07 vốn đã đóng theo hướng này ở D-19). Củng cố thêm: lỗi `.m4a` chết "Format not
    recognised" trên prod (ứng viên bug #1, `defects/BUG-LIST.md`) **chắc chắn là bug thật ở file cụ
    thể** (encoder lạ, container M4A biến thể, hay file hỏng cục bộ) — không phải do hệ chặn cả định
    dạng M4A nói chung. Nâng độ tin cậy của ứng viên #1, vẫn cần file `.m4a` gốc từ prod (11 MB) để
    dựng lại đúng, file tự sinh sạch không kích hoạt được lỗi.

---

### D-27 · Đóng Q-MYM-20 — MyMeeting log bug chung board ADO "Portal"
- **Chốt:** 2026-08-25 · QA (qua chat): "cùng với portal"
- **Nội dung:** Bug của MyMeeting log chung vào project ADO **Portal**, team **Portal Team** — cùng
  quy ước đã áp dụng cho MTTQ (`bug-routing.yml`). Không phải board riêng, không phải eCabinet.
- **Đã cập nhật:** `bug-routing.yml` § route `MyMeeting` — `adoProject: FILL_ME` → `Portal`,
  `adoTeam` → `Portal Team`.
- **QA cho biết đã tự log 10 bug (BUG-MYM-001..010) lên ADO trực tiếp** — chưa có số work item cụ
  thể để điền vào cột **ADO** của `defects/BUG-LIST.md` (H-04 yêu cầu link dạng
  `/_sprints/taskboard/...?workitem=<id>`). Cần QA cung cấp số work item từng bug (hoặc để trống tới
  khi có, không suy đoán số).
- **Ảnh hưởng:** đóng Q-MYM-20 hoàn toàn.
