# Quyết định đã chốt — DiGo

Nghiệp vụ / kỹ thuật **đã được người xác nhận** nhưng chưa (hoặc chưa đủ) trong tài liệu nguồn.
Agent bắt buộc đọc file này trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`, không phải ở đây.

Ngày ghi dạng tuyệt đối — file này sống lâu hơn trí nhớ người viết ra nó.

---

### D-02 · Tài liệu duy nhất là tờ trình, không phải đặc tả
- **Chốt:** 2026-08-20 · QA sau khi đọc hết tài liệu
- **Kết luận:** `docs/Bao_cao_Nen_tang_Thon_ban_so_So_KHCN_Lang_Son_1 (1).docx` là **báo cáo của Sở
  KH&CN Lạng Sơn trình UBND tỉnh xin chủ trương**, tháng 8/2026. Sản phẩm tên **«Thôn bản số»** —
  nền tảng số tương tác Xã – Thôn.
- **Dùng được cho:** hiểu nghiệp vụ, 3 nhóm người dùng, 8 nhóm chức năng, 5 luồng chính (§V của báo
  cáo mô tả theo từng bước).
- **KHÔNG dùng được cho:** viết test case chi tiết — không có màn hình, tên trường, quy tắc kiểm tra,
  tên trạng thái, thông báo lỗi, ma trận phân quyền.
- **Hệ quả bắt buộc nhớ:** các con số trong báo cáo ("dưới 05 phút", "trên 90%", "01 phút") là **mục
  tiêu chính sách trong tờ trình**, không phải tiêu chí nghiệm thu. Không được biến thành assert
  (`K-01`) — xem `D-13` (đóng Q-DIGO-13).
- **Thêm một điều báo cáo tự khai:** các phân hệ *"đều đã có sản phẩm hoàn chỉnh của doanh nghiệp
  công nghệ số trong nước"*, triển khai *"chủ yếu là cài đặt, tùy biến"*. Đã **hiệu chỉnh** bởi
  `D-08`: sản phẩm do **bên mình** xây.

### D-01 · Dự án mới nhận, mới có URL và một tài khoản
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** nhận `https://digital-gov.ddns.net/` + một tài khoản `admin`. **Chưa có tài liệu
  nào**, `docs/` rỗng. **Server đang tắt** — đã kiểm, không kết nối được và DNS không phân giải.
- **Cập nhật:** server từng trả HTTP 200 (2026-08-21) nhưng QA 2026-08-22 xác nhận **Q-DIGO-02 vẫn
  chưa** — chưa coi môi trường sẵn sàng chạy. Xem `pending/` Q-DIGO-02.

### D-23 · Môi trường bật theo yêu cầu — báo Dev trước mỗi đợt test (đóng Q-DIGO-02)
- **Chốt:** 2026-09-03 · user
- **Kết luận:** `digital-gov.ddns.net` **không đảm bảo bật thường trực**. Hiện tại **không bật ổn định**.
  Trước mỗi đợt test cần **báo Dev bật server** rồi mới chạy.
- **Hệ quả:** Phase 0.5 canary của `run-tc` vẫn tự chặn nếu môi trường chưa lên; QA chủ động ping Dev
  trước lượt chạy, không tự coi "thấy HTTP 200 một lần" = sẵn sàng.
- **Ghi chú:** lượt 2026-09-03 server đang sống (đã chạy multi-tenancy + Wave 1 trên tenant Thất Khê).

### D-03 · Có dữ liệu thật — cấm security / tải nặng; dọn bằng API (đóng Q-DIGO-03)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** môi trường **có dữ liệu thật**.
- **Cấm:** lane `security` · case tải nặng · **không** đụng / xuất dữ liệu cá nhân nhạy cảm (dân
  cư, hộ nghèo, đối tượng chính sách…) vào file kết quả — dùng alias (`D-04`).
