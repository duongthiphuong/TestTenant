# Câu hỏi chưa ai chốt — MyMeeting (Bóc băng cuộc họp)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đang treo: 30 câu — 5 câu CHẶN (Q-MYM-04, Q-MYM-05, Q-MYM-29, Q-MYM-30, Q-MYM-36).**

Q-MYM-26 … Q-MYM-28 phát sinh từ lượt dò bề mặt API ngày 2026-08-19 — xem [`../API-MAP.md`](../API-MAP.md).
Q-MYM-31 … Q-MYM-34 phát sinh từ **bản Swagger đối tác dev cấp 2026-08-20** — xem `API-MAP.md` §9.
Q-MYM-35 · Q-MYM-36 phát sinh từ **review 33 phát hiện của Jordan** — xem `.claude/agent-memory/reviewer/project-mymeeting-api-tc-review.md` (bản review đầy đủ đã xoá khỏi cây làm việc sau khi áp hết, còn trong lịch sử git tại commit d225b25).
**Đã đóng:** Q-MYM-01 · Q-MYM-02 · Q-MYM-03 · Q-MYM-23 · Q-MYM-24 · Q-MYM-25 — xem `../decisions.md`.
Q-MYM-01/02 đóng ngày 2026-08-20: **staging, được mutate** (D-09) → 153/160 test case chạy được.

---

### Q-MYM-04 · Nhúng vào hệ khách bằng cách nào?
- **Điền vào:** `README.md` §1 — đoạn "Phạm vi đợt test này"
- **Phát sinh:** PO nói "tích hợp các UI/chức năng phiên họp trực tuyến, chi tiết bóc băng và cấu
  hình của bên mình vào hệ thống Họp không giấy" của khách, chưa nói hình thức
- **Vấn đề:** nhúng `iframe`? micro-frontend? Bên khách tự dựng UI rồi gọi API MyMeeting? Ai giữ
  phiên đăng nhập — SSO, token chuyển tiếp, hay người dùng đăng nhập hai lần? Người dùng bên khách
  ánh xạ sang **tenant** nào của MyMeeting? File ghi âm lưu ở bên nào?
- **Đã có câu trả lời một phần 2026-08-20 (Swagger đối tác):** khoá ánh xạ giữa hai hệ là
  **`external_meeting_id`** — hệ khách truyền id cuộc họp của họ vào `POST /api/v2/sessions`,
  MyMeeting tạo phiên **idempotent** theo id đó. Danh sách người dự đi kèm ngay trong payload
  (`participants[]` gồm `name`/`title`/`role`), và phiên nối sang task bóc băng qua
  **`full_pipeline_task_ids[]`**. Xem `API-MAP.md` §9.3.
- **Nhưng vẫn chưa biết:** ai gọi ai trước (hệ khách tạo phiên, hay MyMeeting hỏi sang?), người dùng
  bên khách ánh xạ sang **tenant** nào, phần UI nhúng bằng cách gì, ai giữ phiên đăng nhập. Swagger
  chỉ mô tả **hợp đồng REST**, không mô tả **cách nhúng giao diện** — mà PO nói đợt này nhúng cả UI.
- **Ảnh hưởng:** quyết định **toàn bộ hình dạng bộ test**. Nhúng `iframe` thì phải test cookie
  bên thứ ba, CSP, `X-Frame-Options`, kích thước khung; gọi API thì phải test hợp đồng và phân quyền
  chéo — hai bộ case gần như không giao nhau. **Không đoán được**: đây là hệ của đơn vị khác.
- **Cần ai trả lời:** kiến trúc sư bên mình **+ đầu mối kỹ thuật bên khách** (qua PM)

---

### Q-MYM-05 · Hệ Họp không giấy của khách là hệ nào, có môi trường thử không?
- **Điền vào:** `README.md` §2 — dòng "Vai trò phía hệ khách"; và §6 dòng "Hệ phía đối tác"
- **Phát sinh:** hệ đích là của **bên thứ ba, đơn vị khác phát triển** (chốt 2026-08-19). Trong
  `docs/` **không có một dòng nào** về hệ đó.
- **Vấn đề:** cần tối thiểu:
  - **tên hệ + đơn vị phát triển + đầu mối kỹ thuật** của họ
  - có **môi trường thử (sandbox)** không, hay chỉ có prod của khách?
  - **URL** môi trường có bản tích hợp
  - **tài khoản** trên hệ đó: người mở/chủ trì phiên họp trực tuyến · người xem-sửa transcript ·
    người tham dự thường (để kiểm *không* được thấy gì)
  - có **phiên họp mẫu** bật sẵn tính năng bóc băng không
  - **tài liệu tích hợp** của họ — API, sự kiện, định dạng, ai gọi ai
- **Ảnh hưởng:** **chặn nửa tích hợp**. Chỉ có tài khoản MyMeeting thì chỉ test được một bên, mà một
  bên chạy đúng **không chứng minh được gì** về tích hợp. Không có sandbox của họ thì phải dựng
  **mock** — và mock đó phải có người bên họ xác nhận là đúng, nếu không thì mình chỉ đang test
  chính giả định của mình.
- **Cần ai trả lời:** PM (để nối sang đơn vị phát triển hệ khách)

---

## 🟡 NHÓM KHÔNG CHẶN — ghi lại rồi làm tiếp

### Q-MYM-06 · Vai trò và phân quyền trong MyMeeting
- **Điền vào:** `README.md` §2 — bảng vai trò, cột "Làm được gì" và "Tài khoản test"
- **Phát sinh:** không có tài liệu phân quyền nào trong `docs/`; chỉ suy được từ schema là hệ đa tenant
- **Vấn đề:** ai được xem/sửa/xoá task của người khác trong cùng tenant? Ai được sửa **cấu hình**
  bóc băng? Người dùng tenant A gọi API lấy task của tenant B thì trả gì?
- **Đã đo được 2026-08-19 (thu hẹp câu hỏi):** mô hình quyền có thật và đặt tên rõ — 18 quyền
  `STTBusiness.*` (`API-MAP.md` §7.3). `user_QC` là **quản trị tenant**, có đủ 18 quyền đó
  (`../decisions.md` D-06). `task-board` có `scope:"tenant"` + `tenant_options` → **có khái niệm xem
  chéo tenant**.
