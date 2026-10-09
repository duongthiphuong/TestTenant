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
- **Cập nhật 2026-10-08:** đã tích hợp — mục 1 không còn áp dụng, xem **D-27**. Mục 3 giữ nguyên.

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
- **Thay bởi D-23 (2026-10-06):** file và script này đã chuyển vào `testcases/_luu-tru-UI-cu/`.


### D-21 · Fixture phiên họp sau reset DB — QA tự seed lại (đóng Q-HKG-43)
- **Chốt:** 2026-10-06 · QA (Phuong) — «Vác cái data cũ đã mất thì tự lên hệ thống seed lại data»
- **Bối cảnh:** deploy FE iMeeting kèm reset DB — mất `QA_Qc`, `QA_QC2`, mọi phiên `QA-AUTOTEST-*`.
- **Kết luận:** không dùng phiên demo `[DEMO-5] …` làm fixture. QA tự tạo, tên có tiền tố:
  `QA-AUTOTEST-FIX-QC` (thay `QA_Qc`, chỉ đọc) · `QA-AUTOTEST-FIX-QC2` (thay `QA_QC2`, tiêu hao) ·
  `QA-AUTOTEST-SEED-KEEP-SOURCE` (nguồn Sao chép). Đăng ký đủ 4 mục `D-01` ở README §7.
- **Script:** `seed-fixtures-imeeting.js` (tạo qua API `meeting-config`, loại phiên + phòng lấy theo phiên demo Công bố).
- **Hệ quả TC:** `HKG_SM_73` · `HKG_SM_74` · `bo-sung-ui-gap.js` · `reg-priority-gaps.js` đổi tên fixture (`K-06`, QA duyệt `tất cả` 2026-10-06).

### D-22 · Tạo lại 7 user test trên hệ mới (đóng Q-HKG-41)
- **Chốt:** 2026-10-06 · QA (Phuong) — chọn «Tạo lại 7 user»
- **Bối cảnh:** 7 alias ngoài `admin_A` không còn tồn tại (hệ còn 12 user demo).
- **Kết luận:** tạo lại bằng `admin_A`, **đúng username/mật khẩu trong `account.md`** (không sinh secret mới);
  email giả `<username>@qa-autotest.local`; tên hiển thị `QA-AUTOTEST <vai trò>`; đơn vị «Phòng Công nghệ thông tin».
- **Ánh xạ role hệ thống** (theo cách user demo đang gán): `chu_tri` → Lãnh đạo · `quan_ly` → Quản lý lịch của đơn vị ·
  `thu_ky` · `ho_tro` · `thanh_vien` · `nguoi_duyet_tl` · `nguoi_uy_quyen` → Cán bộ. Vai **trong phiên**
  (chủ trì, thư ký, hỗ trợ, người duyệt TL) gán theo từng phiên, không theo role hệ thống.
- **Chưa làm:** gán `quan_ly` vào màn **QL lịch đơn vị** (`/admin/organization-unit-calendar-managers`) — **không cần để Công bố** (`D-24`), còn cần cho lịch đơn vị / ủy quyền đơn vị; chưa có
  user thứ 2 khác đơn vị cho case ủy quyền cấp đơn vị (vẫn thuộc Q-HKG-01).
- **Script:** `seed-users-imeeting.js` · bằng chứng `results/seed-users-imeeting-*`.

### D-23 · Bộ TC iMeeting thay bộ cũ; bộ cũ chuyển vào lưu trữ (2026-10-06)
- **Chốt:** 2026-10-06 · QA (Phuong) — chọn «Bộ mới, giữ bộ cũ», sau đó yêu cầu «dọn bản test case cũ đi».
- **Kết luận:** bộ đang dùng là `testcases/testcase_HKG.xlsx` (workbook theo màn, sinh bằng `gen-testcase` manual,
  tài liệu ở `testcases/imeeting/`). `testproject.yml` trỏ sang file này. Bộ cũ `testcase_HKG_shared_20260828.xlsx`
  cùng script sinh, `tc-data/`, blueprint, charter, review, câu hỏi, RUN-STATUS, phân công, inventory **chuyển (không xóa)**
  vào `testcases/_luu-tru-UI-cu/`: BUG-LIST (L-01/L-02/L-03) và pending (Q-HKG-22…40) còn trỏ ID cũ, các màn
  wave 2–7 chưa có TC mới. Bộ cũ không sửa thêm, không chạy.
- **Map:** `testcases/imeeting/MAP-cu-moi.md` (wave 1). Wave sau bổ sung map của màn mình.
- **Thay đổi:** D-18 (một file smoke+full) chỉ còn giá trị lịch sử.

