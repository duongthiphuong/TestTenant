# Câu hỏi chưa ai chốt — MyMeeting (Bóc băng cuộc họp)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đang treo: 36 câu — 1 câu CHẶN (Q-MYM-44, đang chờ QA thiết kế cách tái hiện).** Q-MYM-50 (mới,
lỗi dữ liệu TC) chặn riêng nhóm UC-10, không tính vào CHẶN chung. Q-MYM-06, Q-MYM-20 đóng hẳn
2026-08-25. Q-MYM-04 đóng hẳn
2026-08-25, Q-MYM-05 hạ khỏi CHẶN 2026-08-25 (QA: mock hiện tại đủ dùng để test kỹ thuật, chỉ cần
xác nhận trước khi bàn giao khách — xem cập nhật bên dưới).
Q-MYM-04/05/29 đã có câu trả lời **một phần** ngày 2026-08-24 (`decisions.md` D-12) — có môi
trường mock để test. **Cập nhật 2026-08-25 (`decisions.md` D-15):** kiến trúc tích hợp (iframe+API,
ai làm phần nào, khách tên "Ecabinet" — KHÔNG liên quan dự án `HKG` trong kho) đã chốt thêm nhiều,
xem D-15. **Q-MYM-29 đã hạ khỏi danh sách CHẶN** — phần cốt lõi (ai làm phần ghép nối) đã trả lời.
**Q-MYM-30 đã ĐÓNG HẲN phần chặn** (cổng 443 đã chốt) — chuyển xuống nhóm không chặn, xem cập nhật
bên dưới. Phần lõi còn treo của Q-MYM-04/05 (mock có được khách xác nhận đúng, ai gọi ai trước) vẫn
CHẶN.

Q-MYM-26 … Q-MYM-28 phát sinh từ lượt dò bề mặt API ngày 2026-08-19 — xem [`../docs/API-MAP.md`](../docs/API-MAP.md).
Q-MYM-31 … Q-MYM-34 phát sinh từ **bản Swagger đối tác dev cấp 2026-08-20** — xem `../docs/API-MAP.md` §9.
Q-MYM-35 phát sinh từ **review 33 phát hiện của Jordan** — xem `.claude/agent-memory/reviewer/project-mymeeting-api-tc-review.md` (bản review đầy đủ đã xoá khỏi cây làm việc sau khi áp hết, còn trong lịch sử git tại commit d225b25).
**Đã đóng:** Q-MYM-01 · Q-MYM-02 · Q-MYM-03 · Q-MYM-04 · Q-MYM-06 · Q-MYM-07 · Q-MYM-20 · Q-MYM-23 ·
Q-MYM-24 · Q-MYM-25 · Q-MYM-27 · Q-MYM-36 · Q-MYM-47 — xem `../decisions.md`. **Q-MYM-49** đóng bằng thiết kế TC
(`testcases/sandbox-ui/`), không phải quyết định nghiệp vụ — không có mục tương ứng ở `decisions.md`.
**Q-MYM-06** đóng **một phần** (còn treo nhánh "tài khoản ít quyền hơn" — cần QA xác nhận lại
phạm vi câu trả lời 2026-08-25, xem mục Q-MYM-06 bên dưới).
Q-MYM-01/02 đóng ngày 2026-08-20: **staging, được mutate** (D-09) → 153/160 test case chạy được.

---

### Q-MYM-04 · ĐÃ ĐÓNG — xem `decisions.md` D-12, D-15, D-24
- **Điền vào:** `README.md` §1 — đoạn "Phạm vi đợt test này"
Nhúng vào hệ khách bằng cách nào — đóng đủ: cách nhúng (IFrame + API, D-15), khoá ánh xạ
(`external_meeting_id`, D-12), ánh xạ tenant (D-13), đăng nhập (SSO/VNeID/riêng, D-15). Nhánh cuối
"ai gọi ai trước khi tạo phiên" đóng 2026-08-25 bằng tự kiểm chứng network log thật (`decisions.md`
D-24): **client (hệ khách) gọi trước** — `GET .../sessions?external_meeting_id` rồi `POST
.../sessions`, MyMeeting không chủ động hỏi sang.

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
- **Ảnh hưởng:** đã hạ mức 2026-08-25 (xem cập nhật dưới) — không còn chặn tiến độ hiện tại, mock đủ
  dùng để test cơ chế kỹ thuật. Chỉ còn quan trọng ở mốc bàn giao/nghiệm thu với khách.
