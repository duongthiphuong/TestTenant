# Snapshot Figma — Thiết kế công việc

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://api.figma.com/v1/files/hBXv5uM5GD39VrBqqsOVWo`
- **Commit:** `7e11679` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-09-21T03:42:25.617Z
- **Tài khoản:** fig***

| | |
|---|---|
| **File** | Thiết kế công việc |
| **File key** | `hBXv5uM5GD39VrBqqsOVWo` |
| **Version** | `2400393322300004633` |
| **Sửa lần cuối trên Figma** | 2026-09-18T03:20:01Z |
| **Số trang** | 3 |
| **Số màn (frame gốc)** | 24 |
| **Số chuỗi văn bản** | 520 |

> File này **sinh ra bằng script, không sửa tay** — sửa tay sẽ mất ở lượt kéo sau.
> Sinh lại: `node shared/figma/keo-design.js --file=hBXv5uM5GD39VrBqqsOVWo --out=projects/MTTQ/docs/update/lang-nghe-dan-noi/_figma-recheck-20260921`
>
> Đây là **bản chụp tại một thời điểm**, không phải design đang sống. Trước khi viết TC theo nó,
> đối chiếu `Sửa lần cuối trên Figma` với thực tế; lệch thì kéo lại rồi `git diff` xem đổi gì.

---

## Trang — Lắng nghe dân nói

### Luồng gửi kiến nghị

`node-id=312-17` · FRAME · 21 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=312-17)

**Văn bản** (6):

- Luồng Người dân đăng ký và gửi kiến nghị
- Đăng kýNgười dân đăng ký tài khoản (Xác minh tài khoản 1 lần bằng SMS OTP)
- Đăng nhập( Đăng nhập bằng sđt và mật khẩu. Có mục quản lý tài khoản, có phần quản lý các kiến nghị đã gửi)
- Gửi kiến nghịTự động điền thông tin họ tên, số điện thoại (không được chỉnh sửa sđt), địa chỉ (nếu có) vào form kiến nghị. Cần có tài khoản và khi gửi không cần xác minh OTP
- Theo dõi kiến nghịTheo dõi kiến nghị đã gửi qua phần quản lý kiến nghị cá nhân
- Nhận kết quả kiến nghị ⏎ Nhận kết quả kiến nghị qua thông báo hệ thống, email (Nếu có email)

### Thông tin màn đăng ký

`node-id=316-1138` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=316-1138)

**Văn bản** (1):

- *Họ tên: ⏎ *Số điện thoại: ⏎ Ngày sinh:Email:Địa chỉ: Chi tiết -Xã/ Phường - Tỉnh ⏎ Ảnh đại diện

### Luồng yêu cầu đăng nhập khi gửi kiến nghị

`node-id=316-1031` · FRAME · 30 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=316-1031)

**Văn bản** (11):

- Luồng yêu cầu đăng nhập khi gửi kiến nghị
- Gửi kiến nghịKhi chưa đăng nhập người dân nhấn gửi kiến nghị
- Yêu cầu Đăng nhập(Có mục quản lý tài khoản, có phần quản lý các kiến nghị đã gửi)
- Đăng nhậpĐăng nhập bằng số điện thoại và mật khẩu
- Đã có tài khoản
- Chưa có tài khoản
- Đăng kýNgười dân đăng ký tài khoản (Xác minh tài khoản 1 lần bằng SMS OTP)
- Gửi kiến nghịTự động điền thông tin họ tên, số điện thoại (không được chỉnh sửa sđt), địa chỉ (nếu có) vào form kiến nghị. Cần có tài khoản và khi gửi không cần xác minh OTP
- Theo dõi kiến nghịTheo dõi kiến nghị đã gửi qua phần quản lý kiến nghị cá nhân
- Nhận kết quả kiến nghị ⏎ Nhận kết quả kiến nghị qua thông báo hệ thống, email (Nếu có email)
- Tự động đăng nhập