- **Còn lại:** cần **tài khoản ít quyền hơn** trong cùng tenant, và **tài khoản ở tenant khác**. Hiện
  mọi case đều chạy bằng tài khoản có quyền — chưa chứng minh được chiều "không có quyền thì bị chặn".
- **Đã có thêm 2026-08-20:** dev cấp **tài khoản thứ hai** `user_DEV` (xem `account.md`). **Chưa đo
  quyền** — chạy `00 · Quyền của tài khoản hiện tại` bằng cả hai tài khoản rồi so. Nếu quyền khác
  nhau thì đây chính là tài khoản đã chờ từ đầu; nếu giống hệt thì vẫn chưa kiểm được gì.
- **Vẫn thiếu:** tài khoản ở **tenant khác** — không có thì không kiểm được cách ly giữa hai tenant.
- **Ảnh hưởng:** cả nhóm case phân quyền + IDOR. Cần **2 tài khoản khác chủ sở hữu** mới test được.
- **Cần ai trả lời:** Dev / BA

---

### Q-MYM-07 · Định dạng audio nào thực sự được hỗ trợ? — tài liệu mâu thuẫn, dữ liệu prod bác cả hai
- **Điền vào:** `README.md` §12 — bảng lỗi, dòng `Format not recognised`
- **Phát sinh:** ba nguồn nói ba kiểu:
  | Nguồn | Nói gì |
  |---|---|
  | `Hệ thống ASR - Vietnamese.pdf` §Luồng 1 | WAV, MP3, **M4A**, FLAC, OGG |
  | `FAQ Phần mềm Meeting Notes.docx` | chỉ MP3 và WAV |
  | dữ liệu prod 2026-07-10 | `.m4a` **được nhận lên** rồi **chết** lúc xử lý: `Format not recognised` |
- **Vấn đề:** danh sách đúng là gì? Nếu M4A không hỗ trợ thì **phải chặn ngay lúc tải lên**, không
  phải để chạy 27 giây rồi báo lỗi kỹ thuật. Còn nếu có hỗ trợ thì đây là bug thật.
- **Ảnh hưởng:** nhóm case định dạng + thông báo lỗi. Đây là ứng viên bug rõ ràng nhất hiện có,
  nhưng **chưa log** vì chưa qua cổng QA (`H-02`).
- **Cần ai trả lời:** Dev

---

### Q-MYM-08 · Giới hạn dung lượng và thời lượng file
- **Điền vào:** `README.md` §12 — bảng số đo, dòng "Dung lượng file"
- **Phát sinh:** prod đã chạy file **293,66 MB** và audio **213 phút**; không tài liệu nào ghi trần
- **Vấn đề:** trần dung lượng bao nhiêu MB, trần thời lượng bao nhiêu phút? Vượt thì trả mã lỗi gì,
  chặn ở đâu (trình duyệt / API / worker)? File 0 byte thì sao?
- **Ảnh hưởng:** không có con số thì **không viết được case biên** — mà case biên là phần lớn giá trị
  của lane `api`.
- **Cần ai trả lời:** Dev

---

### Q-MYM-09 · Các con số 95% / 90% / 85% / 75% có phải cam kết nghiệm thu không?
- **Điền vào:** `README.md` §11 — gạch đầu dòng "Không tự chọn ngưỡng chất lượng"
- **Phát sinh:** `He-Thong-Meeting-Notes-...pdf` §Đánh Giá Hiệu Suất: 95% độ chính xác chuyển đổi ·
  90% nhận dạng người nói · 85% trích xuất nhiệm vụ · 75% xử lý thời gian thực (độ trễ < 2 giây)
- **Vấn đề:** đây là **tài liệu giới thiệu/bán hàng**. Nó là cam kết để nghiệm thu, hay chỉ là con số
  tiếp thị? Nếu là cam kết thì **đo bằng công thức nào** (WER? CER? "độ chính xác" tính ra sao?), đo
  trên bộ audio nào?
- **Ảnh hưởng:** `K-01`. Chưa chốt thì QA **chỉ được báo số đo, không được chấm đạt/không đạt**.
  Chưa chặn đợt này (đợt này test tích hợp), nhưng **chặn đợt test chất lượng sau khi train model** —
  nên hỏi sớm.
- **Cần ai trả lời:** PO — có thể phải hỏi lên khách

---

### Q-MYM-10 · "Xử lý 20–50% thời lượng" là cam kết hay mô tả? Và cùng một file chạy hai lần có được phép lệch không?
- **Điền vào:** `README.md` §12 — bảng số đo, dòng "Realtime factor (biên)"
- **Phát sinh:** dữ liệu prod: trung vị 29,8% (đúng như tài liệu), nhưng **max 248,6%**; và cùng file
  `hn bcdtinh...wav` chạy hai lần ra **1h18m** vs **26m29s** — lệch ~3 lần
- **Vấn đề:** ngưỡng thời gian xử lý là cam kết hay chỉ là mô tả? Dao động bao nhiêu là bình thường
  (phụ thuộc hàng đợi, GPU đang bận, model khác nhau)? Có SLA cho thời gian chờ hàng đợi không?
- **Ảnh hưởng:** `E-04`. Chưa chốt thì **mọi so sánh giữa hai lượt chạy đều vô nghĩa** — không kết
  luận được "chậm hơn lần trước → có bug".
- **Cần ai trả lời:** Dev

---

### Q-MYM-11 · Task chết vì worker khởi động lại — có retry / resume không?
- **Điền vào:** `README.md` §12 — bảng lỗi, dòng `Task interrupted by application restart`
- **Phát sinh:** 5 task prod chết vì lý do này, đều là file lớn (173 MB, 183 MB); **cùng một file
  `AGS.m4a` thử lại 3 lần đều chết**
- **Vấn đề:** hệ thống có tự chạy lại không, hay người dùng phải tự tải lên lại? Có resume từ giữa
  chừng không? Deploy giữa lúc có task đang chạy thì quy trình là gì? File càng lớn càng dễ dính —
  có trần thời gian chạy nào không?
- **Ảnh hưởng:** ảnh hưởng thẳng tới trải nghiệm của khách trong cuộc họp thật, và tới cách QA đọc
  một FAIL: `Environment Issue` hay `Application Bug` (`E-05`).
- **Cần ai trả lời:** Dev / DevOps

---

