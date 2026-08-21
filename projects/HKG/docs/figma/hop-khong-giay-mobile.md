# Snapshot Figma — Họp không giấy

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://api.figma.com/v1/files/WtuE9ORJoVtuDoteTgj8pW`
- **Commit:** `14466f2` (nhánh `main`)
- **Thời điểm:** 2026-08-20T08:28:13.328Z
- **Tài khoản:** fig***

| | |
|---|---|
| **File** | Họp không giấy |
| **File key** | `WtuE9ORJoVtuDoteTgj8pW` |
| **Version** | `2389724687963318694` |
| **Sửa lần cuối trên Figma** | 2026-08-20T07:49:14Z |
| **Số trang** | 2 |
| **Số màn (frame gốc)** | 43 |
| **Số chuỗi văn bản** | 854 |

> File này **sinh ra bằng script, không sửa tay** — sửa tay sẽ mất ở lượt kéo sau.
> Sinh lại: `node shared/figma/keo-design.js --file=WtuE9ORJoVtuDoteTgj8pW --out=projects/HKG/docs/figma`
>
> Đây là **bản chụp tại một thời điểm**, không phải design đang sống. Trước khi viết TC theo nó,
> đối chiếu `Sửa lần cuối trên Figma` với thực tế; lệch thì kéo lại rồi `git diff` xem đổi gì.

---

## Trang — Design system 

### Html

`node-id=4-2` · FRAME · 801 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=4-2)

**Văn bản** (278):

