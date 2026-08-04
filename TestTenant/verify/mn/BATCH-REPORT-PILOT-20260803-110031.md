# Batch report — Verify bug MN (PILOT 10 tenant đầu)

- Chạy lúc: 2026-08-03 10:44 - 11:00 (+07:00)
- Tổng số tenant trong pilot: 10
- Đã chạy xong: 10/10

## Tóm tắt

| STT | Host (domain) | Tên trường | overallStatus | FIXED | STILL_BUG | UNCLEAR | File JSON |
|---|---|---|---|---|---|---|---|
| 1 | mndaovien | Trường MN Đào Viên | PARTIALLY_FIXED | 3 | 2 | 0 | `1-mndaovien-20260803-104439.json` |
| 2 | mn1010 | Trường Mầm non 10-10 Thất Khê | PARTIALLY_FIXED | 3 | 2 | 0 | `2-mn1010-20260803-104812.json` |
| 3 | mnhoahong | Trường Mầm non Hoa Hồng | PARTIALLY_FIXED | 1 | 1 | 0 | `3-mnhoahong-20260803-104934.json` |
| 4 | mnchilangtk | Trường Mầm non Chi Lăng | PARTIALLY_FIXED | 1 | 1 | 0 | `4-mnchilangtk-20260803-105050.json` |
| 5 | mndaidong | Trường Mầm non Đại Đồng | PARTIALLY_FIXED | 1 | 1 | 0 | `5-mndaidong-20260803-105208.json` |
| 6 | mndoanket | Trường Mầm non Đoàn Kết | PARTIALLY_FIXED | 2 | 1 | 1 | `6-mndoanket-20260803-105353.json` |
| 7 | mntantien | Mầm non Tân Tiến | PARTIALLY_FIXED | 1 | 1 | 0 | `7-mntantien-20260803-105528.json` |
| 8 | mnkimdong | Mầm Non Kim Đồng | PARTIALLY_FIXED | 1 | 1 | 0 | `8-mnkimdong-20260803-105649.json` |
| 9 | mnhungson | Trường Mầm non Hùng Sơn | PARTIALLY_FIXED | 2 | 1 | 0 | `9-mnhungson-20260803-105827.json` |
| 10 | mndetham | Trường Mầm non Đề Thám | PARTIALLY_FIXED | 2 | 1 | 0 | `10-mndetham-20260803-110007.json` |

**Tổng cộng 10/10 tenant: PARTIALLY_FIXED. Không có tenant nào ALL_FIXED, STILL_HAS_BUGS (toàn bộ đều fail), UNCLEAR, hay UNVERIFIED.**

## Nhận xét theo loại lỗi (across 10 tenant)

- **Menu thiếu (Quản lý tài khoản / Cộng đồng / Cấu hình hệ thống / danh sách 22-23 mục chi tiết)**: 100% FIXED trên cả 10 tenant có claim này (9/10 tenant có claim menu). Toàn bộ mục được liệt kê trong Cmt đều đã xuất hiện lại trong sidebar admin.
- **"Đơn vị"**: chỉ 2 tenant đầu (mndaovien, mn1010) có claim "Đơn vị" trong danh sách thiếu — cả 2 đều xác nhận **vẫn còn thiếu** (không tìm thấy mục "Đơn vị" ở bất kỳ đâu trong sidebar admin). Đây là pattern lặp lại cần lưu ý khi chạy batch lớn hơn (dự kiến sẽ gặp lại ở nhiều tenant khác có cùng claim "Đơn vị").
- **"Hiển thị edtech"**: 100% STILL_BUG trên cả 8 tenant có claim này. Trang chủ luôn sạch (không thấy "EdTech" trong `<title>`), nhưng trang etest (`{sub}-etest.langson.edu.vn/admin/exams`) LUÔN có title `"Quản lý đề thi | EdTech"` — bug này chưa được fix ở bất kỳ tenant nào trong 10 tenant pilot.
- **"Đội ngũ giáo viên 404"**: 2/2 tenant có claim này (mnhungson, mndetham) đều đã FIXED — trang tải bình thường với empty state "Chưa có hồ sơ nhân sự."
- **"sai site-title"**: 1 tenant có claim này (mndoanket) — kết quả UNCLEAR/định tính: HTML `<title>` trang chủ bị thiếu chữ cuối ("Trường Mầm non Đoàn" thay vì "Trường Mầm non Đoàn Kết"), nhưng heading footer, logo alt-text, copyright text đều đúng đầy đủ tên trường. Cần người dùng xem lại để xác nhận đây có phải đúng bug gốc hay không.

## Chi tiết 10 tenant

### 1. mndaovien — Trường MN Đào Viên
Cmt gốc: `menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống, Đơn vị, edtech`
- Quản lý tài khoản: FIXED
- Cộng đồng: FIXED
- Cấu hình hệ thống: FIXED
- Đơn vị: **STILL_BUG** (không có mục nào tên "Đơn vị" trong sidebar admin)
- edtech: **STILL_BUG** (etest title = "Quản lý đề thi | EdTech")

