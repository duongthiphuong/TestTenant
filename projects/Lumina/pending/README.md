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

---

## Yêu cầu bổ sung 2026-10-27 — Cá nhân hóa + Mẫu văn bản

Nguồn: `../docs/yeu-cau-bo-sung-mau-vb-va-ca-nhan-hoa.md` · Plan: `../docs/PLAN-CNH-MAUVB.md` · Blueprint: `../docs/BLUEPRINT-CNH-MAUVB.md`.

### Q-LUM-22 · Mẫu VB và hồ sơ mở rộng nằm ở module nào?
- **Điền vào:** `README.md` §3 — hai dòng nhóm mới; §4 luồng nếu có
- **Phát sinh:** YC bổ sung mẫu văn bản + 3 trường hồ sơ; #13/#21 hiện có chưa đủ
- **Vấn đề:** Module mới hay mở rộng #13 Xuất báo cáo / #21 Thông tin cá nhân? Route UI?
- **Ảnh hưởng:** toàn bộ sheet CNH / MAUVB (selector, scope)
- **Cần ai trả lời:** PO / Dev

### Q-LUM-23 · Định dạng mẫu, placeholder, tiêu chí giữ bố cục
- **Điền vào:** `decisions.md` khi chốt; README §3 cột ghi chú
- **Phát sinh:** YC “theo cấu trúc, định dạng và bố cục mẫu” + checklist xuất Word
- **Vấn đề:** Upload/export `.docx` / `.dotx` / khác? Có placeholder (`{{...}}`) không? Tiêu chí chấp nhận giữ font/header/footer/logo?
- **Ảnh hưởng:** nhóm B4–B5 blueprint — thiếu thì không chấm PASS “giống mẫu”
- **Cần ai trả lời:** PO / BA

### Q-LUM-24 · Phạm vi quyền thư viện mẫu
- **Điền vào:** `README.md` §2 hoặc §4.3
- **Phát sinh:** checklist “chỉ thấy mẫu của mình”
- **Vấn đề:** Mẫu riêng tư / chia sẻ nhóm / mẫu hệ thống?
- **Ảnh hưởng:** nhóm B8 AUTHZ
- **Cần ai trả lời:** PO

### Q-LUM-26 · Ba trường hồ sơ — ràng buộc nhập liệu
- **Điền vào:** `README.md` §3 nhóm Cá nhân hóa hồ sơ
- **Phát sinh:** YC “khi tạo tài khoản: chức vụ, lĩnh vực, chuyên môn”
- **Vấn đề:** Bắt buộc hay tuỳ chọn? Free text hay danh mục? Sửa được sau tạo không? Tài khoản cũ?
- **Ảnh hưởng:** A1–A2, A4
- **Cần ai trả lời:** PO / BA

### Q-LUM-27 · Phạm vi “cá nhân hóa” và cách đo
- **Điền vào:** blueprint / decisions — tách In-scope vs Đề xuất
- **Phát sinh:** YC gốc chỉ 3 trường; checklist còn giọng văn, độ dài, ngôn ngữ, custom instructions, ghi nhớ sở thích
- **Vấn đề:** Release này chỉ 3 trường hay đủ checklist? Làm sao chứng minh “phù hợp đối tượng” (A/B artifact hay tiêu chí cứng)?
- **Ảnh hưởng:** A3, A6–A7 — dễ gen case ảo nếu không chốt
- **Cần ai trả lời:** PO

### Q-LUM-28 · Hành vi mặc định khi hồ sơ trống / tài khoản cũ
- **Điền vào:** `decisions.md`
- **Phát sinh:** YC “khi tạo tài khoản”; chưa nói migration
- **Vấn đề:** User cũ không có 3 trường → prompt mặc định thế nào? Để trống có bị chặn chat không?
- **Ảnh hưởng:** A4
- **Cần ai trả lời:** PO / Dev