### Q-MYM-12 · Huỷ task thì worker có dừng thật không?
- **Điền vào:** `README.md` §4.1 — bảng trạng thái, dòng `RunStatus = 4 Cancelled`
- **Phát sinh:** 6 task prod ở trạng thái `cancelled`, có task chạy tới **23 phút 22** rồi mới huỷ
- **Vấn đề:** bấm huỷ thì worker Python dừng ngay hay chạy nốt rồi vứt kết quả? GPU có được giải
  phóng không? Huỷ rồi có tải lại file đó được không? Task `cancelled` có `AudioDurationSeconds`
  rỗng — người dùng thấy gì trên UI?
- **Ảnh hưởng:** nhóm case vòng đời task; cũng liên quan `D-01` (huỷ rồi dữ liệu còn nằm lại không).
- **Cần ai trả lời:** Dev

---

### Q-MYM-13 · `UiStatus = 'unknown'` xảy ra khi nào, UI hiển thị gì?
- **Điền vào:** `README.md` §4.1 — sơ đồ, nhánh `unknown`
- **Phát sinh:** `20260710_task_status_view.sql` có nhánh `ELSE 'unknown'`, tức tồn tại tổ hợp không
  phân loại được. Dữ liệu prod 51 task **không có** ca nào rơi vào đây → nhánh này chưa từng được thử.
- **Vấn đề:** tổ hợp `(DispatchStatus, RunStatus)` nào rơi vào `unknown`? UI hiển thị chữ gì? Người
  dùng làm gì tiếp được? Ngoài ra: cách suy trạng thái đang dựa vào **hậu tố chuỗi** `_queued` và
  **dò chuỗi trong JSON** (khớp cả `"status":"running"` lẫn `"status": "running"`) — hai cách này
  hỏng lặng lẽ khi định dạng đổi.
- **Ảnh hưởng:** đây là **ma trận trạng thái** — thứ đắt giá nhất để test ở tầng tích hợp, vì nó nằm
  đúng chỗ hai hệ giao nhau.
- **Cần ai trả lời:** Dev

---

### Q-MYM-14 · Phiên họp trực tuyến — nhiều client, mất mạng, kết thúc phiên
- **Điền vào:** `README.md` §4.3 — đoạn "Điểm chưa rõ"
- **Phát sinh:** kiến trúc ghi "chỉ 1 client được stream audio mỗi phiên, các client khác ở chế độ
  quan sát", nhưng không mô tả tình huống hỏng
- **Vấn đề:**
  - Client đang stream rớt mạng / đóng tab → phiên đi về đâu? Ai giành được quyền stream tiếp?
  - Hai client cùng xin quyền stream một lúc thì sao?
  - Kết thúc phiên, hệ thống bóc băng lại **từ nguồn nào** — file ghi âm cả phiên, hay ghép các đoạn
    đã stream? Nếu giữa chừng mất mạng thì bản cuối có thủng đoạn không?
  - Kết quả "tạm" (giai đoạn 1) bị thay bằng kết quả "cuối" (giai đoạn 2) — nếu người dùng đang sửa
    tay đúng đoạn đó thì sửa đổi có bị đè không?
- **Đã có một phần 2026-08-20 (Swagger đối tác):** bề mặt đối tác chỉ có **3 endpoint** cho phiên
  trực tuyến — `GET /sessions`, `POST /sessions`, `GET /sessions/{id}`. `SessionDto` trả về
  `status` · `is_active` · `is_recording` · `host_client_id` · `actual_start_time/end_time` ·
  `total_transcriptions` · **`full_pipeline_task_ids[]`** (kết thúc phiên → sinh task bóc băng, id
  nằm ở đây) · `audio_download_url` · `live_brief_*`.
- **Vẫn trắng:** `host_client_id` chính là "audio-active-client" trong tài liệu kiến trúc — nhưng
  **không có endpoint nào để giành/nhường quyền stream** trong bề mặt đối tác. Vậy việc đó làm qua
  **SignalR**, không qua REST → **không test được bằng Postman**, phải lái trình duyệt hoặc có client
  SignalR riêng. Đây là phần khó nhất của đợt test và hiện chưa có đường vào.
- **Ảnh hưởng:** đây là **trọng tâm đợt test**; thiếu định nghĩa thì không biết kỳ vọng là gì, mọi
  FAIL đều thành `Requirement Unclear`.
- **Cần ai trả lời:** BA / Dev

---

### Q-MYM-15 · "Cấu hình" gồm những gì?
- **Điền vào:** `README.md` §1 (đoạn cuối) và §3 — dòng "Cấu hình"
- **Phát sinh:** PO liệt kê "cấu hình" là một trong ba thứ cần nhúng vào hệ khách, không nói nội dung
- **Vấn đề:** cấu hình gồm những mục nào? Tài liệu kiến trúc có nhắc: bật/tắt tăng cường audio,
  ngưỡng phân tách người nói, kích thước đoạn, timeout, bật/tắt hiệu chỉnh tiếng Việt, chọn mẫu biên
  bản. Mục nào lộ ra cho người dùng cuối? Ai sửa được? **Đổi cấu hình lúc đang có task chạy thì task
  đó theo cấu hình cũ hay mới?**
- **Đã dò được 2026-08-19 (thu hẹp câu hỏi):** một phần cấu hình **đặt được theo từng lần tải file**,
  không chỉ ở màn Cấu hình. `POST /api/v2/processing/file` nhận 16 tham số, trong đó có:
  `useEnhancer` (bật/tắt tăng cường audio) · `identificationThreshold` + `identificationMargin`
  (**ngưỡng nhận dạng người nói**) · `phase2MinSeconds`/`MaxSeconds`/`GapSeconds` (giai đoạn 2 của
  bóc băng thời gian thực) · `templateId` + `templateSystemPrompt` (**ghi đè prompt hệ thống của AI**)
  · `diagnostic` · `priority` · `includeSpeakersSnapshot` · `meetingMetadata`.
  Danh sách đầy đủ nằm trong request `09 · Tải file audio lên` của bộ Postman.
- **Câu hỏi thu hẹp lại thành:** mục nào **lộ ra cho người dùng cuối**, mục nào chỉ có ở API? Giá trị
  hợp lệ của `priority` là gì? Đổi cấu hình ở màn Cấu hình có ghi đè tham số truyền lúc tải lên không,
  hay ngược lại? Và **`templateSystemPrompt` cho người dùng truyền thẳng prompt vào AI** — có giới
  hạn gì không, ai được dùng?
