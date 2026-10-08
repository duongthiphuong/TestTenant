# Phân tích ảnh hưởng — hệ HKG đổi sang FE «iMeeting» (2026-10-06)

> `K-06`: Thay đổi → **phân tích ảnh hưởng (file này)** → QA duyệt → chỉ sửa phần bị ảnh hưởng.
> Bộ TC: `_luu-tru-UI-cu/testcase_HKG_shared_20260828.xlsx` (427 TC, sinh từ `_luu-tru-UI-cu/tc-data/*.js`) — đã chuyển vào lưu trữ 2026-10-06.
>
> **Trạng thái 2026-10-06:** QA duyệt `tất cả` → #1–#4 **đã sửa** + sinh lại xlsx (ID giữ nguyên; so từng ô: chỉ cột Điều kiện tiên quyết đổi đồng loạt do #1, các cột khác đổi đúng 19 TC đã sửa). Q-HKG-41 → `D-22` (tạo lại 7 user), Q-HKG-43 → `D-21` (seed fixture `QA-AUTOTEST-FIX-*`). Q-HKG-42, 44–47 ở `pending/`.

## Dấu vân tay môi trường (E-02)

| | |
|---|---|
| URL | `https://hopkhonggiay.ddns.net` |
| Phiên bản | không lộ qua header · bundle FE `/assets/app-DwoJ0KKB.js` |
| Thời điểm khảo sát | 2026-10-06 04:55–07:10 UTC |
| Tài khoản | `admin_A` (chỉ đọc — không lưu/sửa/xoá dữ liệu nào) |
| Bằng chứng | `results/survey-new-ui-admin_A-2026-10-06T06-39-52/` · `results/survey-new-ui-meeting-admin_A-2026-10-06T06-48-42/` · `results/recheck-7981-7982-precheck-2026-10-06T04-55-42/` |

## 1. Hệ đã đổi gì (quan sát được)

| Hạng mục | Trước (≤ 2026-09-17) | Nay |
|---|---|---|
| Lối vào | `/Account/Login` → app | Landing «Họp thông minh - iMeeting» → **`/auth/login`** (OIDC) → `/admin` |
| Route | `/meetings` · `/scheduler` · `/meetingRooms` · `/meetingTypes` · `/meetingGuests` · `/votings` · `/surveys` · `/DocumentLibrary` · `/scheduler-organization-unit` | `/admin/meetings` · `/admin/scheduler` · `/admin/meeting-rooms` · `/admin/meeting-types` · `/admin/meeting-guests` · `/admin/votings` · `/admin/surveys` · `/admin/document-library` · `/admin/scheduler-organization` · `/admin/organization-unit-calendar-managers` |
| Route cũ | 200 | **404** |
| Thư viện UI | Syncfusion grid | **Ant Design** (lưới/nút/tab); lịch vẫn Syncfusion |
| Menu | (theo SM_95–105) | Trang chủ · **Quản lý phiên họp** › Phiên họp / Loại phiên họp / Phòng họp / Khách mời / Lịch họp cá nhân / Lịch họp đơn vị · **Quản lý phiếu** › Mẫu phiếu (+ `/admin/surveys` «Danh sách phiếu lấy ý kiến») · Thư viện tài liệu · QL lịch đơn vị · Tải ứng dụng |
| Tài khoản | 8 alias đăng nhập được | **Chỉ `admin_A`**; 7 alias còn lại «Invalid username or password!» |
| Dữ liệu | `QA_QC2`, `QA_Qc`, các phiên `QA-AUTOTEST-*` | **Không còn** — thay bằng dữ liệu demo `[DEMO-5] …` |

**Panel Quản trị phiên** (nút bánh răng `aria-label="Quản trị"`, URL `?administrationMeetingId=`):
tab **Tài liệu** (Tổng / Đã duyệt / Từ chối / Chờ duyệt · Duyệt · Từ chối · cột Thành phần chuẩn bị, Hạn truy cập) ·
tab **Phiếu biểu quyết** (Công bố · Xem kết quả · Chạy phiếu) · tab **Thành phần tham dự** (Tổng / Tham gia / Vắng mặt / Chưa phản hồi).
Đầu panel có nút **Bắt đầu phiên họp** (phiên Công bố) / **Kết thúc phiên họp** (phiên Đang diễn ra).

