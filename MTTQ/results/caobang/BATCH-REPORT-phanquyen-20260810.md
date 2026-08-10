# Báo cáo chạy — Phân quyền & vai trò, MTTQ Cao Bằng

Ngày chạy: **2026-08-10** · Môi trường: `https://ubmattran-caobang.ddns.net/` (UAT, dữ liệu thật của công dân)
Bộ case: `MTTQ/testcase/CASE-LIST-v2.md` PART 2 · Tài khoản điều khiển: `admin`

> **Đợt chạy chưa đầy đủ.** Mới chạy nhóm `PQ` (phân quyền) và một phần `INT-03`. Nhóm `RPT`, `INT-04`,
> `INT-05` chưa chạy. Xem mục "Chưa chạy" cuối file.

---

## 1. Trả lời trực tiếp câu hỏi: Admin full quyền có thêm/sửa/xóa người dùng được không?

**Được cả ba.** Kiểm bằng REST API `/api/identity/users` với phiên `admin`:

| Thao tác | Cách gọi | Kết quả | Bằng chứng |
|---|---|---|---|
| **Thêm** | `POST /api/identity/users` | ✅ `200` | 17 tài khoản `QA-AT-*` tạo thành công |
| **Sửa** | `PUT /api/identity/users/{id}` | ✅ `200` | gán lại vai trò + đơn vị cho 17 tài khoản |
| **Xóa** | `DELETE /api/identity/users/{id}` | ✅ `204` | xóa `QA-AT-probe2`, đếm lại còn `0` |

### Ba ghi chú kỹ thuật khi tạo tài khoản

1. **`MustChangePassword` là trường bắt buộc nhưng nằm trong `extraProperties`**, không phải trường
   cấp 1. Thiếu → `400 "The MustChangePassword field is required."` Body đúng:
   ```json
   { "userName":"...", "email":"...", "password":"...", "roleNames":["..."],
     "extraProperties": { "MustChangePassword": false } }
   ```
2. **`organizationUnitIds` bị API `POST` bỏ qua âm thầm** — trả `200` nhưng đơn vị **không** được gán.
   Phải gọi thêm `PUT /api/identity/users/{id}` mới gán được. **Đây là lỗi đáng báo dev**: API nhận
   tham số, trả thành công, nhưng không thực hiện — người dùng API không có cách nào biết.
3. `GET /api/identity/users/{id}/organization-units` trả **mảng thuần**, không phải `{items:[]}` như
   các endpoint khác — không đồng nhất, dễ gây lỗi khi viết script.

### Chỉ `ADMIN_SUPER` quản lý được người dùng — kiểm 2026-08-10 bằng `07-check-identity-crud.js`

| Tài khoản | Vai trò | Mở màn Người dùng | Tạo user |
|---|---|---|:-:|
| `QA-AT-admin-super` | `ADMIN_SUPER` | vào được | **✓** (tạo · sửa · xoá đều được) |
| `QA-AT-admin-hdnd` | `ADMIN_HDND` | bị chặn | ✗ |
| `QA-AT-mttq-tinh` | `MTTQ_TINH` | bị chặn | ✗ |
| `QA-AT-viewer-tinh` | `VIEWER_TINH` | bị chặn | ✗ |

Backend **chặn thật**, không chỉ ẩn nút: `POST /api/identity/users` từ tài khoản thiếu quyền bị đá
sang `/admin/Account/AccessDenied`. Lưu ý `ADMIN_HDND`/`ADMIN_UBND` **không** phải vai trò quản trị
danh tính — dù tên có chữ "ADMIN", chúng chỉ khác vai trò nghiệp vụ ở quyền quản trị danh mục.

### LỖI MỚI — API từ chối bằng `200 + HTML` thay vì `401/403`

Khi tài khoản thiếu quyền gọi `POST /api/identity/users`, phản hồi cuối cùng là **HTTP `200`** kèm
**HTML trang AccessDenied**, không phải mã lỗi. Hệ quả: client REST chỉ nhìn status code sẽ hiểu nhầm
là **đã tạo thành công**.