- **Ảnh hưởng:** một trong ba module trọng tâm mà hiện chưa viết được case nào.
- **Cần ai trả lời:** BA / Dev

---

### Q-MYM-16 · Bộ audio test: được dùng không, được commit không, xoá bằng gì?
- **Điền vào:** `README.md` §7 — bảng fixture, cột "Ai chịu trách nhiệm" và "Cờ dọn"
- **Phát sinh:** `Audio_data_test/Audios/` có **7 file, 738 MB**, tên là ghi âm họp thật
  ("Họp tiến độ 14072026", "team phát triển - họp tiến độ 2026-06-06"). Trong `docs/` còn **~2 GB**
  audio/dự án Audacity nữa, gồm "Cuộc họp 15.4 … Điện Biên".
- **Vấn đề:** còn hai việc phải trả lời:
  1. **Được phép dùng** ghi âm họp thật làm dữ liệu test không (có dữ liệu cá nhân, giọng nói, nội
     dung nội bộ)? Bộ audio **không nằm trong git** (`../decisions.md` D-04) nên trả lời "không"
     thì chỉ cần xoá trên máy, không phải viết lại lịch sử repo.
  2. **Dọn thế nào:** task/transcript QA tạo trên hệ thống xoá bằng API nào? Có xoá hẳn không hay chỉ
     `IsDeleted = 1` (schema có cột này)? Không có đường xoá thì không chạy được batch lớn
     (`D-01`, `D-02`).
- **Đã chốt:** việc commit audio vào git — có, xem `../decisions.md` D-04 (2026-08-19).
- **Ảnh hưởng:** chặn việc chạy nhiều lần; và rủi ro pháp lý nếu commit nhầm.
- **Cần ai trả lời:** PO (mục 1, 2) · Dev (mục 3)

---

### Q-MYM-17 · Bốn thứ chưa rõ còn trong phạm vi đợt này không
- **Điền vào:** `README.md` §3 — bảng module, cột "Trong phạm vi đợt này" cho 4 dòng tương ứng
- **Phát sinh:** tài liệu mô tả đầy đủ nhưng PO chỉ nêu ba trọng tâm
- **Vấn đề:** còn trong phạm vi hay không:
  - **Hồ sơ giọng nói** — đăng ký mẫu 2–3 phút để gọi đúng tên người nói (nếu có thì phải chuẩn bị
    người thu mẫu, không tự sinh được)
  - **Mẫu biên bản tuỳ chỉnh** (template) + phần tóm tắt AI
  - **Chế độ chẩn đoán** `diagnostic=true`
  - **OCR** — bề mặt API có cả nhóm OCR (`api/ocrs/analyze`, `api/files/scan-citizen-id-qr`,
    `ocr-data-types`) mà **không tài liệu nào nhắc tới**; là chức năng của sản phẩm này hay dùng
    chung khung với sản phẩm khác?
  - **Trợ lý hỏi đáp + đồ thị tri thức** (`assistant/message`, `build-kg`, `graphrag`) — cũng không
    có trong tài liệu, nhưng có 20+ endpoint
  - **Có tồn tại một file «danh sách chức năng» chính thức không** — hiện `docs/` không có; bảng §3
    đang dựng từ tài liệu mô tả và từ bề mặt API dò được
- **Ảnh hưởng:** phạm vi. Không chốt thì hoặc test thừa, hoặc bỏ sót rồi khách hỏi.
- **Cần ai trả lời:** PO

---

### Q-MYM-18 · Kết quả trả về hệ khách bằng đường nào — webhook hay họ tự hỏi?
- **Điền vào:** `README.md` §4.1 — sơ đồ, mũi tên "kết quả / lỗi" từ worker về .NET
- **Phát sinh:** `FAQ ...docx` nhắc "webhook thông báo hoàn thành"; view CSDL cho thấy .NET lưu
  `CompletionTaskStatusJson` — tức có nhận kết quả về, nhưng không rõ cơ chế
- **Vấn đề:** webhook hay polling? Webhook thì có ký (HMAC) không, TTL bao lâu, bên nhận trả 500 thì
  retry mấy lần, có gửi trùng không? Hai task xong gần nhau thì thứ tự có đảm bảo không? Webhook về
  **trước khi** bên nhận kịp lưu `task_id` thì sao?
- **Ảnh hưởng:** nhóm case đắt nhất của tầng tích hợp và hay bị bỏ quên nhất.
- **Cần ai trả lời:** Dev hai bên

---

### Q-MYM-19 · Phiên bản model hiện tại và lịch train lại
- **Điền vào:** `README.md` §11 — gạch đầu dòng "Model sẽ được train lại giữa chừng"
- **Phát sinh:** PO nói sẽ train lại model rồi mới test chất lượng; tài liệu nhắc nhiều model
  (Faster-Whisper, PhoWhisper, Wav2Vec2, Qwen3:8B cho tóm tắt) — một dữ liệu prod ghi meeting tên
  "test (gemma)", tức **đã từng đổi model giữa chừng**
- **Vấn đề:** hiện đang chạy model nào cho từng bước? API có trả về phiên bản model không? Train xong
  dự kiến khi nào? Khi đổi model có thông báo cho QA không?
- **Ảnh hưởng:** `E-02`/`E-04`. Model đổi mà không ai báo thì số liệu nhảy và QA đổ oan cho dev —
  đây là nguyên nhân số một của "bug ma" ở dự án AI.
- **Cần ai trả lời:** Dev AI

---

### Q-MYM-20 · Log bug của MyMeeting vào board nào?
- **Điền vào:** `README.md` §9; và `bug-routing.yml` — khoá `adoProject` của route `MyMeeting`
- **Phát sinh:** `bug-routing.yml` đang để `FILL_ME` (cố ý, để `log-bug` dừng lại hỏi)
- **Vấn đề:** MyMeeting có ADO project riêng, hay log chung với board nào sẵn có? **Bug
  tích hợp** thì thuộc bên nào — ai quyết?
- **Ảnh hưởng:** log nhầm board thì dev không thấy, bug nằm im.
- **Cần ai trả lời:** PM

---

