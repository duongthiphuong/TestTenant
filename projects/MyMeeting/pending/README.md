# Câu hỏi chưa ai chốt — MyMeeting (Bóc băng cuộc họp)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đang treo: 29 câu — 7 câu CHẶN (Q-MYM-01 … Q-MYM-05, Q-MYM-29, Q-MYM-30).**

Q-MYM-24 … Q-MYM-28 phát sinh từ lượt dò bề mặt API ngày 2026-08-19 — xem [`../API-MAP.md`](../API-MAP.md).
Q-MYM-23 (không đăng nhập được) **đã đóng** — sai mật khẩu, đã sửa; xem `../decisions.md` D-05.

---

## 🔴 NHÓM CHẶN — chưa có thì chưa bắn được phát nào

### Q-MYM-01 · `https://mymeeting.vn/` là môi trường cấp nào, có mấy hệ cùng chạy?
- **Điền vào:** `README.md` §6 — dòng `BASE_URL` và dòng `Hệ khác cùng tồn tại`
- **Phát sinh:** PO đưa URL + tài khoản, không nói cấp môi trường
- **Vấn đề:** đây là `prod`, `staging` hay `uat`? Có bản staging riêng để test không? Bản MyMeeting
  **nhúng cho hệ khách** chạy ở địa chỉ nào — cùng hệ này hay một hệ khác? Phân biệt hai hệ bằng gì
  (endpoint version, banner, header)?
- **Ảnh hưởng:** `E-02`. Nhiều hệ cùng mã nguồn khác dữ liệu thì chạy nhầm hệ **không làm script
  chết** — nó cho ra báo cáo hợp lý và sai. Lumina đã dính đúng chuyện này.
- **Cần ai trả lời:** Dev / DevOps

---

### Q-MYM-02 · Được tạo / sửa / xoá dữ liệu trên hệ đó không?
- **Điền vào:** `README.md` §6 — dòng `Được mutate dữ liệu` và `Có dữ liệu thật của người dùng`
- **Phát sinh:** `20260710_Results.csv` là kết xuất prod, có **6 tenant thật, 6 người dùng thật**,
  tên cuộc họp thật của khách
- **Vấn đề:** tài khoản `qc@…` nằm ở tenant nào? Task QA tạo ra có lẫn vào dữ liệu khách không?
  Được tải file lên bao nhiêu lần? Được xoá task của chính mình không?
- **Ảnh hưởng:** quyết định có được chạy batch hay không. Chưa trả lời thì mặc định coi là hệ có dữ
  liệu thật: cấm lane `security`, cấm case tải nặng (`D-04`).
- **Cần ai trả lời:** PO / Dev

---

### Q-MYM-03 · API nào là API cần test, và tài liệu hợp đồng ở đâu?
- **Điền vào:** `README.md` §3 — dòng «API tích hợp», cột "Chức năng chính"
- **Phát sinh:** tài liệu mô tả **hai lớp API khác nhau** mà không nói lớp nào dùng để tích hợp:
  - lớp **Python ASR**: `POST /api/v1/upload` · `/api/v1/file` · `/api/v1/process` ·
    `GET /api/v1/status/{task_id}` · `/api/v1/result/{task_id}` · `/api/v1/speakers` ·
    `/api/v1/health` · `/api/v1/stats` + WebSocket (nguồn: `FAQ ...docx`)
  - lớp **.NET/ABP của MyMeeting**: bảng `SttAudioProcessingSubmissions`, đa tenant, chính lớp này
    đẩy task sang Python (nguồn: `20260710_task_status_view.sql`)
- **Vấn đề:** hệ khách sẽ gọi vào lớp nào? QA test lớp nào? Có Swagger / OpenAPI / collection Postman
  không — bản nào là nguồn sự thật? Swagger sinh tự động từ code hay viết tay?
- **Ảnh hưởng:** **chặn toàn bộ việc dựng bộ case API.** Không có hợp đồng thì mọi kỳ vọng đều là
  phỏng đoán (`K-01`).
- **Cần ai trả lời:** Dev

---

### Q-MYM-04 · Nhúng vào hệ khách bằng cách nào?
- **Điền vào:** `README.md` §1 — đoạn "Phạm vi đợt test này"
- **Phát sinh:** PO nói "tích hợp các UI/chức năng phiên họp trực tuyến, chi tiết bóc băng và cấu
  hình của bên mình vào hệ thống Họp không giấy" của khách, chưa nói hình thức
- **Vấn đề:** nhúng `iframe`? micro-frontend? Bên khách tự dựng UI rồi gọi API MyMeeting? Ai giữ
  phiên đăng nhập — SSO, token chuyển tiếp, hay người dùng đăng nhập hai lần? Người dùng bên khách
  ánh xạ sang **tenant** nào của MyMeeting? File ghi âm lưu ở bên nào?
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

### Q-MYM-24 · Swagger có UI nhưng tài liệu OpenAPI trả 500
- **Điền vào:** `API-MAP.md` §2 — bảng nguồn hợp đồng API
- **Phát sinh:** `GET :8443/swagger/index.html` → 200 (UI có), nhưng
  `GET :8443/swagger/v1/swagger.json` → **500 Internal Server Error** (cả `.yaml` cũng 500)
- **Vấn đề:** lỗi sinh tài liệu OpenAPI. Dev có biết chưa? Có bản OpenAPI ở nơi khác không? Hiện QA
  phải dùng `api/abp/api-definition` thay thế — được, nhưng đó là định dạng riêng của ABP, không nạp
  thẳng vào Postman được.
- **Ảnh hưởng:** không có hợp đồng chuẩn để đối chiếu; và bản thân Swagger hỏng cũng có thể là một
  defect (chưa log — `H-02`).
- **Cần ai trả lời:** Dev

---

### Q-MYM-25 · Hai thế hệ API chạy song song — bản nào là hợp đồng của tích hợp?
- **Điền vào:** `API-MAP.md` §3 — bảng nhóm endpoint
- **Phát sinh:** trong 256 endpoint của module `app` có **hai bộ đường dẫn cùng chức năng**:
  | Chức năng | Bộ cũ | Bộ mới |
  |---|---|---|
  | Biên bản cuộc họp | `api/app/meeting/...` (18 action) | `api/v{version}/summary/tasks/{taskId}/meeting/...` (18 action) |
  | Cấu hình OCR | `api/ocr/settings` | `api/app/ocr-setting` |
  | SMS · kiểu dữ liệu · nhóm dữ liệu OCR | `api/sms/...`, `api/field-data-types`, … | `api/app/sms-...`, `api/app/field-data-types`, … |
  | Task bóc băng | `api/app/transcription-job` (5 action) | `api/v{version}/processing/tasks/...` (11 action) |
- **Vấn đề:** bộ nào còn sống, bộ nào sắp bỏ? **Hệ khách sẽ gọi vào bộ nào?** (SPA của MyMeeting đang gọi `api/v2` — dò 2026-08-19) Hai bộ có dùng chung tầng
  dưới không, hay đã trôi khỏi nhau? Có versioning thật (`api/v{version}` — version nào đang chạy)?
- **Ảnh hưởng:** test nhầm bộ = test một API sắp chết. Đây là câu hỏi phải chốt **trước khi** sinh
  test case, không phải sau.
- **Cần ai trả lời:** Dev / kiến trúc sư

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
