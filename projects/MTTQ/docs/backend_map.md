# Backend Map — Phase 3.5

Bảng tra cứu hàm → file module (sau khi tách Code.gs).  
Cập nhật: 2026-05-25

> **Lưu ý GAS**: Tất cả file `.gs` trong một project Apps Script được nạp cùng nhau trước khi bất kỳ hàm nào chạy. Không cần import/export — các hàm gọi nhau tự do qua tên.

---

## Code.gs — Entry Point (slim)

| Hàm | Mô tả |
|-----|-------|
| `doGet(e)` | Router HTML pages (Dashboard/Admin/MobileForm) |
| `getWebAppUrl_()` | URL Web App động từ ScriptApp |
| `include(filename)` | Template include helper |
| `getAppConfig()` | Public endpoint trả APP_CONFIG cơ bản |

---

## 00_Config.gs — Hằng số & cấu hình

| Hằng số | Mô tả |
|---------|-------|
| `APP_CONFIG` | Config V3: URL, folder, sheets, session |
| `PETITION_STATUS` | 6 trạng thái chính + legacy |
| `ACTIVE_PETITION_STATUSES` | 6 trạng thái hợp lệ cho validate |
| `IMPORT_ALLOWED_STATUSES` | 4 trạng thái cho phép import |
| `INTERNAL_ROLES` | Danh sách role hệ thống |
| `EDIT_PETITION_ROLES` | Role được cập nhật hồ sơ |
| `APP_CONFIG_V4` | Config V4: SPREADSHEET_ID, folder, sheets V4 |

---

## 01_Utils.gs — Tiện ích chung

| Hàm | Mô tả |
|-----|-------|
| `fail(message, error)` | Response lỗi chuẩn |
| `ok(message, data)` | Response thành công chuẩn |
| `serializeForClient_(value)` | Serialize Date→ISO string trước khi trả client |
| `jsonOutput_(response)` | ContentService JSON output |
| `generateId_(prefix)` | Sinh ID ngẫu nhiên |
| `generateTrackingCode_()` | Sinh mã KN-YYYY-XXXXXX |
| `normalizePetition_(row)` | Chuẩn hóa object hồ sơ (alias + fallback) |
| `activeRows_(sheetName)` | Lọc hàng status != INACTIVE |
| `getListItems_(listKey)` | Stub (Lists đã xóa) |
| `toBoolean_(value)` | Parse boolean từ string |
| `toBooleanDefault_(value, default)` | Parse boolean với default |
| `sanitizeFileName_(name)` | Làm sạch tên file |
| `escapeHtml_(value)` | Escape HTML entities |
| `normalizeKey_(value)` | Lowercase + trim |
| `truncateText_(text, max)` | Cắt ngắn text |
| `formatDateText_(value)` | Format ngày dd/MM/yyyy |
| `formatPeriodText_(start, end)` | Format kỳ báo cáo |
| `formatCount2_(value)` | Format số 2 chữ số (01, 02...) |
| `topKeys_(obj, limit)` | Top N key theo giá trị |
| `roman_(n)` | Số La Mã (I, II, III...) |
| `sectionOrderValue_(value)` | Parse thứ tự mục báo cáo |
| `normalizePhoneImport_(value)` | Chuẩn hóa SĐT khi import |
| `splitDelimited_(line, delim)` | Tách CSV/TSV tôn trọng nháy kép |
| `csvRow_(arr)` | Serialize mảng thành dòng CSV |

---

## 02_DatabaseV4.gs — Database Setup & Helpers