**Form Thêm mới** (đã mở, không lưu):
- Phiên họp: Loại phiên họp* · Người tạo · Trạng thái · Tiêu đề* · Địa điểm* · Ngày/Giờ bắt đầu* · Ngày/Giờ kết thúc* · Nội dung; tab Thông tin / Nội dung / Tài liệu / Phiếu lấy ý kiến / Sơ đồ chỗ ngồi; nút Tạo mới giấy mời · Tải lên giấy mời · Cấu hình gửi Email
- Loại phiên họp: Tên · Mô tả · Địa điểm mặc định · Trạng thái · Thành phần mặc định (Chủ trì / Thư ký / Người tham gia / Khách mời / Người hỗ trợ)
- Phòng họp: Mã phòng họp · Tên phòng · Trạng thái · Kinh độ · Vĩ độ · Sơ đồ phòng họp (chọn từ thư viện / kéo thả ảnh) — **không có Sức chứa**
- Khách mời: Ảnh · Họ và tên · Ngày sinh · Giới tính · Trạng thái hoạt động · Đơn vị · Chức vụ · SĐT · Email · Nhận lịch họp qua Email
- Mẫu phiếu: Tiêu đề* · Mô tả · Chọn 1 / nhiều phương án · Nội dung biểu quyết* · Thêm vấn đề · Nhân bản; lưới không có cột Trạng thái

## 2. Ảnh hưởng lên 427 TC

| Vùng | Số TC (ước) | Ảnh hưởng | Sửa được ngay? |
|---|---|---|---|
| **A** · Tiền đề chung `PRE_ACC` / `PRE_SCHEDULER` / `PRE_MEETINGS` | cả 427 (chuỗi dùng chung) | URL đăng nhập + route | ✓ đã khảo sát |
| **B** · Admin smoke & CRUD (SM_84/85/95–100, REG_161–168, 192–219, 232–241) | ~55 | đổi route/menu; TC phần lớn mô tả ở mức hành động nên **nội dung giữ nguyên** | ✓ phần route/menu |
| **C** · Quản trị phiên (SM_73/74, REG_139–160) | ~24 | tab/counter khớp hệ mới; **fixture `QA_Qc`/`QA_QC2` đã mất**; phần lớn TC chạy bằng `chu_tri` | một phần — fixture cần QA chốt |
| **D** · Cần tài khoản không phải admin (thành viên, chủ trì, thư ký, hỗ trợ, QL lịch, ủy quyền…) — màn chờ, trong phiên, điểm danh, phát biểu, vote, ủy quyền, ghi chú | **~250** | lúc phân tích **không khảo sát được** UI phía người dự. Đã có lại tài khoản (`D-22`) → cần một lượt khảo sát phía người dự rồi mới phân tích tiếp | ✗ chưa — lượt sau |
| **E** · Màn/tính năng không thấy trên hệ mới | ~25 | xem §3 | ✗ cần khách trả lời (`K-01`) |
| **F** · Mobile APK (SM_03/06/21, checklist APK) | — | APK có trỏ hệ mới không — chưa rõ | ✗ |

## 3. Đề xuất sửa — QA chọn `tất cả` / `#1,#3` / `trừ #2` / `bỏ qua`

### Sửa được ngay (đã quan sát thực tế)

**#1 · Tiền đề chung `tc-data/_chung.js`** (lan ra mọi TC)
- `PRE_ACC` dòng 2 → `- Môi trường https://hopkhonggiay.ddns.net/ — đăng nhập qua `/auth/login` (nút «Đăng nhập» trên landing iMeeting); app nằm dưới `/admin/…` (hoặc app mobile trỏ cùng hệ)`
- `PRE_SCHEDULER` / `PRE_MEETINGS`: `/scheduler` → `/admin/scheduler`, `/meetings` → `/admin/meetings`

