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
| R-21 | **Phiên Đã kết thúc / Hoàn thành chỉ đọc** (D-09): không thêm thành phần, không sửa diễn biến, tài liệu chỉ xem / tải, ghi chú không sửa. | 126 · 128 · 163 |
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
| R-27 | **Thành phần phiên:** Thư ký **không bắt buộc**, **tối đa 1**, **loại trừ Chủ trì** (QA cập nhật D-64/D-72, thay vế bắt buộc cũ) (CHNND_60–63 Pass) · một người không giữ hai vai trong thành phần (Note Ủy quyền: «một thành phần chỉ nhận một vai trò»); vai chuẩn bị / duyệt tài liệu cộng thêm → quyền = **hợp** các vai; tự duyệt tài liệu của mình: ghi nhận · **Giấy mời không bắt buộc khi tạo phiên** theo QA chốt 20/10/2026 tại D-58 (thay kết luận cũ dựa CHNND_158) · tạo phiên theo quyền được cấp (Update 17/07: người không có quyền QL lịch chỉ được Gửi duyệt). | 80 · 88 · 89 · 93 · 255 |
| R-28 | **Vòng đời phiên:** bắt đầu trước giờ → chặn, «Không thể bắt đầu phiên họp ngoài khung thời gian đã cấu hình…» (DHPH_23 Pass) · quá giờ chưa Kết thúc: ghi nhận · phiên Đang diễn ra: **không đổi Địa điểm và trạng thái**; còn thời gian trống → kéo dài, không duyệt lại; trùng phòng → cảnh báo «Thời gian của phiên họp trùng…», Gửi duyệt cho QL lịch đơn vị (người có quyền Duyệt, D-24), phiên **vẫn Đang diễn ra**; tới giờ kết thúc cũ mà chưa duyệt → kết thúc theo giờ cũ (DHPH_30–31 Pass) · phiên Công bố: đổi **thời gian / địa điểm → duyệt lại**, đổi thứ khác mà giữ hai thứ đó → không (CHNND_164); thông báo lại thành phần khi đổi địa điểm / thời gian / nội dung / giấy mời (Update 17/07) · Hủy: chỉ phiên Công bố, có nhập lý do, thông báo mọi thành phần; Bản nháp / Chờ duyệt / Từ chối / Đã hủy thì **xóa thẳng** · trùng phòng cùng giờ: cảnh báo; timeline phòng không thấy trên UI → ghi nhận. | 95 · 96 · 97 · 99 · 101 · 116 |
| R-29 | **Nội dung phiên:** giờ mặc định = ngày giờ phiên · mỗi nội dung có giờ riêng, **tổng ≤ phiên**, vượt → báo đỏ · đổi giờ phiên → giờ nội dung **dời theo** · bỏ nút Đồng bộ từng nội dung, «Bật đồng bộ thành phần / tài liệu / phiếu» ở chi tiết nội dung mặc định Bật (Update 17/07; chép một lần — R-23). | 102 |
| R-30 | **Ủy quyền & màn chờ:** đã ủy quyền thì **không Báo vắng** (chỉ hủy / đổi người — UseCase); Xác nhận tham gia hoặc Báo vắng của người đã ủy quyền **hủy ủy quyền** (MTT_33, MTT_36 Pass) · Lưu khi chưa chọn người nhận: **chặn** (UseCase: bắt buộc chọn) · đơn vị ủy quyền nhiều người trong đơn vị: được; cá nhân nhiều người nhận: ghi nhận · người đã xác nhận Tham gia **không nhận được** ủy quyền (Note 18.09) · **người được ủy quyền được ủy quyền tiếp** (Note 18.09, MTT_6; ma trận dòng 6 thiếu cột → Spec mismatch) · cá nhân ủy quyền cho đơn vị cũng được mời: hợp lệ (Phân tích ủy quyền R7), cách hiển thị ghi nhận · trạng thái đơn vị **theo người đại diện** (Note 20.11 mới hơn MTT_54 → MTT_54 Spec mismatch); đơn vị «Chưa phản hồi» thì không xóa ủy quyền · «Ủy quyền cá nhân» (ma trận) = nút «Ủy quyền thay mặt» (MTT_63) · «Ủy quyền đơn vị» chỉ người đại diện; đại diện = QL lịch đơn vị (D-26); tên nút theo UI · đăng ký phát biểu thay đơn vị do **thành viên được chọn tham dự** thực hiện · nhãn trạng thái theo 4 nhãn chú thích lịch; nhãn sau Báo vắng / ủy quyền: ghi nhận · phiên Đã hủy / Hoàn thành: khóa mọi nút (R-21); phiên Đang diễn ra còn «Tham gia phiên họp» (ma trận dòng 7), còn lại ghi nhận · bộ đếm khi mời cả đơn vị lẫn cá nhân, phiên Chờ duyệt mở màn chờ, kênh thông báo cho người nhận ủy quyền chưa được mời: ghi nhận (chuông theo R-12). | 109 · 110 · 111 · 112 · 115 · 118 · 120 · 121 · 122 · 123 · 265 |
| R-31 | **Diễn biến:** Chủ trì và Thư ký Thêm / Sửa / Xóa **mọi** diễn biến — ma trận dòng 52 không giới hạn «của mình» (DBPH_2 Pass). | 127 |
| R-32 | **Tài liệu — luồng duyệt:** chủ đề bật **Tự động duyệt** → tài liệu **không** qua người duyệt chung, ô người duyệt chủ đề bị khóa (TLPH_47 Pass, Note 02/08; TLPH_13 áp cho chủ đề không tự động duyệt) · Chủ trì / Thư ký thêm tài liệu → mặc định **Đã duyệt**, thành phần khác → **Chờ duyệt** (Phân tích nghiệp vụ) · người chuẩn bị chỉ thao tác tài liệu được giao (TLPH_4) · Hỗ trợ **không** thêm tài liệu (ma trận dòng 16, 28, 39; TPTDt_117 → Spec mismatch) · Duyệt / Từ chối / **Hủy duyệt** do Chủ trì, Thư ký, Người duyệt (ma trận dòng 45) · **Thu hồi** tài liệu cá nhân Chờ duyệt do chính chủ (TLCN_139–142 Pass); xóa chỉ khi **chưa gửi / đã thu hồi** (TLCN_144, 148 Pass → README §4.2 đúng) · tài liệu Bị từ chối: người tải + Chủ trì / Thư ký / Người duyệt thấy (ma trận dòng 24, 43) · chuyển trạng thái ngoài luồng, «Bản nháp» / «Thu hồi» không có trên bộ đếm, chủ đề bật «Chuẩn bị sau công bố» chặn bằng cách nào, chủ trì xóa tài liệu thành viên: ghi hành vi thật. | 136 · 141 · 143 · 150 · 151 · 158 · 160 · 161 · 162 · 164 |
| R-33 | **Panel Quản trị:** chủ trì / thư ký / quản trị được gán vào phiên có **nút Quản trị khi hover lịch** (Note 20.11); người duyệt / chuẩn bị tài liệu vào từ **thông báo / danh sách phiên** (Note 04.10) · phiên **phải hiện trên Lịch họp cá nhân** của người duyệt / chuẩn bị (UC lịch họp) — build không thấy → **Potential Failure** → `analyze-failure` · Bản nháp / Chờ duyệt không mở (MHQT_1: «đã công bố») · Đã hủy / Hoàn thành chỉ đọc (R-21) · «Người quản trị cuộc họp» = vai trò hệ «Quản trị phiên họp» (D-35). | 49 · 146 · 147 · 252 |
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
- Một người không được đồng thời là Chủ trì và Thư ký của cùng phiên. Có thể chỉ có Chủ trì, không bắt buộc Thư ký. Đóng hai vế này của Q-HKG-88; số lượng tối đa mỗi vai trò đã chốt tại D-72. Ảnh hưởng TSP_86/TSP_87; không coi quan sát cũ bắt buộc thư ký là yêu cầu.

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
- **Chốt:** QA trả lời «chỉ có 1 chủ trì và 1 thư kí» cho câu hỏi số lượng tối đa, đồng thời yêu cầu cập nhật toàn bộ hồ sơ và Excel.
- Mỗi phiên có một Chủ trì, tối đa một Thư ký. Giữ quy tắc D-64: Chủ trì và Thư ký khác người; Thư ký không bắt buộc. Đây là giới hạn số lượng, không tự thay đổi quyết định cho phép Thư ký trống.
- Đóng nốt vế số lượng của Q-HKG-88; ảnh hưởng TSP_82/TSP_88. Cập nhật gia tăng kỳ vọng và nguồn testcase, không tạo verdict thực thi mới khi chưa chạy.
- Rà soát lệch hồ sơ: D-67 chỉ chốt phần xem; quyền Chủ trì/Thư ký sửa/xóa mọi kết luận đã có ở D-36 R-35, không hỏi lại Q-HKG-208.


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