- DESIGN SYSTEM
- Phần mềm họp không giấy
- Bản quy chuẩn thiết kế cho ứng dụng mobile họp không giấy — phong cách ⏎ Modern / Minimalist / Clean. Tối ưu cho phòng ban, tổ chức cần quản lý cuộc họp, ⏎ tài liệu và biểu quyết không giấy tờ.
- Modern
- Minimalist
- Clean
- Bảng màu
- Tông màu trung tính mát (cool-neutral) kết hợp xanh dương thương hiệu (tin cậy, ⏎ chuyên nghiệp) và xanh lá-ngọc phụ trợ (biểu tượng không giấy / bền vững). Tất cả ⏎ cặp màu chữ trên nền đều đạt WCAG AA.
- NEUTRAL & NỀN / CHỮ
- Background
- color-bg-canvas · #FAFBFC
- Surface
- color-bg-surface · #FFFFFF
- Surface Subtle
- color-bg-subtle · #F3F4F7
- Border
- color-border-default · #D7DBE3
- Border Strong
- color-border-strong · #B7BCC8
- Text Secondary
- color-text-secondary · #3D4457
- Text Disabled
- color-text-disabled · #B7BCC8
- Text Primary
- color-text-primary · #14171F
- Text Caption
- color-text-caption · #757575
- PRIMARY — XANH DƯƠNG THƯƠNG HIỆU
- Primary 700 (Hover)
- color-primary-700 · #2557C7
- Primary 600 (Base)
- color-primary-600 · #2F6FED
- Primary 500
- color-primary-500 · #5A8FF2
- Primary 100 (Tint)
- color-primary-100 · #E9F0FE
- SECONDARY — XANH NGỌC
- Secondary 800 (Hover)
- color-secondary-800 · #0A5F44
- Secondary 700 (Base)
- color-secondary-700 · #0E8563
- Secondary 600 (Icon)
- color-secondary-600 · #14B88A
- Secondary 100 (Tint)
- color-secondary-100 · #E4F9F2
- TRẠNG THÁI (STATUS)
- Success
- color-success-700 · #0C7C4F
- Warning
- color-warning-600 · #C98A1D
- Error
- color-error-700 · #CC3D22
- Info
- color-info-700 · #6D3FD1
- Hệ kiểu chữ
- Font chính: Be Vietnam Pro — hỗ trợ đầy đủ dấu tiếng Việt, hình dáng hiện đại tối giản.
- STYLE / MẪU
- MOBILE
- DESKTOP
- WEIGHT
- H1
- 28/36
- 34/42
- 700
- H2
- 24/32
- 28/36
- 700
- H3
- 20/28
- 22/30
- 600
- H4
- 18/26
- 20/28
- 600
- H5
- 16/24
- 18/26
- 600
- Body Regular
- 14/20
- 16/24
- 400
- Body Medium
- 14/20
- 16/24
- 500
- Body Bold
- 14/20
- 16/24
- 700
- Label
- 12/16
- 12/16
- 600
- Caption
- 12/16
- 12/16
- 400
- Button Text
- 14/20
- 16/24
- 600
- Lưới & Khoảng cách
- Base unit 4px. Toàn bộ padding/margin/gap trong hệ thống là bội số của 4.
- 4px
- space-1
- 8px
- space-2
- 12px
- space-3
- 16px
- space-4
- 24px
- space-5
- 32px
- space-6
- 40px
- space-7
- 48px
- space-8
- 64px
- space-9
- 80px
- space-10
- Mobile
- Cột: 4 cột ⏎ Margin: 24px ⏎ Gutter: 16px
- Tablet
- Cột: 8 cột ⏎ Margin: 24px ⏎ Gutter: 20px
- Desktop
- Cột: 12 cột ⏎ Margin: 80px ⏎ Gutter: 24px
- Buttons
- 4 kiểu: Primary, Secondary, Outline, Icon. 3 kích thước: Sm (36px), Md (44px).
- Primary
- Sm
- Md
- Disabled
- Secondary
- Md
- Nhẹ (Tint)
- Outline
- Outline
- Icon Button
- Form Controls
- Chiều cao input tối thiểu 44px. Trạng thái viền: mặc định, focus, lỗi, thành công, vô hiệu ⏎ hoá.
- Text Input — Default
- Tên cuộc họp
- Nhập tiêu đề cuộc họp
- Text Input — Lỗi
- 14:0
- Định dạng giờ không hợp lệ
- Text Input — Thành công
- Phòng họp A1
- Phòng còn trống
- Text Input — Vô hiệu hoá
- Đã khoá
- Dropdown / Select
- Chọn phòng họp
- ▾
- Textarea
- Ghi chú cuộc họp... ⏎
- Checkbox / Radio
- Đồng ý ghi âm cuộc họp
- Họp trực tiếp
- Switch
- Nhắc trước 15 phút — Bật
- ĐẶC THÙ CHO MOBILE
- Search Bar
- Tìm cuộc họp, tài liệu...
- Date / Time Picker
- 20/08/2026
- 📅
- 09:00
- 🕐
- Mã xác thực (OTP)
- 4
- 8
- Segmented Control
- Sắp tới
- Đã qua
- Stepper
- −
- 3
- +
- người tham dự
- Đính kèm tệp (File Upload)
- Chạm để tải tài liệu họp
- PDF, DOCX tối đa 20MB
- Feedback & Notification
- Toast
- Đã gửi tài liệu họp thành công
- Alert Banner
- Cuộc họp sẽ bắt đầu sau 15 phút.
- Bạn chưa ký xác nhận biên bản họp.
- Không thể tải tài liệu — vui lòng thử lại.
- Modal / Dialog
- Kết thúc cuộc họp?
- Biên bản sẽ được gửi tới toàn bộ thành viên.
- Huỷ
- Kết thúc
- Skeleton Loader
- Progress Bar
- Đã đồng bộ 64%
- Navigation
- Navbar / Header (Mobile)
- Cuộc họp hôm nay
- Bottom Navigation
- Lịch họp
- Tài liệu
- Biểu quyết
- Cá nhân
- Sidebar (bảng điều khiển)
- Cuộc họp
- Tài liệu
- Biểu quyết
- Thành viên
- Breadcrumbs & Pagination
- Cuộc họp
- /
- Quý 3
- /
- Biên bản
- ‹
- 1
- 2
- 3
- ›
- Hiển thị dữ liệu
- Card
- Họp giao ban tuần
- 09:00 · Phòng A1 · 8 người
- Sắp diễn ra
- List Item
- Nguyễn Văn A
- Đã xác nhận tham dự
- Trần Thị B
- Chưa phản hồi
- Trạng thái phiên họp
- Sắp diễn ra
- Đang diễn ra
- Đã kết thúc
- Chờ duyệt
- Khẩn
- Loại phiên họp
- Đơn vị
- Đã kết thúc
- Cá nhân
- Khẩn
- Avatar
- NA
- TB
- LC
- Trạng thái biểu quyết
- Sắp diễn ra
- Đang diễn ra
- Đã kết thúc
- Chờ duyệt
- Khẩn
- Loại phiên họp
- Đơn vị
- Đã kết thúc
- Cá nhân
- Khẩn
- Avatar
- NA
- TB
- LC
- Table
- Cuộc họp
- Ngày
- Trạng thái
- Họp ngân sách Q3
- 12/08
- Hoàn tất
- Họp chiến lược 2027
- 20/08
- Sắp diễn ra