**#2 · Đổi route trong ~20 dòng TC** (`bo-sung-missing-jordan.js:106,109,115` · `bo-sung-shell-ui.js:68,155,160` · `bo-sung-ui-gap.js:151,278,284,287,308,353,356` · `reg-catalog.js:882` · `reg-overrides.js:21,172` · `_reg-builder.js:81`):
`/meetings` → `/admin/meetings` · `/scheduler` → `/admin/scheduler` · SM_84 bước 1 `/` → `/admin`. Giữ nguyên nhánh «AccessDenied → BLOCKED».

**#3 · Đường menu SM_95–100** (`bo-sung-admin-smoke.js`):
| TC | Bước 2 hiện tại | Thay bằng |
|---|---|---|
| SM_95 | menu **Quản lý loại phiên họp** | **Quản lý phiên họp › Loại phiên họp** (`/admin/meeting-types`) |
| SM_96 | **Quản lý phòng họp** | **Quản lý phiên họp › Phòng họp** (`/admin/meeting-rooms`) |
| SM_97 | **Quản lý khách mời** | **Quản lý phiên họp › Khách mời** (`/admin/meeting-guests`) |
| SM_98 | **Quản lý mẫu phiếu** | **Quản lý phiếu › Mẫu phiếu** (`/admin/votings`) |
| SM_99 | **Quản lý phiếu biểu quyết** | **Quản lý phiếu › Phiếu lấy ý kiến** — trang tiêu đề «Danh sách phiếu lấy ý kiến» (`/admin/surveys`) |
| SM_100 | **Thư viện tài liệu** | giữ, thêm URL `/admin/document-library` |

**#4 · SM_73/74 — mô tả panel Quản trị** (`bo-sung-ui-gap.js:353–356`): bước 2 «Nhấn nút **Quản trị** (biểu tượng bánh răng) trên dòng phiên»; bước 3 giữ `administrationMeetingId=` (đã xác nhận hệ mới dùng); SM_74 kỳ vọng thêm «ghi counter Tổng / Đã duyệt / Từ chối / Chờ duyệt».
→ Fixture `QA_Qc` thay bằng gì: **chờ #Q-HKG-43**.

### Không tự sửa — đưa vào `pending/` (mã mới, nối tiếp Q-HKG-40)

| Mã | Câu hỏi | TC bị ảnh hưởng |
|---|---|---|
| **Q-HKG-41** | Tài khoản 7 vai trò (`chu_tri`, `thu_ky`, `ho_tro`, `thanh_vien`, `quan_ly`, `nguoi_duyet_tl`, `nguoi_uy_quyen`) trên hệ mới là gì? | vùng D ~250 TC + L-02 |
| **Q-HKG-42** | Bản build iMeeting có mã phiên bản/commit nào; đã gồm fix #7981/#7982/#7985 chưa? | recheck L-01/L-02/L-03 |
| **Q-HKG-43** | Fixture đọc-only thay `QA_Qc`/`QA_QC2`: dùng phiên demo `[DEMO-5] …` hay QA tự tạo `QA-AUTOTEST-FIX-*` (phải đăng ký đủ 4 điều kiện `D-01`)? | SM_73/74, REG_139–160, REG_294… |
| **Q-HKG-44** | Phòng họp bỏ trường **Sức chứa** (form mới chỉ có Mã · Tên · Trạng thái · Kinh độ · Vĩ độ · Sơ đồ) — bỏ hẳn hay chưa làm? | REG_203, REG_211, REG_211_1…5 (7 TC) |
| **Q-HKG-45** | Các màn không còn trên menu hệ mới: Cấu hình biểu mẫu · Cơ cấu tổ chức · Cập nhật APK · Nhật ký bảo mật · Người dùng (chỉ còn trang MVC cũ `/Identity/Users`) — bỏ, chuyển chỗ, hay chưa làm? | SM_101–105, REG_242–245, REG_258–267 |
| **Q-HKG-46** | Header mới không thấy **chuyển ngôn ngữ EN/VI** và **chọn giao diện Sáng/Tối** — bỏ hay chưa làm? | SM_78, SM_79, REG_268–271 |
| **Q-HKG-47** | Mẫu phiếu không còn cột/thao tác **Trạng thái** — bỏ «kích hoạt/vô hiệu mẫu»? | REG_166 |