- **Cập nhật 2026-08-24 (`decisions.md` D-12):** có mock rồi — `https://integration-sandbox.ddns.net/`,
  tài khoản `admin`/`staff` (`hkg_admin`/`hkg_staff` trong `account.md`), do **chính đội dev tự
  dựng**, KHÔNG phải hệ thật của bên thứ ba. Điền được URL/tài khoản, nhưng **chưa điền được**: tên
  đơn vị phát triển thật + đầu mối kỹ thuật thật + tài liệu tích hợp của họ. Vẫn treo nguyên câu hỏi
  gốc: **mock này có được bên khách thật xác nhận là đúng mô phỏng không?** Chưa xác nhận thì PASS
  trên mock chỉ chứng minh giả định của mình, chưa chứng minh tích hợp thật (`E-02`).
- **Cập nhật 2026-08-25 (`decisions.md` D-15):** khách tên **"Ecabinet"**. Yêu cầu chính của khách:
  **Phiên Live** + **xem lại diễn biến phiên họp** — hẹp hơn mô tả đầy đủ trong tài liệu MyMeeting.
  Khách **chưa có yêu cầu rõ ràng bằng văn bản** — đây chính là lý do mock hiện tại được thiết kế để
  **tái dùng cho nhiều hệ khách khác**, không chỉ riêng "Họp không giấy".
- **Cập nhật 2026-08-25 lần 2 (QA hạ mức):** việc mock chưa được Ecabinet xác nhận **không chặn tiến
  độ hiện tại** — mock đủ dùng để test cơ chế kỹ thuật (iframe, API, luồng). Chỉ thật sự cần trước
  khi **công bố/ký nghiệm thu tích hợp với khách** — lúc đó PASS trên mock chưa tự chứng minh khớp hệ
  thật (`E-02`). Không cần hỏi gấp; để dành hỏi PM khi gần tới mốc bàn giao. **⚠ Lưu ý quan trọng đã
  đính chính:** "Ecabinet" ở đây **KHÔNG phải** dự án `projects/HKG/` ("Họp không giấy (eCabinet)")
  sẵn có trong kho này — trùng tên ngẫu nhiên, hai hệ khách hoàn toàn khác nhau. Đừng suy diễn chéo
  giữa hai dự án.
- **Cần ai trả lời:** PM (để nối sang đơn vị phát triển hệ khách) — riêng phần xác nhận mock đúng
  hay chưa, hỏi luôn người đang dựng mock (dev)

---

## 🟡 NHÓM KHÔNG CHẶN — ghi lại rồi làm tiếp

### Q-MYM-06 · ĐÃ ĐÓNG — xem `decisions.md` D-06, D-13, D-14, D-25, D-26
Vai trò/phân quyền MyMeeting. 18 quyền `STTBusiness.*` (D-06) · `user_DEV` khác tenant `user_QC`,
xác nhận bằng chứng cứng 0 trùng task (D-13/D-25) · 7 TC chéo tenant mở, 6/7 đã chạy (D-14/D-25) ·
**"vai trò ít quyền hơn": đóng 2026-08-25 (D-26) — QA xác nhận MyMeeting KHÔNG có vai trò nào thấp
quyền hơn "Quản trị tenant"**, không phải thiếu tài khoản tạm thời. MM_API_133 chuyển N/A, không
tính vào case còn treo.

---

### Q-MYM-07 · ĐÃ ĐÓNG — xem `decisions.md` D-19
Định dạng audio hỗ trợ: WAV, MP3, M4A, FLAC, OGG, MP4, MOV, AVI, MKV, WEBM, M4V, WMV, MPEG (1 file
tại một thời điểm). Vì M4A **có** trong danh sách hỗ trợ, ứng viên bug `.m4a` chết `Format not
recognised` càng chắc là bug thật — xem `defects/BUG-LIST.md` § "Ứng viên — chưa qua cổng QA" #1.