- **Cleanup:** sau mỗi case (hoặc cuối batch đã tạo dữ liệu test) **phải gọi API để xoá** — không
  để rác trên hệ có dữ liệu thật. Verify đã mất (`D-02` v1.1). Tiền tố nhận diện `QA-AUTOTEST` khi
  tạo được trên UI/API.
- **Được mutate:** chỉ trên dữ liệu test tự tạo; không sửa/xoá dữ liệu nghiệp vụ thật.

### D-04 · Gen TC Web + App, tránh trùng (đóng Q-DIGO-10)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** gen test case cho **cả web và app**.
- **Cách viết:** luồng/chức năng **chung** → một case, ghi nền tảng `[Both]` / ghi chú Web+App.
  Phần **riêng** nền tảng → case riêng `[Web]` hoặc `[App]`. **Không** nhân đôi step y hệt làm dài bộ.
- **Phase hiện tại:** phân tích tài liệu + **gen dần** TC để khi web sẵn sàng tester join được và
  hiểu đúng luồng (dự án gấp) — `D-07`.

### D-05 · Phase Tester: phân tích + gen dần trước khi web sẵn (cập nhật Q-DIGO-04)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** phần mềm **đang được dev triển khai**. Chưa bổ sung tài khoản theo vai trò.
- **Việc QA làm ngay:** phân tích tài liệu + gen TC dần (blueprint / case mức luồng + chỗ hở),
  **không** chờ đủ account mới bắt đầu viết. Khi web sẵn → join chạy; thiếu account → `BLOCKED`
  (`K-01`), không bịa.
- **Q-DIGO-04** vẫn treo về ma trận quyền / cấp account — không chặn gen.

### D-06 · ADO bug board = GovServices-Platform (đóng Q-DIGO-06)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** log bug vào org `bpn25106`, project **`GovServices-Platform`**, team
  **`GovServices-Platform Team`**.
- **Sprint mẫu (URL taskboard):**  
  `…/GovServices-Platform/Sprint 34-2026 form 17-8 to 21-8`  
  Path iteration: `GovServices-Platform\Sprint 34-2026 form 17-8 to 21-8` — đã ghi
  `ado-sprints.yml` + `bug-routing.yml`.

### D-07 · Lịch join test / demo khách (đóng Q-DIGO-07)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:**
  - **~2026-08-24:** có thể join test
  - **~2026-08-25–26:** gửi bản demo sớm nhất cho khách
- **Hệ quả:** ưu tiên gen TC / checklist sẵn trước 24/8; không chờ đặc tả “đầy đủ tuyệt đối”
  (`D-09`).

### D-08 · Sản phẩm bên mình xây — đề xuất khách, hướng nhân bản (đóng Q-DIGO-08)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** đây là **sản phẩm bên mình xây dựng**, đưa phương án đề xuất khách hàng; nếu tốt sẽ
  ký hợp đồng và **có thể nhân bản cho nhiều xã**.
- **Hệ quả:** kỳ vọng lấy từ tài liệu nội bộ + hệ thật khi có; **không** giả định là sản phẩm
  vendor bên thứ ba. **Không** tự nối MyMeeting / nhà cung cấp ngoài (`K-01`). Báo cáo tờ trình tỉnh
  vẫn là ngôn ngữ chính sách, không thay đặc tả kỹ thuật (`D-09`).

### D-09 · Tài liệu hiện tại = hướng phát triển / base, chưa đủ chi tiết (đóng Q-DIGO-01)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** bộ tài liệu hiện có là **hướng phát triển của dev / base**. Trong quá trình làm sẽ
  **có bổ sung**; **chưa** phải bản chi tiết, đầy đủ, chính xác nhất.
- **Hệ quả gen TC:** được gen dần theo base + `Tóm_tắt_chức_năng.md` + luồng README; chỗ thiếu →
  `pending/` / expected dạng quan sát / `BLOCKED` khi chạy. **Không** bịa field/trạng thái.
  Khi doc/UI đổi → cập nhật gia tăng (`K-06`), không regenerate toàn bộ.