### Q-MYM-21 · Xin bản gốc 3 tài liệu bị cắt lề
- **Điền vào:** `README.md` §4.4 (ghi chú nguồn) và §8 — bảng tài liệu, dòng cuối
- **Phát sinh:** `FAQ-ASR.pdf`, `Hệ thống ASR - Lowtech.pdf`, `Hệ thống ASR - Quy trình tạo báo
  cáo.pdf` là **ảnh chụp màn hình bị cắt mất lề phải**, không có lớp văn bản; đọc được ~70%
- **Vấn đề:** xin bản `.docx`/`.md` gốc, hoặc bản PDF xuất đúng khổ. Riêng "Quy trình tạo báo cáo"
  là tài liệu mô tả cách sinh biên bản tóm tắt — sẽ cần khi test chất lượng ở đợt sau.
- **Ảnh hưởng:** nhỏ lúc này, nhưng chặn việc viết case cho phần tóm tắt AI.
- **Cần ai trả lời:** người gửi tài liệu

---

### Q-MYM-22 · Rate limit, số task đồng thời, hàng đợi
- **Điền vào:** `README.md` §12 — bảng số đo (thêm dòng "Giới hạn đồng thời")
- **Phát sinh:** `FAQ ...docx` nhắc "giới hạn tần suất" và hàng đợi theo độ ưu tiên; phần cứng nêu
  **1 GPU A100**
- **Vấn đề:** bao nhiêu request/phút? Bao nhiêu task chạy song song trên 1 GPU? Hàng đợi đầy thì từ
  chối hay xếp hàng vô hạn? Vượt giới hạn trả `429` kèm `Retry-After` không?
- **Ảnh hưởng:** automation bắn nhanh rất dễ đụng giới hạn rồi bị đọc nhầm thành lỗi sản phẩm.
  Cũng liên quan: **case tải nặng không được tự chạy** khi chưa có đồng ý rõ ràng.
- **Cần ai trả lời:** Dev / DevOps

---

### Q-MYM-26 · Ba webhook mở ẩn danh — bảo vệ bằng gì?
- **Điền vào:** `API-MAP.md` §4.1
- **Phát sinh:** metadata `api/abp/api-definition` ghi `allowAnonymous: true` cho:
  `POST api/v{version}/processing/webhooks/python-completion` ·
  `POST api/v{version}/summary/webhooks/meeting-note-completion` ·
  `POST api/v{version}/finetune/webhooks/convert-completion`
- **Vấn đề:** đây là đường worker Python báo kết quả về. Ẩn danh không tự nó là lỗi — nhưng phải có
  lớp bảo vệ khác: chữ ký HMAC? secret trong header? chặn IP ở tầng mạng? Nếu không có lớp nào thì
  người ngoài **gửi được kết quả bóc băng giả** vào hệ thống.
- **Chưa tự kiểm chứng** — thử gọi là chạm lane `security`, mà lane đó có gate cứng và chưa được bật.
- **Ảnh hưởng:** nếu không có bảo vệ thì đây là lỗ hổng nghiêm trọng, và nó nằm **đúng chỗ hai hệ
  giao nhau** — chỗ đợt test này nhắm vào.
- **Cần ai trả lời:** Dev / bảo mật

---

### Q-MYM-27 · Endpoint xuất danh sách người dùng mở ẩn danh
- **Điền vào:** `API-MAP.md` §4.2
- **Phát sinh:** `GET api/identity/users/export-as-excel` và `export-as-csv` có
  `allowAnonymous: true`
- **Vấn đề:** ABP **thường** để ẩn danh nhưng chặn bằng **token tải một lần** sinh từ một lời gọi đã
  xác thực. Đúng vậy không? Nếu không thì đây là đường lộ dữ liệu người dùng.
- **Chưa tự kiểm chứng** — nếu không có token thì lượt thử sẽ kéo về **dữ liệu người dùng thật**
  (`D-04`). Cần dev xác nhận trước.
- **Cần ai trả lời:** Dev

---

### Q-MYM-28 · `api/files/{id}/public-download` — file ghi âm có nằm trong diện này không?
- **Điền vào:** `API-MAP.md` §4.3
- **Phát sinh:** `GET api/files/{id}/public-download` có `allowAnonymous: true`
- **Vấn đề:** endpoint này phục vụ loại file nào — chỉ logo/ảnh thương hiệu, hay cả **file ghi âm
  cuộc họp**? `id` là GUID hay số tăng dần? Có TTL không? Nếu audio nằm trong diện này thì biết
  `id` là tải được ghi âm cuộc họp mà không cần đăng nhập.
- **Đã quan sát 2026-08-19:** SPA gọi endpoint này cho **ảnh thương hiệu** — và gọi **3 lần mỗi lần
  tải trang**, cả 3 đều trả **404** (`api/files/5e483d72-…/public-download`). Tức có một file ảnh
  được cấu hình nhưng không tồn tại. Chuyện nhỏ, nhưng nó chứng minh `id` là **GUID** và endpoint
  dùng cho ảnh; vẫn chưa loại trừ được audio.
- **Ảnh hưởng:** liên quan trực tiếp tới `D-04` và tới việc khách là cơ quan nhà nước.
- **Cần ai trả lời:** Dev

---

### Q-MYM-29 · 🔴 CHẶN — Ai làm phần ghép nối giữa hai hệ?
- **Điền vào:** `README.md` §9 — đoạn "Bug tích hợp thuộc bên nào"; và `defects/BUG-LIST.md` phần đầu
- **Phát sinh:** hỏi PO 2026-08-19, trả lời **chưa biết**. Hệ Họp không giấy của khách do **đơn vị
  khác** phát triển.
- **Vấn đề:** ba khả năng, mỗi khả năng ra một bộ test khác nhau:
  1. **Bên mình làm cả hai đầu** — viết luôn phần gọi sang/nhận từ hệ khách. QA test được đầu-cuối,
     bug log về board MyMeeting.
  2. **Mỗi bên một đầu** — mình làm API + UI nhúng, bên khách tự gọi vào. QA **chỉ test được nửa của
     mình**; nửa kia phải mock, và mock phải có bên họ xác nhận.
  3. Thuê ngoài / bên thứ ba làm phần ghép.
- **Hỏi kèm:** có **tài liệu hợp đồng tích hợp** được hai bên thống nhất bằng văn bản chưa, hay mới
  trao đổi miệng? Ai là người quyết khi hai bên đổ lỗi cho nhau?
