# Tài liệu bàn giao hệ thống V4
**Cổng thông tin điện tử tiếp nhận ý kiến phản ánh và kiến nghị của cử tri**
*Phiên bản: V4 — Cập nhật: 2026-05-31*

---

## Mục lục

1. [Tổng quan hệ thống](#1-tổng-quan-hệ-thống)
2. [Các phân hệ chính](#2-các-phân-hệ-chính)
3. [Link cần bàn giao](#3-link-cần-bàn-giao)
4. [Danh sách file code chính](#4-danh-sách-file-code-chính)
5. [Tài khoản và role chính](#5-tài-khoản-và-role-chính)
6. [Quy trình backup](#6-quy-trình-backup)
7. [Quy trình deploy](#7-quy-trình-deploy)
8. [Quy trình dọn dữ liệu test](#8-quy-trình-dọn-dữ-liệu-test)
9. [Xử lý lỗi thường gặp](#9-xử-lý-lỗi-thường-gặp)
10. [Những điều KHÔNG được làm](#10-những-điều-không-được-làm)

---

## 1. Tổng quan hệ thống

**Tên hệ thống:** Cổng thông tin điện tử tiếp nhận ý kiến phản ánh và kiến nghị của cử tri

**Mục tiêu:** Cung cấp kênh tiếp nhận, phân loại và xử lý ý kiến/kiến nghị của cử tri và Nhân dân tại tỉnh Cao Bằng theo quy trình 4 cấp: MTTQ → HĐND → UBND/Sở ngành → Công khai kết quả.

**Nền tảng:** Google Apps Script (GAS) + Google Sheets (database) + Google Drive (file đính kèm).

**Phiên bản hiện tại:** V4 — Nghiệm thu chức năng 2026-05

---

## 2. Các phân hệ chính

### 2.1 Dashboard công khai
- Người dân truy cập không cần đăng nhập.
- Hiển thị danh sách hồ sơ đã qua phân loại (không hiển thị hồ sơ mới chưa qua MTTQ B1 hoặc đã hủy).
- Tìm kiếm theo mã tra cứu, lĩnh vực, trạng thái.
- Không lộ thông tin cá nhân của hồ sơ ẩn danh.
- File: `Dashboard.html`

### 2.2 MobileForm — Form gửi hồ sơ
- Tối ưu cho điện thoại.
- Người dân chọn cấp thụ lý (tỉnh hoặc xã/phường cụ thể).
- Upload file đính kèm lên Google Drive.
- Chống gửi trùng (dùng `client_submission_id`).
- Phục hồi hồ sơ sau timeout mạng.
- Trả mã tra cứu để theo dõi.
- File: `MobileForm.html`

### 2.3 Admin — Quản trị
- Cán bộ đăng nhập bằng ID + mật khẩu.
- Bắt buộc đổi mật khẩu lần đầu.
- Xem danh sách hồ sơ theo phân quyền đơn vị.
- Thực hiện các bước workflow V4.
- Import hồ sơ từ Excel/CSV.
- Quản lý người dùng (chỉ ADMIN_SUPER).
- Lập và quản lý báo cáo.
- File: `Admin.html`

### 2.4 Workflow V4
- 8 bước xử lý: MTTQ B1 → HĐND B2 → UBND tiếp nhận → giao Sở/ngành → xử lý → nộp kết quả → HĐND phê duyệt → công khai.
- Hỗ trợ: hủy tiếp nhận, trả lại bước trước, chuyển Trung ương.
- Backend kiểm tra quyền theo `body_type` + `unit_level` + `workflow_stage`.
- File: `06_WorkflowV4.gs`

### 2.5 Import
- Import hàng loạt từ file Excel (.xlsx) hoặc CSV.
- Hỗ trợ 2 định dạng V4 (đầy đủ/tối giản).
- Tự động điền routing history và updates.
- Không ghi đè hồ sơ hiện có; chỉ thêm mới.
- File: `05_AdminApi.gs` (hàm `validatePetitionImportRowsV4`, `confirmPetitionImportV4`)

### 2.6 Báo cáo
- 4 tab: Báo cáo đến / Tự lập báo cáo / Báo cáo đi / Tra cứu.
- 4 mẫu: MTTQ_XA, MTTQ_TINH, HDND_XA, HDND_TINH.
- Tải Word, tải Excel, copy prompt AI.
- Phụ lục danh sách hồ sơ theo nhóm.
- File: `07_ReportService.gs`

### 2.7 Viewer — Xem chỉ đọc
- Role `VIEWER_TINH` xem tất cả hồ sơ toàn tỉnh nhưng không thao tác.
- Role `VIEWER_DON_VI` xem hồ sơ đơn vị mình.
- Backend chặn cứng — không chỉ ẩn nút frontend.

### 2.8 Phân quyền
- Phân quyền theo `body_type` (MTTQ/HDND/UBND/SO_NGANH) + `unit_level` (TINH/XA_PHUONG).
- Xem chi tiết tại `docs/ROLE_PERMISSION_MATRIX_V4.md`.

---

## 3. Link cần bàn giao

| Tài nguyên | URL / ID |
|-----------|----------|
| **Web App Admin** | `https://script.google.com/macros/s/AKfycbzzHkHmdgp1T7VgQv2LJXr5QyRtNsby_mewdN-pj2Or0vUTGYCAJWbs5VCHp6eUhdvi/exec?page=admin` |
| **MobileForm** | `https://script.google.com/macros/s/AKfycbzzHkHmdgp1T7VgQv2LJXr5QyRtNsby_mewdN-pj2Or0vUTGYCAJWbs5VCHp6eUhdvi/exec?page=form` |
| **Dashboard công khai** | `https://script.google.com/macros/s/AKfycbzzHkHmdgp1T7VgQv2LJXr5QyRtNsby_mewdN-pj2Or0vUTGYCAJWbs5VCHp6eUhdvi/exec` |
| **Google Sheet V4** | `https://docs.google.com/spreadsheets/d/1sjD0Rm0ZTqiM7aI935bmZR5Mv6BcM6-oF92ibrzTLu4` |
| **Google Drive (file đính kèm)** | `https://drive.google.com/drive/folders/1Su9hlpL0MGlEnGVUzWbchtjYTdG1Megw` |
| **Google Apps Script project** | Vào Script Editor từ Google Sheet V4 |

> **Lưu ý bảo mật:** Không đưa URL vào văn bản công khai. Chỉ chia sẻ với người được phân quyền.

---

## 4. Danh sách file code chính

| File | Vai trò |
|------|---------|
| `Code.gs` | Entry point: router doGet, include HTML |
| `00_Config.gs` | Hằng số, sheet names, status codes |
| `01_Utils.gs` | Helper: fail/ok, ID, format, text |
| `02_DatabaseV4.gs` | Setup schema, read/write sheet helpers |
| `03_AuthService.gs` | Đăng nhập, session, phân quyền |
| `04_PublicApi.gs` | Dashboard, MobileForm, upload |
| `05_AdminApi.gs` | Admin CRUD, import Excel/CSV |
| `06_WorkflowV4.gs` | Workflow engine 8 bước |
| `07_ReportService.gs` | Module báo cáo đầy đủ |
| `08_BackupService.gs` | Stubs no-op (log đã xóa), legacy doPost |
| `09_RunWrappers.gs` | Wrapper chạy tay — không dùng production |
| `10_EmailService.gs` | Email thông báo V4 |
| `TestRunner.gs` | Test suite — không dùng production |
| `Admin.html` | Toàn bộ UI quản trị |
| `Dashboard.html` | UI Dashboard công khai |
| `MobileForm.html` | UI form gửi hồ sơ |

---

## 5. Tài khoản và role chính

### Role V4 (luồng chính)

| Role Code | Loại đơn vị | Cấp | Ghi chú |
|-----------|-------------|-----|---------|
| `ADMIN_SUPER` | — | — | Admin tối cao, qua mọi kiểm tra quyền |
| `MTTQ_TINH` | MTTQ | Tỉnh | Phân loại B1 hồ sơ cấp tỉnh |
| `MTTQ_XA_PHUONG` | MTTQ | Xã/phường | Phân loại B1 hồ sơ cấp xã |
| `HDND_TINH` | HĐND | Tỉnh | Phân loại B2, phê duyệt kết quả |
| `HDND_XA_PHUONG` | HĐND | Xã/phường | Phân loại B2 cấp xã |
| `UBND_TINH` | UBND | Tỉnh | Tiếp nhận, giao sở/ngành |
| `UBND_XA_PHUONG` | UBND | Xã/phường | Xử lý và trả lời trực tiếp |
| `SO_NGANH_UBND_TINH` | Sở/ngành | Tỉnh | Xử lý hồ sơ được giao |
| `VIEWER_TINH` | — | Tỉnh | Chỉ xem, không thao tác |
| `VIEWER_DON_VI` | — | — | Chỉ xem hồ sơ đơn vị mình |

### Mật khẩu mặc định
- Mật khẩu mặc định ban đầu: **`Mttq@123`** (đã cấu hình trong `APP_CONFIG.DEFAULT_PASSWORD`).
- Người dùng bị bắt buộc đổi mật khẩu ngay lần đầu đăng nhập (`must_change_password = TRUE`).
- **Không đưa mật khẩu thật vào tài liệu này.**

### Tạo tài khoản mới
1. Đăng nhập bằng tài khoản `ADMIN_SUPER`.
2. Vào Admin → Quản lý người dùng → Thêm mới.
3. Hoặc chạy `runCreateAdminUserWrapper()` trong Apps Script Editor.

---

## 6. Quy trình backup

### Backup code
1. Mở Google Apps Script Editor của project.
2. **Tải về từng file** `.gs` và `.html` (Ctrl+A → Copy hoặc download).
3. Lưu vào thư mục backup có đánh ngày giờ: `backup_YYYYMMDD/`.
4. Backup **trước mỗi lần sửa code** và **trước khi deploy**.

### Backup database (Google Sheet)
1. Mở Google Sheet V4: `https://docs.google.com/spreadsheets/d/1sjD0Rm0ZTqiM7aI935bmZR5Mv6BcM6-oF92ibrzTLu4`.
2. Menu **File → Tạo bản sao** (Make a copy).
3. Đặt tên bản sao theo ngày: `CuTri_V4_Backup_YYYYMMDD`.
4. Lưu vào thư mục Drive riêng.
5. Backup **trước khi chạy bất kỳ thao tác xóa/cleanup nào**.

### Tần suất backup khuyến nghị
- Mỗi tuần một lần (định kỳ).
- Trước mỗi lần deploy hoặc sửa code.
- Trước khi dọn dữ liệu test.

---

## 7. Quy trình deploy

### Bước 1 — Backup trước khi deploy
Xem mục 6 ở trên.

### Bước 2 — Upload code lên Apps Script
1. Mở Apps Script Editor từ Google Sheet V4 (Extensions → Apps Script).
2. Với từng file `.gs`/`.html` đã sửa: chọn file → Paste nội dung mới → Ctrl+S.
3. Kiểm tra không có lỗi cú pháp (syntax error).

### Bước 3 — Deploy Web App
1. Trong Apps Script Editor: **Deploy → Manage deployments**.
2. Bấm biểu tượng chỉnh sửa (✏) deployment hiện tại.
3. Chọn **New version** (tạo phiên bản mới).
4. Giữ nguyên: Execute as = **Me**, Who has access = **Anyone**.
5. Bấm **Deploy**.
6. Copy URL Web App mới (nếu thay đổi).

### Bước 4 — Kiểm tra sau deploy
- Mở Dashboard công khai → xem có tải được không.
- Mở Admin → đăng nhập → xem danh sách hồ sơ.
- Mở MobileForm → kiểm tra form hiển thị đúng.

### Khi nào cần chạy `setupDatabase()`
- Khi thêm cột mới vào schema.
- Khi tạo sheet mới.
- **Không chạy khi không cần thiết** — an toàn nhưng không cần thiết nếu schema không đổi.
- Chạy qua Apps Script Editor: `Run → runSetupDatabaseV4Wrapper`.

---

## 8. Quy trình dọn dữ liệu test

> **CẢNH BÁO:** Thao tác này **không thể hoàn tác**. Phải backup Google Sheet trước.

### Bước 1 — Backup database
Xem mục 6 ở trên.

### Bước 2 — Preview trước (không xóa thật)
Trong Apps Script Editor, chạy:
```
runPreviewCleanupDatabaseV4ForProductionWrapper()
```
Xem kết quả trong Logs để biết sẽ xóa những gì.

### Bước 3 — Cleanup thật
Nếu đã xác nhận kết quả preview, chạy:
```
runCleanupDatabaseV4ForProductionWrapper()
```
Hàm này yêu cầu cụm từ xác nhận đặc biệt — không thể chạy tình cờ.

### Nguyên tắc khi cleanup
- **Không xóa sheet** — chỉ xóa dữ liệu từ dòng 2 trở đi.
- **Không xóa header** (dòng 1).
- **Không xóa sheet cấu hình**: Settings, Units, Users, Categories, Status_Config, SLA_Config, Report_Templates, Report_Phrases, List_Values.
- Chỉ xóa dữ liệu trong: Petitions, Petition_Routing_History, Petition_Updates, Petition_Attachments, Reports, Report_Assignments, Report_Submissions, System_Logs.

---

## 9. Xử lý lỗi thường gặp

### Lỗi "Session hết hạn / vui lòng đăng nhập lại"
- Phiên làm việc kéo dài 6 tiếng (`SESSION_SECONDS = 21600`).
- Người dùng cần đăng nhập lại.
- Nếu xảy ra ngay sau đăng nhập: kiểm tra script đang dùng đúng deployment version chưa.

### Lỗi "Không tìm thấy hồ sơ"
- Hồ sơ có thể đang ở V3 (active spreadsheet) trong khi đang dùng API V4.
- Kiểm tra: hồ sơ có `petition_id` bắt đầu bằng `PET_` (V4) hay `id_petition` cũ (V3).

### Lỗi khi import Excel
- File không đúng format mẫu → tải lại template mẫu từ nút "Tải mẫu Excel".
- File có ký tự đặc biệt trong tên cột → xem màn hình Validate để biết dòng lỗi cụ thể.

### Lỗi "Không có quyền thực hiện hành động"
- Kiểm tra `body_type` và `unit_level` của tài khoản đang đăng nhập.
- Kiểm tra `workflow_stage` hiện tại của hồ sơ có khớp với hành động không.
- Không phải lỗi bug — là kiểm tra nghiệp vụ đúng.

### Lỗi "Script timed out" khi tạo báo cáo lớn
- Google Apps Script giới hạn 6 phút mỗi lần thực thi.
- Giảm khoảng thời gian báo cáo (từ ngày - đến ngày).
- Dùng bộ lọc lĩnh vực để thu hẹp dữ liệu.

### Web App trả về trang lỗi 503 / blank
- Deploy chưa được kích hoạt hoặc script có lỗi cú pháp.
- Vào Apps Script Editor → kiểm tra Executions log.

### Xem log lỗi
1. Vào Apps Script Editor.
2. Chọn **Executions** (biểu tượng bên trái).
3. Tìm execution gần nhất có trạng thái "Failed".
4. Bấm vào để xem stack trace.

---

## 10. Những điều KHÔNG được làm

| STT | Không được làm | Lý do |
|-----|---------------|-------|
| 1 | Xóa sheet trong Google Sheet database | Mất toàn bộ dữ liệu không khôi phục được |
| 2 | Đổi tên cột hiện có | Code backend dùng tên cột để đọc/ghi; đổi tên sẽ vỡ toàn bộ |
| 3 | Chạy `setupDatabase()` trên database đang vận hành mà chưa backup | Rủi ro thấp nhưng nên backup trước cho an toàn |
| 4 | Chạy `cleanupDatabaseV4ForProduction` mà chưa preview và backup | Mất dữ liệu không thể phục hồi |
| 5 | Sửa `assertCanActV4_` hoặc `requireSessionV4_` mà không hiểu rõ | Có thể bỏ kiểm tra quyền hoặc chặn user hợp lệ |
| 6 | Sửa `updatePetitionRowV4_` mà không đồng bộ headers | Ghi sai cột dữ liệu |
| 7 | Refactor lớn Admin.html mà không có backup và test đầy đủ | File 6.941 dòng, phụ thuộc lẫn nhau phức tạp |
| 8 | Đưa mật khẩu thật hoặc URL Admin vào tài liệu/email công khai | Nguy cơ bảo mật |
| 9 | Deploy lên version mới mà chưa test trên môi trường dev | Ảnh hưởng ngay đến người dùng thật |
| 10 | Xóa `08_BackupService.gs` | Dù là stubs no-op, một số hàm vẫn được gọi gián tiếp; xóa sẽ báo lỗi undefined |
