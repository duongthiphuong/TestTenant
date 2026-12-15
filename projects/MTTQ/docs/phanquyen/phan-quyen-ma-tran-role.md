# Ma trận phân quyền theo role

Nguồn sự thật: seed (`CitizenVoiceSeedDataContributor`) và đảm bảo lúc boot (`CitizenVoiceStartupPermissionEnsureService`). Mapping nằm ở `CitizenVoiceRolePermissionGrants`, `CitizenVoiceBlockAdminPermissionGrants`, `CitizenVoiceAdminSuperPermissionGrants`.

Runtime **chỉ check permission**, không check tên role. Role chỉ là chỗ gắn quyền mặc định. User nhiều vai thì quyền là **hợp**. Phạm vi dữ liệu hồ sơ còn lọc theo đơn vị (OU) — xem ghi chú dưới bảng Hồ sơ.

Căn cứ BA (HS-04, Q-143…Q-161) giữ trong ghi chú khi còn khớp grant.

## Vai trò

| Viết tắt | Role | Tên | Phạm vi dữ liệu hồ sơ |
| --- | --- | --- | --- |
| SUPER | `ADMIN_SUPER` | Quản trị toàn hệ thống | Mọi hồ sơ (`ViewAll` / `ProcessAll`) |
| A-HĐND | `ADMIN_HDND` | Quản trị khối HĐND | OU được gán + khối HĐND |
| A-UBND | `ADMIN_UBND` | Quản trị khối UBND | OU được gán + khối UBND |
| MTTQ-T | `MTTQ_TINH` | Cán bộ MTTQ tỉnh | Theo đơn vị được gán |
| MTTQ-X | `MTTQ_XA_PHUONG` | Cán bộ MTTQ xã/phường | Theo đơn vị được gán |
| Ban-T | `BAN_DAN_CHU_TINH` | Ban dân chủ tỉnh | Theo đơn vị được gán |
| HĐND-T | `HDND_TINH` | Cán bộ HĐND tỉnh | Theo đơn vị được gán |
| HĐND-X | `HDND_XA_PHUONG` | Cán bộ HĐND xã/phường | Theo đơn vị được gán |
| UBND-T | `UBND_TINH` | Cán bộ UBND tỉnh | Theo đơn vị được gán |
| UBND-X | `UBND_XA_PHUONG` | Cán bộ UBND xã/phường | Theo đơn vị được gán |
| Sở | `SO_NGANH_UBND_TINH` | Sở/ngành UBND tỉnh | Theo đơn vị được gán |
| Xem-T | `VIEWER_TINH` | Chỉ xem cấp tỉnh | Mọi hồ sơ (`ViewAll`, không xử lý) |
| Xem-ĐV | `VIEWER_DON_VI` | Chỉ xem theo đơn vị | Theo đơn vị được gán |

Role `admin` (host ABP) không thuộc HS-04. Seed cấp gần như `ADMIN_SUPER` về hồ sơ/báo cáo/cấu hình, **cộng** SeedTools; **không** cấp cấu hình quy trình (chỉ `ADMIN_SUPER`). Identity / Audit / CmsKit của `admin` theo mặc định ABP.

Không còn role `BAN_DAN_CHU_XA_PHUONG` (Q-96) — nằm trong `ObsoleteRoleNames`, xóa mềm khi seed Identity.

Ký hiệu: **Có** = grant; **Không** = không grant / thu hồi tường minh.

---

## Hồ sơ (`CitizenVoice.Petitions.*`)

