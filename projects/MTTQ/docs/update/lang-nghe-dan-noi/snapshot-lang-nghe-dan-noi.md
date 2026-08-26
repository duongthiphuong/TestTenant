# Snapshot Figma (trích) — Lắng nghe dân nói

> Trích từ `docs/thiet-ke-cong-viec/thiet-ke-cong-viec.md` (kéo 2026-08-26). Bản gốc sinh bằng script.
> Thuộc update MTTQ: thư mục này. Tóm tắt: `LUONG-HE-THONG.md` · delta: `UPDATE.md`.

## Trang — Lắng nghe dân nói

### Luồng gửi kiến nghị

`node-id=312-17` · FRAME · 21 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=312-17)

**Văn bản** (6):

- Luồng Người dân đăng ký và gửi kiến nghị
- Đăng ký Người dân đăng ký tài khoản (Xác minh tài khoản 1 lần bằng SMS OTP)
- Đăng nhập ( Đăng nhập bằng sđt và mật khẩu. Có mục quản lý tài khoản, có phần quản lý các kiến nghị đã gửi)
- Gửi kiến nghị Tự động điền thông tin họ tên, số điện thoại (không được chỉnh sửa), địa chỉ (nếu có) vào form kiến nghị. Cần có tài khoản và khi gửi không cần xác minh OTP
- Theo dõi kiến nghị Theo dõi kiến nghị đã gửi qua phần quản lý kiến nghị cá nhân
- Nhận kết quả kiến nghị ⏎ Nhận kết quả kiến nghị qua thông báo hệ thống, email (Nếu có email)

### Thông tin màn đăng ký

`node-id=316-1138` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=316-1138)

**Văn bản** (1):

- *Họ tên: ⏎ *Số điện thoại: ⏎ Ngày sinh: Email: Địa chỉ: Chi tiết -Xã/ Phường - Tỉnh ⏎ Ảnh đại diện

### Luồng yêu cầu đăng nhập khi gửi kiến nghị

`node-id=316-1031` · FRAME · 30 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=316-1031)

**Văn bản** (11):

- Luồng yêu cầu đăng nhập khi gửi kiến nghị
- Gửi kiến nghị Khi chưa đăng nhập người dân nhấn gửi kiến nghị
- Yêu cầu Đăng nhập (Có mục quản lý tài khoản, có phần quản lý các kiến nghị đã gửi)
- Đăng nhập Đăng nhập bằng số điện thoại và mật khẩu
- Đã có tài khoản
- Chưa có tài khoản
- Đăng ký Người dân đăng ký tài khoản (Xác minh tài khoản 1 lần bằng SMS OTP)
- Gửi kiến nghị Tự động điền thông tin họ tên, số điện thoại (không được chỉnh sửa), địa chỉ (nếu có) vào form kiến nghị. Cần có tài khoản và khi gửi không cần xác minh OTP
- Theo dõi kiến nghị Theo dõi kiến nghị đã gửi qua phần quản lý kiến nghị cá nhân
- Nhận kết quả kiến nghị ⏎ Nhận kết quả kiến nghị qua thông báo hệ thống, email (Nếu có email)
- Tự động đăng nhập

### Cần chỉnh sửa khác

`node-id=316-992` · FRAME · 2 node · [mở trên Figma](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo?node-id=316-992)

**Văn bản** (1):

- ⁃	Phải có cảnh báo phía trên phần gửi phản ảnh kiến nghị. Cảnh báo này sẽ là các quy định về việc gửi phản ánh kiến nghị. (ví dụ: yêu cầu khi đưa thông tin phải đúng sự thật, ghi rõ địa điểm nơi xảy ra vụ việc... ) 	⁃	Báo cáo có phân loại trạng thái: hoàn thành, chưa hoàn thành, đạt tiến độ, chậm tiến độ 	⁃	Kiến nghị ở trạng thái đang xử lý phải nhìn thấy đk đơn vị nào đang xử lý 	⁃	Tạo hồ sơ mẫu đủ tất cả các vấn đề có thể xảy ra, luồng xử lý từ đâu đến đâu. Trong hồ sơ phải có hình ảnh, trong trả lời phải có hình ảnh tài liệu. Cái này liên quan đến việc tạo hồ sơ mẫu để sếp xem, e tạo 1 hồ sơ mà trong đó có dữ liệu trả lời và kết quả bằng hình ảnh (dữ liệu test); có đủ các trường hợp xảy ra (tạo dữ liệu hồ sơ mẫu với đủ các trường hợp), hiện nay các hồ sơ đã import lên chưa chuẩn (không có nội dung trả lời - e có thể xóa sạch đi cũng được)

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
- MTTQ xã xử lý (Có thể thêm đơn vị hỗ trợ)
- MTTQ tỉnh đánh giá kết quả xử lý
- MTTQ xã thu hồi, xử lý lại
- MTTQ xã trả kết quả, công khai kết quả
- Xử lý ngay
- Gửi kết quả xử lý
- HĐND xã phân loại
- UBND xã tiếp nhận xử lý (Có thể thêm đơn vị hỗ trợ)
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
- HĐND xã xử lý (Có thể thêm đơn vị hỗ trợ)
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
- Xử lý lại,  gửi lại kết quả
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
- UBND xã tiếp nhận xử lý (Có thể thêm đơn vị hỗ trợ)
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
- MTTQ tỉnh xử lý (Có thể thêm đơn vị hỗ trợ)
- MTTQ tỉnh trả kết quả, công khai kết quả
- Xử lý ngay
- HĐND tỉnh phân loại
- UBND tỉnh tiếp nhận
- Sở ban ngành xử lý chính (Có thể thêm các đơn vị khác hỗ trợ)
- HĐND tỉnh xử lý (Có thể thêm đơn vị hỗ trợ)
- HĐND tỉnh trả kết quả, công khai kết quả
- Xử lý ngay
- HĐND tỉnh trả kết quả, công khai kết quả
- UBND tỉnh đánh giá kết quả xử lý
- UBND tỉnh xử lý (Có thể thêm đơn vị hỗ trợ)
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
- Sở ban ngành xử lý chính (Có thể thêm các đơn vị khác hỗ trợ)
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


---