### Cần chỉnh sửa khác

`node-id=316-992` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=316-992)

**Văn bản** (1):

- ⁃	Phải có cảnh báo phía trên phần gửi phản ảnh kiến nghị. Cảnh báo này sẽ là các quy định về việc gửi phản ánh kiến nghị. (ví dụ: yêu cầu khi đưa thông tin phải đúng sự thật, ghi rõ địa điểm nơi xảy ra vụ việc... )	⁃	Báo cáo có phân loại trạng thái: hoàn thành, chưa hoàn thành, đạt tiến độ, chậm tiến độ	⁃	Kiến nghị ở trạng thái đang xử lý phải nhìn thấy đk đơn vị nào đang xử lý	⁃	Tạo hồ sơ mẫu đủ tất cả các vấn đề có thể xảy ra, luồng xử lý từ đâu đến đâu. Trong hồ sơ phải có hình ảnh, trong trả lời phải có hình ảnh tài liệu. Cái này liên quan đến việc tạo hồ sơ mẫu để sếp xem, e tạo 1 hồ sơ mà trong đó có dữ liệu trả lời và kết quả bằng hình ảnh (dữ liệu test); có đủ các trường hợp xảy ra (tạo dữ liệu hồ sơ mẫu với đủ các trường hợp), hiện nay các hồ sơ đã import lên chưa chuẩn (không có nội dung trả lời - e có thể xóa sạch đi cũng được)

### Yêu cầu mobile

`node-id=316-1011` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=316-1011)

**Văn bản** (1):

- Đăng ký, đăng  nhập (Xác minh tài khoản đăng ký bằng SMS OTP) ⏎ Tin tức ⏎ Dashboard ⏎ Gửi kiến nghị ⏎ Thông tin cá nhân ⏎ Danh sách các kiến nghị đã gửi ⏎

### TH1: Luồng từ cấp xã

`node-id=312-43` · FRAME · 139 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=312-43)

**Văn bản** (58):

- Người dân gửi cho cấp xã/phường
- Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận, duyệt và biên soạn
- Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt và biên soạn
- Ban dân chủ giám sát và phản biện xã hội MTTQ xã khác
- Tiếp tục theo luồng từ Ban dân chủ giám sát và phản biện xã hội MTTQ xã
- Tiếp tục theo luồng từ Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh
- Tiếp tục theo luồng từ MTTQ xã khác
- MTTQ xã khác
- MTTQ xã tiếp nhận và phân loại
- MTTQ xã xử lý(Có thể thêm đơn vị hỗ trợ)
- MTTQ tỉnh đánh giá kết quả xử lý
- MTTQ xã thu hồi, xử lý lại
- MTTQ xã trả kết quả, công khai kết quả
- Xử lý ngay
- Gửi kết quả xử lý
- HĐND xã phân loại
- UBND xã tiếp nhận xử lý(Có thể thêm đơn vị hỗ trợ)
- Tiếp tục theo luồng từ MTTQ tỉnh
- MTTQ tỉnh
- Tiếp tục theo luồng từ HĐND xã khác
- Tiếp tục theo luồng từ UBND xã khác
- HĐND xã khác
- Tiếp tục theo luồng từ HĐND tỉnh
- HĐND tỉnh
- UBND xã khác
- Tiếp tục theo luồng từ UBND tỉnh
- UBND tỉnh
- Không đạt
- Đạt
- HĐND xã xử lý(Có thể thêm đơn vị hỗ trợ)
- HĐND tỉnh tỉnh đánh giá kết quả xử lý
- HĐND xã thu hồi, xử lý lại
- HĐND xã trả kết quả, công khai kết quả
- Xử lý ngay
- Gửi kết quả xử lý
- Đạt
- Đạt
- Không đạt
- Gửi lại
- UBND tỉnh tỉnh đánh giá kết quả xử lý
- UBND xã thu hồi, xử lý lại
- UBND xã trả kết quả, công khai kết quả
- Gửi kết quả xử lý
- Không đạt
- Gửi lại
- Xử lý lại, gửi lại kết quả
- Gửi cho HĐND xã
- Gửi cho HĐND xã
- Gửi cho UBND xã
- Gửi cho UBND xã
- Chuyển sang xã khác
- Chuyển sang xã khác
- Chuyển sang xã khác
- Chuyển lên tỉnh
- Chuyển lên tỉnh
- Chuyển sang xã khác
- Chuyển lên tỉnh
- Chuyển lên tỉnh