---

## Trang — UI

### Đăng nhập

`node-id=4-932` · FRAME · 47 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=4-932)

**Văn bản** (7):

- Đăng nhập
- Email
- Nhập địa chỉ email
- Mật khẩu
- Nhập địa chỉ email
- Quên mật khẩu?
- Đăng nhập

**Component dùng lại** (1 loại): `Time`

### Quên mật khẩu

`node-id=5-1024` · FRAME · 68 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=5-1024)

**Văn bản** (6):

- Quên mật khẩu
- Nhập email đã đăng ký, chúng tôi sẽ gửi mã xác thực gồm 4 chữ số tới email của bạn
- Email
- Nhập địa chỉ email
- Gửi mã xác thực
- Chưa có tài khoản? Đăng ký ngay

**Component dùng lại** (1 loại): `Time` ×2

### Nhập mã xác thực

`node-id=5-1084` · FRAME · 74 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=5-1084)

**Văn bản** (7):

- Nhập mã xác thực
- Mã gồm 6 chữ số đã được gửi tới địa chỉ email acbd@gmail.com
- 4
- 8
- Không nhận đc mã? Gửi lại (0:30)
- Xác nhận
- Chưa có tài khoản? Đăng ký ngay

**Component dùng lại** (1 loại): `Time` ×2

### Nhập mã xác thực

`node-id=5-1144` · FRAME · 74 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=5-1144)

**Văn bản** (7):

- Nhập mã xác thực
- Mã gồm 6 chữ số đã được gửi tới địa chỉ email acbd@gmail.com
- 4
- 8
- Không nhận đc mã? Gửi lại
- Xác nhận
- Chưa có tài khoản? Đăng ký ngay

**Component dùng lại** (1 loại): `Time` ×2

### Trang chủ

`node-id=23-1194` · FRAME · 102 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=23-1194)

**Văn bản** (30):

- Tháng 8
- Tháng 7
- Tháng 8
- Tháng 9
- Tháng 10
- Tháng 11
- Tháng 10
- Tháng 8 năm 2026
- 17
- Th 2
- Cá nhân
- Cuộc họp đầu tuần
- 09:00 - 09:30· Phòng A1
- Đơn vị
- Demo
- 13:00 - 16:30· Phòng A1
- 26
- Th 4
- Cá nhân
- Kế hoạch tháng 9
- 13:00 - 16:30· Phòng A1
- Tháng 9 năm 2026
- 03
- Th 5
- Đơn vị
- Kế hoạch tháng 9
- 09:00 - 09:30· Phòng A1
- Phiên họp
- Thông báo
- Cá nhân

**Component dùng lại** (2 loại): `Loại phiên họp` ×4 · `Time`

### Diễn biến (người tham gia)

`node-id=62-29` · FRAME · 127 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=62-29)

**Văn bản** (29):

- Cuộc họp đầu tuần
- 17/08/2026 · 09:00 - 12:30 · Phòng A1
- Điểm danh
- Diễn biến
- Nguyễn Văn A (Chủ trì)
- Nội dung phát biểu ⏎ Nội dung phát biểu
- 09:00
- Nguyễn Văn B (Thư ký)
- Nội dung phát biểu ⏎ Nội dung phát biểu
- 09:10
- Nguyễn Văn C
- Trình bày báo cáo ⏎ Trình bày báo cáo
- 09:15
- Nguyễn Văn C
- Trình bày báo cáo ⏎ Trình bày báo cáo
- 09:18
- Nguyễn Văn C
- Trình bày báo cáo ⏎ Trình bày báo cáo
- 09:18
- Bắt đầu biểu quyết: Biểu quyết 1
- Tham gia biểu quyết
- 09:20
- Bạn đã đăng ký phát biểu
- Nội dung đăng ký phát biểu ⏎ Nội dung đăng ký phát biểu
- Huỷ đăng ký
- 09:30
- Diễn biến mới
- Đăng ký phát biểu...
- Đăng ký