- **Ảnh hưởng:** quyết định **phạm vi test được tới đâu** và **bug đi về đâu**. Bug tích hợp không rõ
  chủ là loại trôi lâu nhất — mà đây là loại bug đợt này sinh ra nhiều nhất.
- **Cần ai trả lời:** PM

---

### Q-MYM-30 · 🔴 CHẶN — Hệ khách gọi vào cổng nào: `443` hay `8443`?
- **Điền vào:** `API-MAP.md` §1 — bảng ba lớp; và `README.md` §6 dòng `BASE_URL (API + Auth + SignalR)`
- **Phát sinh:** lượt dò 2026-08-19 phát hiện **hai cổng hành xử khác nhau** trên cùng đường dẫn
  (`API-MAP.md` §8): `:8443` trả `403`/`404` đúng, còn `mymeeting.vn` (443) trả **`200 OK` + HTML**
  cho mọi đường dẫn ngoài danh sách proxy.
- **Vấn đề:**
  - Hệ khách sẽ gọi vào cổng nào? Cổng 443 (như SPA) hay thẳng 8443?
  - Cổng 443 là proxy có **danh sách tiền tố** cố ý, hay cấu hình thiếu? Danh sách đó gồm những gì?
  - Cổng 8443 có mở ra ngoài cho đối tác không, hay chỉ nội bộ? Có tường lửa/IP allowlist không?
  - CORS cấu hình cho origin nào — hệ khách gọi từ trình duyệt được không?
- **Ảnh hưởng:** **quyết định bắn vào đâu để test**. Test trên cổng này rồi kết luận cho cổng kia là
  sai — hai cổng đã chứng minh là hành xử khác nhau. Và nếu hệ khách đi cổng 443 thì họ **không phân
  biệt được** *thiếu quyền* với *thành công* (ứng viên bug #8).
- **Ràng buộc kèm theo cho mọi case API của dự án này:** assert **`Content-Type: application/json`**
  hoặc một trường trong body, **không được** chỉ assert mã trạng thái — nếu không, case sẽ PASS trên
  endpoint không tồn tại (`E-01`).
- **Cần ai trả lời:** Dev / DevOps

---

### Q-MYM-31 · Hệ khách xác thực bằng gì — chưa ai cấp machine token
- **Điền vào:** `API-MAP.md` §9.2 — dòng `Bearer`
- **Phát sinh:** Swagger đối tác mô tả `Bearer` là *"user Bearer hoặc **machine token client_credentials**"*
- **Vấn đề:** hệ khách chạy máy-với-máy, không có người ngồi bấm đăng nhập — nên phải dùng
  `client_credentials`. Nhưng **chưa ai cấp `client_id` / `client_secret`** cho việc đó. Ai cấp?
  Mỗi đối tác một client riêng hay dùng chung? Scope nào? Token sống bao lâu, xoay vòng thế nào?
- **Ảnh hưởng:** **không có cái này thì không test được đúng cách hệ khách sẽ gọi.** Token của
  `user_QC` là token người dùng — quyền khác, vòng đời khác. Test bằng token người rồi kết luận cho
  máy là sai phép đo (`E-02`).
- **Cần ai trả lời:** Dev

---

### Q-MYM-32 · Hợp đồng chỉ khai mã `200` — đối tác xử lý lỗi kiểu gì?
- **Điền vào:** `API-MAP.md` §9.4 — bảng lỗ hổng, dòng 1
- **Phát sinh:** đếm trên bản Swagger dev cấp: **40/40 operation chỉ khai `200`**. Không một mã
  `400`, `401`, `403`, `404`, `409`, `422`, `429` nào được tài liệu hoá.
- **Vấn đề:** gửi thiếu trường thì trả gì? Token hết hạn trả gì? `taskId` không tồn tại trả gì?
  Trùng `external_meeting_id` trả `200` với phiên cũ hay `409`? Body lỗi có cấu trúc thế nào —
  đo thực tế thấy ABP trả `{error:{code,message,details,validationErrors}}`, nhưng **không có trong spec**.
- **Ảnh hưởng:** nặng gấp đôi bình thường vì cộng với ứng viên bug #8 (cổng 443 trả `200`+HTML):
  **theo tài liệu, đối tác không có cách nào phân biệt thành công với thất bại.** Và QA thì không
  có kỳ vọng để viết case negative — mà case negative là phần lớn giá trị của lane `api` (`K-01`).
- **Cần ai trả lời:** Dev

---

### Q-MYM-33 · Spec không có ràng buộc và không có trường bắt buộc
- **Điền vào:** `API-MAP.md` §9.4 — bảng lỗ hổng, dòng 2 và 3
- **Phát sinh:** quét toàn bản Swagger: `maxLength` **0** · `minLength` **0** · `enum` **0** ·
  `pattern` **0** (chỉ 2 chỗ `min/max`, là phân trang). Và **không trường nào** đánh dấu `required`
  — kể cả `file` ở `POST /processing/file`.
- **Vấn đề:** `priority` nhận những giá trị nào? `language` nhận mã gì (`vi`, `vi-VN`, `Vietnamese`)?
  `name` phiên họp dài bao nhiêu thì bị chặn? `identificationThreshold` nằm trong khoảng nào?
  Gửi `POST /processing/file` mà không có `file` thì sao?
- **Ảnh hưởng:** **không viết được case biên** — mà case biên là chỗ lane `api` rẻ nhất và bắt
  được nhiều lỗi nhất. Trùng một phần với Q-MYM-08 (trần dung lượng/thời lượng).
- **Cần ai trả lời:** Dev

---

### Q-MYM-34 · Bề mặt đối tác không có đường dọn dữ liệu, cũng không có webhook
- **Điền vào:** `API-MAP.md` §9.4 — đoạn cuối
- **Phát sinh:** so bề mặt đối tác (29 path) với API nội bộ (471 endpoint): bên đối tác **không có**
  xoá / huỷ / chạy lại task · **không có** biên bản & tóm tắt (`summary/tasks/…`) · **không có** webhook.
- **Vấn đề, ba nhánh:
  1. **Dọn dữ liệu (`D-01`, `D-02`):** đối tác — và QA khi test bằng đúng bề mặt đối tác — **không có
     đường xoá thứ mình vừa tạo**. Vậy dọn bằng gì? Dùng endpoint nội bộ thì đã không còn test đúng
     bề mặt đối tác nữa.
  2. **Kết quả về bằng đường nào:** không có webhook trong spec thì hệ khách phải **poll**?
     Poll bao lâu một lần thì được phép (Q-MYM-22)? Hay có webhook nhưng không tài liệu hoá (Q-MYM-18)?
  3. **Biên bản/tóm tắt có nằm ngoài phạm vi tích hợp thật không**, hay chỉ là spec chưa cập nhật?
     Nếu nằm ngoài thì phần "chi tiết bóc băng" nhúng vào hệ khách lấy dữ liệu từ đâu?
- **Ảnh hưởng:** nhánh 1 chặn việc chạy batch (không dọn được thì không được chạy nhiều lần).
  Nhánh 3 chạm thẳng phạm vi đợt test.
- **Cần ai trả lời:** Dev / kiến trúc sư

---

### Q-MYM-35 · "Trần 500 MB" là 1024 hay 1000?
- **Điền vào:** `README.md` §12 — dòng "Dung lượng file"; và blueprint UC-04 nhánh BVA dung lượng
- **Phát sinh:** dev xác nhận miệng 2026-08-20 "dung lượng tối đa 500 MB", không nói đơn vị
- **Vấn đề:** `500 × 1024 × 1024 = 524 288 000` hay `500 × 1000 × 1000 = 500 000 000`? Lệch **24,3 MB**
  — đúng vùng mà ba TC biên nhắm vào. Chưa chốt thì TC biên chấm được *"có chặn hay không"*, **chưa
  chấm được** *"chặn đúng chỗ hay không"*.
- **Ảnh hưởng:** độ chính xác của 3 TC biên dung lượng. TC giữa đã viết theo hướng chạy cả hai kích
  thước để tự tìm ra câu trả lời — nhưng vẫn nên hỏi cho nhanh.
- **Cần ai trả lời:** Dev

---

### Q-MYM-36 · 🔴 CHẶN — Được dùng giọng người thật làm mẫu nhận dạng không?
- **Điền vào:** `README.md` §7 — bảng fixture giữ lâu; và `decisions.md` khi chốt
- **Phát sinh:** UC-10 (27 TC) lấy mẫu giọng từ 7 file ghi âm họp thật trong `Audio_data_test/Audios/`
- **Vấn đề:** đưa giọng người đang làm việc vào hệ thống làm hồ sơ nhận dạng là tạo **dữ liệu sinh
  trắc**. Những người trong ghi âm có đồng ý không? Hồ sơ tạo ra xoá được hết sau test không — TC
  `Xoá hồ sơ người nói rồi đọc lại xác nhận đã mất thật (D-02)` chính là để kiểm chuyện này, và nếu
  xoá chỉ đánh dấu thì dấu giọng vẫn nằm lại trong hệ.
- **Không giải quyết được bằng "đây là staging":** staging vẫn là hệ thật, vẫn lưu embedding giọng.
  `decisions.md` D-09 đã ghi rõ điều này.
- **Ảnh hưởng:** **chặn toàn bộ 27 TC của UC-10** — chặn về **pháp lý**, không phải kỹ thuật (`D-04`).
- **Cần ai trả lời:** PO / pháp chế

---

### Q-MYM-37 · Giữa 19/08 và 21/08 có đổi cấu hình proxy hay middleware xác thực không?
- **Điền vào:** `decisions.md` khi chốt; nếu là bản vá thì cập nhật trạng thái ứng viên bug #8 trong
  `defects/BUG-LIST.md`
- **Phát sinh:** lượt chạy `reports/api/2026-08-21-batch-01-chi-doc.md` §2 — bảng quyết định cổng ×
  quyền đổi hẳn so với mốc 19/08. Cổng 443 **không còn** nuốt lỗi thành `200` + HTML.
- **Vấn đề:** đây là tin tốt, nhưng chưa biết do dev sửa hay là tác dụng phụ của thay đổi khác.
  Không giải thích được nguyên nhân thì **không đóng được ứng viên bug #8** (`E-04` — lệch mạnh so
  với lượt trước trên cùng phạm vi phải giải thích được trước khi báo).