TC trong các nhóm trên **giữ nguyên nội dung**; khi chạy sẽ ra `BLOCKED` kèm mã câu hỏi tương ứng. Không xoá TC nào trước khi có trả lời.

### Không phải sửa TC — dấu hiệu lỗi sản phẩm (chạy TC sẽ ra FAIL → `analyze-failure` → Cổng 3)

| Quan sát | TC sẽ bắt | Ghi chú |
|---|---|---|
| Lịch hiển thị nhãn **tiếng Anh** «Today / Day / Week / Month / Year / Agenda» (locale vi) | SM_06, SM_70, ui-gap scheduler | TC kỳ vọng «Hôm nay / ngày / Tuần / tháng / Năm / Chương trình nghị sự» — **không** sửa TC theo hệ |
| Route lạ dưới `/admin/*` → trang **trắng**, không có trang 404 | SM_86 | |
| `/Account/Manage` → **500** | SM_81 | |
| `/Abp/ServiceProxyScript` → **500** mọi trang · 2 ảnh logo/nền 404 | — | ghi nhận môi trường |

### Đề xuất thêm mới — cần blueprint riêng (`K-05`, không sinh ở lượt này)

- Landing page iMeeting + luồng `/auth/login` (OIDC)
- **Bắt đầu / Kết thúc phiên họp từ panel Quản trị** (admin) — khác luồng chủ trì trong SM_08
- Tài liệu phiên: cột **Thành phần chuẩn bị**, **Hạn truy cập**
- Thư viện tài liệu: **Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu · Thư mục mới**
- Loại phiên họp: **Thành phần tham gia mặc định** · Địa điểm mặc định
- Phòng họp: **Kinh độ / Vĩ độ**
- QL lịch đơn vị (`/admin/organization-unit-calendar-managers`)

## 4. Tác động ngoài TC (để biết, chưa làm)

- Mọi script tự động (`run-*.js`, `probe-*.js`, `_probe_*.js`) dùng route cũ + selector Syncfusion (`.e-row`, `#txt-search`) — **hỏng toàn bộ**, cần viết lại khi chạy lại.
- `testproject.yml`, `README.md` §môi trường, mục fixture `QA-AUTOTEST-*` (SKIP_CLEANUP 09-17) cần cập nhật — làm qua `update-knowledge` sau khi QA chốt.

---

## 5. Khảo sát phía người dự (2026-10-06, sau khi có lại tài khoản — `D-22`)

**Dấu vân tay:** `https://hopkhonggiay.ddns.net` · 2026-10-06 07:53–08:25 UTC · `chu_tri` `thu_ky` `thanh_vien` `ho_tro`
`nguoi_duyet_tl` `nguoi_uy_quyen` `quan_ly` `admin_A` · bằng chứng `results/survey-participant-2026-10-06T07-53-59/` ·
`results/survey-room-toolbar-2026-10-06T08-18-50/`.
Phần A chỉ đọc trên `QA-AUTOTEST-FIX-QC`. Phần B trên `QA-AUTOTEST-FIX-QC2` (tiêu hao): Xác nhận tham gia → Tham gia phiên họp →
`chu_tri` Bắt đầu; xong đã `--reset-qc2` (QC2 cũ xoá, đọc lại xác nhận mất; QC2 mới Công bố).

### 5.1 Quan sát

