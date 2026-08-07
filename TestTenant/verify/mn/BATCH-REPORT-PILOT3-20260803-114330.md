# Batch report — Verify bug MN (PILOT 3, STT 11→15)

- Chạy lúc: 2026-08-03 11:36 - 11:43 (+07:00)
- Tổng số tenant trong pilot 3: 5
- Đã chạy xong: 5/5

## Điều chỉnh so với 2 vòng trước (đã áp dụng trong vòng này)

1. **Tên file JSON**: đúng convention `{stt}-{domain}-{yyyyMMdd-HHmmss}.json`, STT lấy từ field `stt` gốc trong `INPUT-tenants.json`.
2. **Cách hiểu claim "Hiển thị edtech" đã đổi HOÀN TOÀN LẦN THỨ 3, và đây là cách hiểu đúng cuối cùng**:
   - Vòng 1: check bằng cách vào thẳng trang etest, đọc `<title>` — SAI theo phản hồi người dùng (không cần vào link).
   - Vòng 2: quét toàn bộ DOM tìm chuỗi "edtech" trong menu — không thấy chuỗi này ở đâu (vì menu hiển thị tiếng Việt "Ngân hàng đề thi & câu hỏi", không có ký tự Latin "edtech") nên kết luận SAI là tất cả FIXED.
   - Vòng 3 (giữa chừng): thử đọc LABEL của nhóm menu "Ngân hàng đề thi & câu hỏi" xem có lẫn chữ "edtech" hay không — cũng SAI, và đã được người dùng chặn sửa ngay giữa lúc đang chạy tenant 15.
   - **Cách hiểu ĐÚNG (áp dụng cho toàn bộ 5 tenant trong report này)**: theme Mầm non (MN) KHÔNG được phép hiển thị nhóm menu thi cử "Ngân hàng đề thi & câu hỏi" (gồm 2 mục con "Ngân hàng đề thi", "Ngân hàng câu hỏi") trong sidebar admin — đây là tính năng edtech/etest chỉ dành cho cấp TH/THCS/THPT. **CHÍNH SỰ TỒN TẠI** của nhóm menu này trên 1 tenant Mầm non (bất kể label viết đúng tiếng Việt hay không) đã LÀ bug. Verify: đọc toàn bộ text sidebar admin `{BASE}/Admin` qua DOM (`querySelectorAll('nav a')`), tìm xem "Ngân hàng đề thi & câu hỏi" / "Ngân hàng đề thi" / "Ngân hàng câu hỏi" có xuất hiện ở đâu không. **Có xuất hiện → STILL_BUG. Không xuất hiện → FIXED.** Không click vào các mục này để điều hướng, chỉ đọc label trong sidebar.

## Tóm tắt

| STT | Host (domain) | Tên trường | overallStatus | FIXED | STILL_BUG | UNCLEAR | File JSON |
|---|---|---|---|---|---|---|---|
| 11 | mntriphuong | Trường Mầm non Tri Phương | PARTIALLY_FIXED | 9 | 1 | 0 | `11-mntriphuong-20260803-113820.json` |
| 12 | mnquockhanh | Trường Mầm non Quốc Khánh | PARTIALLY_FIXED | 1 | 1 | 0 | `12-mnquockhanh-20260803-114000.json` |
| 13 | mnkhangchien | Mầm non Kháng Chiến | PARTIALLY_FIXED | 4 | 1 | 0 | `13-mnkhangchien-20260803-114100.json` |
| 14 | mntanminh | Trường Mầm non Tân Minh | PARTIALLY_FIXED | 4 | 2 | 0 | `14-mntanminh-20260803-114200.json` |
| 15 | mnbinhgia | Trường Mầm non Bình Gia | PARTIALLY_FIXED | 4 | 2 | 0 | `15-mnbinhgia-20260803-114300.json` |

**Tổng cộng 5/5 tenant đã chạy: TẤT CẢ 5/5 đều PARTIALLY_FIXED (không có ALL_FIXED nào lần này, vì claim "Hiển thị edtech" thực chất STILL_BUG trên toàn bộ 5 tenant sau khi hiểu đúng ý nghĩa claim). Không có tenant nào STILL_HAS_BUGS (toàn bộ fail), UNCLEAR, hay UNVERIFIED.**