### D-24 · Có quyền «Duyệt phiên họp» thì được Công bố phiên (đóng Q-HKG-105)
- **Chốt:** 2026-10-07 · QA (Phuong) — «Nếu có quyền Duyệt phiên họp thì sẽ được công bố phiên họp»
- **Kết luận:** thao tác «Công bố» gắn với **quyền Duyệt phiên họp** của tài khoản, không gắn với việc được gán ở màn
  QL lịch đơn vị (`/admin/organization-unit-calendar-managers`).
- **Hệ quả TC:** HKG_VDP_08 bỏ tiên quyết «gán `quan_ly` vào QL lịch đơn vị»; tiên quyết mới: `quan_ly` có quyền Duyệt
  (dấu hiệu quan sát được: form phiên Chờ duyệt có «Công bố» · «Từ chối» — khảo sát 2026-10-06). 56 case dựng phiên
  Công bố vẫn phụ thuộc HKG_VDP_08 PASS — phải chạy thật mới có bằng chứng (E-03).
- **Còn mở:** các quyền khác của QLLDV theo spec CHNND_4 (hủy phiên — Q-HKG-99, xem tất cả — Q-HKG-94). Gán ở màn QL lịch
  đơn vị còn cần cho lịch đơn vị / ủy quyền thay đơn vị (wave 3), không chặn Công bố.

### D-25 · Nút «Công bố» của admin công bố thẳng, không qua duyệt (đóng Q-HKG-100)
- **Chốt:** 2026-10-07 · QA (Phuong) — đồng ý hệ quả của D-24 cho admin
- **Kết luận:** admin có quyền Duyệt nên nút «Công bố» (ở form Thêm mới và ở phiên Chờ duyệt) đưa phiên thẳng sang
  «Công bố», không qua Chờ duyệt. «Gửi Duyệt» là đường của người **không** có quyền Duyệt: phiên sang Chờ duyệt, chờ
  người có quyền Duyệt công bố.
- **Hệ quả TC:** HKG_VDP_10, HKG_VDP_11 chuyển từ «ghi nhận» sang chấm Pass/Fail; HKG_VDP_68 sửa ghi chú. Tiên quyết
  dựng phiên Công bố của wave 2 **giữ** đường `quan_ly` (K-06 — không đổi 56 case đã duyệt).

### D-26 · Gán `quan_ly` làm QL lịch «Phòng Công nghệ thông tin» — cấu hình môi trường dùng chung
- **Chốt:** 2026-10-07 · QA (Trang) — đồng ý Jordan W3 #27
- **Bối cảnh:** D-22 ghi «Chưa làm» việc gán `quan_ly` ở màn QL lịch đơn vị. Observed 2026-10-07 «`quan_ly` không thấy phiên đơn vị
  ở Lịch họp đơn vị» (Q-HKG-110) nhiều khả năng do môi trường chưa dựng, không phải câu hỏi nghiệp vụ.
- **Kết luận:** gán `quan_ly` («QA-AUTOTEST Quản lý lịch») làm QL lịch đơn vị «Phòng Công nghệ thông tin» ở
  `/admin/organization-unit-calendar-managers` — **bước dựng môi trường một lần**, giữ lâu (không dọn sau case). Kiểm trước
  mỗi lượt chạy wave 3: `admin_A` mở màn trên thấy dòng «Phòng Công nghệ thông tin» — «QA-AUTOTEST Quản lý lịch»; chưa có →
  case đơn vị Blocked (môi trường chưa dựng), không gắn Q-HKG-110.
- **Hệ quả TC:** tiên quyết đại diện đơn vị (PRE_QLDV, PRE_DV) wave 3 trỏ D-26; Q-HKG-110 thu hẹp còn bộ nút màn chờ đơn vị và
  đăng ký phát biểu thay đơn vị. «Đại diện đơn vị là QL lịch đơn vị» đã có ở MTT_63, README §2.
- **Chưa làm:** gán thật trên hệ (chạy ở lượt run-tc đầu tiên của wave 3, ghi bằng chứng vào `results/`).

### D-27 · Phiếu trong phiên đã tích hợp — bỏ `BLOCKED` mặc định của D-04 mục 1
- **Chốt:** 2026-10-08 · QA (Trang) — duyệt blueprint wave 5, §13 câu 2
- **Bối cảnh:** khảo sát wave 5 (`results/survey-wave5-2026-10-08T08-13-49/`, bundle `app-ByPqDl1K.js`) thấy chạy phiếu
  trong phiên hoạt động: tab Phiếu ở form phiên, panel Quản trị → «Chạy phiếu» (`PUT /api/survey/run/:id` 200 sau
  `attend-meeting`), màn chờ có mục «Phiếu lấy ý kiến».