---

### Q-MYM-08 · Giới hạn dung lượng và thời lượng file
- **Điền vào:** `README.md` §12 — bảng số đo, dòng "Dung lượng file"
- **Phát sinh:** prod đã chạy file **293,66 MB** và audio **213 phút**; không tài liệu nào ghi trần
- **Vấn đề:** trần dung lượng bao nhiêu MB, trần thời lượng bao nhiêu phút? Vượt thì trả mã lỗi gì,
  chặn ở đâu (trình duyệt / API / worker)? File 0 byte thì sao?
- **Cập nhật 2026-08-25 (`decisions.md` D-19):** **trần dung lượng = 500 MB** (đơn vị 1024 hay 1000
  vẫn treo — Q-MYM-35). Trần **thời lượng** vẫn chưa trả lời.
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
- **Cập nhật 2026-08-25 (`decisions.md` D-20):** **có — đây là cam kết nghiệm thu**, không phải số
  tiếp thị. Vẫn treo: công thức đo cụ thể (WER? CER?), đo trên bộ audio nào.
- **Ảnh hưởng:** `K-01`. Chưa chốt công thức đo thì QA **chỉ được báo số đo, không được chấm đạt/không
  đạt**. Chưa chặn đợt này (đợt này test tích hợp), nhưng **chặn đợt test chất lượng sau khi train
  model** — nên hỏi sớm.
- **Cần ai trả lời:** PO — có thể phải hỏi lên khách

---

### Q-MYM-10 · "Xử lý 20–50% thời lượng" là cam kết hay mô tả? Và cùng một file chạy hai lần có được phép lệch không?
- **Điền vào:** `README.md` §12 — bảng số đo, dòng "Realtime factor (biên)"
- **Phát sinh:** dữ liệu prod: trung vị 29,8% (đúng như tài liệu), nhưng **max 248,6%**; và cùng file
  `hn bcdtinh...wav` chạy hai lần ra **1h18m** vs **26m29s** — lệch ~3 lần
- **Vấn đề:** ngưỡng thời gian xử lý là cam kết hay chỉ là mô tả? Dao động bao nhiêu là bình thường
  (phụ thuộc hàng đợi, GPU đang bận, model khác nhau)? Có SLA cho thời gian chờ hàng đợi không?
- **Cập nhật 2026-08-25 (`decisions.md` D-21):** **không bình thường** — QA bác bỏ cách giải thích
  "do hàng đợi/GPU bận". Đây là nghi vấn hiệu năng/hạ tầng thật, chưa đủ dữ liệu để log bug ngay
  (mới 2 điểm đo) — cần Dev xác nhận nguyên nhân trước.
- **Ảnh hưởng:** `E-04`. Chưa chốt nguyên nhân thì **mọi so sánh giữa hai lượt chạy đều vô nghĩa** —
  không kết luận được "chậm hơn lần trước → có bug".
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
- **Cập nhật 2026-08-24 (`decisions.md` D-14 mục 3):** mục 1 **đã trả lời — được dùng**. Mở lại
  5 TC từng bị chặn (`MM_API_83, 84, 156, 158, 161`).
- **Vẫn treo — mục 2 (dọn thế nào):** task/transcript QA tạo trên hệ thống xoá bằng API nào? Xoá
  hẳn hay chỉ `IsDeleted = 1`? Và **ai chịu trách nhiệm cho fixture** + **cờ dọn cụ thể trong script
  cleanup** (`README.md` §7 vẫn còn `⚠ CHƯA CÓ`) — hai mục này chưa ai trả lời.
- **Ảnh hưởng:** không có đường xoá rõ ràng thì không chạy được batch lớn nhiều lần (`D-01`, `D-02`).
- **Cần ai trả lời:** Dev (API xoá) · PO (ai chịu trách nhiệm fixture)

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

