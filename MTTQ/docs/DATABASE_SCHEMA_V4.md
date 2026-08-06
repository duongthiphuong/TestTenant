# Sơ đồ cơ sở dữ liệu V4
**Cổng thông tin điện tử tiếp nhận ý kiến phản ánh và kiến nghị của cử tri**
*Cập nhật: 2026-05-31*

---

## Mục lục

1. [Tổng quan database](#1-tổng-quan-database)
2. [Sheet cấu hình / danh mục — không được xóa dữ liệu](#2-sheet-cấu-hình--danh-mục--không-được-xóa-dữ-liệu)
3. [Sheet dữ liệu phát sinh — có thể clear khi dọn test](#3-sheet-dữ-liệu-phát-sinh--có-thể-clear-khi-dọn-test)
4. [Chi tiết cột từng sheet](#4-chi-tiết-cột-từng-sheet)
5. [Nguyên tắc bảo vệ database](#5-nguyên-tắc-bảo-vệ-database)

---

## 1. Tổng quan database

### V4 Spreadsheet (luồng chính)
- **ID:** `1sjD0Rm0ZTqiM7aI935bmZR5Mv6BcM6-oF92ibrzTLu4`
- **Dùng cho:** Toàn bộ workflow V4, báo cáo, import V4, cấu hình hệ thống
- Được truy cập bằng `SpreadsheetApp.openById(APP_CONFIG_V4.SPREADSHEET_ID)`

### V3 Spreadsheet (legacy, vẫn đang dùng)
- **ID:** Script được attached vào spreadsheet này (active spreadsheet)
- **Dùng cho:** V3 API path, public dashboard
- **Sheet:** Users, Units, Categories, Petitions, Attachments, Reports, Report_Assignments
- Được truy cập bằng `SpreadsheetApp.getActiveSpreadsheet()`

> **Ưu tiên V4.** Mọi dữ liệu vận hành mới được ghi vào V4 Spreadsheet.

### Danh sách 20 sheet V4

| # | Sheet | Loại | Ghi chú |
|---|-------|------|---------|
| 1 | `Settings` | Cấu hình | Cài đặt hệ thống |
| 2 | `Units` | Cấu hình | Danh sách đơn vị (186 đơn vị seed) |
| 3 | `Users` | Cấu hình | Tài khoản đăng nhập (189 tài khoản seed) |
| 4 | `Categories` | Cấu hình | Lĩnh vực hồ sơ (15 lĩnh vực seed) |
| 5 | `Petitions` | Dữ liệu | Hồ sơ tiếp nhận |
| 6 | `Petition_Routing_History` | Dữ liệu | Lịch sử luân chuyển hồ sơ |
| 7 | `Petition_Updates` | Dữ liệu | Nhật ký cập nhật hồ sơ |
| 8 | `Petition_Attachments` | Dữ liệu | File đính kèm |
| 9 | `Status_Config` | Cấu hình | Cấu hình trạng thái + hành động cho phép |
| 10 | `SLA_Config` | Cấu hình | Cấu hình thời hạn xử lý (SLA) |
| 11 | `Reports` | Dữ liệu | Báo cáo đã lập |
| 12 | `Report_Assignments` | Dữ liệu | Phân công lập báo cáo (schema V4, ít dùng trong thực tế — module báo cáo dùng V3 sheet cùng tên) |
| 13 | `Report_Submissions` | Dữ liệu | Nộp báo cáo theo phân công — schema định nghĩa đầy đủ, **chưa có code nào ghi vào** |
| 14 | `Report_Metrics_Snapshot` | Dữ liệu | Snapshot số liệu báo cáo — schema định nghĩa, **chưa có code nào ghi vào** |
| 15 | `Report_Templates` | Cấu hình | Mẫu báo cáo — schema định nghĩa nhưng **code dùng hardcoded sections** (`getSectionsByTemplate_`), không đọc sheet này |
| 16 | `Report_Phrases` | Cấu hình | Cụm từ mẫu — schema định nghĩa, được seed bởi `seedReportPhrasesV4_()` |
| 17 | `Report_Rules` | Cấu hình | Quy tắc báo cáo — schema định nghĩa, **chưa có code nào đọc** |
| 18 | `Backups` | Hệ thống | Bản ghi backup — được ghi bởi `setupDatabaseV4()` mỗi lần chạy |
| 19 | `System_Logs` | Dữ liệu | Log hệ thống (*no-op: logSystem_ là stub*) |
| 20 | `List_Values` | Cấu hình | Danh sách giá trị lookup |

---

## 2. Sheet cấu hình / danh mục — không được xóa dữ liệu

Sheet này **không được xóa, không được đổi tên cột**, chỉ được thêm dữ liệu:

### `Settings`
- Cài đặt hệ thống (tên app, email thông báo...).
- Ít khi thay đổi sau deploy.

### `Units` — 186 đơn vị
- Danh sách toàn bộ đơn vị: MTTQ, HĐND, UBND cấp tỉnh + xã/phường.
- `unit_id` là khóa ngoại trong hầu hết sheet khác.
- **Không được xóa** — sẽ vỡ lookup đơn vị khi hiển thị.

### `Users` — 189 tài khoản
- Tài khoản đăng nhập của cán bộ.
- Chứa `password_hash` và `password_salt` — **không export, không chia sẻ**.
- **Không được xóa** — mất tài khoản không khôi phục được.

### `Categories` — 15 lĩnh vực
- Lĩnh vực hồ sơ.
- `category_id` là khóa ngoại trong Petitions.

### `Status_Config`
- Cấu hình trạng thái workflow + hành động được phép theo từng `body_type`/`unit_level`.
- Được seed từ `seedStatusConfigV4_()`.

### `SLA_Config`
- Số ngày xử lý theo từng bước workflow.
- Được seed từ `seedSLAConfigV4_()`.

### `List_Values`
- Lookup danh sách giá trị cho dropdown.

### `Report_Templates`, `Report_Phrases`
- Cấu hình mẫu báo cáo và cụm từ mẫu.
- Code hiện dùng hardcoded sections; sheet có thể rỗng nhưng **không xóa**.

---

## 3. Sheet dữ liệu phát sinh — có thể clear khi dọn test

> **Phải backup Google Sheet trước khi dọn.** Xem `docs/DEPLOYMENT_GUIDE_V4.md`.

Các sheet này có thể clear từ dòng 2 trở đi (giữ nguyên header dòng 1):

| Sheet | Nội dung | Ghi chú khi clear |
|-------|---------|-------------------|
| `Petitions` | Hồ sơ tiếp nhận | Clear sẽ xóa toàn bộ hồ sơ |
| `Petition_Routing_History` | Lịch sử luân chuyển | Nên clear cùng lúc với Petitions |
| `Petition_Updates` | Nhật ký cập nhật | Nên clear cùng lúc với Petitions |
| `Petition_Attachments` | Metadata file đính kèm | File thực tế vẫn còn trên Drive |
| `Attachments` (V3) | File đính kèm V3 | V3 sheet |
| `Reports` | Báo cáo đã lập | Clear xóa toàn bộ báo cáo |
| `Report_Assignments` | Phân công báo cáo | Clear cùng Reports |
| `Report_Submissions` | Nộp báo cáo | Clear cùng Reports |
| `Report_Metrics_Snapshot` | Snapshot số liệu | Clear an toàn |
| `System_Logs` | Log hệ thống | Clear an toàn (hiện là no-op) |

**Cách dọn an toàn:** Dùng hàm `cleanupDatabaseV4ForProduction` qua `09_RunWrappers.gs` — không xóa thủ công trên Google Sheets.

---

## 4. Chi tiết cột từng sheet

> **Lưu ý quan trọng:** Hệ thống có 2 spreadsheet song song. Cột dưới đây là của **V4 Spreadsheet** (luồng chính). V3 Spreadsheet (active sheet) có schema khác cho các sheet cùng tên (Users, Units, Categories, Petitions, Reports).

### `Units` — V4 Spreadsheet
```
unit_id | unit_name | short_name | body_type | unit_level | parent_unit_id
login_id | unit_type | is_processing_unit | is_report_unit | status | display_order
created_at | updated_at
```
- `unit_id`: format `[code].[body]` ví dụ `caobang.mttq`, `thucphan.hdnd`
- `body_type`: MTTQ / HDND / UBND / SO_NGANH
- `unit_level`: TINH / XA_PHUONG
- *(V3 Units có cột khác: `unit_short_name`, `unit_type`, `level`, `address`, `phone`, `email`)*

### `Users` — V4 Spreadsheet
```
user_id | login_id | full_name | password_hash | password_salt
must_change_password | role_code | body_type | unit_id | unit_name
unit_level | parent_unit_id | phone | email | status
last_login_at | created_at | updated_at
```
> **Bảo mật:** `password_hash` và `password_salt` không bao giờ được gửi ra frontend.
- *(V3 Users có cột khác: `username`, `role`, `position`, `last_login`)*

### `Categories` — V4 Spreadsheet
```
category_id | category_name | category_group | status | display_order | created_at | updated_at
```

### `Petitions` — V4 Spreadsheet (sheet trung tâm của workflow V4)
```
petition_id | tracking_code | public_token | submission_channel | client_submission_id
citizen_name | citizen_phone | citizen_email | citizen_address | is_anonymous
authority_level_selected | selected_area_unit_id | selected_area_unit_name
category_id | category_name | content | proposal_content | reply_content
status_global | workflow_stage
current_owner_unit_id | current_owner_unit_name | current_owner_body | current_owner_level | current_owner_login_id
intake_mttq_unit_id | intake_mttq_unit_name
hdnd_classifier_unit_id | hdnd_classifier_unit_name
ubnd_receiver_unit_id | ubnd_receiver_unit_name
processing_agency_id | processing_agency_name
central_required | central_status | central_submission_date | central_agency_name
central_document_no | central_conclusion | central_result_file_url
due_date | is_overdue | public_status | public_reply_content
result_submitted_at | published_at | closed_at | created_at | updated_at
```
- *(V3 Petitions có schema khác: dùng `id_petition`, `assigned_unit_id`, `status`, `origin_type`... xem `getDatabaseSchemas_()` trong 02_DatabaseV4.gs)*

### `Petition_Routing_History`
```
route_id | petition_id | from_unit_id | from_unit_name | to_unit_id | to_unit_name
action | stage_from | stage_to | note | actor_user_id | actor_name
created_at
```

### `Petition_Updates`
```
update_id | petition_id | action | old_value | new_value | note
actor_user_id | actor_name | created_at
```

### `Reports` — ⚠️ Hai schema, hai spreadsheet

**Sheet `Reports` trong V3 Spreadsheet** (được module `07_ReportService.gs` thực tế sử dụng):
```
report_id | report_code | template_id | assignment_id | report_title
report_type | reporting_unit_id | reporting_unit_name
start_date | end_date | category_filter | authority_filter
generated_content | edited_content | summary_data | related_petition_codes
status | reply | review_note | created_by | created_at | updated_at
submitted_at | approved_by | approved_at
report_batch_id | report_topic | report_period_label | report_template_code
recipient_type | recipient_unit_id | recipient_unit_name
recipient_user_id | recipient_user_name | sent_note | sent_by | sent_at
recipient_read_at | recipient_read_by | recipient_read_by_name
recipient_done_at | recipient_done_by | recipient_done_by_name
```

**Sheet `Reports` trong V4 Spreadsheet** (schema thiết kế, hiện chưa được report module đọc/ghi):
```
report_id | report_title | report_type | body_type | report_level
period_name | from_date | to_date | scope_unit_id | scope_unit_name
created_by_unit_id | created_by_login_id | status | summary_data
content | created_at | updated_at
```

Trạng thái báo cáo (`status`) — V3 Reports sheet:
| Giá trị | Ý nghĩa |
|---------|---------|
| `DRAFT` | Bản nháp |
| `COMPLETED` | Hoàn tất nội bộ (chưa gửi) |
| `SENT` | Đã gửi đến đơn vị/cá nhân |
| `REVOKED` | Đã thu hồi |
| `DELETED` | Đã xóa mềm |

### `Report_Assignments`
```
assignment_id | template_id | report_title | report_type
assigned_unit_id | assigned_unit_name | start_date | end_date | due_date
category_filter | authority_filter | status
created_by | created_at | updated_at | updated_by
submitted_at | approved_at | review_note | latest_report_id
canceled_at | canceled_by | cancel_reason
report_batch_id | report_topic | report_period_label | report_template_code
```

### `SLA_Config`
```
sla_id | body_type | unit_level | workflow_stage
default_days | warning_days | status | note
```

Giá trị seed mặc định:
| body_type | unit_level | workflow_stage | Số ngày |
|-----------|-----------|----------------|---------|
| MTTQ | TINH | MTTQ_CHO_PHAN_LOAI_B1 | 3 ngày |
| MTTQ | XA_PHUONG | MTTQ_CHO_PHAN_LOAI_B1 | 3 ngày |
| HDND | TINH | HDND_CHO_PHAN_LOAI_B2 | 5 ngày |
| HDND | XA_PHUONG | HDND_CHO_PHAN_LOAI_B2 | 5 ngày |
| UBND | TINH | UBND_TIEP_NHAN | 2 ngày |
| UBND | TINH | UBND_GIAO_SO_NGANH | 3 ngày |
| SO_NGANH | TINH | SO_NGANH_XU_LY | 15 ngày |
| UBND | XA_PHUONG | UBND_TIEP_NHAN | 10 ngày |

---

## 5. Nguyên tắc bảo vệ database

### Tuyệt đối KHÔNG làm
- ❌ **Xóa sheet** — mất dữ liệu vĩnh viễn
- ❌ **Đổi tên cột** — code backend đọc theo tên cột, đổi tên = vỡ toàn bộ
- ❌ **Xóa cột** — tương tự đổi tên cột
- ❌ **Thay đổi thứ tự cột** đối với sheet Petitions — `confirmPetitionImportV4` ghi theo thứ tự headers

### Khi thêm cột mới
1. Backup Google Sheet trước.
2. Thêm tên cột vào `getDatabaseSchemas_()` hoặc `getDatabaseSchemasV4_()` trong `02_DatabaseV4.gs`.
3. Chạy `setupDatabase()` hoặc `setupDatabaseV4()` để thêm cột vào sheet.
4. Cập nhật `database/schema.md`.
5. Cập nhật `CHANGELOG.md` và `TASKS.md` (nếu có).

### Backup trước mọi thao tác nguy hiểm
Trình tự bắt buộc:
```
Backup Google Sheet → Preview cleanup → Confirm → Verify kết quả
```

### Không ghi trực tiếp vào sheet từ ngoài code
- Chỉ nhập dữ liệu qua MobileForm hoặc import batch.
- Không ghi thủ công vào sheet Petitions/Reports — có thể bỏ qua validation và routing history.
- Sheet Users: chỉ quản lý qua Admin UI hoặc RunWrappers.