**Component dùng lại** (1 loại): `Time`

### Diễn biến (chủ trì, thư ký)

`node-id=74-8786` · FRAME · 125 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8786)

**Văn bản** (26):

- Cuộc họp đầu tuần
- 17/08/2026 · 09:00 - 12:30 · Phòng A1
- Diễn biến
- Nguyễn Văn A (Chủ trì)
- Nội dung phát biểu ⏎ Nội dung phát biểu
- 09:00
- Nguyễn Văn B (Thư ký)
- Nội dung phát biểu ⏎ Nội dung phát biểu
- 09:10
- Nguyễn Văn C
- Trình bày báo cáo ⏎ Trình bày báo cáo
- 09:15
- Nguyễn Văn C đã đăng ký phát biểu
- Trình bày báo cáo ⏎ Trình bày báo cáo
- 09:18
- Bắt đầu biểu quyết: Biểu quyết 1
- Xem kết quả
- Kết thúc
- 09:20
- Nguyễn Văn D đã đăng ký phát biểu
- Nội dung đăng ký phát biểu ⏎ Nội dung đăng ký phát biểu
- Duyệt
- Từ chối
- 09:30
- Diễn biến mới
- Nhập diễn biến (@ để gắn thẻ người tham dự)

**Component dùng lại** (1 loại): `Time`

### Tài liệu

`node-id=74-8998` · FRAME · 119 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8998)

**Văn bản** (14):

- Cuộc họp đầu tuần
- 17/08/2026 · 09:00 - 12:30 · Phòng A1
- Tài liệu
- Diễn biến mới
- Phiên họp
- Cá nhân
- Báo cáo tuần.docx
- Báo cáo tuần.docx
- Báo cáo tuần.pdf
- Nhóm tài liệu A
- Báo cáo tuần.docx
- Báo cáo tuần.docx
- Báo cáo tuần.docx
- Báo cáo tuần.docx

**Component dùng lại** (1 loại): `Time`

### Phiếu biểu quyết (người tham gia)

`node-id=82-10616` · FRAME · 94 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-10616)

**Văn bản** (14):

- Phiếu biểu quyết
- Diễn biến mới
- Phiếu số 1
- Đang biểu quyết - Chưa tham gia
- Phiếu số 1
- Đang biểu quyết - Đã tham gia
- Phiếu số 1
- Đã kết thúc - Công khai kết quả
- Phiếu số 1
- Chưa bắt đầu
- Phiếu số 1
- Đã kết thúc - Không công khai kết quả
- Cuộc họp đầu tuần
- 17/08/2026 · 09:00 - 12:30 · Phòng A1

**Component dùng lại** (1 loại): `Time`

### Thực hiện biểu quyết

`node-id=89-36` · FRAME · 108 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=89-36)

**Văn bản** (13):

- Phiếu biểu quyết số 1
- 17/08/2026 · 09:00 - 12:30
- Diễn biến mới
- Tài liệu đính kèm
- Báo cáo tuần.docx
- Báo cáo tuần.docx
- Vấn đề 1/3: Nội dung vấn đề
- Phương án 1
- Phương án 2
- Phương án 3
- Phương án 4
- Câu trước
- Câu tiếp

**Component dùng lại** (1 loại): `Time`

### Kết quả biểu quyết (người tham gia)

`node-id=89-10144` · FRAME · 106 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=89-10144)

**Văn bản** (24):

- Phiếu biểu quyết số 1
- 17/08/2026 · 09:00 - 12:30
- Đã biểu quyết: 30/30
- Diễn biến mới
- Vấn đề 1/3: Nội dung vấn đề
- 15/30 - 50%
- Phương án 1
- 6/30 - 20%
- Phương án 2
- 6/30 - 20%
- Phương án 3
- 3/30 - 10%
- Phương án 4
- Vấn đề 2/3: Nội dung vấn đề
- 15/30 - 50%
- Phương án 1
- 3/30 - 10%
- Phương án 2
- Vấn đề 3/3: Nội dung vấn đề
- 15/30 - 50%
- Phương án 1
- 3/30 - 10%
- Phương án 2
- Tài liệu đính kèm

**Component dùng lại** (1 loại): `Time`

### Kết quả biểu quyết (chủ trì - thư ký)