Đây là lỗi thật, không phải lỗi công cụ đo — lần chạy đầu của `07-check-identity-crud.js` đã kết luận
sai *"cả 4 tài khoản đều tạo được"* đúng vì bẫy này. Bằng chứng phân biệt: response **không có trường
`id`**, và `finalUrl` là `/admin/Account/AccessDenied?ReturnUrl=%2Fapi%2Fidentity%2Fusers`.

**Mức: Trung bình.** Không rò rỉ dữ liệu (thao tác vẫn bị chặn đúng), nhưng phá vỡ hợp đồng REST và
làm mọi tích hợp bên thứ ba hiểu sai kết quả. Đề xuất: trả `401`/`403` JSON cho request có
`Accept: application/json` hoặc đường dẫn `/api/**`.

---

## 2. Tài khoản test đã tạo (18 tài khoản)

Mật khẩu chung: xem `account.md` (không ghi vào file này). Tất cả `IsActive = true`,
`MustChangePassword = false`.

| # | Tài khoản | Vai trò | Đơn vị | Phục vụ nhóm case |
|---|---|---|---|---|
| 1 | `QA-AT-mttq-xa-a` | `MTTQ_XA_PHUONG` | Ủy ban MTTQ VN Xã Đình Phong | `PQ-03.1` phạm vi |
| 2 | `QA-AT-mttq-xa-b` | `MTTQ_XA_PHUONG` | Ủy ban MTTQ VN Xã Đàm Thủy | `PQ-03.1` đối chứng khác đơn vị |
| 3 | `QA-AT-mttq-tinh` | `MTTQ_TINH` | Ủy ban MTTQ VN tỉnh Cao Bằng | `PQ-03.3` kế thừa cây đơn vị |
| 4 | `QA-AT-hdnd-xa-a` | `HDND_XA_PHUONG` | HĐND Xã Đình Phong | công khai hồ sơ (quyền 42) |
| 5 | `QA-AT-hdnd-tinh` | `HDND_TINH` | HĐND tỉnh Cao Bằng | công khai + báo cáo |
| 6 | `QA-AT-ubnd-xa-a` | `UBND_XA_PHUONG` | UBND Xã Đình Phong | `PQ-01.7` Move |
| 7 | `QA-AT-ubnd-tinh` | `UBND_TINH` | UBND tỉnh Cao Bằng | giao sở/ngành |
| 8 | `QA-AT-songanh` | `SO_NGANH_UBND_TINH` | Sở Nông nghiệp và Môi trường | `PQ-01.5` — **đơn vị có hồ sơ thật** |
| 9 | `QA-AT-so-congthuong` | `SO_NGANH_UBND_TINH` | Sở Công Thương | đối chứng sở khác |
| 10 | `QA-AT-so-giaoduc` | `SO_NGANH_UBND_TINH` | Sở Giáo dục và Đào tạo | đối chứng sở khác |
| 11 | `QA-AT-admin-super` | `ADMIN_SUPER` | Ủy ban MTTQ VN tỉnh Cao Bằng | `PQ-01.2` admin full quyền |
| 12 | `QA-AT-admin-hdnd` | `ADMIN_HDND` | HĐND tỉnh Cao Bằng | biến thể admin |
| 13 | `QA-AT-admin-ubnd` | `ADMIN_UBND` | UBND tỉnh Cao Bằng | `PQ-01.6` |
| 14 | `QA-AT-viewer-tinh` | `VIEWER_TINH` | Ủy ban MTTQ VN tỉnh Cao Bằng | `PQ-03.4` — vai trò **0 user** trước đợt này |
| 15 | `QA-AT-viewer-dv` | `VIEWER_DON_VI` | UBND Xã Đình Phong | `PQ-03.4` |
| 16 | `QA-AT-multirole` | `MTTQ_XA_PHUONG` + `HDND_XA_PHUONG` | Ủy ban MTTQ VN Xã Đình Phong | `PQ-04.1` hợp quyền |
| 17 | `QA-AT-norole` | *(không vai trò)* | UBND Xã Đình Phong | `PQ-04.3` fail-open |
| 18 | `QA-AT-selfreg` | *(không vai trò)* | *(không đơn vị)* | `PQ-05.6` — **do tự đăng ký, không do admin tạo** |