### TH1: Luồng từ cấp xã đơn giản

`node-id=316-717` · FRAME · 36 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=316-717)

**Văn bản** (15):

- Người dân gửi cho cấp xã/phường
- Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận, duyệt và biên soạn
- MTTQ xã tiếp nhận và phân loại
- HĐND xã phân loại
- UBND xã tiếp nhận xử lý(Có thể thêm đơn vị hỗ trợ)
- UBND tỉnh đánh giá kết quả
- Mỗi cơ quan đều được xử lý ngay và kết quả xử lý gửi lên cấp tỉnh đánh giá, gửi theo ngành dọc. Nếu không đạt, đơn vị xử lý thu hồi và xử lý rồi gửi lại. Nếu đạt, gửi trả lời và công khai kết quả
- Mỗi cơ quan đều được chuyển xử lý lên cấp tỉnh theo ngành dọc nếu kiến nghị không thuộc phạm vi xử lý
- Mỗi cơ quan đều được chuyển xử lý cho xã khác nếu kiến nghị không thuộc phạm vi xử lý
- LUỒNG CHÍNH
- UBND xã thu hồi, xử lý lại
- UBND xã trả kết quả, công khai kết quả
- Đạt
- Không đạt
- Gửi lại

### TH2: Luồng từ cấp tỉnh

`node-id=313-322` · FRAME · 91 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=313-322)

**Văn bản** (37):

- Người dân gửi cho cấp tỉnh
- Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt và biên soạn
- MTTQ tỉnh tiếp nhận và phân loại
- MTTQ tỉnh xử lý(Có thể thêm đơn vị hỗ trợ)
- MTTQ tỉnh trả kết quả, công khai kết quả
- Xử lý ngay
- HĐND tỉnh phân loại
- UBND tỉnh tiếp nhận
- Sở ban ngành xử lý chính(Có thể thêm các đơn vị khác hỗ trợ)
- HĐND tỉnh xử lý(Có thể thêm đơn vị hỗ trợ)
- HĐND tỉnh trả kết quả, công khai kết quả
- Xử lý ngay
- HĐND tỉnh trả kết quả, công khai kết quả
- UBND tỉnh đánh giá kết quả xử lý
- UBND tỉnh xử lý(Có thể thêm đơn vị hỗ trợ)
- Xử lý ngay
- Giao sở, ban ngành xử lý
- Gửi kết quả xử lý
- Gửi cho HĐND tỉnh
- Gửi cho UBND xã
- Đạt
- Sở ban ngành thu hồi, xử lý lại
- Sở ban ngành trả kết quả, công khai kết quả
- Không đạt
- Gửi lại
- Ban dân chủ giám sát và phản biện xã hội MTTQ xã cấp xã
- Tiếp tục theo luồng từ Ban dân chủ giám sát và phản biện xã hội MTTQ xã
- Chuyển xuống xã
- MTTQ cấp xã
- Tiếp tục theo luồng từ MTTQ xã
- Chuyển xuống xã
- HĐND cấp xã
- Tiếp tục theo luồng từ HĐND xã
- UBND cấp xã
- Tiếp tục theo luồng từ UBND xã
- Chuyển xuống xã
- Chuyển xuống xã

### TH2: Luồng từ cấp tỉnh đơn giản

`node-id=316-851` · FRAME · 41 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=316-851)

**Văn bản** (18):

