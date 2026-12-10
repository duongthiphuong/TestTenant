# Báo cáo Smoke Test · UI Tablet/Mobile · Săn lỗi 500 — CongDuc

- **Môi trường:** `https://congduc-qc.qchub.vn/` (Product QC)
- **Ngày chạy:** 2026-12-09
- **Phạm vi:** 36 tuyến chính (9 Public + 1 CTV + 26 Admin Merit & CMS) · 6 viewport Tablet/Mobile (`1024×1366`, `820×1180`, `800×1280`, `768×1024`, `390×844`, `360×740`) · 11 bài Tin tức · 200+ probe query/ID/form.
- **Tài liệu đối chiếu:** `projects/CongDuc/defects/BUG-LIST.md` (`L-00`–`L-59`).

---

## 1. Kết quả Smoke Test (36 tuyến chính)

- **36/36 tuyến chính trả về HTTP 200**, không có `pageerror` hay lỗi console/sub-request 4xx/5xx khi tải mặc định:
  - **Public (9/9 PASS):** `/`, `/cong-duc`, `/bang-vang`, `/cong-khai-thu-chi`, `/tin-tuc`, `/lien-he`, `/di-tich`, `/ban-do`, `/tim-kiem?query=Tam%20Thanh`
  - **CTV (1/1 PASS):** `/tiep-nhan-cong-duc`
  - **Admin Merit & CMS (26/26 PASS):** toàn bộ 21 màn Merit/CongDuc + 4 màn ContentItems + Edit/Detail mẫu.
- **Ghi nhận đối chiếu bug cũ:**
  - `L-15` (Toggle hiển thị Bảng vàng báo 500): **đã trả HTTP 200** (`POST /Admin/Merit/CongDuc/BangVang/Toggle` → `{"ok":true,"onBoard":true}`) — cần QA verify để đóng ticket.
  - `L-37` (Menu chính Public rớt 2 dòng ở `800×1280`): **đã chuyển sang nút hamburger** (`shots/tablet800__public-home.png`) — cần QA verify để đóng ticket.
  - `L-00` (Mobile `/Login` tiêu đề bị che): **VẪN CÒN**, hơn nữa đang hiển thị tiếng Anh «Log in» bị banner che nửa trên (`shots/iphone390__login.png`).

---

## 2. Lỗi HTTP 500 (Mới phát hiện & Xác nhận lại)

### 2.1. [MỚI] Lọc ngày `toDate=9999-12-31` trên Quản lý công đức gây HTTP 500
- **URL tái hiện:** `GET https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/CongDuc?toDate=9999-12-31` (và `fromDate=0001-01-01&toDate=9999-12-31`)
- **Kết quả:** Trả về **HTTP 500** (`Hệ thống đang gặp sự cố · Hệ thống Công đức số`).
- **Phân tích nguyên nhân:** Nhiều khả năng backend xử lý lọc «đến hết ngày» bằng `toDate.AddDays(1)` hoặc cộng bù múi giờ `+7h` trên `DateTime.MaxValue` (`9999-12-31`) gây `ArgumentOutOfRangeException`. Các màn khác (`Thu`, `Chi`, `BangVang`, `BaoCao`, `DoiSoatKet`) không bị — chỉ riêng `/Admin/Merit/CongDuc/CongDuc` bị.
- **Liên quan:** `L-52` (bộ lọc ngày chưa validate chặn biên & thứ tự ngày).

### 2.2. [XÁC NHẬN L-57] 3/11 bài Tin tức trên Product đang trả HTTP 500 khi mở xem
- Các bài sau trên `/tin-tuc` đều trả **HTTP 500** (`Hệ thống đang gặp sự cố`):
  1. `Khai mạc Lễ hội chùa Tam Thanh – Tam Giáo xuân Bính Ngọ 2026` — `/tin-tuc/chi-tiet/41spjx4zfc8ctzvey5vyyejndy`
  2. `Thông báo: Bảo đảm an ninh trật tự phục vụ mùa lễ hội đầu xuân` — `/tin-tuc/chi-tiet/492nnfzwa4mz7sx16y4bnd8jn8`
  3. `Thông báo: Giờ mở cửa và quy định khi vào chiêm bái di tích` — `/tin-tuc/chi-tiet/4v7mn2w71j479ztwwwh0w0rfdf`
- 8 bài còn lại trả HTTP 200 bình thường (khớp mô tả `L-57`: bài có bình luận đã duyệt bị crash template/server khi render).