### Q-MYM-20 · ĐÃ ĐÓNG — xem `decisions.md` D-27
Log bug MyMeeting chung board ADO **Portal** (team **Portal Team**), cùng quy ước với MTTQ.
`cau-hinh-ado/bug-routing.yml` đã cập nhật. QA đã tự log 10 bug (BUG-MYM-001..010) — còn thiếu số work item cụ
thể để điền cột **ADO** trong `defects/BUG-LIST.md` (không suy đoán số).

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
- **Điền vào:** `../docs/API-MAP.md` §4.1
- **Phát sinh:** metadata `api/abp/api-definition` ghi `allowAnonymous: true` cho:
  `POST api/v{version}/processing/webhooks/python-completion` ·
  `POST api/v{version}/summary/webhooks/meeting-note-completion` ·
  `POST api/v{version}/finetune/webhooks/convert-completion`
- **Vấn đề:** đây là đường worker Python báo kết quả về. Ẩn danh không tự nó là lỗi — nhưng phải có
  lớp bảo vệ khác: chữ ký HMAC? secret trong header? chặn IP ở tầng mạng? Nếu không có lớp nào thì
  người ngoài **gửi được kết quả bóc băng giả** vào hệ thống.
- **Cập nhật 2026-08-25 (`decisions.md` D-23, lane `security` — QA gọi tên trực tiếp):** gửi POST ẩn
  danh với `taskId` giả tới cả 3 endpoint → **cả 3 đều 401**, không endpoint nào xử lý payload giả.
  **Không tái hiện được đường tấn công** bằng request trần. Cơ chế bảo vệ chính xác (HMAC/secret
  thật hay chỉ là hiện tượng 401-khi-sai-route giống `BUG-MYM-002`) **vẫn chưa xác định** — không đủ
  bằng chứng kết luận chắc, nhưng rủi ro thực tế không xác nhận được.
- **Ảnh hưởng:** hạ mức — nếu không có bảo vệ thì đây là lỗ hổng nghiêm trọng, nhưng lượt kiểm tra
  không tái hiện được lỗ hổng đó.
- **Cần ai trả lời:** Dev / bảo mật (chỉ để biết cơ chế chính xác, không còn cấp bách)

---

### Q-MYM-27 · ĐÃ ĐÓNG — xem `decisions.md` D-23
`GET api/identity/users/export-as-excel` / `export-as-csv` — xác nhận **an toàn**. Không token → 400
"Token field is required". Token giả → 401. Đúng cơ chế token tải một lần của ABP, không có dữ liệu
người dùng thật nào bị lộ trong lúc kiểm tra (lane `security`, 2026-08-25).

---

### Q-MYM-28 · `api/files/{id}/public-download` — file ghi âm có nằm trong diện này không?
- **Điền vào:** `../docs/API-MAP.md` §4.3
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

### Q-MYM-29 · Ai làm phần ghép nối giữa hai hệ? — hạ khỏi CHẶN 2026-08-25 (D-15)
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
- **Cập nhật 2026-08-24 (`decisions.md` D-12):** khớp **khả năng 2** — mình làm API + tự dựng mock
  UI phía "hệ khách" (`integration-sandbox.ddns.net`) để test nửa của mình. Vẫn treo: tài liệu hợp
  đồng bằng văn bản chưa có, và ai quyết khi hai bên đổ lỗi vẫn chưa ai trả lời.
- **Cập nhật 2026-08-25 (`decisions.md` D-15) — hạ khỏi CHẶN:** đã rõ thêm — bên **meeting-note**
  (mình) cung cấp IFrame + API + tài khoản + tài liệu; bên **khách "Ecabinet"** là bên **thực hiện
  tích hợp**, cần cung cấp domain tích hợp trước. Câu hỏi gốc (ai làm phần nào) coi như đã trả lời
  đủ để tiếp tục thiết kế test — hạ khỏi nhóm CHẶN. **Vẫn treo (không chặn nữa, chỉ ghi nhận):** tài
  liệu hợp đồng bằng văn bản, ai quyết khi hai bên đổ lỗi cho nhau.
- **Cần ai trả lời:** PM

---