| Hàm | Mô tả |
|-----|-------|
| `setupDatabase()` | Tạo/bổ sung schema V3 |
| `seedUnclassifiedCategory_()` | Seed "Chưa phân loại" |
| `ensureDatabaseReady_()` | Guard: gọi setupDatabase nếu cần |
| `getDatabaseSchemas_()` | Schema định nghĩa V3 (7 sheet) |
| `ensureSheetSchema_(ss, name, headers)` | Tạo sheet/cột nếu thiếu |
| `seedDefaultLists_()` | No-op (Lists đã xóa) |
| `getSheet_(sheetName)` | Lấy sheet object |
| `getHeaders_(sheet)` | Lấy headers dòng 1 |
| `readTable_(sheetName)` | Đọc toàn bộ sheet thành mảng object |
| `readRowsMatchingId_(sheet, col, id)` | Đọc hàng khớp ID (TextFinder) |
| `appendObject_(sheetName, obj)` | Append object vào cuối sheet |
| `updateObjectRow_(sheetName, rowNum, patch)` | Cập nhật patch vào hàng |
| `findPetition_(key)` | Tìm hồ sơ V3 (đọc toàn bộ) |
| `findPetitionFastWithRaw_(key)` | Tìm hồ sơ nhanh (TextFinder) |
| `applyPatchToRow_(rawRow, patch)` | Ghi patch không đọc lại |
| `getDatabaseSchemasV4_()` | Schema định nghĩa V4 (20 sheet) |
| `setupDatabaseV4()` | Tạo/bổ sung schema V4 |
| `backupBeforeV4Setup_()` | Backup sheet trước khi setup V4 |
| `seedSettingsV4_()` | Seed Settings V4 |
| `seedUnitsV4_()` | Seed Units V4 (3 tỉnh + sở/ngành + xã) |
| `seedUsersV4_()` | Seed Users V4 |
| `seedCategoriesV4_()` | Seed 15 danh mục |
| `seedSLAConfigV4_()` | Seed SLA config |
| `seedStatusConfigV4_()` | Seed Status config |
| `seedReportPhrasesV4_()` | Seed Report phrases |
| `seedListValuesV4_()` | Seed List values |
| `resetTestDataForV4(confirm)` | Xóa dữ liệu test (yêu cầu confirm key) |
| `validateDatabaseV4()` | Kiểm tra 7 điều kiện V4 |
| `repairSeedDataV4(confirm)` | Sửa seed data V4 |

---

## 03_AuthService.gs — Xác thực & Người dùng

| Hàm | Mô tả |
|-----|-------|
| `createInitialAdminUser()` | Tạo admin đầu tiên |
| `createUserWithDefaultPassword(user)` | Tạo user + mật khẩu mặc định |
| `resetUserDefaultPassword(userId)` | Reset về Mttq@123 |
| `resetAllUsersDefaultPassword()` | Reset tất cả (admin only) |
| `loginUser(loginId, password)` | Đăng nhập, tạo session |
| `changePassword(sessionToken, oldPw, newPw)` | Đổi mật khẩu |
| `getCurrentUser(sessionToken)` | Lấy user hiện tại |
| `getSessionUser_(sessionToken)` | Lấy user từ cache (internal) |
| `supplementV4FieldsInPlace_(user)` | Bổ sung V4 fields cho session cũ |
| `requireAdmin_(sessionToken)` | Guard: phải là admin |
| `findUserByLoginId_(loginId)` | Tìm user theo login_id |
| `hashPassword(password, salt)` | Hash mật khẩu (public) |
| `verifyPassword(password, hash, salt)` | Xác minh mật khẩu |
| `hashPassword_(password, salt)` | Hash internal |
| `isPasswordValid_(password)` | Validate độ mạnh mật khẩu |
| `generateSalt_()` | Sinh salt ngẫu nhiên |
| `sanitizeUserForSession_(user)` | Lọc fields an toàn cho session |
| `getRolePermissions_(role)` | Map role → quyền |
| `canUpdatePetition_(user, petition)` | Kiểm tra quyền cập nhật hồ sơ |
| `updateLastLogin_(user)` | Cập nhật last_login |
| `verifySession(sessionToken)` | Xác minh phiên đăng nhập |
| `logoutUser(sessionToken)` | Đăng xuất |
| `sanitizeUserForAdmin_(user)` | Lọc fields cho admin view |
| `requireUserAdmin_(sessionToken)` | Guard: phải có canManageUsers |
| `getAdminUsers(sessionToken)` | Lấy danh sách user |
| `createAdminUser(sessionToken, payload)` | Tạo user mới |
| `updateAdminUser(sessionToken, payload)` | Cập nhật user |
| `resetAdminUserPassword(sessionToken, userId)` | Reset mật khẩu user |
| `setAdminUserStatus(sessionToken, userId, status)` | Khóa/mở khóa user |
| `requireSessionV4_(sessionToken)` | Guard V4: lấy user + supplement |
| `assertCanActV4_(user, petition, action)` | Guard V4: CLASSIFY_B1/B2, UBND_RECEIVE, ASSIGN_AGENCY, UPDATE_PROGRESS, SUBMIT_RESULT, APPROVE_REPLY, PUBLISH, CLOSE |

---

## 04_PublicApi.gs — API công khai