### Q-LUM-29 · Bộ tài khoản alias nghề cho A/B cá nhân hóa
- **Điền vào:** `README.md` §2 tài khoản test; `DATA-INVENTORY-CNH-MAUVB.md`
- **Phát sinh:** inventory cần user_CNH_A/B (kế toán / pháp chế)
- **Vấn đề:** Có đủ ≥2 tài khoản test với quyền tạo/sửa hồ sơ không? (liên quan Q-LUM-15).
- **Cập nhật 2026-10-27:** Smoke **tự tạo user_B** qua admin API nếu thiếu (`cnh-seed-user-b.js` → `account.auto-created.local.md`). Q này còn mở cho **hồ sơ nghề khác nhau** (3 trường) — không phải thiếu login thứ 2.
- **Ảnh hưởng:** CNH_05 chấm khác biệt nghề vẫn BLOCKED đến Q-LUM-26/31; CNH_10 cách ly chạy được khi seed user_B OK
- **Cần ai trả lời:** Dev / QA (chỉ còn phần hồ sơ nghề)

### Q-LUM-31 · YC CNH/MAUVB đã deploy lên lumina.qctechnology.vn chưa?
- **Điền vào:** `README.md` §3 trạng thái test hai nhóm YC mới
- **Phát sinh:** smoke `cnh-mauvb-smoke-2026-10-27T08-31-09`
- **Vấn đề:** `GET /api/v1/users/me` không có 3 trường hồ sơ mới; menu không thấy thư viện mẫu VB. TC In-scope hàng loạt BLOCKED.
- **Ảnh hưởng:** toàn bộ sheet CNH / MAUVB / CROSS (trừ cleanup N/A)
- **Cần ai trả lời:** PO / Dev — báo khi build có UI/API

### Q-LUM-30 · Cho phép lane security / perf trên xuất mẫu Word?
- **Điền vào:** `README.md` §6 / §12
- **Phát sinh:** checklist NFR macro, link tải, xuất đồng thời
- **Vấn đề:** Môi trường đích có được phép probe macro/mã độc và tải xuất đồng thời không? (liên quan Q-LUM-18)
- **Ảnh hưởng:** B9–B10 — mặc định **không chạy** đến khi đồng ý rõ
- **Cần ai trả lời:** PO / QA lead

---

## Công cụ `/cong-cu` — YC mới 2026-11-10

Nguồn: `../docs/yeu-cau-cong-cu.md` · Blueprint: `../docs/BLUEPRINT-CONG-CU.md` · Đã chốt phạm vi + cách test: `../decisions.md` D-05.

### Q-LUM-32 · Ai được CRUD / cấu hình portal-tools?
- **Điền vào:** `README.md` §2 hoặc §3 dòng Công cụ — cột quyền
- **Phát sinh:** chốt QA «hỏi Dev» khi phân tích `/cong-cu`
- **Vấn đề:** User thường chỉ chạy tool (`can_edit/can_delete=false` trên probe). Ai tạo/sửa/xoá tool hệ thống, seed_key, gắn lĩnh vực? Có API admin không?
- **Ảnh hưởng:** case quản trị catalog; cleanup phiên/lịch sử
- **Cần ai trả lời:** Dev

### Q-LUM-33 · Cách đo «tỉ lệ chính xác» và ngưỡng PASS/FAIL
- **Điền vào:** `decisions.md` + rubric trong `testdata/cong-cu/`
- **Phát sinh:** QA yêu cầu đánh giá tỉ lệ chính xác sau khi chạy tool
- **Vấn đề:** So với gold answer nào? % ý chính / không bịa / đúng thể thức? Ngưỡng bao nhiêu mới PASS? (`K-01` — không tự chọn ngưỡng)
- **Ảnh hưởng:** mọi case CCT chất lượng nội dung — thiếu thì chỉ thu artifact, cột chất lượng = BLOCKED
- **Cần ai trả lời:** PO / QA lead

### Q-LUM-34 · Inventory control cấu hình từng tool
- **Điền vào:** blueprint / sheet Công cụ — cột «form»
- **Phát sinh:** QA yêu cầu mix đủ mức×định dạng cho **mọi** tool; UI Tóm tắt có 4×4, tool khác có thể khác
- **Vấn đề:** Tool nào cùng bộ mức độ+định dạng? Tool nào form khác (thiếu mức, thêm field…)?
- **Ảnh hưởng:** số case DT đợt 2 (~47 tool); gen sai form = case ảo
- **Cần ai trả lời:** Dev (hoặc QA dò UI trước khi gen đợt 2)