### Q-MYM-30 · Hệ khách gọi vào cổng nào: `443` hay `8443`? — ĐÃ ĐÓNG phần chặn 2026-08-25 (D-15)
- **Điền vào:** `../docs/API-MAP.md` §1 — bảng ba lớp; và `README.md` §6 dòng `BASE_URL (API + Auth + SignalR)`
- **Phát sinh:** lượt dò 2026-08-19 phát hiện **hai cổng hành xử khác nhau** trên cùng đường dẫn
  (`../docs/API-MAP.md` §8): `:8443` trả `403`/`404` đúng, còn `mymeeting.vn` (443) trả **`200 OK` + HTML**
  cho mọi đường dẫn ngoài danh sách proxy.
- **Vấn đề:**
  - Hệ khách sẽ gọi vào cổng nào? Cổng 443 (như SPA) hay thẳng 8443?
  - Cổng 443 là proxy có **danh sách tiền tố** cố ý, hay cấu hình thiếu? Danh sách đó gồm những gì?
  - Cổng 8443 có mở ra ngoài cho đối tác không, hay chỉ nội bộ? Có tường lửa/IP allowlist không?
  - CORS cấu hình cho origin nào — hệ khách gọi từ trình duyệt được không?
- **Cập nhật 2026-08-25 (`decisions.md` D-15):** **cổng = 443**, đã chốt. Câu hỏi "bắn vào đâu để
  test" — thứ khiến mục này CHẶN — đã trả lời, hạ khỏi CHẶN. 3 gạch đầu dòng còn lại (danh sách tiền
  tố proxy, 8443 có mở ra ngoài không, CORS origin nào) **vẫn treo nhưng không còn chặn** thiết kế
  test, chỉ là chi tiết kỹ thuật cần biết thêm.
- **Ảnh hưởng:** ~~quyết định bắn vào đâu để test~~ (đã xong — 443). Và nếu hệ khách đi cổng 443 thì
  họ **không phân biệt được** *thiếu quyền* với *thành công* (ứng viên bug #8, đã đóng — xem
  `defects/BUG-LIST.md` § "Đã sửa/đóng").
- **Ràng buộc kèm theo cho mọi case API của dự án này:** assert **`Content-Type: application/json`**
  hoặc một trường trong body, **không được** chỉ assert mã trạng thái — nếu không, case sẽ PASS trên
  endpoint không tồn tại (`E-01`).
- **Cần ai trả lời:** Dev / DevOps

---

### Q-MYM-31 · Hệ khách xác thực bằng gì — chưa ai cấp machine token
- **Điền vào:** `../docs/API-MAP.md` §9.2 — dòng `Bearer`
- **Phát sinh:** Swagger đối tác mô tả `Bearer` là *"user Bearer hoặc **machine token client_credentials**"*
- **Vấn đề:** hệ khách chạy máy-với-máy, không có người ngồi bấm đăng nhập — nên phải dùng
  `client_credentials`. Nhưng **chưa ai cấp `client_id` / `client_secret`** cho việc đó. Ai cấp?
  Mỗi đối tác một client riêng hay dùng chung? Scope nào? Token sống bao lâu, xoay vòng thế nào?
- **Ảnh hưởng:** **không có cái này thì không test được đúng cách hệ khách sẽ gọi.** Token của
  `user_QC` là token người dùng — quyền khác, vòng đời khác. Test bằng token người rồi kết luận cho
  máy là sai phép đo (`E-02`).
- **Cập nhật 2026-08-24** (`reports/ui/EXPLORATORY-LOGIN-20260824.md` mục 5): mock
  `integration-sandbox.ddns.net` có ô "Mã ứng dụng: `STT_HopKhongGiay`" + mật khẩu ứng dụng + nút
  "Lấy phiên máy chủ" — có thể là hiện thân của cơ chế machine token, nhưng **chưa xác nhận được**
  vì không có mật khẩu ứng dụng để thử (`K-01`, không đoán).
- **Cần ai trả lời:** Dev

---