### D-10 · Phạm vi test = tất cả nhóm chức năng (đóng Q-DIGO-09)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** thí điểm / đợt gen-test gồm **tất cả** nhóm chức năng (7 cơ bản + nâng cao nếu có
  trên build). Không cắt scope trừ khi PO đổi lại.

### D-11 · Tích hợp đã biết: Zalo OA + bản đồ/định vị sự cố (đóng Q-DIGO-11 — một phần)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Trong phạm vi đã nêu:**
  - **Zalo OA** — người dân theo dõi
  - **Bản đồ số** — khi sự cố / phản ánh hiện trường: chụp ảnh **kèm định vị** gửi lên
- **Chưa nêu trong lượt này:** SMS · loa truyền thanh · VNeID · IOC tỉnh — không tự khẳng định đã
  nối; khi gặp trên UI thì ghi evidence + hỏi thêm nếu cần assert.

### D-12 · Hành vi offline (đóng Q-DIGO-12)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:**
  - Cán bộ thao tác/gửi khi offline; khi có mạng hệ thống **tự bắt và đồng bộ lên** — **không** bắt
    cán bộ vào thao tác tay lại.
  - **Không gửi trùng, không mất** dữ liệu đã soạn.
  - Đang dùng mà mất sóng: **lưu lại**, không mất hết — tránh nhập lại từ đầu.
  - Offline vẫn **thao tác được hết**, nhưng **chưa báo thành công** (đến khi đồng bộ xong).
- **Bổ sung 2026-08-27 · BA:** offline **hiển thị đầy đủ mọi tính năng** — không ẩn/khoá control nào
  trên UI khi mất mạng. Khác biệt duy nhất là thao tác được lưu cục bộ + gắn trạng thái "chưa gửi",
  tự gửi khi có mạng lại.
- **Hệ quả TC:** case offline assert đồng bộ tự động + không trùng/mất + UX “chưa thành công” khi
  offline; **thêm** assert mọi nút/control vẫn hiển thị và bấm được khi offline (không phải bị disable
  hay ẩn đi); thiếu thiết bị/môi trường giả lập mất sóng → `BLOCKED` (không Failed).

### D-14 · Upload file: giới hạn 15MB và chặn sai định dạng (đóng yêu cầu QA 2026-08-22)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:**
  - File **>15MB** phải bị chặn (validation UI hoặc server).
  - File **sai định dạng** (đuôi/MIME không được phép) phải bị chặn, không lên hệ.
- **Hệ quả TC:** dùng file thăm dò từ `shared/upload-fixtures/` (invalid + file >15MB sinh tại chỗ);
  whitelist đuôi chi tiết chưa có doc → expected ghi **quan sát** chặn/nhận, không bịa chuỗi lỗi.
- **Chưa chốt:** danh sách đuôi cho phép đầy đủ → `Q-DIGO-16` nếu cần assert cụ thể.

### D-15 · Phiên idle 15–30 phút → về màn Login (đóng yêu cầu QA 2026-08-22)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** không thao tác **15–30 phút** (tester ghi đúng số phút đã dùng vào nhật ký) rồi thao
  tác tiếp → hệ **đưa về màn Login** (hoặc yêu cầu đăng nhập lại).
- **Hệ quả TC:** không tự chọn ngưỡng khác 15–30p trong một lượt; nếu hệ dùng ngưỡng khác → báo số
  đo quan sát (D-13), không chấm đạt SLA.

### D-16 · Push notification App — deep link màn chi tiết (đóng yêu cầu QA 2026-08-22)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** App **tắt hoặc background** vẫn **nhận push**; bấm notification → mở **đúng màn
  chi tiết** bản ghi (thông báo/nhiệm vụ/…), không chỉ mở splash/home.
- **Hệ quả TC:** chỉ `[App]`; cần 2 thiết bị hoặc Web gửi + App nhận; không phát cảnh báo thật ngoài
  cổng W1_25.

