# Module Báo cáo V4
**Cổng thông tin điện tử tiếp nhận ý kiến phản ánh và kiến nghị của cử tri**
*Cập nhật: 2026-05-31*

---

## Mục lục

1. [Tổng quan module báo cáo](#1-tổng-quan-module-báo-cáo)
2. [4 tab báo cáo](#2-4-tab-báo-cáo)
3. [Tự lập báo cáo](#3-tự-lập-báo-cáo)
4. [Gửi và nhận báo cáo](#4-gửi-và-nhận-báo-cáo)
5. [Xem và tải báo cáo](#5-xem-và-tải-báo-cáo)
6. [Trạng thái báo cáo](#6-trạng-thái-báo-cáo)
7. [Lưu ý về AI](#7-lưu-ý-về-ai)

---

## 1. Tổng quan module báo cáo

Module báo cáo trong Admin cho phép cán bộ MTTQ/HĐND các cấp:
- Tự lập báo cáo từ dữ liệu hồ sơ hệ thống.
- Xem báo cáo đã nhận từ đơn vị khác.
- Gửi báo cáo đến đơn vị/cá nhân cụ thể.
- Tra cứu lại báo cáo đã lập hoặc đã nhận.
- Tải về dạng Word hoặc Excel.
- Copy nội dung để dán vào AI bên ngoài hệ thống.

**Vị trí trong Admin:** Sidebar → tab "📝 Báo cáo"

**Backend:** `07_ReportService.gs` (~2.599 dòng)  
**Hàm init:** `getStandardReportModuleInitData(sessionToken)`

---

## 2. 4 tab báo cáo

### Tab 1: 📥 Báo cáo đến
- Hiển thị các báo cáo từ đơn vị khác gửi đến đơn vị/tài khoản hiện tại.
- Chưa hoàn thành sẽ hiển thị ở đây; đã hoàn thành chuyển sang Tra cứu.
- **Chữ đậm** = chưa đọc.
- Bấm **Xem** → mở nội dung, tự đánh dấu đã đọc.
- Bấm **Hoàn thành** → ẩn khỏi danh sách này.
- Badge số đỏ hiển thị khi có báo cáo chưa đọc.

### Tab 2: ✏️ Tự lập báo cáo
- Lập báo cáo từ dữ liệu hồ sơ đang có trong hệ thống.
- Xem chi tiết tại mục 3.

### Tab 3: 📤 Báo cáo đi
- Danh sách báo cáo đơn vị đã gửi đi (bao gồm đã thu hồi).

### Tab 4: 🔍 Tra cứu báo cáo
- Tra cứu toàn bộ báo cáo liên quan đến đơn vị: báo cáo mình lập, báo cáo đã nhận, báo cáo đã gửi.
- Hỗ trợ filter theo trạng thái và thời gian.

---

## 3. Tự lập báo cáo

### Các tham số đầu vào

| Tham số | Mô tả |
|---------|-------|
| **Tên báo cáo** | Tiêu đề tùy chỉnh |
| **Đơn vị báo cáo** | Mặc định là đơn vị hiện tại; ADMIN_SUPER có thể chọn đơn vị khác |
| **Mẫu báo cáo** | Xem bảng mẫu bên dưới |
| **Từ ngày / đến ngày** | Kỳ báo cáo |
| **Lĩnh vực** | Lọc theo lĩnh vực (tùy chọn) |
| **Cấp giải quyết** | Tất cả / Cấp tỉnh / Cấp xã/phường |
| **Nguồn hồ sơ** | Tất cả / Công dân gửi / TXCT / Cơ quan chuyển đến / Chuyên đề / Khác |

### 4 mẫu báo cáo

| Mã mẫu | Tên mẫu | Dùng cho | Hàm tạo nội dung |
|--------|---------|---------|-----------------|
| `MTTQ_XA` | Báo cáo MTTQ xã/phường | MTTQ xã/phường gửi lên MTTQ tỉnh | `generateReportFromTemplate` → section framework (`getSectionsByTemplate_`) |
| `MTTQ_TINH` | Báo cáo tổng hợp MTTQ tỉnh | MTTQ tỉnh lập tổng hợp | `buildMttqTinhOutlineContent_` |
| `HDND_XA` | Báo cáo HĐND xã/phường | HĐND xã/phường gửi lên HĐND tỉnh | `buildHdndXaReportContent_` |
| `HDND_TINH` | Báo cáo tổng hợp HĐND tỉnh | HĐND tỉnh lập tổng hợp | `buildHdndTinhReportContent_` |
| *(trống)* | Báo cáo chung | Tất cả đơn vị, format tự do | `buildReportContentFromSections_` |

Mỗi mẫu tạo báo cáo có cấu trúc 9 mục đề cương theo thứ tự: Tổng quan → Phân tích → Kết quả → Tồn đọng → Khó khăn → Nguyên nhân → Kiến nghị → Phụ lục → Tổng kết.

### Quy trình tự lập báo cáo

```
Điền tham số
    │
    ▼
Bấm "Tạo dự thảo từ dữ liệu hồ sơ"
    │
    ▼  (gọi generateStandardOutlineReport)
Hệ thống tạo nội dung văn bản dựa trên dữ liệu hồ sơ thật
    │
    ▼
Cán bộ chỉnh sửa trong khung "Chỉnh sửa" (textarea)
    │
    ├─► Bấm "👁 Xem trước" → render markdown thành HTML
    ├─► Bấm "🔍 Xem đầy đủ" → mở modal A4
    ├─► Bấm "Lưu nháp" → lưu status = DRAFT
    ├─► Bấm "✅ Hoàn tất (nội bộ)" → status = COMPLETED
    └─► Bấm "Gửi báo cáo" → mở modal chọn người nhận → status = SENT
```

### Phụ lục danh sách hồ sơ
- Sau khi tạo báo cáo, hệ thống tự động tính phụ lục.
- Hiển thị thanh "📎 X hồ sơ phụ lục" nếu có phụ lục.
- Bấm để xem bảng danh sách hồ sơ theo nhóm.
- Có thể tải phụ lục riêng dạng Excel.

---

## 4. Gửi và nhận báo cáo

### Gửi báo cáo
**Hàm:** `sendCompletedReport(sessionToken, payload)`

Điều kiện:
- Báo cáo phải ở trạng thái `COMPLETED` (hoặc `DRAFT`).
- Chọn người nhận: đơn vị hoặc cá nhân cụ thể.

Sau khi gửi:
- Báo cáo chuyển sang status = `SENT`.
- Người nhận thấy badge thông báo trong tab "Báo cáo đến".

### Thu hồi báo cáo
**Hàm:** `revokeSentReport(sessionToken, reportId)` (trong 05_AdminApi.gs)

- Chỉ thu hồi được báo cáo do đơn vị mình gửi.
- Status → `REVOKED`.
- Vẫn tra cứu được ở tab Tra cứu.

### Xóa mềm báo cáo
**Hàm:** `softDeleteReport(sessionToken, reportId)` (trong 05_AdminApi.gs)

- Chỉ xóa báo cáo DRAFT/COMPLETED của đơn vị mình.
- Status → `DELETED`.
- Không hiển thị ở các tab, vẫn còn trong database.

### Dọn rác báo cáo DELETED
Báo cáo DELETED ≥ 90 ngày, không có assignment/recipient:
- Preview: `previewCleanupReportTrashV4(90)` qua RunWrappers
- Cleanup: `cleanupReportTrashV4(90, 'XAC_NHAN_XOA_RAC_BAO_CAO_V4')` qua RunWrappers

---

## 5. Xem và tải báo cáo

### Xem báo cáo

| Chế độ xem | Mô tả |
|-----------|-------|
| **Chỉnh sửa** | Textarea raw markdown |
| **Xem trước** | Render markdown thành HTML trong cùng trang |
| **Xem đầy đủ (A4)** | Modal A4 với định dạng đẹp hơn |

### Tải báo cáo
- **Tải Word (.docx):** Tạo file DOCX phía client bằng thư viện docx.js, định dạng văn bản đẹp.
- **Tải Excel (.xlsx):** Xuất dữ liệu phụ lục dạng bảng bằng SheetJS.

### Copy dữ liệu

| Nút | Nội dung copy |
|-----|--------------|
| **📋 Copy toàn bộ** | Nội dung báo cáo + phụ lục dạng text |
| **📄 Nội dung báo cáo** | Chỉ phần văn bản chính |
| **📊 Copy phụ lục (TSV)** | Dữ liệu phụ lục dạng tab-separated (dán vào Excel) |
| **🤖 Copy Prompt AI** | Nội dung báo cáo + hướng dẫn prompt để dán vào ChatGPT/AI bên ngoài |

> **Lưu ý:** Nút "Copy Prompt AI" chỉ copy dữ liệu ra clipboard để người dùng tự dán vào AI bên ngoài. Hệ thống **không tích hợp AI trực tiếp**.

---

## 6. Trạng thái báo cáo

| Mã | Tên | Ý nghĩa | Hiển thị ở tab |
|----|-----|---------|----------------|
| `DRAFT` | Bản nháp | Đang soạn thảo, chưa hoàn thành | Tự lập |
| `COMPLETED` | Hoàn tất nội bộ | Đã hoàn thành, chưa gửi cho ai | Tự lập |
| `SUBMITTED` | Đã nộp (theo phân công) | Nộp báo cáo theo giao việc (Report_Assignments) | Tự lập / Tra cứu |
| `SENT` | Đã gửi | Đã gửi đến đơn vị/cá nhân | Báo cáo đi + Báo cáo đến (bên nhận) |
| `APPROVED` | Đã duyệt | Báo cáo được duyệt bởi cấp tỉnh | Tra cứu |
| `REVOKED` | Đã thu hồi | Đã thu hồi sau khi gửi | Báo cáo đi (vẫn hiện) + Tra cứu |
| `DELETED` | Đã xóa mềm | Xóa mềm | Tra cứu (ẩn mặc định) |

---

## 7. Lưu ý về AI

**Hệ thống KHÔNG tích hợp AI trực tiếp.** Tính năng "AI" trong module báo cáo chỉ là hỗ trợ copy:

- Nội dung báo cáo được tạo **hoàn toàn từ dữ liệu hồ sơ thật** trong Google Sheets.
- Không có API call đến ChatGPT, Claude, hay bất kỳ AI nào.
- Nút "Copy Prompt AI" chỉ copy văn bản ra clipboard.
- Cán bộ có thể tự dán vào AI bên ngoài (ChatGPT, Claude...) để cải thiện văn phong nếu muốn.

**Dữ liệu báo cáo:** Hệ thống đọc trực tiếp từ sheet `Petitions` trong V4 Spreadsheet, lọc theo kỳ báo cáo và đơn vị, rồi tạo văn bản theo cấu trúc mẫu báo cáo được cài đặt sẵn.