`node-id=89-11607` · FRAME · 108 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=89-11607)

**Văn bản** (25):

- Phiếu biểu quyết số 1
- 17/08/2026 · 09:00 - 12:30
- Đã biểu quyết: 30/30
- Công khai kết quả
- Diễn biến mới
- Vấn đề 1/3: Nội dung vấn đề
- 15/30 - 50%
- Phương án 1
- 6/30 - 20%
- Phương án 2
- 6/30 - 20%
- Phương án 3
- 3/30 - 10%
- Phương án 4
- Vấn đề 2/3: Nội dung vấn đề
- 15/30 - 50%
- Phương án 1
- 3/30 - 10%
- Phương án 2
- Vấn đề 3/3: Nội dung vấn đề
- 15/30 - 50%
- Phương án 1
- 3/30 - 10%
- Phương án 2
- Tài liệu đính kèm

**Component dùng lại** (1 loại): `Time`

### Thực hiện biểu quyết

`node-id=89-9965` · FRAME · 87 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=89-9965)

**Văn bản** (10):

- Phiếu biểu quyết số 1
- 17/08/2026 · 09:00 - 12:30
- Diễn biến mới
- Tài liệu đính kèm
- Vấn đề 3/3: Nội dung vấn đề
- Phương án 1
- Phương án 2
- Phương án 3
- Câu trước
- Gửi

**Component dùng lại** (1 loại): `Time`

### Phiếu biểu quyết (chủ trì - thư ký)

`node-id=82-10856` · FRAME · 91 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-10856)

**Văn bản** (12):

- Phiếu biểu quyết
- Diễn biến mới
- Phiếu số 1
- Đang biểu quyết
- Phiếu số 1
- Đã kết thúc - Công khai kết quả
- Phiếu số 1
- Chưa bắt đầu
- Phiếu số 1
- Đã kết thúc - Không công khai kết quả
- Cuộc họp đầu tuần
- 17/08/2026 · 09:00 - 12:30 · Phòng A1

**Component dùng lại** (1 loại): `Time`

### Tài liệu

`node-id=82-10096` · FRAME · 125 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-10096)

**Văn bản** (16):

- Tài liệu
- Diễn biến mới
- Phiên họp
- Cá nhân
- Báo cáo tuần.docx
- Báo cáo tuần.docx
- Báo cáo tuần.pdf
- Nhóm tài liệu A
- Báo cáo tuần.docx
- Báo cáo tuần.docx
- Báo cáo tuần.docx
- Báo cáo tuần.docx
- Cuộc họp đầu tuần
- 17/08/2026 · 09:00 - 12:30 · Phòng A1
- Tải lên
- Chỉ hỗ trợ các định dạng txt, doc, docx, xls, xlsx, pdf, jpg, jpeg, png, img, webp, svg, mov, mp3, mp4, pptx, ppt

**Component dùng lại** (1 loại): `Time`

### Frame 70

`node-id=74-8732` · FRAME · 9 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8732)

**Văn bản** (4):

- Bạn đã đăng ký phát biểu
- Đã duyệt
- Nội dung đăng ký phát biểu ⏎ Nội dung đăng ký phát biểu
- 09:30

### Frame 338

`node-id=74-8745` · FRAME · 10 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8745)

**Văn bản** (5):

- Bạn đã đăng ký phát biểu
- Bị từ chối
- Lý do: Không phù hợp
- Nội dung đăng ký phát biểu ⏎ Nội dung đăng ký phát biểu
- 09:30

### Frame 69

`node-id=74-8691` · FRAME · 8 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8691)

**Văn bản** (3):

- Bắt đầu biểu quyết: Biểu quyết 1
- Đã tham gia
- 09:20

### Frame 337

`node-id=74-8702` · FRAME · 9 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8702)

**Văn bản** (3):

- Kết thúc biểu quyết: Biểu quyết 1
- Xem kết quả
- 09:20

### Frame 382

`node-id=82-10745` · FRAME · 10 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-10745)

**Văn bản** (4):

- Kết thúc biểu quyết: Biểu quyết 1
- Kết quả không được công khai
- Xem kết quả
- 09:20

### Trang chủ

`node-id=23-1527` · FRAME · 107 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=23-1527)

**Văn bản** (29):