- Người dân gửi cho cấp tỉnh
- Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt và biên soạn
- MTTQ tỉnh tiếp nhận và phân loại
- HĐND tỉnh phân loại
- UBND tỉnh tiếp nhận
- Sở ban ngành xử lý chính(Có thể thêm các đơn vị khác hỗ trợ)
- UBND tỉnh đánh giá kết quả xử lý
- Giao sở, ban ngành xử lý
- Gửi kết quả xử lý
- Gửi cho HĐND tỉnh
- Gửi cho UBND tỉnh
- Đạt
- Sở ban ngành thu hồi, xử lý lại
- Sở ban ngành trả kết quả, công khai kết quả
- Không đạt
- Gửi lại
- Mỗi cơ quan đều được chuyển xử lý xuống cấp xã theo ngành dọc nếu kiến nghị không thuộc phạm vi xử lý
- LUỒNG CHÍNH

### Case 1: Luồng từ xã

`node-id=394-125` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=394-125)

**Văn bản** (1):

- Dân gửi kiến nghị lên cấp xã → Ban dân chủ và phản biện giám sát MTTQ xã biên soạn → MTTQ → HĐND →UBND xã → UBND tỉnh đánh giá


---

## Trang — Portal Khánh Hòa

### Frame 3

`node-id=225-73` · FRAME · 81 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=225-73)

**Văn bản** (23):

- Quản lý bài viết
- Quản lý tài khoản
- Quản lý bình luận
- Quản lý tin thư
- Quản lý quy trình biên tập
- Cấu hình menu
- Cấu hình giao diện
- Trang công khai
- Trang quản trị
- Giới thiệu sơ qua về các mục
- Chỉnh sửa giao diện trang công khai
- Tin tức
- Hỏi đáp
- Trả lời hỏi đáp, chuyển trạng thái và bật tắt công khai hỏi đáp
- Xuất file excel
- Tạo tài khoản
- Duyệt/ Từ chối bình luận
- Trả lời bình luận
- Chỉnh sửa thông tin, đổi mật khẩu
- Danh sách hỏi đáp từ đâu, vào đâu để xem
- Thêm tin tức mới
- Tin tức đã xuất bản sẽ hiển thị ở đâu
- Xem danh sách, tìm kiếm, xóa, đồng bộ và xuất excel

### Sở Khánh Hòa

`node-id=230-2` · FRAME · 17 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=230-2)

**Văn bản** (6):

- PODCAST
- Xem thêm >>
- [Podcast] Trên vành chảo Điện Biên
- [Podcast] Trên vành chảo Điện Biên
- [Podcast] Trên vành chảo Điện Biên
- [Podcast] Trên vành chảo Điện Biên

### Layout Sở Khánh Hòa

`node-id=237-56` · FRAME · 118 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=237-56)

**Văn bản** (50):

- Tin nổi bật
- dfsfsdfsdfdfsfsdfsdfdfsfsdfsdfdfsfsdfsdfdfsfsdfsdfdfsfsdfsdfdfsfsdfsdfdfsfsdfsdfdfsfsdfsdfdfsfsdfsdfdfsfsdfsdfdfsfsdfsdf
- Kỳ họp HĐND
- Hoạt động đoàn ĐBQH
- Giám sát chuyên đề
- Tiếp xúc cử tri
- Quyết định, nghị quyết mới
- Gửi kiến nghị
- Tra cứu kết quả
- Đăng ký tiếp công dân
- Lịch tiếp xúc cử tri
- Hỏi đáp với đại biểu
- KHÁNH HÒA
- THỐNG KÊ SỐ LIỆU
- Hoạt động Đoàn ĐBQH
- Các ban HĐND
- Hoạt động thường trực HĐND
- Hoạt động Văn phòng
- GÓC DÀNH CHO CỬ TRI
- Gửi kiến nghị
- Tra cứu kết quả
- Đăng ký tiếp công dân
- Lịch tiếp xúc cử tri
- Hỏi đáp với đại biểu
- Địa chỉ:
- MXH 1
- Số điện thoại
- Email
- Bản đồ
- Liên kết trang với cơ quan TW và địa phương 1
- Liên kết trang với cơ quan TW và địa phương 2
- MXH 2
- MXH 3
- PODCAST
- Xem thêm >>
- [Podcast] Trên vành chảo Điện Biên
- [Podcast] Trên vành chảo Điện Biên
- [Podcast] Trên vành chảo Điện Biên
- [Podcast] Trên vành chảo Điện Biên
- TỔ ĐẠI BIỂU
- Tổ đại biểu số 1
- ĐVBC số 1
- Tổ trưởng: Nguyễn Văn A
- Tổ phó: Nguyễn Văn B
- 6 đại biểu
- Tổ đại biểu số 2
- ĐVBC số 2
- Tổ trưởng: Nguyễn Văn A
- Tổ phó: Nguyễn Văn B
- 6 đại biểu

