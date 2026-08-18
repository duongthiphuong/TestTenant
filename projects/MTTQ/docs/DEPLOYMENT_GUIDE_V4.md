# Hướng dẫn triển khai và vận hành V4
**Cổng thông tin điện tử tiếp nhận ý kiến phản ánh và kiến nghị của cử tri**
*Cập nhật: 2026-05-31*

---

## Mục lục

1. [Quy trình backup](#1-quy-trình-backup)
2. [Quy trình upload code](#2-quy-trình-upload-code)
3. [Quy trình deploy Web App](#3-quy-trình-deploy-web-app)
4. [setupDatabase — khi nào cần](#4-setupdatabase--khi-nào-cần)
5. [Quy trình dọn dữ liệu test](#5-quy-trình-dọn-dữ-liệu-test)
6. [Quy trình rollback](#6-quy-trình-rollback)
7. [Checklist trước deploy](#7-checklist-trước-deploy)
8. [Checklist sau deploy](#8-checklist-sau-deploy)

---

## 1. Quy trình backup

### 1a. Backup code (Google Apps Script)

**Khi nào:** Trước mỗi lần sửa code hoặc deploy.

**Cách thực hiện:**
1. Mở Google Apps Script Editor từ Google Sheet V4.
2. Với mỗi file `.gs` và `.html`:
   - Click vào tên file.
   - Ctrl+A để chọn tất cả.
   - Ctrl+C để copy.
   - Paste vào file text với tên tương ứng.
3. Lưu vào thư mục: `backup_code_YYYYMMDD_HHMM/`.

**Hoặc dùng `clasp`** (Google Apps Script CLI) để pull toàn bộ về máy nếu đã cài đặt.

### 1b. Backup Google Sheet (database)

**Khi nào:** Trước mỗi lần deploy, trước cleanup, định kỳ hàng tuần.

**Cách thực hiện:**
1. Mở Google Sheet V4: ID `1sjD0Rm0ZTqiM7aI935bmZR5Mv6BcM6-oF92ibrzTLu4`.
2. Menu **File → Make a copy** (Tạo bản sao).
3. Đặt tên: `CuTri_V4_Backup_YYYYMMDD`.
4. Chọn thư mục lưu trữ backup riêng.
5. Bấm **Make a copy**.

**Kiểm tra backup:** Mở bản sao, xem sheet Petitions và Users có dữ liệu không.

---

## 2. Quy trình upload code

**Điều kiện:** Đã backup code và database.

### Bước 1 — Mở Script Editor
1. Vào Google Sheet V4.
2. Menu **Extensions → Apps Script**.
3. Script Editor mở ra.

### Bước 2 — Upload từng file
Với **mỗi file đã sửa**:
1. Click vào tên file trong danh sách bên trái.
2. Chọn tất cả nội dung (Ctrl+A).
3. Paste nội dung mới (Ctrl+V).
4. Lưu (Ctrl+S hoặc nút Save ☁).

> **Không xóa file nào.** Chỉ cập nhật nội dung.

### Bước 3 — Kiểm tra syntax
- Nếu có lỗi cú pháp, Script Editor sẽ hiển thị dấu ⚠️ đỏ.
- Sửa lỗi trước khi deploy.
- Thử chạy một hàm đơn giản (ví dụ `getAppConfig`) để kiểm tra không có runtime error.

### Thứ tự upload khi đổi nhiều file
Nên upload theo thứ tự phụ thuộc:
```
00_Config.gs → 01_Utils.gs → 02_DatabaseV4.gs → 03_AuthService.gs
→ 04_PublicApi.gs → 05_AdminApi.gs → 06_WorkflowV4.gs
→ 07_ReportService.gs → 08_BackupService.gs → 10_EmailService.gs
→ Code.gs → Admin.html → Dashboard.html → MobileForm.html
```

---

## 3. Quy trình deploy Web App

### Bước 1 — Deploy mới (sau khi upload code)
1. Trong Script Editor: **Deploy → Manage deployments**.
2. Bấm biểu tượng ✏ (Edit) bên cạnh deployment hiện có.
3. Tại "Version": chọn **New version**.
4. Thêm mô tả version (ví dụ: `2026-05-31 Fix import V4`).
5. Giữ nguyên cấu hình:
   - Execute as: **Me** (tài khoản Google của bạn)
   - Who has access: **Anyone** (hoặc theo yêu cầu)
6. Bấm **Deploy**.

### Bước 2 — Kiểm tra URL
- URL Web App không thay đổi khi deploy version mới.
- Chỉ thay đổi nếu tạo deployment hoàn toàn mới.
- Nếu tạo deployment mới: cập nhật `APP_CONFIG_V4.WEB_APP_URL` trong `00_Config.gs`.

### Bước 3 — Xóa cache trình duyệt
- Người dùng có thể cần Ctrl+F5 để tải lại giao diện mới.
- Đặc biệt quan trọng khi có thay đổi HTML/CSS/JS trong Admin.html.

---

## 4. setupDatabase — khi nào cần

### Khi CẦN chạy setupDatabase

| Tình huống | Hàm cần chạy |
|-----------|-------------|
| Thêm cột mới vào schema V3 | `runSetupDatabaseWrapper()` |
| Thêm sheet mới vào V4 | `runSetupDatabaseV4Wrapper()` |
| Deploy lần đầu tiên | `runSetupDatabaseV4Wrapper()` |
| Sheet bị xóa nhầm cần tạo lại | `runSetupDatabaseV4Wrapper()` |

### Khi KHÔNG cần chạy setupDatabase
- Code thay đổi logic nghiệp vụ nhưng không đổi schema.
- Chỉ sửa HTML/CSS/JS.
- Deploy version mới không có thay đổi database.

### Cách chạy
1. Mở Script Editor.
2. Chọn hàm `runSetupDatabaseV4Wrapper` từ dropdown.
3. Bấm **Run**.
4. Xem kết quả trong Execution Log.

> **An toàn:** `setupDatabase()` chỉ tạo sheet/cột còn thiếu. Không xóa dữ liệu cũ. Có thể chạy nhiều lần.

---

## 5. Quy trình dọn dữ liệu test

> ⚠️ **CẢNH BÁO: Không thể hoàn tác.** Phải backup trước.

### Khi nào dọn
- Trước khi đưa vào vận hành thật (production).
- Sau đợt test tích hợp kết thúc.
- **Không dọn khi đang có dữ liệu thật của người dân.**

### Quy trình bắt buộc

**Bước 1 — Backup**
```
File → Make a copy → CuTri_V4_Backup_PreCleanup_YYYYMMDD
```

**Bước 2 — Preview (không xóa thật)**
```
Script Editor → chọn hàm runPreviewCleanupDatabaseV4ForProductionWrapper → Run
```
Đọc kết quả trong Log: danh sách sheet và số dòng sẽ bị xóa.

**Bước 3 — Xác nhận kết quả preview**
Kiểm tra:
- Số hồ sơ sẽ xóa có đúng không?
- Không có dữ liệu thật trong danh sách sẽ xóa không?

**Bước 4 — Cleanup thật**
```
Script Editor → chọn hàm runCleanupDatabaseV4ForProductionWrapper → Run
```
Hàm này yêu cầu nhập cụm từ xác nhận đặc biệt trong code.

**Bước 5 — Kiểm tra sau cleanup**
- Mở Google Sheet → xem Petitions còn dòng nào không.
- Đăng nhập Admin → danh sách hồ sơ phải trống.
- Gửi 1 hồ sơ test mới từ MobileForm → kiểm tra hiển thị đúng.

### Nguyên tắc không xâm phạm
- ❌ Không xóa sheet (chỉ xóa dữ liệu từ dòng 2).
- ❌ Không xóa header (dòng 1).
- ❌ Không xóa Users, Units, Categories, Settings, SLA_Config, Status_Config.
- ✅ Chỉ xóa: Petitions, Petition_Routing_History, Petition_Updates, Petition_Attachments, Reports, Report_Assignments, System_Logs.

---

## 6. Quy trình rollback

### Rollback code (nếu deploy lỗi)
1. Vào **Deploy → Manage deployments**.
2. Bấm ✏ Edit.
3. Tại "Version": chọn **version trước đó** (không phải "New version").
4. Bấm **Deploy**.

> Các version cũ vẫn được lưu trong Apps Script. Có thể rollback về bất kỳ version nào.

### Rollback database (nếu xóa nhầm dữ liệu)
1. Mở bản sao backup đã tạo trước.
2. Copy toàn bộ nội dung sheet bị ảnh hưởng.
3. Paste vào sheet tương ứng trong database chính.

> Đây là lý do **backup trước mọi thao tác quan trọng** là bắt buộc.

### Rollback khi script có lỗi runtime
1. Kiểm tra **Executions log** trong Script Editor.
2. Tìm lỗi cụ thể (file + dòng).
3. Sửa lỗi trong code.
4. Upload lại file bị lỗi.
5. Deploy version mới.

---

## 7. Checklist trước deploy

```
□ Đã backup code toàn bộ 16 file
□ Đã backup Google Sheet V4 (Make a copy)
□ Đã kiểm tra syntax — không có lỗi đỏ trong Script Editor
□ Đã test local bằng cách chạy hàm getAppConfig() thành công
□ Đã review những gì thay đổi (diff so với bản cũ)
□ Đã xác nhận không có hardcode credential/password trong code
□ Đã xác nhận APP_CONFIG_V4.SPREADSHEET_ID đúng
□ Nếu thêm cột mới: đã cập nhật getDatabaseSchemas_() / getDatabaseSchemasV4_()
□ Nếu thêm cột mới: đã cập nhật database/schema.md
```

---

## 8. Checklist sau deploy

```
□ Mở Dashboard công khai → tải được, không báo lỗi
□ Mở MobileForm → form hiển thị đúng, có danh mục và đơn vị
□ Đăng nhập Admin → thành công, thấy danh sách hồ sơ
□ Mở tab Báo cáo → tải được module báo cáo
□ Mở tab Import → tải được init data
□ Gửi 1 hồ sơ test từ MobileForm → nhận mã tra cứu
□ Tra cứu mã trên Dashboard → thấy hồ sơ (sau khi qua B1)
□ Thực hiện 1 bước workflow → không có lỗi backend
□ Kiểm tra Execution log → không có exception mới
□ Thông báo cho người dùng về thay đổi nếu có thay đổi UI
```