- Tháng 8
- Tháng
- Tuần
- Ngày
- Phiên họp
- Tháng 8 năm 2026
- 17
- Th 2
- Cá nhân
- Cuộc họp đầu tuần
- 09:00 - 09:30· Phòng A1
- Đơn vị
- Demo
- 13:00 - 16:30· Phòng A1
- 26
- Th 4
- Cá nhân
- Kế hoạch tháng 9
- 13:00 - 16:30· Phòng A1
- Tháng 9 năm 2026
- 03
- Th 5
- Đơn vị
- Kế hoạch tháng 9
- 09:00 - 09:30· Phòng A1
- Phiên họp
- Thông báo
- Cá nhân
- 2

**Component dùng lại** (2 loại): `Loại phiên họp` ×4 · `Time`

### Trang chủ (xem theo tháng)

`node-id=37-3909` · FRAME · 176 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=37-3909)

**Văn bản** (61):

- Tháng 8
- Tháng
- Tuần
- Ngày
- Phiên họp
- T2
- T3
- T4
- T5
- T6
- T7
- CN
- 27
- 28
- 29
- 30
- 31
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- 10
- 11
- 12
- 13
- 14
- 15
- 16
- 17
- Cuộc họp đầu tuần
- Demo
- 18
- 19
- 20
- 21
- 22
- 23
- 24
- 25
- 26
- Kế hoạch tháng 9
- 27
- 28
- 29
- 30
- 31
- 1
- 2
- 3
- Kế hoạch tháng 9
- 4
- 5
- 6
- Phiên họp
- Thông báo
- Cá nhân

**Component dùng lại** (1 loại): `Time`

### Trang chủ (xem theo tuần)

`node-id=39-4631` · FRAME · 116 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=39-4631)

**Văn bản** (36):

- Tháng 8
- Tháng
- Tuần
- Ngày
- Phiên họp
- T2
- T3
- T4
- T5
- T6
- T7
- CN
- 17
- 18
- 19
- 20
- 21
- 22
- 23
- 1:00
- 2:00
- 3:00
- 4:00
- 5:00
- 6:00
- 7:00
- 8:00
- 9:00
- 10:00
- 11:00
- 12:00
- 23:00
- Cuộc họp đầu tuần
- Phiên họp
- Thông báo
- Cá nhân

**Component dùng lại** (1 loại): `Time`

### Trang chủ (xem theo tuần)

`node-id=54-5353` · FRAME · 120 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=54-5353)

**Văn bản** (37):

- Tháng 8
- Tháng
- Tuần
- Ngày
- Phiên họp
- T2
- T3
- T4
- T5
- T6
- T7
- CN
- 10
- 11
- 12
- 13
- 14
- 15
- 16
- 1:00
- 2:00
- 3:00
- 4:00
- 5:00
- 6:00
- 7:00
- 8:00
- 9:00
- 10:00
- 11:00
- 12:00
- 23:00
- Cả ngày
- Kế hoạch tháng 9
- Phiên họp
- Thông báo
- Cá nhân

**Component dùng lại** (1 loại): `Time`

### Trang chủ (xem theo ngày)

`node-id=54-5492` · FRAME · 107 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=54-5492)

**Văn bản** (36):

- Tháng 8
- Tháng
- Tuần
- Ngày
- Phiên họp
- T2
- T3
- T4
- T5
- T6
- T7
- CN
- 17
- 18
- 19
- 20
- 21
- 22
- 23
- 1:00
- 2:00
- 3:00
- 4:00
- 5:00
- 6:00
- 7:00
- 8:00
- 9:00
- 10:00
- 11:00
- 12:00
- 23:00
- Cuộc họp đầu tuần
- Phiên họp
- Thông báo
- Cá nhân

**Component dùng lại** (1 loại): `Time`

### Trang chủ (xem theo ngày)

`node-id=54-5628` · FRAME · 112 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=54-5628)

**Văn bản** (38):

- Tháng 8
- Tháng
- Tuần
- Ngày
- Phiên họp
- T2
- T3
- T4
- T5
- T6
- T7
- CN
- 17
- 18
- 19
- 20
- 21
- 22
- 23
- 1:00
- 2:00
- 3:00
- 4:00
- 5:00
- 6:00
- 7:00
- 8:00
- 9:00
- 10:00
- 11:00
- 12:00
- 23:00
- Cuộc họp cuối tuần
- Cả ngày
- Kế hoạch tháng 8
- Phiên họp
- Thông báo
- Cá nhân