- **Ảnh hưởng:** trạng thái ứng viên bug #8 · kỳ vọng của `MM_API_09`, `MM_API_10`
- **Cần ai trả lời:** Dev

### Q-MYM-38 · `401` và `403` trả thân rỗng — cố ý hay thiếu sót?
- **Điền vào:** `README.md` §4 — mô tả hợp đồng lỗi; ghép chung với Q-MYM-32
- **Phát sinh:** lượt chạy 21/08 — đo được 3 request `401` và 2 request `403`, **tất cả 0 byte,
  không `Content-Type`**. Trong khi `400` trả `application/problem+json` và `404` trả
  `application/json`, đều có envelope đầy đủ.
- **Vấn đề:** đúng hai mã cần thông tin nhất lại không có gì. Hệ khách biết mình bị từ chối nhưng
  không biết vì sao — token hết hạn? sai tenant? thiếu permission nào? Không có gì để hiển thị cho
  người dùng cuối.
- **Hỏi kèm:** `400` dùng `application/problem+json` còn `404` dùng `application/json` — hai kiểu
  envelope trong cùng một API là cố ý?
- **Ảnh hưởng:** mọi TC kỳ vọng đọc được nội dung lỗi; `MM_API_07`
- **Cần ai trả lời:** Dev

### Q-MYM-39 · Đường dẫn không khớp route trả `401` thay vì `404` — cố ý?
- **Điền vào:** `README.md` §4 — mô tả hợp đồng lỗi
- **Phát sinh:** lượt chạy 21/08 — `/api/v2/khong-ton-tai-abc` trả `401` trên **cả hai cổng**, kể cả
  khi đã gửi token hợp lệ. Gọi **không kèm token** cũng ra `401` — mã giống hệt nhau.
  Cùng hiện tượng ở `MM_API_42` (`/sessions/abc`, GUID sai định dạng).
- **Vấn đề:** đối tác không phân biệt được **"token của tôi hỏng"** với **"tôi gọi sai đường dẫn"** —
  hai việc cần hai cách xử lý hoàn toàn khác nhau. Lưu ý `404` **vẫn hoạt động** với GUID đúng định
  dạng mà không tồn tại (22 request đo được), nên chỉ nhánh không khớp route mới bị.