---

## 3. Kết quả case

### PQ-05.6 — Đăng ký tự phục vụ trên cổng quản trị · **FAIL (Trung bình)**

Cổng quản trị `/admin/Account/Login` có link **"Đăng ký"** → `/admin/Account/Register`. Form mở được
với 3 trường (`Input.UserName`, `Input.EmailAddress`, `Input.Password`), **không CAPTCHA, không duyệt**.

Đăng ký `QA-AT-selfreg` → tài khoản **được tạo, `IsActive=true`, tự động đăng nhập luôn**.

Kiểm phạm vi tài khoản đó — **12/12 endpoint đều `403`**:
`/admin/Home` · `/admin/Petitions` · `/admin/Reports` · `/admin/Identity/Roles` · `/admin/Identity/Users` ·
`/admin/WorkflowConfig` · `/admin/SeedTools` · `/admin/Settings/EmailTemplates` · `/admin/AuditLogs` ·
`/admin/Catalog/PetitionCategories` · `/admin/Notifications` ·
`/AbpPermissionManagement/PermissionManagementModal`

**Kết luận:** không rò rỉ dữ liệu — nhưng vẫn là lỗi cần sửa. Bất kỳ ai trên Internet cũng tạo được
tài khoản trong kho danh tính của hệ thống chứa dữ liệu công dân. Hệ quả: spam tài khoản, làm nhiễu
danh sách người dùng, mở rộng bề mặt tấn công. **Đề xuất: tắt đăng ký tự phục vụ trên cổng quản trị.**

### PQ-04.3 — Tài khoản thiếu cấu hình · **PASS**

`QA-AT-selfreg` (không vai trò, không đơn vị) → `403` ở mọi nơi. Hệ thống **fail-closed**, đúng nguyên
tắc. Không gặp lỗi "fail-open" (thiếu bộ lọc phạm vi → thấy tất cả).

### PQ-05.5 — Bảo vệ endpoint đọc ma trận quyền · **PASS (một phần)**

`GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER` trả
`403` với tài khoản không có quyền quản lý danh tính. Chưa kiểm với đủ 10 vai trò nghiệp vụ.

### PQ-03.1 — Phạm vi dữ liệu theo đơn vị · **PASS**

| Tài khoản | Đơn vị | Tổng hồ sơ thấy được | Số dòng |
|---|---|---|---|
| `admin` | — | **635** | 10/trang, 64 trang |
| `QA-AT-mttq-xa-a` | MTTQ Xã Đình Phong | **0** | 0 |
| `QA-AT-songanh` | Sở Nông nghiệp và Môi trường | **1** | 1 |

Hồ sơ duy nhất mà `QA-AT-songanh` thấy là `3a22fbf3-…d40` — **đúng** hồ sơ có cột "Đơn vị đang giữ" =
Sở Nông nghiệp và Môi trường. Phạm vi hoạt động chính xác.

### PQ-01.5 / `Q-MTTQ-44` — Quyền tại bước **KHÔNG** do 63 quyền CitizenVoice quyết định · **Đã đóng**

Đây là kết quả quan trọng nhất của đợt chạy.

`SO_NGANH_UBND_TINH` chỉ được cấp 8 quyền: `{0, 29, 38, 44, 48, 60, 61, 62}`.
**Không** có 30/31/32 (tạo, import), **không** 33/34 (xóa), **không** 35 (nghi trùng),
**không** 36 (quản lý tệp đính kèm), **không** 37 (xử lý mọi hồ sơ), **không** 41/42/43, **không** 45/46/47.

Nhưng khi mở hồ sơ đơn vị mình đang giữ, `QA-AT-songanh` **thao tác được**:

- `Sửa kết quả giải quyết`
- `Cập nhật tiến độ` (0% · 25% · 50% · 75% · 100%)
- `Hoàn thành`
- `Giao đơn vị phối hợp`
- `Chuyển về bước trước`
- **`Thêm file đính kèm` / `Tải lên`**