## Nhận xét theo loại lỗi (across 5 tenant)

- **"Hiển thị edtech" — kết quả ĐẢO NGƯỢC LẦN NỮA (lần thứ 3) so với vòng 2, và đây là kết luận đúng cuối cùng**: cả 5/5 tenant (11, 12, 13, 14, 15) đều **STILL_BUG**. Nhóm menu cha top-level **"Ngân hàng đề thi & câu hỏi"** (gồm 2 mục con "Ngân hàng đề thi" và "Ngân hàng câu hỏi") xuất hiện ĐẦY ĐỦ trong sidebar admin `{BASE}/Admin` trên cả 5 tenant, với label hoàn toàn đúng tiếng Việt (không lẫn chữ "edtech" nào). Tuy nhiên, theo xác nhận của người dùng, ĐÂY MỚI CHÍNH LÀ BUG: tính năng thi cử/ngân hàng đề thi (module "edtech"/etest) chỉ nên áp dụng cho cấp TH/THCS/THPT, KHÔNG áp dụng cho Mầm non — nên sự tồn tại của cả nhóm menu này trên portal Mầm non đã là lỗi, bất kể label hiển thị đúng tiếng Việt hay có lẫn chữ "edtech" hay không. Label thật đọc được trên cả 5 tenant (giống hệt nhau):
  - Nhóm cha: **"Ngân hàng đề thi & câu hỏi"**
  - Mục con 1: **"Ngân hàng đề thi"** (href `/Admin/ThirdParty/Launch/ngan-hang-de-thi`)
  - Mục con 2: **"Ngân hàng câu hỏi"**
- **"Click chuyen-muc-nhan-su/doi-ngu-giao-vien lỗi 404"**: 5/5 tenant có claim này (11, 12, 13, 14, 15) đều FIXED — trang tải bình thường, breadcrumb đúng, empty-state hợp lệ "Chưa có hồ sơ nhân sự.".
- **Menu thiếu Quản lý tài khoản / Cộng đồng / Cấu hình hệ thống**: 100% FIXED trên toàn bộ tenant có claim này (11, 13, 14, 15) — cả 3 mục top-level đều xuất hiện lại đầy đủ cùng submenu trong sidebar admin.
- **Menu thiếu chi tiết (8 mục cụ thể) — mntriphuong (STT 11)**: 100% FIXED — "Quản lí bài viết > Hỏi đáp", "Quản lí bài viết > Lịch làm việc", "Cộng đồng", "Cấu hình hệ thống", "Log", "Gói thuê dịch vụ", "Quy trình biên tập", "Quản lý đồng bộ" đều đã xuất hiện lại trong sidebar admin.
- **"Đơn vị"**: 2/2 tenant có claim "Đơn vị" (14 mntanminh, 15 mnbinhgia) đều xác nhận **vẫn còn thiếu** (không tìm thấy mục "Đơn vị" ở bất kỳ đâu trong sidebar admin) — pattern lặp lại nhất quán qua cả 3 vòng chạy.

## Chi tiết 5 tenant

### 11. mntriphuong — Trường Mầm non Tri Phương
Cmt gốc: `missingMenuItems: [8 mục]` + `Click chuyen-muc-nhan-su/doi-ngu-giao-vien lỗi 404` + `Hiển thị edtech`
- Cả 8 mục menu thiếu: FIXED (đều xuất hiện lại trong sidebar admin)
- Đội ngũ giáo viên 404: FIXED (empty-state hợp lệ)
- Hiển thị edtech: **STILL_BUG** — nhóm "Ngân hàng đề thi & câu hỏi" (con: "Ngân hàng đề thi", "Ngân hàng câu hỏi") vẫn hiển thị top-level trong sidebar admin
- overallStatus: **PARTIALLY_FIXED**

### 12. mnquockhanh — Trường Mầm non Quốc Khánh
Cmt gốc: `1. Hiển thị edtech` + `2. Click chuyen-muc-nhan-su/doi-ngu-giao-vien lỗi 404`
- Hiển thị edtech: **STILL_BUG** — nhóm "Ngân hàng đề thi & câu hỏi" vẫn hiển thị
- Đội ngũ giáo viên 404: FIXED
- overallStatus: **PARTIALLY_FIXED**