### D-17 · Đăng nhập cùng account trên 2 máy — quan sát máy cũ (đóng yêu cầu QA 2026-08-22)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** cần case kiểm khi login cùng account trên máy thứ hai — **ghi nhận hành vi máy cũ**
  (còn phiên / bị đăng xuất / thông báo trùng phiên…).
- **Hệ quả TC:** cần **2 thiết bị App** (hoặc 1 App + 1 Web nếu cùng account); thiếu thiết bị →
  `BLOCKED`. Expected: mô tả hành vi quan sát + so khớp khi PO chốt chính sách phiên (treo
  `Q-DIGO-17` nếu chưa có quy định).

### D-18 · Timestamp offline — nhận vs gửi (đóng yêu cầu QA 2026-08-22)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:**
  - **Nhận khi offline:** máy offline lúc T0; bản ghi phát sinh lúc T1; máy online lúc T2 → UI hiển
    thị thời gian **T1** (thời điểm gửi/phát sinh thật), không phải T2.
  - **Gửi khi offline:** soạn/gửi lúc T0 offline; đồng bộ thành công lúc T1 → timestamp trên hệ =
    **T1** (lúc đồng bộ), **không** ghi T0 (lúc soạn offline).
- **Hệ quả TC:** đồng hồ thiết bị + server phải ghi vào nhật ký; chỉ assert quan hệ thời gian, không
  chấm SLA (D-13).

### D-13 · Con số tờ trình: chỉ báo số đo, không chấm đạt (đóng Q-DIGO-13)
- **Chốt:** 2026-08-22 · QA (Phuong) — khớp `K-01`
- **Kết luận:** các con số trong báo cáo ("dưới 05 phút", "trên 90%"…) **không** dùng làm tiêu chí
  Pass/Fail. QA **chỉ được báo số đo** quan sát được, **không chấm đạt/không đạt**.

### D-19 · Giao nhiệm vụ xã → thôn — từ chối, thu hồi/sửa, quá hạn, ai đóng luồng (đóng 1/4 Q-DIGO-15, §4.1)
- **Chốt:** 2026-08-27 · BA (confirm qua user)
- **Kết luận:**
  - **Thôn được quyền từ chối** nhiệm vụ (trước đây tài liệu không nói tới).
  - **Xã sửa được nhiệm vụ đã giao và gửi lại** (thu hồi + chỉnh + gửi lại, không phải giao mới từ đầu).
  - **"Quá hạn" KHÔNG phải một trạng thái riêng** — nó là **note/cảnh báo** gắn trên nhiệm vụ đang ở
    trạng thái *chưa tiếp nhận* / *đã nhận* / *đang thực hiện*, không đổi trạng thái nhiệm vụ.
  - **Ai đóng luồng:** công chức xã xác nhận hoàn thành → hết luồng.
- **Bổ sung 2026-09-03 (user xác nhận):** **xã ĐƯỢC đóng nhiệm vụ ("Xác nhận hoàn thành") kể cả khi
  thôn còn "Chưa nhận"** — thẩm quyền của xã, không phải lỗ hổng. → W1_74 = `not-a-bug.md` NB-01.
  (Toggle "Xã xác nhận" TẮT → thôn tự đóng: vẫn chờ Dev/BA — `Q-DIGO-20`.)
- **Còn thiếu — KHÔNG bịa:** đây là mô tả **chức năng** theo lời BA, không phải **nhãn chữ chính xác**
  hiển thị trên UI (nút "Từ chối" tên gì, tên 3-4 trạng thái hiển thị đúng ra sao). Nhãn chữ thật vẫn
  phải lấy từ UI probe khi có build — `K-01` cấm bịa chuỗi UI.
- **Hệ quả TC:** mở lại được các case `DIGO_W1_48/49` (giao nhiệm vụ nhánh ✗) theo đúng hành vi trên;
  thêm case "thôn từ chối nhiệm vụ" + "xã thu hồi/sửa nhiệm vụ đã giao" (**chưa có trong 70 TC hiện
  tại** — cần QA duyệt scope thêm case theo `K-06`, không tự regenerate cả bộ). Assert nhãn chữ UI thì
  ghi **quan sát**, không so khớp chuỗi cứng cho tới khi có UI probe.