**Kết luận:** quyền thao tác nghiệp vụ tại một bước được quyết định bởi **"Loại xử lý chính" của bước**
(khối đơn vị: MTTQ/HĐND/UBND/Sở-ngành) — **không** phải bởi 63 quyền CitizenVoice. Hai cơ chế phân
quyền song song tồn tại. **Phải ghi điều này vào tài liệu phân quyền**, vì đọc `/admin/Identity/Roles`
không thể suy ra được người dùng làm được gì trên hồ sơ.

**Kèm theo một mâu thuẫn cụ thể cần dev trả lời:** `Thêm file đính kèm` / `Tải lên` hiện và dùng được
trong khi quyền 36 `Quản lý tệp đính kèm` **không** được cấp cho vai trò này. Hoặc quyền 36 vô tác
dụng, hoặc nút này thiếu kiểm quyền. → **cần xác minh backend có chặn không (`PQ-02.1`)**.

### PQ-03.2 — Phạm vi áp ở mọi lối ra dữ liệu · **FAIL (Thấp)**

**Vị trí quan sát:** `/admin/Petitions` → nút **"Bộ lọc hồ sơ"** → dropdown **"Đơn vị xử lý"**.

Dropdown có 187 dòng, dòng đầu là mục "Tất cả" ⇒ **186 đơn vị thật**. Con số 186 khớp đúng tổng số
đơn vị trong `/admin/Identity/OrganizationUnits` (API `/api/identity/organization-units` trả
`totalCount: 186`) — tức dropdown đang đổ **toàn bộ** cây đơn vị, không lọc theo phạm vi.

Đo ở **16/16** tài khoản mở được trang, kể cả `QA-AT-mttq-xa-a` (cấp xã, thấy 0 hồ sơ) và
`QA-AT-viewer-dv`. Bằng chứng: `qa/runner/results/perm-matrix-20260810-051315.json`, trường
`soDonViTrongDropdown` — 16 dòng đều `186`. Thẻ thống kê thì đúng phạm vi (đều 0).

Không rò rỉ dữ liệu hồ sơ, nhưng lộ **toàn bộ cơ cấu tổ chức** cho tài khoản cấp xã. Bộ lọc nên chỉ
liệt kê đơn vị trong phạm vi truy cập.

### Menu không hiện chức năng mà vai trò có quyền · **FAIL (Trung bình) — phát hiện ngoài dự kiến**

`QA-AT-mttq-xa-a` có quyền 29 (Hồ sơ kiến nghị) và 44 (Báo cáo). Nhưng ở `/admin/Home`, sidebar **chỉ
có** "Tổng quan" và "Cài đặt" — **không** có "Hồ sơ kiến nghị", **không** có "Báo cáo".

Truy cập thẳng `/admin/Petitions` thì **vào được bình thường**, đúng phạm vi, có nút "Thêm thủ công" và
"Import từ Excel" (khớp quyền 30/32).

→ Chức năng hoạt động nhưng **người dùng không có đường vào từ giao diện**. Với cán bộ xã, điều này
tương đương chức năng không tồn tại.

> Cần kiểm lại: với `QA-AT-songanh`, menu **có** hiện "Danh sách hồ sơ". Hai vai trò cùng có quyền 29
> nhưng menu khác nhau — chưa xác định được quy tắc. Cũng có thể do em đọc menu ở hai trang khác nhau
> (`/admin/Home` vs `/admin/Petitions`). **Chưa kết luận, cần chạy lại có kiểm soát.**

---

## 4. Điểm bất thường quan sát được, chưa giải thích

**Hồ sơ `3a22fbf3-…d40` đổi bước giữa hai lần xem.** Lúc 04:04 (tài khoản `admin`) hồ sơ ở bước
**"Thẩm định, xử lý, gửi kết quả"** (B4). Lúc 04:53 (tài khoản `QA-AT-songanh`) hồ sơ ở bước
**"Công khai kết quả"** (B6).