### 13. mnkhangchien — Mầm non Kháng Chiến
Cmt gốc: `1. menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống` + `2. Click ... 404` + `3. Hiển thị edtech`
- Quản lý tài khoản: FIXED
- Cộng đồng: FIXED
- Cấu hình hệ thống: FIXED
- Đội ngũ giáo viên 404: FIXED
- Hiển thị edtech: **STILL_BUG** — nhóm "Ngân hàng đề thi & câu hỏi" vẫn hiển thị
- overallStatus: **PARTIALLY_FIXED**

### 14. mntanminh — Trường Mầm non Tân Minh
Cmt gốc: `1. menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống, Đơn vị` + `2. Click ... 404` + `3. Hiển thị edtech`
- Quản lý tài khoản: FIXED
- Cộng đồng: FIXED
- Cấu hình hệ thống: FIXED
- Đơn vị: **STILL_BUG** (không có mục nào tên "Đơn vị" trong sidebar admin)
- Đội ngũ giáo viên 404: FIXED
- Hiển thị edtech: **STILL_BUG** — nhóm "Ngân hàng đề thi & câu hỏi" vẫn hiển thị
- overallStatus: **PARTIALLY_FIXED**

### 15. mnbinhgia — Trường Mầm non Bình Gia
Cmt gốc: `1. menu thiếu Quản lý tài khoản, Cộng đồng, Cấu hình hệ thống, Đơn vị` + `2. Click ... 404` + `3. Hiển thị edtech`
- Quản lý tài khoản: FIXED
- Cộng đồng: FIXED
- Cấu hình hệ thống: FIXED
- Đơn vị: **STILL_BUG**
- Đội ngũ giáo viên 404: FIXED
- Hiển thị edtech: **STILL_BUG** — nhóm "Ngân hàng đề thi & câu hỏi" vẫn hiển thị
- overallStatus: **PARTIALLY_FIXED**

## Ghi chú kỹ thuật

- Kỹ thuật xóa site-data `auth.qchub.vn` trước mỗi tenant tiếp tục hoạt động tốt (đa số lần kiểm tra "No usage data" — session SSO của quantri dường như được duy trì qua cookie ở domain portal `*.langson.edu.vn` từ các lần chạy trước, không phải qua `auth.qchub.vn`, nên không gặp lỗi HTTP 431 và cũng không cần login lại thủ công qua form SSO trong pilot 3 — mỗi lần `goto {BASE}/Admin` đều vào thẳng được trang quản trị mà không bị redirect ra trang login).
- **Bài học quan trọng nhất từ pilot 3**: đã mất 2 lần hiểu sai cách verify "Hiển thị edtech" trước khi hiểu đúng — bài học là claim ngắn gọn trong Cmt gốc ("Hiển thị edtech") không có nghĩa "chữ edtech xuất hiện trong text menu", mà có nghĩa "tính năng/module edtech (ngân hàng đề thi & câu hỏi) không nên xuất hiện trên theme Mầm non". Khi verify các claim mơ hồ tương tự ở các batch sau (STT 16 trở đi, đặc biệt các site chỉ ghi "hiển thị edtech" không kèm chi tiết), cần áp dụng đúng tiêu chí: sự tồn tại của nhóm menu "Ngân hàng đề thi & câu hỏi" / "Ngân hàng đề thi" / "Ngân hàng câu hỏi" trong sidebar admin = STILL_BUG, không tồn tại = FIXED.
- 3 file JSON cũ của vòng 2 (`11-mntriphuong-20260803-111930.json`, `12-mnquockhanh-20260803-112220.json`, `13-mnkhangchien-20260803-112406.json`, `14-mntanminh-20260803-112548.json`, `15-mnbinhgia-20260803-112727.json`) vẫn còn lưu trong thư mục — đã LỖI THỜI (kết luận "Hiển thị edtech" = FIXED sai), người dùng nên tham chiếu bộ file mới trong report này (`*-113820`, `*-114000`, `*-114100`, `*-114200`, `*-114300`) làm kết quả chính thức.
