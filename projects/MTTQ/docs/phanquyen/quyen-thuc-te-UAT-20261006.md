# Quyền thực tế của từng vai trò trên UAT — 06/10/2026

> **Mục đích:** đưa BA chốt quyền đúng của từng vai trò, làm căn cứ sửa kết quả mong đợi của các case phân quyền.
> Đây là **ảnh chụp hiện trạng hệ thống**, không phải kỳ vọng nghiệp vụ. BA đánh dấu ô nào sai thì ghi vào cột/ghi chú tương ứng.

## Dấu vân tay môi trường
- Màn: https://ubmattran-caobang.ddns.net/admin/Identity/Roles (HTTP 200) · nguồn quyền: `GET /api/permission-management/permissions?providerName=R&providerKey=<vai trò>` (dữ liệu của modal «Quyền»)
- Thời điểm: 2026-10-06T09:39:33.886Z · tài khoản: admin_A (super admin) · commit repo: 1e263cb
- Chỉ đọc: request ghi bị chặn ở trình duyệt (2): POST /signalr-hubs/system-notification/negotiate?negotiateVersion=1 · POST /signalr-hubs/system-notification/negotiate?negotiateVersion=1
- Ảnh màn vai trò: `results/phanquyen/2026-10-06-quyen-vai-tro/man-vai-tro.png` · bản Excel: `docs/phanquyen/quyen-thuc-te-UAT-20261006.xlsx`

## 16 vai trò

| Vai trò | Mặc định | Công khai | Tĩnh | Số người dùng | Số quyền được cấp |
|---|:-:|:-:|:-:|--:|--:|
| `admin` |  | ✓ | ✓ | 3 | 152 / 155 |
| `ADMIN_HDND` |  |  |  | 2 | 43 / 155 |
| `ADMIN_SUPER` |  |  |  | 5 | 118 / 155 |
| `ADMIN_UBND` |  |  |  | 2 | 42 / 155 |
| `BAN_DAN_CHU_TINH` |  |  |  | 3 | 20 / 155 |
| `BAN_DAN_CHU_XA_PHUONG` |  |  |  | 1 | 19 / 155 |
| `HDND_TINH` |  |  |  | 2 | 15 / 155 |
| `HDND_XA_PHUONG` |  |  |  | 59 | 13 / 155 |
| `MTTQ_TINH` |  |  |  | 2 | 20 / 155 |
| `MTTQ_XA_PHUONG` |  |  |  | 60 | 19 / 155 |
| `QA` |  |  |  | 0 | 0 / 155 |
| `SO_NGANH_UBND_TINH` |  |  |  | 18 | 13 / 155 |
| `UBND_TINH` |  |  |  | 2 | 14 / 155 |
| `UBND_XA_PHUONG` |  |  |  | 58 | 10 / 155 |
| `VIEWER_DON_VI` |  |  |  | 1 | 7 / 155 |
| `VIEWER_TINH` |  |  |  | 1 | 9 / 155 |

## Ma trận vai trò × quyền

✓ = được cấp · trống = không cấp. Quyền con thụt lề bằng «↳». Cột cuối để BA ghi chốt.

### Quản lý danh tính (`AbpIdentity`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Quản lý vai trò | `AbpIdentity.Roles` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `AbpIdentity.Roles.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Sửa | `AbpIdentity.Roles.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `AbpIdentity.Roles.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Thay đổi quyền | `AbpIdentity.Roles.ManagePermissions` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Quản lý người dùng | `AbpIdentity.Users` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `AbpIdentity.Users.Create` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Sửa | `AbpIdentity.Users.Update` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ ↳ Quản lý vai trò | `AbpIdentity.Users.Update.ManageRoles` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ ↳ Quản lý cây đơn vị | `AbpIdentity.Users.Update.ManageOU` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `AbpIdentity.Users.Delete` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Thay đổi quyền | `AbpIdentity.Users.ManagePermissions` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Đăng nhập thay | `AbpIdentity.Users.Impersonation` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Nhập | `AbpIdentity.Users.Import` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xuất | `AbpIdentity.Users.Export` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xem chi tiết | `AbpIdentity.Users.ViewDetails` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| Quản lý đơn vị tổ chức | `AbpIdentity.OrganizationUnits` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Quản lý cây đơn vị | `AbpIdentity.OrganizationUnits.ManageOU` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Quản lý vai trò | `AbpIdentity.OrganizationUnits.ManageRoles` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Quản lý người dùng | `AbpIdentity.OrganizationUnits.ManageMembers` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| Quản lý claim | `AbpIdentity.ClaimTypes` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `AbpIdentity.ClaimTypes.Create` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Sửa | `AbpIdentity.ClaimTypes.Update` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `AbpIdentity.ClaimTypes.Delete` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Quản lý cài đặt | `AbpIdentity.SettingManagement` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Nhật ký bảo mật | `AbpIdentity.SecurityLogs` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Phiên đăng nhập | `AbpIdentity.Sessions` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |

### Tài khoản (`AbpAccount`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Quản lý cài đặt | `AbpAccount.SettingManagement` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |

### Cài đặt quản lý (`SettingManagement`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Gửi email | `SettingManagement.Emailing` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Kiểm tra gửi email | `SettingManagement.Emailing.Test` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Múi giờ | `SettingManagement.TimeZone` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |

### Quản lý tính năng (`FeatureManagement`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Quản lý các tính năng của Máy chủ lưu trữ | `FeatureManagement.ManageHostFeatures` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |

### Permission:Saas (`Saas`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Permission:SettingManagement | `Saas.SettingManagement` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Permission:TenantManagement | `Saas.Tenants` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `Saas.Tenants.Create` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Permission:Edit | `Saas.Tenants.Update` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `Saas.Tenants.Delete` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Permission:ManageFeatures | `Saas.Tenants.ManageFeatures` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Permission:ManageConnectionStrings | `Saas.Tenants.ManageConnectionStrings` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Permission:SetPassword | `Saas.Tenants.SetPassword` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Permission:Impersonation | `Saas.Tenants.Impersonation` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Permission:EditionManagement | `Saas.Editions` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `Saas.Editions.Create` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Permission:Edit | `Saas.Editions.Update` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `Saas.Editions.Delete` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Permission:ManageFeatures | `Saas.Editions.ManageFeatures` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |

### CmsKit (`CmsKit`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Quản lý thẻ | `CmsKit.Tags` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo ra | `CmsKit.Tags.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CmsKit.Tags.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa bỏ | `CmsKit.Tags.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Quản lý Trang | `CmsKit.Pages` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo ra | `CmsKit.Pages.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CmsKit.Pages.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa bỏ | `CmsKit.Pages.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Đặt làm trang chủ | `CmsKit.Pages.SetAsHomePage` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Quản lý blog | `CmsKit.Blogs` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo ra | `CmsKit.Blogs.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CmsKit.Blogs.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa bỏ | `CmsKit.Blogs.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Đặc trưng | `CmsKit.Blogs.Features` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Quản lý bài viết | `CmsKit.BlogPosts` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo ra | `CmsKit.BlogPosts.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CmsKit.BlogPosts.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa bỏ | `CmsKit.BlogPosts.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Công bố | `CmsKit.BlogPosts.Publish` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |

### Ghi nhật ký kiểm tra (`AuditLogging`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Nhật ký kiểm tra | `AuditLogging.AuditLogs` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Permission:Export | `AuditLogging.AuditLogs.Export` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |

### Core (`Core`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Tài liệu | `Core.Documents` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ | |
| ↳ Tạo tài liệu | `Core.Documents.Create` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Sửa tài liệu | `Core.Documents.Edit` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ |  |  | |
| ↳ Xóa tài liệu | `Core.Documents.Delete` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |

### Thông báo Hub (`HubNotification`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Quản lý thông báo Hub | `HubNotification.Manage` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |

### CitizenVoice (`CitizenVoice`)