- **Ảnh hưởng:** `MM_API_08`, `MM_API_09`, `MM_API_42`
- **Cần ai trả lời:** Dev

### Q-MYM-40 · Hợp đồng `/api/v2` không có endpoint xoá phiên — dọn dữ liệu test bằng cách nào?
- **Điền vào:** `README.md` §7 — bảng fixture giữ lâu; `decisions.md` khi chốt
- **Phát sinh:** dựng lượt chạy 21/08 — hợp đồng có `POST /sessions` và `GET /sessions`, nhưng
  **không có `DELETE`**. Tạo phiên xong không có đường dọn.
- **Vấn đề:** `D-01` bắt buộc dọn dữ liệu do test tạo, mà ở đây không có cách nào dọn qua API.
  Hai TC `MM_API_14`, `MM_API_15` đang bị chặn khỏi lượt chạy vì lý do này — chạy chúng là để lại
  rác vĩnh viễn trên staging.
- **Ba lối ra, cần chọn:** (a) bổ sung `DELETE /sessions/{id}` vào hợp đồng · (b) cấp một cơ chế dọn
  ngoài API (script DB, endpoint nội bộ) · (c) chấp nhận phiên test tồn tại vĩnh viễn và đăng ký
  chúng thành fixture theo đủ 4 điều kiện của `D-01`.
- **Ảnh hưởng:** 2 TC chặn; và mọi TC tạo phiên về sau
- **Cần ai trả lời:** Dev / PO

### Q-MYM-41 · Hệ không lộ phiên bản — báo cáo thiếu một mục của dấu vân tay
- **Điền vào:** `README.md` §6 — bảng môi trường
- **Phát sinh:** cả hai lượt chạy 19/08 và 21/08 đều phải ghi "phiên bản: chưa xác định"
- **Vấn đề:** `E-02` bắt buộc mọi báo cáo có dấu vân tay môi trường gồm **phiên bản/commit**.
  Không có nó thì lần sau hệ đổi hành xử (đã xảy ra giữa 19/08 và 21/08) sẽ không biết đổi từ bản
  nào sang bản nào — mất khả năng điều tra ngược.
- **Đề nghị cụ thể:** một endpoint `GET /api/v2/version` hoặc header `X-App-Version` trên mọi phản hồi.
- **Ảnh hưởng:** độ tin cậy của mọi báo cáo về sau
- **Cần ai trả lời:** Dev

### Q-MYM-42 · Có hạn ngạch xử lý (`ProcessingQuotaExceeded`) — hợp đồng không hề nhắc
- **Điền vào:** `README.md` §4 — mô tả hợp đồng; `docs/swagger-v2-tich-hop.json` cần bổ sung `429`
- **Phát sinh:** lượt chạy 21/08 — 9 request `POST /processing/file` trả
  `429` kèm `{"detail":"STT:ProcessingQuotaExceeded","retryAfterSeconds":60}`
- **Vấn đề:** swagger khai `200` cho cả 40/40 operation (Q-MYM-32), **không có `429`**, không nói
  hạn ngạch là bao nhiêu, tính theo gì (số tệp? tổng dung lượng? phút audio?), theo tenant hay theo
  tài khoản, cửa sổ thời gian bao lâu. Đối tác tích hợp sẽ gặp `429` mà không biết đường xử lý.
- **Hỏi cụ thể:** ngưỡng là bao nhiêu · tính trên đơn vị nào · reset sau bao lâu · có header
  `Retry-After` chuẩn không (hiện chỉ có trong thân JSON)
- **Ảnh hưởng:** mọi TC tải tệp; và thiết kế retry của hệ khách
- **Cần ai trả lời:** Dev

### Q-MYM-43 · `DELETE /processing/tasks/{id}` trả `409` khi task đang xử lý
- **Điền vào:** `README.md` §4.1 — máy trạng thái task; `not-a-bug.md` nếu là cố ý
- **Phát sinh:** lượt 21/08 — 6/10 lệnh xoá task trả `409`
  `"The data you have submitted has already been changed by another user."`
- **Vấn đề:** đây là thông báo **đồng thời lạc quan của ABP**, không phải thông báo nghiệp vụ.
  Người gọi đọc xong không hiểu phải làm gì. Nếu ý đồ là "không cho xoá task đang chạy" thì phải
  trả `409` kèm thông điệp nghiệp vụ, hoặc `423 Locked`.
- **Hệ quả trực tiếp cho QA:** bộ dọn `D-01` **thất bại** — 6 task `QA-AUTOTEST` nằm lại trên
  staging. Xem `reports/api/BATCH-REPORT-20260821-171305.md` mục CLEANUP_FAILED.
- **Hỏi cụ thể:** task ở trạng thái nào thì xoá được · có cần huỷ (`/cancel`) trước không ·
  bao lâu sau khi huỷ thì xoá được
- **Cần ai trả lời:** Dev

### Q-MYM-44 · 🔴 Toàn bộ token đang lưu hành bị vô hiệu giữa chừng
- **Điền vào:** `README.md` §6 — môi trường; `decisions.md` nếu chốt là hành vi bình thường
- **Phát sinh:** 21/08 khoảng 12:40 — token còn hạn tới 22/08 02:44 đột ngột trả `401` ở **mọi**
  request. Kiểm chứng: gọi từ chính SPA đang mở cũng `401`; đổi `refresh_token` cũng bị
  `invalid_grant` — tức trạng thái phiên phía server đã bị xoá, không phải token hỏng.
- **Vấn đề:** JWT còn hạn theo `exp` nhưng server từ chối, và **thân phản hồi rỗng** (Q-MYM-38).
  Hệ khách không phân biệt được "token của tôi sai" với "server vừa xoá sạch phiên" — hai việc cần
  hai cách xử lý khác nhau (một bên là bug của mình, một bên phải đăng nhập lại).
- **Hỏi cụ thể:** server có restart lúc đó không · phiên có bị purge theo lịch không · `refresh_token`
  có sống qua restart không · đối tác nên phát hiện tình huống này bằng dấu hiệu gì
- **Ảnh hưởng:** chặn phần còn lại của lượt chạy 21/08 (dọn dẹp chưa xong)
- **Cần ai trả lời:** Dev / vận hành
