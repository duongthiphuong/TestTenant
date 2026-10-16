# Câu hỏi chưa ai chốt — Lumina

Chốt được rồi thì chuyển sang `../decisions.md` và **xoá khỏi đây** — không để một vấn đề nằm ở cả
hai chỗ (`K-03`).

---

### Q-LUM-11 · Ngưỡng CER / % ký tự đúng cho OCR
- **Điền vào:** `README.md` §Phạm vi test — dòng OCR, cột Trạng thái; và ngưỡng dùng để chấm PASS/FAIL trong báo cáo OCR
- **Phát sinh:** `ING-006` và toàn bộ nhóm chấm CER (IMG/TBL/PRT/BLR/HWR)
- **Vấn đề:** spec chưa chốt ngưỡng chấp nhận được. `README` bộ testdata có thang nội bộ
  (≤1% / ≤5% / ≤15%) nhưng đó là thang của **bộ sinh dữ liệu**, không phải SLA sản phẩm.
- **Ảnh hưởng:** ~25 file chấm CER. Hiện ghi CER/WER làm bằng chứng, **không** chấm PASS/FAIL
  (`K-01` — không tự chọn ngưỡng).
- **Cần ai trả lời:** PO / BA

### Q-LUM-12 · Phạm vi bóc tách biểu đồ
- **Điền vào:** `README.md` §Phạm vi test — thêm dòng "bóc tách biểu đồ" nếu nằm trong phạm vi
- **Phát sinh:** `ING-007` (đã lọc khỏi lượt OCR)
- **Vấn đề:** chỉ bóc caption, hay cả nội dung biểu đồ bằng Vision?
- **Ảnh hưởng:** 1 case
- **Cần ai trả lời:** Dev / PO

### Q-LUM-13 · 8 câu BỎ QUA có phải lỗi hệ thống không
- **Điền vào:** `not-a-bug.md` N-02 — chuyển thành mục lỗi trong `defects/BUG-LIST.md` nếu tái lập được
- **Phát sinh:** run `20260817-193139` — xem `../not-a-bug.md` N-02
- **Vấn đề:** quãng đứng tạm thời hay lỗi tái lập được?
- **Cần:** chạy lại đúng 8 câu đó, không cần hỏi ai — chỉ cần thời gian máy

---

### Q-LUM-14 · Danh sách vai trò và ma trận quyền
- **Điền vào:** `README.md` §2 — thay bảng "suy đoán" bằng bảng vai trò thật
- **Phát sinh:** `docs/danh-sach-chuc-nang.xlsx` chỉ nhắc *"phân quyền ai được xem và dùng chung"*,
  không liệt kê vai trò
- **Vấn đề:** hiện §2 của README là **suy đoán từ mô tả chức năng**, chưa xác minh. Không có ma trận
  quyền thì không viết được case phân quyền — đặc biệt case chéo: user A có xem được bộ dữ liệu của
  user B không, thành viên nhóm thấy gì.
- **Ảnh hưởng:** cả nhóm chức năng "Nhóm & chia sẻ" (chưa test), và mọi case negative về quyền
- **Cần ai trả lời:** PO / Dev

---

### Q-LUM-15 · Tài khoản test cho kiểm chia sẻ nhóm
- **Điền vào:** `README.md` §2 — dòng "Tài khoản test"
- **Phát sinh:** rà README theo mẫu chuẩn 2026-08-19
- **Vấn đề:** hiện chỉ có tài khoản admin và một user. Kiểm chia sẻ cần **tối thiểu 2 user khác chủ
  sở hữu**, và kiểm nhóm cần thêm 1 user nữa để có chủ nhóm + thành viên + người ngoài.
- **Ảnh hưởng:** toàn bộ case chia sẻ và nhóm — hiện `BLOCKED`
- **Cần ai trả lời:** Dev

---

### Q-LUM-16 · Tài liệu bóc tách LỖI thì thế nào?
- **Điền vào:** `README.md` §4.1 — thay khối `⚠` trong sơ đồ vòng đời tài liệu
- **Phát sinh:** sơ đồ trạng thái `Chờ xử lý → Đang xử lý → Sẵn sàng`; không tài liệu nào mô tả
  nhánh lỗi
- **Vấn đề:** file hỏng / định dạng lạ / quá lớn thì hiển thị trạng thái gì? Có nút xử lý lại không?
  Tài liệu lỗi có bị tính vào bộ dữ liệu khi trả lời không?
- **Ảnh hưởng:** cả nhóm case biên của upload — hiện chưa viết được vì không biết kỳ vọng
- **Cần ai trả lời:** Dev / PO

---

### Q-LUM-17 · Luồng nhóm — từ chối lời mời và xoá thành viên
- **Điền vào:** `README.md` §4.3 — thay khối `⚠` trong sơ đồ chia sẻ và nhóm
- **Phát sinh:** `docs/danh-sach-chuc-nang.xlsx` mục "Quản lý nhóm" chỉ ghi *"đồng ý hoặc từ chối
  lời mời"*, không nói tiếp
- **Vấn đề:** từ chối rồi mời lại được không? Xoá thành viên khỏi nhóm thì dữ liệu đã chia sẻ với họ
  còn truy cập được không? Rời nhóm tự nguyện có khác bị xoá không?
- **Ảnh hưởng:** nhóm chức năng "Nhóm & chia sẻ"
- **Cần ai trả lời:** PO