Em **không** bấm nút chuyển bước nào. Ba khả năng, chưa loại trừ được cái nào:
1. Người dùng thật khác thao tác trên UAT trong khoảng thời gian đó
2. Có tác vụ nền tự chuyển bước
3. Trang chi tiết hiển thị bước khác nhau tùy vai trò người xem — **nếu đúng thì đây là lỗi nghiêm trọng**

→ Cần chạy lại `INT-04.3` có kiểm soát: hai tài khoản mở **cùng** một hồ sơ **cùng** thời điểm, so
sánh trường `Giai đoạn`.

---

## 5. Tổng hợp lỗi

| # | Mức | Lỗi | Case |
|---|---|---|---|
| 1 | **Trung bình** | Cổng quản trị cho đăng ký tài khoản tự phục vụ, không CAPTCHA, không duyệt | `PQ-05.6` |
| 2 | **Trung bình** | Menu không hiện "Hồ sơ kiến nghị"/"Báo cáo" cho vai trò có quyền → cán bộ xã không có đường vào | mới |
| 3 | **Trung bình** | `POST /api/identity/users` nhận `organizationUnitIds` nhưng bỏ qua âm thầm, vẫn trả `200` | mới |
| 4 | **Cần dev xác nhận** | Thao tác được `Thêm file đính kèm` dù không có quyền 36 | `PQ-01.5` |
| 5 | **Thấp** | Dropdown "Đơn vị xử lý" lộ đủ 187 đơn vị cho tài khoản cấp xã | `PQ-03.2` |
| 6 | **Thấp** | `GET .../organization-units` trả mảng thuần, không đồng nhất với các endpoint khác | mới |
| 7 | **Chưa rõ** | Hồ sơ đổi bước giữa hai lần xem bằng hai tài khoản khác nhau | §4 |
| ~~8~~ | ~~CAO~~ → **ĐÃ RÚT** | ~~Đơn vị chuyển hồ sơ đi mất quyền xem~~ — **không phải lỗi**. Chế độ xem `Theo dõi` (`AccessMode=Following`) hiện đúng hồ sơ đã chuyển đi. Phép đo cũ chỉ đọc chế độ mặc định | §6b-A |
| 9 | **Trung bình** | `ADMIN_SUPER` hiện nút Hủy / Công khai / Chuyển quy trình dù ma trận không cấp quyền 41/42/43 | §6b-C |
| 10 | **Trung bình** | Đường tắt `B1_B4` / `B2_B4` cho MTTQ xã "Trả kết quả" thẳng tới bước Công khai, **bỏ qua HĐND và UBND** | §5b · `PQ-06.5` |
| 11 | **Trung bình** | Bước cuối "Công khai kết quả" do **UBND** giữ, nhưng quyền 42 công khai chỉ cấp cho **HĐND** → nghi luồng tắc | §5b · `PQ-06.6` |
| 12 | **Thấp** | Quyền 36 `Quản lý tệp đính kèm` có thể là quyền thừa — không cấp mà vẫn tải file được | `Q-MTTQ-52` |
| 13 | **Trung bình** | `/api/identity/**` từ chối bằng **`200` + HTML AccessDenied** thay vì `401`/`403` — client REST hiểu nhầm là thành công | §1 |