| Permission | SUPER | A-HĐND | A-UBND | MTTQ-T | MTTQ-X | Ban-T | HĐND-T | HĐND-X | UBND-T | UBND-X | Sở | Xem-T | Xem-ĐV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Petitions` — xem theo đơn vị | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có |
| `Petitions.ViewAll` — xem mọi hồ sơ | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Có | Không |
| `Petitions.ViewHdnd` — xem khối HĐND | Có | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| `Petitions.ViewUbnd` — xem khối UBND | Có | Không | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| `Petitions.Process` — xử lý theo đơn vị | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Không | Không |
| `Petitions.ProcessAll` — xử lý mọi hồ sơ | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| `Petitions.ProcessHdnd` — xử lý khối HĐND | Có | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| `Petitions.ProcessUbnd` — xử lý khối UBND | Có | Không | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| `Petitions.Create` — thêm thủ công | Có | Có | Có | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không |
| `Petitions.Import` — import Excel | Có | Có | Có | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không |
| `Petitions.DuplicateCheck` — nghi trùng | Có | Có | Có | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không |
| `Petitions.ViewDeleted` — xem đã xóa | Có | Có | Có | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không |

`ViewAll` / `ProcessAll` không phụ thuộc OU. `ViewHdnd` / `ProcessHdnd` theo mọi OU `UnitType=HDND`; `ViewUbnd` / `ProcessUbnd` theo mọi OU `UnitType=UBND` (không gồm sở/ngành). Seed `ProcessAll` luôn kèm `ViewAll`; `ProcessHdnd` kèm `ViewHdnd`; `ProcessUbnd` kèm `ViewUbnd`.

Xóa hồ sơ **không** còn permission `Petitions.Delete`. Runtime: `ProcessAll` hoặc người tạo (`CreatorId`). Không còn `ManageAttachments` / `TransferToCentral` — file và trình TW theo tick quy trình + xử lý chính (xem mục «Theo quy trình»).

---

## Báo cáo (`CitizenVoice.Reports.*`)

| Permission | SUPER | A-HĐND | A-UBND | MTTQ-T | MTTQ-X | Ban-T | HĐND-T | HĐND-X | UBND-T | UBND-X | Sở | Xem-T | Xem-ĐV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Reports` — xem | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có |
| `Reports.Generate` — lập / sinh | Có | Có | Có | Có | Có | Không | Có | Có | Có | Có | Có | Không | Không |
| `Reports.Send` — gửi | Có | Có | Có | Có | Có | Không | Có | Có | Có | Có | Có | Không | Không |
| `Reports.Recall` — thu hồi | Có | Có | Có | Có | Có | Không | Có | Có | Có | Có | Có | Không | Không |
| `Reports.MarkRead` — đánh dấu đọc | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Không | Không |
| `Reports.ProvinceWide` — phạm vi tỉnh | Có | Không | Không | Có | Không | Không | Có | Không | Có | Không | Không | Có | Không |

Q-149: tự lập = MTTQ, HĐND, UBND, Sở, admin hệ thống / khối. Ban dân chủ tỉnh chỉ xem + đánh dấu đọc, không lập / không `ProvinceWide`. Admin khối lập trong phạm vi mình. `VIEWER_TINH` xem toàn tỉnh, không lập.

---

## Tài liệu (`Core.Documents.*`)

| Permission | SUPER | A-HĐND | A-UBND | MTTQ-T | MTTQ-X | Ban-T | HĐND-T | HĐND-X | UBND-T | UBND-X | Sở | Xem-T | Xem-ĐV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Documents` — xem | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có |
| `Documents.Create` | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| `Documents.Edit` | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Có | Không | Không |
| `Documents.Delete` | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |

Role lập/nhận báo cáo (kể cả xã) được `Edit`. Viewer chỉ xem.

---

## Thông báo & layout dùng chung

Mọi role seed (kể cả `admin`) đều có: `Layouts.Admin`, `UserGuides`, `Notifications`, `Notifications.ViewOrganization`.

| Permission | SUPER | A-HĐND | A-UBND | MTTQ-T | MTTQ-X | Ban-T | HĐND-T | HĐND-X | UBND-T | UBND-X | Sở | Xem-T | Xem-ĐV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Notifications.ViewAll` — trang danh sách | Có | Có | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |
| `Notifications.Manage` — soạn / gửi | Có | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không | Không |

`HubNotification.Manage` (module SignalR) seed cho `admin` và `ADMIN_SUPER`.

