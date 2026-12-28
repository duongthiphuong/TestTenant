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
- **`Đã hủy`:** Được sửa, Lưu và Gửi duyệt theo D-51 (QA chốt 19/10/2026); thay quy tắc cũ cấm sửa.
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

### D-31 · Quy chuẩn chung mặc định — trả lời các câu «hành vi phổ biến» thay vì hỏi từng câu (2026-10-12)
- **Chốt:** 2026-10-12 · QA — «tìm những quy chuẩn chung để trả lời luôn, k cần tôi confirm từng cái; cái tùy hệ thống thì lấy theo cái phổ biến nhất»
- **Phạm vi:** chỉ các câu mà đáp án là **quy ước phổ biến của web / ABP / OWASP / HTTP**, không phải nghiệp vụ riêng của HKG. Không đụng cổng 1 với
  câu nghiệp vụ (vai trò, luồng duyệt, ủy quyền, thành phần phiên…) và không đụng cổng 3 (bug). Đổi được bất kỳ lúc nào; đổi thì sửa gia tăng (K-06).
- **Nguyên tắc chấm chung (thay `K-01` cho nhóm này):** chỉ chấm FAIL khi hành vi **vi phạm quy ước nêu dưới đây**, hoặc 500 / mất dữ liệu im lặng /
  lộ dữ liệu. Chỗ quy ước không cho ra con số thì **ghi số đo thật vào evidence, không chấm** (⊘0, như D-30 mục 3).

| # | Quy chuẩn | Đóng các câu |
|---|---|---|
| R-1 | **Chữ thông báo:** lấy chữ quan sát của build làm kỳ vọng (`[Observed KS <ngày>]`); lệch spec UI cũ → «Spec mismatch» ghi nhận, không FAIL; chính tả sai vẫn FAIL (D-29). Chữ chưa quan sát → chép lúc chạy. Mở rộng D-30 mục 2 ra **mọi wave**. | 51 · 69 · 87 · 107 · 173 |
| R-2 | **Modal / form nhập dở:** Esc, click ngoài, nút X đều hành xử như nút Đóng. Chưa nhập gì → đóng ngay. Đã nhập → hỏi xác nhận; đồng ý đóng thì **bỏ dữ liệu, mở lại form trống**; không tự lưu nháp. Panel tìm kiếm nâng cao đóng/mở: giữ giá trị trong phiên làm việc, mất khi F5. | 68 · 92 |
| R-3 | **F5 / Làm mới / chọn dòng:** F5 về trạng thái mặc định (mất tìm kiếm, lọc, đóng popup). «Làm mới» tải lại dữ liệu và **bỏ check**. «Tất cả» chỉ áp **trang hiện tại**; chuyển trang không giữ check. | 55 · 74 · 75 |
| R-4 | **Tìm kiếm & danh sách:** không phân biệt HOA/thường; có cắt khoảng trắng hai đầu; ký tự đặc biệt (`%`, `_`, `*`) là ký tự thường; tuân `maxlength` của ô. Phân biệt dấu (Hop/Họp) và cỡ trang / mức cỡ trang / sắp xếp mặc định: **ghi số đo, không chấm**. Chấm: tổng bản ghi đúng, không trùng/sót giữa các trang, «Đến trang» sai (0, quá trang, chữ) không lỗi 500 và về trang hợp lệ. | 72 · 76 · 77 · 103 |
| R-5 | **Ký tự & độ dài:** emoji lưu và hiển thị nguyên. Xuống dòng/tab ở ô một dòng: chặn hoặc chuẩn hóa thành khoảng trắng, không vỡ giao diện. HTML/`<script>`: **lưu dạng text và escape khi hiển thị** (báo lỗi cũng chấp nhận); FAIL chỉ khi script chạy. Vượt độ dài: UI cắt theo `maxlength`; API/biên vượt → báo lỗi 4xx, không cắt im lặng, không 500. Biên N = `maxlength` quan sát (tên phòng/tên phiếu 256); không có `maxlength` → ghi số đo. Giới hạn DB/API không tài liệu: không tự chế ngưỡng. | 57 · 61 · 85 · 104 · 117 · 131 · 135 · 168 · 196 |
| R-6 | **Trường có định dạng chuẩn:** vĩ độ [−90, 90], kinh độ [−180, 180], ngoài khoảng → báo lỗi; số chữ số thập phân ghi số đo. Ngày sinh `dd/MM/yyyy` (khớp UI đã quan sát), chặn ngày tương lai, nhập sai báo lỗi. SĐT Việt Nam 10 số bắt đầu `0` (hoặc `+84` + 9 số), có chữ → báo lỗi. Email không phân biệt HOA/thường. Họ tên toàn số/ký tự đặc biệt, unique SĐT: ghi số đo. | 58 · 60 · 62 |
| R-7 | **Dữ liệu tham chiếu:** tên bản ghi **đã xóa không tính trùng**. Xóa bản ghi đang được tham chiếu → **chặn kèm thông báo nêu rõ**. «Xóa đã chọn» lẫn bản ghi bị chặn → xóa phần được phép, báo rõ phần bị chặn. Bản ghi «Không hoạt động» **không xuất hiện ở ô chọn mới** (nơi đã dùng giữ nguyên). Sửa tên → nơi tham chiếu hiện **tên mới**. Hai người cùng sửa: **không ghi đè im lặng** (ABP concurrency stamp → báo xung đột); ghi đè im lặng → ghi nhận. | 56 · 63 · 64 · 73 · 79 · 81 · 83 |
| R-8 | **Đăng nhập / phiên (OWASP + OpenIddict):** sai tên hoặc sai mật khẩu → **cùng một thông báo** (không lộ tài khoản có tồn tại); Việt hóa hay giữ chữ ABP mặc định: ghi nhận. Quên mật khẩu với email không tồn tại → thông báo trung tính như email có thật. Sau đăng nhập từ URL bảo vệ → **về đúng trang yêu cầu**; `returnUrl` ngoài miền bị chặn; đã đăng nhập mở trang login → về Trang chủ. Tên đăng nhập: cắt khoảng trắng, không phân biệt HOA/thường, đăng nhập bằng email được (tên ô `UserNameOrEmailAddress`); mật khẩu phân biệt HOA/thường, cho dán. «Remember me» tick → giữ sau khi đóng trình duyệt; không tick → hết khi đóng. Cho nhiều phiên đồng thời; đăng xuất không bắt buộc hộp xác nhận; đăng xuất tab này thì tab khác bị đẩy ra đăng nhập ở request kế tiếp. Đăng xuất phải xóa token khỏi storage; server **thu hồi token ngay** (QA chốt 2026-10-12): gọi API bằng token cũ sau đăng xuất phải bị từ chối 401; lifetime access token ghi số đo. Đổi quyền giữa chừng: ghi lúc hiệu lực, không chấm. | 230 · 231 · 232 · 233 · 235 · 236 · 254 |
| R-9 | **API truy cập trái phép:** chưa đăng nhập → **401**; đã đăng nhập thiếu quyền → **403**; thân lỗi **không lộ** chi tiết nội bộ (stack trace, tên bảng). Lane `security` vẫn chỉ chạy khi QA gọi tên. | 256 |
| R-10 | **Tệp & thư mục:** 50 MB = 50 × 1024² byte. Tên thư mục/tệp: cấm `\ / : * ? " < > \|`, cắt khoảng trắng hai đầu, kiểm trùng không phân biệt HOA/thường, tối đa 255 ký tự. Số tệp mỗi lần / tổng lô: ghi số đo. **Không chạy case dò đường dẫn (`..`, `A/B`) trên môi trường dùng chung** (cùng tinh thần luật «không tải nặng/không security khi chưa gọi tên»). | 130 · 177 · 213 · 228 |
| R-11 | **Lịch:** lịch cá nhân **chỉ đọc** (không tạo / kéo thả / kéo giãn / phím Delete); nhãn thanh công cụ Hôm nay · Tháng · Tuần · Ngày; giờ 24h; ngày `dd/MM/yyyy`; tuần bắt đầu theo quan sát (Chủ nhật). Màu sự kiện theo 4 mục chú thích đã quan sát, tình huống ủy quyền: ghi nhận. | 242 · 243 · 246 |
| R-12 | **Chuông thông báo:** huy hiệu = số **chưa đọc**; trần hiển thị `99+`; mới nhất lên đầu; bấm thông báo → đánh dấu đã đọc và đi tới đối tượng của nó; rỗng → có trạng thái trống. Đo theo hiệu N1−N0, **không dọn thông báo tài khoản QA** (PA2). | 238 · 266 |
| R-13 | **Hành động không hoàn tác:** nên có hộp xác nhận (Công bố, Kết thúc, Xóa); thiếu → ghi nhận, không FAIL. Phiếu chưa xác nhận tham gia: **ẩn nút chạy/biểu quyết** (QA chốt 2026-10-12, khớp build); hiện nút rồi cảnh báo → Spec mismatch ghi nhận. Vế «không chạy / không gửi được» chấm theo D-04 mục 3. | 184 · 185 |
| R-14 | **Bộ đếm Tham gia → Vắng mặt:** Tham gia −1, Vắng mặt +1. MHQT_41 ghi ngược logic nên chấm theo logic này, kèm «Spec mismatch». (MHQT_60 **không** nêu bộ đếm — sửa lại mô tả «mâu thuẫn MHQT_60» trong blueprint khi sửa gia tăng.) | 152 |
| R-15 | **Phạm vi nghiệm thu:** tính năng bấm ra toast «Tính năng đang phát triển» thì **ngoài phạm vi đợt này** (PA1) — case Nhắn tin / Nhóm trò chuyện chuyển «Ngoài phạm vi», chạy lại khi có bản có panel. Yêu cầu phi chức năng không ghi: trình duyệt Chrome + Edge + Firefox bản mới nhất, chấm màn desktop ≥ 1366 px; mobile/tablet và WCAG ghi nhận, không FAIL. | 70 · 248 · 249 · 251 · 262 · 263 · 267 |
| R-16 | **Đóng theo bằng chứng đã có** (đề xuất ở `pending/XEP-HANG-UU-TIEN_20261009.md` §2): iMeeting CÓ cấp Chủ đề và Nhóm tài liệu (148); form phiên chỉ tìm theo tên chủ đề (142); `quan_ly` duyệt/từ chối/công bố khi có quyền Duyệt (17, theo D-24); nhánh permission `/scheduler` đã hết (18); Ủy quyền chỉ có ở màn chờ phiên (19); phạm vi i18n gộp vào Q-HKG-46 (21); bỏ trường «Sức chứa» (44); «Tạo văn bản kết luận» trong phạm vi test (50, theo D-19); `meetingId` trên URL = id phiên của API meeting-config (261). | 17 · 18 · 19 · 21 · 44 · 50 · 142 · 148 · 261 |

- **Hệ quả TC:** các lá đang treo `PENDING/Blocked` chỉ vì những câu trên phải được **chấm theo R-xx** ở lượt run-tc kế tiếp; cập nhật kỳ vọng
  trong `testcase_HKG.xlsx` làm **gia tăng (K-06)**, không regenerate. **Đã áp lên xlsx 2026-10-12 qua `testcases/imeeting/tc-data/quy-chuan.js` (bảng mã câu → quy chuẩn → kỳ vọng) được gọi trong `xuat-testcase-excel.js`; tc-data gốc giữ nguyên, cột K/L giữ nguyên theo ID.**
- **Lưu ý:** HKG_KL_* đang «mượn» mã Q-HKG-50 để treo hành vi → đổi sang mã thật (Q-HKG-224/225) khi sửa gia tăng. Q-HKG-21 không còn đối tượng nên không cần TC mới.
- **Chưa đóng, vẫn cần người:** các câu nghiệp vụ (vai trò, luồng duyệt, ủy quyền, thành phần phiên, quyền tài liệu, phiếu…) và câu chỉ Dev/PO biết sự thật (Q-HKG-42, 01, 45…).

### D-32 · QA trả lời Tầng A của bảng xếp hạng (2026-10-12)
- **Chốt:** 2026-10-12 · QA, trả lời `pending/XEP-HANG-UU-TIEN_20261009.md` §3. Đóng Q-HKG-106 · 94 · 98 · 42 (và bổ sung R-8, R-13 của D-31).
- **Q-HKG-106 — dọn phiên:** chỉ phiên **Công bố** mới hủy được (đường `deletes` 403 → `cancel-request-publish` → `deletes`, đã có bằng chứng). Phiên **Hoàn thành không xóa được**.
  Hệ quả cho D-01: case buộc phải Kết thúc phiên thì phiên Hoàn thành **không dọn được** — giữ tiền tố `QA-AUTOTEST`, báo cáo ghi «không dọn được do hệ thống không cho xóa»
  (không phải `CLEANUP_FAILED` của dụng cụ), và chỉ Kết thúc phiên khi case thật sự cần.
- **Q-HKG-94 — phạm vi danh sách phiên:** hành vi quan sát là **đúng** (chu_tri, quan_ly thấy cả 12 phiên; thu_ky 3; thanh_vien/ho_tro 0 ở danh sách, xem ở lịch cá nhân).
- **Q-HKG-98 — nhãn trạng thái:** theo R-1, chấm theo nhãn của UI (Từ chối / Hoàn thành), coi tương đương D-08 «Bị từ chối» / «Đã diễn ra» (cùng tinh thần D-28). Độ dài lý do từ chối theo R-5.
  Phần còn lại đã trả lời bằng tài liệu: Từ chối → sửa và Gửi duyệt lại được; lý do từ chối bắt buộc.
- **Q-HKG-42 — build đã có fix chưa:** coi như **đã fix**. Không truy commit; lượt run-tc kế tiếp (và phase `verify-bug`) cho biết L-01, L-02, L-03 còn lặp lại không.
- **Q-HKG-236:** server **có** thu hồi token ngay sau đăng xuất (R-8 sửa lại). **Q-HKG-184:** **ẩn** nút (R-13 sửa lại).
- **Nhắn tin & tính năng chưa phát triển:** không xếp P0 (R-15); chuyển «Ngoài phạm vi» tới khi có panel.