| Hàm | Mô tả |
|-----|-------|
| `getPublicDashboardData(filters)` | Dữ liệu dashboard công khai |
| `buildReplyAttachMap_()` | Map petition_id → file phản hồi |
| `buildPublicDashboardOptions_(rows)` | Options lọc cho dashboard |
| `lookupPublicPetition(token)` | Tra cứu hồ sơ bằng token |
| `sanitizePublicPetition_(petition)` | Ẩn thông tin nhạy cảm |
| `isPublicPetition_(petition)` | Kiểm tra hồ sơ hiển thị công khai |
| `filterPublicRows_(rows, filters)` | Lọc hồ sơ công khai |
| `buildDashboardStats_(rows)` | Thống kê dashboard |
| `getMobileFormInitData()` | Dữ liệu khởi tạo form mobile |
| `submitPetition(payload)` | Nộp hồ sơ mới |
| `validatePublicPetitionPayload_(p)` | Validate payload hồ sơ |
| `recoverSubmittedPetition(payload)` | Tra cứu hồ sơ đã nộp |
| `findPetitionByClientSubmissionId_(id)` | Tìm theo client submission ID |
| `findRecentDuplicatePetition_(payload)` | Phát hiện hồ sơ trùng |
| `uploadAttachment(base64, name, mime, meta)` | Upload file đính kèm |
| `saveAttachmentFile_(fileData, meta)` | Lưu file lên Drive |
| `sendNotificationEmail_(petition, subj, html)` | Gửi email thông báo |
| `shouldNotifyCitizen_(old, new, reply)` | Kiểm tra có cần gửi email |
| `buildStatusEmailSubject_(petition)` | Subject email |
| `buildStatusEmailBody_(petition, attachs)` | HTML body email |
| `getPublicReports()` | Danh sách báo cáo công khai |

---

## 05_AdminApi.gs — Admin CRUD & Import

| Hàm | Mô tả |
|-----|-------|
| `getAdminPetitionDetail(token, id)` | Chi tiết hồ sơ (TextFinder) |
| `getPetitionStatusItems_()` | Danh sách trạng thái hardcoded |
| `userMatchesPetitionUnit_(user, petition)` | User khớp đơn vị hồ sơ |
| `canViewPetition_(user, petition)` | Kiểm tra quyền xem |
| `buildAdminSummary_(petitions)` | Tóm tắt thống kê admin |
| `normalizeAuthorityLevel_(level)` | Chuẩn hóa authority_level |
| `parseRowDate_(value)` | Parse ngày từ các định dạng |
| `dateValue_(value)` | Parse thành timestamp ms |
| `endOfDayValue_(value)` | Timestamp cuối ngày |
| `isPetitionOverdue_(petition)` | Kiểm tra quá hạn |
| `toAdminListRow_(petition)` | Slim object cho danh sách |
| `getAdminInitData(sessionToken)` | Dữ liệu khởi tạo admin V3 |
| `getAdminInitDataV4(sessionToken)` | Dữ liệu khởi tạo admin V4 |
| `filterAdminPetitions_(rows, filters, user)` | Lọc hồ sơ admin |
| `getAdminPetitions(sessionToken, params)` | Danh sách hồ sơ admin |
| `updatePetitionStatus(sessionToken, payload)` | Cập nhật trạng thái hồ sơ |
| `importPetitionsBatch(sessionToken, payload)` | Import hàng loạt (V3) |
| `parsePetitionImportRows_(rawText)` | Parse CSV/TSV import |
| `validatePetitionImportRows_(rows, unitMap, catMap)` | Validate import (V3) |
| `buildNameMap_(rows, nameCol, idCol)` | Map tên → ID |
| `mapByName_(map, name)` | Tra cứu map theo tên |
| `getImportInitData(sessionToken)` | Dữ liệu khởi tạo import (V3) |
| `buildUnitDataMap_(units)` | Map unit_id → unit data |
| `determineAuthorityLevel_(unitId, unitDataMap)` | Suy authority_level từ unit |
| `getImportTemplateCsv(sessionToken)` | Template CSV import (legacy) |
| `getImportTemplateDataV4(sessionToken)` | **V4** Dữ liệu template import (categories, area_units) |
| `validatePetitionImportRowsV4(sessionToken, payload)` | **V4** Validate rows import (authority_level, area_unit, category) |
| `confirmPetitionImportV4(sessionToken, validRows)` | **V4** Ghi hàng loạt vào V4 Petitions |
| `parseDateImportV4_(val)` | Parse ngày: serial Excel / dd/MM/yyyy / yyyy-MM-dd |
| `normalizeAuthorityLevelV4_(val)` | Chuẩn hóa authority_level → TINH hoặc XA_PHUONG |
| `generateImportErrorCsv(errors)` | Xuất CSV lỗi import |
| `transferPetitionToProvince(sessionToken, payload)` | Chuyển hồ sơ lên tỉnh |
| `transferPetitionToUnit(sessionToken, payload)` | Chuyển hồ sơ sang đơn vị |
| `findDefaultProvinceUnit_()` | Tìm đơn vị tỉnh mặc định |
| `statusLabelBackend_(s)` | Label trạng thái cho backend |