### 2. mn1010 — Trường Mầm non 10-10 Thất Khê
Cmt gốc: `menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống, Đơn vị, edtech`
- Quản lý tài khoản: FIXED
- Cộng đồng: FIXED
- Cấu hình hệ thống: FIXED
- Đơn vị: **STILL_BUG**
- edtech: **STILL_BUG**

### 3. mnhoahong — Trường Mầm non Hoa Hồng
Cmt gốc: `menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống` + `Hiển thị edtech`
- Menu (3 mục): FIXED
- edtech: **STILL_BUG**

### 4. mnchilangtk — Trường Mầm non Chi Lăng
Cmt gốc: `menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống` + `Hiển thị edtech`
- Menu (3 mục): FIXED
- edtech: **STILL_BUG**

### 5. mndaidong — Trường Mầm non Đại Đồng
Cmt gốc: `menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống` + `Hiển thị edtech`
- Menu (3 mục): FIXED
- edtech: **STILL_BUG**

### 6. mndoanket — Trường Mầm non Đoàn Kết
Cmt gốc: `sai site-title` + `Hiển thị edtech` + `Menu thiếu người dùng, Hỏi đáp, Lịch làm việc, Cộng đồng, Quản lý bình luận, Tin thư, Thông tin cơ quan, Danh sách trang, Cấu hình menu, Danh mục (nhóm), Chuyên mục, Từ khóa, Tác giả - Nguồn, Người ký, Lĩnh vực, Cơ quan ban hành, Loại văn bản, Loại đề tài, Lĩnh vực nghiên cứu, Gói thuê dịch vụ (nhóm), Quản lý dung lượng tệp tin, Quy trình biên tập, Quản lý đồng bộ`
- sai site-title: **UNCLEAR** — `<title>` trang chủ = "Trường Mầm non Đoàn" (thiếu "Kết"); nhưng footer heading/logo/copyright đều đúng đầy đủ "Trường Mầm non Đoàn Kết". Cần người dùng xác nhận ý định gốc của claim.
- edtech: **STILL_BUG**
- Menu (23 mục): FIXED (tất cả đã xuất hiện)

### 7. mntantien — Mầm non Tân Tiến
Cmt gốc: `Hiển thị edtech` + `Menu thiếu: Người dùng, Hỏi đáp, Lịch làm việc, Cộng đồng (nhóm), Quản lý bình luận, Tin thư, Thông tin cơ quan, Cấu hình giao diện, Danh sách trang, Cấu hình menu, Danh mục (nhóm), Chuyên mục, Từ khóa, Tác giả - Nguồn, Người ký, Lĩnh vực, Cơ quan ban hành, Loại văn bản, Loại đề tài, Lĩnh vực nghiên cứu, Gói thuê dịch vụ (nhóm), Quản lý dung lượng tệp tin, Quy trình biên tập, Quản lý đồng bộ`
- edtech: **STILL_BUG**
- Menu (23 mục): FIXED

### 8. mnkimdong — Mầm Non Kim Đồng
Cmt gốc: `Hiển thị edtech` + Menu thiếu (23 mục, giống mntantien)
- edtech: **STILL_BUG**
- Menu (23 mục): FIXED

### 9. mnhungson — Trường Mầm non Hùng Sơn
Cmt gốc: `Hiển thị edtech` + `Menu thiếu` (22 mục) + `Đội ngũ giáo viên 404`
- edtech: **STILL_BUG**
- Menu (22 mục): FIXED
- Đội ngũ giáo viên 404: FIXED (trang tải bình thường, empty state)

### 10. mndetham — Trường Mầm non Đề Thám
Cmt gốc: `Hiển thị edtech` + `Menu thiếu` (22 mục) + `Đội ngũ giáo viên 404`
- edtech: **STILL_BUG**
- Menu (22 mục): FIXED
- Đội ngũ giáo viên 404: FIXED

## Ghi chú kỹ thuật (để tham khảo khi chạy full batch)

- Xác nhận kỹ thuật xóa site-data `auth.qchub.vn` trước mỗi tenant hoạt động tốt, không gặp lỗi HTTP 431 trong suốt 10 tenant.
- Phát hiện: DOM sidebar admin chứa toàn bộ menu items (kể cả nhóm đang thu gọn/accordion) — dùng `document.querySelector('aside nav').querySelectorAll('a')` + `textContent` (không phải `innerText`, vì innerText bị ảnh hưởng bởi CSS display/visibility) để lấy đầy đủ danh sách menu mà KHÔNG cần click mở từng nhóm — giúp verify nhanh và chính xác hơn nhiều so với việc click từng dropdown.
- Bug "Hiển thị edtech" luôn chỉ xuất hiện ở trang etest (`{sub}-etest.langson.edu.vn/admin/exams`, title = "Quản lý đề thi | EdTech"), KHÔNG xuất hiện ở trang chủ portal chính trên toàn bộ 10 tenant đã kiểm tra — có vẻ là lỗi hệ thống chung ở etest module, chưa được fix trên phạm vi rộng.