### Kết quả giải quyết kiến nghị

`node-id=270-2` · FRAME · 114 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=270-2)

**Văn bản** (38):

- Danh sách hồ sơ kiến nghị
- Ngày tiếp nhận
- ngày tiếp nhận
- NGƯỜI GỬI
- Cán bộ xử lý
- trạng thái
- 12/07/2026
- Nguyễn Văn A
- Trần Văn B
- Mới tiếp nhận
- 12/07/2026
- Nguyễn Văn A
- Trần Văn B
- Đang xử lý
- 12/07/2026
- Nguyễn Văn A
- Trần Văn B
- Đã giải quyết
- 12/07/2026
- Nguyễn Văn A
- Trần Văn B
- Đã trả lời
- 12/07/2026
- Nguyễn Văn A
- Trần Văn B
- Mới tiếp nhận
- 1
- 2
- 3
- Bộ lọc hồ sơ
- Tìm theo người gửi,nội dung...
- Trạng thái
- Cán bộ xử lý
- Cấp giải quyết
- Từ ngày
- Đến ngày
- Lọc
- Xoá bộ lọc

**Component dùng lại** (2 loại): `Trạng thái hồ sơ` ×5 · `Button` ×2

### Kiến nghị cử tri

`node-id=270-272` · FRAME · 57 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=270-272)

**Văn bản** (18):

- Thông tin người gửi
- *Họ và tên
- Nhập họ và tên
- *Số điện thoại
- Nhập số điện thoại
- Email
- Nhập email nếu muốn nhận thông báo
- Địa chỉ chi tiết
- Số nhà, thôn/xóm, tổ...
- Nội dung phản ánh, kiến nghị
- *Nội dung phản ánh, kiến nghị
- Nhập rõ nội dung, địa điểm, thời gian, kiến nghị xử lý nếu có ⏎  ⏎  ⏎  ⏎  ⏎  ⏎  ⏎
- Tệp đính kèm
- Kéo thả  hoặc chọn để tải tệp lên
- Có thể gửi nhiều ảnh, video, PDF hoặc tài liệu liên quan (tối đa 20MB tổng cộng). File được lưu vào thư mục Drive của hệ thống.
- Gửi kiến nghị
- Gửi phản ánh, kiến nghị
- Huỷ bỏ

**Component dùng lại** (1 loại): `Button`

### Xem chi tiết kết quả trang portal

`node-id=278-378` · FRAME · 63 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=278-378)

**Văn bản** (26):