---

## 06_WorkflowV4.gs — V4 Workflow Engine

| Hàm | Mô tả |
|-----|-------|
| `deriveMttqOwnerUnitId_(level, areaId)` | Tìm unit_id MTTQ phụ trách |
| `getBodyUnitForAreaV4_(unitId, body)` | Đổi suffix body trong unit_id |
| `getUnitNameByIdV4_(ss, unitId)` | Lấy tên đơn vị theo ID |
| `getPetitionByIdV4_(ss, petitionId)` | Tìm hồ sơ V4 theo ID |
| `updatePetitionRowV4_(ss, petition, patch)` | Cập nhật hồ sơ V4 |
| `appendRoutingHistoryV4_(ss, data)` | Ghi lịch sử luân chuyển |
| `appendPetitionUpdateV4_(ss, data)` | Ghi cập nhật hồ sơ |
| `getSlaDefaultDays_(ss, bodyType, level, stage)` | Lấy SLA từ SLA_Config |
| `calcDueDateV4_(days)` | Tính ngày hạn |
| `classifyPetitionMTTQ(sessionToken, payload)` | MTTQ phân loại bước 1 |
| `classifyPetitionHDND(sessionToken, payload)` | HĐND phân loại bước 2 |
| `routePetitionToUBND(sessionToken, payload)` | MTTQ chuyển sang UBND |
| `assignToAgency(sessionToken, payload)` | UBND giao sở/ngành |
| `updatePetitionProgress(sessionToken, payload)` | Cập nhật tiến độ |
| `submitPetitionResult(sessionToken, payload)` | Nộp kết quả → HĐND (V4 new flow) |
| `approvePetitionReplyHDND(sessionToken, payload)` | HĐND phê duyệt + công khai → DA_DONG |
| `appendAttachmentV4_(ss, data)` | Ghi dòng vào Petition_Attachments |
| `saveResultFileV4_(ss, pid, fd, uid, loginId)` | Upload file kết quả lên Drive |
| `publishPetition(sessionToken, payload)` | MTTQ công khai kết quả (legacy) |
| `closePetition(sessionToken, payload)` | MTTQ đóng hồ sơ (legacy) |
| `getAdminPetitionsV4(sessionToken, params)` | Danh sách hồ sơ V4 |
| `getAdminPetitionDetailV4(sessionToken, petitionId)` | Chi tiết hồ sơ V4 (+ result_attachments) |

---

## 07_ReportService.gs — Dịch vụ Báo cáo