| Mục | Hệ iMeeting |
|---|---|
| Menu (mọi vai trò không phải admin) | Trang chủ · Quản lý phiên họp (Phiên họp · Lịch họp cá nhân) · Quản lý phiếu · Thư viện tài liệu · Tải ứng dụng |
| Lối vào phiên | Trang chủ: thẻ phiên → panel chi tiết tại `/admin/scheduler?meetingId=…`. Lịch: bấm sự kiện → popup |
| Màn chờ (panel chi tiết) | menu trái: Thông tin · Nội dung (từng nội dung) · Tài liệu phiên họp · Phiếu lấy ý kiến · Thành phần tham dự · Tài liệu cá nhân. Nút: **Xác nhận tham gia** · **Ủy quyền thay mặt** · **Báo vắng** |
| Vào phòng | phải **Xác nhận tham gia** trước → mới hiện **Tham gia phiên họp** → URL `&join=1` |
| Phòng — Chủ trì / Thư ký | Diễn biến (Thêm/Gửi diễn biến, `@` gắn thẻ) · khung **Điểm danh/Chưa điểm danh** (2 nút bàn tay) · panel **Điều hành**: Chỉnh sửa thời gian · **Bắt đầu** từng nội dung · **Kết thúc phiên họp** · nút **Bắt đầu phiên họp** (trước khi bắt đầu) · **Kết luận**: Lọc kết luận · Tạo văn bản kết luận · Tạo kết luận |
| Phòng — Thành viên / Hỗ trợ | Diễn biến có ô **«Nhập nội dung phát biểu…»** + nút gửi · panel Thành phần tham dự: Tổng / Đã điểm danh / Vắng mặt / Chưa điểm danh · «Trong thời gian điểm danh» · **Danh sách đăng ký phát biểu** · Danh sách thành phần (nút nhắn tin từng người) · «Xem thêm» → **Rời phiên họp** |
| Thanh công cụ đáy (chỉ icon, **không tooltip**) | Điều hành (chỉ chủ trì) · Tài liệu · Ghi chú · Biểu quyết · Thành phần tham dự · Nhắn tin · Hỗ trợ · Rời phòng |
| Quyền màn admin (không phải admin) | `/admin/meetings` xem được; loại phiên / phòng / khách mời / mẫu phiếu / QL lịch đơn vị → **trang trắng** (không thông báo từ chối). `quan_ly`: thêm được Loại phiên, Phòng, Phiếu lấy ý kiến; xem Lịch họp đơn vị |
| `nguoi_duyet_tl` (gán DOCUMENT_APPROVER) | **không** thấy phiên trên trang chủ / lịch; Thành phần tham dự đếm 5 (không tính người duyệt TL) |
| `chu_tri` Bắt đầu phiên QC2 | badge **Đang diễn ra**, diễn biến ghi «Bắt đầu phiên họp» — *quan sát khảo sát, không phải recheck L-02* |
| Phiên Đang diễn ra | API **huỷ được rồi xoá được** (`cancel-request-publish` 200 → `deletes` 204) |

### 5.2 Đề xuất sửa TC — QA chọn `tất cả` / `#5,#7` / `trừ #6` / `bỏ qua`

> **Trạng thái 2026-10-06:** QA duyệt `tất cả` → #5–#10 **đã sửa** + sinh lại xlsx (427 TC, ID giữ nguyên). So từng ô với bản trước: 36 TC đổi — 25 đổi bước/tên đúng phạm vi #5–#10, 11 chỉ đổi điều kiện tiên quyết (SM_11 nhãn #5; SM_71, REG_003/026/111–118 do `PRE_SCHEDULER` thêm lối vào iMeeting — #6). Bước Web ghi tiền tố «Web:», Mobile giữ «theo UI app» (APK chưa khảo sát lại). SM_60/61 giữ nguyên (phía người nhận ủy quyền chưa khảo sát).

**#5 · Tên nút xác nhận** — `HKG_SM_40`, `HKG_SM_71` (+ chỗ khác ghi «Xác nhận tham dự», 6 lần): đổi nhãn nút trong bước thành **«Xác nhận tham gia»**. Nghĩa nghiệp vụ giữ nguyên.

**#6 · Lối vào phòng họp** — `HKG_SM_05`, `HKG_SM_08`, `HKG_SM_62`, `_chung.js` `PRE_SCHEDULER`: thêm bước
«Mở phiên từ Trang chủ (thẻ phiên) hoặc Lịch họp cá nhân → **Xác nhận tham gia** (nếu chưa) → **Tham gia phiên họp**». SM_08 bước 2 giữ «Bắt đầu phiên họp».