- File người gửi đính kèm (3)
- Đơn kiến nghị gốc.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Anh-hien-trang-01.jpg
- 1.2 MB · Nguyễn Văn A · 15/07/2026
- Bien-ban-kiem-tra.pdf
- 180 KB · UBND phường Tân Phú · 26/07/2026
- Kết quả giải quyết
- Nội dung xử lý.......Nội dung xử lý.......Nội dung xử lý.......Nội dung xử lý.......Nội dung xử lý.......Nội dung xử lý.......Nội dung xử lý.......Nội dung xử lý.......
- Văn bản giải quyết.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Xem chi tiết kiến nghị
- Người gửi
- Nguyễn Văn A
- Số điện thoại
- 0978788152
- Email
- nva@gmail.com
- Ngày tiếp nhận
- 15/07/2026
- Cán bộ xử lý
- Trần Văn B
- Trạng thái
- Đã giải quyết
- Nội dung kiến nghị
- Kiến nghị xử lý công trình xây dựng không phép gây ảnh hưởng đến kết cấu nhà liền kề. Người dân đề nghị cơ quan chức năng kiểm tra hiện trạng và yêu cầu chủ đầu tư khắc phục. Kiến nghị xử lý công trình xây dựng không phép gây ảnh hưởng đến kết cấu nhà liền kề. Người dân đề nghị cơ quan chức năng kiểm tra hiện trạng và yêu cầu chủ đầu tư khắc phục. Kiến nghị xử lý công trình xây dựng không phép gây ảnh hưởng đến kết cấu nhà liền kề. Người dân đề nghị cơ quan chức năng kiểm tra hiện trạng và yêu cầu chủ đầu tư khắc phục.

**Component dùng lại** (1 loại): `Trạng thái hồ sơ`

### Xư lý kiến nghị admin

`node-id=278-593` · FRAME · 104 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=278-593)

**Văn bản** (34):

- File người gửi đính kèm (3)
- Đơn kiến nghị gốc.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Anh-hien-trang-01.jpg
- 1.2 MB · Nguyễn Văn A · 15/07/2026
- Bien-ban-kiem-tra.pdf
- 180 KB · UBND phường Tân Phú · 26/07/2026
- *Nhập nội dung trả lời
- Công khai hồ sơ
- Công khai
- Cán bộ xử lý
- Trần Văn B
- Trạng thái
- Đã giải quyết
- Nội dung chi tiết trả lời
- + Thêm tệp đính kèm
- Văn bản giải quyết.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Văn bản giải quyết.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Gửi kết quả qua zalo
- Thông tin kiến nghị
- Người gửi
- Nguyễn Văn A
- Số điện thoại
- 0978788152
- Email
- nva@gmail.com
- Ngày tiếp nhận
- 15/07/2026
- Nội dung kiến nghị
- Kiến nghị xử lý công trình xây dựng không phép gây ảnh hưởng đến kết cấu nhà liền kề. Người dân đề nghị cơ quan chức năng kiểm tra hiện trạng và yêu cầu chủ đầu tư khắc phục. Kiến nghị xử lý công trình xây dựng không phép gây ảnh hưởng đến kết cấu nhà liền kề. Người dân đề nghị cơ quan chức năng kiểm tra hiện trạng và yêu cầu chủ đầu tư khắc phục. Kiến nghị xử lý công trình xây dựng không phép gây ảnh hưởng đến kết cấu nhà liền kề. Người dân đề nghị cơ quan chức năng kiểm tra hiện trạng và yêu cầu chủ đầu tư khắc phục.
- Lưu
- Huỷ bỏ

**Component dùng lại** (6 loại): `Dropdown-Trigger` ×2 · `Text/Text` ×2 · `down` ×2 · `Icon-Wrapper` · `Search` · `Button`

### Xư lý đơn đăng ký tiếp công dân

`node-id=282-302` · FRAME · 131 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=282-302)

**Văn bản** (43):