### D-33 · Câu kỹ thuật / chi tiết trả lời theo thực hành phổ biến (tra cứu OWASP, tài liệu ABP) — chỉ giữ câu về luồng dự án (2026-10-12)
- **Chốt:** 2026-10-12 · QA — «câu server, bảo mật tham khảo trên mạng cái nào phổ biến nhất; câu còn cần confirm chỉ nên là luồng đi của dự án, không cần quá chi tiết; còn lại tìm hiểu trên mạng»
- **Nguồn tra cứu:** [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) ·
  OWASP Authentication / Secure Coding Practices (thông báo đăng nhập chung, không lộ trạng thái tài khoản) ·
  [OWASP ASVS 3.3.1](https://owasp-aasvs4.readthedocs.io/en/latest/3.3.1.html) (đăng xuất / hết hạn phải vô hiệu token; khóa tài khoản phải hủy phiên đang có) ·
  [ABP Data Filtering](https://abp.io/docs/4.2/Data-Filtering) (`ISoftDelete` bật mặc định, bản ghi đã xóa bị lọc khỏi truy vấn) ·
  hành vi tải tệp trùng tên của SharePoint / Dropbox / Google Drive (không ghi đè im lặng).
- **Cách chấm:** như D-31 — chỉ FAIL khi vi phạm quy ước dưới đây hoặc 500 / mất dữ liệu / lộ dữ liệu; chỗ không có quy ước → ghi nhận hành vi thật, không chấm.
  Hành vi UI đã quan sát mà spec không nói hoặc spec mâu thuẫn → **lấy UI quan sát làm kỳ vọng**, ghi «Spec mismatch» (cùng R-1).

| # | Quy chuẩn | Đóng các câu |
|---|---|---|
| R-17 | **Tệp tải lên (OWASP):** chỉ nhận đuôi trong danh sách cho phép; kiểm nội dung thật (chữ ký tệp), **không tin Content-Type**; đuôi thực thi (`exe`, `php`, `js`, `html`) đổi tên thành đuôi hợp lệ phải bị chặn; tệp 0 byte chặn (đã quan sát); tệp hỏng không gây 500. Quét virus không kiểm được từ UI → ghi nhận. Server đặt tên lưu riêng, tên gốc chỉ để hiển thị. **Trùng tên: không ghi đè im lặng** — giữ cả hai (cùng tên hoặc thêm hậu tố) đều chấp nhận, ghi nhận cách làm. Danh sách đuôi: lấy theo popup đã quan sát (`doc … jpeg`), spec mâu thuẫn → «Spec mismatch». Tệp 45–50 MB: ghi thời gian mở, không chấm. Sơ đồ phòng: **một ảnh**, chọn ảnh mới thì thay ảnh cũ. | 59 · 129 · 132 · 137 · 189 · 194 · 212 · 221 |
| R-18 | **Tài khoản & API:** tài khoản vô hiệu / hết hạn → **cùng thông báo chung** như sai mật khẩu (OWASP) và các phiên đang có bị thu hồi. **Không có tự đăng ký** (hệ nội bộ, quản trị cấp tài khoản); nếu build có trang đăng ký → ghi nhận. API danh sách tra cứu (Loại phiên, Phòng, Khách mời): phải đăng nhập (401), vai trò thường đọc được trường tối thiểu (id, tên), **lộ SĐT / email / ngày sinh = FAIL**. | 234 · 258 · 264 |
| R-19 | **Trình soạn & giấy mời:** nhãn tiếng Anh của trình soạn (thư viện mặc định) và định dạng mặc định → ghi nhận, không FAIL. Thứ tự Tab theo chuẩn web (trái → phải, trên → dưới); spec ngược → «Spec mismatch». Tên giấy mời theo R-5. Sửa rồi Đóng khi chưa Lưu theo R-2. Chỉ có công tắc «Gửi Email» thì cấu hình SMS ghi nhận «chưa có». «Cập nhật thông tin» chỉ điền 5 trường BMTPH_53, ngày giờ `dd/MM/yyyy HH:mm`. | 188 · 191 · 192 · 193 · 195 · 197 · 198 · 209 · 220 |
| R-20 | **Thư viện tài liệu:** hai thư mục gốc không đổi tên / không xóa. Xóa thư mục còn tệp → cảnh báo rồi xóa cả; thùng rác / khôi phục ghi nhận. Tải nhiều tệp hoặc thư mục → nén `.zip`. Nhấp đúp thư mục = vào trong, tệp = xem / tải. Tìm kiếm theo R-4. Di chuyển / sao chép tệp: ghi nhận theo UI có hay không. F5 theo R-3. | 214 · 215 · 216 · 217 · 219 |
| R-21 | **Phiên Đã kết thúc / Hoàn thành** (D-09: không sửa form phiên · không khôi phục): **được** thêm diễn biến; **được** thêm thành phần (D-103); tài liệu chỉ xem / tải; ghi chú không sửa. | 126 · 128 · 163 |
| R-22 | **Trường & nhập liệu:** Mô tả loại phiên theo R-5 (ghi số đo) · mặc định khi thêm theo **UI quan sát** (Trạng thái «Hoạt động», Giới tính Nam…) · khoảng trắng đặc biệt (NBSP) cắt như khoảng trắng thường, ký tự rộng bằng 0 ghi nhận · mã phòng duy nhất, không phân biệt HOA/thường, dạng theo quan sát · «Nhận lịch qua Email» khi không có email → bỏ qua, không lỗi · lọc theo cột theo R-4 · mặc định form phiên theo UI quan sát, **cấm ngày quá khứ**, `dd/MM/yyyy` · «Gửi Email» Bật thì Tiêu đề email bắt buộc, thiếu thì chặn Lưu (đúng) · lý do từ chối phát biểu **bắt buộc**, cắt khoảng trắng (cùng CHNND_142) · lý do toàn khoảng trắng = rỗng → báo lỗi · Báo vắng lại khi đã Vắng: không đổi, không lỗi · giờ kết thúc phải sau giờ bắt đầu; 00:00 là đầu ngày hợp lệ; phiên qua ngày hợp lệ · ghi chú: nội dung bắt buộc, tiêu đề ghi chú ghi nhận · «Lọc theo thành phần chuẩn bị» theo quan sát · tiêu đề phiếu / mẫu trùng: so theo R-4 · phiếu cần ≥ 1 vấn đề (xóa vấn đề cuối bị chặn) · giới hạn nội dung phiếu ghi số đo · thời gian biểu quyết tính bằng **phút**, ghi nhận giới hạn · một người có hai phiên Công bố chồng giờ: cho phép, không chặn. | 65 · 71 · 78 · 82 · 84 · 86 · 90 · 91 · 114 · 119 · 124 · 125 · 153 · 156 · 157 · 166 · 169 · 170 · 171 · 175 · 260 |
| R-23 | **Tài liệu, phiếu, đồng bộ:** tài liệu chọn từ thư viện cá nhân là **bản sao độc lập** (xóa gốc không ảnh hưởng) · phiếu tạo từ mẫu là bản sao · «Đồng bộ thành phần» chép **một lần** tại lúc bấm · xóa chủ đề đang có tài liệu theo R-7 (chặn kèm thông báo) · Duyệt / Từ chối hàng loạt: chỉ áp dòng đã tick của trang hiện tại, không tick thì nút mờ hoặc báo, không lỗi (R-3) · hạn truy cập tài liệu: ngày sớm nhất là hôm nay, hết hạn tính hết ngày 23:59:59 · nhóm tài liệu ở form phiên: Hủy popup không báo lỗi, tên nhóm bắt buộc · thông báo về tài liệu theo R-12, chữ theo R-1. | 133 · 134 · 138 · 144 · 145 · 149 · 154 · 172 · 204 |
| R-24 | **UI quan sát = kỳ vọng, ghi «Spec mismatch»:** control «Chỉ định phát biểu» (thấy thì chấm TPTD_63–68, không thấy thì Blocked như đã ghi) · deep link thông báo đi tới đối tượng (R-12) · Mẫu phiếu bỏ trạng thái kích hoạt · vị trí «Chỉnh sửa thời gian», nút bàn tay trong phòng · chữ tab Tài liệu và hai hàng TLPH bỏ trống kỳ vọng · popup Thêm / Sửa tài liệu có dùng chung hay không: ghi nhận · Thêm nhóm tài liệu cá nhân, Tài liệu cá nhân ở tab «Cá nhân» · ngăn kéo «Chọn từ danh sách phiếu» · nút «Quản lý phòng họp» mở form Thêm mới trống · phạm vi ô tìm trong popup sơ đồ theo R-4 · phòng chưa có ảnh sơ đồ: ghi hành vi thật khi Xác nhận / Lưu · kéo-thả sơ đồ: ghi có / không · quyền nút «Quản lý phòng họp» theo vai trò vào được màn Phòng họp · nhãn vai trò theo README §2 · tài khoản test được dùng Thư viện cá nhân của chính mình (dữ liệu `QA-AUTOTEST`, dọn sau case) · `admin_A` **không** xem Thư viện cá nhân của người khác (PA1, nhất quán HDSD v2.4) · trang chủ `/admin`, «Tải ứng dụng», menu người dùng, menu `quan_ly`: ghi cấu trúc, số liệu ghi nhận. | 16 · 20 · 47 · 113 · 139 · 140 · 155 · 159 · 165 · 183 · 199 · 200 · 201 · 205 · 222 · 223 · 227 · 229 · 237 · 239 · 240 · 259 |
| R-25 | **Phạm vi & luồng đã biết:** phiên **Đang diễn ra không có Hủy** (chỉ hủy được phiên Công bố, theo QA); không có control chuyển EN/VI hay Sáng/Tối trên header iMeeting → ngoài phạm vi (R-15). | 46 · 48 |

- **Hệ quả TC:** như D-31 — đã áp lên xlsx qua `quy-chuan.js` (2026-10-12); chấm theo R-xx ở lượt chạy kế tiếp.
- **Câu còn lại trong `pending/` chỉ là luồng / quyền / vai trò của dự án** (duyệt tài liệu, ủy quyền, hỗ trợ, kết luận, phiếu, lịch đơn vị, thư viện chung, màn quản trị cũ…). Câu mới sinh ra phải qua lọc này trước khi vào `pending/` (learnings R-86).

### D-34 · Đổi route FE iMeeting — cập nhật gia tăng toàn bộ xlsx (2026-10-12)
- **Quan sát (admin_A, stag `https://hopkhonggiay.ddns.net`, 2026-10-12):** build mới đổi route; route cũ trả «Not found». Ánh xạ: `/admin/meeting-types|rooms|guests` → `/admin/meetings/types|rooms|guests` · `/admin/scheduler` → `/admin/meetings/scheduler` · `/admin/scheduler-organization` → `/admin/meetings/scheduler-organization` · `/admin/surveys` → `/admin/votings/surveys` · `/admin/my-surveys` → `/admin/votings/my`. Giữ nguyên: `/admin`, `/admin/meetings`, `/admin/votings`, `/admin/document-library`, `/admin/organization-unit-calendar-managers`, `/admin/download-app`.
- **Menu mới:** có nhóm «Biểu mẫu» (`/admin/dynamic-forms`, `/admin/dynamic-forms/fields`) — chưa có TC (đề xuất bổ sung blueprint).
- **Áp dụng (K-06, QA «Cập nhật toàn bộ TC» 2026-10-12):** thay đường dẫn trong `tc-data/*.js` + `xuat-testcase-excel.js` (155 chỗ), xuất lại xlsx (2939 TC, 0 route cũ còn). Chỉ đổi đường dẫn; không đổi nội dung kỳ vọng khác. Chữ/nhãn khác của build mới sẽ phát hiện khi chạy và ghi «Spec mismatch».
- **Chưa làm:** blueprint/charter/JORDAN-REVIEW cũ (tài liệu lịch sử) giữ nguyên đường dẫn cũ.

### D-35 · Môi trường stag: vai trò «QA-AUTOTEST Điều hành phiên» cho chu_tri + thu_ky (2026-10-13)
- **Quan sát (2026-10-12):** `chu_tri` / `thu_ky` nhận HTTP 302 / «Rejected» ở `PUT /api/meeting/{id}/update-status-meeting-contents`, `POST /api/meeting-attendees/roll-call`, lưu giờ kết thúc; `admin_A` thành công. Vai trò sẵn có («Lãnh đạo», «Cán bộ», «Quản trị phiên họp») thiếu `Meeting.MEETING_MANAGEMENT`, `Meeting.VIEW_ALL`, `Meeting.EDIT`, `Meeting.DELETE`.
- **Thay đổi môi trường (user cho phép tự seed, 2026-10-13, qua `seed-perms-w3.js`):** tạo vai trò `QA-AUTOTEST Điều hành phiên` (24 quyền: nhóm Meeting, MeetingManage, Survey, Voting, DocumentLibrary, ManageDocument, NotificationBE, DocumentViewerBE theo `admin`), gán cho `chu_tri` và `thu_ky`; trước đó thêm «Quản trị phiên họp» cho hai tài khoản này (`seed-roles-w3.js`).
- **Kết quả:** `HKG_DHP_23` (bắt đầu nội dung) từ BLOCKED(302) sang PASS. Kết quả wave 3 **trước 2026-10-13** của nhóm này là «chu_tri thiếu quyền», không phải hành vi sản phẩm.
- **Lưu ý cho QA:** đây là **cấu hình tài khoản test**, không chứng minh ma trận quyền gốc của sản phẩm đúng — vẫn cần dev xác nhận quyền tối thiểu của chủ trì/thư ký (câu N3 trong `results/wave3-ALL-BATCH-REPORT.md`). Gỡ: xóa vai trò khỏi hai tài khoản rồi xóa vai trò ở màn quản trị.

> **Cập nhật D-26 (2026-10-13):** đã gán `quan_ly` («QA-AUTOTEST Quản lý lịch») làm QL lịch «Phòng Công nghệ thông tin» bằng `PUT /api/identity/organization-units/{id}/calendarManagers` (204; xác nhận `GET …/calendarManagers` trả 1 người). Cách UI («Thêm người quản lý») vẫn lỗi vì `availableUsers` trả 500 — **lỗi sản phẩm còn mở**, không ảnh hưởng việc seed. Fixture giữ lâu: tiền tố `QA-AUTOTEST`, người chịu trách nhiệm QA dự án; cờ dọn riêng: chưa có (dọn tay ở màn QL lịch đơn vị khi hết dự án).

### D-36 · Dọn `pending/` bằng spec gốc + test report cũ + thực hành phổ biến — còn 4 câu (2026-10-13)
- **Chốt:** 2026-10-13 · QA — «check hết các câu cần confirm, check lại spec, hoặc testcase trước đó có expect, hoặc lên mạng xem expect bình thường… dọn bớt câu hỏi». Cùng tinh thần D-31/D-33.
- **Nguồn đối chiếu (đã trích văn bản thật từ file gốc):** các `Test Report *.xlsx` hệ cũ (dòng `Pass` = hành vi đã nghiệm thu), `Thao tác cho từng thành phần tham gia.xlsx` (4 sheet), `Phân tích nghiệp vụ tham gia cuộc họp`, `UseCase Màn hình chờ`, `UC lịch họp`, `Update cuộc họp nhiều nội dung 17/07/2024`, `Note meeting 02/08/2024`, `Note Ủy quyền 18.09.2024`, `Note demo Màn hình chờ 20.11.2024`.
- **Thứ tự ưu tiên khi nguồn lệch nhau:** dòng `Pass` của test report > note/UC mới hơn > note cũ hơn > ma trận quyền > thực hành phổ biến. Build lệch nguồn đã chọn → «Spec mismatch» ghi nhận (R-24); lệch ở chỗ **quyền / bảo mật / mất dữ liệu** → Potential Failure đưa `analyze-failure`, rồi cổng 3 (H-02). Chỗ nguồn không nói gì → **ghi hành vi thật, không chấm, không tự đặt ngưỡng** (K-01).

| # | Quy chuẩn | Đóng các câu |
|---|---|---|
| R-26 | **Loại phiên / phòng / khách mời:** Chủ trì mặc định **chỉ 1** (LPH_59 Pass; UI cho nhiều → Spec mismatch) · vai trò chỉ-xem: chấm theo LPH_91 (popup Xem, mọi trường disable) khi có tài khoản, chưa có → ghi nhận · «Người tham gia» mặc định gồm đơn vị: ghi hành vi thật · quyền 3 màn: không đủ quyền → chuyển `/auth/unauthorized` hoặc 403 (đã quan sát 2026-10-09), **trang trắng / 500 = FAIL**; nút Thêm mới theo quyền được cấp. | 52 · 53 · 54 · 67 |
| R-27 | **Thành phần phiên:** Thư ký **không bắt buộc**, **được chọn nhiều** (D-104 thay vế «tối đa 1» của D-72), **loại trừ Chủ trì** (D-64) · Chủ trì vẫn **tối đa 1** (D-72) · một người không giữ hai vai trong thành phần (Note Ủy quyền: «một thành phần chỉ nhận một vai trò»); vai chuẩn bị / duyệt tài liệu cộng thêm → quyền = **hợp** các vai; tự duyệt tài liệu của mình: ghi nhận · **Giấy mời không bắt buộc khi tạo phiên** theo QA chốt 20/10/2026 tại D-58 (thay kết luận cũ dựa CHNND_158) · tạo phiên theo quyền được cấp (Update 17/07: người không có quyền QL lịch chỉ được Gửi duyệt). | 80 · 88 · 89 · 93 · 255 |
| R-28 | **Vòng đời phiên:** bắt đầu trước giờ → chặn, «Không thể bắt đầu phiên họp ngoài khung thời gian đã cấu hình…» (DHPH_23 Pass) · quá giờ chưa Kết thúc: ghi nhận · phiên Đang diễn ra: **không đổi Địa điểm và trạng thái**; còn thời gian trống → kéo dài, không duyệt lại; trùng phòng → cảnh báo «Thời gian của phiên họp trùng…», Gửi duyệt cho QL lịch đơn vị (người có quyền Duyệt, D-24), phiên **vẫn Đang diễn ra**; tới giờ kết thúc cũ mà chưa duyệt → kết thúc theo giờ cũ (DHPH_30–31 Pass) · phiên Công bố: đổi **thời gian / địa điểm → duyệt lại**, đổi thứ khác mà giữ hai thứ đó → không (CHNND_164); thông báo lại thành phần khi đổi địa điểm / thời gian / nội dung / giấy mời (Update 17/07) · Hủy: chỉ phiên Công bố, có nhập lý do, thông báo mọi thành phần; Bản nháp / Chờ duyệt / Từ chối / Đã hủy thì **xóa thẳng** · trùng phòng cùng giờ: cảnh báo; timeline phòng không thấy trên UI → ghi nhận. | 95 · 96 · 97 · 99 · 101 · 116 |
| R-29 | **Nội dung phiên:** giờ mặc định = ngày giờ phiên · mỗi nội dung có giờ riêng, **tổng ≤ phiên**, vượt → báo đỏ · đổi giờ phiên → giờ nội dung **dời theo** · bỏ nút Đồng bộ từng nội dung, «Bật đồng bộ thành phần / tài liệu / phiếu» ở chi tiết nội dung mặc định Bật (Update 17/07; chép một lần — R-23). | 102 |
| R-30 | **Ủy quyền & màn chờ:** đã ủy quyền thì **không Báo vắng** (chỉ hủy / đổi người — UseCase); Xác nhận tham gia hoặc Báo vắng của người đã ủy quyền **hủy ủy quyền** (MTT_33, MTT_36 Pass) · Lưu khi chưa chọn người nhận: **chặn** (UseCase: bắt buộc chọn) · đơn vị ủy quyền nhiều người trong đơn vị: được; cá nhân nhiều người nhận: ghi nhận · người đã xác nhận Tham gia **không nhận được** ủy quyền (Note 18.09) · **người được ủy quyền được ủy quyền tiếp** (Note 18.09, MTT_6; ma trận dòng 6 thiếu cột → Spec mismatch) · cá nhân ủy quyền cho đơn vị cũng được mời: hợp lệ (Phân tích ủy quyền R7), cách hiển thị ghi nhận · trạng thái đơn vị **theo người đại diện** (Note 20.11 mới hơn MTT_54 → MTT_54 Spec mismatch); đơn vị «Chưa phản hồi» thì không xóa ủy quyền · «Ủy quyền cá nhân» (ma trận) = nút «Ủy quyền thay mặt» (MTT_63) · «Ủy quyền đơn vị» chỉ người đại diện; đại diện = QL lịch đơn vị (D-26); tên nút theo UI · đăng ký phát biểu thay đơn vị do **thành viên được chọn tham dự** thực hiện · nhãn trạng thái theo 4 nhãn chú thích lịch; nhãn sau Báo vắng / ủy quyền: ghi nhận · phiên Đã hủy / Hoàn thành: khóa mọi nút (R-21); phiên Đang diễn ra còn «Tham gia phiên họp» (ma trận dòng 7), còn lại ghi nhận · bộ đếm khi mời cả đơn vị lẫn cá nhân, phiên Chờ duyệt mở màn chờ, kênh thông báo cho người nhận ủy quyền chưa được mời: ghi nhận (chuông theo R-12). | 109 · 110 · 111 · 112 · 115 · 118 · 120 · 121 · 122 · 123 · 265 |
| R-31 | **Diễn biến:** Chủ trì và Thư ký Thêm / Sửa / Xóa **mọi** diễn biến — ma trận dòng 52 không giới hạn «của mình» (DBPH_2 Pass). | 127 |
| R-32 | **Tài liệu — luồng duyệt:** chủ đề bật **Tự động duyệt** → tài liệu **không** qua người duyệt chung, ô người duyệt chủ đề bị khóa (TLPH_47 Pass, Note 02/08; TLPH_13 áp cho chủ đề không tự động duyệt) · Chủ trì / Thư ký thêm tài liệu → mặc định **Đã duyệt**, thành phần khác → **Chờ duyệt** (Phân tích nghiệp vụ) · người chuẩn bị chỉ thao tác tài liệu được giao (TLPH_4) · Hỗ trợ **không** thêm tài liệu (ma trận dòng 16, 28, 39; TPTDt_117 → Spec mismatch) · Duyệt / Từ chối / **Hủy duyệt** do Chủ trì, Thư ký, Người duyệt (ma trận dòng 45) · **Thu hồi** tài liệu cá nhân Chờ duyệt do chính chủ (TLCN_139–142 Pass); xóa chỉ khi **chưa gửi / đã thu hồi** (TLCN_144, 148 Pass → README §4.2 đúng) · tài liệu Bị từ chối: người tải + Chủ trì / Thư ký / Người duyệt thấy (ma trận dòng 24, 43) · chuyển trạng thái ngoài luồng, «Bản nháp» / «Thu hồi» không có trên bộ đếm, chủ đề bật «Chuẩn bị sau công bố» chặn bằng cách nào, chủ trì xóa tài liệu thành viên: ghi hành vi thật. | 136 · 141 · 143 · 150 · 151 · 158 · 160 · 161 · 162 · 164 |
| R-33 | **Panel Quản trị:** chủ trì / thư ký / quản trị được gán vào phiên có **nút Quản trị khi hover lịch** (Note 20.11); người duyệt / chuẩn bị tài liệu vào từ **thông báo / danh sách phiên** (Note 04.10) · phiên **phải hiện trên Lịch họp cá nhân** của người duyệt / chuẩn bị (UC lịch họp) — build không thấy → **Potential Failure** → `analyze-failure` · Bản nháp / Chờ duyệt không mở (MHQT_1: «đã công bố») · Đã hủy / Hoàn thành theo R-21 (D-103: được thêm diễn biến / thành phần) · «Người quản trị cuộc họp» = vai trò hệ «Quản trị phiên họp» (D-35). | 49 · 146 · 147 · 252 |
| R-34 | **Phiếu:** quyền gán qua **vai trò** — QA tự seed vai trò `QA-AUTOTEST …` chia quyền lẻ như D-35 · «Người điều hành» = «Người theo dõi» (QLPLYK_74); Hỗ trợ **không** biểu quyết (ma trận dòng 63, 68) nên không vào mẫu số · nút trên dòng phiếu theo QLPLYK_6, lệch → Spec mismatch · công tắc «xem thông tin biểu quyết» Tắt → điều hành **không** xem chi tiết (QLPLYK_108 Pass) · % và làm tròn theo UI (1 chữ số); thời điểm kết thúc theo placeholder `DD/MM/YYYY HH:mm`, thời lượng tính từ lúc Chạy (R-22) · sửa phiếu Đang biểu quyết: chỉ phần UI mở (Lưu / Hủy), còn lại ghi nhận · Báo vắng sau khi đã gửi phiếu: ghi nhận · biểu quyết theo đơn vị: **người đại diện đơn vị (QL lịch)** biểu quyết thay; QA seed đơn vị `QA-AUTOTEST` + gán người (seed hoặc báo dev). | 167 · 176 · 178 · 179 · 180 · 181 · 186 · 187 |
| R-35 | **Sơ đồ & kết luận:** sửa sơ đồ khi phiên Đang diễn ra, gỡ thành phần / đổi địa điểm / xóa ảnh sau khi lưu, hiển thị người ủy quyền: spec không ghi → ghi hành vi thật; FAIL chỉ khi 500 hoặc mất dữ liệu · Kết luận thuộc UC «Tham dự phiên họp» → **PA1**: tạo / sửa / xóa khi **Đang diễn ra**; sau kết thúc chỉ xem (R-21); phiên bị hủy → chặn · Chủ trì, Thư ký sửa / xóa **mọi** kết luận (ma trận dòng 77–79) · Hỗ trợ **xem** được kết luận (Phân tích nghiệp vụ) · biểu mẫu văn bản kết luận lấy ở menu **Biểu mẫu** (`/admin/dynamic-forms`, D-34); toast «Không thể tải danh sách biểu mẫu» = Potential Failure → `analyze-failure`; mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu văn bản, người tham gia xem kết luận ở đâu: ghi nhận. | 202 · 203 · 206 · 207 · 208 · 224 · 225 · 226 |
| R-36 | **Thư viện tài liệu:** «Đưa vào thư viện chung» là **bản sao** (R-23) · nút Duyệt / Hủy duyệt hiện cho vai không có quyền → Potential Failure → `analyze-failure` → cổng 3 · Thư viện dùng chung: sửa / xóa tệp người khác chỉ **người đưa vào + quản trị** (PA1) · «Chia sẻ tài liệu»: popup chưa khảo sát → ghi hành vi thật khi chạy, không chấm. | 210 · 211 · 218 |
| R-37 | **Lịch:** Lịch cá nhân hiện phiên Công bố / Đang diễn ra / Hoàn thành mà người đó có tên (cá nhân hoặc qua đơn vị), mỗi phiên **1 sự kiện**; phiên Đã hủy hiện nhãn «Đã hủy»; Bản nháp / Chờ duyệt / Từ chối không hiện (CHNND_148: lời mời gửi khi Công bố) · Lịch họp đơn vị: phiên **mời đơn vị đó** (Note 20.11); QL đơn vị cha không thấy lịch đơn vị con; chọn nhiều đơn vị (Note 18.09) **chưa làm** (Note 20.11) → ghi nhận · QL lịch đơn vị: nhiều người / nhiều đơn vị đều được (Phân tích ủy quyền R10), thêm trùng → chặn, bắt buộc chọn người, chỉ thêm / gỡ. | 241 · 244 · 245 |
| R-38 | **Hỗ trợ / Nhắn tin:** «Gọi hỗ trợ» do **mọi người tham dự trừ Hỗ trợ**; Hỗ trợ «thực hiện hỗ trợ» (Phân tích nghiệp vụ) · bốn tab = **Chưa xử lý → Đang xử lý → Đã hoàn thành** + «Tất cả» · vòng đời chi tiết (đổi ngược, ghi chú, xóa): ghi nhận · quyền Hỗ trợ trong phòng chấm theo **giao hai nguồn** (Phân tích nghiệp vụ ∩ ma trận màn tham gia): FAIL chỉ khi Hỗ trợ có quyền **ngoài cả hai** (biểu quyết, thêm tài liệu, tạo / sửa phiên); chỗ hai nguồn lệch (phát biểu, ghi chú) → ghi nhận · Hỗ trợ **phải vào được phòng** (ma trận màn chờ dòng 7) — không vào được = Potential Failure → `analyze-failure` (có thể do L-02) · Nhắn tin theo R-15. | 247 · 250 · 253 · 268 · 269 · 270 |
| R-39 | **Danh bạ:** theo R-18 (id, tên; không lộ SĐT / email). | 257 |
| R-40 | **Màn quản trị cũ / hạ tầng:** menu không có → **ngoài phạm vi** như R-15 / R-25; Cấu hình biểu mẫu nay là «Biểu mẫu» (`/admin/dynamic-forms`), Cập nhật APK nay là «Tải ứng dụng» (`/admin/download-app`), Người dùng ở trang MVC `/Identity/Users` (D-34) · ngưỡng tải lên = **50 × 1024² byte** (R-10) · thông báo (mail / in-app) theo R-12; SMS «chưa có» (R-19) · hết phiên đăng nhập / khóa tài khoản: **ghi số đo**; tra ABP chỉ thấy tên cài đặt `Abp.Identity.Lockout.*`, không thấy giá trị mặc định → không tự đặt ngưỡng (K-01); thông báo khóa dùng chung như sai mật khẩu (R-8); **không chạy dò mật khẩu** trên môi trường dùng chung. | 22 · 25 · 26 · 37 · 39 · 40 · 45 |

- **Còn mở (1 câu — cần người thật):** Q-HKG-10 (link Figma xlsx — QA giữ treo đến khi có UI).

### D-37 · Đủ 10 vai trò có tài khoản đăng nhập (Q-HKG-01 đóng ở D-38)
- **Chốt:** 2026-10-14 · QA (Phuong) — «tự tạo tài khoản theo role».
- **Đã tạo trên stag** (`seed-users-imeeting.js`, login về `/admin`): `quan_tri` (role hệ «Quản trị phiên họp», đơn vị Phòng Công nghệ thông tin) · `nguoi_chuan_bi_tl` (Cán bộ, cùng đơn vị) · `khach_moi` (Cán bộ, **không** gắn đơn vị). Bảy alias cũ vẫn đăng nhập được.
- **Mật khẩu:** chỉ trong `account.md`. Báo cáo chỉ ghi alias.

### D-38 · Chốt danh sách ủy quyền (đóng Q-HKG-108), tạo Đơn vị 2 (đóng Q-HKG-01), scope NTH & TLP (2026-10-14)
- **Chốt:** 2026-10-14 · QA (Phuong) xác nhận qua đợt rà soát câu hỏi.
- **Q-HKG-108 (ĐÃ ĐÓNG):** Danh sách «Cá nhân/đơn vị có thể ủy quyền» chỉ hiển thị tài khoản **CÙNG ĐƠN VỊ nhưng CHƯA ĐƯỢC MỜI** vào phiên họp. Trước đó danh sách rỗng là do toàn bộ tài khoản test trong đơn vị đều đã được gán vào phiên. Tiền điều kiện cho case ủy quyền: giữ `nguoi_uy_quyen` ngoài danh sách mời để người này xuất hiện trong danh sách nhận ủy quyền.
- **QA xác nhận bổ sung 2026-10-14:** Không tự ủy quyền cho chính mình; người đã được mời không được nhận ủy quyền kể cả khi chưa xác nhận tham gia; người khác đơn vị không có trong danh sách chọn. Áp dụng vào `HKG_UQ_03`, `HKG_UQ_04`, `HKG_UQ_06`, `HKG_UQ_26`, `HKG_UQ_27`, `HKG_UQ_29`, `HKG_UQ_76` và tiền điều kiện ủy quyền chung.
- **Q-HKG-01 (ĐÃ ĐÓNG):** QA duyệt cho phép Agent tự tạo Đơn vị thứ hai qua API admin_A. Đã chạy `seed-don-vi-thu-hai.js` gán thành công tài khoản `dv2_user` (`QA_dv2`) vào `Phòng Hành chính - Tổ chức` (đăng nhập OK vào `/admin`).
- **TLP (Trong phiên - Tài liệu):** Dựng sẵn tài liệu từ form cập nhật ngoài Admin để kiểm thử các case Xem/Tải/Duyệt; 54 case Thêm trong phòng (`HKG_TLP_53`–`108`) bị HTTP 415 / toast «Chức năng đang phát triển» đánh dấu `BLOCKED (Chức năng đang phát triển)` gửi Dev/BA.
- **NTH (Nhắn tin & Hỗ trợ):** Web hiện tại chưa có tính năng này (chức năng đang phát triển / chỉ có trên Mobile). Đánh nhãn `PENDING_BUILD` cho 18 case `HKG_NTH_*`.
- **Kế hoạch Automation:** Tạm hoãn viết script run test theo yêu cầu của QA (2026-10-14), tập trung rà soát và ổn định dữ liệu/kết quả hiện có.

### D-39 · Vòng đời phiếu biểu quyết khi phiên đổi trạng thái — Đóng Q-HKG-182 (2026-10-14)
- **Chốt:** 2026-10-14 · QA (Phuong).
- **Q-HKG-182 (ĐÃ ĐÓNG):**
  1. **Phiên đã Công bố:** Cho phép khởi chạy phiếu biểu quyết trước (kể cả khi phiên chưa bắt đầu / nội dung chưa diễn ra).
  2. **Phiên kết thúc:** Phiếu biểu quyết **vẫn tiếp tục chạy** (không bị tự động kết thúc hay đóng theo phiên họp). Khi người dùng muốn kết thúc phiếu thì phải truy cập vào chính phiếu biểu quyết đó để bấm Kết thúc thủ công.
  3. **Hủy phiên họp khi phiếu vẫn đang chạy:**
     - Khi bấm Hủy phiên họp, nếu có phiếu biểu quyết vẫn đang chạy, hệ thống **bắt buộc hiển thị cảnh báo** là «Phiếu biểu quyết vẫn đang chạy».
     - Hệ thống cung cấp **2 hướng xử lý** cho người dùng:
       - **Hướng 1 (Bỏ qua / Chỉ hủy phiên):** Bỏ qua cảnh báo, chỉ hủy phiên họp (phiên chuyển sang trạng thái «Đã hủy»). Phiếu biểu quyết vẫn tiếp tục chạy độc lập, người dùng có thể vào màn quản lý phiếu để kết thúc sau.
       - **Hướng 2 (Đi đến màn phiếu):** Hệ thống chuyển hướng người dùng đến màn hình/danh sách phiếu biểu quyết (`/admin/votings/surveys`) để người dùng có thể chủ động chọn dừng/kết thúc phiếu nào muốn dừng.
- **Hệ quả Test case (áp dụng vào `HKG_PLP_57`, `HKG_PLP_57b`, `HKG_PLP_58`):**
  - `HKG_PLP_37`, `PLP_43`: Phiên Công bố chạy phiếu trước là PASS.
  - `HKG_PLP_57`: Kiểm tra Hủy phiên khi phiếu đang chạy → hiện cảnh báo, chọn Hướng 1 (Bỏ qua) → phiên «Đã hủy», phiếu vẫn chạy độc lập.
  - `HKG_PLP_57b`: Kiểm tra Hủy phiên khi phiếu đang chạy → hiện cảnh báo, chọn Hướng 2 (Đi đến màn phiếu) → điều hướng đến danh sách phiếu để chọn dừng phiếu.
  - `HKG_PLP_58`: Kết thúc phiên khi phiếu đang chạy → phiên «Hoàn thành», phiếu vẫn chạy độc lập đến khi người dùng vào kết thúc thủ công.

### D-40 · Chốt quy tắc Ủy quyền (N5.1, N5.2), Thu hồi phiên đa tab (N8), Quyền điều hành phiên (N3), Ngưỡng khóa tài khoản & Timeout phiên (2026-10-15)
- **Chốt:** 2026-10-15 · QA confirm qua đợt rà soát câu hỏi.
- **N5.1 — Nút sau khi Đồng ý ủy quyền:** Bắt buộc **phải ẩn nút «Từ chối ủy quyền»**. Việc nút từ chối vẫn hiển thị sau khi đã đồng ý là lỗi giao diện (UI Bug).
- **N5.2 — Luồng nhiều người ủy quyền cho một người:**
  - Nếu A ủy quyền cho B, cùng lúc C cũng ủy quyền cho B: Tại thời điểm đó C **vẫn được phép ủy quyền bình thường, không cần cảnh báo hay chặn**, vì B chưa xác nhận tham gia ở đâu và B có quyền chọn đi họp hộ bên nào.
  - Nếu A ủy quyền cho B, sau đó B đã xác nhận thay A rồi (hoặc B đã có lịch họp khác): Khi C ủy quyền cho B, hệ thống **bắt buộc hiển thị cảnh báo: B đang bận ở một cuộc họp khác**.
- **Tái xác nhận N5.2 ngày 19/10/2026:** Khi A và C cùng ủy quyền cho B mà B chưa xác nhận tham gia ở đâu, C được phép ủy quyền không cần cảnh báo; B chọn đi hộ bên nào. Khi B đã xác nhận thay A, C mới ủy quyền cho B thì phải cảnh báo B đang bận ở cuộc họp khác. HKG_UQ_41 cũ kiểm tự hủy các ủy quyền còn lại trong cùng phiên, chưa đo hai nhánh cảnh báo này; không dùng FAIL đó để log bug theo N5.2. Không sửa testcase hay verdict lịch sử trong lượt log.
- **N8 — Đăng xuất ở tab khác (Multi-tab session revocation):** Khi đã đăng xuất ở tab A, các thao tác ở tab B (như bấm Xác nhận tham gia, Gửi duyệt...) **phải bị chặn và tự động chuyển hướng về trang đăng nhập (`/auth/login`)** kèm thông báo hết phiên, không được đứng im hoặc không phản hồi.
- **N3 — Phân quyền điều hành phiên:** Hệ thống backend phải **tự động cấp quyền điều hành trong phạm vi phiên đó** (bắt đầu/kết thúc nội dung, điểm danh/báo vắng hộ, lưu giờ kết thúc) cho user được gán vai trò `chu_tri` và `thu_ky` trong phiên, không được trả HTTP 302/Rejected hoặc bắt buộc tài khoản phải có quyền super-admin hệ thống.
- **Q-HKG-SPEC (Khóa tài khoản & Timeout phiên):**
  - **Khóa tài khoản:** Nhập sai mật khẩu liên tiếp **5 lần** thì khóa tài khoản. Tự động mở khóa sau **30 phút**.
  - **Session Timeout:** Để yên không thao tác sau **1 tiếng (60 phút)** thì tự động hết phiên đăng nhập.
- **Hệ quả Test case:**
  - `HKG_UQ_30`: Nút Từ chối phải ẩn sau khi Đồng ý (đánh Fail/Bug UI nếu còn hiện).
  - `HKG_UQ_41` & nhóm UQ nhiều người: Kiểm tra đúng logic cảnh báo bận khi đã xác nhận, và cho phép gửi nếu chưa xác nhận.
  - `HKG_MC_94`: Thao tác sau khi tab khác logout phải chuyển hướng login.
  - `HKG_DN_53`, `HKG_DN_55`, `HKG_DN_63`: Chấm theo ngưỡng khóa 5 lần/30 phút và timeout 60 phút.

### D-41 · Chốt 4 quy tắc nghiệp vụ spec BA: Luồng duyệt tài liệu màn chờ, Xóa tài liệu cá nhân đã nộp, Checkbox Chọn tất cả, So khớp tìm kiếm (2026-10-15)
- **Chốt:** 2026-10-15 · QA xác nhận qua đợt rà soát câu hỏi BA.
- **1. Luồng tải tài liệu ở màn hình chờ (TLC_78, TLC_80, GCN_11):** Khi người tham gia tải tài liệu ở màn hình chờ, tài liệu được lưu dưới dạng **nháp riêng cho cá nhân**. Bắt buộc người dùng phải bấm nút **«Gửi duyệt»** thì Chủ trì mới nhìn thấy trên Panel để duyệt (chuyển sang «Chờ duyệt»). Sửa kỳ vọng của `HKG_TLC_78` và `HKG_TLC_80` khớp với `HKG_GCN_11` (không tự động nộp).
- **2. Xóa tài liệu cá nhân đã nộp vào phiên họp (GCN_59, GCN_60):** Người dùng **được phép xóa** tài liệu ở phía danh sách cá nhân của mình. Tài liệu đã nộp vào phiên họp (đang Chờ duyệt hoặc Đã duyệt) **vẫn được giữ nguyên độc lập** trong phiên họp, không bị xóa theo.
- **3. Phạm vi checkbox «Chọn tất cả» trên lưới phân trang (Q-HKG-75):** Checkbox «Chọn tất cả» ở thanh tiêu đề có phạm vi **chọn toàn bộ bản ghi trên tất cả các trang** của hệ thống (global select all), không giới hạn ở trang hiện tại.
- **4. Cơ chế tìm kiếm từ khóa (Q-HKG-76):** Ô tìm kiếm trên toàn hệ thống áp dụng cơ chế tìm kiếm **không phân biệt HOA/thường và không phân biệt dấu Tiếng Việt** (gõ `"hop"` vẫn tìm ra `"Họp"`).
- **5. Các câu giữ lại để confirm sau với BA/Dev:**
  - Q-HKG-49 / Q-HKG-146 đã được QA chốt ngày 16/10/2026 tại D-42.
  - TSP_135 đã được QA chốt ngày 16/10/2026 tại D-43.

### D-42 · Người duyệt tài liệu phải thuộc thành phần phiên (2026-10-16)
- **Chốt:** 2026-10-16 · QA xác nhận trong hội thoại.
- **Câu hỏi:** Q-HKG-49 / Q-HKG-146 — người được giao duyệt tài liệu nhưng không thuộc thành phần phiên có được duyệt không?
- **Kết luận:** Bắt buộc thêm người đó vào thành phần phiên thì mới được duyệt. Chỉ chọn vào trường Người duyệt tài liệu chưa đủ điều kiện.
- **Ảnh hưởng:** HKG_TLC_82 và các case cần alias nguoi_duyet_tl thao tác phải dựng đủ hai điều kiện: thuộc thành phần phiên và được giao duyệt. Không coi việc người ngoài thành phần không vào duyệt được là bug.
- **Giới hạn:** Câu trả lời này chưa chốt đường vào màn duyệt, thông báo, lịch hoặc thứ tự duyệt. Không đổi verdict lịch sử; cập nhật testcase/runner theo quy trình gia tăng.

### D-43 · Đổi giờ bắt đầu không tự dời giờ kết thúc (2026-10-16)
- **Chốt:** 2026-10-16 · QA chọn phương án B trong hội thoại.
- **Kết luận:** Khi chỉ đổi giờ bắt đầu, giữ nguyên giờ kết thúc đã nhập. Nếu giờ kết thúc không sau giờ bắt đầu thì chặn Lưu và yêu cầu người dùng sửa.
- **Ví dụ:** Phiên 09:00–11:00, đổi giờ bắt đầu thành 14:00 → giờ kết thúc vẫn 11:00; không cho Lưu tới khi người dùng đặt giờ kết thúc sau 14:00.
- **Ảnh hưởng:** HKG_TSP_135 và các case đổi thời gian liên quan. Ghi chú quan sát cũ «hệ tự dời Giờ kết thúc theo cùng độ lệch» không được dùng làm kỳ vọng chuẩn sau quyết định này.
- **Giới hạn:** Không chốt nguyên văn thông báo lỗi hay cách hiển thị validation. Chưa sửa testcase/runner, chưa chạy lại hoặc đổi verdict lịch sử.

### D-44 · Chưa có hộp thư test — GME_109 giữ BLOCKED phần thực nhận (2026-10-16)
- **Chốt:** 2026-10-16 · QA chọn phương án B trong hội thoại, đóng câu xác nhận Q-HKG-271.
- **Hiện trạng:** Chưa có hộp thư test hoặc mail sink được phép đọc để xác minh email thực nhận.
- **Kỳ vọng thực thi:** Phần kiểm email thực nhận của HKG_GME_109 là BLOCKED do thiếu dữ liệu/quyền truy cập hộp thư. Toast gửi thành công không đủ để ghi PASS cho phần này. Các bước còn đủ điều kiện được kiểm và ghi nhận riêng.
- **Điều kiện gỡ chặn:** QA/người quản trị cung cấp hộp thư test hoặc mail sink có quyền đọc, cấu hình/credential lưu cục bộ theo D-04. Đây là đầu việc cấp tài nguyên, không còn là câu hỏi nghiệp vụ chưa chốt.
- **Giới hạn:** Không kết luận chức năng gửi email lỗi; chưa chạy test, chưa đổi verdict lịch sử.

### D-45 · Dùng snapshot Figma hiện có, bổ sung link sau (2026-10-16)
- **Chốt:** 2026-10-16 · QA chọn phương án A trong hội thoại, đóng câu xác nhận Q-HKG-10.
- **Kết luận:** Tiếp tục dùng snapshot Figma hiện có trong docs/figma/ cùng decisions.md làm cơ sở đối chiếu theo phạm vi đã chốt. Việc thiếu một số link thiết kế đã duyệt trong xlsx không chặn kiểm thử chức năng.
- **Đầu việc tài liệu:** Bổ sung các link còn thiếu vào Danh sách liên kết thiết kế.xlsx và README §8 khi có nguồn; không tự điền link hoặc coi dòng chưa có link là đã xác minh thiết kế.
- **Giới hạn:** Không thay đổi trạng thái phê duyệt thiết kế, không kết luận toàn bộ giao diện đã khớp thiết kế. Không sửa testcase hoặc verdict lịch sử trong lượt xác nhận này.

### D-46 · Ủy quyền: hiển thị chính mình nhưng không cho chọn (2026-10-16)
- **Chốt:** QA xác nhận trong hội thoại.
- **Kết luận:** Vẫn hiển thị chính người đang thực hiện ủy quyền trong danh sách, nhưng không cho tick chọn người đó (checkbox disabled hoặc không có checkbox). Không được chọn chính mình làm người nhận ủy quyền.
- **Ảnh hưởng:** HKG_UQ_06, bug L-05. Việc chỉ hiển thị chính mình không phải lỗi; lỗi là cho phép tick chọn. Chưa sửa testcase hoặc chạy lại trong lượt log.

### D-47 · Từ chối ủy quyền chuyển trạng thái thành Vắng mặt (2026-10-16)
- **Chốt:** 2026-10-16 · QA xác nhận trong hội thoại.
- **Kết luận:** Khi người nhận từ chối ủy quyền và gửi lý do, trạng thái tham dự của người đã ủy quyền phải là **Vắng mặt**.
- **Ảnh hưởng:** HKG_UQ_32 và L-10. Kết quả cũ là trạng thái Chưa phản hồi; ghi nhận lý do đang hiển thị dạng text.
- **Giới hạn:** Kết luận dựa trên QA xác nhận; số đo hiện có từ 12/10, chưa chạy lại trong lượt log.

### D-48 · Một đăng ký phát biểu hiển thị thành một dòng (2026-10-16)
- **Chốt:** 2026-10-16 · QA xác nhận trong hội thoại.
- **Kết luận:** Sau khi duyệt, một đăng ký phát biểu chỉ được hiển thị một dòng trong danh sách.
- **Ảnh hưởng:** HKG_DBP_53, L-11. Báo cáo wave 3 ghi nhận hai dòng giống hệt cho một đăng ký.
- **Giới hạn:** Số đo cũ; ảnh và RESULT.json hiện có không lưu trực tiếp danh sách trùng sau duyệt.

### D-49 · Popup lọc nội dung có mục Chọn tất cả (2026-10-16)
- **Chốt:** 2026-10-16 · QA xác nhận trong hội thoại.
- **Kết luận:** Popup «Lọc danh sách» theo nội dung phải có mục «Chọn tất cả» cùng danh sách nội dung.
- **Ảnh hưởng:** HKG_DHP_74, L-13.
- **Giới hạn:** Chốt sự hiện diện của mục; không chốt trạng thái mặc định hoặc phạm vi chọn. Kết quả quan sát hiện có từ 12/10.

### D-50 · Lý do báo vắng trong phòng là bắt buộc (2026-10-16)
- **Chốt:** 2026-10-16 · QA xác nhận trong hội thoại (lựa chọn A).
- **Kết luận:** Khi báo vắng trong phòng, lý do không được để trống; hệ thống phải hiển thị thông báo bắt buộc và không lưu thao tác thiếu lý do.
- **Ảnh hưởng:** HKG_DHP_54 và HKG_DHP_55, L-14 (QA xác nhận gộp chung ngày 16/10/2026).
- **Giới hạn:** Chỉ chốt hành vi cần thông báo; không chốt nguyên văn. Áp dụng R-1 của D-31: ghi nhận chữ quan sát được (lượt này thông báo rỗng). Bằng chứng số đo hiện có từ 12/10/2026; case chưa chạy lại.



### D-51 · Phiên đã hủy được sửa, Lưu và Gửi duyệt (2026-10-19)
- **Chốt:** QA xác nhận trong hội thoại.
- **Kết luận:** Phiên đã hủy vẫn cho phép sửa, Lưu và Gửi duyệt; đây là luồng hợp lệ, không phải bug.
- **Thay thế:** Phần cấm sửa phiên Đã hủy trong D-09 và README §4.1. Không mở rộng sang quyền biểu quyết, điểm danh, panel quản trị hoặc mở lại phiên đã kết thúc.
- **Ảnh hưởng:** Không log FAIL chỉ dựa vào việc sửa/Lưu/Gửi duyệt phiên Đã hủy. Chưa sửa testcase hoặc verdict lịch sử.

### D-52 · Validation tên chủ đề tài liệu (2026-10-19)
- **Chốt:** QA xác nhận log các mục #1–#3 trong hội thoại.
- **Kết luận:** Tên chủ đề toàn khoảng trắng phải bị chặn; tên có khoảng trắng đầu/cuối phải được trim; tên đúng 256 ký tự phải lưu được.
- **Ảnh hưởng:** HKG_TLC_21, HKG_TLC_22, HKG_TLC_23. Không dùng lỗi bắt toast riêng làm căn cứ nếu dữ liệu thực tế không sai.

### D-53 · QA xác nhận bảy lỗi trong danh sách 10 mục (2026-10-19)
- **Chốt:** QA yêu cầu log tất cả trừ #5, #9, #10.
- **#1 — HKG_LPH_51:** Tự focus ô Tên loại phiên họp khi mở form Thêm mới, để người dùng gõ ngay.
- **#2 — HKG_LPH_54:** Nhấn Enter trong ô Tên khi dữ liệu hợp lệ phải thực hiện Lưu.
- **#3 — HKG_TLC_18:** Đóng form khi có chủ đề thay đổi chưa lưu phải hỏi xác nhận bỏ thay đổi.
- **#4 — HKG_DHP_38:** Giờ kết thúc 10:60 phải báo phút không hợp lệ và không được tự đổi thành 11:00 rồi lưu.
- **#6 — HKG_TCH_35:** Bấm logo/tên hệ thống phải đưa về Trang chủ /admin.
- **#7 — HKG_LH_12:** Một người có hai vai trò trong cùng phiên chỉ thấy một sự kiện của phiên đó trên lịch.
- **#8 — HKG_PLQ_94:** Bấm Hoàn thành hai lần nhanh chỉ tạo một phiếu và không gây lỗi nội bộ/HTTP 500.
- **Giới hạn:** Xác nhận yêu cầu và cho phép log theo bằng chứng lịch sử, không phải tuyên bố AI đã chạy lại bản hiện tại. Không sửa testcase hoặc verdict lịch sử.

### D-54 · Chấp nhận toast Công bố kết quả hiện tại (2026-10-19)
- **Chốt:** QA xác nhận mục #9 không cần sửa.
- **Case:** HKG_PLB_58.
- **Kết luận:** Chấp nhận giữ toast «Công bố kết của của phiếu biểu quyết thành công». Không log riêng lỗi diễn đạt này. Đây là ngoại lệ QA chấp nhận cho case này; không mở rộng sang thông báo khác.
- **Thay thế:** Phần yêu cầu sửa chính tả toast này theo D-29 khi xem xét log bug. Giữ verdict lịch sử để truy vết.

### D-55 · QA xác nhận danh sách 10 FAIL tiếp theo (2026-10-19)
- **Chốt:** QA yêu cầu «log hết» danh sách PH_43, KM_44, LPH_48, KM_78, KM_116, PH_95, DSP_37, DSP_52, VDP_16, TSP_60.
- **#1 — HKG_PH_43:** Tự focus ô Tên phòng họp khi mở form thêm mới.
- **#2 — HKG_KM_44:** Tự focus ô Họ và tên khi mở form thêm khách mời.
- **#3 — HKG_LPH_48:** Xóa bộ lọc phải xóa cả từ khóa và trạng thái, đưa danh sách về phạm vi mặc định.
- **#4 — HKG_KM_78:** Email hợp lệ có khoảng trắng đầu/cuối phải được trim trước khi kiểm tra và lưu.
- **#6 — HKG_PH_95:** Tệp ảnh sơ đồ 0 byte phải bị từ chối kèm thông báo rõ; không yêu cầu nguyên văn.
- **#7 — HKG_DSP_37:** Bấm Làm mới liên tiếp phải tải lại danh sách thành công, không trả HTTP 400.
- **#8 — HKG_DSP_52:** F5 ở Danh sách phiên họp đưa bộ lọc về mặc định, mất từ khóa theo D-31 R-3; QA xác nhận lại 19/10/2026.
- **#9 — HKG_VDP_16:** Lý do từ chối toàn khoảng trắng phải bị chặn như để trống; phiên vẫn Chờ duyệt.
- **#10 — HKG_TSP_60:** Nhập ngày không tồn tại 31-04-2027 phải báo lỗi ngày không hợp lệ; không âm thầm khôi phục ngày cũ.
- **Giới hạn:** Log theo bằng chứng lịch sử 12–15/10; không tự tuyên bố đã recheck chín case trên bản hiện tại. KM_116 loại khỏi log sau đối chứng nội dung ảnh hôm nay tại D-56; không sửa testcase/verdict lịch sử.

### D-56 · KM_116: không dùng DocumentId để kết luận ảnh không được thay (2026-10-19)
- **Căn cứ đo lại:** results/recheck-km116-content-20261019-2026-10-19T05-39-22/CONTENT-COMPARISON.json; alias admin_A; 2026-10-19T05:39:59.118Z; bundle https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js.
- **Kết quả:** JPG trước lưu và PNG preview có hash khác; PNG đọc lại sau lưu khớp hash preview (HTTP 200, image/png). DocumentId không đổi nhưng nội dung đã đổi đúng.
- **Phân loại:** Automation Issue của bộ chấm cũ chỉ so DocumentId; không phải Application Bug. Không log KM_116 dù QA đã cho phép log danh sách, vì phép đo mới bác bỏ giả thuyết lỗi sản phẩm.
- **Dọn:** helper dọn từng case, tìm lại không còn dòng; cleanupLeft rỗng. Self-test chung 29/29, bộ lọc 4/4, retries=0. Giữ các file lịch sử và thêm cảnh báo riêng cho phép đo KM_116.

### D-57 · Ngày sinh không tồn tại ở Khách mời được xóa trống (2026-10-19)
- QA chấp nhận hành vi hiện tại của HKG_KM_94: nhập 32/04/2009 rồi chuyển focus, ô Ngày sinh xóa trống và không báo lỗi.
- Sửa đúng case KM_94 trong nguồn TC, workbook và assertion replay. Không mở rộng ngoại lệ sang ngày sinh sai định dạng hay trường ngày khác; không đổi verdict lịch sử thành PASS khi chưa chạy lại.


### D-58 · Giấy mời không bắt buộc khi tạo phiên (2026-10-20)
- **Chốt:** QA trực tiếp xác nhận và yêu cầu log bug trong hội thoại.
- **Kết luận:** Tạo phiên họp được để trống giấy mời; khi các trường bắt buộc khác hợp lệ, không được chặn tạo phiên vì thiếu giấy mời.
- **Thay thế:** Phần giấy mời bắt buộc của D-36 R-27 (Q-HKG-89). Không tự mở rộng sang các điều kiện riêng của Gửi duyệt hoặc Công bố.
- **Truy vết:** L-64, HKG_TSP_160 liên quan; chưa sửa testcase/verdict lịch sử hoặc chạy lại.

### D-59 · Thông tin tài khoản và /Account/Manage thuộc phạm vi sửa lỗi (2026-10-20)
- **Chốt:** QA yêu cầu log việc thiếu mục Thông tin tài khoản và /Account/Manage trả HTTP 500.
- **Kết luận:** Có lối vào Thông tin tài khoản trên UI và truy cập được trang; /Account/Manage không trả HTTP 500. Chưa xác nhận các trường cụ thể hoặc quyền chỉnh sửa.
- **Đóng:** QA50 #43 / HKG_TCH_16; làm rõ phần phạm vi tại Q-HKG-240.
- **Truy vết:** L-65; bằng chứng lịch sử 14/10 và phản ánh QA ngày 20/10; không đổi verdict lịch sử.

### D-60 · Ngày sai được xử lý im lặng ở ba case đã chọn (2026-10-19)
- **Chốt:** QA trong hội thoại xử lý danh sách 50 mục.
- HKG_TSP_59: cho phép khôi phục ngày hợp lệ trước đó khi nhập sai định dạng, không bắt buộc thông báo lỗi. HKG_KM_93 và HKG_KM_95: cho phép xóa trống ngày sinh sai mà không báo lỗi, như KM_94. Chỉ áp dụng các ID này, không mở rộng sang TSP_60.

### D-61 · Chủ đề tài liệu không cần tên mặc định (2026-10-19)
- **Chốt:** QA trong hội thoại xử lý danh sách 50 mục.
- QA chấp nhận TLC_08 không có tên mặc định Chủ đề chưa đặt tên; bỏ assert này. QA cho biết sắp tới chủ đề không còn bắt buộc; đây là thay đổi sắp tới, không tuyên bố đã deploy. Giữ case lưu/đọc lại chủ đề khi người dùng nhập tên; không tự sửa toàn bộ case validation tên chủ đề.

### D-62 · Điều hướng tài liệu không đi vòng (2026-10-19)
- **Chốt:** QA trong hội thoại xử lý danh sách 50 mục.
- HKG_TLT_71: ở tài liệu đầu nút < disabled hoặc ẩn, không vòng về cuối; ở cuối không vòng về đầu. Giữ kiểm điều hướng tuần tự và không nhảy sang chủ đề khác.

### D-63 · QA duyệt các lỗi trong danh sách 50 và popup đã có ticket (2026-10-19)
- **Chốt:** QA trong hội thoại xử lý danh sách 50 mục.
- QA duyệt log các mục còn lại ngoài nhóm chờ/chạy lại/được chấp nhận; #41 yêu cầu trim tên thư mục. #50 chặn riêng email có $ và email có dấu tiếng Việt theo quy tắc HKG đã chốt, không coi đây là chuẩn email chung. #30 bổ sung #8350; popup Công bố kết quả đã có #8383. #13/#29 không tạo ticket vì đối chứng ảnh/code bác bỏ phép đo cũ. Xem results/qa-disposition-50-20261019/REPORT.md.

### D-64 · Chủ trì và thư ký khác người; thư ký không bắt buộc (2026-10-20)
- **Chốt:** QA xác nhận trong hội thoại và yêu cầu sửa testcase, chạy tiếp.
- Một người không được đồng thời là Chủ trì và Thư ký của cùng phiên. Có thể chỉ có Chủ trì, không bắt buộc Thư ký. Đóng hai vế này của Q-HKG-88. Số lượng: Chủ trì tối đa 1 (D-72); Thư ký được chọn nhiều (D-104, thay vế «tối đa 1 Thư ký» cũ của D-72). Ảnh hưởng TSP_86/TSP_87/TSP_88; không coi quan sát cũ bắt buộc thư ký là yêu cầu.

### D-65 · Người quản lý mở phiên Chờ duyệt có nút Lưu (2026-10-20)
- **Chốt:** QA xác nhận trong hội thoại và yêu cầu sửa testcase, chạy tiếp.
- QA xác nhận hiện tại quan_ly mở phiên Chờ duyệt có nút Lưu; bỏ assert không có Lưu tại VDP_07 và VDP_71. Không suy diễn việc Lưu có đổi trạng thái hoặc phạm vi sửa ngoài câu đã chốt.

### D-66 · Xóa thành viên phải thu hồi quyền vào phiên (2026-10-20)
- **Chốt:** QA xác nhận trong hội thoại và yêu cầu sửa testcase, chạy tiếp.
- Khi xóa thành viên khỏi phiên, người đó không được truy cập vào phiên nữa và phải bị đưa khỏi phòng đang mở; chỉ mất lịch nhưng vẫn ở phòng là sai. Áp dụng DHP_89; phải chấm cả việc bị đẩy ra, không chỉ mất dòng/lịch.

### D-67 · Phạm vi nhìn thấy kết luận (2026-10-20)
- **Chốt:** QA xác nhận trong hội thoại và yêu cầu sửa testcase, chạy tiếp.
- Chủ trì và Thư ký nhìn thấy tất cả kết luận của phiên họp. Thành phần tham gia của phiên họp nhìn thấy kết luận của phiên họp. Thành phần tham gia của nội dung nhìn thấy kết luận của nội dung mà họ tham gia. Đóng QA50 #37 về khả năng xem; quyền sửa/xóa kết luận của người khác tiếp tục theo D-36 R-35: Chủ trì và Thư ký được sửa/xóa mọi kết luận; D-67 chỉ bổ sung phạm vi xem, không mở lại Q-HKG-208.

### D-68 · Tự động duyệt điều khiển ô người duyệt tài liệu (2026-10-20)
- **Chốt:** QA xác nhận trong hội thoại và yêu cầu sửa testcase, chạy tiếp.
- Tắt Tự động duyệt thì ô Người duyệt tài liệu được enable. Truy vết TLC_73/TLC_74; phải phân biệt với ô Cá nhân/Đơn vị/Nhóm truy cập tài liệu ở TLC_68. Không tự coi hai control là một.


### D-69 · QA chốt nhóm xác nhận còn lại của QA50 (2026-10-20)
- **Chốt:** QA trả lời danh sách 11 mục trong hội thoại ngày 20/10/2026.
- PH_101: popup chọn sơ đồ chỉ hiển thị ảnh, không hiển thị PDF/DOCX.
- PH_98: chỉ cần chọn ảnh qua hộp file, không bắt buộc kéo thả JPG. FAIL do không hỗ trợ drop không phải bug.
- LPH_72: chặn Tab/xuống dòng trong tên loại phiên họp; không chấp nhận lưu nguyên ký tự điều khiển.
- LPH_91: QA giao chọn hành vi radio thông thường. Áp dụng một lựa chọn mỗi nhóm; click radio đã chọn giữ chọn; click radio khác chuyển lựa chọn. Ctrl+click không tạo đa lựa chọn. Nguồn: https://www.w3.org/WAI/ARIA/apg/patterns/radio/ . Đối chứng code run-w1-p3-lph.js:566–572 cho thấy đây là ant-select chọn đơn, Ctrl+click vào Không hoạt động rồi lại assert Hoạt động; đây là Automation Issue, không log. Quy tắc một lựa chọn áp dụng tương tự; không gọi dropdown thực tế là radio.
- KL_50/KL_53: bộ lọc Nội dung phải lọc danh sách kết luận theo nội dung của phiên họp; từ khóa kết hợp với nội dung. Phải phân biệt bộ lọc danh sách với dropdown Nội dung cạnh ô nhập để tạo kết luận; ảnh cũ thao tác control cạnh ô nhập nên chưa đủ log lỗi lọc.
- TCH_13: đối chiếu quyền được tích cấp thực tế cho tài khoản/role Thư ký đối với Khách mời, Lịch họp đơn vị, Mẫu phiếu; không mặc định cấm menu theo tên vai trò. Đây là đầu việc kiểm cấu hình.
- LH_34: QA không thấy +n more, cần xác định điều kiện xuất hiện. LH_45 được làm rõ tại D-71, khác popup +n more.
- LH_46: QA kiểm tay không thấy mất sự kiện; không log từ FAIL cũ, không tự đổi lịch sử thành PASS.
- GME_66: không cần đổi tên trong File chờ xác nhận. Sau upload, dùng icon bút tại tiêu đề giấy mời vừa thêm để đổi tên trước khi Lưu phiên. Không dùng FAIL thiếu đổi tên ở hộp chờ để log.
- TSP_70/Q-HKG-272: đã được QA chốt bổ sung tại D-70, không còn chờ.
- Nguồn đối soát: results/qa-followup-confirm-20261020/REPORT.md.


### D-70 · Chặn giờ bắt đầu đã qua trong hôm nay (2026-10-20)
- **Chốt:** QA trả lời #11 «chặn, log bug đi». Đóng Q-HKG-272.
- Khi tạo phiên, ngày bắt đầu là hôm nay nhưng giờ bắt đầu đã qua thì phải chặn Lưu, không tạo bản ghi. Đây là nhánh bổ sung ngoài cấm ngày trước hôm nay tại D-33 R-22.
- Ảnh hưởng HKG_TSP_70; dữ liệu nguồn ngày 19/10/2026 có 00:01, lưu được 1 bản ghi. QA xác nhận log riêng nhánh giờ cùng ngày; ticket #8337 trước đó chỉ ghi nhánh ngày quá khứ. Giữ nguyên kết quả BLOCKED lịch sử, lập hồ sơ phân loại mới theo quyết định này.

### D-71 · Bấm X ở chi tiết phiên mở xác nhận rời phiên (2026-10-20)
- **Chốt:** QA mô tả khi xem chi tiết phiên họp và click X, hệ thống hiện popup xác nhận rời phiên họp.
- Áp dụng đối chiếu HKG_LH_45: không đòi màn chi tiết đóng ngay trước khi xử lý popup xác nhận. Runner run-w7-lh2.js:195–197 chỉ bấm X rồi đếm popup còn lại, chưa xử lý xác nhận; FAIL đó không đủ chứng minh lỗi sản phẩm.
- Không đồng nhất popup này với +n more của LH_34. Chưa suy diễn Esc/click ngoài phải giống X; các nhánh đó cần đối chứng nếu chạy lại. Không tự đổi lịch sử thành PASS hoặc sửa testcase khi chưa được duyệt thay đổi testcase.


### D-72 · Mỗi phiên tối đa một Chủ trì và một Thư ký (2026-10-20)
- **Chốt (lịch sử 20/10/2026):** QA trả lời «chỉ có 1 chủ trì và 1 thư kí» cho câu hỏi số lượng tối đa, đồng thời yêu cầu cập nhật toàn bộ hồ sơ và Excel.
- **Còn hiệu lực:** mỗi phiên **một Chủ trì** (tối đa 1). Giữ D-64: Chủ trì và Thư ký khác người; Thư ký không bắt buộc.
- **Đã thay (25/11/2026):** vế «tối đa một Thư ký» → xem **D-104** (được chọn nhiều). Case `HKG_TSP_82` vẫn theo D-72; `HKG_TSP_88` theo D-104.
- Đóng nốt vế số lượng Chủ trì của Q-HKG-88. Rà soát lệch hồ sơ: D-67 chỉ chốt phần xem; quyền Chủ trì/Thư ký sửa/xóa mọi kết luận đã có ở D-36 R-35, không hỏi lại Q-HKG-208.


**Đối chứng QA578 phân biệt ngữ cảnh D-71:** màn chờ chưa vào phòng: X đóng chi tiết; trong modal phòng đã tham gia: X mở xác nhận Rời phiên họp, Hủy ở lại, Xác nhận rời phòng. Đây là quan sát đã có bằng chứng ở results/recheck-qa578-2026-10-20T08-57-20/; không suy hành vi ở hai ngữ cảnh là một.


### D-73 · Thời điểm báo lỗi thiếu trường — QA 20/10/2026
- QA xác nhận trong yêu cầu kiểm lỗi phiếu: chỉ báo lỗi thiếu trường khi user thực sự Lưu/Hoàn thành; không báo trống ngay khi đang đổi lựa chọn trên form chưa submit.
- Áp dụng kiểm tra gia tăng nhóm validation sớm; không chốt nguyên văn thông báo, ngưỡng số hoặc thay đổi điều kiện bắt buộc.
- Bằng chứng: results/early-validation-1792489669397 và results/early-validation-1792489948743. Chưa bổ sung testcase do chờ duyệt phạm vi K-05; chưa tạo ADO do chờ xác nhận iteration.


### D-74 · QA chốt hai hành vi chủ đề — 21/10/2026
- QA xác nhận #7/HKG_TLC_16: được xóa chủ đề đang có tài liệu, không log việc xóa được là bug. Thay riêng vế chặn xóa chủ đề có tài liệu của D-33 R-23; không mở rộng sang đối tượng tham chiếu khác của R-7.
- QA xác nhận #1/HKG_TLC_06: chuyển tab vẫn giữ chủ đề/tài liệu chưa lưu là đúng; đóng form và xác nhận bỏ thay đổi rồi mở lại mà dữ liệu chưa lưu vẫn còn mới là lỗi. Chưa chạy nhánh đóng/bỏ thay đổi trong lượt ba case này.
- Không sửa testcase hoặc đổi verdict lịch sử TLC_16/TLC_06; dùng quyết định này khi đối chiếu các lượt sau.


### D-75 · Khôi phục tài khoản trên authserver sau đổi domain — 22/10/2026
- User chỉ dẫn: vào https://authserver-qctech.ddns.net/?tenant=imeeting, chọn đơn vị Họp thông minh, đăng nhập admin để tạo tài khoản. Credential lấy từ account.md, không ghi vào hồ sơ.
- Đã thực hiện và xác minh 10/10 alias vai trò đăng nhập https://imeeting.ddns.net/admin; currentUser.isAuthenticated=true, đúng role hệ thống. Tạo user chỉ ở API quản trị ứng dụng không thay thế bước tạo người dùng ở authserver. Không chốt đây là lỗi SSO.
- Bằng chứng: results/AUTH-RESTORE-20261022.md và hai nguồn RESULT.json được dẫn trong báo cáo. Quyền vai trò trong phiên vẫn theo D-22.


### D-76 · Phiên test có admin_A trong thành phần — 22/10/2026
- User yêu cầu khi tạo phiên họp phải add cả admin. Phiên tạo mới phục vụ đợt 247 case phải thêm admin_A ở vai thành phần tham dự, giữ nguyên Chủ trì/Thư ký và các vai testcase cần. Không suy admin là Chủ trì.
- Áp dụng seed API w3-lib và form UI run-w2-lib; không sửa expected hoặc verdict testcase.


### D-77 · Tạm quay về domain cũ, tenant imeeting — 22/10/2026
- QA chỉ định tiếp tục kiểm thử tại https://hopkhonggiay.ddns.net/, chọn Người thuê → Chuyển đổi → imeeting. Đối chiếu origin và currentTenant.name trước thực thi; D-76 vẫn áp dụng. Không nhập kết quả đã INVALIDATED của lượt trước.

### D-78 · Tài liệu phiên theo nhóm, bỏ case chủ đề — 23/10/2026
- QA chốt theo `docs/HKG_doc/14. Họp không giấy/nghiep-vu-tai-lieu-phien-hop-update22_10_26.md`: cây tài liệu là Phiên hoặc Nội dung → Nhóm → File. Case đang viết theo chủ đề, hạn truy cập, công khai, chuẩn bị sau công bố hoặc đồng bộ chủ đề thì xóa khỏi catalog, kể cả case đã có kết quả. Case không dính các mục đó giữ nguyên chữ và kết quả.
- ID đã xóa không dùng lại. Case thay thế đánh số mới.
- Tên nhóm lấy mốc 256 của tên chủ đề (D-52): toàn khoảng trắng bị chặn, cắt khoảng trắng đầu cuối, đúng 256 thì lưu, 257 thì không lưu. Không đặt mốc khác.
- D-68 giữ: tắt «Tự động duyệt» thì ô người duyệt sửa được; bật thì ô khóa. Áp trên «Người duyệt tài liệu chung» của phiên, không còn ô người duyệt của chủ đề.
- D-61 (không có tên chủ đề mặc định) không còn đối tượng. Nhóm gốc mặc định tên «Tài liệu chung», đổi tên được, không xóa được. D-74 là xóa chủ đề có tài liệu; nhóm người tạo thì xóa kèm file sau xác nhận, file không về nhóm gốc.
- Cùng ngày, QA yêu cầu bổ sung nốt rule của bản 22/10 vào case mới: tự động duyệt theo nội dung, thư ký tải lên, người duyệt và người chuẩn bị của nội dung, người duyệt chung, đồng bộ thành phần nội dung, Từ chối, Hủy gửi, tải khi Chờ duyệt và Đang họp, thông báo sau công bố, tìm nhóm, tải zip, xóa nhóm thì file gốc kho cá nhân về chưa gửi. Không thấy công tắc đồng bộ thành phần thì Blocked theo Q-HKG-154. Không có bản mobile thì case mobile Blocked.
- Cùng ngày, QA yêu cầu bổ sung tiếp 19 chỗ còn thiếu của ma trận và màn hình: đồng bộ mặc định của nhóm mới, nhóm ở cấp nội dung, trùng tên khác phạm vi, ban điều hành khi tắt đồng bộ, người truy cập, người chuẩn bị không duyệt, đơn vị chuẩn bị, người ngoài phiên, xem trên thông tin và tham dự, cây Quản trị, thư viện cá nhân, đổi tên file, gửi duyệt lúc nháp và đang họp. Người ngoài phiên dùng `nguoi_uy_quyen`, không gán vào phiên. Đơn vị chuẩn bị Blocked khi chưa có gán D-26.

### D-79 · Sáu nguyên tắc lưới, tìm kiếm và modal — 26/10/2026
- **Chốt:** QA, 26/10/2026. Áp mọi màn. Lệch nguyên tắc là bug. Đo được và khớp thì không đưa lại danh sách hỏi.
- **Bố cục:** số đo hiện có (chiều cao nút, thẳng hàng) được chấp nhận, không đòi ngưỡng pixel. HKG_LPH_02 không phải bug.
- **Chọn tất cả:** tick mọi dòng trên mọi trang. Trang sau không được tick là bug. Thay câu «Tất cả chỉ áp trang hiện tại» của D-31 R-3. Khớp D-41. Bổ sung HKG_LPH_23, HKG_PH_20, HKG_KM_15 vào L-82.
- **Chuyển trang:** phải giữ check. Bỏ check khi chuyển trang là bug. Thay câu «chuyển trang không giữ check» của D-31 R-3. HKG_LPH_24, HKG_PH_21, HKG_KM_16 giữ check, không phải bug.
- **Làm mới:** phải bỏ check. Không bỏ là bug. Giữ vế Làm mới của D-31 R-3. Bổ sung HKG_LPH_27 vào L-76.
- **Tìm kiếm:** không phân biệt HOA/thường và không phân biệt dấu. Có kết quả đúng là Pass. Gõ không dấu mà không hiện bản ghi có dấu là bug. Khớp D-41. HKG_LPH_33, HKG_PH_38, HKG_KM_34 đúng. HKG_LPH_96 lệch, bổ sung vào L-54.
- **Ô tìm 500 ký tự:** giữ đủ, không lỗi là Pass. Không đặt ngưỡng mới. HKG_LPH_41, HKG_PH_36, HKG_KM_33, HKG_DSP_50.
- **Trùng tên khác dấu:** không được coi là trùng. Chặn `Hop` vì đã có `Họp` là bug. Lưu được cả hai là đúng. HKG_LPH_77 đúng.
- **Bấm ra ngoài modal đang nhập:** chưa nhập thì đóng; đã nhập thì hiện popup xác nhận. Không theo là bug. Bổ sung HKG_LPH_114, HKG_KM_120, HKG_TSP_17 vào L-77. Popup xóa không thuộc nguyên tắc này.

### D-80 · Khoảng trắng, chủ trì một người, thành phần và quyền màn danh mục — 26/10/2026
- **Chốt:** QA, 26/10/2026.
- **Toàn khoảng trắng:** trường chỉ gồm khoảng trắng phải báo lỗi và không cho lưu. Không báo lỗi mà vẫn lưu là bug. Khoảng trắng không gãy của HKG_TSP_41 đã bị chặn, đúng. Ký tự rộng bằng 0 vẫn lưu được, ghi L-84 #8466. HKG_LPH_80 nối các ký tự đó sau một tên thật, không phải trường toàn khoảng trắng.
- **Telex:** bỏ mọi case gõ Telex khỏi danh sách hỏi. Không chấm, không log.
- **Chủ trì mặc định:** chỉ 1 người. Chọn được người thứ hai là bug. Chọn 1 xong thì đóng danh sách. HKG_LPH_101 chọn được 2 và toast thành công, ghi L-83 #8465. Chưa có phép đo riêng cho việc danh sách không đóng sau khi chọn 1.
- **Người tham gia:** được nhiều người, gồm cả cá nhân và đơn vị. HKG_LPH_103 đã đo: có «Sở Tài chính», mở lại thấy cả cá nhân và đơn vị. Pass. Lượt trước ghi «chưa có kết quả» vì sổ trạng thái không chép actual; RESULT.json có.
- **Bỏ hết thẻ một ô:** HKG_LPH_107 QA manual Pass.
- **Trùng vai:** chọn Chủ trì là A thì dropdown Thư ký không còn A. HKG_LPH_109 đo đúng điều đó, Pass. Không chạy case Chủ trì A và Thư ký A.
- **Hai tab cùng sửa một loại:** HKG_LPH_129 Pass.
- **Đóng popup Sửa loại phiên họp** trên màn danh sách: QA manual thấy nút X và đóng được, Pass. HKG_LPH_132 là popup xóa, không lấy làm bug.
- **Quyền mở Loại phiên họp:** `thanh_vien` bị chuyển `/auth/unauthorized`, chữ «Không đủ quyền truy cập», không có lưới và không có Thêm mới (HKG_LPH_143). `quan_ly` mở được màn, thấy Thêm mới, Sửa, Xóa (HKG_LPH_144; HKG_PQ_06 dòng=10, nút Thêm=1). Không có tài khoản «chỉ xem», nên HKG_LPH_149 chưa chạy được. Cùng kiểu chặn với `chu_tri`, `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` ở HKG_PQ_01 đến HKG_PQ_05.

### D-81 · Màn nhỏ, trình duyệt, mã phòng, kéo thả và nút X — 26/10/2026
- **Chốt:** QA, 26/10/2026.
- **Màn nhỏ:** HKG_LPH_151 giữ R-15, chỉ ghi nhận, không chấm lỗi. QA không phải làm thêm. 768 và 375 vẫn có nút Thêm mới và mở được form; bộ đếm dòng lưới = 0.
- **Trình duyệt:** QA yêu cầu tự mở và chạy. 26/10/2026, admin_A, https://hopkhonggiay.ddns.net/admin/meetings/types, tenant imeeting. Chrome 155, Edge 156, Firefox 153 đều vào đúng danh sách, 6 dòng, có nút Thêm mới. Mỗi trình duyệt tạo một loại `QA-AUTOTEST`, toast «Thêm mới loại phiên họp thành công», tìm lại còn 1, xóa xong đọc lại còn 0. Self-test dụng cụ đo 29/29. Ảnh trong `results/browser-lph-20261026/`.
- **Nhãn ô Tên:** bấm nhãn «Tên loại phiên họp» trong form Thêm thì focus vào ô `name`, nhãn gắn `for="name"`. Viền ô nhìn thấy màu xanh. Không chạy Lighthouse, không chấm điểm vì R-15 không chấm WCAG.
- **Thứ tự phòng mới:** HKG_PH_09 Pass. Phòng mới đứng đầu trang 1.
- **Nút trang:** HKG_PH_10 Pass. Một trang thì không có trang cuối riêng.
- **Kinh độ, vĩ độ:** bỏ mọi case này khỏi danh sách hỏi. Không chấm, không log.
- **Kéo thả sơ đồ:** HKG_PH_98 Pass theo D-69. Thả JPG không hiện xem trước không phải bug, vì chỉ cần chọn file.
- **Nút X:** chỉ popup sửa (và form thêm cùng loại) có nút X. Popup xóa không có X là đúng, áp Phòng họp, Phiên họp và các màn danh mục. HKG_LPH_132, HKG_PH_134, HKG_KM_134 khớp, Pass. Form Thêm loại phiên họp mở ngày 26/10/2026 có nút X.

### D-82 · Chủ trì thay người, sơ đồ, khách mời — 26/10/2026
- **Chủ trì:** chọn người thứ hai thì thay người đang chọn, không hiện hai thẻ. HKG_LPH_101 không phải bug. Đóng #8465. Sửa kết luận bug của D-80 cho case này.
- **HKG_PH_145:** đã tạo SVG 47.185.838 byte và tải vào Thư viện cá nhân ngày 26/10/2026. Hộp tải hiện «45.0 MB» và chữ đỏ «Loại tệp không được phép». File không vào thư mục. QA yêu cầu log, L-87 #8471 Priority 3, file SVG đã đính kèm.
- **SĐT:** dấu `+` ở đầu hợp lệ, ví dụ Việt Nam `+84`. HKG_KM_64 nhập `+84912345678` thì báo «Chỉ được nhập số», không lưu. L-86 #8470 Priority 3.
- **HKG_PH_150:** bỏ bước kéo thư mục. Phần kéo ảnh Pass. Đã sửa câu chữ trong `tc-data/phat-sinh-r1.js` và `testcase_HKG.xlsx`.
- **Tìm kiếm nâng cao:** HKG_KM_42 Pass. Đóng panel rồi mở lại vẫn còn «Sở» là đúng. Giữ câu của D-31 R-2. QA nói nhầm fail lúc 11:41, sửa lại lúc 11:52. Đóng #8467. Xóa L-85.
- **Pass:** HKG_KM_55 họ tên toàn số vẫn lưu. HKG_KM_89 email biên và email trùng. HKG_KM_106 đơn vị và chức vụ 128 ký tự. HKG_KM_117 và HKG_KM_118 QA manual Pass.
- **HKG_KM_115 Pass.** JPG khoảng 5,2MB và PNG 1×1 đều hiện xem trước, không báo lỗi.

### D-83 · SĐT mã vùng và sơ đồ SVG lớn — 26/10/2026
- QA chốt 26/10/2026: số điện thoại được bắt đầu bằng dấu `+` rồi mã vùng. `+84` là hợp lệ. Không báo «Chỉ được nhập số» cho dấu `+` ở đầu. HKG_KM_64 lệch, L-86 #8470.

### D-84 · Khách mời theo quyền, thứ tự danh sách phiên, lọc ngày — 26/10/2026
- **Pass:** HKG_KM_128. `thanh_vien` và `quan_ly` mở thẳng Khách mời đều vào `/auth/unauthorized`, lưới 0 dòng, không có Thêm mới.
- **Pass:** HKG_DSP_13 phiên vừa tạo đứng đầu trang 1. HKG_DSP_14 bấm 6 tiêu đề cột không đổi thứ tự dòng. HKG_DSP_15 lọc 11 phiên thì nhãn «1-10 / 11», trang 1 có 10 dòng.
- **Lọc ngày:** chỉ chọn Thời gian bắt đầu, hoặc chỉ chọn Thời gian kết thúc, thì danh sách chưa lọc theo ngày. Chọn cả hai ô cùng lúc thì ra đúng. QA thử tay 26/10/2026. HKG_DSP_64 và HKG_DSP_65 là bug, L-88 #8472 Priority 3.
- **Pass:** HKG_DSP_66 ngày lọc lệch nhau không báo lỗi. HKG_DSP_68 ô lọc chặn luôn ngày không tồn tại. HKG_DSP_69 QA manual Pass.
- **HKG_DSP_80 Pass.** QA xác nhận 26/10/2026: `thanh_vien` là thành phần phiên Công bố thì thấy phiên đó trên Danh sách phiên họp. Vế «thanh_vien 0 dòng ở danh sách» của D-32 không còn áp cho case này. `ho_tro` giữ nguyên D-32.
- **HKG_TSP_22 Pass.** Gõ «thuong ky» và «THƯỜNG KỲ» đều ra «Thường kỳ». Khớp nguyên tắc tìm không phân biệt dấu và hoa thường.
- **HKG_TSP_16** đóng form Thêm phiên đã nhập mà không hỏi xác nhận. Gắn thêm vào L-77 #8443, không tạo ticket mới.

### D-85 · Nút Xóa, đăng xuất tab, dấu sao Loại phiên, trùng phòng — 26/10/2026
- **Pass:** HKG_DSP_83. `quan_ly`, `chu_tri`, `thu_ky`, `thanh_vien` không có nút Xóa trên thanh công cụ danh sách phiên.
- **Pass:** HKG_DSP_87. Đăng xuất ở tab khác thì tab còn lại cũng hết phiên, nên không còn nút Đăng xuất.
- **Pass:** HKG_TSP_14. F5 khi đang thêm phiên thì form vẫn còn, không tạo phiên.
- **Pass:** HKG_TSP_38. Tiêu đề có emoji lưu được và mở lại vẫn còn emoji.
- **HKG_TSP_23:** dấu X cuối ô Loại phiên họp xóa được lựa chọn. Loại phiên họp là bắt buộc nhưng nhãn không có dấu *. L-89 #8475 Priority 3.
- **Pass:** HKG_TSP_49. Dấu X cuối ô Địa điểm xóa được lựa chọn. QA manual.
- **HKG_TSP_51:** hai phiên cùng phòng 202, cùng 09:00–11:00 ngày mai, cả hai lưu thành công, không cảnh báo. Lệch D-33 R-28. L-90 #8476 Priority 3.
- **Pass:** HKG_TSP_05. QA 26/10/2026 lấy expected theo UI hiện tại. Form Thêm phiên chỉ có «Cấu hình nâng cao» là thanh gập. Phòng, thời gian và thành phần luôn hiện. Đã sửa câu chữ trong `tc-data/tsp.js` và `testcase_HKG.xlsx`.
- **Pass:** HKG_TSP_09. Lưu đủ vai và hai nội dung, mở lại còn dữ liệu. Không có công tắc «Chuẩn bị tài liệu sau khi công bố» trên form hiện tại. Giờ nội dung nằm trong khung giờ phiên.
- **Pass:** HKG_TSP_39. Dán tiêu đề hai dòng thì lưu thành một dòng, xuống dòng thành khoảng trắng.
- **Pass:** HKG_TSP_120. Nội dung nằm ngoài khung giờ phiên thì toast «Vui lòng kiểm tra thông tin của nội dung số 1», không tạo phiên. Khớp cách form chặn ở HKG_TSP_09.

### D-86 · Timeline phòng, giờ mặc định, hai tab và quyền vòng đời — 26/10/2026
- **Pass:** HKG_TSP_52. Dropdown Địa điểm giữ như hiện tại, không cần timeline.
- **Pass:** HKG_TSP_53. Ngày giờ mặc định hiển thị thời điểm hiện tại, kết thúc sau 4 giờ.
- **Đổi thời gian bắt đầu:** ngày và giờ kết thúc giữ nguyên. Nếu ngày hoặc giờ bắt đầu sau ngày hoặc giờ kết thúc thì báo lỗi tại ô kết thúc. HKG_TSP_76 tự đổi ngày kết thúc theo ngày bắt đầu. HKG_TSP_137 đổi bắt đầu 09:00 thành 10:00 thì kết thúc từ 11:00 thành 12:00. L-91 #8479 Priority 3.
- **Pass:** HKG_TSP_93. Chọn một đơn vị ở Người tham gia, mở lại ô còn placeholder «Chọn Người tham gia».
- **Một người một vai:** một người không giữ hai vị trí cùng lúc. HKG_TSP_101 lượt đo chọn hai người khác nhau ở Thư ký và Người hỗ trợ.
- **Hai tab:** tab lưu sau trên cùng một phiên phải báo bản ghi đã có cập nhật và yêu cầu tải lại. HKG_TSP_142 cả hai tab đều toast thành công, tiêu đề cuối là bản tab 2. L-92 #8480 Priority 3.
- **Hủy phiên:** thiếu lý do phải báo lỗi. HKG_VDP_30 hộp có nhãn «Lý do hủy *», không có câu báo lỗi, toast rỗng, phiên vẫn Công bố. L-93 #8481 Priority 3.
- **Pass:** HKG_VDP_32. `quan_ly` được hủy phiên Công bố.
- **Pass:** HKG_VDP_35. Bản nháp và Chờ duyệt không cần nút Hủy phiên họp.
- **Pass:** HKG_VDP_63. Xóa phiên là xóa hẳn. Lưới 0 dòng, toast «Xóa thành công!», đọc lại không còn tiêu đề.
- **Xóa của `quan_ly`:** HKG_VDP_66 bấm Xóa, toast rỗng, phiên vẫn còn. L-94 #8482 Priority 3.
- **Pass:** HKG_VDP_72. `quan_ly` mở Bản nháp có Lưu, Gửi Duyệt, Đóng.
- **Pass:** HKG_VDP_73. `chu_tri` mở Sửa đúng như đã đo: Bản nháp có Lưu, Gửi Duyệt, Đóng; Chờ duyệt có Lưu, Công bố, Từ chối, Đóng; Công bố có Lưu, Hủy phiên họp, Đóng.
- **Pass:** HKG_VDP_04. Xóa tiêu đề rồi Gửi Duyệt thì toast «Tiêu đề không được để trống», phiên vẫn Bản nháp. 26/10/2026, `admin_A`, https://hopkhonggiay.ddns.net, commit `32ffb85`.
- **Pass:** HKG_VDP_22. Đổi thời gian phiên Công bố, form còn «Gửi Duyệt» thay cho «Lưu». Gửi duyệt thành công, trạng thái Chờ duyệt. Khớp R-28.
- **Pass:** HKG_VDP_23. Đổi địa điểm sang Phòng họp Ban Thường vụ (Phòng 101), Gửi duyệt thành công, trạng thái Chờ duyệt. Khớp R-28.
- **Khách mời và nội dung trên phiên Công bố.** QA 26/10/2026 thu hẹp R-28: thêm khách mời thì phải duyệt lại. Thêm nội dung, giữ nguyên giờ phiên và địa điểm, thì không duyệt lại.
- **Pass:** HKG_VDP_24. Thêm khách, form không còn «Lưu». Bấm «Gửi Duyệt» thì «Gửi duyệt phiên họp thành công», trạng thái Chờ duyệt.
- **HKG_VDP_25 lệch.** Thêm nội dung trong khung giờ phiên. Form không còn «Lưu». Bấm «Gửi Duyệt» thì sang Chờ duyệt. Quy tắc vừa chốt: vẫn Công bố. L-99 #8489 Priority 3.
- **HKG_VDP_26:** phiên Công bố đã có hai nội dung. Xóa nội dung thứ hai rồi Gửi Duyệt thì báo kiểm tra cả hai nội dung, phiên vẫn Công bố. Chưa đo xong bước xóa.

### D-87 · Màn chờ và ủy quyền — 26/10/2026
- **Pass:** HKG_MC_12. Người duyệt tài liệu được mời vẫn có Xác nhận tham gia, Ủy quyền thay mặt, Báo vắng.
- **Pass:** HKG_MC_33. Xác nhận tham gia không cần hộp thoại hỏi lại và không cần toast.
- **Pass:** HKG_MC_34. Sau xác nhận, lịch cá nhân chuyển sang trạng thái tham gia.
- **Pass:** HKG_MC_35. Phiên Đang diễn ra vẫn xác nhận được và vào phòng được.
- **HKG_MC_42 lệch.** Lý do vắng 5.000 ký tự lưu được, không báo giới hạn. Sửa theo D-90: phải toast giới hạn hoặc chặn nhập quá dài. Cùng L-102 #8496.
- **Pass:** HKG_MC_44. Lý do vắng có emoji lưu được và còn hiện trên màn.
- **Báo vắng khi đã ủy quyền:** trạng thái thành Vắng mặt và ủy quyền bị hủy. HKG_MC_53 đo đúng điều đó. Pass.
- **Thông báo vắng:** chuông của người tạo phiên và của quản lý lịch đơn vị phải có lý do vắng. HKG_MC_56 và HKG_MC_100 không có. L-95 #8485 Priority 3.
- **Pass:** HKG_MC_57. Sau Báo vắng, lịch cá nhân chuyển sang trạng thái vắng mặt.
- **Pass:** HKG_MC_69. Lọc Thư ký rồi Hỗ trợ thì chỉ giữ Hỗ trợ.
- **Lọc Khách mời:** phiên không có khách thì danh sách trống. HKG_MC_70 ô lọc không có lựa chọn «Khách mời». L-98 #8488 Priority 3.
- **Pass:** HKG_MC_78. Tìm «Phòng Công nghệ thông tin» chỉ còn dòng đơn vị. QA chốt đúng vì phiên không có người của đơn vị đó cần hiện.
- **Pass:** HKG_MC_88. Thành phần nội dung ND1 hiện Chủ trì, Thư ký, Thành viên, Hỗ trợ.
- **Pass:** HKG_MC_89. Mục Thành phần tham dự có tìm theo tên và lọc theo vai trò. QA thấy trên màn.
- **Pass:** HKG_MC_101. Đã Báo vắng thì còn Xác nhận tham gia và Ủy quyền. Báo lại không đổi được lý do cũ.
- **Tìm phòng ban:** gõ tên phòng ban phải ra đơn vị. HKG_UQ_16 gõ «Phòng Công nghệ thông tin» không ra. L-96 #8486 Priority 3.
- **Lưu ủy quyền chưa chọn người:** phải có toast và ngăn kéo vẫn mở. HKG_UQ_21 không toast và ngăn kéo đóng, server còn 0. L-97 #8487 Priority 3.
- **Một người nhận một lúc:** ủy quyền cá nhân chỉ chọn được 1 người mỗi lần. HKG_UQ_22 chọn được 1, sau Lưu còn 1 ủy quyền. Pass.
- **Pass:** HKG_UQ_25. Sau Lưu, người ủy quyền vẫn «Chưa phản hồi», có tên người thay mặt, và có Xác nhận tham gia, Chỉnh sửa người thay mặt, Báo vắng.

### D-88 · Nhắn tin để phase sau; mất mạng được gửi lại — 26/10/2026
- **Chốt:** QA, 26/10/2026, khi xác nhận các case Blocked/Recorded từ dưới sổ trạng thái lên.
- **Chat:** icon «Trò chuyện» và mọi case nhắn tin chưa làm, để phase sau. Không chạy trong đợt này. Thiếu panel không phải Failed. Hỗ trợ không nằm trong câu này. Áp các case có vế nhắn tin, gồm HKG_NTH_01, HKG_NTH_03 đến HKG_NTH_43, HKG_NTH_54, HKG_NTH_56, HKG_NTH_57, HKG_NTH_59, HKG_NTH_60, HKG_NTH_63 và vế nhắn tin của case trộn. Câu chặn nằm ở `nth-chung.js`.
- **HKG_NTH_60:** tin chưa gửi được lúc mất mạng thì khi có mạng gửi lại được, miễn không thành hai tin. Đã sửa câu chữ case. Vẫn không chạy cho đến khi có panel.
- **HKG_NTH_53:** QA chưa chốt. Giữ case.
- **HKG_NTH_61:** đúng. Giữ case hỗ trợ.
- **HKG_NTH_62:** bỏ khỏi catalog. Không dùng lại ID.
- **Phân quyền, câu giữ nguyên vì đúng (26/10):** HKG_PQ_17, HKG_PQ_18, HKG_PQ_19, HKG_PQ_23, HKG_PQ_24, HKG_PQ_25, HKG_PQ_26, HKG_PQ_27, HKG_PQ_35, HKG_PQ_57, HKG_PQ_61. HKG_PQ_20 / HKG_PQ_34 / HKG_PQ_21 / HKG_PQ_22 chốt lại ở D-91.

### D-89 · Nhãn phiên, hai tab, ủy quyền và phòng họp — 26/10/2026
- **Pass:** HKG_VDP_74. Các nút đã đọc đều có dấu. Cách viết hoa không thống nhất không phải lỗi.
- **Hai tab:** tab 1 đã thay đổi thì tab 2, khi bấm một thao tác làm đổi bản ghi, phải hiện yêu cầu tải lại. Áp mọi case hai tab, gồm Công bố và Từ chối. Mở rộng câu «Hai tab» của D-86. Đóng hướng «chỉ ghi nhận» của Q-HKG-81 cho nhóm này.
- **HKG_VDP_75 lệch.** Tab Công bố toast «Công bố phiên họp thành công», tab Từ chối toast «Từ chối phiên họp thành công», dòng cuối «Từ chối», không thấy câu tải lại. Cùng L-92 #8480. Đã cập nhật ticket và đính ảnh VDP_75 ngày 27/10/2026.
- **HKG_VDP_82:** để chạy lại sau. Lượt cũ bấm nút quá 30 giây, chưa đo.
- **Pass:** HKG_UQ_79. Không được ủy quyền cho đơn vị cũng đã được mời. Lượt đo «Đã ủy quyền» vẫn 0, dòng «Phòng Công nghệ thông tin · Đã được mời tham dự». Thu hẹp R-30: câu «cá nhân ủy quyền cho đơn vị cũng được mời: hợp lệ» không còn áp cho case này.
- **Ủy quyền còn lại tự hủy:** nhận ủy quyền từ cả cá nhân và đơn vị trong cùng phiên, Đồng ý một cái thì cái còn lại tự hủy. HKG_UQ_81 đúng quy tắc này. Lượt đo lịch 0 sự kiện và ủy quyền còn 0, chưa dựng được hai ủy quyền.
- **Tự kết thúc (D-89, đã thay bởi D-123 / D-124 ngày 24/12/2026):** nội dung hết giờ **không** tự kết thúc; nội dung được kéo dài ngoài dự tính; chỉ cần cảnh báo. Câu cũ «phiên và nội dung phải tự kết thúc» không còn dùng để chấm nội dung. QA đánh **Done** phần này ngày 24/12/2026. L-101 #8495 không còn lấy «nội dung không tự kết thúc» làm lỗi.

### D-90 · Ủy quyền, nút màn chờ và giới hạn ký tự — 27/10/2026
- **Chốt:** QA, 27/10/2026, lượt confirm 20 case sau HKG_UQ_25.
- **Giới hạn ký tự:** ô lý do dài phải có toast giới hạn, hoặc chặn không cho nhập quá độ dài. Không cắt im lặng, không lưu dài vô hạn. HKG_UQ_38 chữ trên màn 213 sau khi nhập 5.000. HKG_DHP_58 lưu chuỗi dài trong phòng. HKG_MC_42 cũng lưu 5.000 không báo. L-102 #8496 Priority 3. Thay câu «thấy đúng 5.000» ở D-89 cho các ô lý do này. Áp các case lý do / chuỗi dài cùng kiểu, không hỏi lại từng màn.
- **HKG_UQ_42 lệch.** Sau Từ chối vẫn còn nút Đồng ý ủy quyền. L-103 #8497 Priority 3.
- **Sau Đồng ý và đã Tham gia:** không còn «Từ chối ủy quyền» và không còn «Tham gia phiên họp». HKG_UQ_44 còn cả hai. Cùng L-09 #8316, không tạo ticket mới.
- **Pass:** HKG_UQ_45. Người đã Đồng ý không có nút ủy quyền tiếp.
- **HKG_UQ_48 lệch.** Sau khi người nhận đã Đồng ý vẫn xóa được ủy quyền, không toast, người ủy quyền vẫn Tham gia. L-104 #8498 Priority 3.
- **Pass:** HKG_UQ_54. Danh sách ủy quyền đơn vị 0/0 đúng với phép đo của case.
- **Pass:** HKG_UQ_56. Chưa chọn người thì toast «Vui lòng chọn người tham dự làm đại diện đơn vị», ngăn kéo còn mở.
- **Pass:** HKG_UQ_69. QL lịch hai đơn vị, phiên chỉ mời một đơn vị thì lịch đơn vị có 1 sự kiện.
- **Pass:** HKG_UQ_70. Vừa mời cá nhân vừa mời đơn vị thì thấy cả lịch cá nhân và lịch đơn vị.
- **Thu hồi khi chưa phản hồi:** người ủy quyền được xóa/thu hồi ủy quyền khi phía nhận còn «Chưa phản hồi». HKG_UQ_71 đúng quy tắc này. Lượt đo chưa bấm Xóa. Áp case cùng kiểu, không hỏi lại.
- **Pass:** HKG_UQ_79. Đúng như đã đo.
- **Người đã được mời:** không hiện trong danh sách để người khác ủy quyền. HKG_UQ_83 / đối chứng HKG_UQ_22 vẫn hiện kèm nhãn «Đã được mời tham dự». L-105 #8499 Priority 3. Áp list ủy quyền cá nhân cùng kiểu.
- **Đã Xác nhận tham gia:** chỉ còn «Tham gia phiên họp». Không còn Ủy quyền thay mặt và Báo vắng. HKG_UQ_84 còn cả ba. L-106 #8500 Priority 3. Sửa Pass cũ của D-89. Áp màn chờ cùng kiểu.
- **Pass:** HKG_DHP_03. Đã Báo vắng thì không vào phòng được, không còn nút Tham gia phiên họp.
- **HKG_DHP_04 lệch.** Có nút Tham gia phiên họp nhưng bị khóa. Kỳ vọng bấm được và báo phiên chưa bắt đầu. L-107 #8501 Priority 3.
- **HKG_DHP_09:** không cần tooltip. Đóng L-100 #8494. Không phải bug.
- **Pass:** HKG_DHP_14. Panel Diễn biến mở rộng, đóng và mở lại được.
- **Kết thúc phiên:** nội dung lấy kết thúc cùng phiên. HKG_DHP_18 sau Kết thúc phiên, trạng thái hai nội dung `[2, 2]` (cùng mã kết thúc). Pass.
- **Thứ tự nội dung:** phải kết thúc nội dung 1 rồi mới bắt đầu nội dung 2 được. HKG_DHP_27 bấm Bắt đầu ND2 khi ND1 đang diễn ra: ND2 vẫn `0`, ND1 còn `1`, không toast. Không mở được ND2. Pass.

### D-91 · Phân quyền trong phòng và ma trận UpdateSuper — 27/10/2026
- **Chốt:** QA, 27/10/2026, sau lượt `w7-pq-room` và confirm case PQ.
- **HKG_PQ_18:** đúng. Giữ câu case.
- **HKG_PQ_19:** có ô «Nhập nội dung phát biểu…» là đúng (IMPACT §5.1). Câu «gửi rồi chưa thấy dòng» chỉ là quan sát lúc chạy: sau gửi, «Danh sách đăng ký phát biểu» vẫn trống trên ảnh — không phủ nhận ô. Không log bug chỉ vì câu quan sát đó.
- **HKG_PQ_20:** Hỗ trợ mở được panel Ghi chú và Tài liệu trong phòng. MT-TG dòng 15 / 70–74 không tick cột Hỗ trợ → log bug (L-108). Áp cùng kiểu icon Ghi chú / Tài liệu của Hỗ trợ trên màn trong phòng.
- **HKG_PQ_21:** bảng icon đáy đã chép: `chu_tri`/`thu_ky` có `solution` (Điều hành); `thanh_vien`/`ho_tro` có Điểm danh / Báo vắng, không có Điều hành. Đóng `pending/pq21-pq22-chua-chot.md`.
- **HKG_PQ_22:** alias `quan_tri` = Người quản trị cuộc họp. Sheet «Thao tác cho màn quản trị» dòng 15–28 cột Người quản trị cuộc họp đã điền `x` (UpdateSuper làm được các thao tác quản trị liệt kê). Đóng Q-HKG-252 hướng ma trận trống.
- **HKG_PQ_34:** chỉ **chủ trì** được Kết thúc nội dung và Kết thúc điểm danh. `thu_ky` Bắt đầu nội dung được; không có / không dùng được hai nút Kết thúc đó. Đã bỏ `x` cột Thư kí ở MT-TG dòng 57–58. `thu_ky` vẫn Kết thúc phiên họp được (HKG_PQ_35, MT-TG dòng 59). Áp case điều hành cùng kiểu, không hỏi lại từng màn.

### D-92 · Quản trị tài liệu phiên — duyệt, trạng thái, công tắc — 27/10/2026
- **Chốt:** QA, 27/10/2026, confirm case 11–20 sau HKG_DHP_28.
- **HKG_TLC_51:** để check sau. Thẻ người duyệt chung chưa thấy nhãn «chưa tham gia».
- **Phiên Đã hủy / Hoàn thành:** không còn Duyệt / Từ chối tài liệu và không đổi trạng thái thành phần. HKG_QTP_10 phiên Đã hủy vẫn còn Duyệt, Từ chối và bộ đếm Chờ duyệt 1/1. L-109 #8503 Priority 3. Áp panel quản trị cùng kiểu.
- **Duyệt riêng:** duyệt nội dung và duyệt tài liệu là hai thao tác riêng. Duyệt theo nội dung không kéo trạng thái tài liệu thuộc nội dung đó. HKG_QTP_61 lượt đo cả hai file vẫn Chờ duyệt sau thao tác theo nội dung — khớp quy tắc mới. Sửa HKG_QTP_61, HKG_QTP_104.
- **Người duyệt:** được duyệt tất cả tài liệu của phiên, không bị chặn theo chủ đề / nội dung được gán. HKG_QTP_63 đổi kỳ vọng; lượt cũ chưa dựng đủ dữ liệu. Áp phân quyền duyệt tài liệu cùng kiểu.
- **Pass:** HKG_QTP_64. Tài liệu Chờ duyệt: chủ trì thấy; hỗ trợ không thấy.
- **Pass:** HKG_QTP_65. Tài liệu Bị từ chối: hỗ trợ không thấy. Đóng hướng ghi nhận Q-HKG-150.
- **Pass:** HKG_QTP_66. Tài liệu Đã duyệt giới hạn thành viên: đúng hướng đã đo.
- **Pass:** HKG_QTP_67. Hạn truy cập đã qua: người được sửa vẫn thấy hướng đúng; thành phần khác không thấy.
- **Pass:** HKG_QTP_68. Không có trạng thái «Bản nháp» / «Thu hồi» ở panel. Bộ đếm chỉ Đã duyệt · Từ chối · Chờ duyệt. Đóng hướng ghi nhận Q-HKG-151.
- **Công tắc «Chuẩn bị tài liệu sau khi công bố»:** không còn trên UI hiện tại (đã chốt ở D-85 với HKG_TSP_09). HKG_QTP_69 kỳ vọng: form Sửa phiên và tab Tài liệu quản trị đều không có công tắc; còn → Failed. Cùng kiểu: HKG_TSP_105–109, HKG_TLC_94–97, HKG_TLP_58.

### D-93 · Panel tài liệu, đồng bộ ND, ghi chú phòng — 27/10/2026
- **Chốt:** QA, 27/10/2026, confirm 20 case sau HKG_QTP_69.
- **Người chuẩn bị được Sửa / Xóa:** `thanh_vien` (người chuẩn bị) **có** «Chỉnh sửa» và «Xóa» trên tài liệu — kể cả tài liệu do `chu_tri` tải. Đường vào: menu «…» / «Thêm hành động» trên dòng (không bắt buộc nút riêng trên cột). Không có trong «…» → Failed. Thay QTTL_1 «không có Sửa/Xóa trên TL của chu_tri». Áp HKG_QTP_70, HKG_TLT_89 (vế TL của chu_tri), HKG_TLP_98 (vế TL2), và mọi màn tài liệu cùng kiểu — không hỏi lại từng màn.
- **Xóa tài liệu của mình:** người chuẩn bị xóa được tài liệu mình tải khi Chờ duyệt và khi Bị từ chối. HKG_QTP_71 đúng hướng này. Vế Đã duyệt vẫn theo case riêng (HKG_TLC_87) nếu chưa chốt khác.
- **UX «…»:** không có nút «Sửa» tách riêng thì vẫn đúng nếu «…» có «Chỉnh sửa»; Xóa cùng kiểu. Lượt đo «không có nút sửa/xóa» mà chưa mở «…» → chưa đủ, không Failed. Áp HKG_QTP_73, HKG_QTP_74 và case sửa/xóa dòng tài liệu cùng kiểu.
- **Pass:** HKG_QTP_75. Xem và Tải xuống từ panel đúng (QA manual).
- **HKG_QTP_80:** ô «Lọc theo vai trò» nằm ở panel **Quản trị phiên** › tab **Thành phần tham dự**, bên phải ô «Tìm kiếm theo tên» (không nằm trên form Sửa phiên). Lượt 27/10: Pass — lọc Thư ký + Hỗ trợ còn đúng hai vai, không còn thành viên.
- **HKG_QTP_81:** Pass (27/10). Công tắc đồng bộ nằm trong form sửa ND (icon bút); mở form thấy chữ đồng bộ và switch.
- **HKG_QTP_87:** khi phiên đã Bắt đầu / đang họp, vẫn **cho** đổi trạng thái tham dự (dropdown không khóa) — người vào muộn vẫn Tham gia / đổi được. Lượt 27/10: Pass — sau Bắt đầu, đổi được «Vắng mặt». Thay kỳ vọng «khóa khi Đang diễn ra». Áp panel Quản trị › Thành phần. Cập nhật HKG_PQ_65.
- **Pass:** HKG_QTP_89. Lý do vắng toàn khoảng trắng = như để trống → không lưu. Đóng hướng ghi nhận Q-HKG-153. Cùng kiểu ô lý do bắt buộc (D-31 R-22).
- **Ghi chú trong phòng HKG_GCN_68–78:** lượt đo BLOCKED vì envGate «không thêm được chủ đề» (batch còn phụ thuộc bước dựng chủ đề). Bản thân case ghi chú không hỏi chủ đề. Đang bỏ chủ đề trên sản phẩm → giữ BLOCKED tới khi sửa bước dựng / chạy lại không phụ thuộc chủ đề; không Failed sản phẩm ghi chú.



### D-94 · Điểm danh, phát biểu và lịch — 27/10/2026
- **Chốt:** QA trong hội thoại confirm 20 case, yêu cầu sửa cả case liên quan cùng hành vi, không hỏi trùng chỉ khác màn.
- **MC_67:** chấp nhận placeholder Lọc theo vai trò và sáu vai trò; không bắt buộc Chọn tất cả mặc định.
- **Điểm danh:** sau Kết thúc điểm danh không được điểm danh hộ nữa (HKG_DHP_61); áp các màn điểm danh hộ cùng phạm vi. Phân biệt với cho đổi trạng thái khi đang họp theo D-93.
- **Cần đo lại:** HKG_DHP_75, HKG_DHP_76, HKG_DHP_84; chưa đo thì không chấm. Hai nội dung phải có tập người khác nhau, verify đã lưu trước khi đo; đọc ô Nội dung thực tế, không regex toàn trang.
- **Popup Thêm thành phần:** Nội dung chọn đơn (HKG_DHP_85).
- **Panel Diễn biến:** chỉ cần Mở rộng, không bắt buộc nút Trình chiếu riêng (HKG_DBP_06).
- **Phát biểu:** chỉ gửi, không Thu hồi/Hủy đăng ký hoặc Sửa sau gửi. Áp HKG_DBP_29, HKG_DBP_30, HKG_DBP_50, HKG_DBP_95, HKG_DBP_96, HKG_DBP_99 và màn cùng đối tượng; không áp lên diễn biến thông thường. Case #9 xử lý theo #8, không cần hỏi riêng. Nội dung rỗng không được gửi (HKG_DBP_43); khoảng trắng theo D-80.
- **Điều hành phát biểu:** được duyệt thêm và được chỉ định người tiếp theo khi đang có người phát biểu (HKG_DBP_54, HKG_DBP_68). Chỉ định chỉ chọn người, không có ô nội dung (HKG_DBP_69, HKG_DBP_73, HKG_DBP_75).
- **Lịch:** Year bấm ngày chuyển Day (HKG_LH_17); mặc định Week/Tuần (HKG_LH_20); Month sang Day giữ ngữ cảnh được (HKG_LH_23); F5 về Tuần hiện tại mặc định (HKG_LH_25); giờ theo múi giờ máy (HKG_LH_29). Áp lịch cá nhân và đơn vị cùng component.
- **Qua đêm / nhiều ngày:** phiên qua đêm hiện trên cả hai ngày ở Week/Month/Agenda (HKG_LH_30); phiên nhiều ngày là dải xuyên ngày (HKG_LH_31). Bộ đếm DOM cũ không đủ để kết luận mất sự kiện.
- **Kết quả và quyết định khác nhau:** xác nhận kỳ vọng không tự tạo PASS; giữ kết quả lịch sử và ghi trạng thái đã chốt riêng. Chỉ lượt đo mới đủ bằng chứng mới thay verdict.

#### D-94 — kết quả đo lại 27/10/2026
- HKG_DHP_75 PASS: ND1 có Thành viên, không có Hỗ trợ. HKG_DHP_76 PASS: chọn ND1+ND2 có cả hai, readback hai tập người khác nhau.
- HKG_DHP_84 đã đọc đúng ô Nội dung: mặc định là Phiên họp; danh sách có Phiên họp, ND1, ND2. Giữ RECORDED; QA chỉ yêu cầu đo lại, chưa chốt mặc định phải trống hay chọn Phiên. Không tự log bug.
- Quy tắc lịch dùng chung được cập nhật thêm HKG_LH_01, HKG_LH_52, HKG_LH_58.

#### D-94 / D-98 — đo lại 03/12/2026 (wave3-db + w7-lh2)
- **DBP PASS:** HKG_DBP_95, HKG_DBP_96, HKG_DBP_99 → MEASURED PASS.
- **DBP_81 FAIL (D-98):** toast «Rejected», không hướng tải lại → **L-208 / ADO #9003**.
- **DBP_54 / DBP_68:** ảnh trống / regCount=-1 / không thấy hàng → **BLOCKED TOOL**, không log product; đo lại khi staging ổn.
- **LH:** HKG_LH_30 / HKG_LH_31 PASS; HKG_LH_17 / HKG_LH_29 BLOCKED TOOL.
- **DHP_61 FAIL:** sau «Kết thúc điểm danh» chu_tri vẫn điểm danh hộ được (hàng Hỗ trợ → Đã điểm danh) → **L-212 / ADO #9007**. Nguồn: `results/wave3-dh-team-rerun-2026-12-03T12-33-12`.
- Nguồn DBP/LH: `results/wave3-db-rerun-2026-12-03T11-49-08`, `results/w7-lh2-2026-12-03T11-45-04`.

### D-95 · Xóa hẳn case đã bỏ khỏi testcase — 28/10/2026
- **Chốt:** QA yêu cầu case đã bỏ, ví dụ gõ bàn phím/Telex, phải xóa khỏi testcase thay vì giữ Not test.
- Xóa 29 case: 4 case Telex theo D-80 và 25 case chỉ kiểm kinh/vĩ độ theo D-81. Không xóa case Tab/Enter, nhập Unicode hay accessibility còn thuộc phạm vi.
- Xóa dòng Excel và định nghĩa nguồn hoạt động; không regenerate toàn bộ. Danh sách ID nghỉ tại testcases/imeeting/tc-data/retired-cases-20261028.json; không dùng lại ID.
- Giữ lịch sử thực thi/registry và bản lưu dòng đã xóa để truy vết; loại khỏi catalog và số tổng hiện tại. Case nhắn tin để phase sau theo D-88 vẫn giữ, không đánh đồng với bỏ hẳn.

### D-96 · Mẫu phiếu, giới hạn tiêu đề và hai phiên đồng thời — 28/10/2026
- **Chốt:** QA confirm 20 case MP/PLQ, yêu cầu áp mọi case liên quan, không hỏi trùng chỉ khác màn.
- **QA manual PASS:** HKG_MP_65, HKG_MP_68, HKG_MP_71, HKG_MP_73, HKG_MP_74, HKG_MP_75, HKG_PLQ_44. Bằng chứng xác nhận: results/qa-confirm-20261028/QA-MANUAL.md.
- **Xóa hàng loạt mẫu:** không chọn thì ẩn, chọn N dòng mới hiện Xóa N mẫu phiếu đã chọn. Xóa đúng số được chọn; Hủy giữ nguyên. Không coi thiếu nút khi chưa chọn là lỗi.
- **Giới hạn tiêu đề:** nhập đủ 256 thì chặn ký tự 257 là đúng, không cần toast khi input đã chặn. Áp các ô cùng giới hạn đã chốt, không tự áp 256 lên trường có mốc khác.
- **Xung đột hai tab/phiên:** khi tab A sửa/xóa bản ghi, tab B thao tác làm đổi dữ liệu cũ phải báo cần tải lại trang; không được báo thành công giả hay ghi đè im lặng. Áp mọi màn và case cùng kiểu, bao gồm HKG_MP_77. Chỉ mở hai cửa sổ để xem dữ liệu không tự kích hoạt điều kiện này.
- **Toast:** HKG_MP_66 QA thấy toast trùng tiêu đề nhưng chìm dưới popup, yêu cầu log bug. Toast trong popup phải nhìn rõ trên popup/backdrop, áp màn cùng kiểu.
- **Thực thi:** QA yêu cầu dựng PLQ_04/05/06/07/13; kiểm lại PLQ_69/74; điều tra PLQ_68. Lỗi ctx.lesson tại PLQ_67/73 là dụng cụ đo, phải sửa và đo sản phẩm trước khi quyết định log bug sản phẩm.


### Kết quả đo tiếp D-96
- PLQ05,06,07,67,68,69,73,74: PASS; 67/73 sửa lỗi dụng cụ ctx.lesson, không có bug sản phẩm.
- MP66: FAIL, toast bị popup che, sổ gốc L-110; QA xác nhận Sprint 34, đã tạo ADO #8512 kèm ảnh và DOM.
- MP77: FAIL, không yêu cầu tải lại khi mẫu đã bị tab kia xóa; mẫu không hồi sinh. Không hỏi lại nghiệp vụ.
- PLQ04: đã dựng role/user và 3 phiếu đối chứng, còn lỗi đọc lưới khi thiếu VIEW_ALL. BLOCKED kỹ thuật.
- PLQ13: dựng phiên và phiếu được, lưu liên kết báo thất bại, không có surveyIds. BLOCKED kỹ thuật.
- Đã xóa và đọc lại sạch toàn bộ user/role/group/phiên/phiếu/mẫu/tệp tạo trong lượt.
- Chi tiết: results/confirm-phiếu-20261028-2026-10-28T05-05-22-908Z/BATCH-REPORT.md.

- Đối chiếu sổ gốc L-111/#8510: MP15 chỉ xác nhận dropdown có user; vế lọc đúng người tạo trả rỗng vẫn FAIL. Không dùng xác nhận một vế để ghi PASS toàn case.

#### D-96 — đo lại 03/12/2026
- **PH_137:** đã FAIL + L-184/#8923 → đóng cờ MEASURED (không chạy lại).
- **MC_93 / UQ_77:** MEASURED RECORDED (ghi nhận 2 tab; có evidence).
- **DN_43:** BLOCKED TOOL (click timeout) — giữ chờ đo lại.
- **VDP_64:** canary tạo nháp không đạt trên imeeting — chưa đo được.
- **GME_61:** giữ BLOCKED FEATURE (form phiên không còn tab Giấy mời).
- **GCN_118 / GME_148:** chưa chạy lượt này (GCN headed/TOOL; GME_148 chưa có runner gắn ID).

#### D-96 — đo lại 04/12/2026
- **DN_43:** vẫn BLOCKED TOOL (locator.click timeout) — `w7-dn-2026-12-04T06-05-14`.
- **VDP_64:** canary tạo nháp không đạt — không vào batch (`_d96-vdp64-remeasure.log`).
- **GCN_118:** headless chạy được vào phòng; ảnh tab1 còn GC-gốc + text GC-tab1 trong composer (chưa lưu edit); sau F5 0 dòng → **BLOCKED TOOL** (chưa đủ căn cứ product; cần headed). Nguồn `w4-gcn-b-2026-12-04T06-15-58`.
- **GME_148:** vẫn chưa có runner gắn ID.

### D-97 · Confirm phiếu B/R lượt 2 — 28/10/2026
- **Chốt:** QA confirm tiếp 20 case BLOCKED/RECORDED sau D-96; yêu cầu áp case liên quan cùng hành vi, không hỏi trùng chỉ khác màn. List confirm phải ghi đủ: ID · case làm gì · đã đo gì · câu hỏi.
- **QA đã manual thì gỡ RECORDED/BLOCKED:** HKG_MP_38 (xóa phương án giữa còn đúng thứ tự — Excel ghi QA kiểm tay 19/10) → PASS; không giữ RECORDED khi đã có kết quả manual.
- **Esc / X / click ngoài khi đã nhập (Q-HKG-68):** phải có cảnh báo bỏ thay đổi. Áp mọi form nhập dở (MP_52/53, PLQ_96, cùng L-77/#8443 và các màn đã liệt trong L-77). Không hỏi lại từng màn.
- **Xóa mẫu đã dùng tạo phiếu (Q-HKG-172 / MP_76):** chặn xóa; phiếu đã tạo còn.
- **MP_62 / Q-HKG-172:** sửa mẫu **không đổi** nội dung phiếu **Bản nháp** đã tạo từ mẫu (không bắt buộc Công bố / đã biểu quyết).
- **Emoji tiêu đề (Q-HKG-85 / MP_85):** lưu và hiện như đã nhập. Áp ô tiêu đề cùng kiểu đã chốt emoji.
- **File .mp4 trên form phiếu (Q-HKG-177 / PLQ_77):** chặn, không vào danh sách.
- **PLQ_80 / Q-HKG-132 (cập nhật D-99 / N-24):** file **0 byte** → **không cho nhận**. Nhánh **PE/`MZ` đổi đuôi `.pdf`** → **cho nhận** (không phải bug; #8515 Done). Đuôi `.exe` thật và `….pdf.exe` vẫn chặn.
- **PLQ_82:** vừa tải file là xem được; tải xuống đúng tên.
- **PLQ_83:** trình xem có nút X.
- **PLQ_87:** thêm / nhân bản / xóa vấn đề được.
- **PLQ_109:** kỳ vọng sao chép phiếu gắn phiên OK (Nơi sử dụng bản sao); lượt đo vẫn BLOCKED vì gắn phiếu vào phiên lỗi giống PLQ_13 — đo lại khi gỡ ENV.
- **PLQ_09:** gắn lại phiếu–phiên rồi đo lại cột Nơi sử dụng (vế Độc lập đã đúng).
- **PLQ_28:** chạy lại lọc Nơi sử dụng sau khi gắn phiên được.
- **PLQ_75:** bỏ case kéo thả; chỉ kiểm đính kèm bằng chọn file (PLQ_73/74/82…). ID nghỉ, không dùng lại.
- **PLQ_81:** trình xem mở đúng nội dung; **không bắt buộc** nút `< >` (áp case xem tệp trên form phiếu cùng kiểu).
- **PLB_16:** kỳ vọng đúng — phải có đủ lọc Người tạo + Nơi sử dụng + Ngày tạo kết hợp; đo lại.
- **PLB_31:** đúng — Hoạt động chưa chạy + URL Take → không gửi được, Đã BQ 0/1.
- **PLB_32:** hết giờ khi modal mở → **báo hết hạn**, không ghi nhận.
- **PLB_35 / PLB_36 cùng kiểu:** chỉ **tính lần cuối**; Đã BQ không nhân đôi.
- **PLB_38:** Đã công bố → Xem phiếu đã gửi hiện đúng lựa chọn cuối.
- **Lượt confirm 20 case phiếu B/R lượt 2: đã chốt xong.**

#### D-97 — đo lại 03/12/2026
- **PASS:** HKG_PLB_31, HKG_PLQ_81 → MEASURED.
- **BLOCKED DATA:** PLB_32 / 35 / 36 / 38 (không mở modal biểu quyết thanh_vien / trước giờ).
- **BLOCKED TOOL:** PLB_16 (thiếu bộ lọc kết hợp), PLQ_77 / 82 / 83 / 87.
- **BLOCKED ENV:** PLQ_09 / PLQ_28 (không gắn phiếu vào phiên — giống PLP_13).
- Không log product bug lượt này (không FAIL sản phẩm rõ). Nguồn: `w5-plb-2026-12-03T12-52-44`, `w5-plq-a-2026-12-03T12-59-30`, `w5-plq-b-2026-12-03T13-02-58`, `w5-P1-2026-12-03T12-57-08`.

#### D-97 — đo lại 04/12/2026
- **PASS:** `HKG_PLQ_77` (.mp4 bị chặn) — sau gen `valid_mp4_dummy.mp4` → MEASURED. Nguồn `w5-plq-b-2026-12-04T06-15-54`.
- **FAIL:** `HKG_GME_61` — nhận .docx 0 byte vào danh sách giấy mời → **L-221** / [ADO #9021](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9021). Evidence `w6-gme-p2-2026-12-04T06-15-55`.
- **BLOCKED DATA:** PLB_32 / 35 / 36 / 38 — vẫn không mở modal biểu quyết (`w5-plb-2026-12-04T06-05-13`).
- **BLOCKED TOOL:** PLB_16 (thiếu lọc Người tạo); PLQ_28 / 82 / 83 / 87.
- **BLOCKED ENV:** PLQ_09 (không gắn phiếu–phiên).

### D-98 · Confirm RECORDED lượt DBP/DN + log mime — 28/10/2026
- **NOTE:** case liên quan cùng hành vi → sửa kỳ vọng luôn, không hỏi trùng chỉ khác màn.
- **#8515 / N-24 (bãi L-113):** PE đổi đuôi `.pdf` **cho nhận** — không phải bug (QA Done). Cùng TVT_48, PLQ_80 Gia, GME_60, TLP_80, TLT_12.
- **Lý do bắt buộc để trống = bug (L-114/#8516):** nguyên tắc mọi form lý do bắt buộc (từ chối phát biểu, vắng, hủy…). DBP_58 và case cùng kiểu: trống → chặn; cho qua → Failed. Không hỏi lại.
- **L-115/#8517 — DBP_61:** bấm Từ chối (kể cả lý do dài) mà số đăng ký không giảm = bug (từ chối không hiệu lực).
- **Hai tab/phiên (mở rộng D-86/D-89):** thao tác sau trên bản ghi đã bị đổi ở phiên/tab khác phải **toast bắt reload** (DBP_81: sau xóa ở tab kia). Chỉ «Rejected» không hướng dẫn reload → Failed.
- **DBP_85 / #8518:** ~~phiên Hoàn thành — diễn biến chỉ đọc~~ → **bãi** bởi D-103 (được thêm diễn biến).
- **DHP_88 / #8519:** ~~phiên Đã kết thúc — không thêm thành phần~~ → **bãi** bởi D-103 (được thêm thành phần).
- **DN_17 / L-118/#8520:** tên có khoảng trắng đầu/cuối phải **trim rồi vào**; báo sai = FAIL.
- **DN_18:** không phân biệt HOA/thường và vào được = cùng một kỳ vọng — đã đo khớp → **PASS**, không hỏi lại.
- **DN_39:** cho nhiều phiên đồng thời; đã đo hồ sơ A còn sau khi B đăng nhập → PASS theo D-31 R-8.
- **DN_14/15/16:** chấp nhận **như đã đo** (PASS theo measured).
- **DBP_71:** đúng đã đo (F5 giữa chỉ định → không gửi).
- **DBP_04 / DHP_12 / DHP_57 (UI + trim UI):** hoãn — chờ Figma mới rồi check lại UI.
- **DBP_15:** lượt cũ «5532» = đo nhầm `fd.length` cả panel. Đo lại 28/10: chuỗi `x` trong dòng = **5000** (đúng); item 5038 / feed 5136 = metadata. Không phải bug ngưỡng — giữ ghi nhận Q-HKG-117 / D-31 R-5.
- **DBP_72 / L-119/#8521:** menu «···» vẫn có «Chỉ định phát biểu» cho Chưa điểm danh / Vắng mặt — **FAIL đã log** (TPTD_68).
- **DBP_89:** quyền Sửa/Xóa trên **dòng diễn biến (timeline trong phòng)**, không phải Database; đã đo không thấy menu → **đúng kỳ vọng / PASS**.

### D-99 · Confirm RECORDED list d (DN/GME/KM/LH/MC) + bãi #8515 — 28/10/2026
- **NOTE (củng cố D-97/D-98):** cùng hành vi đã chốt → sửa mọi case liên quan ngay, **không** đưa lên confirm lại chỉ vì khác màn.
- **#8515 không phải bug (N-24):** PE đổi đuôi `.pdf` **cho nhận**; xóa L-113; sửa kỳ vọng TVT_48 / PLQ_80 Gia / GME_60 / TLP_80 / TLT_12. **0 byte vẫn chặn.**
- **DN_50:** như kỳ vọng → PASS (thông báo email `.invalid`).
- **GME_66:** có icon bút chì đổi tên → như kỳ vọng → PASS (cùng N-01).
- **KM_145 / KM_146:** D-31 R-15 = **ghi nhận, không chấm** responsive / trình duyệt (desktop ≥1366). Đóng như đã đo; không hỏi lại.
- **KM_93 / KM_94:** đã khớp kỳ vọng từ trước (D-57 / D-60) — **không** đưa confirm lại; đóng PASS. Cùng kiểu Ngày sinh xóa trống: KM_95.
- **KM_95:** như kỳ vọng → PASS.
- **LH_03:** như đã đo → PASS.
- **LH_04, LH_11, LH_12, LH_13, LH_19, LH_22, LH_24, LH_46, LH_63, MC_04:** như đã đo → PASS (ghi nhận).
- **LH_08 / Q-HKG-241:** lịch cá nhân **chỉ hiện phiên Công bố** (R-37: thêm Đang diễn ra / Hoàn thành; Bản nháp / Chờ duyệt / Từ chối **không** hiện). Đã đo khớp → PASS. Áp case lịch cùng rule.
- **LH_10:** như đã đo (admin tạo không trong TP → 0 sự kiện) → PASS theo R-37.
- **LH_48, LH_54:** như kỳ vọng → PASS.

### D-100 · Confirm list e + luật «đã có R thì không hỏi» — 28/10/2026
- **NOTE (củng cố):** cùng hành vi đã chốt → sửa mọi case liên quan; **không** đưa confirm chỉ vì khác màn.
- **Luật list confirm:** kỳ vọng đã ghi **«Đã chốt D-xx R-yy»** / ghi nhận không chấm / đã có N-xx·D-xx chấp nhận → **áp luôn**, đóng PASS/ghi nhận theo đã đo, **cấm hỏi lại**.
- **PASS theo đã đo:** MC_05, MC_06, MC_49, QTP_06, QTP_09, QTP_17, QTP_42, QTP_52.
- **Áp R có sẵn (không hỏi):** MC_80 (R-4); PH_139/140, TSP_157/159, TCH_31, NTH_03/04 (R-15); QTP_08/40/41 (R-33/R-32); QTP_54, UQ_20 (R-2); PLB_58 (D-54/N-05); TCH_21 (N-04); TSP_59 (D-60..62); PQ_18 ghi nhận màn chờ.

### D-101 · Confirm list f + UI hoãn + UQ_43/85 — 28/10/2026
- **NOTE:** cùng hành vi đã chốt → sửa case liên quan, không hỏi trùng chỉ khác màn.
- **UI đang đổi → để lại (không đóng):** QTP_19, TCH_29.
- **PASS theo đã đo:** QTP_26, TCH_05, TCH_13, TCH_26, TCH_28, UQ_29, UQ_71.
- **UQ_43:** sau Đồng ý **không** Từ chối — chấm FAIL nếu còn nút/từ chối được. Cùng UQ_30/UQ_44 → **L-09/#8316** (không tạo ticket mới).
- **UQ_85:** gán `quan_ly` làm QL lịch đơn vị cha («Văn phòng UBND tỉnh»; cây hiện không còn Phòng CNTT) + tạo OU con tạm → **PASS** (thấy CHA, không thấy CON). Evidence: `results/wave3-unit-rerun-2026-10-28T10-09-24/`.

### D-102 · Confirm tài liệu nhóm vs UI (Q-HKG-274…278 một phần) — 18/11/2026
- **Ai trả lời:** QA Phuong (confirm nghiệp vụ sau diff site vs file 22/10).
- **Q-HKG-274 (Người duyệt tài liệu chung):** **Còn** — expected giữ như `nghiep-vu-tai-lieu-phien-hop-update22_10_26.md`. Form tạo phiên tab Tài liệu (đo 18/11) **chưa thấy** control → coi là **UI thiếu / sai chỗ** so với expected đã chốt; chưa log bug (cổng H-02). Ảnh hưởng: case phân quyền duyệt chung; không Pass khi không có ô khai báo.
- **Q-HKG-275 (Chuẩn bị chung cá nhân/đơn vị):** **Còn** — cùng xử lý như 274. UI form tạo mới chưa thấy → **UI thiếu / sai chỗ**; chưa log bug.
- **Q-HKG-276 (Đồng bộ / người truy cập / chuẩn bị theo nhóm):** Phuong bổ sung cùng ngày: **còn đủ** cả 3 (đồng bộ · người truy cập khi tắt · chuẩn bị theo nhóm) như file 22/10. View mặc định form tạo chưa thấy → QA phải tìm đúng chỗ cấu hình nhóm trên UI trước khi chấm thiếu; chưa log bug.
- **Q-HKG-277 (Nhãn «Thêm nhóm tài liệu»):** **Được** chỉ nút **«+»** — không bắt buộc chữ «Thêm nhóm tài liệu». Cập nhật expected UI; không Fail vì thiếu nhãn chữ.
- **Q-HKG-278 (Tài liệu cấp nội dung):** **Đúng** spec 22/10 (nhóm gốc riêng + tự động duyệt riêng từng nội dung). QA được đo khi có nội dung (cần seed/Lưu nháp nếu được phép).
- **Đã khớp từ trước, không hỏi lại:** bỏ chủ đề / hạn / công khai / chuẩn bị sau công bố; có Tài liệu chung + Tự động duyệt cấp phiên.
- **Nguồn đo:** `results/DIFF-REVIEW-20261118.md` · `results/diff-deep-docs-2026-11-18T09-29-10/`.
- **Đóng Q-HKG-274…278** hết trong D-102 (276 chốt bổ sung 18/11/2026).
- **Smoke đo 18/11/2026** (`results/smoke-tl-d102-2026-11-18T10-48-36/`, imeeting, admin_A docs/account.md): HKG_TLC_103 · 121 · TLT_110 · TLT_111 · TLC_117 = **5/5 PASS**. TLC_117 thấy «Người duyệt» sau khi mở cấu hình nhóm — **không mất control**, nằm sau bước mở cfg nhóm (khớp hướng «tìm đúng chỗ» trong D-102). TLT_111 Pass với nút «+».

### D-103 · Phiên Hoàn thành / Đã kết thúc: được thêm diễn biến và thành phần — 20/11/2026
- **Bãi** kỳ vọng cũ D-98 (DBP_85 / DHP_88 «chỉ đọc / không thêm») và phần R-21 cũ «không thêm thành phần, không sửa diễn biến».
- **Được** thêm diễn biến sau khi phiên **Hoàn thành** — `HKG_DBP_85`; bỏ L-116 / [#8518](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8518) (N-27).
- **Được** thêm thành phần sau khi phiên **Đã kết thúc** — `HKG_DHP_88`; bỏ L-117 / [#8519](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8519) (N-28).
- D-09 vẫn giữ: không sửa form phiên · không khôi phục / mở lại phiên Đã kết thúc. Không suy ra quyền khác (đăng ký phát biểu, sửa ghi chú, thêm tài liệu…) nếu chưa chốt riêng.

### D-104 · Thư ký được chọn nhiều khi tạo/sửa phiên — 25/11/2026
- **Chốt:** QA Phuong yêu cầu sửa quyết định và testcase: ô Thư ký **được chọn nhiều người**, không còn giới hạn «chỉ 1».
- **Thay** vế «tối đa một Thư ký» của D-72. Chủ trì vẫn tối đa 1 (D-72). Giữ D-64: Thư ký không bắt buộc; không đồng thời là Chủ trì.
- **Ảnh hưởng:** `HKG_TSP_88` (kỳ vọng giữ ≥2 thẻ / người sau khi chọn người thứ hai; Lưu và mở lại đủ số đã chọn). R-27 cập nhật cùng ngày. Không mở lại bắt buộc Thư ký; không đổi rule Chủ trì một người (`HKG_TSP_82`).
- Cập nhật gia tăng nguồn TC / runner / README; không tạo verdict thực thi mới khi chưa chạy lại.

### D-105 · Đơn vị vs Nhóm tổng hợp — rule mời / phân công / attribution (2026-11-26)
- **Chốt:** QA Phuong trả lời bộ câu A1–F23 (chat 26/11/2026). Đóng rule nghiệp vụ trước khi gen TC module Quản trị HT «Đơn vị» + «Nhóm tổng hợp» và luồng mời phiên.
- **Vai trò**
  - **Trưởng đơn vị ≠ QL lịch đơn vị** (`quan_ly`). Trưởng là cấu hình riêng trên màn Đơn vị. Nhóm tổng hợp **không** có trưởng. Chỗ viết «trưởng nhóm» khi nói đơn vị = nhầm thuật ngữ → trưởng đơn vị.
  - Một đơn vị **đúng 1** trưởng; đổi trưởng → lời mời/phân công chuyển sang trưởng mới.
  - User **được** thuộc nhiều đơn vị / nhiều nhóm.
- **CRUD Đơn vị** (`/admin/identity/organization-units`)
  - Một màn; chọn/đổi trưởng trên cấu hình đơn vị (QA: khi thêm/sửa thành viên + bắt buộc có trưởng). **Tạo + Sửa** đều bắt buộc có trưởng; thiếu → toast lỗi, không lưu. Nguyên văn toast: chấm theo UI lúc chạy.
  - Observed 26/11 (`results/probe-ou-group*`): cây trái + 4 tab «Thành viên · Vai trò · Cấu hình đơn vị · Quản lý lịch đơn vị»; UI hiện **Trưởng** ở tab «Cấu hình đơn vị» (nút Thay đổi).
  - **QA chốt lại 26/11/2026 (sau probe):** rule đúng = **popup Thêm thành viên** phải có **bắt buộc chọn trưởng**. Thiếu control = bug sản phẩm (L-148 / ADO #8817). **Không** đổi kỳ vọng TC sang né bằng Cấu hình › Thay đổi. Tab Cấu hình › Thay đổi chỉ dùng cho **đổi** trưởng sau khi đã có.
  - **QA siết 03/12/2026 (Phuong):** khi **chọn trưởng**, người đó **bắt buộc đã là thành viên** của đơn vị (vd A,B là TV → không chọn C ngoài TV làm trưởng). Picker UI: «Chọn một thành viên của đơn vị». Recheck PASS → **#8817 Done**.
  - **Sắp xếp (N-32 / #9067 Done 07/12):** nút «Sắp xếp» vào **chế độ trên list** — lên/xuống và/hoặc kéo thả + «Xong sắp xếp»; **không** bắt buộc modal/drawer. Bãi L-225 · siết `HKG_DV_38`.
- **CRUD Nhóm tổng hợp** (`/admin/identity/group-generals`)
  - Lưới cột: **Mã nhóm · Tên nhóm · Thành phần · Số thành viên · Hành động** (khớp UI 26/11). Form tạo: Mã nhóm (để trống → hệ tự sinh) · Tên nhóm · Mô tả (0/1000) · Thành viên + «Thêm thành viên». Thành viên nhóm = **Cá nhân (User) và/hoặc Đơn vị** — picker «Thêm thành viên» **được** có loại Đơn vị; field bắt buộc khác chấm theo UI.
  - **Siết QA 27/11/2026:** (1) **Thành viên bắt buộc** khi tạo — Lưu không TV phải báo lỗi, không «thành công ma» (L-152 #8827; siết `HKG_NTG_14`). (2) Ô **Mã nhóm** sau sinh/sau tạo phải **disabled hẳn** (L-150 #8825). (3) Tên trùng → msg nghiệp vụ, không «lỗi nội bộ» (L-151 #8826). (4) List mặc định filter Thành phần = **Cá nhân + Đơn vị**; AND hai loại không được trống oan (L-153 #8828).
  - **Recheck 03/12/2026 (Phuong):** filter mặc định Cá nhân+Đơn vị đã đúng, list hiện nhóm → **#8828 Done** (reopen sáng cùng ngày là nhầm).
  - **Sửa sai 07/12/2026 (Phuong):** bản D-105 cũ ghi «Thành viên chỉ User» là **sai rule** (mâu thuẫn luôn với filter Thành phần Cá nhân+Đơn vị). Picker còn «Đơn vị» = đúng. **Bãi** L-222 / ADO [#9064](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9064) · N-31 · siết `HKG_NTG_18`.
- **Mời vào phiên**
  - **Đơn vị:** chỉ chọn đơn vị — **không** dropdown thành viên (tạo + sửa). Công bố: **chỉ trưởng** nhận TB. Thành viên được phân công sau mới nhận TB lúc phân công.
  - **Nhóm:** khi chọn mời nhóm → **default auto chọn full** thành viên trong nhóm; user click vào nhóm để **hủy mời 1/nhiều** TV; không thao tác thì mặc định mời full nhóm (**QA siết 03/12/2026** · #8824 Done). Vẫn **không được để 0** sau khi bỏ hết. Chỉ **subset đã chọn** nhận TB / vào thành phần / lịch.
  - **Q-HKG-279 chốt 27/11/2026 (Phuong):** khi mời nhóm vào phiên / xem trước thành phần phải **hiển thị mã nhóm** kèm tên nhóm. Thiếu mã trên UI = bug (L-155 #8830).
- **Phân công & lịch (đơn vị)**
  - «Phân công người đi» **giống ủy quyền** (cùng hành vi/luồng ủy quyền hiện có trên màn chờ). Được phân công **nhiều** người.
  - Lịch cá nhân: trưởng + người được cử. Lịch họp đơn vị: trưởng (hoặc QL lịch) thấy theo hiện trạng lịch đơn vị.
  - Người không được cử: **không lịch + chặn** màn chờ / vào phòng.
  - Trưởng không bắt buộc đi họp; muốn đi thì tự phân công mình (hoặc tương đương ủy quyền).
- **Attribution trong phiên**
  - Format chuẩn: `A > Tester` (dấu `>`, có khoảng trắng) trên điểm danh / báo vắng / ủy quyền / phát biểu / ghi chú / biểu quyết / …
  - Nhiều đơn vị/nhóm cùng được mời: liệt kê các tập thể được mời trong phiên; **không chấm thứ tự** (ghi nhận UI).
  - Vừa mời cá nhân vừa mời qua đơn vị/nhóm: attribution **chỉ theo kênh đơn vị/nhóm** được mời (bỏ kênh cá nhân trên log tập thể).
  - Chỉ qua nhóm: `Tên > Nhóm Y`.
  - Biểu quyết theo đơn vị: **người được cử** biểu quyết; cử 2 người → **2 phiếu**. Thu hẹp / thay R-34 «chỉ đại diện (QL lịch) biểu quyết thay».
- **Phạm vi gen TC (F23-D):** CRUD Đơn vị + Nhóm tổng hợp + luồng mời/phân công/lịch/attribution + **hồi quy ủy quyền đơn vị (UQ)** bị ảnh hưởng.
- **Ảnh hưởng tri thức cũ:** R-30 / README «đại diện = QL lịch» vẫn đúng cho **ủy quyền / QL lịch**; **lời mời đơn vị + phân công đi họp** theo **trưởng đơn vị** (D-105). R-34 biểu quyết đơn vị → theo người được cử. Không tự sửa hàng loạt TC UQ/PLB cũ trước khi có blueprint duyệt + gen gia tăng.

### D-106 · Cấm PASS giả / test nông khi chạy HKG (2026-11-27)

- **Chốt:** QA Phuong 27/11/2026 — sau batch D-105 báo PASS NTG/MOI ảo.
- **Luật chạy (bổ sung E-03 / E-04 cho HKG):**
  1. **PASS chỉ khi đo đúng bước TC trên đúng lớp** (UI nếu TC là UI; API chỉ khi TC ghi API hoặc case thuần API). Có chữ trên trang / có cột / seed API thành công **không** đủ PASS case UI.
  2. **Cấm map sai ID:** không gán kết quả «có mã / tìm tên» cho case khác nội dung (vd NTG_29 ≠ «có mã»).
  3. **API ≠ UI:** chứng minh payload `NewAttendees` **không** thay dropdown / xem trước trên form phiên. Case UI mời nhóm khi chưa mở UI → `BLOCKED TOOL` hoặc `NOT_RUN`, **không PASS**.
  4. **Bug đã biết trên đường đi:** nếu bước TC phụ thuộc L-149…155 / #8817 và chưa fix → `FAIL` (đã tái hiện) hoặc `BLOCKED FEATURE`, **không PASS vòng qua**.
  5. **Lượt PASS nông đã báo:** đánh `INVALIDATED` (`E-04`), cấm trích số sang báo cáo tổng; sửa runner trước khi chạy lại cùng ID.
  6. **Trước khi ghi PASS:** checklist tối thiểu — (a) ID khớp TC file, (b) đã thao tác control TC yêu cầu, (c) artifact đúng màn, (d) không chỉ đọc HTTP 200 của seed.
- **Hệ quả:** `run-d105-full.js` không còn grade nông NTG_02/03/05/15/29 và không PASS MOI_12…16 chỉ bằng API; học vào `learnings.md` + README HKG.

### D-105b · Luồng nghiệp vụ thành phần tham dự theo Đơn vị / Nhóm (checklist QA 26/11/2026)

> Nguồn: checklist «Quản lý thành phần tham dự theo Đơn vị và Nhóm» do QA Phuong đưa 2026-11-26.
> Bổ sung / làm rõ D-105; **không thay** rule UI mời Nhóm (dropdown subset) đã chốt ở D-105.

#### Luồng tóm tắt

```
[Quản trị] Đơn vị (có Trưởng) ──mời──► Công bố ──► chỉ Trưởng nhận TB
                                              └──► Trưởng phân công (=ủy quyền)
                                                    └──► chỉ người được cử: TB + lịch + tham dự (nguồn ĐV)

[Quản trị] Nhóm tổng hợp (không Trưởng) ──mời──► Công bố ──► subset đã chọn trên dropdown
                                                         └──► TB + lịch + tham dự (nguồn Nhóm)
                                                         └──► KHÔNG cần Trưởng ĐV phân công

Một người nhiều nguồn hợp lệ ──► ĐÚNG MỘT bản ghi thành phần tham dự
                              ──► hiển thị đủ nguồn: `A > Đơn vị X, Nhóm Y` (không chấm thứ tự)
```

#### Quy tắc đã chốt (checklist §I)

1. **Độc lập:** Đơn vị ≠ Nhóm. Mời ĐV và mời Nhóm là hai luồng độc lập. Một người có thể thuộc nhiều ĐV và nhiều Nhóm.
2. **Nguồn Đơn vị chỉ hợp lệ khi** Trưởng đơn vị đã phân công người đó. Thành viên ĐV chưa cử → không TB, không lịch, không tham dự theo nguồn ĐV.
3. **Nguồn Nhóm hợp lệ khi** người đó thuộc (và nằm trong subset được chọn khi) Nhóm được mời. Không cần Trưởng ĐV; không có Trưởng nhóm phê duyệt.
4. **Trưởng ĐV và luồng Nhóm:** Trưởng không nhận TB chỉ vì giữ vai trò Trưởng khi chỉ mời Nhóm; vẫn nhận TB nếu chính Trưởng cũng là thành viên Nhóm được mời (subset).
5. **Một người = một bản ghi thành phần.** Hệ thống tổng hợp mọi nguồn hợp lệ; không nhân bản dòng. Không bắt buộc thứ tự ĐV trước / Nhóm trước.
6. **Không loại người** khỏi cuộc họp nếu còn ít nhất một nguồn hợp lệ. Đổi/hủy một nguồn phải bảo toàn các nguồn còn lại.
7. **Alignment với D-105 UI:** Checklist nói «tất cả thành viên Nhóm nhận TB» = trường hợp mặc định chọn hết trên dropdown (MOI-BR02). Khi bỏ bớt → chỉ subset — vẫn đúng D-105.

#### Ma trận ví dụ đã chốt (checklist §I.5)

| Tình huống | Mong đợi |
|---|---|
| A ∈ X, chỉ mời X, Trưởng cử A | `A > Đơn vị X` |
| A ∈ X, chỉ mời X, không cử A | A không tham dự |
| A ∈ Y, chỉ mời Y | `A > Nhóm Y` |
| A ∈ X∩Y, mời cả hai, không cử A | `A > Nhóm Y` (không ghi nguồn X) |
| A ∈ X∩Y, mời cả hai, cử A | `A > Đơn vị X, Nhóm Y` |
| A ∈ Y∩Z, mời cả hai Nhóm | `A > Nhóm Y, Nhóm Z` |
| A nhiều ĐV/Nhóm, đủ nguồn hợp lệ | Một bản ghi, đủ nguồn |
| A ∈ X∩Y, chỉ mời X, không cử | A không tham dự |
| A ∈ X∩Y, chỉ mời Y | `A > Nhóm Y` (không ghi X) |

#### Fixture gợi ý (checklist §III)

| Alias | Đơn vị | Nhóm | Dùng cho |
|---|---|---|---|
| A | X | Y, Z | một ĐV + nhiều Nhóm |
| B | X | — | chỉ ĐV |
| C | W | Y | ĐV khác + cùng Nhóm |
| D | — (không ∈ X) | Y, Z | chỉ Nhóm |
| E | X, W | Z | nhiều ĐV + Nhóm |

#### Đối chiếu coverage TC (2026-11-26)

- Đã phủ lõi CRUD + mời/phân công/attribution cơ bản: sheet `Đơn vị` (`HKG_DV_*`), `Nhóm tổng hợp` (`HKG_NTG_*`), `Mời ĐV-Nhóm` (`HKG_MOI_*`), hồi quy `HKG_UQ_88…92`, `HKG_PLB_80…82`.
- **Còn thiếu / yếu** so với checklist §II — xem `testcases/CASE-LIST-proposed-20261126-d105-donvi-nhom.md` mục «Gap checklist».
- **Đã gen gia tăng 2026-11-27** (QA «gen luôn»): `HKG_MOI_30…56` trong `tc-data/moi-b.js` → sheet `Mời ĐV-Nhóm` (`testcase_HKG.xlsx` ~2732 TC). Jordan gap: chờ QA chọn sửa (`JORDAN-REVIEW_DonVi_NhomTongHop_gap_20261127.md`).

### D-106 · File seed = văn bản hành chính nguyên chất; chỗ dùng chung `shared/seed-documents/` — 27/11/2026
- **Chốt:** 2026-11-27 · QA Phuong
- **Kết luận:**
  1. Mọi file dùng khi **seed / demo / tạo Biểu mẫu** phải là nội dung **hành chính đọc được** (tờ trình, báo cáo, giấy mời, thông báo kết luận, quy chế, danh mục TTHC, tiến độ…). Cấm stub «QA-AUTOTEST», lorem, PDF/DOCX trống chữ chỉ để upload cho có.
  2. Nguồn chuẩn dùng chung: `shared/seed-documents/hanh-chinh/` (`bieu-mau/` · `tai-lieu-phien/` · `so-do/`). Không nhân bản lệch vào `projects/HKG/showcase-files/` (`D-03`).
  3. `shared/upload-fixtures/` chỉ cho case biên / security (`K-02`) — **không** thay seed nghiệp vụ / trình bày.
  4. Tiền tố `QA-AUTOTEST` chỉ trên **tên bản ghi hệ thống** để dọn; không ghi vào nội dung tệp mẫu.
- **Hệ quả:** `seed-showcase-one.cjs`, `gen-bieu-mau-files.cjs`, `gen-sodo-phong-hop.cjs` đọc/ghi shared. Tạo Biểu mẫu Giấy mời/Kết luận → lấy file trong `hanh-chinh/bieu-mau/`.

### D-107 · Confirm list 10 UNCONFIRMED (DSP_60/81 · QTP_29/79/82/90/91/92/101/102) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng / hành vi thật; đo lại cùng ngày → chấm theo D-106 khi đủ artifact.
- **HKG_DSP_60:** Lọc trạng thái **lần lượt** hoặc **AND** đều đạt nếu lưới đúng tập. Option UI thật: `Bản nháp|Chờ duyệt|Đang diễn ra|Đã diễn ra|Công bố|Từ chối|Đã hủy` (nhãn hàng «Hoàn thành» ≡ filter **Đã diễn ra**). Đo `probe-d107-dsp-2026-12-03T05-02-37` → **PASS** (6/6).
- **HKG_DSP_81:** `ho_tro` trên phiên Công bố **phải thấy đúng 1 dòng** ở `/admin/meetings` (để vào hỗ trợ). Lịch bổ sung, không thay list. **Bãi** Q-HKG-94 «ho_tro 0 dòng list». Đo cùng probe → **PASS** (list=1 · lịch=true).
- **HKG_QTP_79:** Kỳ vọng TC đúng. Đo `w4-qtp-b-2026-12-03T03-57-09` → **PASS**.
- **HKG_QTP_101:** Kỳ vọng TC đúng. Đo `w4-qtp-b-2026-12-03T05-12-06` → **PASS** (ô=📁; dòng=1/4).
- **HKG_QTP_29:** Kỳ vọng TC đúng; đo `w4-qtp-a-2026-12-03T05-14-19` → **BLOCKED TOOL** (Form upload/Lưu treo) — còn cần đo lại.
- **HKG_QTP_91, HKG_QTP_92, HKG_QTP_102:** Kỳ vọng TC đúng — đã đo PASS trước đó trong batch D-107.
- **HKG_QTP_82:** Panel thành phần **không** nút Thêm/Xóa toolbar. **Thêm:** `+` từng phần → checkbox → Lưu. **Xóa:** `X` trên thẻ tên.
- **HKG_QTP_90:** lý do vắng 5.000 ký tự = **cắt**; FAIL chỉ khi 5xx / mất dữ liệu im lặng.
- **Hệ quả:** cập nhật `tc-data/dsp.js`, `tc-data/qtp-b.js`, `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`. Cấm hỏi lại cùng nội dung.

### D-108 · Confirm list 10 UNCONFIRMED (QTP_103/106 · PLP_57b · GME_02/04/07/14/15/17/18) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng; chưa đo lại trong lượt này → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_QTP_103:** Tìm tên không tồn tại **và** kết hợp với lọc vai trò + bộ đếm «Chưa phản hồi» → lưới **0 dòng** (AND). Không còn kỳ vọng giao với `QA-AUTOTEST` chỉ còn dòng Hỗ trợ trong cùng bước kết hợp tên không tồn tại.
- **HKG_QTP_106, HKG_PLP_57b, HKG_GME_14:** Kỳ vọng TC giữ nguyên (các vế «→» như đang viết).
- **HKG_GME_02:** Form Thêm mới, Sửa Bản nháp và Sửa phiên Công bố **có** khối «Giấy mời» và «Cấu hình gửi Email».
- **HKG_GME_04:** `chu_tri` **có** mở được form Sửa phiên và thấy khối Giấy mời (chốt phần case này; không hỏi lại «có/không»).
- **HKG_GME_07, HKG_GME_15, HKG_GME_17, HKG_GME_18:** Kỳ vọng TC đúng (QA: ok).
- **Hệ quả:** `tc-data/qtp-b.js`, `tc-data/gme-a.js`, `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-02.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.
- **Đo 03/12/2026:**
  - `HKG_QTP_106` **PASS** (`w4-qtp-b-2026-12-03T08-01-53`)
  - `HKG_QTP_103` **FAIL** — tìm tên không tồn tại vẫn còn dòng (`w4-qtp-b-2026-12-03T08-11-42`)
  - `HKG_GME_04` **PASS** · `HKG_GME_07` **OBSERVED** (zoom ảnh)
  - `HKG_GME_02` **FAIL** (CB thiếu Email theo detector / Lưu nháp không thành)
  - `HKG_GME_14/15/18` **FAIL** (lượt đầu — selector EN; false alarm)
  - `HKG_GME_17` **BLOCKED TOOL** (lượt đầu — không khớp «Mở»)
  - `HKG_PLP_57b` **FAIL** — phiếu `Processing` nhưng Hủy phiên không cảnh báo «Phiếu đang chạy» / không «Đi đến màn phiếu» (lệch D-39)
- **Đo lại toolbar VI 03/12/2026** (`probe-d108-retry` · selector `Mở`/`Hoàn tác`/`Làm lại`):
  - `HKG_GME_14` **PASS** · `HKG_GME_18` **PASS** (`…T10-44-40`) — toolbar VI đủ; L-202 #8953 = false alarm harness
  - `HKG_GME_15` **OBSERVED** SPEC_MM (UI Việt hóa vs kỳ vọng nhãn EN)
  - `HKG_GME_17` **PASS** (`…T10-48-00`) — Mở+.pdf → chặn định dạng, không nạp vào soạn
- **Log bug 03/12/2026:** L-200 #8951 (`QTP_103`) · L-201 #8952 (`PLP_57b`) · L-202 #8953 (`GME_18`/`GME_14`, **VERIFIED** false alarm). Không log `GME_02` (FAIL một phần / Lưu nháp TOOL), `GME_15` (SPEC_MM), `GME_17` (PASS sau gỡ TOOL).

### D-109 · Người được cử ĐV không ủy quyền tiếp — 03/12/2026
- **Chốt:** QA Trang (chat 03/12/2026).
- **Thuật ngữ:** «A được cử» = trưởng ĐV **phân công** A đi thay đơn vị (luồng mời ĐV), **không** nghĩa A nhận ủy quyền cá nhân rồi được ủy tiếp.
- **Rule:** Người được cử **không đi** thì **Từ chối** — **không** được ủy quyền tiếp / ủy quyền nhiều.
- **Thu hẹp R-30:** câu cũ «người được ủy quyền được ủy quyền tiếp» (Note 18.09) **không áp** cho người được cử ĐV (`HKG_UQ_90`). Cùng tinh thần D-90 / `HKG_UQ_45` (đã Đồng ý → không nút ủy tiếp).
- **Hệ quả:** `HKG_UQ_90` PASS khi không có nút ủy quyền tiếp (hoặc còn nút mà Lưu thêm bị chặn); FAIL nếu ủy tiếp được. Cập nhật `uq-d105.js`, `run-d105-full.js`, `QA-DECISIONS.json`.

### D-110 · Confirm list 10 UNCONFIRMED (GME_19/20/21/22/26/30/31/32/33/35) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng TC đúng; chưa đo lại trong lượt này → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_GME_19, HKG_GME_20, HKG_GME_21, HKG_GME_22, HKG_GME_26, HKG_GME_30, HKG_GME_31, HKG_GME_32, HKG_GME_33, HKG_GME_35:** Kỳ vọng TC đúng (các vế «→» như đang viết trong `tc-data/gme-a.js`).
- **Hệ quả:** `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-03.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.

### D-111 · Confirm list 10 UNCONFIRMED (GME_36/37/38/39/41/43/44/45/47/48) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_GME_37:** Tên giấy mời có khoảng trắng đầu / cuối → **cắt** khi lưu (không giữ). Bãi ghi nhận Q-HKG-191 phần cắt/giữ tên.
- **HKG_GME_36, HKG_GME_38, HKG_GME_39, HKG_GME_41, HKG_GME_43, HKG_GME_44, HKG_GME_45, HKG_GME_47, HKG_GME_48:** Kỳ vọng TC đúng (như `tc-data/gme-a.js`).
- **Hệ quả:** `tc-data/gme-a.js`, `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-04.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.

### D-112 · Confirm list 10 UNCONFIRMED (GME_49/75/82/83/89/92/94/98/99/100) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_GME_49:** Sửa tên rồi «Đóng» form phiên **không Lưu** → mở lại vẫn **tên cũ** (đổi tên chưa có hiệu lực). Bãi ghi nhận Q-HKG-192 phần này.
- **HKG_GME_98:** Bật → nhập tiêu đề → Tắt → Bật lại → **giữ** tiêu đề (kể cả sau Lưu khi Tắt rồi mở lại Bật).
- **HKG_GME_75, HKG_GME_82, HKG_GME_83, HKG_GME_89, HKG_GME_92, HKG_GME_94, HKG_GME_99, HKG_GME_100:** Kỳ vọng TC đúng (như `tc-data/gme-a.js` / `gme-b.js`).
- **Hệ quả:** `tc-data/gme-a.js`, `gme-b.js`, `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-05.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.

### D-113 · Confirm list 10 UNCONFIRMED (GME_103/104/105/108/111/112/114/115/116/117) + rule cắt khoảng trắng — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **Rule chung (áp mọi module HKG):** mọi ô nhập liệu / tên / tiêu đề — **khoảng trắng đầu và cuối phải cắt** khi lưu (và khi tìm nếu có áp R-4). Giữ khoảng trắng → Failed. **Cấm hỏi lại** «cắt hay giữ». Cùng tinh thần D-111 (`GME_37`), D-108 (`QTP_106` lý do vắng), R-4 / R-10 / R-22.
- **HKG_GME_103:** Tiêu đề email khoảng trắng đầu/cuối → Lưu → **cắt**. Bãi ghi nhận Q-HKG-196 phần cắt/giữ tiêu đề.
- **HKG_GME_104, HKG_GME_105, HKG_GME_108, HKG_GME_111, HKG_GME_112, HKG_GME_114, HKG_GME_115, HKG_GME_116, HKG_GME_117:** Kỳ vọng TC đúng (như `tc-data/gme-b.js`).
- **Hệ quả:** `tc-data/gme-b.js`, `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-06.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung / hỏi lại cắt-giữ khoảng trắng.

### D-114 · Confirm list 10 UNCONFIRMED (GME_118/119/120/121/122/123/125/126/127/128) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng TC đúng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_GME_118 … HKG_GME_128 (10 ID trên):** Kỳ vọng TC đúng. `HKG_GME_120` áp D-113 (từ khóa tìm có khoảng trắng đầu/cuối → cắt, ra đúng mẫu).
- **Hệ quả:** `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-07.json` (+ chỉnh `gme-b.js` GME_120 nếu còn GN cắt/giữ). Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.

### D-115 · Confirm list 10 UNCONFIRMED (GME_129…138) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_GME_137:** Dán từ Word (đậm, bảng, ảnh) → **giữ nguyên định dạng Word**. Bãi ghi nhận Q-HKG-197 phần này.
- **HKG_GME_129, HKG_GME_130, HKG_GME_131, HKG_GME_132, HKG_GME_133, HKG_GME_134, HKG_GME_135, HKG_GME_136, HKG_GME_138:** Kỳ vọng TC đúng (như `tc-data/gme-b.js`).
- **Hệ quả:** `tc-data/gme-b.js`, `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-08.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.

### D-116 · Confirm list 10 UNCONFIRMED (GME_139/140/141/147/149/150/151/152/153/154) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng TC đúng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_GME_139, HKG_GME_140, HKG_GME_141, HKG_GME_147, HKG_GME_149, HKG_GME_150, HKG_GME_151, HKG_GME_152, HKG_GME_153, HKG_GME_154:** Kỳ vọng TC đúng (như `tc-data/gme-b.js`).
- **Hệ quả:** `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-09.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.

### D-117 · Confirm list 10 UNCONFIRMED (GME_155 · SDC_05/06/10/60/62/82/83/97/99) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng TC đúng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_GME_155, HKG_SDC_05, HKG_SDC_06, HKG_SDC_10, HKG_SDC_60, HKG_SDC_62, HKG_SDC_82, HKG_SDC_83, HKG_SDC_97, HKG_SDC_99:** Kỳ vọng TC đúng (như `tc-data/gme-b.js` / `sdc-*.js`).
- **Hệ quả:** `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-10.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.

### D-118 · Confirm list 10 UNCONFIRMED (SDC_105/111–116/120/121 · TVT_50) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng TC đúng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_SDC_105, HKG_SDC_111, HKG_SDC_112, HKG_SDC_113, HKG_SDC_114, HKG_SDC_115, HKG_SDC_116, HKG_SDC_120, HKG_SDC_121, HKG_TVT_50:** Kỳ vọng TC đúng (như `tc-data/sdc-*.js` / `tvt-*.js`).
- **Hệ quả:** `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-11.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.

### D-119 · Confirm list 10 UNCONFIRMED (TVT_77/79/86/87/89/90/95/96/97/98) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng TC đúng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_TVT_77, HKG_TVT_79, HKG_TVT_86, HKG_TVT_87, HKG_TVT_89, HKG_TVT_90, HKG_TVT_95, HKG_TVT_96, HKG_TVT_97, HKG_TVT_98:** Kỳ vọng TC đúng (như `tc-data/tvt-*.js`).
- **Hệ quả:** `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-12.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.

### D-120 · Confirm list 5 UNCONFIRMED cuối (TVT_99/108/110/111 · DN_05) — 03/12/2026
- **Ai trả lời:** QA Phuong (chat 03/12/2026) — chốt kỳ vọng; chưa đo lại → `CONFIRMED_NEEDS_MEASUREMENT` (D-106: không PASS giả).
- **HKG_TVT_108:** Tệp **đã duyệt** → nút «Duyệt» **disabled**. Sau **Hủy duyệt** → nút «Duyệt» bật lại, **duyệt tiếp được**. Bãi ghi nhận Q-HKG-210 phần duyệt lần hai / hủy trên chưa duyệt của case này.
- **HKG_TVT_99, HKG_TVT_110, HKG_TVT_111, HKG_DN_05:** Kỳ vọng TC đúng (như `tc-data/tvt-b.js` / dn).
- **Hệ quả:** `tc-data/tvt-b.js`, `QA-DECISIONS.json`, `RUN-STATUS.json` / `.csv`, `CURRENT-RESULTS.json`, `_confirm-batch-13.json`. Đo lại rồi mới chấm Pass/Fail. Cấm hỏi lại cùng nội dung.
- **Ghi chú:** Hết danh sách UNCONFIRMED chờ confirm kỳ vọng (pending confirm = 0).

### D-122 · Vòng đời VDP NEED_START đo lại 07/12/2026 (seed Công bố → Bắt đầu)
- **Ai đo:** automation `run-w2-vdp-start.js` · URL `https://imeeting.ddns.net` · Q-HKG-106 đã đóng (D-32) nên được Bắt đầu phiên.
- **Chốt kỳ vọng (cập nhật `tc-data/vdp.js`, xuất Excel giữ K/L):**
  - **HKG_VDP_41 / Q-HKG-95 (bắt đầu sớm):** chặn — toast «Không thể bắt đầu phiên họp ngoài khung thời gian đã cấu hình…»; vẫn Công bố.
  - **HKG_VDP_46 / Q-HKG-95 (quá giờ):** không bấm Kết thúc → tự **Hoàn thành** (status=3). Cửa sổ đo ngắn (start +2′ / end +5′) đủ.
  - **HKG_VDP_36 / Q-HKG-48:** Đang diễn ra → **không** có «Hủy phiên họp» ở footer Sửa.
  - **HKG_VDP_39:** `thu_ky` **có** «Bắt đầu phiên họp» và bắt đầu được → Đang diễn ra.
  - **HKG_VDP_47:** Hoàn thành → không còn nút «Lưu» (D-09).
  - **HKG_VDP_59 / 60:** không có nút Xóa trên dòng (Quản trị/Copy/Edit) khi Đang diễn ra / Hoàn thành; phiên còn.
- **Còn OBSERVED (chưa cứng Pass/Fail):** VDP_49 (Địa điểm), 51–53 (nội dung), 70/79/80 — harness/ghi nhận; không bịa kỳ vọng.
- **Login UI 07/12:** OIDC `hopkhonggiay` form `#loginForm` — nút `.auth-btn-primary` «Đăng nhập»/«Login»; ô user/pass `readonly` tới khi focus. Harness: `w3-lib.js` / `run-p0-lib.js`.
- **Hệ quả:** `tc-data/vdp.js`, `_w2.js` (SC_CHAY), `decisions.md`; `node …/xuat-testcase-excel.js`. Cấm hỏi lại Q-95/48 phần đã đo.

### D-121 · Q-HKG-273 + đóng SPEC nhãn cũ (confirm QA 07/12/2026)
- **Ai trả lời:** QA Trang (chat 07/12/2026).
- **Q-HKG-273 (ĐÃ ĐÓNG):** Gắn phiếu vào ND1 trong phiên + Lưu thành công → cột **Nơi sử dụng vẫn «Độc lập»** (không đổi thành «Phiên họp: …» / «Phiên họp / Nội dung: …»). Kỳ vọng TC PLP_05 / PLP_14 cập nhật theo; lượt đo cũ readback «Độc lập» khớp → **PASS**. Không log bug vì giữ Độc lập.
- **Desk-close PASS theo đo đã có + quyết định đã chốt:**
  - `HKG_PH_123` / `HKG_PH_124` — R-26 / Q-67: unauthorized đúng; `quan_ly` thấy Thêm/Sửa/Xóa.
  - `HKG_KM_33` · `HKG_DSP_40` · `HKG_DSP_50` · `HKG_DSP_88` — bỏ nhãn «ghi số đo / OBSERVED»; chấp nhận số đo đã có → **PASS** (chỉ còn Pass/Fail).
  - `HKG_DSP_90` · `HKG_QTP_62` · `HKG_QTP_69` — chấp nhận UI quan sát → **PASS**.
  - `HKG_PLP_05` · `HKG_PLP_14` — theo Q-273 ở trên.
- **Đo lại Pass/Fail (không còn BLOCKED SPEC):** `HKG_KM_16` (D-79: chuyển trang phải giữ check), `HKG_KM_34` (D-41: tìm không phân biệt HOA/thường).
- **Giữ nguyên:**
  - `HKG_LPH_149` — Not test / BLOCKED ACCOUNT: chưa có TK «chỉ xem» (R-26); không bịa tài khoản.
  - `HKG_GME_103`/`104`/`105`/`108`/`111` — giữ BLOCKED GATE (D-44 mail sink); Q-25 đã đóng không ủy quyền Save+mail không sink.
- **Hệ quả:** `pending/README` xóa Q-HKG-273; `README.md` PLP50 lấp ⚠; `tc-data/plp-a.js`; `QA-DECISIONS.json`; sync sổ. Cấm hỏi lại Q-273.

### D-123 · HKG chốt tag diễn biến, hết giờ, HDSD đăng nhập, tài liệu riêng — 24/12/2026
- **Ai trả lời:** QA Phuong (chat 24/12/2026), sau khi HKG chốt. Cấm hỏi lại cùng nội dung.
- **1. Tag tên trong diễn biến:** Tên người gửi là người **thực sự gửi**. Người được tag không thành tác giả. Trong khung chat, tên được tag hiện **sau** / trong nội dung và phải **phân biệt rõ** với tên người gửi, không để nhầm hai tên. Ví dụ: Chủ trì tag chị Hương rồi bảo trình bày → tác giả vẫn là Chủ trì; tên chị Hương là người được tag. Thay kỳ vọng DBPH_68 / `HKG_DBP_08` cũ («tên người thêm = người được nhắc»).
- **2. Nội dung hết giờ:** **Không tự kết thúc**. Chỉ **cảnh báo**. Tới giờ mà nội dung còn đang diễn ra là đúng hướng mới; thiếu cảnh báo là lệch. Thay câu D-89 «phiên và nội dung phải tự kết thúc» và kỳ vọng ticket L-101 #8495 ở phần nội dung. Phiên tự «Hoàn thành» khi quá giờ (`HKG_VDP_46`) giữ nguyên — phần đó không bị D-123 đảo. **Cập nhật D-124:** QA đánh Done phần không tự kết thúc.
- **3. HDSD:** Phải đăng nhập mới xem được Hướng dẫn sử dụng, nên mục hướng dẫn **Đăng nhập** trong HDSD là thừa. **Bỏ** phần đó khỏi HDSD.
- **4. Tài liệu riêng (không công khai / chỉ cấp một số người):** Chỉ **người tải tài liệu** và **người được cấp** được nhìn thấy. Chủ trì, Thư ký, và bất kỳ ai khác không được cấp thì **không** được nhìn thấy. Không có ngoại lệ theo vai trò. **Cập nhật D-124:** chỉ người **được cho xem** mới thấy; Chủ trì và Thư ký không được.
- **Hệ quả:** `tc-data/dbp.js` (`HKG_DBP_08`, `HKG_DBP_09`), `tc-data/dhp.js` (`HKG_DHP_20`, `HKG_DHP_28`), `tc-data/tlt-a.js` (`HKG_TLT_42`), `tc-data/tl-update-221026.js` (`HKG_TLT_117`), `tc-data/tlp-a.js` (`HKG_TLP_05`, `HKG_TLP_31`), `tc-data/qtp-b.js` (`HKG_QTP_66`), `run-wave3-db.js`, `run-wave3-dh-timer.js`. Đo lại rồi mới chấm. Chưa log bug trong lượt chốt này. UI 12/2026 giới hạn xem theo **nhóm**, không theo từng file.

### D-124 · QA làm rõ hết giờ và tài liệu riêng — 24/12/2026
- **Ai trả lời:** QA Phuong (chat 24/12/2026). Cấm hỏi lại cùng nội dung.
- **2. Nội dung hết giờ — Done:** Nội dung có thể kéo dài hơn ngoài dự tính, nên **không** bắt nội dung tự kết thúc khi hết giờ. Chỉ cần **hiện cảnh báo**. Phần «nội dung không tự kết thúc» không còn là lỗi. L-101 #8495 kỳ vọng cũ «nội dung phải tự kết thúc» không còn dùng.
- **4. Tài liệu riêng:** Chỉ người **được cho xem** mới được thấy. Chủ trì và Thư ký **không** được xem nếu không nằm trong danh sách được cho xem. Không ngoại lệ theo vai trò. Thay câu D-123 «người tải và người được cấp».
- **Hệ quả:** `decisions.md` D-123 mục 2 và 4, `not-a-bug.md`, `defects/BUG-LIST.md` L-101, `tc-data/dhp.js` (`HKG_DHP_28`), `tc-data/tlt-a.js` (`HKG_TLT_42`), `tc-data/tlp-a.js` (`HKG_TLP_05`, `HKG_TLP_31`), `tc-data/qtp-b.js` (`HKG_QTP_66`), `tc-data/tl-update-221026.js` (`HKG_TLT_117`), `run-wave3-dh-timer.js`. Chưa đóng ADO #8495 trong lượt này. Chưa log bug tài liệu riêng.

### D-125 · Kỳ vọng QA nêu khi log bug HKG — 28/12/2026
- **Ai trả lời:** QA Phuong (chat 28/12/2026).
- **Bắt đầu phiên họp:** Chỉ người được phân làm Chủ trì hoặc Thư ký của phiên mới được bắt đầu phiên; người tham dự không được. Việc bắt đầu được từ màn quản trị được log ở L-240 #9452. QA xác nhận lại cùng ngày: `admin_A` không được phân Chủ trì / Thư ký cũng không được bắt đầu từ panel Quản trị. Đã sửa `HKG_VDP_37`, `HKG_VDP_69` (admin không bắt đầu được), `HKG_VDP_41` (người bấm là `chu_tri`), `HKG_VDP_34`, `HKG_VDP_42` (`admin_A` làm Chủ trì để kiểm theo trạng thái), `HKG_VDP_39`, `HKG_VDP_40` (chờ qua giờ bắt đầu) và bước dựng bắt đầu phiên của các case VDP, `HKG_DSP_60`, `HKG_QTP_12`, nhóm MOI.
- **Tìm thành phần theo email:** Tài khoản chưa có tên chỉ hiển thị email, nên cần cho tìm thành phần tham dự theo email. Log ở L-247 #9459.
- **Hệ quả:** L-236…L-250 (#9448…#9462). Các mục D-123 / D-124 đã log: tag diễn biến #9454, cảnh báo nội dung hết giờ #9455, tài liệu riêng #9456, HDSD Đăng nhập #9457. Tài liệu riêng: đã sửa `HKG_TLT_132` và `HKG_QTP_66` để chủ trì, thư ký không được cấp quyền thì không thấy; `HKG_TLT_133` cấp quyền xem cho chủ trì trước khi chủ trì tải file; cập nhật `run-full-tl-d102.cjs`.
