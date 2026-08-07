# Dead Code Audit — Cổng cử tri V4
**Ngày audit:** 2026-06-01  
**Người thực hiện:** Claude Code (đọc code thực tế + grep toàn bộ)  
**Phiên bản:** Phase 3.5 + Biên tập nội dung (2026-06-01)

---

## Nguyên tắc audit

| Loại | Ý nghĩa |
|------|---------|
| **DEAD_CODE_CANDIDATE** | Không có HTML nào gọi, không có backend nào gọi tích cực, KHÔNG nằm trong TestRunner. Ứng viên xóa trong tương lai. |
| **LEGACY_COMPAT** | Không thuộc luồng V4 chính, nhưng còn được gọi bởi TestRunner hoặc V3 legacy path còn sống. **Không xóa khi TestRunner còn dùng.** |
| **NO_OP_STUB** | Hàm trống (return ngay), vẫn cần để tránh lỗi `function is not defined` từ các caller. **Không xóa bao giờ.** |
| **RUN_WRAPPER** | Hàm chạy thủ công trong Apps Script Editor (09_RunWrappers.gs). Không có HTML gọi là đúng thiết kế. |
| **RUN_WRAPPER/DEBUG** | Wrapper debug tạm thời — đã xong debug nên xóa khi tiện. |

---

## Bảng tổng hợp

### 04_PublicApi.gs

| Hàm | Loại | Lý do nghi không dùng | Nên xóa ngay? | Test trước khi xóa |
|-----|------|----------------------|---------------|--------------------|
| `uploadAttachment` | DEAD_CODE_CANDIDATE | Không có HTML nào gọi trực tiếp. File upload đi qua payload của `submitPetition`/`updatePetitionStatus`. | Không | `runSmokeTests()` + toàn bộ import & MobileForm PASS |
| `getPublicReports` | DEAD_CODE_CANDIDATE | Không có HTML nào gọi. Khái niệm "public reports" V3 không dùng trong V4. | Không | `runReportTests()` PASS; Dashboard tải bình thường |
| `sendNotificationEmail_` | LEGACY_COMPAT | Chỉ được gọi bởi `updatePetitionStatus` (V3). V4 dùng `safeSendWorkflowEmailV4_` (10_EmailService.gs). | Không | `runPetitionTests()` PASS |
| `shouldNotifyCitizen_` | LEGACY_COMPAT | Chỉ được gọi bởi `updatePetitionStatus` (V3). | Không | Cùng với `updatePetitionStatus` |
| `buildStatusEmailSubject_` | LEGACY_COMPAT | Chỉ được gọi bởi `updatePetitionStatus` (V3). | Không | Cùng với `updatePetitionStatus` |
| `buildStatusEmailBody_` | LEGACY_COMPAT | Chỉ được gọi bởi `updatePetitionStatus` (V3). V4 dùng template trong 10_EmailService.gs. | Không | `runPetitionTests()` PASS + kiểm tra email V4 vẫn đẹp |

---

### 05_AdminApi.gs