### D-20 · Báo cáo định kỳ — nộp muộn, sửa, cộng dồn khi trả lại (đóng 2/4 Q-DIGO-15, §4.2)
- **Chốt:** 2026-08-27 · BA (confirm qua user)
- **Kết luận:**
  - **Cho phép nộp muộn** — hệ **không chặn**.
  - **Cho phép thu hồi để sửa lại** sau khi đã nộp.
  - **Cộng dồn chỉ tính khi xã đã nhấn "hoàn thành"** — báo cáo thôn nộp nhưng chưa được xã chốt thì
    **không** nằm trong số liệu tổng hợp. Không phải "cộng rồi trừ ra" — đơn giản là chưa tính.
- **Hệ quả TC:** case cộng dồn (§4.2 note "chỗ đáng test nhất") phải test đúng: (a) thôn nộp, xã trả
  lại sửa → số liệu **không xuất hiện** trong bảng tổng hợp xã; (b) xã nhấn hoàn thành → số liệu **mới**
  cộng vào; (c) nộp sau hạn vẫn được nhận, không bị chặn ở form nộp.

### D-21 · Sự cố hiện trường — danh mục, tự chuyển, ngưỡng "nghiêm trọng", thời hạn (đóng 3/4 Q-DIGO-15, §4.3)
- **Chốt:** 2026-08-27 · BA (confirm qua user)
- **Kết luận:**
  - **Danh mục loại vụ việc: xã tự cấu hình** — không phải danh mục cứng chung toàn hệ.
  - **"Tự chuyển đến đúng công chức phụ trách"** dựa trên **phòng ban** của cán bộ — mỗi phòng ban
    được **gán phụ trách** một/nhiều loại vụ việc, hệ chuyển theo đúng ánh xạ đó.
  - **"Nghiêm trọng" KHÔNG có ngưỡng số/công thức** — cán bộ thôn **tự đánh giá và tick chọn** thủ công.
  - **Thời hạn xử lý** lấy từ **cấu hình chung SLA**, nhưng **cán bộ xã sửa được ngay trên từng hồ sơ**.
- **Hệ quả TC — quan trọng:** **không được assert một ngưỡng số cứng** cho "nghiêm trọng" (đây là
  quyết định chủ quan của người dùng qua tick chọn, không phải hệ tự tính — khớp tinh thần `K-01`/`D-13`
  "không tự đặt ngưỡng"). TC nên test: tick "nghiêm trọng" → có báo đồng thời lãnh đạo xã hay không;
  danh mục hiển thị đúng cấu hình của xã (không hardcode danh mục mẫu); sửa thời hạn trên hồ sơ có
  ghi đè đúng cấu hình SLA chung hay không.

### D-22 · Phản ánh của dân — trưởng thôn nhập thay, phản ánh trùng lặp (đóng 4/4 Q-DIGO-15, §4.4)
- **Chốt:** 2026-08-27 · BA (confirm qua user)
- **Kết luận:**
  - **Trưởng thôn nhập thay vẫn dùng đúng form nhập người gửi như bình thường** — ghi tên **người dân
    thực sự phản ánh**, không phải tên trưởng thôn. Trưởng thôn chỉ là người thao tác nhập hộ.
  - **Phản ánh trùng lặp: hệ cảnh báo, KHÔNG chặn** — người dùng xác nhận thì vẫn tạo được bình thường.
- **Hệ quả TC:** case "trưởng thôn nhập thay" phải assert đúng **tên người dân** trong hồ sơ (không phải
  tên tài khoản đang đăng nhập); case trùng lặp assert **có cảnh báo + vẫn tạo được khi xác nhận tiếp
  tục**, không phải case chặn cứng.