| Quyền | Mã | `admin` | `ADMIN_HDND` | `ADMIN_SUPER` | `ADMIN_UBND` | `BAN_DAN_CHU_TINH` | `BAN_DAN_CHU_XA_PHUONG` | `HDND_TINH` | `HDND_XA_PHUONG` | `MTTQ_TINH` | `MTTQ_XA_PHUONG` | `QA` | `SO_NGANH_UBND_TINH` | `UBND_TINH` | `UBND_XA_PHUONG` | `VIEWER_DON_VI` | `VIEWER_TINH` | BA chốt |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Layout | `CitizenVoice.Layouts` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Vào layout quản trị | `CitizenVoice.Layouts.Admin` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Đơn vị tổ chức | `CitizenVoice.OrganizationUnits` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `CitizenVoice.OrganizationUnits.Create` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CitizenVoice.OrganizationUnits.Update` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `CitizenVoice.OrganizationUnits.Delete` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| Lĩnh vực | `CitizenVoice.Catalog.PetitionCategories` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `CitizenVoice.Catalog.PetitionCategories.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CitizenVoice.Catalog.PetitionCategories.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `CitizenVoice.Catalog.PetitionCategories.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Nhóm lĩnh vực | `CitizenVoice.Catalog.PetitionCategoryGroups` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `CitizenVoice.Catalog.PetitionCategoryGroups.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CitizenVoice.Catalog.PetitionCategoryGroups.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `CitizenVoice.Catalog.PetitionCategoryGroups.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Địa bàn | `CitizenVoice.Catalog.Address` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `CitizenVoice.Catalog.Address.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CitizenVoice.Catalog.Address.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `CitizenVoice.Catalog.Address.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Trạng thái | `CitizenVoice.Catalog.StatusConfigs` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `CitizenVoice.Catalog.StatusConfigs.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CitizenVoice.Catalog.StatusConfigs.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `CitizenVoice.Catalog.StatusConfigs.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Cấp đơn vị | `CitizenVoice.Catalog.UnitLevels` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `CitizenVoice.Catalog.UnitLevels.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CitizenVoice.Catalog.UnitLevels.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `CitizenVoice.Catalog.UnitLevels.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Loại đơn vị | `CitizenVoice.Catalog.UnitTypes` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `CitizenVoice.Catalog.UnitTypes.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CitizenVoice.Catalog.UnitTypes.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `CitizenVoice.Catalog.UnitTypes.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Đối tượng | `CitizenVoice.Catalog.CitizenAudiences` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo | `CitizenVoice.Catalog.CitizenAudiences.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật | `CitizenVoice.Catalog.CitizenAudiences.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa | `CitizenVoice.Catalog.CitizenAudiences.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Xem hồ sơ (theo đơn vị) | `CitizenVoice.Petitions` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ | |
| ↳ Thêm hồ sơ thủ công | `CitizenVoice.Petitions.Create` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |  | ✓ | ✓ |  |  |  |  |  |  | |
| ↳ Nhập hồ sơ từ Excel | `CitizenVoice.Petitions.Import` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |  | ✓ | ✓ |  |  |  |  |  |  | |
| ↳ Xóa hồ sơ | `CitizenVoice.Petitions.Delete` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |  | ✓ | ✓ |  |  |  |  |  |  | |
| ↳ Xem hồ sơ đã xóa | `CitizenVoice.Petitions.ViewDeleted` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |  | ✓ | ✓ |  |  |  |  |  |  | |
| ↳ Kiểm tra nghi trùng | `CitizenVoice.Petitions.DuplicateCheck` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |  | ✓ | ✓ |  |  |  |  |  |  | |
| ↳ Quản lý tệp đính kèm | `CitizenVoice.Petitions.ManageAttachments` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |  | ✓ | ✓ |  |  |  |  |  |  | |
| ↳ Xử lý hồ sơ theo đơn vị | `CitizenVoice.Petitions.Process` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ |  |  | |
| ↳ Xem mọi hồ sơ | `CitizenVoice.Petitions.ViewAll` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  | ✓ | |
| ↳ ↳ Xử lý mọi hồ sơ | `CitizenVoice.Petitions.ProcessAll` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Trình hồ sơ lên Trung ương | `CitizenVoice.Petitions.TransferToCentral` | ✓ | ✓ | ✓ |  |  |  | ✓ |  |  |  |  |  |  |  |  |  | |
| Cấu hình quy trình | `CitizenVoice.Workflow` |  |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Sửa bản nháp quy trình | `CitizenVoice.Workflow.ManageDefinitions` |  |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xuất bản quy trình | `CitizenVoice.Workflow.Publish` |  |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Báo cáo | `CitizenVoice.Reports` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ | |
| ↳ Lập / sinh báo cáo | `CitizenVoice.Reports.Generate` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ |  |  |  | |
| ↳ Gửi báo cáo | `CitizenVoice.Reports.Send` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ |  |  |  | |
| ↳ Thu hồi báo cáo | `CitizenVoice.Reports.Recall` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ |  |  |  | |
| ↳ Đánh dấu đã đọc / hoàn thành | `CitizenVoice.Reports.MarkRead` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ |  |  | |
| ↳ Thống kê / báo cáo phạm vi tỉnh | `CitizenVoice.Reports.ProvinceWide` | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ |  | ✓ |  |  |  | ✓ |  |  | ✓ | |
| Cấu hình hệ thống | `CitizenVoice.Settings` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cấu hình kiểm tra hồ sơ trùng | `CitizenVoice.Settings.DuplicateCheck` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cấu hình thông tin trang | `CitizenVoice.Settings.SiteInfo` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cấu hình Captcha | `CitizenVoice.Settings.Captcha` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cấu hình OTP | `CitizenVoice.Settings.Otp` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cấu hình mẫu email | `CitizenVoice.Settings.EmailTemplates` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Seed dữ liệu mẫu | `CitizenVoice.SeedTools` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Seed tin tức mẫu | `CitizenVoice.SeedTools.News` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Seed ý kiến / kiến nghị mẫu | `CitizenVoice.SeedTools.Petitions` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Khôi phục bản nháp quy trình mặc định | `CitizenVoice.SeedTools.RestoreWorkflow` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa toàn bộ hồ sơ yêu cầu kiến nghị | `CitizenVoice.SeedTools.PurgePetitions` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa / seed lại danh mục | `CitizenVoice.SeedTools.Catalog` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Seed lại user, role & quyền | `CitizenVoice.SeedTools.Identity` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Xem hướng dẫn sử dụng (admin) | `CitizenVoice.UserGuides` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Xem thông báo hệ thống | `CitizenVoice.Notifications` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ | |
| ↳ Xem thông báo đơn vị | `CitizenVoice.Notifications.ViewOrganization` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ | |
| ↳ Trang danh sách thông báo | `CitizenVoice.Notifications.ViewAll` | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Quản lý gửi thông báo | `CitizenVoice.Notifications.Manage` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Cập nhật APK ứng dụng di động | `CitizenVoice.MobileApp.Manage` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Quản lý phiên bản app | `CitizenVoice.AppVersions` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Tạo phiên bản app | `CitizenVoice.AppVersions.Create` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Sửa phiên bản app | `CitizenVoice.AppVersions.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa phiên bản app | `CitizenVoice.AppVersions.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cấu hình kiểm tra phiên bản | `CitizenVoice.AppVersions.ManageSettings` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| Yêu cầu xóa tài khoản | `CitizenVoice.AccountDeletionRequests` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Gửi yêu cầu xóa tài khoản | `CitizenVoice.AccountDeletionRequests.Create` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Cập nhật / xóa tài khoản theo yêu cầu | `CitizenVoice.AccountDeletionRequests.Update` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Xóa bản ghi yêu cầu | `CitizenVoice.AccountDeletionRequests.Delete` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |
| ↳ Khóa / mở khóa tài khoản | `CitizenVoice.AccountDeletionRequests.LockAccount` | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | |

## Danh sách quyền theo từng vai trò

### `admin` — 152 quyền

