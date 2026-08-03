# Batch report — Verify bug MN (PILOT 2, STT 11→15)

- Chạy lúc: 2026-08-03 11:18 - 11:27 (+07:00)
- Tổng số tenant trong pilot 2: 5
- Đã chạy xong: 5/5

## Điều chỉnh so với vòng 1 (đã áp dụng trong vòng này)

1. **STT**: cột/field `stt` trong mọi output lấy đúng từ `INPUT-tenants.json` (11-15), không tự đánh số lại.
2. **Cách verify "Hiển thị edtech" đã đổi hoàn toàn**: KHÔNG còn navigate sang trang etest (`{sub}-etest.langson.edu.vn/admin/exams`) để đọc `<title>` cho claim này. Thay vào đó, chỉ đọc text menu bằng DOM (`querySelectorAll('*:not(script):not(style):not(noscript)')` + `textContent`, loại trừ `<script>`/`<style>` để tránh false-positive từ JS source code) ở 2 nơi: trang chủ (topbar/user dropdown) và `{BASE}/Admin` (sidebar) — không click mở/điều hướng bất kỳ mục nào. Tìm chuỗi "edtech" không phân biệt hoa/thường.

## Tóm tắt

| STT | Host (domain) | Tên trường | overallStatus | FIXED | STILL_BUG | UNCLEAR | File JSON |
|---|---|---|---|---|---|---|---|
| 11 | mntriphuong | Trường Mầm non Tri Phương | ALL_FIXED | 10 | 0 | 0 | `11-mntriphuong-20260803-111930.json` |
| 12 | mnquockhanh | Trường Mầm non Quốc Khánh | ALL_FIXED | 2 | 0 | 0 | `12-mnquockhanh-20260803-112220.json` |
| 13 | mnkhangchien | Mầm non Kháng Chiến | ALL_FIXED | 5 | 0 | 0 | `13-mnkhangchien-20260803-112406.json` |
| 14 | mntanminh | Trường Mầm non Tân Minh | PARTIALLY_FIXED | 5 | 1 | 0 | `14-mntanminh-20260803-112548.json` |
| 15 | mnbinhgia | Trường Mầm non Bình Gia | PARTIALLY_FIXED | 5 | 1 | 0 | `15-mnbinhgia-20260803-112727.json` |

**Tổng cộng 5/5 tenant đã chạy: 3 ALL_FIXED (mntriphuong, mnquockhanh, mnkhangchien), 2 PARTIALLY_FIXED (mntanminh, mnbinhgia — cả 2 do "Đơn vị" vẫn còn thiếu). Không có tenant nào STILL_HAS_BUGS (toàn bộ fail), UNCLEAR, hay UNVERIFIED.**

## Nhận xét theo loại lỗi (across 5 tenant)

- **"Hiển thị edtech" — kết quả ĐẢO NGƯỢC hoàn toàn so với vòng 1 nhờ đổi cách verify**: cả 5/5 tenant có claim này (11, 12, 13, 14, 15) đều **FIXED** theo cách verify menu-only mới. Quét toàn bộ DOM text (topbar/user dropdown ở trang chủ + sidebar admin ở `{BASE}/Admin`, loại trừ `<script>`/`<style>`) không thấy chuỗi "edtech"/"EdTech" xuất hiện ở bất kỳ mục menu nào trên cả 5 tenant. Ở vòng 1, cùng claim này 100% bị đánh giá STILL_BUG vì agent navigate sang trang etest riêng và đọc `<title>` = "Quản lý đề thi | EdTech" — đó là bug ở module etest, KHÔNG phải bug hiển thị "edtech" trong menu portal. Với phạm vi verify đúng theo yêu cầu người dùng (chỉ menu), claim "Hiển thị edtech" xem như đã fix trên toàn bộ 5 tenant pilot 2. Lưu ý: 1 lần quét sơ bộ ban đầu (không loại trừ `<script>`) ở tenant 11 từng cho false-positive vì nội dung JS source trong thẻ `<script>` chứa chuỗi liên quan (biến `mkey: 'ngan-hang-de-thi-va-cau-hoi'`) — sau khi loại trừ `<script>`/`<style>` thì không còn match, xác nhận đây là false-positive kỹ thuật, không phải menu thật hiển thị "edtech".
- **"Click chuyen-muc-nhan-su/doi-ngu-giao-vien lỗi 404"**: 3/3 tenant có claim này (11, 12, 13) đều FIXED — trang tải bình thường, breadcrumb đúng, empty-state hợp lệ "Chưa có hồ sơ nhân sự.".
- **Menu thiếu Quản lý tài khoản / Cộng đồng / Cấu hình hệ thống**: 100% FIXED trên toàn bộ tenant có claim này (13, 14, 15) — cả 3 mục top-level đều xuất hiện lại đầy đủ cùng submenu trong sidebar admin.
- **Menu thiếu chi tiết (8 mục cụ thể) — mntriphuong**: 100% FIXED — "Quản lí bài viết > Hỏi đáp", "Quản lí bài viết > Lịch làm việc", "Cộng đồng", "Cấu hình hệ thống", "Log", "Gói thuê dịch vụ", "Quy trình biên tập", "Quản lý đồng bộ" đều đã xuất hiện lại trong sidebar admin.
- **"Đơn vị"**: 2/2 tenant có claim "Đơn vị" (14 mntanminh, 15 mnbinhgia) đều xác nhận **vẫn còn thiếu** (không tìm thấy mục "Đơn vị" ở bất kỳ đâu trong sidebar admin) — tiếp tục pattern lặp lại đã ghi nhận từ vòng 1 (mndaovien, mn1010).