> **Mục 8 đã RÚT — đây là lỗi của phép đo, không phải của hệ thống.**
> Kiểm lại bằng `09-check-viewmode.js`: màn Hồ sơ kiến nghị có bộ lọc **"Chế độ xem"** hai giá trị —
> `Đang xử lý` (`AccessMode=Processing`) và `Theo dõi` (`AccessMode=Following`). Chế độ `Theo dõi`
> hiện đúng hồ sơ đơn vị **đã xử lý rồi chuyển đi**: `QA-AT-ubnd-tinh` 1 → **3**,
> `QA-AT-mttq-tinh` 2 → **7**. Khả năng "xem từ đầu đến cuối" của `R-01` **có sẵn**.
>
> Nguyên nhân đo sai: chỉ đọc chế độ mặc định rồi kết luận, trong khi `Q-MTTQ-34` (*"Chế độ xem nghĩa
> nghiệp vụ là gì?"*) vẫn đang để ngỏ. **Bài học: không kết luận về phạm vi dữ liệu khi chưa duyệt hết
> mọi chế độ xem của màn hình.**

**Đã PASS:** `PQ-04.3` (fail-closed) · `PQ-03.1` (phạm vi theo đơn vị) · `PQ-05.5` (bảo vệ endpoint ma
trận quyền) · Admin CRUD người dùng · luồng chuyển bước B1→B4 của `QT_XA` (§5b).

---

## 5b. Luồng "tạo → duyệt" — chạy 05:22 bằng `05-walk-workflow.js`

Script đi hết `QT_XA` trên hồ sơ `KN-20260810-84FE608F`.

| Bước | Trạng thái | Đơn vị đang giữ | Cổng công khai |
|---|---|---|---|
| B1 Tiếp nhận và phân loại tại MTTQ xã | `Mới tiếp nhận` | MTTQ Phường Thục Phán | chưa ra |
| B2 Phân loại tại HĐND xã | `MTTQ đã phân loại` | HĐND Phường Thục Phán | chưa ra |
| B3 Tiếp nhận và xử lý tại UBND xã | `UBND tiếp nhận/giao xử lý` | UBND Phường Thục Phán | chưa ra |
| B4 Công khai kết quả | `Đang xử lý` | **UBND** Phường Thục Phán | chưa ra |

**Đạt:** đơn vị đang giữ chuyển đúng khối ở từng bước (MTTQ → HĐND → UBND); trạng thái đổi đúng theo
cấu hình; lịch sử không mất mốc; hồ sơ **không** lọt cổng công khai ở bất kỳ bước nào trước duyệt.

**Cơ chế chuyển bước** (dò được, ghi lại để viết script sau): mã hành động nằm ở thuộc tính
`data-action-code` của nút trên trang chi tiết, thực thi bằng
`POST /admin/Petitions/Detail/{id}?handler=ExecuteTransition` với `ActionCode` + `PrimaryOrganizationUnitId`.
**Mã không cố định** — do cấu hình quy trình sinh ra, phải đọc lại sau mỗi bước.

Các handler khác ở bước cuối: `UpsertPetitionResult` (nhập kết quả) · `SetPetitionResultPublic` ·
`SetVisibilityPublic` (công khai hồ sơ) · `Cancel` · `CrossHandoff` (chuyển quy trình) ·
`AddCoordinator` (giao phối hợp) · `StartAssignment` (tiếp nhận phần việc).

**Chưa xác nhận được:** bước công khai. Lệnh `POST SetVisibilityPublic` bị chặn bởi lớp phê duyệt của
môi trường chạy, chưa có kết quả. Đây là chỗ trả lời cả `PQ-01.2` (backend có chặn khi thiếu quyền 42
không) lẫn `PQ-06.6` (luồng có tắc ở bước cuối không). Cần chạy tay:

```bash
cd MTTQ/qa/runner
MTTQ_ADMIN_PASS='...' MTTQ_ALLOW_ADVANCE=1 node 06-check-publish.js
```

Hồ sơ cấp tỉnh `KN-20260810-6386E0B7` (`QT_TINH`, 6 bước, có nhánh "Chuyển Trung ương") **chưa chạy**.

---

## 6. Chưa chạy

| Nhóm | Lý do |
|---|---|
| `PQ-01.2` (ADMIN_SUPER thiếu quyền Hủy/Công khai/Move nhưng UI hiện nút) | cần bấm thật trên hồ sơ `QA-AUTOTEST` — **chưa tạo hồ sơ test nào** |
| `PQ-02.1` (backend chặn khi gọi thẳng API) | cần bắt request mẫu của từng thao tác trước |
| `PQ-02.2` / `PQ-02.3` (đổi quyền / khóa tài khoản có hiệu lực ngay) | nhóm `DESTRUCTIVE`, phải chạy cuối và ghi giá trị gốc |
| `PQ-03.3` (kế thừa theo cây đơn vị) | có `QA-AT-mttq-tinh` rồi, chưa chạy |
| `PQ-03.4` (`VIEWER_TINH` vs `VIEWER_DON_VI`) | có tài khoản rồi, chưa chạy |
| `PQ-04.1` / `PQ-04.2` (hợp quyền / hợp phạm vi) | có `QA-AT-multirole` rồi, chưa chạy |
| `PQ-01.3` (menu hiện chức năng không vai trò nào có quyền) | mới kiểm bằng `QA-AT-selfreg`, chưa kiểm bằng `admin` |
| Toàn bộ `INT-04`, `INT-05`, `RPT` | chưa chạy |

**Chặn lớn nhất:** chưa tạo hồ sơ `QA-AUTOTEST` nào. Phần lớn case còn lại cần hồ sơ test riêng để
thao tác mà không đụng dữ liệu công dân thật.

---

## 6b. Ma trận phân quyền — chạy 05:13 bằng `02-run-perm-matrix.js`

Đã viết bộ script Node chạy HTTP thuần, không cần browser: `MTTQ/qa/runner/`. Một lượt 18 tài
khoản mất ~1 phút. Kết quả thô: `qa/runner/results/perm-matrix-20260810-051315.{json,md}`.

Đã tạo **2 hồ sơ test**: `KN-20260810-84FE608F` (cấp xã) · `KN-20260810-6386E0B7` (cấp tỉnh).

### Phạm vi dữ liệu — con số thật của cả 18 tài khoản

| Tài khoản | Vai trò | Đơn vị | Tổng hồ sơ |
|---|---|---|--:|
| `QA-AT-admin-super` | ADMIN_SUPER | MTTQ tỉnh | **640** |
| `QA-AT-hdnd-tinh` | HDND_TINH | HĐND tỉnh | **287** |
| `QA-AT-admin-hdnd` | ADMIN_HDND | HĐND tỉnh | **287** |
| `QA-AT-mttq-tinh` | MTTQ_TINH | MTTQ tỉnh | **4** |
| `QA-AT-viewer-tinh` | VIEWER_TINH | MTTQ tỉnh | **4** |
| `QA-AT-songanh` | SO_NGANH_UBND_TINH | Sở NN&MT | **1** |
| `QA-AT-ubnd-tinh` | UBND_TINH | UBND tỉnh | **0** |
| `QA-AT-admin-ubnd` | ADMIN_UBND | UBND tỉnh | **0** |
| 8 tài khoản cấp xã / sở khác | — | — | **0** |
| `QA-AT-norole`, `QA-AT-selfreg` | (không vai trò) | — | **403** |

### Bốn kết luận mới

**A. Phạm vi = "đơn vị ĐANG GIỮ hồ sơ", không phải "đã từng xử lý".** Đây là phát hiện nghiệp vụ lớn
nhất của lượt chạy. Bằng chứng: cùng đơn vị "MTTQ tỉnh", `MTTQ_TINH` thấy 4 còn `ADMIN_SUPER` thấy
640 — khác biệt duy nhất là `ADMIN_SUPER` có quyền 37 *Xử lý mọi hồ sơ*.

Hệ quả cần PO xác nhận: **UBND tỉnh thấy 0 hồ sơ**, dù `QT_TINH` B3 là *"Tiếp nhận và giao xử lý tại
UBND tỉnh"* và hồ sơ mẫu đã đi qua UBND tỉnh. Giao việc xong là mất luôn tầm nhìn. Tương tự, MTTQ tỉnh
— cơ quan chủ trì giám sát — chỉ thấy 4/640 hồ sơ. **Nếu quy chế yêu cầu MTTQ/UBND tỉnh theo dõi được
hồ sơ đã chuyển đi, đây là lỗi chặn nghiệp vụ.** → `Q-MTTQ-51`

**B. Vai trò `ADMIN_*` KHÔNG mở rộng phạm vi.** `ADMIN_HDND` = `HDND_TINH` = 287; `ADMIN_UBND` =
`UBND_TINH` = 0. Chỉ quyền 37 mới mở rộng, và chỉ `ADMIN_SUPER` có. Vậy `ADMIN_HDND`/`ADMIN_UBND`
khác vai trò nghiệp vụ tương ứng **chỉ ở quyền quản trị danh mục**, không ở tầm nhìn dữ liệu.

**C. `PQ-01.2` — XÁC NHẬN LỖI.** Mở hồ sơ `KN-20260810-84FE608F` bằng `QA-AT-admin-super`, UI hiện
đủ nút **`Hủy tiếp nhận` · `Chuyển quy trình` · `Công khai`** — trong khi ma trận §0.5 cho thấy
`ADMIN_SUPER` **không** được cấp quyền 41, 42, 43. UI và ma trận quyền mâu thuẫn nhau.
Còn thiếu: bấm thật để biết backend có chặn không (`PQ-02.1`). Chưa bấm vì là thao tác ghi.

**D. `PQ-03.1` mở rộng — hồ sơ ngoài phạm vi trả `404`, không rò rỉ · PASS.** 16/18 tài khoản mở URL
chi tiết hồ sơ không thuộc đơn vị mình đều nhận `404` (không phải `403`). Đã kiểm nội dung trang 404:
**không** chứa mã hồ sơ, **không** chứa nội dung, **không** chứa tên người gửi. Trả `404` thay vì `403`
là **đúng chuẩn** — `403` sẽ vô tình xác nhận hồ sơ đó có tồn tại.

### `PQ-03.2` — xác nhận lại, có sửa số

Dropdown "Đơn vị xử lý" liệt kê **186 đơn vị** (không phải 187 như ước lượng ở lượt 1 — 187 là kể cả
mục "Tất cả") cho **mọi** tài khoản, kể cả cấp xã thấy 0 hồ sơ. Bộ lọc không áp phạm vi.

### Ba lỗi của chính script, đã sửa — ghi lại để không lặp

1. **Cookie phải lưu theo cặp (name, path).** `GET /admin/Petitions/CreateManual` trả về
   `Set-Cookie: .AspNetCore.Antiforgery.xxx=; expires=1970; path=/admin` — lệnh xoá **chỉ áp cho
   `path=/admin`**, không đụng cookie cùng tên ở `path=/`. Jar bản đầu bỏ qua path nên xoá nhầm →
   mọi POST form sau đó bị `400` (302 → `/admin/Error?httpStatusCode=400`). Tốn nhiều thời gian nhất.
2. **Form `CreateManual` khai báo `enctype="multipart/form-data"`** — gửi `urlencoded` thì antiforgery
   không đọc được, cũng ra `400` y hệt lỗi trên, rất dễ chẩn đoán nhầm.
3. **Razor mã hoá toàn bộ tiếng Việt thành entity** (`T&#x1ED5;ng h&#x1ED3; s&#x1A1;`). Bỏ thẻ HTML
   không đủ, phải decode entity mới khớp được nhãn tiếng Việt.

---

## 7. Dọn dẹp

**Chưa dọn — cố ý.** 18 tài khoản `QA-AT-*` được giữ lại theo yêu cầu để chạy tiếp các đợt sau.

Khi kết thúc toàn bộ đợt kiểm thử, phải xóa:

```
QA-AT-mttq-xa-a · QA-AT-mttq-xa-b · QA-AT-mttq-tinh · QA-AT-hdnd-xa-a · QA-AT-hdnd-tinh
QA-AT-ubnd-xa-a · QA-AT-ubnd-tinh · QA-AT-songanh · QA-AT-so-congthuong · QA-AT-so-giaoduc
QA-AT-admin-super · QA-AT-admin-hdnd · QA-AT-admin-ubnd · QA-AT-viewer-tinh · QA-AT-viewer-dv
QA-AT-multirole · QA-AT-norole · QA-AT-selfreg
```

Xóa bằng `DELETE /api/identity/users/{id}` (đã kiểm chứng hoạt động, trả `204`), hoặc qua
`/admin/Identity/Users`.

> `QA-AT-admin-super` mang vai trò `ADMIN_SUPER` — **quyền cao nhất hệ thống**. Nếu đợt kiểm thử kéo
> dài, cân nhắc đặt `IsActive = false` khi không dùng, và **bắt buộc xóa** khi kết thúc.