### Q-MYM-32 · Hợp đồng chỉ khai mã `200` — đối tác xử lý lỗi kiểu gì?
- **Điền vào:** `../docs/API-MAP.md` §9.4 — bảng lỗ hổng, dòng 1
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
- **Điền vào:** `../docs/API-MAP.md` §9.4 — bảng lỗ hổng, dòng 2 và 3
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
- **Điền vào:** `../docs/API-MAP.md` §9.4 — đoạn cuối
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
- **Cập nhật 2026-08-25 (`decisions.md` D-22):** Dev xác nhận **KHÔNG có cơ chế tự restart, KHÔNG có
  job xoá session** — cả hai giả thuyết bị loại, sự kiện vẫn chưa giải thích được. Dev tự đánh giá
  **có thể là bug**, cần check kỹ vì phiên họp thật có thể kéo dài cả ngày (ảnh hưởng cao nếu tái
  diễn). **Vẫn treo:** nguyên nhân gốc, `refresh_token` có sống qua tình huống này không, dấu hiệu
  nhận biết cho đối tác.
- **Ảnh hưởng:** chặn phần còn lại của lượt chạy 21/08 (dọn dẹp chưa xong). Nâng mức — nghi vấn bug
  thật ảnh hưởng cao, không còn nghi ngờ là vận hành bình thường.
- **Cập nhật 2026-08-25 lần 2 (QA quyết định):** **chưa log** — muốn **kiểm tra lại** trước khi log
  bug, thay vì log ngay theo triệu chứng đơn lẻ 21/08.
- **Cập nhật 2026-08-25 lần 3:** đã có kế hoạch tái hiện cụ thể (theo dõi token định kỳ trong nhiều
  giờ, xem đề xuất trong chat 2026-08-25) nhưng **QA chưa muốn bắt đầu ngay — để tạm đó**. Chưa chạy.
- **Cần ai trả lời:** QA quyết định khi nào bắt đầu tái hiện

---

### Q-MYM-45 · UI chỉnh sửa biên bản cuộc họp — khách yêu cầu thêm, chưa rõ phạm vi/thời điểm sẵn sàng
- **Điền vào:** `README.md` §3 — bảng module trong phạm vi
- **Phát sinh:** dev báo 2026-08-24 (`decisions.md` D-12) — khách yêu cầu thêm UI chỉnh sửa biên bản
  cuộc họp, hiện dev **đang xử lý**, chưa xong.
- **Vấn đề:** đây có phải chức năng khác với "sửa tay transcript" đã có sẵn trong scope "Chi tiết
  bóc băng" (README §3), hay là sửa **biên bản/tóm tắt AI** (khác transcript thô)? Bao giờ sẵn sàng
  để test? Có tính vào phạm vi đợt test tích hợp hiện tại hay dời sang đợt sau?
- **Ảnh hưởng:** nếu tính vào đợt hiện tại thì cần blueprint + TC riêng (`K-05`) trước khi test; nếu
  không thì chỉ cần ghi nhận để không quên.
- **Cần ai trả lời:** dev / PO

---

### Q-MYM-46 · Cổng admin thứ hai ở `:8443/` ("System Controller") — dữ liệu tĩnh hay thật? Có `Host admin` lộ ra ngoài
- **Điền vào:** `README.md` §6 — môi trường
- **Phát sinh:** khám phá 2026-08-24 khi kiểm tra cơ chế chọn tenant. Ngoài SPA `mymeeting.vn`,
  `https://mymeeting.vn:8443/` (sau đăng nhập, hoặc lúc chưa đăng nhập) trả về một trang admin khác
  hẳn — tự nhận "System Controller" / "Admin Dashboard", có link "Help Center → abp.io/docs" (dấu
  hiệu template mẫu ABP chưa custom). Trang này có **hai lối đăng nhập tách biệt: "Tenant admin"
  và "Host admin"** (`/Account/Login` vs `/Account/HostLogin`).
- **Vấn đề:**
  1. Số liệu hiển thị ("33 meetings / 99.1% accuracy / 30h / Total users: 1") **giống hệt nhau** dù
     đăng nhập bằng `qc@mail.com` có/không kèm `__tenant` param khác — nghi là **dữ liệu demo tĩnh
     của template**, chưa nối vào dữ liệu thật của tenant đang đăng nhập. Chưa đủ bằng chứng kết
     luận, cần dev xác nhận đây có phải trang thật đang dùng không.
  2. Lối **"Host admin"** (`/Account/HostLogin`) lộ công khai — có nên tồn tại ở môi trường mà đối
     tác/khách có thể chạm tới không? Chưa thử đăng nhập (không đoán mật khẩu — `K-01`, `D-04`).