| Hàm | Loại | Lý do nghi không dùng | Nên xóa ngay? | Test trước khi xóa |
|-----|------|----------------------|---------------|--------------------|
| `getPetitionStatusItems_` | DEAD_CODE_CANDIDATE | Chỉ được gọi bởi `getAdminInitData` (V3, đã là dead code). V4 Admin không dùng. | Không | Xóa sau `getAdminInitData`; `runSmokeTests()` PASS |
| `seedDefaultLists_` *(ở 05_AdminApi.gs)* | NO_OP_STUB (trùng lặp) | Định nghĩa trùng với 02_DatabaseV4.gs dòng 128. Cả hai đều no-op. | Không | Xóa bản ở 05; giữ bản ở 02. `setupDatabase()` vẫn chạy OK |
| `getAdminInitData` | DEAD_CODE_CANDIDATE | V3 admin init. Admin.html V4 gọi `getAdminInitDataV4`. Không có TestRunner gọi. | Không | `runSmokeTests()` + `runDatabaseIntegrityTests()` PASS |
| `getAdminPetitionDetail` | LEGACY_COMPAT | V3 detail (đọc V3 spreadsheet). Admin.html V4 gọi `getAdminPetitionDetailV4`. **TestRunner gọi** (`runPetitionTests`). | Không | Chỉ xóa khi TestRunner cũng xóa bỏ test case này |
| `updatePetitionStatus` | LEGACY_COMPAT | Cập nhật trạng thái V3. Admin.html V4 đã xóa `savePetition()` (xem comment ~dòng 2906). **TestRunner gọi** (`runPetitionTests`). Còn được `doPost` (V3 legacy) gọi. | Không | Chỉ xóa khi TestRunner + doPost đều dọn xong |
| `getImportTemplateCsv` | DEAD_CODE_CANDIDATE | Frontend đã dùng SheetJS để tạo XLSX mẫu. Comment trong file đã ghi "deprecated". Không có HTML hay TestRunner gọi. | Không | `runImportTests()` + import XLSX V4 vẫn hoạt động |
| `generateImportErrorCsv` | DEAD_CODE_CANDIDATE | Frontend dùng SheetJS để tạo XLSX lỗi. Không có HTML hay TestRunner gọi. | Không | `runImportTests()` + download file lỗi V4 vẫn hoạt động |
| `parsePetitionImportRows_` | LEGACY_COMPAT | Parser V3 cho raw_text (CSV dán tay). Vẫn được gọi bởi `importPetitionsBatch` khi Admin.html gửi `raw_text` (CSV path). | Không | Chỉ xóa khi xóa V3 CSV import path khỏi `importPetitionsBatch` |
| `validatePetitionImportRows_` | LEGACY_COMPAT | Validate V3. Vẫn được gọi bởi `importPetitionsBatch` (V3 path). | Không | Cùng với `parsePetitionImportRows_` |
| `buildNameMap_` | LEGACY_COMPAT | Helper cho `validatePetitionImportRows_` (V3). | Không | Cùng với `validatePetitionImportRows_` |
| `mapByName_` | LEGACY_COMPAT | Helper cho `validatePetitionImportRows_` (V3). | Không | Cùng với `validatePetitionImportRows_` |
| `buildUnitDataMap_` | LEGACY_COMPAT | Helper cho `importPetitionsBatch` (V3 path). | Không | Cùng với V3 import batch |
| `determineAuthorityLevel_` | LEGACY_COMPAT | Helper cho `importPetitionsBatch` (V3 path). | Không | Cùng với V3 import batch |

---

### 06_WorkflowV4.gs

| Hàm | Loại | Ghi chú |
|-----|------|---------|
| Tất cả | **LIVE — KHÔNG phải dead code** | Mọi hàm workflow (classifyMTTQ, classifyHDND, routeUBND, assignAgency...) đều được Admin.html gọi qua `v4ActionCall`. `getAdminPetitionsV4` và `getAdminPetitionDetailV4` đều được gọi trực tiếp. `softDeleteReport` và `revokeSentReport` được gọi trực tiếp. |

---

### 07_ReportService.gs

| Hàm | Loại | Lý do nghi không dùng | Nên xóa ngay? | Test trước khi xóa |
|-----|------|----------------------|---------------|--------------------|
| `saveReportWorkflowLog_` | NO_OP_STUB | Report_Workflow_Log sheet đã bị xóa. Hàm no-op được gọi nội bộ bởi nhiều hàm report. **Không xóa bao giờ.** | Không | N/A |
| `createStandardReportAssignments` | LEGACY_COMPAT | UI giao báo cáo tắt trong Admin.html. **TestRunner gọi** (runReportTests, runReportTemplatesV4SmokeTest). | Không | Chỉ xóa khi TestRunner dọn xong |
| `updateReportAssignment` | LEGACY_COMPAT | UI sửa giao báo cáo tắt. **TestRunner gọi** (runReportTests). | Không | Chỉ xóa khi TestRunner dọn xong |
| `cancelReportAssignment` | LEGACY_COMPAT | UI hủy giao báo cáo tắt. **TestRunner gọi** (runReportTests). | Không | Chỉ xóa khi TestRunner dọn xong |
| `reviewReport` | LEGACY_COMPAT | UI duyệt báo cáo tắt. **TestRunner gọi** (runReportTests, runReportTemplatesV4SmokeTest). | Không | Chỉ xóa khi TestRunner dọn xong |
| `generateProvinceConsolidatedReport` | LEGACY_COMPAT | UI tổng hợp tỉnh tắt. **TestRunner gọi** (runReportTests). Backend hoàn chỉnh. Có thể bật lại UI sau. | Không | Chỉ xóa khi TestRunner dọn xong + xác nhận không cần tổng hợp tỉnh |
| `markReceivedReportUndone` | DEAD_CODE_CANDIDATE | Không có Admin.html gọi. Không có TestRunner gọi. Nút "Bỏ đánh dấu hoàn thành" chưa xây trong UI. | Không | `runFullTests()` PASS; kiểm tra tab "Báo cáo đến" |