---

### Q-LUM-18 · Hai hệ có chứa dữ liệu thật không?
- **Điền vào:** `README.md` §6 — dòng "Có dữ liệu thật của người dùng"
- **Phát sinh:** rà README theo mẫu chuẩn 2026-08-19
- **Vấn đề:** chưa ai xác nhận `lumina.qctechnology.vn` và `ai.quanglam.gov.vn` có chứa tài liệu
  thật của khách hay không. Nếu **có** thì cấm lane `security`, cấm case tải nặng, và phải che dữ
  liệu cá nhân trước khi ghi ra đĩa (`D-04`).
- **Ảnh hưởng:** quyết định được phép chạy lane nào — hiện đang mặc định coi là an toàn, **rủi ro**
- **Cần ai trả lời:** PO / Dev


### Q-LUM-19 · Canary ingest chưa hoàn tất trước khi tải k6
- **Điền vào:** `README.md` §12 — đoạn tình trạng canary xử lý tài liệu.
- **Phát sinh:** run `lumina-20261015-121857-60bc03`, 2026-10-15.
- **Vấn đề:** upload và ingest trả HTTP 200/code 0 nhưng 52 quan sát đúng document ID vẫn RUNNING; cuối cùng progress 0, hết thời hạn vận hành 300 giây. Chưa có log worker/queue hoặc cấu hình parser/embedding để xác định nguyên nhân; nhãn sơ bộ Unknown, không xác nhận bug.
- **Ảnh hưởng:** chưa chạy trọn bài tải từ upload mới. Bài GET và bài chat trên fixture DONE là phạm vi độc lập, không đóng câu hỏi này. Đối chứng PDF `lumina-pdf-20261015061750964-2357b9` tới 80% nhưng vẫn RUNNING/chunkCount 0 sau 300 giây; đã xoá và xác minh sạch dataset.
- **Dọn dẹp:** dataset đã xoá, kiểm tra độc lập không còn tài nguyên đúng RUN_ID.
- **Bằng chứng:** `automation/k6/reports/lumina-20261015-121857-60bc03-REPORT.md`.
- **Cần ai trả lời:** Dev pipeline / QA; kiểm worker, queue và parser trên tài liệu TXT nhỏ rồi xác minh tới DONE.

### Q-LUM-20 · SLA và mô hình danh tính cho đánh giá hiệu năng
- **Điền vào:** `README.md` §12 — SLA hiệu năng; không tự suy từ ngưỡng tham chiếu trong script.
- **Phát sinh:** bài truy cập `access-20261015-124708-c19510` và canary ingest.
- **Vấn đề:** cần chốt P95, tỷ lệ lỗi, thời gian xử lý theo cỡ/loại file và kết quả dùng một token có đại diện cho mục tiêu đánh giá hay không. QA đã cho phép dùng chung token để đo hiện tại; chưa có SLA sản phẩm.
- **Ảnh hưởng:** kết luận PASS/FAIL hiệu năng của các bài truy cập và AI; hiện chỉ ghi số đo.
- **Cần ai trả lời:** PO / QA / Dev vận hành.


### Q-LUM-21 · Token dùng chung bị từ chối khi xác minh/cleanup sau AI dài
- **Điền vào:** `README.md` §12.1 — đoạn token HTTP 401 và trạng thái bài tải AI.
- **Phát sinh:** `lumina-chat-20261015060603861-68a548`, 2026-10-15.
- **Vấn đề:** cùng token đã được chấp nhận ở canary và lúc tạo 6 trợ lý/session; một AI stream hoàn tất, sau đó GET xác minh session, list session, DELETE chat và sweeper trả 401. Token mới dừng/xoá được tất cả tài nguyên. Chưa biết TTL, cơ chế refresh, thu hồi khi login khác hay log server; không tự gọi là token hết hạn hoặc bug sản phẩm.
- **Ảnh hưởng:** bài tải AI dừng sớm bởi cổng cleanup; không đủ lịch tải, không suy P95 đại diện từ một câu trả lời hoàn tất.
- **Bằng chứng:** `automation/k6/reports/lumina-chat-20261015060603861-68a548-REPORT.md` và `-recovery.json`.
- **Cần ai trả lời:** Dev auth / QA; xác nhận vòng đời token và request nền bắt buộc của client trước lượt tải AI dài tiếp theo.

#### Bằng chứng bổ sung cho Q-LUM-19 / Q-LUM-21 — 15/10/2026

Run `lumina-full-20261015-135248` trên đúng domain/build: TXT mới đã DONE/progress 1 sau khoảng 10,26 giây kể từ response ingest; không đóng Q-LUM-19 vì chưa xác định nguyên nhân khác biệt với lượt cũ. Điểm chặn lần này chuyển sang AI timeout 300 giây, rồi bốn API cleanup trả 401. Đã phục hồi bằng token mới và xác minh sạch. Toàn bộ tải 6 VUs bị chặn tại canary. Dev cần log inference/auth lúc 13:53–13:58 UTC+7 và chính sách TTL/thu hồi token; nhãn nguyên nhân Unknown, không xác nhận bug. Bằng chứng: `../automation/k6/reports/lumina-full-20261015-135248-REPORT.md`. Điền vào README §12.2 và các mục Q-LUM-19/Q-LUM-21 khi Dev/QA chốt.