---

## Quản trị nền tảng

| Nhóm / permission | SUPER | A-HĐND | A-UBND | Role nghiệp vụ còn lại |
| --- | --- | --- | --- | --- |
| Danh mục (`Catalog.*` CRUD) | Có | Không | Không | Không |
| `OrganizationUnits.*` (CV) | Có | Có | Có | Không |
| `Settings.*` (hệ thống, captcha, OTP, mail…) | Có | Không | Không | Không |
| `Workflow.*` designer (nháp / xuất bản) | Có | Không | Không | Không |
| `SeedTools.*` | Không | Không | Không | Không — chỉ `admin` host |
| `AppVersions.*` + `MobileApp.Manage` | Có | Không | Không | Không |
| `AccountDeletionRequests` (Default / Update / Delete / Lock) | Có | Không | Không | Không |
| CmsKit (trang, blog, tag) | Có | Có | Có | Không |
| Identity Users (+ `ManageRoles`, OU) | Có | Có | Có | Không |
| Identity Roles (màn Quản lý vai trò) | Có | Không | Không | Không |
| Identity OrganizationUnits | Có | Có | Có | Không |
| Audit Logging | Có | Có | Có | Không |

User và quyền dùng Identity ABP, **không** lọc theo khối HĐND/UBND (Q-143, Q-154). `ADMIN_HDND` / `ADMIN_UBND` quản lý user (kể cả gán vai) + OU + tin tức; không vào màn Quản lý vai trò; không catalog / settings / workflow designer; không `ViewAll` / `ProcessAll`.

`AccountDeletionRequests.Create` (công dân gửi yêu cầu) không nằm trong grant admin.

---

## Tóm tắt theo từng role

### `ADMIN_SUPER`

Toàn quyền nghiệp vụ và quản trị: mọi hồ sơ (`ViewAll` + `ProcessAll` + khối HĐND/UBND), tạo/import/xem đã xóa, báo cáo tỉnh, tài liệu đầy đủ, danh mục, cấu hình hệ thống, **cấu hình quy trình**, user/vai trò/OU, audit, CmsKit, thông báo (xem + gửi), version app / APK, hàng đợi xóa tài khoản. Không dùng SeedTools.

### `ADMIN_HDND`

Quản trị khối HĐND: user (không màn Roles), OU, CmsKit, thông báo danh sách. Hồ sơ: xem/xử lý theo OU + **khối HĐND**; tạo/import/xem đã xóa; **không** `ViewAll` / `ProcessAll` / khối UBND. Báo cáo: lập/gửi trong phạm vi mình, không `ProvinceWide`. Tài liệu đầy đủ. Không catalog / settings / workflow / SeedTools / app version.

### `ADMIN_UBND`

Như `ADMIN_HDND` nhưng khối **UBND** (`ViewUbnd` / `ProcessUbnd`), không khối HĐND.

### `MTTQ_TINH`

Tạo/import hồ sơ, nghi trùng, xem đã xóa, xử lý theo đơn vị. Báo cáo tỉnh (lập/gửi/thu hồi). Tài liệu xem + sửa. Không xem/xử lý mọi hồ sơ hay theo khối.

### `MTTQ_XA_PHUONG`

Như MTTQ tỉnh nhưng báo cáo **không** `ProvinceWide`.

### `BAN_DAN_CHU_TINH`

Tạo/import hồ sơ, nghi trùng, xem đã xóa, xử lý theo đơn vị. Báo cáo: chỉ xem + đánh dấu đọc — **không** lập/gửi/thu hồi, không `ProvinceWide` (Q-149). Tài liệu xem + sửa.

### `HDND_TINH` / `UBND_TINH`

Xem + xử lý theo đơn vị. Báo cáo tỉnh (lập/gửi/thu hồi). Tài liệu xem + sửa. Không tạo/import, không xem đã xóa, không `ViewAll` / `ProcessAll`.

### `HDND_XA_PHUONG` / `UBND_XA_PHUONG` / `SO_NGANH_UBND_TINH`