---

### 08_BackupService.gs

| Hàm | Loại | Lý do nghi không dùng | Nên xóa ngay? | Ghi chú |
|-----|------|----------------------|---------------|---------|
| `saveWorkflowLog_` | NO_OP_STUB | Sheet đã xóa. Vẫn được gọi bởi `submitPetition`. **Không xóa.** | Không | Xóa sẽ crash runtime |
| `logEmail_` | NO_OP_STUB | Sheet đã xóa. Vẫn được gọi bởi email functions V3. **Không xóa.** | Không | Xóa sẽ crash runtime |
| `logSystem_` | NO_OP_STUB | Sheet đã xóa. Vẫn được gọi nhiều nơi. **Không xóa.** | Không | Xóa sẽ crash runtime |
| `logLogin_` | NO_OP_STUB | Sheet đã xóa. Vẫn được gọi bởi auth functions. **Không xóa.** | Không | Xóa sẽ crash runtime |
| `setup` | LEGACY_COMPAT | Alias V3 của `setupDatabase()`. Giữ phòng script ngoài gọi tên cũ. | Không | Kiểm tra không có script ngoài nào dùng `setup()` |
| `capQuyenGuiMail` | LEGACY_COMPAT | Chạy thủ công 1 lần khi cài đặt. Không có UI gọi. Không phải dead code nguy hiểm. | Không | Vô hại, giữ làm tài liệu quy trình |
| `doPost` | LEGACY_COMPAT | HTTP POST V3. Không có frontend V4 gọi. Giữ phòng client V3 cũ còn kết nối. | Không | Xác nhận không còn client V3 trước khi xóa |
| `guessUnitType_DISABLED_` | DEAD_CODE_CANDIDATE | Analytics đã bị tắt. Chỉ được gọi bởi `getActivityOverview_DISABLED_` (cũng bị tắt). | Không | Xóa khi dọn toàn bộ nhóm `_DISABLED_` |
| `requireActivityViewer_DISABLED_` | DEAD_CODE_CANDIDATE | Analytics đã bị tắt. Chỉ được gọi bởi `getActivityOverview_DISABLED_`. | Không | Xóa khi dọn toàn bộ nhóm `_DISABLED_` |
| `getActivityOverview_DISABLED_` | DEAD_CODE_CANDIDATE | Analytics đã bị tắt. Không có HTML gọi, không có TestRunner gọi. Login_Log và Workflow_Log không còn → sẽ trả dữ liệu rỗng. | Không | Xóa khi chắc chắn không cần bật lại analytics |

---

### 09_RunWrappers.gs

| Hàm | Loại | Ghi chú |
|-----|------|---------|
| Tất cả `runXxx` và `cleanupXxx` | **RUN_WRAPPER** | Đúng thiết kế — chạy thủ công từ Apps Script Editor. Không có HTML gọi là đúng. **Không xóa.** |
| `runDebugHdndTinhReportDatasetV4` | RUN_WRAPPER/DEBUG | Debug tạm thời. Có thể xóa sau khi xác nhận bộ lọc báo cáo HĐND tỉnh ổn định. |
| `runDebugAdminPetitionVisibilityV4` | RUN_WRAPPER/DEBUG | Debug tạm thời. Có thể xóa sau khi xác nhận hồ sơ hiển thị đúng. |
| `runRepairPublicReplyContentForResolvedV4` | RUN_WRAPPER | Repair tool vẫn hữu ích. Giữ lại. |

