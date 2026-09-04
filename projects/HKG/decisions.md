# Quyết định đã chốt — HKG (Họp không giấy)

Nghiệp vụ / kỹ thuật **đã được người xác nhận** nhưng chưa (hoặc chưa đủ) trong tài liệu nguồn.
Agent bắt buộc đọc file này trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`, không phải ở đây.

Ngày ghi dạng tuyệt đối — file này sống lâu hơn trí nhớ người viết ra nó.

---

### D-01 · Môi trường test là dev/test, dữ liệu giả
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** `https://qctech.ddns.net:44383/` là môi trường **test/dev**, **không** chứa dữ liệu
  thật của người dùng.
- **Hệ quả:** được chạy lane `security`, được chạy case tải nặng. Vẫn phải dọn dữ liệu sau mỗi
  case (`D-01` của v1.1) và đặt tiền tố `QA-AUTOTEST`.

### D-02 · Được mutate dữ liệu tự do
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** được tạo/sửa/xoá phiên họp, tài liệu, phiếu biểu quyết thoải mái.
- **Ràng buộc còn lại:** dọn ngay sau từng case, không dồn cuối batch.

### D-03 · Chỉ có một hệ đang chạy
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** không có hệ demo/staging song song. Không cần cảnh báo "chạy nhầm hệ" trong README.
- **Lưu ý khi đổi:** nếu về sau có hệ thứ hai, phải cập nhật `README.md` §6 ngay — chạy nhầm hệ
  **không** làm script chết, nó cho ra báo cáo hợp lý và sai (`E-02`).

### D-04 · Sắp tích hợp Phiếu biểu quyết vào module Meeting
- **Chốt:** 2026-08-19 · QA thông báo
- **Nội dung:** module **Phiếu biểu quyết** sẽ được tích hợp vào module **Meeting (Tham gia phiên
  họp)**. Chưa làm xong tại thời điểm ghi.
- **Bối cảnh:** tài liệu test hiện ghi hạn chế *«Chưa tích hợp với Tham gia phiên họp nên chưa khởi
  chạy được phiếu từ nơi sử dụng (Phiên họp)»*. Đây chính là thứ sắp được gỡ.

**Hệ quả cho việc test — ba điều:**

1. **Trạng thái case hiện tại:** case chạy phiếu **từ trong phiên họp** vẫn là `BLOCKED`, **không
   phải `FAIL`**. Chưa có chức năng thì không có gì để hỏng (`E-05`).
2. **Chuẩn bị case trước.** Luồng đã biết đủ để soạn: `Tạo phiếu / chọn từ mẫu → Khởi chạy →
   Thực hiện biểu quyết → Kết thúc (tự động hoặc dừng thủ công) → Công bố kết quả`. Soạn sẵn thì
   dev xong là chạy được ngay, không mất một vòng chờ.
3. **Luật chặn đã biết phải phủ ngay từ đầu** (nguồn: `Thao tác cho từng thành phần tham gia.xlsx`):
   - Phải **xác nhận tham gia** *hoặc* **đồng ý ủy quyền** mới được **khởi chạy phiếu**
   - Phải xác nhận tham gia *hoặc* đồng ý ủy quyền mới được **biểu quyết** — không thì hiện cảnh báo
   - Phải xác nhận tham gia *hoặc* đồng ý ủy quyền mới bấm được **Xem kết quả** (với phiếu gắn phiên họp)

**Cần theo dõi khi tích hợp xong:** hai bộ tên trạng thái phiếu (`Q-HKG-05`) rất có thể được thống
nhất lại trong lần tích hợp này — kiểm lại tên hiển thị **sau** khi dev xong, đừng chốt theo tài
liệu cũ. Cùng lúc đó soi luôn lệch chữ mobile «Công khai kết quả» vs desktop «Công bố»
(`Q-HKG-11`).

### D-05 · Đọc Figma bằng PAT + `keo-design.js`, không phụ thuộc MCP
- **Chốt:** 2026-08-20 · QA (đã cấp `FIGMA_TOKEN` vào `.env`)
- **Kết luận:** nguồn sự thật design trong repo là snapshot tại `docs/figma/*.md` (kéo bằng
  `node shared/figma/keo-design.js`). Figma MCP (`.mcp.json`) **không bắt buộc** để làm TC.