- File người gửi đính kèm (3)
- Đơn kiến nghị gốc.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Anh-hien-trang-01.jpg
- 1.2 MB · Nguyễn Văn A · 15/07/2026
- Bien-ban-kiem-tra.pdf
- 180 KB · UBND phường Tân Phú · 26/07/2026
- Nhập nội dung trả lời
- *Thời gian tiếp:
- 25-08-2026
- Cán bộ tiếp
- Trần Văn B
- Trạng thái
- Đã trả lời
- Hình thức
- Trực tiếp
- *Địa điểm
- Đã trả lời
- Ghi chú khác
- + Thêm tệp đính kèm
- Văn bản giải quyết.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Văn bản giải quyết.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Thông tin đăng ký tiếp công dân
- Người gửi
- Nguyễn Văn A
- Số điện thoại
- 0978788152
- Email
- nva@gmail.com
- Ngày tiếp nhận
- 15/07/2026
- Khiếu nại
- Cá nhân
- Địa phương xảy ra sự việc
- Phường Nha Trang
- Nội dung kiến nghị
- Kiến nghị xử lý công trình xây dựng không phép gây ảnh hưởng đến kết cấu nhà liền kề. Người dân đề nghị cơ quan chức năng kiểm tra hiện trạng và yêu cầu chủ đầu tư khắc phục. Kiến nghị xử lý công trình xây dựng không phép gây ảnh hưởng đến kết cấu nhà liền kề. Người dân đề nghị cơ quan chức năng kiểm tra hiện trạng và yêu cầu chủ đầu tư khắc phục. Kiến nghị xử lý công trình xây dựng không phép gây ảnh hưởng đến kết cấu nhà liền kề. Người dân đề nghị cơ quan chức năng kiểm tra hiện trạng và yêu cầu chủ đầu tư khắc phục.
- Lưu
- Huỷ bỏ
- Gửi kết quả qua zalo
- 8:30

**Component dùng lại** (9 loại): `Dropdown-Trigger` ×4 · `Text/Text` ×4 · `down` ×4 · `Date-Picker` · `Calendar` · `Type=dashed, Shape=standard, Size=medium, State=normal, Danger=true, Ghost=false` · `Icon-Wrapper` · `Search` · `Button`

### Xư lý đặt câu hỏi với đại biểu

`node-id=282-579` · FRAME · 104 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=282-579)

**Văn bản** (36):

- File người gửi đính kèm (3)
- Đơn kiến nghị gốc.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Anh-hien-trang-01.jpg
- 1.2 MB · Nguyễn Văn A · 15/07/2026
- Bien-ban-kiem-tra.pdf
- 180 KB · UBND phường Tân Phú · 26/07/2026
- Nhập nội dung trả lời
- Cán bộ xử lý
- Trần Văn B
- Trạng thái
- Đã trả lời
- Trả lời
- + Thêm tệp đính kèm
- Văn bản giải quyết.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Văn bản giải quyết.pdf
- 240 KB · Nguyễn Văn A · 15/07/2026
- Thông tin câu hỏi cho đại biểu
- Người gửi
- Nguyễn Văn A
- Số điện thoại
- 0978788152
- Email
- nva@gmail.com
- Ngày tiếp nhận
- 15/07/2026
- Câu hỏi dành cho
- Đại biểu
- Đại biểu
- Trần Văn B
- Nội dung câu hỏi
- Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu Tôi có câu hỏi cho đại biểu
- Lưu
- Huỷ bỏ
- Gửi kết quả qua zalo

**Component dùng lại** (7 loại): `Dropdown-Trigger` ×2 · `Text/Text` ×2 · `down` ×2 · `Type=dashed, Shape=standard, Size=medium, State=normal, Danger=true, Ghost=false` · `Icon-Wrapper` · `Search` · `Button`

### Đặt câu hỏi với đại biểu

`node-id=276-312` · FRAME · 81 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=276-312)

**Văn bản** (24):