**Component dùng lại** (1 loại): `Time`

### Trang chủ (tìm kiếm)

`node-id=36-19` · FRAME · 128 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=36-19)

**Văn bản** (35):

- Tháng 8
- Tháng 8 năm 2026
- 17
- Th 2
- Cá nhân
- Cuộc họp đầu tuần
- 09:00 - 09:30· Phòng A1
- Đơn vị
- Demo
- 13:00 - 16:30· Phòng A1
- 26
- Th 4
- Cá nhân
- Kế hoạch tháng 9
- 13:00 - 16:30· Phòng A1
- Tháng 9 năm 2026
- 03
- Th 5
- Đơn vị
- Kế hoạch tháng 9
- 09:00 - 09:30· Phòng A1
- Phiên họp
- Thông báo
- Cá nhân
- Bộ lọc
- Tìm kiếm phiên họp
- LỊCH HỌP
- Cá nhân
- Đơn vị
- ĐỊA ĐIỂM
- Chọn địa điểm
- Thời gian
- Chọn địa điểm
- Xoá bộ lọc
- Tìm kiếm

**Component dùng lại** (2 loại): `Loại phiên họp` ×4 · `Time`

### Frame 353

`node-id=74-8923` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8923)

**Văn bản** (1):

- DIỄN BIẾN

### Frame 355

`node-id=74-8995` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8995)

**Văn bản** (1):

- Tài liệu

### Frame 381

`node-id=82-10613` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-10613)

**Văn bản** (1):

- Phiếu biểu quyết

### Frame 354

`node-id=74-8926` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8926)

**Văn bản** (1):

- TRANG CHỦ

### Background+Border+Shadow

`node-id=74-8933` · FRAME · 15 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8933)

**Văn bản** (5):

- Từ chối Nguyễn Văn C
- Lý do từ chối *
- Nhập lý do từ chối ⏎  ⏎
- Huỷ
- Xác nhận

### Background+Border+Shadow

`node-id=74-8959` · FRAME · 16 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=74-8959)

**Văn bản** (5):

- Kết thúc biểu quyết?
- Bạn có chắc chắn muốn kết thúc biểu quyết?
- Công khai kết quả
- Huỷ
- Xác nhận

### Frame 379

`node-id=82-10344` · FRAME · 12 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-10344)

**Văn bản** (2):

- Tải xuống
- Xoá

### Frame 380

`node-id=82-10345` · FRAME · 16 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-10345)

**Văn bản** (3):

- Thêm tài liệu
- Tải xuống
- Xoá

### Frame 383

`node-id=82-10966` · FRAME · 16 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-10966)

**Văn bản** (3):

- Xem kết quả
- Kết thúc
- Xoá

### Frame 384

`node-id=82-11003` · FRAME · 16 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-11003)

**Văn bản** (3):

- Xem kết quả
- Huỷ công khai
- Xoá

### Frame 386

`node-id=82-11064` · FRAME · 16 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-11064)

**Văn bản** (3):

- Xem kết quả
- Công khai
- Xoá

### Frame 385

`node-id=82-11041` · FRAME · 12 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=82-11041)

**Văn bản** (2):

- Chỉnh sửa
- Xoá

### Background+Border+Shadow

`node-id=89-10110` · FRAME · 16 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=89-10110)

**Văn bản** (5):

- Thoát biểu quyết?
- Bạn có chắc chắn muốn thoát biểu quyết mà không gửi câu trả lời? Câu trả lời của bạn sẽ không được lưu.
- Công khai kết quả
- Huỷ
- Thoát

### Background+Border+Shadow

`node-id=119-11717` · FRAME · 16 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=119-11717)

**Văn bản** (5):

- Xoá tài liệu?
- Bạn có chắc chắn muốn xoá Báo cáo tuần.docx?
- Công khai kết quả
- Huỷ
- Xoá

### Background+Border+Shadow

`node-id=119-11739` · FRAME · 16 node · [mở trên Figma](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW?node-id=119-11739)

**Văn bản** (5):

- Xoá phiếu biểu quyết?
- Bạn có chắc chắn muốn xoá Phiếu số 1?
- Công khai kết quả
- Huỷ
- Xoá