- **Đã kéo (2026-08-20):**
  - `hop-khong-giay-mobile` — file `WtuE9ORJoVtuDoteTgj8pW`
  - `cuoc-hop-nhieu-noi-dung` — file `sj0hC3og66I9uLN7fThxgK`
  - `meeting` — file `vwzdcoTKWnoD00ivYwg7dK`
  - Review so sánh: `docs/figma/REVIEW-mobile-vs-desktop.md`
- **Giới hạn giữ nguyên:** thiết kế ≠ hệ thống thật; không có prototype flow trong snapshot; assert
  chuỗi vẫn phải xác minh UI trước khi chốt `Q-HKG-03` / `Q-HKG-05` / `Q-HKG-11`.
- **JSON thô (~120 MB):** bằng chứng API — ưu tiên không commit; chỉ giữ `.md` + REVIEW để diff.

### D-06 · Phase Meeting hiện tại (roadmap QA/dev)
- **Chốt:** 2026-08-20 · QA (Phuong) — plan phase đang làm
- **Thứ tự công việc:**
  1. **Giữ UI web hiện tại** — không mở đợt redesign web trong phase này
  2. **Tích hợp biểu quyết vào phiên họp** — nối tiếp `D-04`; case từ trong phiên vẫn `BLOCKED` đến khi build có chức năng
  3. **App mobile UI/UX mới** — ưu tiên **Android**; mốc **2026-08-25** cần **1 APK** đủ tính năng đã chốt (`D-07`), **chạy được**; nghiệm thu theo checklist presence, **chưa săn lỗi UI/bug nhỏ**
  4. **Quay lại sửa UI web** — ngoài scope gen/chạy TC đợt smoke hiện tại; mở sau khi 1–3 xong
- **Hệ quả test:**
  - Bộ `HKG_SM_*` = smoke Web+Mobile theo nghiệp vụ; **không** thay checklist APK 25/8
  - Checklist mốc APK: `testcases/CHECKLIST-APK-20260825.md`
  - Việc 4 → không gen TC redesign web trước khi có đợt mới

### D-07 · Phạm vi APK mobile mốc 2026-08-25 (đóng Q-HKG-13)
- **Chốt:** 2026-08-20 · QA — khớp Figma `WtuE9…` + phase `D-06` mục 3
- **Trong phạm vi APK (phải có / thao tác được trên checklist):**
  - Đăng nhập (và quên MK nếu đã có trên build — OTP vẫn có thể Blocked `Q-HKG-12`)
  - Lịch / trang chủ (tháng·tuần·ngày nếu build có)
  - Trong phiên: điểm danh · diễn biến / phát biểu · tài liệu phiên · phiếu biểu quyết (list · vote · kết thúc/công khai nếu role có) · ghi chú cá nhân
- **Ngoài phạm vi APK đợt này** (không Fail vì thiếu trên mobile; vẫn test trên **web** nếu cần):
  - Ủy quyền · báo vắng · màn hình chờ đa vai trò
  - Tạo/sửa phiếu · mẫu phiếu · CRUD phiên họp · khách mời · sơ đồ chỗ ngồi · kết luận · chat
- **Cách chấm mốc 25/8:** cột *Cài được · Vào được · Có màn · Thao tác được* trên checklist — **không** bắt buộc PASS/FAIL theo assert chuỗi như Excel smoke; lỗi UI nhỏ ghi chú, không chặn “đủ tính năng chạy được” trừ khi không vào được luồng cốt lõi.
- **Nguồn design:** `docs/figma/hop-khong-giay-mobile.md` · `REVIEW-mobile-vs-desktop.md` · nguồn mobile chính thức theo `D-16`.

### D-08 · Badge trạng thái phiên họp (đóng Q-HKG-03)
- **Chốt:** 2026-08-21 · QA (Phuong)
- **Khi đang họp, chuỗi hiển thị:** `Đang diễn ra`
- **Bộ trạng thái phiên (component Figma `cuoc-hop-nhieu-noi-dung`):**  
  `Bản nháp` · `Công bố` · `Chờ duyệt` · `Đã hủy` · `Bị từ chối` · `Đã diễn ra` · `Đang diễn ra`