| Hàm | Mô tả |
|-----|-------|
| `statusLabelServer_(s)` | Label trạng thái cho report |
| `reportStatusLabelServer_(s)` | Label trạng thái báo cáo |
| `generateReportCode_()` | Sinh mã báo cáo BC-YYYY-XXXXXX |
| `normalizeMultiFilter_(value)` | Chuẩn hóa multi-value filter |
| `sectionPreset_(order, title, type)` | Template mục báo cáo |
| `defaultFieldsForSectionType_(type)` | Trường mặc định theo loại mục |
| `getStandardProvincialOutlineSections_()` | 9 mục đề cương chuẩn |
| `saveReportWorkflowLog_()` | No-op (Report_Workflow_Log đã xóa) |
| `updateReportAssignmentStatus_(...)` | Cập nhật status giao báo cáo |
| `buildReportFilters_(payload, user, ass)` | Xây dựng filter báo cáo |
| `getReportPetitions_(filters, user)` | Lấy hồ sơ cho báo cáo |
| `buildReportSummary_(petitions)` | Thống kê tổng hợp |
| `buildReportContentFromSections_(...)` | Tạo nội dung full báo cáo |
| `buildReportSectionContent_(...)` | Nội dung 1 mục |
| `filterRowsForSection_(petitions, section)` | Lọc hồ sơ cho mục |
| `buildOverviewText_(...)` | Mục I: Khái quát |
| `buildSummaryNumbersText_(...)` | Mục II: Số liệu tổng hợp |
| `buildMarkdownGroupTable_(...)` | Bảng nhóm Markdown |
| `buildAuthorityTable_(rows)` | Bảng theo thẩm quyền |
| `buildPetitionListTable_(rows)` | Bảng danh sách hồ sơ |
| `buildKeyIssuesText_(rows)` | Vấn đề nổi bật |
| `extractKeyIssues_(rows)` | Trích xuất vấn đề từ nội dung |
| `buildProcessingResultText_(...)` | Kết quả xử lý |
| `buildCommuneAuthorityProcessingText_(...)` | Kết quả xử lý cấp xã |
| `buildBacklogOverdueText_(rows)` | Tồn đọng/quá hạn |
| `buildDifficultiesText_(...)` | Khó khăn |
| `buildCausesText_(...)` | Nguyên nhân |
| `buildRecommendationsText_(...)` | Kiến nghị |
| `generateReportFromTemplate(token, payload)` | Tạo báo cáo từ template |
| `getReportTemplateSections_(templateId)` | Stub (Report_Template_Sections đã xóa) |
| `isProvinceReportManager_(user)` | Kiểm tra role quản lý cấp tỉnh |
| `getStandardReportModuleInitData(token)` | Init data module báo cáo chuẩn |
| `getStandardReportAssignments_(user, reports)` | Danh sách giao báo cáo |
| `getVisibleReportsForReportModule_(user, reports)` | Báo cáo hiển thị |
| `createStandardReportAssignments(token, payload)` | Giao báo cáo cho xã/phường |
| `updateReportAssignment(token, id, payload)` | Sửa thông tin giao báo cáo |
| `cancelReportAssignment(token, id, reason)` | Hủy giao báo cáo |
| `generateStandardOutlineReport(token, payload)` | Tạo báo cáo 9 mục |
| `saveGeneratedReport(token, payload)` | Lưu báo cáo |
| `reviewReport(token, payload)` | Duyệt/trả lại báo cáo |
| `generateProvinceConsolidatedReport(token, payload)` | Báo cáo tổng hợp cấp tỉnh |
| `aggregateCommuneSummaryFromReports_(reports)` | Tổng hợp từ summary_data |
| `buildProvinceOverviewText_(...)` | Mục I cấp tỉnh |
| `buildProvinceSummaryTable_(...)` | Mục II cấp tỉnh |
| `buildProvinceAuthoritySection_(...)` | Mục IV cấp tỉnh |

---

## 08_BackupService.gs — Stubs, Legacy, Disabled

| Hàm | Mô tả |
|-----|-------|
| `saveWorkflowLog_()` | No-op (Petition_Workflow_Log đã xóa) |
| `logEmail_()` | No-op (Email_Log đã xóa) |
| `logSystem_()` | No-op (System_Log đã xóa) |
| `logLogin_()` | No-op (Login_Log đã xóa) |
| `setup()` | Alias → setupDatabase() |
| `capQuyenGuiMail()` | Cấp quyền gửi mail |
| `doPost(e)` | Legacy POST API |
| `guessUnitType_DISABLED_(role)` | Suy unit_type từ role (disabled) |
| `requireActivityViewer_DISABLED_(token)` | Guard xem hoạt động (disabled) |
| `getActivityOverview_DISABLED_(token, params)` | Tổng hợp hoạt động đơn vị (disabled) |

---

## 10_EmailService.gs — V4 Email Notifications

| Hàm | Mô tả |
|-----|-------|
| `safeSendWorkflowEmailV4_(petition, type, options)` | Dispatcher an toàn — không throw |
| `getSettingValueV4_(key)` | Đọc giá trị từ Settings sheet |
| `escapeHtmlEmail_(str)` | Escape HTML cho email body |
| `sendProcessingEmailV4_(petition, unit, options)` | Email 1: đơn vị đang xử lý |
| `sendResultEmailV4_(petition, resultData, atts)` | Email 2: kết quả chính thức |
| `sendProgressEmailV4_(petition, progressData)` | Email 3 (tùy chọn): cập nhật tiến độ |

---

## 09_RunWrappers.gs — Run Wrappers

| Hàm | Mô tả |
|-----|-------|
| `runValidateDatabaseV4()` | Chạy validateDatabaseV4() + log |
| `runRepairSeedDataV4()` | Chạy repairSeedDataV4() + log |
| `runSetupDatabaseV4()` | Chạy setupDatabaseV4() + log |
| `runResetTestDataForV4()` | Chạy resetTestDataForV4() + log |

---

## TestRunner.gs — Test Suite

Giữ nguyên không thay đổi.

---

## Hướng dẫn upload lên Apps Script

1. Vào Apps Script Editor của project V4
2. Tạo/cập nhật từng file `.gs` (tên file = tên trong bảng trên)
3. **Upload tất cả** các file: Code.gs + 00 đến 09 + TestRunner.gs
4. Deploy → Test deployment
5. Chạy `runValidateDatabaseV4()` để kiểm tra database