## Chi tiết 5 tenant

### 11. mntriphuong — Trường Mầm non Tri Phương
Cmt gốc: `missingMenuItems: ["Quản lí bài viết > Hỏi đáp", "Quản lí bài viết > Lịch làm việc", "Cộng đồng", "Cấu hình hệ thống", "Log", "Gói thuê dịch vụ", "Quy trình biên tập", "Quản lý đồng bộ"], extraMenuItems: ["Lịch sử hoạt động"]` + `Click chuyen-muc-nhan-su/doi-ngu-giao-vien lỗi 404` + `Hiển thị edtech`
- Cả 8 mục menu thiếu: FIXED (đều xuất hiện lại trong sidebar admin)
- Đội ngũ giáo viên 404: FIXED (empty-state hợp lệ)
- Hiển thị edtech: FIXED (không thấy trong menu trang chủ lẫn admin sidebar)
- overallStatus: **ALL_FIXED**

### 12. mnquockhanh — Trường Mầm non Quốc Khánh
Cmt gốc: `1. Hiển thị edtech` + `2. Click chuyen-muc-nhan-su/doi-ngu-giao-vien lỗi 404`
- Hiển thị edtech: FIXED
- Đội ngũ giáo viên 404: FIXED
- overallStatus: **ALL_FIXED**

### 13. mnkhangchien — Mầm non Kháng Chiến
Cmt gốc: `1. menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống` + `2. Click ... 404` + `3. Hiển thị edtech`
- Quản lý tài khoản: FIXED
- Cộng đồng: FIXED
- Cấu hình hệ thống: FIXED
- Đội ngũ giáo viên 404: FIXED
- Hiển thị edtech: FIXED
- overallStatus: **ALL_FIXED**

### 14. mntanminh — Trường Mầm non Tân Minh
Cmt gốc: `1. menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống, Đơn vị` + `2. Click ... 404` + `3. Hiển thị edtech`
- Quản lý tài khoản: FIXED
- Cộng đồng: FIXED
- Cấu hình hệ thống: FIXED
- Đơn vị: **STILL_BUG** (không có mục nào tên "Đơn vị" trong sidebar admin)
- Đội ngũ giáo viên 404: FIXED
- Hiển thị edtech: FIXED
- overallStatus: **PARTIALLY_FIXED**

### 15. mnbinhgia — Trường Mầm non Bình Gia
Cmt gốc: `1. menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống, Đơn vị` + `2. Click ... 404` + `3. Hiển thị edtech`
- Quản lý tài khoản: FIXED
- Cộng đồng: FIXED
- Cấu hình hệ thống: FIXED
- Đơn vị: **STILL_BUG**
- Đội ngũ giáo viên 404: FIXED
- Hiển thị edtech: FIXED
- overallStatus: **PARTIALLY_FIXED**

## Ghi chú kỹ thuật

- Kỹ thuật xóa site-data `auth.qchub.vn` trước mỗi tenant tiếp tục hoạt động tốt, không gặp lỗi HTTP 431 trong suốt 5 tenant.
- **Bài học quan trọng từ pilot 2**: khi quét DOM tìm chuỗi "edtech", PHẢI loại trừ `<script>`/`<style>` (dùng `querySelectorAll('*:not(script):not(style):not(noscript)')`) — nếu quét tất cả elements kể cả `<script>`, sẽ dính false-positive vì JS source code phía admin sidebar có thể chứa chuỗi liên quan đến tên module (đã gặp ở mntriphuong, không phải text hiển thị thật cho người dùng). Sau khi loại trừ đúng, kết quả sạch và nhất quán trên cả 5 tenant.
- Xác nhận lại: bug "Hiển thị edtech" ở vòng 1 (dựa trên trang etest) và claim "Hiển thị edtech" trong Cmt gốc có khả năng là 2 hiện tượng khác nhau — trang etest vẫn có thể còn hiển thị "EdTech" trong `<title>` (chưa re-verify ở vòng 2 vì không còn trong phạm vi claim này), nhưng menu portal chính (nơi claim gốc thực sự đề cập) đã sạch trên toàn bộ tenant đã kiểm tra ở cả vòng 1 và vòng 2.