- Thông tin người gửi
- *Họ và tên
- Nhập họ và tên
- *Số điện thoại
- Nhập số điện thoại
- Email
- Nhập email nếu muốn nhận thông báo
- Địa chỉ chi tiết
- Số nhà, thôn/xóm, tổ...
- Câu hỏi dành cho
- Đại biểu cụ thể
- Tổ đại biểu
- Thường trực HĐND tỉnh Khánh Hòa
- Chọn đại biểu
- --Chọn đại biểu --
- Nội dung câu hỏi
- *Nội dung câu hỏi
- Nhập rõ nội dung, địa điểm, thời gian, kiến nghị xử lý nếu có ⏎  ⏎  ⏎  ⏎  ⏎  ⏎  ⏎
- Tệp đính kèm
- Kéo thả  hoặc chọn để tải tệp lên
- Có thể gửi nhiều ảnh, video, PDF hoặc tài liệu liên quan (tối đa 20MB tổng cộng). File được lưu vào thư mục Drive của hệ thống.
- Đặt câu hỏi với đại biểu
- Gửi câu hỏi
- Huỷ bỏ

**Component dùng lại** (6 loại): `Radio-Group` · `01` · `02` · `03` · `04` · `Button`

### Đăng ký tiếp công dân

`node-id=276-54` · FRAME · 73 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=276-54)

**Văn bản** (22):

- Thông tin người gửi
- *Họ và tên
- Nhập họ và tên
- *Số điện thoại
- Nhập số điện thoại
- Email
- Nhập email nếu muốn nhận thông báo
- Địa chỉ chi tiết
- Số nhà, thôn/xóm, tổ...
- Người khiếu nại
- Cá nhân
- Đông người
- Địa phương xảy ra sự việc
- --Chọn xã/phường --
- *Nội dung trình bày
- Nhập rõ nội dung, địa điểm, thời gian nếu có ⏎  ⏎  ⏎  ⏎  ⏎  ⏎  ⏎
- Tệp đính kèm
- Kéo thả  hoặc chọn để tải tệp lên
- Có thể gửi nhiều ảnh, video, PDF hoặc tài liệu liên quan (tối đa 20MB tổng cộng). File được lưu vào thư mục Drive của hệ thống.
- Đăng ký tiếp công dân
- Đăng ký
- Huỷ bỏ

**Component dùng lại** (4 loại): `Radio-Group` · `01` · `02` · `Button`

### Gửi kiến nghị

`node-id=418-125` · FRAME · 1 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=418-125)

_Không có chuỗi văn bản nào._


---

## Trang — GGOV

### Trang công khai người dân

`node-id=291-230` · FRAME · 52 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=291-230)

**Văn bản** (24):

- Tin tức
- Tin khẩn
- Gửi kiến nghị
- Tra cứu kiến nghị
- Danh sách đóng góp
- New !!!
- Tìm kiếm
- Tin tức
- Danh sách đóng góp
- sfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhs
- 17:00     20/08/2026
- sfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhs
- 17:00     20/08/2026
- sfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhs
- 17:00     20/08/2026
- Nguyễn Văn A
- 100.000 VND
- Chi tiết →
- Chi tiết →
- Chi tiết →
- Nguyễn Văn A
- 100.000 VND
- Nguyễn Văn A
- 100.000 VND

**Component dùng lại** (6 loại): `Bell` · `Search` · `android` · `home` · `video-camera` · `Camera`

### Trang công khai khi có tin khẩn

`node-id=293-91` · FRAME · 58 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=293-91)

**Văn bản** (27):

- Tin tức
- Tin khẩn
- Phản ánh nhanh hiện trường
- Gửi kiến nghị
- Danh sách đóng góp
- New !!!
- Tìm kiếm
- Tin tức
- Danh sách đóng góp
- sfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhs
- 17:00     20/08/2026
- sfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhs
- 17:00     20/08/2026
- sfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhssfbskdfhsdlfhsdfhs
- 17:00     20/08/2026
- Nguyễn Văn A
- 100.000 VND
- Chi tiết →
- Chi tiết →
- Chi tiết →
- Nguyễn Văn A
- 100.000 VND
- Nguyễn Văn A
- 100.000 VND
- Thông báo khẩn !!!
- Đề nghị người dân sơ tán khỏi khu vực thôn A do lũ quét và sạt lở
- Đã hiểu

**Component dùng lại** (6 loại): `Bell` · `Search` · `android` · `home` · `video-camera` · `Camera`