**#7 · Đăng ký phát biểu** — `HKG_SM_13`: bước 2–3 → «Nhập nội dung vào ô **Nhập nội dung phát biểu…** trong Diễn biến → bấm nút gửi»; kỳ vọng thêm «xuất hiện trong **Danh sách đăng ký phát biểu** (panel Thành phần tham dự)». `HKG_SM_14` bước 1 → «tại **Danh sách đăng ký phát biểu**».

**#8 · Điểm danh** — `HKG_SM_09`, `HKG_SM_10`, `HKG_SM_52`, `HKG_SM_63`, `HKG_SM_94`: «Mở Điểm danh» → «khung **Điểm danh/Chưa điểm danh** đầu cột phải / panel **Thành phần tham dự**»; SM_52 đọc counter **Tổng / Đã điểm danh / Vắng mặt / Chưa điểm danh**. Không gán nghĩa cho 2 nút bàn tay (chưa có tooltip) — evidence ghi kết quả thật.

**#9 · Mục trong phòng** — `HKG_SM_19`–`23`, `HKG_SM_43`–`45`, `HKG_SM_64`: «Mở mục X» → «icon **X** trên thanh công cụ đáy phòng họp (Tài liệu / Ghi chú / Biểu quyết)»; ngoài phòng dùng menu trái màn chờ (Tài liệu phiên họp / Tài liệu cá nhân / Phiếu lấy ý kiến).

**#10 · Ủy quyền** — `HKG_SM_59`, `HKG_SM_89`, `HKG_SM_90`: hệ mới **không có menu «Ủy quyền»** ở header/sidebar → bước «Mở menu **Ủy quyền**» đổi thành «Mở màn chờ phiên → **Ủy quyền thay mặt**». Phía **người nhận** đồng ý/từ chối (SM_60/61) **chưa khảo sát** (cần tạo ủy quyền thật) → giữ nguyên.

**Không đổi:** SM_12 (đúng — chưa bắt đầu không có Kết thúc) · SM_15–17 (chưa có đăng ký để thấy UI duyệt) · SM_75 «Chỉ định phát biểu» (không thấy control — Q-HKG-16 vẫn mở) · SM_91 · nhóm REG (viết ở mức hành động).

### 5.3 Dấu hiệu lỗi sản phẩm — chưa log, cần `analyze-failure` → Cổng 3

| # | Quan sát | Bằng chứng |
|---|---|---|
| P1 | **Lệch múi giờ 7 tiếng:** lưới hiển thị 08:00, màn chi tiết/màn chờ hiển thị **01:00** cùng phiên. Cùng sự kiện «Bắt đầu phiên họp»: chủ trì thấy **15:01**, thành viên/thư ký/hỗ trợ thấy **08:01**; đồng hồ đếm của họ chạy **07:04:26** ngay sau khi bắt đầu | `shots/B-chu_tri-3-start.png` vs `shots/B-thanh_vien-2-room.png`, `ex-1` |
| P2 | Màn admin bị chặn → **trang trắng**, không thông báo từ chối | `adminRoutes` trong RESULT.json |
| P3 | Icon thanh công cụ phòng họp không có tooltip / aria-label | `survey-room-toolbar-*/RESULT.json` |

### 5.4 Câu hỏi mới → `pending/`

- **Q-HKG-48** · Phiên **Đang diễn ra** có được Hủy không? (API cho phép) — README §4.1 đang ghi «chưa nêu»
- **Q-HKG-49** · Người duyệt tài liệu (gán theo phiên) có phải thấy phiên trên trang chủ/lịch không? Được tính vào Thành phần tham dự không?
- **Q-HKG-50** · «Kết luận → Tạo văn bản kết luận» đã có trên UI → theo `D-19` phải test (MOD-F14, `HKG_REG_288`) — QA xác nhận phạm vi

### 5.5 Đề xuất blueprint bổ sung (`K-05`, chưa sinh)

Diễn biến (thêm/gửi, gắn thẻ `@`) · Điều hành: Chỉnh sửa thời gian, Bắt đầu từng nội dung · Kết luận: lọc / tạo kết luận / tạo văn bản ·
Trình chiếu / Mở rộng khung · Nhắn tin từng thành phần · Rời phiên họp · Quyền `quan_ly` trên Loại phiên / Phòng / Phiếu lấy ý kiến.