- **Ảnh hưởng:** nếu trang này thật và không lọc theo tenant, đây là rò rỉ dữ liệu chéo tenant; nếu
  `Host admin` lộ ra ngoài phạm vi tích hợp thì là rủi ro bảo mật cần dev xác nhận trước khi coi là
  bug.
- **Cần ai trả lời:** Dev

---

### Q-MYM-48 · Không có ngưỡng độ dài/ký tự cho các textbox trên mock "Họp không giấy"
- **Điền vào:** `testcases/sandbox-ui/blueprint_sandbox-ui_20260824.md` khi chốt
- **Phát sinh:** gen TC `MM_INTEG` 2026-08-24 (skill `ui-checklist`) — 3 form (đăng nhập, tạo cuộc
  họp, tạo người dùng) không có thuộc tính `maxlength` hay ngưỡng nào quan sát được
- **Vấn đề:** không viết được nhánh BVA cho username/password/mã cuộc họp/tiêu đề — chỉ có 1 TC EG
  chung dò ký tự đặc biệt cơ bản mỗi UC liên quan
- **Ảnh hưởng:** nhỏ — mock nội bộ, không phải hệ khách thật
- **Cần ai trả lời:** Dev (không bắt buộc trả lời sớm)
- **Cập nhật 2026-08-24 (Jordan review, `tất cả`):** mitigation đã có TC —
  `MM_INTEG_10/26/43` dò ký tự đặc biệt/Unicode/chuỗi dài ở cả 3 UC liên quan. Câu hỏi gốc (ngưỡng
  thật là bao nhiêu) vẫn treo.

---

### Q-MYM-50 · `tc-data/` bộ 175 TC có ~50 tham chiếu tiền đề bị hỏng — không đoán lại được ID gốc
- **Điền vào:** không có file đích cụ thể — đây là lỗi trong chính nguồn dữ liệu TC
  (`testcases/api-v2/tc-data/part1-4.js`), không phải nghiệp vụ sản phẩm
- **Phát sinh:** 2026-08-25, khi tra tiền đề của MM_API_151 (và các case UC-10 khác) để chạy lại sau
  khi có `Audios/` + token DEV — thấy tiền đề trỏ tới chuỗi dạng
  `«««...MM_API_102»»»...{1 chữ số}»»` thay vì một ID case thật
- **Vấn đề:** grep toàn bộ `tc-data/` ra **~50 chỗ** cùng dạng hỏng (8 ở part1, 5 ở part2, 11 ở
  part3, 26 ở part4). `git log -p` xác nhận lỗi có sẵn từ commit `d225b25` ("ap toan bo 33 phat hien
  review cua Jordan — 160 -> 175 TC") — nghi một lượt tìm-thay-thế để renumber ID sau khi chèn case
  mới bị lỗi regex, xoá mất ID gốc, chỉ còn sót lại 1 chữ số cuối. **Không đoán lại ID gốc** (`K-01`)
  — không có cách xác định chắc chắn case tiền đề thật sự là gì chỉ từ 1 chữ số còn sót
- **Ảnh hưởng:** chặn toàn bộ nhóm case phụ thuộc tiền đề bị hỏng — chủ yếu UC-10 (giọng nói,
  MM_API_151/152/153/156/158/161/162/163/164/167…) và một số case cấu hình PUT/khôi phục. Không chặn
  case không có tiền đề hoặc tiền đề còn nguyên (như MM_API_62 vừa chạy được)
- **Cần ai trả lời:** người đã chạy lượt renumber gốc (nếu còn nhớ ánh xạ ID cũ→mới), hoặc QA quyết
  định viết lại tiền đề cho các case này từ đầu (đọc lại nghiệp vụ, không suy đoán từ mảnh còn sót)