---

## Tóm tắt theo độ ưu tiên xóa

### Ưu tiên cao (xóa khi hệ thống ổn định, sau khi test):
- `getAdminInitData` (V3, 05_AdminApi.gs) — không ai dùng
- `getPetitionStatusItems_` (05_AdminApi.gs) — theo `getAdminInitData`
- `getImportTemplateCsv` (05_AdminApi.gs) — đã deprecated trong comment
- `generateImportErrorCsv` (05_AdminApi.gs) — đã deprecated trong comment
- `markReceivedReportUndone` (07_ReportService.gs) — không ai dùng
- Nhóm `_DISABLED_` trong 08_BackupService.gs (3 hàm) — analytics đã chết

### Ưu tiên thấp (xóa sau khi dọn TestRunner):
- `uploadAttachment` (04_PublicApi.gs)
- `getPublicReports` (04_PublicApi.gs)
- `updatePetitionStatus` (05_AdminApi.gs) — khi TestRunner dọn test case này
- `getAdminPetitionDetail` V3 (05_AdminApi.gs) — khi TestRunner dọn
- Nhóm email V3 (`sendNotificationEmail_`, `shouldNotifyCitizen_`, `buildStatusEmailSubject_`, `buildStatusEmailBody_`) — khi `updatePetitionStatus` V3 bị xóa
- Nhóm report UI tắt (`createStandardReportAssignments`, `updateReportAssignment`, `cancelReportAssignment`, `reviewReport`, `generateProvinceConsolidatedReport`) — khi TestRunner dọn

### Không xóa bao giờ:
- Toàn bộ NO_OP_STUB (4 hàm log trong 08_BackupService.gs, `saveReportWorkflowLog_` trong 07_ReportService.gs, `seedDefaultLists_` trong 02_DatabaseV4.gs)
- Toàn bộ 09_RunWrappers.gs (trừ 2 debug function có thể dọn)

---

## Hàm sống — KHÔNG phải dead code (xác nhận)

Các hàm sau đã được xác nhận là LIVE qua grep `google.script.run` trong HTML:

**Từ Admin.html gọi trực tiếp:**
`verifySession`, `loginUser`, `logoutUser`, `getAdminInitDataV4`, `getAdminPetitionsV4`, `getAdminPetitionDetailV4`, `updatePetitionProcessingContentV4`, `getPetitionOriginalContentV4`, `transferPetitionToUnit`, `transferPetitionToProvince`, `getAdminUsers`, `createAdminUser`, `updateAdminUser`, `resetAdminUserPassword`, `setAdminUserStatus`, `grantEditProcessingContentPermV4`, `revokeEditProcessingContentPermV4`, `getAdminPetitions` *(V3, Viewer dashboard)*, `getStandardReportModuleInitData`, `generateStandardOutlineReport`, `saveGeneratedReport`, `sendCompletedReport`, `getReportAppendixGroups`, `markReportAsRead`, `markReceivedReportDone`, `softDeleteReport`, `revokeSentReport`, `getImportInitData` *(V3 CSV path)*, `getImportTemplateDataV4`, `importPetitionsBatch`, `validatePetitionImportRowsV4`, `confirmPetitionImportV4`, `classifyPetitionMTTQ`, `cancelPetitionIntakeMTTQ`, `returnPetitionToPreviousStep`, `classifyPetitionHDND`, `transferToCentral`, `transferWardPetitionToProvinceHDND`, `routePetitionToUBND`, `assignToAgency`, `updatePetitionProgress`, `submitPetitionResult`, `classifyAndSubmitResultMTTQ`, `approvePetitionReplyHDND`, `publishPetition`, `closePetition`

**Từ Dashboard.html:** `getPublicDashboardData`, `lookupPublicPetition`

**Từ MobileForm.html:** `getMobileFormInitData`, `submitPetition`, `recoverSubmittedPetition`, `lookupPublicPetition`

---

*Audit này chỉ thêm @deprecated comment vào code, không xóa bất kỳ hàm nào.*  
*Xóa thật sẽ thực hiện sau khi hệ thống vận hành ổn định và đã có backup.*
