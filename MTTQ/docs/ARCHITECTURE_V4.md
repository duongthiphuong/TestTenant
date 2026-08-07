# Kiến trúc hệ thống V4
**Cổng thông tin điện tử tiếp nhận ý kiến phản ánh và kiến nghị của cử tri**
*Cập nhật: 2026-05-31*

---

## Mục lục

1. [Tổng quan kiến trúc](#1-tổng-quan-kiến-trúc)
2. [Frontend — 3 trang HTML](#2-frontend--3-trang-html)
3. [Backend — 13 file Google Apps Script](#3-backend--13-file-google-apps-script)
4. [Luồng gọi google.script.run](#4-luồng-gọi-googlescript-run)
5. [Entry point chính](#5-entry-point-chính)
6. [File core không sửa tùy tiện](#6-file-core-không-sửa-tùy-tiện)
7. [Lưu ý về V3/V4 song song](#7-lưu-ý-về-v3v4-song-song)

---

## 1. Tổng quan kiến trúc

```
┌──────────────────────────────────────────────────────────────┐
│                      NGƯỜI DÙNG (Browser)                     │
│                                                              │
│  Công dân          Cán bộ MTTQ/HĐND/UBND/Sở   Lãnh đạo     │
│      │                        │                    │          │
│  MobileForm.html          Admin.html        Dashboard.html    │
└──────┼────────────────────────┼────────────────────┼──────────┘
       │   google.script.run    │                    │
       │◄───────────────────────►│                    │
┌──────▼────────────────────────▼────────────────────▼──────────┐
│                  GOOGLE APPS SCRIPT (Backend)                  │
│                                                              │
│  Code.gs ──── doGet() ──── Router HTML (Admin/Form/Dashboard)│
│                                                              │
│  00_Config.gs      APP_CONFIG, APP_CONFIG_V4, PETITION_STATUS│
│  01_Utils.gs       fail/ok, generateId_, format, text utils  │
│  02_DatabaseV4.gs  setupDatabase, readTable_, appendObject_  │
│                    updateObjectRow_, findPetitionFastWithRaw_ │
│  03_AuthService.gs loginUser, verifySession, requireAdmin_   │
│                    requireSessionV4_, assertCanActV4_        │
│  04_PublicApi.gs   getPublicDashboardData, submitPetition    │
│                    getMobileFormInitData (+fileUpload nội bộ) │
│  05_AdminApi.gs    getAdminPetitions(V4), import V3/V4       │
│                    transferPetition, softDeleteReport        │
│  06_WorkflowV4.gs  classifyMTTQ, classifyHDND, routeUBND    │
│                    assignAgency, submitResult, approveHDND   │
│                    getAdminPetitionsV4, getAdminPetitionDetailV4│
│  07_ReportService.gs  generateReport, saveReport, sendReport │
│                       getReportAppendixGroups, markReportAsRead│
│  08_BackupService.gs  no-op stubs + legacy doPost V3         │
│  09_RunWrappers.gs    chỉ dùng tay trong Script Editor       │
│  10_EmailService.gs   sendProcessingEmail, sendResultEmail   │
│  TestRunner.gs        test suite (không dùng production)     │
└───────────────────────────────┬──────────────────────────────┘
                                │ SpreadsheetApp / DriveApp
┌───────────────────────────────▼──────────────────────────────┐
│                  GOOGLE SHEETS (Database)                      │
│                                                              │
│  V3 Spreadsheet (active)                                     │
│  └── Users, Units, Categories, Petitions, Attachments        │
│      Reports, Report_Assignments                             │
│                                                              │
│  V4 Spreadsheet (ID: 1sjD0Rm0ZTqiM7aI935bmZR5Mv6BcM6...)   │
│  └── Settings, Units, Users, Categories                      │
│      Petitions, Petition_Routing_History                     │
│      Petition_Updates, Petition_Attachments                  │
│      Status_Config, SLA_Config                               │
│      Reports, Report_Assignments, Report_Submissions         │
│      Report_Metrics_Snapshot, Report_Templates               │
│      Report_Phrases, Report_Rules, Backups                   │
│      System_Logs, List_Values                                │
└──────────────────────────────────────────────────────────────┘
                                │
┌───────────────────────────────▼──────────────────────────────┐
│                  GOOGLE DRIVE                                  │
│  Folder: 1Su9hlpL0MGlEnGVUzWbchtjYTdG1Megw                  │
│  └── File đính kèm hồ sơ (PDF, JPG, DOCX...)                │
└──────────────────────────────────────────────────────────────┘
```

---

## 2. Frontend — 3 trang HTML

### `Admin.html` (~6.941 dòng)
Toàn bộ giao diện quản trị. **File lớn nhất, phức tạp nhất.**

Cấu trúc nội bộ (theo `data-view` section):
| Section | Mô tả |
|---------|-------|
| `view-login` | Màn hình đăng nhập + đổi mật khẩu |
| `view-petitions` | Danh sách hồ sơ + chi tiết V4 |
| `view-reports` | Module báo cáo 4 tab |
| `view-import` | Import Excel/CSV |
| `view-users` | Quản lý người dùng |
| `view-viewer` | Dashboard Viewer (chỉ đọc, V3 path) |

Inline JavaScript chính (~4.000 dòng):
- `initApp()` — khởi động, xác minh session
- `loadPetitions()` → gọi `getAdminPetitionsV4`
- `openPetitionDetail(id)` → gọi `getAdminPetitionDetailV4`
- `v4ActionCall(backendFn, payload)` — dispatcher workflow V4
- `loadReportModule()` → gọi `getStandardReportModuleInitData`
- `generateReport()` → gọi `generateStandardOutlineReport`

### `Dashboard.html` (~1.338 dòng)
Dashboard công khai. Không yêu cầu đăng nhập.
- Gọi `getPublicDashboardData` khi tải trang.
- Gọi `lookupPublicPetition` khi tra cứu mã hồ sơ.

### `MobileForm.html` (~773 dòng)
Form gửi hồ sơ tối ưu cho điện thoại.
- Gọi `getMobileFormInitData` khi tải.
- Gọi `submitPetition` khi gửi.
- Gọi `recoverSubmittedPetition` nếu timeout.
- Gọi `lookupPublicPetition` để tra cứu.

---

## 3. Backend — 13 file Google Apps Script

### `Code.gs` — 73 dòng
**Entry point duy nhất.** Không chứa business logic.
```
doGet(e)        → Router → Admin.html / MobileForm.html / Dashboard.html
include(filename) → HtmlService include
getAppConfig()  → Trả APP_NAME + webAppUrl
getWebAppUrl_() → ScriptApp.getService().getUrl()
```

### `00_Config.gs` — ~104 dòng
**Hằng số toàn cục.** Tất cả file khác import từ đây.
- `APP_CONFIG` — V3: sheet names, default password, session time, WEB_APP_URL
- `APP_CONFIG_V4` — V4: SPREADSHEET_ID, DRIVE_FOLDER_ID, WEB_APP_URL, SHEETS
- `PETITION_STATUS` — 6 trạng thái chính + 5 legacy
- `ACTIVE_PETITION_STATUSES`, `IMPORT_ALLOWED_STATUSES`
- `INTERNAL_ROLES`, `EDIT_PETITION_ROLES`

### `01_Utils.gs` — ~225 dòng
**Tiện ích dùng chung.** Không có dependency ngoài.
- `fail(msg, err)` / `ok(msg, data)` — chuẩn hóa response JSON
- `generateId_(prefix)` / `generateTrackingCode_()` — tạo ID
- `normalizePetition_(row)` — chuẩn hóa object hồ sơ từ sheet
- `activeRows_(sheetName)` — lọc dòng có status=ACTIVE
- `normalizeKey_()`, `escapeHtml_()`, `sanitizeFileName_()` — text
- `formatDateText_()`, `formatPeriodText_()`, `roman_()` — format báo cáo

### `02_DatabaseV4.gs` — ~1.280 dòng
**Nền tảng database.** Hàm nào cũng phụ thuộc file này.
- `setupDatabase()` — V3 schema (7 sheet lõi)
- `setupDatabaseV4()` — V4 schema (20 sheet) + seed dữ liệu ban đầu
- `getDatabaseSchemas_()` — định nghĩa 7 sheet V3
- `getDatabaseSchemasV4_()` — định nghĩa 20 sheet V4
- `readTable_(sheetName)` — đọc toàn bộ sheet thành array of objects
- `appendObject_(sheetName, obj)` — thêm dòng
- `updateObjectRow_(sheetName, rowNum, patch)` — cập nhật dòng
- `patchObjectRowCols_(sheetName, rowNum, patch)` — patch cột cụ thể (tránh lỗi 50K chars)
- `findPetitionFastWithRaw_(trackingCode)` — tìm hồ sơ nhanh bằng TextFinder
- `validateDatabaseV4()`, `resetTestDataForV4()`, `repairSeedDataV4()` — maintenance

### `03_AuthService.gs` — ~837 dòng
**Auth, session, phân quyền.** File nhạy cảm nhất.
- `loginUser(payload)` — đăng nhập V3/V4, trả session token
- `verifySession(token)` — xác minh + bổ sung V4 fields
- `logoutUser(token)` — xóa session
- `requireAdmin_(token)` — kiểm tra session tồn tại (KHÔNG kiểm tra role)
- `requireSessionV4_(token)` — kiểm tra session + supplement V4 fields
- `assertCanActV4_(user, petition, action)` — kiểm tra quyền theo nghiệp vụ
- `assertNotViewer_(user)` — chặn Viewer thực hiện mọi thao tác ghi
- `getAdminUsers`, `createAdminUser`, `updateAdminUser`, ... — quản lý user

### `04_PublicApi.gs` — ~856 dòng
**API công khai.** Không yêu cầu session.
- `getPublicDashboardData(filters)` — data cho Dashboard (có lọc ẩn danh)
- `submitPetition(payload)` — gửi hồ sơ mới + chống trùng + xử lý file đính kèm nội bộ
- `getMobileFormInitData()` — danh mục, đơn vị cho MobileForm
- `lookupPublicPetition(trackingCode)` — tra cứu công khai
- `recoverSubmittedPetition(clientSubmissionId)` — phục hồi sau timeout
- `uploadAttachment(base64, fileName, ...)` — **không có HTML nào gọi trực tiếp**; file đính kèm được nhúng vào payload `submitPetition` (`fileData`/`fileDataList`) và xử lý nội bộ qua `saveAttachmentFile_()`
- `getPublicReports()` — **không có HTML nào gọi**; hàm lọc status='PUBLIC'/'DA_DUYET' (V3 legacy), hiện là dead code

### `05_AdminApi.gs` — ~2.060 dòng
**Admin CRUD + Import.** Có cả V3 và V4 path.
- `getAdminInitDataV4` — init data V4 (units, categories...)
- `getAdminPetitionDetail` / `getAdminPetitionDetailV4` — chi tiết hồ sơ
- `importPetitionsBatch` — import V3
- `validatePetitionImportRowsV4` + `confirmPetitionImportV4` — import V4
- `softDeleteReport` / `revokeSentReport` — xóa mềm/thu hồi báo cáo

### `06_WorkflowV4.gs` — ~1.586 dòng
**Workflow engine.** Logic nghiệp vụ quan trọng nhất.
- 8 hàm hành động: `classifyPetitionMTTQ`, `classifyPetitionHDND`, `routePetitionToUBND`, `assignToAgency`, `updatePetitionProgress`, `submitPetitionResult`, `approvePetitionReplyHDND`, `publishPetition`
- `closePetition`, `transferToCentral`, `cancelPetitionIntakeMTTQ`, `returnPetitionToPreviousStep`
- `getAdminPetitionsV4` / `getAdminPetitionDetailV4` — đọc hồ sơ V4

### `07_ReportService.gs` — ~2.599 dòng
**Module báo cáo đầy đủ.** File dài nhất sau TestRunner.
- `getStandardReportModuleInitData` — init module báo cáo
- `generateStandardOutlineReport` — tạo nội dung báo cáo từ 4 mẫu
- `saveGeneratedReport` — lưu/gửi báo cáo
- `sendCompletedReport` — gửi báo cáo đến đơn vị/cá nhân
- `getReportAppendixGroups` — lấy phụ lục danh sách hồ sơ
- `markReportAsRead` / `markReceivedReportDone` — quản lý trạng thái
- `createStandardReportAssignments` — giao báo cáo (*đã tắt UI, backend giữ*)
- `reviewReport` — duyệt báo cáo (*đã tắt UI, backend giữ*)
- `generateProvinceConsolidatedReport` — tổng hợp tỉnh (*đã tắt UI, backend giữ*)

### `08_BackupService.gs` — ~310 dòng
**Stubs và legacy.** Phần lớn là no-op.
- `saveWorkflowLog_()`, `logEmail_()`, `logSystem_()`, `logLogin_()` — **no-op** (sheet đã xóa)
- `doPost(e)` — **legacy API V3**, không có frontend nào gọi hiện tại
- `setup()` — alias cũ của `setupDatabase()`
- `getActivityOverview_DISABLED_()` — đã vô hiệu hóa

### `09_RunWrappers.gs` — ~164 dòng
**Chỉ dùng tay.** Không bao giờ được gọi từ frontend.
- 30+ hàm `runXxx` và `cleanupXxx` để thực thi thủ công trong Apps Script Editor.
- Dùng cho: setup database, reset test data, chạy smoke test, cleanup trash.

### `10_EmailService.gs` — ~196 dòng
**Email thông báo V4.** Internal, không expose ra frontend.
- `safeSendWorkflowEmailV4_()` — dispatcher an toàn (bắt lỗi)
- `sendProcessingEmailV4_()` — email khi tiếp nhận
- `sendResultEmailV4_()` — email khi có kết quả
- `sendProgressEmailV4_()` — email tiến độ

### `TestRunner.gs` — ~6.191 dòng
**Test suite.** KHÔNG dùng trong production.
- 18 nhóm smoke test.
- `runSmokeTests()`, `runFullTests()`, `cleanupTestData()`.

---

## 4. Luồng gọi google.script.run

### Sơ đồ tổng quát
```
Admin.html
  │
  ├─ Khởi động ──────► verifySession ──► (nếu session hợp lệ) getAdminInitDataV4
  ├─ Đăng nhập ──────► loginUser
  ├─ Danh sách hồ sơ ► getAdminPetitionsV4
  ├─ Chi tiết hồ sơ ──► getAdminPetitionDetailV4
  ├─ Workflow action ──► v4ActionCall() ──► [classifyPetitionMTTQ | classifyPetitionHDND |
  │                                          routePetitionToUBND | assignToAgency |
  │                                          updatePetitionProgress | submitPetitionResult |
  │                                          approvePetitionReplyHDND | transferToCentral |
  │                                          cancelPetitionIntakeMTTQ | returnPetitionToPreviousStep |
  │                                          classifyAndSubmitResultMTTQ]
  ├─ Module báo cáo ──► getStandardReportModuleInitData
  ├─ Tạo báo cáo ────► generateStandardOutlineReport
  ├─ Lưu báo cáo ────► saveGeneratedReport
  ├─ Gửi báo cáo ────► sendCompletedReport
  ├─ Xem phụ lục ────► getReportAppendixGroups
  ├─ Import ─────────► getImportTemplateDataV4 → validatePetitionImportRowsV4 → confirmPetitionImportV4
  └─ Quản lý user ───► createAdminUser / updateAdminUser / resetAdminUserPassword / setAdminUserStatus

Dashboard.html
  ├─ Tải trang ───────► getPublicDashboardData
  └─ Tra cứu ─────────► lookupPublicPetition

MobileForm.html
  ├─ Tải form ────────► getMobileFormInitData
  ├─ Gửi hồ sơ ───────► submitPetition
  ├─ Phục hồi ────────► recoverSubmittedPetition
  └─ Tra cứu ─────────► lookupPublicPetition
```

### Pattern gọi chuẩn trong Admin.html
```javascript
google.script.run
  .withSuccessHandler(function(result) { /* xử lý kết quả */ })
  .withFailureHandler(function(err) { /* xử lý lỗi */ })
  .tênHàmBackend(sessionToken, payload);
```

---

## 5. Entry point chính

| Entry point | File | Mô tả |
|-------------|------|-------|
| `doGet(e)` | Code.gs | Router HTML — điểm vào duy nhất của Web App |
| `getPublicDashboardData` | 04_PublicApi.gs | Không cần auth — dữ liệu công khai |
| `submitPetition` | 04_PublicApi.gs | Không cần auth — gửi hồ sơ |
| `loginUser` | 03_AuthService.gs | Điểm vào auth |
| `verifySession` | 03_AuthService.gs | Khôi phục session sau F5 |
| `getAdminInitDataV4` | 05_AdminApi.gs | Điểm vào Admin sau đăng nhập |
| `setupDatabaseV4` | 02_DatabaseV4.gs | Điểm vào setup/maintenance |

---

## 6. File core không sửa tùy tiện

| File / Hàm | Lý do cần cẩn thận |
|------------|-------------------|
| `Code.gs` — `doGet` | Router duy nhất; sai sẽ vỡ 3 trang cùng lúc |
| `02_DatabaseV4.gs` — `getDatabaseSchemas_` / `getDatabaseSchemasV4_` | Định nghĩa schema; thêm cột phải đồng bộ |
| `02_DatabaseV4.gs` — `updatePetitionRowV4_` / `applyPatchToRow_` | Ghi trực tiếp theo headers; sai sẽ ghi nhầm cột |
| `03_AuthService.gs` — `assertCanActV4_` | 10 hành động kiểm tra quyền; sửa sai = lỗ hổng bảo mật |
| `03_AuthService.gs` — `requireAdmin_` | **Chỉ check session, không check role** — không nhầm với `requireSessionV4_` |
| `03_AuthService.gs` — `verifySession` | Bổ sung V4 fields cho session cũ V3 — xóa đi sẽ vỡ backward compat |
| `06_WorkflowV4.gs` — `updatePetitionRowV4_` | Rewrite toàn bộ dòng; sai headers = ghi sai cột |
| `05_AdminApi.gs` — `confirmPetitionImportV4` | Ghi hàng loạt; phải khớp headers sheet Petitions |
| `00_Config.gs` — `APP_CONFIG_V4` | ID spreadsheet V4; sai sẽ ghi vào database sai |

---

## 7. Lưu ý về V3/V4 song song

### Hai database tồn tại song song
Hệ thống hiện có **2 Google Spreadsheet** hoạt động:

| | V3 | V4 |
|--|----|----|
| **Truy cập** | `SpreadsheetApp.getActiveSpreadsheet()` | `SpreadsheetApp.openById(APP_CONFIG_V4.SPREADSHEET_ID)` |
| **Spreadsheet ID** | Script được attached vào sheet này | `1sjD0Rm0ZTqiM7aI935bmZR5Mv6BcM6-oF92ibrzTLu4` |
| **Dùng cho** | V3 legacy path, public dashboard V3 | Toàn bộ workflow V4, báo cáo, import V4 |

### Hàm V3 còn tồn tại (legacy, cần biết)
- `getAdminPetitions` / `getAdminPetitionDetail` — V3 path, Admin.html không dùng nhưng TestRunner dùng
- `getAdminInitData` — V3 init, thay bằng `getAdminInitDataV4`
- `importPetitionsBatch` — V3 import, path CSV vẫn dùng
- `doPost` trong `08_BackupService.gs` — API V3 không còn frontend nào gọi

### Hàm no-op (gọi được nhưng không làm gì)
Các hàm log sau đã bị xóa sheet, hiện là no-op an toàn:
`saveWorkflowLog_()`, `logEmail_()`, `logSystem_()`, `logLogin_()`, `saveReportWorkflowLog_()`

> **V4 là luồng chính.** Mọi phát triển mới phải dùng V4 API và V4 Spreadsheet.