Xem + xử lý theo đơn vị. Báo cáo lập/gửi trong phạm vi đơn vị (không `ProvinceWide`). Tài liệu xem + sửa. Không tạo/import.

### `VIEWER_TINH`

Chỉ xem: `ViewAll` + báo cáo tỉnh (không lập, không `MarkRead`). Tài liệu chỉ xem. Không `Process`.

### `VIEWER_DON_VI`

Chỉ xem theo đơn vị + xem báo cáo (không lập, không `ProvinceWide`, không `MarkRead`). Tài liệu chỉ xem. Không `Process`.

### `admin` (host)

Gần `ADMIN_SUPER` về hồ sơ/báo cáo/cấu hình/OU/catalog/thông báo/app; **cộng** SeedTools; Identity/Audit/CmsKit theo mặc định ABP. **Không** `Workflow.*` designer.

---

## Theo quy trình — không gắn một permission riêng

| Việc | Runtime |
| --- | --- |
| Công khai hồ sơ | Tick `MANAGE_PUBLIC` + xử lý chính; `ProcessAll` inject |
| Công khai kết quả trả lời | Tick `MANAGE_RESULT_PUBLIC` + xử lý chính; `ProcessAll` inject |
| Phối hợp | Nhập kết quả đơn vị mình, nút «Cập nhật tiến độ», kèm file (Q-159) |
| Hủy tiếp nhận | Tick `CANCEL` (seed B1/B2). `ProcessAll` hiện Hủy mọi bước. Bước sau user thường dùng Trả lại |
| Sở chuyển tỉnh ↔ xã | Q-161: không được chuyển |
| Nhập kết quả giải quyết | Tick `WRITE_PETITION_RESULT` + xử lý chính. `ProcessAll` / khối khớp bỏ qua tick |
| Trả lại, từ chối, mở lại | Theo cấu hình quy trình (Q-157). Hủy không mở lại |
| Trình Trung ương | Có cạnh graph + user là xử lý chính (`ProcessAll` / khối khớp). Không còn `Petitions.TransferToCentral` |
| Đính kèm nội dung hồ sơ | Tick `CLASSIFY_PETITION` + xử lý chính; `ProcessAll` / khối khớp bỏ qua tick |
| Đính kèm câu trả lời | Tick `WRITE_PETITION_RESULT` + xử lý chính; `ProcessAll` / khối khớp bỏ qua tick |

Người gửi kiến nghị vẫn đính kèm được khi gửi hồ sơ (Q-148). Upload lúc tạo thủ công theo `Petitions.Create`.

---

## Permission đã thu hồi (obsolete)

Không còn trên UI quyền; boot / migrate set `false` mọi role:

- `CitizenVoice.Dashboard`
- `Petitions.CreateManual` (gộp vào `Create`)
- `Petitions.Delete` / `ManageAttachments` / `TransferToCentral` / `ProcessAny`
- `Workflow.Cancel` / `ApprovePublic` / `CrossHandoff`

---

## File code

| File | Vai trò |
| --- | --- |
| `CitizenVoice/Permissions/CitizenVoicePermissions.cs` | Tên permission |
| `CitizenVoice/Permissions/CitizenVoicePermissionDefinitionProvider.cs` | Cây UI quyền |
| `CitizenVoice/Permissions/CitizenVoiceRolePermissionGrants.cs` | Batch grant nghiệp vụ |
| `CitizenVoice/Permissions/CitizenVoiceBlockAdminPermissionGrants.cs` | `ADMIN_HDND` / `ADMIN_UBND` |
| `CitizenVoice/Permissions/CitizenVoiceAdminSuperPermissionGrants.cs` | Identity / Audit / CmsKit |
| `CitizenVoice/Permissions/CitizenVoiceStartupPermissionEnsureService.cs` | Ensure lúc boot |
| `CitizenVoice/Data/CitizenVoiceSeedDataContributor.cs` | Seed `--migrate-database` |