- **Hệ quả TC:** assert badge đúng chữ trên (kể cả hoa/thường). Phân biệt `Công bố` (badge phiên) với hành động công bố kết quả phiếu (`D-12`).

### D-09 · Điểm không quay lui phiên họp (đóng Q-HKG-04 — một phần)
- **Chốt:** 2026-08-21 · QA (Phuong)
- **`Đã kết thúc`:** không sửa · không khôi phục / mở lại
- **`Đã hủy`:** không sửa · không khôi phục
- **Chưa nêu:** `Đang diễn ra` còn sửa/hủy được không — **không tự suy**; cần case thì hỏi thêm trước khi gen negative

### D-10 · Trạng thái phiếu biểu quyết — bộ 5 Desktop dùng chung Web+Mobile (đóng Q-HKG-05)
- **Chốt:** 2026-08-21 · QA (Phuong)
- **Bộ assert trạng thái phiếu (cả mobile lẫn desktop):**  
  `Bản nháp` · `Đang biểu quyết` · `Kết thúc` / `Đã kết thúc` · `Công bố` · `Hoạt động`
- **Ghi chú:** list mobile Figma từng gộp thêm «Chưa/Đã tham gia» / «Công khai kết quả» — đó là **lớp hiển thị kèm trạng thái cá nhân**, không thay bộ 5 trên khi chấm trạng thái phiếu. Design mobile có thể chỉnh lại chữ list; vẫn bám bộ 5 này (`D-16`).

### D-11 · File nhị phân trong docs (đóng Q-HKG-06)
- **Chốt:** 2026-08-21 · QA (Phuong)
- **Kết luận:** coi **thừa** cho việc hiểu nghiệp vụ HKG (mp4 VBĐH đã tách sản phẩm khác; m4a / vsdx / mdj không bắt buộc đọc). Không chặn gen/chạy TC.

### D-12 · «Công khai kết quả» (mobile) = «Công bố» (desktop) — cùng nghĩa (đóng Q-HKG-11)
- **Chốt:** 2026-08-21 · QA (Phuong) — «gộp nghĩa»
- **Kết luận:** cùng một hành động / trạng thái sau kết thúc phiếu; chữ UI có thể khác nền tảng.
- **Hệ quả TC:** không Fail oan vì lệch chuỗi; khi có UI thì **ghi đúng text thật** vào evidence. Expected được phép nêu cả hai nhãn.

### D-13 · OTP quên mật khẩu — chấp nhận 4 hoặc 6; chỉ cần có mã (đóng Q-HKG-12)
- **Chốt:** 2026-08-21 · QA (Phuong)
- **Kết luận:** không bắt độ dài 4 vs 6. Assert có luồng / ô nhập mã. Sau khi có bản web auth thì check lại tương tự.
- **Hệ quả:** `HKG_SM_03` không còn Blocked vì Q-HKG-12; vẫn Blocked nếu thiếu account (`Q-HKG-01` — chờ `account.md`).

### D-14 · Thuật ngữ phiếu — «Phiếu biểu quyết» (đóng Q-HKG-14)
- **Chốt:** 2026-08-21 · QA (Phuong)
- **Kết luận:** tên chuẩn = **Phiếu biểu quyết**. Frame Figma «Phiếu bầu» = nhầm tên frame, **không** dùng trong TC/báo cáo. «Phiếu lấy ý kiến» trên một số màn desktop cũ: ưu tiên gọi **Phiếu biểu quyết** khi viết case mới.

### D-15 · Thư viện tài liệu & Đơn vị tổ chức (đóng Q-HKG-08)
- **Chốt:** 2026-08-21 · QA (Phuong) + rà snapshot Figma cùng ngày
- **Thư viện tài liệu — trong phạm vi** như chức năng/component tài liệu (không phải sheet module riêng trong `Module Họp Không Giấy.xlsx`):
  - Mobile `WtuE9…`: màn **Tài liệu** (tab Phiên họp / Cá nhân) · menu **Thêm tài liệu** · **Tải xuống** · **Xoá** (+ confirm xoá)
  - Desktop `sj0hC3og…`: picker **Chọn tài liệu từ thư viện tài liệu** · **Thư viện dùng chung** / **Thư viện cá nhân** · thư mục
  - Desktop `meeting.md`: **Thêm vào thư viện cá nhân**
  - Chữ «Xem trước» / «Lưu» trên mobile snapshot **không** thấy rõ trong text layer đã kéo — khi chạy UI thì ghi đúng control thật, không bịa