### 2.3. Các luồng khác đã rà soát (KHÔNG bị 500)
- **Malformed/Non-existent ID** trên 18 tuyến Edit/Detail Admin & Public → trả 404/302 an toàn, không 500.
- **Query fuzz** (`page=-1/0/999999999999/abc`, `pageSize=0/-5`, `fromDate=invalid`, `keyword='"<script>%_\`, `year=-1/month=99`) trên 21 màn Admin & Public → không 500.
- **Public `/cong-duc` API** (`POST /tiep-nhan-cong-duc/cong-duc/create`) với số tiền tràn (`999999999999999999`), âm (`-50000`), tên 2000 ký tự, SĐT 500 ký tự → **server đã trả HTTP 400** kèm thông báo lỗi tiếng Việt rõ ràng (chỉ thiếu validate phía client như `L-30`).
- **Admin `Ghi nhận công đức` (`/Admin/Merit/CongDuc/CongDuc/Save`)** với chuỗi 2500 ký tự → không 500 (trả HTTP 200 kèm validation, không tạo bản ghi rác).

---

## 3. Lỗi UI bị che / cắt / chồng lấn trên Tablet & Mobile (Mới phát hiện)

### 3.1. [MỚI · MỞ RỘNG L-59] Hệ thống Admin Merit bị cắt nút thao tác & chồng chữ cột trên iPad Pro 13 (`1024×1366`) — 5 màn bị cùng nguyên nhân!
Khi mở trên **iPad Pro 13 dọc (`1024×1366`)**, thanh sidebar trái vẫn mở rộng cố định trong khi bảng bên phải nằm trong `section.cd-panel` (`overflow: hidden`) không có cuộn ngang hoặc breakpoint thích ứng ở `1024px`. Ngoài `Loại hiện vật` đã log ở `L-59`, phát hiện thêm **4 màn nữa bị cắt nút / đè cột nghiêm trọng**:

| # | Màn hình | URL | Chi tiết lỗi UI bị che / cắt | Ảnh bằng chứng |
|---|---|---|---|---|
| 1 | **Quản lý thu** *(MỚI)* | `/Admin/Merit/CongDuc/Thu` | Tiêu đề cột `PHIẾU / NỘI DUNG` đè lên `QUỸ`; badge `Quỹ tiền mặt` đè lên mã phiếu `PT-CD-...`; nút `Khóa` bị cắt nửa (`Khó`), nút `Xóa` bị cắt mất 100% (`cutPx: 119px`) | `shots/ipadPro13P__quan-ly-thu.png` |
| 2 | **Quản lý chi** *(MỚI)* | `/Admin/Merit/CongDuc/Chi` | Tiêu đề `NỘI DUNG` đè lên `DANH MỤC`; badge danh mục đè lên chữ nội dung chi; **toàn bộ cột nút thao tác (`Duyệt`, `Mở khóa`, `Xóa`) bị cắt mất 100%** (`cutPx: 167px`) | `shots/ipadPro13P__quan-ly-chi.png` |
| 3 | **Điểm tiếp nhận** *(MỚI)* | `/Admin/Merit/CongDuc/DiemTiepNhan` | Nút `Sao chép liên kết` bị cắt chữ (`Sao chép l`, `cutPx: 47px`), nút `Xóa` bị cắt mất 100% (`cutPx: 97px`) | `shots/ipadPro13P__iem-tiep-nhan.png` |
| 4 | **Bảng vàng công đức** *(MỚI)* | `/Admin/Merit/CongDuc/BangVang` | Tiêu đề cột `HIỂN THỊ` bị cắt thành `HIỂN TH`, mép phải các công tắc toggle bị cắt sát khung | `shots/ipadPro13P__bang-vang-cong-uc.png` |
| 5 | **Loại hiện vật** *(L-59)* | `/Admin/Merit/CongDuc/HienVat` | Xác nhận lại `L-59`: từ cột `GIÁ TRỊ` trở sang phải (gồm `TRẠNG THÁI` và các nút thao tác) bị cắt hoàn toàn | `shots/ipadPro13P_panel__LoaiHienVat.png` |

> **Khuyến nghị log bug:** Nên cập nhật/gộp chung vào `L-59` (hoặc mở ticket mở rộng) để Dev vá đồng bộ CSS layout bảng `.cd-panel` ở breakpoint `1024px` (tự thu gọn sidebar hoặc bật `overflow-x: auto` + không để cột overlap).

### 3.2. [MỚI] Mobile 360px (`360×740`, Android) — Mất hoàn toàn icon Tài khoản / Đăng xuất trên thanh header Admin (toàn bộ 26 màn Admin)
- **Tái hiện:** Mở bất kỳ màn Quản trị nào (`/Admin/Merit/CongDuc/...`) ở độ rộng `360×740`.
- **Thực tế:** Cụm topbar bên phải (Ngôn ngữ `Tiếng Việt`, Cài đặt, Xem trang) quá rộng nên đẩy nút tài khoản (`button#navbarDropdown`) ra ngoài khung màn hình (`left: 355px`, `right: 387px` trên viewport `360px`, bị cắt `27px`). Người dùng Android 360px không thể nhìn thấy hay bấm mở menu tài khoản / đăng xuất.
- **Ảnh bằng chứng:** `shots/android360__tong-quan-cong-uc.png`

### 3.3. [XÁC NHẬN L-00 + MỚI] Trang `/Login` trên Mobile (`390×844`) — Tiêu đề bị banner che nửa trên & vẫn hiện tiếng Anh «Log in»
- **Tái hiện:** Mở `https://congduc-qc.qchub.vn/Login` ở `390×844`.
- **Thực tế:** Tiêu đề hiển thị tiếng Anh `Log in` (thay vì tiếng Việt) và phần trên chữ vẫn bị vùng banner màu đỏ đun che lấp (`L-00` chưa hết hẳn).
- **Ảnh bằng chứng:** `shots/iphone390__login.png`

### 3.4. Ghi nhận thêm (Mức độ thấp / cần lưu ý)
- **Các mục Nội dung (`/Admin/Contents/ContentItems`) ở `1024×1366`:** Các badge metadata (`NewsArticle`, `Đã phát hành`, `Bản nháp`, `1 ngày trước`) bị bóp hẹp (`clientW: 37px` vs `scrollW: 92–100px`) làm cắt chữ.
- **CTV `/tiep-nhan-cong-duc` trên Mobile (`390×844`, `360×740`):** Layout không tràn ngang, nhưng thanh footer cố định `ĐIỂM ĐÃ CHỌN / Bắt đầu tiếp nhận` khá cao (~120px) che phần thẻ điểm tiếp nhận phía dưới khi cuộn — cần đảm bảo `padding-bottom` của danh sách đủ lớn để thẻ cuối không bị che nút chọn.