- **Quản lý danh tính:** Quản lý vai trò (`AbpIdentity.Roles`) · Tạo (`AbpIdentity.Roles.Create`) · Sửa (`AbpIdentity.Roles.Update`) · Xóa (`AbpIdentity.Roles.Delete`) · Thay đổi quyền (`AbpIdentity.Roles.ManagePermissions`) · Quản lý người dùng (`AbpIdentity.Users`) · Tạo (`AbpIdentity.Users.Create`) · Sửa (`AbpIdentity.Users.Update`) · Quản lý vai trò (`AbpIdentity.Users.Update.ManageRoles`) · Quản lý cây đơn vị (`AbpIdentity.Users.Update.ManageOU`) · Xóa (`AbpIdentity.Users.Delete`) · Thay đổi quyền (`AbpIdentity.Users.ManagePermissions`) · Đăng nhập thay (`AbpIdentity.Users.Impersonation`) · Nhập (`AbpIdentity.Users.Import`) · Xuất (`AbpIdentity.Users.Export`) · Xem chi tiết (`AbpIdentity.Users.ViewDetails`) · Quản lý đơn vị tổ chức (`AbpIdentity.OrganizationUnits`) · Quản lý cây đơn vị (`AbpIdentity.OrganizationUnits.ManageOU`) · Quản lý vai trò (`AbpIdentity.OrganizationUnits.ManageRoles`) · Quản lý người dùng (`AbpIdentity.OrganizationUnits.ManageMembers`) · Quản lý claim (`AbpIdentity.ClaimTypes`) · Tạo (`AbpIdentity.ClaimTypes.Create`) · Sửa (`AbpIdentity.ClaimTypes.Update`) · Xóa (`AbpIdentity.ClaimTypes.Delete`) · Quản lý cài đặt (`AbpIdentity.SettingManagement`) · Nhật ký bảo mật (`AbpIdentity.SecurityLogs`) · Phiên đăng nhập (`AbpIdentity.Sessions`)
- **Tài khoản:** Quản lý cài đặt (`AbpAccount.SettingManagement`)
- **Cài đặt quản lý:** Gửi email (`SettingManagement.Emailing`) · Kiểm tra gửi email (`SettingManagement.Emailing.Test`) · Múi giờ (`SettingManagement.TimeZone`)
- **Quản lý tính năng:** Quản lý các tính năng của Máy chủ lưu trữ (`FeatureManagement.ManageHostFeatures`)
- **Permission:Saas:** Permission:SettingManagement (`Saas.SettingManagement`) · Permission:TenantManagement (`Saas.Tenants`) · Tạo (`Saas.Tenants.Create`) · Permission:Edit (`Saas.Tenants.Update`) · Xóa (`Saas.Tenants.Delete`) · Permission:ManageFeatures (`Saas.Tenants.ManageFeatures`) · Permission:ManageConnectionStrings (`Saas.Tenants.ManageConnectionStrings`) · Permission:SetPassword (`Saas.Tenants.SetPassword`) · Permission:Impersonation (`Saas.Tenants.Impersonation`) · Permission:EditionManagement (`Saas.Editions`) · Tạo (`Saas.Editions.Create`) · Permission:Edit (`Saas.Editions.Update`) · Xóa (`Saas.Editions.Delete`) · Permission:ManageFeatures (`Saas.Editions.ManageFeatures`)
- **CmsKit:** Quản lý thẻ (`CmsKit.Tags`) · Tạo ra (`CmsKit.Tags.Create`) · Cập nhật (`CmsKit.Tags.Update`) · Xóa bỏ (`CmsKit.Tags.Delete`) · Quản lý Trang (`CmsKit.Pages`) · Tạo ra (`CmsKit.Pages.Create`) · Cập nhật (`CmsKit.Pages.Update`) · Xóa bỏ (`CmsKit.Pages.Delete`) · Đặt làm trang chủ (`CmsKit.Pages.SetAsHomePage`) · Quản lý blog (`CmsKit.Blogs`) · Tạo ra (`CmsKit.Blogs.Create`) · Cập nhật (`CmsKit.Blogs.Update`) · Xóa bỏ (`CmsKit.Blogs.Delete`) · Đặc trưng (`CmsKit.Blogs.Features`) · Quản lý bài viết (`CmsKit.BlogPosts`) · Tạo ra (`CmsKit.BlogPosts.Create`) · Cập nhật (`CmsKit.BlogPosts.Update`) · Xóa bỏ (`CmsKit.BlogPosts.Delete`) · Công bố (`CmsKit.BlogPosts.Publish`)
- **Ghi nhật ký kiểm tra:** Nhật ký kiểm tra (`AuditLogging.AuditLogs`) · Permission:Export (`AuditLogging.AuditLogs.Export`)
- **Core:** Tài liệu (`Core.Documents`) · Tạo tài liệu (`Core.Documents.Create`) · Sửa tài liệu (`Core.Documents.Edit`) · Xóa tài liệu (`Core.Documents.Delete`)
- **Thông báo Hub:** Quản lý thông báo Hub (`HubNotification.Manage`)
- **CitizenVoice:** Layout (`CitizenVoice.Layouts`) · Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Đơn vị tổ chức (`CitizenVoice.OrganizationUnits`) · Tạo (`CitizenVoice.OrganizationUnits.Create`) · Cập nhật (`CitizenVoice.OrganizationUnits.Update`) · Xóa (`CitizenVoice.OrganizationUnits.Delete`) · Lĩnh vực (`CitizenVoice.Catalog.PetitionCategories`) · Tạo (`CitizenVoice.Catalog.PetitionCategories.Create`) · Cập nhật (`CitizenVoice.Catalog.PetitionCategories.Update`) · Xóa (`CitizenVoice.Catalog.PetitionCategories.Delete`) · Nhóm lĩnh vực (`CitizenVoice.Catalog.PetitionCategoryGroups`) · Tạo (`CitizenVoice.Catalog.PetitionCategoryGroups.Create`) · Cập nhật (`CitizenVoice.Catalog.PetitionCategoryGroups.Update`) · Xóa (`CitizenVoice.Catalog.PetitionCategoryGroups.Delete`) · Địa bàn (`CitizenVoice.Catalog.Address`) · Tạo (`CitizenVoice.Catalog.Address.Create`) · Cập nhật (`CitizenVoice.Catalog.Address.Update`) · Xóa (`CitizenVoice.Catalog.Address.Delete`) · Trạng thái (`CitizenVoice.Catalog.StatusConfigs`) · Tạo (`CitizenVoice.Catalog.StatusConfigs.Create`) · Cập nhật (`CitizenVoice.Catalog.StatusConfigs.Update`) · Xóa (`CitizenVoice.Catalog.StatusConfigs.Delete`) · Cấp đơn vị (`CitizenVoice.Catalog.UnitLevels`) · Tạo (`CitizenVoice.Catalog.UnitLevels.Create`) · Cập nhật (`CitizenVoice.Catalog.UnitLevels.Update`) · Xóa (`CitizenVoice.Catalog.UnitLevels.Delete`) · Loại đơn vị (`CitizenVoice.Catalog.UnitTypes`) · Tạo (`CitizenVoice.Catalog.UnitTypes.Create`) · Cập nhật (`CitizenVoice.Catalog.UnitTypes.Update`) · Xóa (`CitizenVoice.Catalog.UnitTypes.Delete`) · Đối tượng (`CitizenVoice.Catalog.CitizenAudiences`) · Tạo (`CitizenVoice.Catalog.CitizenAudiences.Create`) · Cập nhật (`CitizenVoice.Catalog.CitizenAudiences.Update`) · Xóa (`CitizenVoice.Catalog.CitizenAudiences.Delete`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Thêm hồ sơ thủ công (`CitizenVoice.Petitions.Create`) · Nhập hồ sơ từ Excel (`CitizenVoice.Petitions.Import`) · Xóa hồ sơ (`CitizenVoice.Petitions.Delete`) · Xem hồ sơ đã xóa (`CitizenVoice.Petitions.ViewDeleted`) · Kiểm tra nghi trùng (`CitizenVoice.Petitions.DuplicateCheck`) · Quản lý tệp đính kèm (`CitizenVoice.Petitions.ManageAttachments`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Xem mọi hồ sơ (`CitizenVoice.Petitions.ViewAll`) · Xử lý mọi hồ sơ (`CitizenVoice.Petitions.ProcessAll`) · Trình hồ sơ lên Trung ương (`CitizenVoice.Petitions.TransferToCentral`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Thống kê / báo cáo phạm vi tỉnh (`CitizenVoice.Reports.ProvinceWide`) · Cấu hình hệ thống (`CitizenVoice.Settings`) · Cấu hình kiểm tra hồ sơ trùng (`CitizenVoice.Settings.DuplicateCheck`) · Cấu hình thông tin trang (`CitizenVoice.Settings.SiteInfo`) · Cấu hình Captcha (`CitizenVoice.Settings.Captcha`) · Cấu hình OTP (`CitizenVoice.Settings.Otp`) · Cấu hình mẫu email (`CitizenVoice.Settings.EmailTemplates`) · Seed dữ liệu mẫu (`CitizenVoice.SeedTools`) · Seed tin tức mẫu (`CitizenVoice.SeedTools.News`) · Seed ý kiến / kiến nghị mẫu (`CitizenVoice.SeedTools.Petitions`) · Khôi phục bản nháp quy trình mặc định (`CitizenVoice.SeedTools.RestoreWorkflow`) · Xóa toàn bộ hồ sơ yêu cầu kiến nghị (`CitizenVoice.SeedTools.PurgePetitions`) · Xóa / seed lại danh mục (`CitizenVoice.SeedTools.Catalog`) · Seed lại user, role & quyền (`CitizenVoice.SeedTools.Identity`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`) · Trang danh sách thông báo (`CitizenVoice.Notifications.ViewAll`) · Quản lý gửi thông báo (`CitizenVoice.Notifications.Manage`) · Cập nhật APK ứng dụng di động (`CitizenVoice.MobileApp.Manage`) · Quản lý phiên bản app (`CitizenVoice.AppVersions`) · Tạo phiên bản app (`CitizenVoice.AppVersions.Create`) · Sửa phiên bản app (`CitizenVoice.AppVersions.Update`) · Xóa phiên bản app (`CitizenVoice.AppVersions.Delete`) · Cấu hình kiểm tra phiên bản (`CitizenVoice.AppVersions.ManageSettings`) · Yêu cầu xóa tài khoản (`CitizenVoice.AccountDeletionRequests`) · Gửi yêu cầu xóa tài khoản (`CitizenVoice.AccountDeletionRequests.Create`) · Cập nhật / xóa tài khoản theo yêu cầu (`CitizenVoice.AccountDeletionRequests.Update`) · Xóa bản ghi yêu cầu (`CitizenVoice.AccountDeletionRequests.Delete`) · Khóa / mở khóa tài khoản (`CitizenVoice.AccountDeletionRequests.LockAccount`)

### `ADMIN_HDND` — 43 quyền

- **Quản lý danh tính:** Quản lý người dùng (`AbpIdentity.Users`) · Tạo (`AbpIdentity.Users.Create`) · Sửa (`AbpIdentity.Users.Update`) · Quản lý vai trò (`AbpIdentity.Users.Update.ManageRoles`) · Quản lý cây đơn vị (`AbpIdentity.Users.Update.ManageOU`) · Xóa (`AbpIdentity.Users.Delete`) · Thay đổi quyền (`AbpIdentity.Users.ManagePermissions`) · Xem chi tiết (`AbpIdentity.Users.ViewDetails`) · Quản lý đơn vị tổ chức (`AbpIdentity.OrganizationUnits`) · Quản lý cây đơn vị (`AbpIdentity.OrganizationUnits.ManageOU`) · Quản lý vai trò (`AbpIdentity.OrganizationUnits.ManageRoles`) · Quản lý người dùng (`AbpIdentity.OrganizationUnits.ManageMembers`)
- **Ghi nhật ký kiểm tra:** Nhật ký kiểm tra (`AuditLogging.AuditLogs`) · Permission:Export (`AuditLogging.AuditLogs.Export`)
- **Core:** Tài liệu (`Core.Documents`) · Tạo tài liệu (`Core.Documents.Create`) · Sửa tài liệu (`Core.Documents.Edit`) · Xóa tài liệu (`Core.Documents.Delete`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Đơn vị tổ chức (`CitizenVoice.OrganizationUnits`) · Tạo (`CitizenVoice.OrganizationUnits.Create`) · Cập nhật (`CitizenVoice.OrganizationUnits.Update`) · Xóa (`CitizenVoice.OrganizationUnits.Delete`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Thêm hồ sơ thủ công (`CitizenVoice.Petitions.Create`) · Nhập hồ sơ từ Excel (`CitizenVoice.Petitions.Import`) · Xóa hồ sơ (`CitizenVoice.Petitions.Delete`) · Xem hồ sơ đã xóa (`CitizenVoice.Petitions.ViewDeleted`) · Kiểm tra nghi trùng (`CitizenVoice.Petitions.DuplicateCheck`) · Quản lý tệp đính kèm (`CitizenVoice.Petitions.ManageAttachments`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Xem mọi hồ sơ (`CitizenVoice.Petitions.ViewAll`) · Trình hồ sơ lên Trung ương (`CitizenVoice.Petitions.TransferToCentral`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Thống kê / báo cáo phạm vi tỉnh (`CitizenVoice.Reports.ProvinceWide`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`) · Trang danh sách thông báo (`CitizenVoice.Notifications.ViewAll`)

### `ADMIN_SUPER` — 118 quyền

- **Quản lý danh tính:** Quản lý vai trò (`AbpIdentity.Roles`) · Tạo (`AbpIdentity.Roles.Create`) · Sửa (`AbpIdentity.Roles.Update`) · Xóa (`AbpIdentity.Roles.Delete`) · Thay đổi quyền (`AbpIdentity.Roles.ManagePermissions`) · Quản lý người dùng (`AbpIdentity.Users`) · Tạo (`AbpIdentity.Users.Create`) · Sửa (`AbpIdentity.Users.Update`) · Quản lý vai trò (`AbpIdentity.Users.Update.ManageRoles`) · Quản lý cây đơn vị (`AbpIdentity.Users.Update.ManageOU`) · Xóa (`AbpIdentity.Users.Delete`) · Thay đổi quyền (`AbpIdentity.Users.ManagePermissions`) · Xem chi tiết (`AbpIdentity.Users.ViewDetails`) · Quản lý đơn vị tổ chức (`AbpIdentity.OrganizationUnits`) · Quản lý cây đơn vị (`AbpIdentity.OrganizationUnits.ManageOU`) · Quản lý vai trò (`AbpIdentity.OrganizationUnits.ManageRoles`) · Quản lý người dùng (`AbpIdentity.OrganizationUnits.ManageMembers`)
- **CmsKit:** Quản lý thẻ (`CmsKit.Tags`) · Tạo ra (`CmsKit.Tags.Create`) · Cập nhật (`CmsKit.Tags.Update`) · Xóa bỏ (`CmsKit.Tags.Delete`) · Quản lý Trang (`CmsKit.Pages`) · Tạo ra (`CmsKit.Pages.Create`) · Cập nhật (`CmsKit.Pages.Update`) · Xóa bỏ (`CmsKit.Pages.Delete`) · Đặt làm trang chủ (`CmsKit.Pages.SetAsHomePage`) · Quản lý blog (`CmsKit.Blogs`) · Tạo ra (`CmsKit.Blogs.Create`) · Cập nhật (`CmsKit.Blogs.Update`) · Xóa bỏ (`CmsKit.Blogs.Delete`) · Đặc trưng (`CmsKit.Blogs.Features`) · Quản lý bài viết (`CmsKit.BlogPosts`) · Tạo ra (`CmsKit.BlogPosts.Create`) · Cập nhật (`CmsKit.BlogPosts.Update`) · Xóa bỏ (`CmsKit.BlogPosts.Delete`) · Công bố (`CmsKit.BlogPosts.Publish`)
- **Ghi nhật ký kiểm tra:** Nhật ký kiểm tra (`AuditLogging.AuditLogs`) · Permission:Export (`AuditLogging.AuditLogs.Export`)
- **Core:** Tài liệu (`Core.Documents`) · Tạo tài liệu (`Core.Documents.Create`) · Sửa tài liệu (`Core.Documents.Edit`) · Xóa tài liệu (`Core.Documents.Delete`)
- **Thông báo Hub:** Quản lý thông báo Hub (`HubNotification.Manage`)
- **CitizenVoice:** Layout (`CitizenVoice.Layouts`) · Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Đơn vị tổ chức (`CitizenVoice.OrganizationUnits`) · Tạo (`CitizenVoice.OrganizationUnits.Create`) · Cập nhật (`CitizenVoice.OrganizationUnits.Update`) · Xóa (`CitizenVoice.OrganizationUnits.Delete`) · Lĩnh vực (`CitizenVoice.Catalog.PetitionCategories`) · Tạo (`CitizenVoice.Catalog.PetitionCategories.Create`) · Cập nhật (`CitizenVoice.Catalog.PetitionCategories.Update`) · Xóa (`CitizenVoice.Catalog.PetitionCategories.Delete`) · Nhóm lĩnh vực (`CitizenVoice.Catalog.PetitionCategoryGroups`) · Tạo (`CitizenVoice.Catalog.PetitionCategoryGroups.Create`) · Cập nhật (`CitizenVoice.Catalog.PetitionCategoryGroups.Update`) · Xóa (`CitizenVoice.Catalog.PetitionCategoryGroups.Delete`) · Địa bàn (`CitizenVoice.Catalog.Address`) · Tạo (`CitizenVoice.Catalog.Address.Create`) · Cập nhật (`CitizenVoice.Catalog.Address.Update`) · Xóa (`CitizenVoice.Catalog.Address.Delete`) · Trạng thái (`CitizenVoice.Catalog.StatusConfigs`) · Tạo (`CitizenVoice.Catalog.StatusConfigs.Create`) · Cập nhật (`CitizenVoice.Catalog.StatusConfigs.Update`) · Xóa (`CitizenVoice.Catalog.StatusConfigs.Delete`) · Cấp đơn vị (`CitizenVoice.Catalog.UnitLevels`) · Tạo (`CitizenVoice.Catalog.UnitLevels.Create`) · Cập nhật (`CitizenVoice.Catalog.UnitLevels.Update`) · Xóa (`CitizenVoice.Catalog.UnitLevels.Delete`) · Loại đơn vị (`CitizenVoice.Catalog.UnitTypes`) · Tạo (`CitizenVoice.Catalog.UnitTypes.Create`) · Cập nhật (`CitizenVoice.Catalog.UnitTypes.Update`) · Xóa (`CitizenVoice.Catalog.UnitTypes.Delete`) · Đối tượng (`CitizenVoice.Catalog.CitizenAudiences`) · Tạo (`CitizenVoice.Catalog.CitizenAudiences.Create`) · Cập nhật (`CitizenVoice.Catalog.CitizenAudiences.Update`) · Xóa (`CitizenVoice.Catalog.CitizenAudiences.Delete`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Thêm hồ sơ thủ công (`CitizenVoice.Petitions.Create`) · Nhập hồ sơ từ Excel (`CitizenVoice.Petitions.Import`) · Xóa hồ sơ (`CitizenVoice.Petitions.Delete`) · Xem hồ sơ đã xóa (`CitizenVoice.Petitions.ViewDeleted`) · Kiểm tra nghi trùng (`CitizenVoice.Petitions.DuplicateCheck`) · Quản lý tệp đính kèm (`CitizenVoice.Petitions.ManageAttachments`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Xem mọi hồ sơ (`CitizenVoice.Petitions.ViewAll`) · Xử lý mọi hồ sơ (`CitizenVoice.Petitions.ProcessAll`) · Trình hồ sơ lên Trung ương (`CitizenVoice.Petitions.TransferToCentral`) · Cấu hình quy trình (`CitizenVoice.Workflow`) · Sửa bản nháp quy trình (`CitizenVoice.Workflow.ManageDefinitions`) · Xuất bản quy trình (`CitizenVoice.Workflow.Publish`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Thống kê / báo cáo phạm vi tỉnh (`CitizenVoice.Reports.ProvinceWide`) · Cấu hình hệ thống (`CitizenVoice.Settings`) · Cấu hình kiểm tra hồ sơ trùng (`CitizenVoice.Settings.DuplicateCheck`) · Cấu hình thông tin trang (`CitizenVoice.Settings.SiteInfo`) · Cấu hình Captcha (`CitizenVoice.Settings.Captcha`) · Cấu hình OTP (`CitizenVoice.Settings.Otp`) · Cấu hình mẫu email (`CitizenVoice.Settings.EmailTemplates`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`) · Trang danh sách thông báo (`CitizenVoice.Notifications.ViewAll`) · Quản lý gửi thông báo (`CitizenVoice.Notifications.Manage`) · Cập nhật APK ứng dụng di động (`CitizenVoice.MobileApp.Manage`) · Quản lý phiên bản app (`CitizenVoice.AppVersions`) · Tạo phiên bản app (`CitizenVoice.AppVersions.Create`) · Sửa phiên bản app (`CitizenVoice.AppVersions.Update`) · Xóa phiên bản app (`CitizenVoice.AppVersions.Delete`) · Cấu hình kiểm tra phiên bản (`CitizenVoice.AppVersions.ManageSettings`) · Yêu cầu xóa tài khoản (`CitizenVoice.AccountDeletionRequests`) · Cập nhật / xóa tài khoản theo yêu cầu (`CitizenVoice.AccountDeletionRequests.Update`) · Xóa bản ghi yêu cầu (`CitizenVoice.AccountDeletionRequests.Delete`) · Khóa / mở khóa tài khoản (`CitizenVoice.AccountDeletionRequests.LockAccount`)

### `ADMIN_UBND` — 42 quyền

- **Quản lý danh tính:** Quản lý người dùng (`AbpIdentity.Users`) · Tạo (`AbpIdentity.Users.Create`) · Sửa (`AbpIdentity.Users.Update`) · Quản lý vai trò (`AbpIdentity.Users.Update.ManageRoles`) · Quản lý cây đơn vị (`AbpIdentity.Users.Update.ManageOU`) · Xóa (`AbpIdentity.Users.Delete`) · Thay đổi quyền (`AbpIdentity.Users.ManagePermissions`) · Xem chi tiết (`AbpIdentity.Users.ViewDetails`) · Quản lý đơn vị tổ chức (`AbpIdentity.OrganizationUnits`) · Quản lý cây đơn vị (`AbpIdentity.OrganizationUnits.ManageOU`) · Quản lý vai trò (`AbpIdentity.OrganizationUnits.ManageRoles`) · Quản lý người dùng (`AbpIdentity.OrganizationUnits.ManageMembers`)
- **Ghi nhật ký kiểm tra:** Nhật ký kiểm tra (`AuditLogging.AuditLogs`) · Permission:Export (`AuditLogging.AuditLogs.Export`)
- **Core:** Tài liệu (`Core.Documents`) · Tạo tài liệu (`Core.Documents.Create`) · Sửa tài liệu (`Core.Documents.Edit`) · Xóa tài liệu (`Core.Documents.Delete`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Đơn vị tổ chức (`CitizenVoice.OrganizationUnits`) · Tạo (`CitizenVoice.OrganizationUnits.Create`) · Cập nhật (`CitizenVoice.OrganizationUnits.Update`) · Xóa (`CitizenVoice.OrganizationUnits.Delete`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Thêm hồ sơ thủ công (`CitizenVoice.Petitions.Create`) · Nhập hồ sơ từ Excel (`CitizenVoice.Petitions.Import`) · Xóa hồ sơ (`CitizenVoice.Petitions.Delete`) · Xem hồ sơ đã xóa (`CitizenVoice.Petitions.ViewDeleted`) · Kiểm tra nghi trùng (`CitizenVoice.Petitions.DuplicateCheck`) · Quản lý tệp đính kèm (`CitizenVoice.Petitions.ManageAttachments`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Xem mọi hồ sơ (`CitizenVoice.Petitions.ViewAll`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Thống kê / báo cáo phạm vi tỉnh (`CitizenVoice.Reports.ProvinceWide`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`) · Trang danh sách thông báo (`CitizenVoice.Notifications.ViewAll`)

### `BAN_DAN_CHU_TINH` — 20 quyền

- **Core:** Tài liệu (`Core.Documents`) · Sửa tài liệu (`Core.Documents.Edit`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Thêm hồ sơ thủ công (`CitizenVoice.Petitions.Create`) · Nhập hồ sơ từ Excel (`CitizenVoice.Petitions.Import`) · Xóa hồ sơ (`CitizenVoice.Petitions.Delete`) · Xem hồ sơ đã xóa (`CitizenVoice.Petitions.ViewDeleted`) · Kiểm tra nghi trùng (`CitizenVoice.Petitions.DuplicateCheck`) · Quản lý tệp đính kèm (`CitizenVoice.Petitions.ManageAttachments`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Thống kê / báo cáo phạm vi tỉnh (`CitizenVoice.Reports.ProvinceWide`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `BAN_DAN_CHU_XA_PHUONG` — 19 quyền

- **Core:** Tài liệu (`Core.Documents`) · Sửa tài liệu (`Core.Documents.Edit`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Thêm hồ sơ thủ công (`CitizenVoice.Petitions.Create`) · Nhập hồ sơ từ Excel (`CitizenVoice.Petitions.Import`) · Xóa hồ sơ (`CitizenVoice.Petitions.Delete`) · Xem hồ sơ đã xóa (`CitizenVoice.Petitions.ViewDeleted`) · Kiểm tra nghi trùng (`CitizenVoice.Petitions.DuplicateCheck`) · Quản lý tệp đính kèm (`CitizenVoice.Petitions.ManageAttachments`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `HDND_TINH` — 15 quyền

- **Core:** Tài liệu (`Core.Documents`) · Sửa tài liệu (`Core.Documents.Edit`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Trình hồ sơ lên Trung ương (`CitizenVoice.Petitions.TransferToCentral`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Thống kê / báo cáo phạm vi tỉnh (`CitizenVoice.Reports.ProvinceWide`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `HDND_XA_PHUONG` — 13 quyền

- **Core:** Tài liệu (`Core.Documents`) · Sửa tài liệu (`Core.Documents.Edit`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `MTTQ_TINH` — 20 quyền

- **Core:** Tài liệu (`Core.Documents`) · Sửa tài liệu (`Core.Documents.Edit`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Thêm hồ sơ thủ công (`CitizenVoice.Petitions.Create`) · Nhập hồ sơ từ Excel (`CitizenVoice.Petitions.Import`) · Xóa hồ sơ (`CitizenVoice.Petitions.Delete`) · Xem hồ sơ đã xóa (`CitizenVoice.Petitions.ViewDeleted`) · Kiểm tra nghi trùng (`CitizenVoice.Petitions.DuplicateCheck`) · Quản lý tệp đính kèm (`CitizenVoice.Petitions.ManageAttachments`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Thống kê / báo cáo phạm vi tỉnh (`CitizenVoice.Reports.ProvinceWide`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `MTTQ_XA_PHUONG` — 19 quyền

- **Core:** Tài liệu (`Core.Documents`) · Sửa tài liệu (`Core.Documents.Edit`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Thêm hồ sơ thủ công (`CitizenVoice.Petitions.Create`) · Nhập hồ sơ từ Excel (`CitizenVoice.Petitions.Import`) · Xóa hồ sơ (`CitizenVoice.Petitions.Delete`) · Xem hồ sơ đã xóa (`CitizenVoice.Petitions.ViewDeleted`) · Kiểm tra nghi trùng (`CitizenVoice.Petitions.DuplicateCheck`) · Quản lý tệp đính kèm (`CitizenVoice.Petitions.ManageAttachments`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `QA` — 0 quyền

_Không có quyền nào._

### `SO_NGANH_UBND_TINH` — 13 quyền

- **Core:** Tài liệu (`Core.Documents`) · Sửa tài liệu (`Core.Documents.Edit`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `UBND_TINH` — 14 quyền

- **Core:** Tài liệu (`Core.Documents`) · Sửa tài liệu (`Core.Documents.Edit`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Báo cáo (`CitizenVoice.Reports`) · Lập / sinh báo cáo (`CitizenVoice.Reports.Generate`) · Gửi báo cáo (`CitizenVoice.Reports.Send`) · Thu hồi báo cáo (`CitizenVoice.Reports.Recall`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Thống kê / báo cáo phạm vi tỉnh (`CitizenVoice.Reports.ProvinceWide`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `UBND_XA_PHUONG` — 10 quyền

- **Core:** Tài liệu (`Core.Documents`) · Sửa tài liệu (`Core.Documents.Edit`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Xử lý hồ sơ theo đơn vị (`CitizenVoice.Petitions.Process`) · Báo cáo (`CitizenVoice.Reports`) · Đánh dấu đã đọc / hoàn thành (`CitizenVoice.Reports.MarkRead`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `VIEWER_DON_VI` — 7 quyền

- **Core:** Tài liệu (`Core.Documents`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Báo cáo (`CitizenVoice.Reports`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

### `VIEWER_TINH` — 9 quyền

- **Core:** Tài liệu (`Core.Documents`)
- **CitizenVoice:** Vào layout quản trị (`CitizenVoice.Layouts.Admin`) · Xem hồ sơ (theo đơn vị) (`CitizenVoice.Petitions`) · Xem mọi hồ sơ (`CitizenVoice.Petitions.ViewAll`) · Báo cáo (`CitizenVoice.Reports`) · Thống kê / báo cáo phạm vi tỉnh (`CitizenVoice.Reports.ProvinceWide`) · Xem hướng dẫn sử dụng (admin) (`CitizenVoice.UserGuides`) · Xem thông báo hệ thống (`CitizenVoice.Notifications`) · Xem thông báo đơn vị (`CitizenVoice.Notifications.ViewOrganization`)

## Vai trò hiển thị trên màn (đối chiếu)

- Hành động BAN_DAN_CHU_XA_PHUONG 1
- Hành động BAN_DAN_CHU_TINH 3
- Hành động QA 0
- Hành động VIEWER_DON_VI 1
- Hành động VIEWER_TINH 1
- Hành động SO_NGANH_UBND_TINH 18
- Hành động UBND_XA_PHUONG 58
- Hành động UBND_TINH 2
- Hành động HDND_XA_PHUONG 59
- Hành động HDND_TINH 2