- **Đơn vị tổ chức — ngoài phạm vi module riêng:** trong 3 file Figma **không** có màn/CRUD tên «Đơn vị tổ chức». Chỉ có **Đơn vị** như loại thành phần tham dự / filter lịch / ủy quyền đơn vị. Thư mục Test rỗng `Module Đơn vị tổ chức` coi là chỗ trống / nhầm tên — **không gen module riêng** trừ khi PO mở lại.

### D-16 · Figma mobile `WtuE9…` là nguồn UI mobile hiện tại (đóng Q-HKG-15)
- **Chốt:** 2026-08-21 · QA (Phuong)
- **Kết luận:** app mobile hiện theo file  
  https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW/Họp-không-giấy?node-id=4-931  
  Có thể chỉnh lại chữ trạng thái phiếu trên list — **không quan trọng** vì assert trạng thái phiếu đã chốt ở `D-10`. Vẫn kéo snapshot khi design đổi lớn (`D-05`).

### D-17 · Mục «chưa ưu tiên» — ngoài phạm vi test phase này (đóng Q-HKG-02)
- **Chốt:** 2026-08-21 · QA (Phuong)
- **Kết luận:** các UC ghi «chưa ưu tiên» trong sheet `Tham gia phiên họp` của `Module Họp Không Giấy.xlsx` (**không** nằm sheet Danh mục) — **không test** trong phase hiện tại.
- **Đã biết trong sheet** (ExcelJS): điểm danh theo tọa độ · Kết luận tạo công việc/VB đến/đi · Kết luận giao việc · Chat gửi biểu tượng cảm xúc (và mục tương tự nếu còn).
- **Hệ quả (smoke phase):** không gen TC smoke cho các UC này; không Fail vì thiếu.
- **Cập nhật full suite 2026-08-28:** **`D-19`** — nếu UI có control thì vẫn test (MOD-F14 probe).

### D-19 · D-17 «chưa ưu tiên» — có UI thì phải test (2026-08-28)
- **Chốt:** 2026-08-28 · QA (Phuong) — trả lời cổng blueprint #2
- **Kết luận:** mục «chưa ưu tiên» trên **spec** ≠ «không test». **Nếu build có control trên UI → phải test**; không có → **Not test** (không Fail vì thiếu).
- **Hệ quả:** thêm MOD-F14 probe (`HKG_REG_287`…`290`): tọa độ · kết luận CV/VB · giao việc · chat emoji.

### D-20 · Sao chép phiên — không copy tiêu đề; trùng tiêu đề được phép
- **Chốt:** 2026-09-03 · QA (Phuong)
- **Nguồn UC:** `UseCaseUyQuyen` — «Sao chép tất cả trừ: **Tiêu đề** và **phiếu biểu quyết**»
- **Kết luận:**
  1. Form sau Sao chép: **tiêu đề trống** là đúng spec (không phải bug).
  2. Thiếu tiêu đề → **không lưu** được.
  3. **Trùng tiêu đề** với phiên nguồn (hoặc phiên khác) khi lưu bản sao — **cho phép**, không Fail.
- **Hệ quả TC:** `HKG_SM_85` · `HKG_REG_010` — expected đã sửa khớp UC (bỏ giả định hậu tố «Copy»/«Bản sao»).

### D-18 · Một file Excel smoke + full (2026-08-28)
- **Chốt:** 2026-08-28 · QA (Phuong) — trả lời cổng blueprint full
- **Kết luận:** **một file Excel duy nhất** — không tách `testcase_HKG_full_*.xlsx` riêng.
- **Tên file xuất:** `testcase_HKG_shared_20260828.xlsx` (thay tên cũ `…smoke_shared…` khi đã gộp REG).
- **Thứ tự sheet:** `HKG_SM_01…105` (smoke) → `HKG_REG_001…290` (full) · cùng worksheet «Test Cases».
- **Script:** `gen_testcase_HKG_smoke_shared.js` nạp thêm `tc-data/full-*.js` theo wave; không duplicate ID.