- **Kết luận:** case chạy phiếu trong phiên **không còn `BLOCKED` mặc định**; chấm Pass/Fail theo ba luật chặn ở D-04 mục 3
  (xác nhận tham gia hoặc đồng ý ủy quyền mới được khởi chạy / biểu quyết / Xem kết quả).
- **Còn mở:** cách chặn (ẩn nút hay cảnh báo) — Q-HKG-184; case trong phòng họp Đang diễn ra vẫn phụ thuộc L-02.
- **Hệ quả TC:** sheet «Phiếu trong phiên» (`HKG_PLP_`) wave 5.

### D-28 · Nhãn trạng thái phiếu trên iMeeting: «Hoạt động» = «Hoàn thành», «Đã công bố» = «Công bố»
- **Chốt:** 2026-10-08 · QA (Trang) — duyệt blueprint wave 5, §13 câu 3 (đóng Q-HKG-174 ngay khi mở)
- **Kết luận:** phiếu sau «Hoàn thành» hiện nhãn **Hoạt động** (spec QLPLYK_98 gọi «Hoàn thành»); sau Công bố hiện
  **Đã công bố** (D-10 ghi «Công bố»). Coi là cùng trạng thái — không Fail vì lệch chữ, evidence ghi đúng chữ thật.
  Bộ assert D-10 giữ nguyên, thêm «Đã công bố» là biến thể của «Công bố» (cùng tinh thần D-12).
- **Hệ quả TC:** wave 5 (`HKG_PLQ_`, `HKG_PLB_`, `HKG_PLP_`) chấm theo nhãn của build.

### D-29 · Chính tả thông báo chấm theo QLPLYK_4 / MPLYK_3
- **Chốt:** 2026-10-08 · QA (Trang) — duyệt blueprint wave 5, §13 câu 6
- **Kết luận:** spec «Tổng thể giao diện» (QLPLYK_4, MPLYK_3) yêu cầu đúng chính tả → toast sai chính tả chấm **FAIL**
  (vd «Vui điền đầy đủ…», «Công bố kết của của phiếu biểu quyết thành công» — khảo sát wave 5). Khác với lệch **chữ**
  thông báo so với spec (vẫn ghi nhận, chờ Q-HKG-173).
- **Hệ quả TC:** HKG_PLQ_42, HKG_PLB_58.

### D-30 · Wave 6 và wave 7 sinh trọn không chờ cổng 2 / cổng chọn review — QA ủy quyền
- **Chốt:** 2026-10-08 19:10 (UTC+7) · QA (Trang) — «gen full wave 6 và wave 7 đi cho tôi, k cần tôi confirm tạm ở 2 wave này»
- **Phạm vi ủy quyền:** cổng 2 (duyệt blueprint) và cổng H-01 (chọn mục Jordan review) của **riêng wave 6, wave 7**.
  Không gồm cổng 1 (nghiệp vụ — chỗ mơ hồ vẫn `PENDING` / `BLOCKED`, K-01) và cổng 3 (bug — vẫn không log, H-02).
- **Lựa chọn mặc định Morgan áp thay QA** (giống các lựa chọn QA đã chọn ở wave 4–5; QA đổi được bất kỳ lúc nào, đổi thì
  sửa gia tăng theo K-06):
  1. Blueprint tách sheet theo màn của KẾ-HOẠCH; sheet > 180 lá thì tách theo ranh giới UC.
  2. Nhãn khảo sát được dùng làm chữ kỳ vọng kèm `[Observed KS <ngày>]` (R-75); lệch spec UI cũ → «Spec mismatch».
  3. Chính tả sai chấm FAIL (D-29). Ngưỡng spec không ghi → ghi nhận số đo (⊘0), không chấm.
  4. Bảng định dạng rich text (Email, Kết luận — ~100 dòng spec mỗi bảng) gộp theo nhóm công cụ, không 1 dòng spec = 1 case.
  5. Trường phòng họp trùng sheet «Phòng họp» (`HKG_PH_`, wave 1): sơ đồ chỉ kiểm lối vào + một lượt Lưu; chi tiết trường trỏ `HKG_PH_`.
  6. Case cần sơ đồ phòng: tự tạo phòng `QA-AUTOTEST <MA> <RUN_ID> Phòng` có ảnh sơ đồ rồi xóa sau case (R-38, D-01) — không sửa phòng dùng chung.
  7. XSS / API trái quyền gắn lane `[security]` (R-43), chỉ chạy khi gọi tên lane.
  8. Jordan review: áp **tất cả** phát hiện có nội dung thay thế cụ thể; phát hiện đòi quyết định nghiệp vụ → `pending/`.
- **Hệ quả:** blueprint wave 6 / 7 ghi «Cổng 2 — QA ủy quyền (D-30)»; Jordan review vẫn chạy và lưu file, kèm cột «Đã áp».
