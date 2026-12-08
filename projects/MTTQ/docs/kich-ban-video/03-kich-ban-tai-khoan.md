# Kịch bản quay HDSD — Quản trị tài khoản (MTTQ)

> **Nguồn:** Chức năng **Quản lý danh tính → Người dùng** (`/admin/Identity/Users`)  
> **Trạng thái:** Đã quay silent — `docs/kich-ban-video/output/Huong-dan-tai-khoan-v1.mp4` (user tự ghép VO)  


> **Hình thức:** **1 video dài**  
> **Thời lượng dự kiến:** ~6–8 phút  
> **Giọng:** **Voice-over AI — Thùy Trang** ([EverAI Text-to-Speech](https://www.everai.vn/text-to-speech))  
> **Đối tượng xem:** Cán bộ quản trị dùng trang quản trị  
> **Alias quay:** `admin`  
> **File xuất:** `Huong-dan-tai-khoan-v1.mp4`

---

## Quyết định đã chốt

| # | Nội dung | Chốt |
|---|---|---|
| 1 | Độ dài | **1 video dài** |
| 2 | Phạm vi demo | **Tạo user → gán vai → gán đơn vị → Lưu → tìm lại → Hành động (giới thiệu) → Sửa ngắn → Lưu** |
| 3 | Vai gán trên hình | **Ban Dân chủ tỉnh** (`BAN_DAN_CHU_TINH`) — nói tiếng Việt trên thoại; không gán `ADMIN_*` / `ADMIN_SUPER`; không đọc mã kiểu VIEWER |
| 4 | Menu Hành động | **Mở menu, giới thiệu các mục**; **chỉ demo Sửa** — không click Xóa / Quyền / Khóa / Đặt mật khẩu… |
| 5 | Demo Xóa / Khóa hàng loạt / Nhập / Xuất | **Không** |
| 6 | Hiện / đọc mật khẩu trên hình | **Không** |
| 7 | Bộ lọc trên danh sách | **Demo lọc thật** (mở dropdown → chọn giá trị → Lọc → đối chiếu) |
| 8 | Giọng | **EverAI — Thùy Trang**; chuột **đồng bộ tuyệt đối** với lời |

---

## Quy tắc quay (bắt buộc)

1. **Lời nói đến đâu — chuột thao tác đến đó.** Không nói một việc mà chuột đang làm việc khác. Không thao tác trước/sau lời quá sớm hoặc quá muộn.
2. **Cách làm:** dùng giọng AI → khi quay, phát voice-over (hoặc cắt theo từng câu) và di chuột **theo nhịp lời**. Mỗi câu thoại = đúng một thao tác (hoặc pause nhìn kết quả).
3. **Màn có lọc:** phải **mở hết từng dropdown** dùng trong demo, **chọn 1 giá trị thật**, bấm **Lọc thật**, rồi **đối chiếu kết quả** trên danh sách trước khi sang bước khác.
4. Không skip dropdown; không chỉ hover mà không chọn (trừ **Nhập / Xuất** và các mục trong **Hành động** ngoài **Sửa** — chỉ rê/chỉ chuột, không click).
5. Sau **Lọc**: pause 1–2 giây nhìn bảng, thoại giải thích kết quả.
6. Ô **Mật khẩu**: gõ thật nhưng **không đọc chuỗi**, không phóng to ô.
7. Ô text đang demo: **gõ từng ký tự** nhìn thấy trên hình.

---

## A. Chuẩn bị trước khi quay

| Hạng mục | Chi tiết |
|---|---|
| Tài khoản | **1 account `admin`** (có quyền Quản lý danh tính / Người dùng) |
| Dữ liệu lọc | Danh sách Người dùng có vài bản; có ít nhất 1 user có **vai** và **đơn vị** để lọc ra được |
| Data tạo | User demo chưa tồn tại: tên đăng nhập `nguyenvana` |
| Vai / đơn vị | Biết trước sẽ tick **Ban Dân chủ tỉnh** (`BAN_DAN_CHU_TINH`); biết **1 đơn vị tổ chức** có trên list UAT |
| Môi trường | Zoom ~100–125%; tắt notification; Full HD |
| Âm thanh | EverAI TTS — giọng **Thùy Trang**; render theo cột Thoại đã chốt (chia theo cảnh/câu nếu cần) |
| Cleanup sau quay | Xóa / vô hiệu user demo `nguyenvana` (`D-01`) |

### Giá trị form tạo (đã probe UI)

| # | Nhãn UI | Bắt buộc | Giá trị quay | Ghi chú |
|---|---|---|---|---|
| A | Tên đăng nhập | Có | `nguyenvana` | Giống dữ liệu thật; không dùng `QA-AT-*` |
| B | Tên | Không | `Văn A` | — |
| C | Họ | Không | `Nguyễn` | — |
| D | Mật khẩu | Có | *(gõ, không đọc)* | Không hiện/đọc mật khẩu |
| E | Địa chỉ email | Có | `nguyenvana@example.com` | — |
| F | Địa chỉ | Không | `Phường Thục Phán, Cao Bằng` | Không đọc lại chuỗi dài |
| G | Số điện thoại | Không | `0912000111` | Sửa sau thành `0912000222` |
| H | Tích cực | Không | **Bật** | — |
| I | Khóa tài khoản | Không | **Tắt** | Không demo khóa |
| J | Email đã xác nhận | Không | **Bật** | Tránh chặn đăng nhập demo |
| K | Số điện thoại đã xác nhận | Không | **Tắt** | — |
| L | Bắt buộc đổi mật khẩu lần đăng nhập tiếp theo | Không | **Tắt** | — |
| M | Vai trò | — | **Ban Dân chủ tỉnh** (`BAN_DAN_CHU_TINH`) | Thoại đọc tiếng Việt, không đánh vần mã |
| N | Đơn vị | — | **Bộ Chỉ huy Quân sự tỉnh** | Đã chốt theo chỉnh kịch bản |

Nút form: **Hủy bỏ** · **Lưu**.

---

## B. Cấu trúc video (1 file)

| Cảnh | Nội dung | Thời lượng (ước) |
|---|---|---|
| 0 | Intro | ~20s |
| 1 | Mở danh sách Người dùng | ~40s |
| 2 | Nút tạo / Nhập / Xuất | ~30s |
| 3 | Bộ lọc thật + đối chiếu kết quả | ~1.5–2 phút |
| 4 | Tạo người dùng — tab Thông tin | ~2–2.5 phút |
| 5 | Gán vai trò + đơn vị + Lưu | ~1.5 phút |
| 6 | Tìm lại trên danh sách | ~40s |
| 7 | Hành động (giới thiệu) + Sửa ngắn | ~1–1.2 phút |
| 8 | Outro | ~25s |

---

## C. Kịch bản chi tiết — từng nhịp (thoại ↔ chuột)

> Cột **Chuột** phải xảy ra **đúng lúc** câu thoại tương ứng đang được đọc.

### CẢNH 0 — Intro (~20s)

| # | Thoại (AI) | Chuột / màn hình |
|---|---|---|
| 0.1 | Xin chào. Video này hướng dẫn quản trị tài khoản trên hệ thống Lắng nghe dân nói. | Logo / trang đăng nhập (tĩnh hoặc fade-in) |
| 0.2 | Bạn sẽ biết cách mở danh sách người dùng, lọc tài khoản, tạo tài khoản mới, gán vai trò và đơn vị, rồi sửa lại thông tin trên danh sách. | Giữ màn intro / chuyển nhẹ sang form đăng nhập hoặc dashboard |

---

### CẢNH 1 — Mở danh sách Người dùng (~40s)

| # | Thoại (AI) | Chuột |
|---|---|---|
| 1.1 | Sau khi đăng nhập trang quản trị… | Đang ở dashboard; chuột nghỉ giữa màn |
| 1.2 | …nhìn cột menu bên trái, mở Quản lý danh tính và chọn Người dùng. | Di chuột menu trái → mở **Quản lý danh tính** → click **Người dùng** |
| 1.3 | Đây là danh sách tài khoản đang quản lý trên hệ thống. | Pause trên lưới; chuột quét nhẹ vùng danh sách (không click) |

---

### CẢNH 2 — Nút tạo / Nhập / Xuất (~30s)

| # | Thoại (AI) | Chuột |
|---|---|---|
| 2.1 | Góc trên có nút Tạo người dùng mới để thêm tài khoản. | Chuột chỉ / rê tới **Tạo người dùng mới** (chưa click) |
| 2.2 | Bên cạnh còn nút Nhập và Xuất khi cần đưa dữ liệu hàng loạt. | Rê **Nhập** → rê **Xuất** — **không click** |

---

### CẢNH 3 — Bộ lọc thật + đối chiếu (~1.5–2 phút)

**Luật cảnh này:** mở **từng** dropdown dùng trong demo → chọn **1 giá trị thật** → bấm **Lọc** → **đọc kết quả có khớp không**.

> Giá trị mẫu dưới đây dùng khi quay; nếu môi trường khác thì chọn giá trị **có thật trên UI**. Ưu tiên lọc theo **Vai trò = Ban Dân chủ tỉnh** (`BAN_DAN_CHU_TINH`) để đối chiếu rõ; thoại đọc tiếng Việt.

| # | Thoại (AI) | Chuột |
|---|---|---|
| 3.1 | Để tìm nhanh, dùng vùng lọc phía trên danh sách. | Chuột chỉ vùng **lọc / tìm** |
| 3.2 | Trước hết, mở ô Vai trò và chọn một vai — ví dụ Ban Dân chủ tỉnh. | Click dropdown **Vai trò** → chọn **Ban Dân chủ tỉnh** / `BAN_DAN_CHU_TINH` → đóng dropdown |
| 3.6 | Sau khi lọc, nhìn danh sách: các dòng hiện ra phải đúng vai vừa chọn. Như vậy bộ lọc đang hoạt động đúng. *(Nếu lệch: nói rõ dòng nào lệch tiêu chí.)* | Chuột **chậm** chỉ cột Vai trò trên **từng dòng** kết quả (không click vội) |
| 3.7 | Muốn về danh sách mặc định, xóa bộ lọc. | Click **Xóa bộ lọc** / clear → đợi danh sách về mặc định |

---

### CẢNH 4 — Tạo người dùng: tab Thông tin (~2–2.5 phút)

| # | Thoại (AI) | Chuột |
|---|---|---|
| 4.1 | Bấm Tạo người dùng mới để mở form thêm tài khoản. | Click **Tạo người dùng mới** → đợi form/modal |
| 4.2 | Form tạo có ba mục: Thông tin người dùng, Vai trò và Đơn vị. Bắt đầu từ Thông tin người dùng. | Chuột chỉ 3 tab → giữ tab **Thông tin người dùng** giữa khung |
| 4.3 | Ô Tên đăng nhập là trường bắt buộc — đây là tài khoản dùng để đăng nhập. Đang nhập tên đăng nhập demo. | Click **Tên đăng nhập** → gõ từng ký tự `nguyenvana` → giữ ô |
| 4.4 | Ô Tên không bắt buộc. Đang nhập Văn A. | Click **Tên** → gõ `Văn A` |
| 4.5 | Ô Họ không bắt buộc. Đang nhập Nguyễn. | Click **Họ** → gõ `Nguyễn` |
| 4.6 | Ô Mật khẩu là trường bắt buộc để đăng nhập lần đầu. Đang nhập mật khẩu. | Click **Mật khẩu** → gõ chậm · **không đọc chuỗi** · không phóng to ô |
| 4.7 | Ô Địa chỉ email là trường bắt buộc. Đang nhập email demo. | Click **Email** → gõ `nguyenvana@example.com` |
| 4.8 | Ô Địa chỉ không bắt buộc. Đang nhập địa chỉ. | Click **Địa chỉ** → gõ địa chỉ demo (không đọc lại chuỗi) |
| 4.9 | Ô Số điện thoại không bắt buộc, dùng để liên hệ. Đang nhập số điện thoại demo. | Click **Số điện thoại** → gõ `0912000111` |
| 4.10 | Các tùy chọn phía dưới: để Tích cực và Email đã xác nhận ở trạng thái bật; không khóa tài khoản; không bắt buộc đổi mật khẩu lần sau; không tick xác nhận số điện thoại. | Scroll tới nhóm checkbox → tick/untick đúng trạng thái vừa nói → pause |

---

### CẢNH 5 — Gán vai trò + đơn vị + Lưu (~1.5 phút)

| # | Thoại (AI) | Chuột |
|---|---|---|
| 5.1 | Chuyển sang mục Vai trò để gán quyền làm việc cho tài khoản. | Click tab **Vai trò** → đợi list hiện |
| 5.2 | Danh sách vai trò cho biết tài khoản thuộc nhóm nào trên hệ thống. Đang chọn Ban Dân chủ tỉnh — phù hợp tài khoản làm việc ở khối Ban Dân chủ cấp tỉnh. | Scroll list → click checkbox **Ban Dân chủ tỉnh** / `BAN_DAN_CHU_TINH` → giữ nhãn nhìn thấy |
| 5.3 | Chuyển sang mục Đơn vị để gắn tài khoản với đơn vị tổ chức. | Click tab **Đơn vị** |
| 5.4 | Đơn vị tổ chức cho biết phạm vi dữ liệu người dùng nhìn thấy. | Tick checkbox **Bộ Chỉ huy Quân sự tỉnh** |
| 5.5 | Đã điền đủ thông tin cần thiết. Bấm Lưu để tạo tài khoản. | Click **Lưu** → đợi đóng form / toast thành công |

---

### CẢNH 6 — Tìm lại trên danh sách (~40s)

| # | Thoại (AI) | Chuột |
|---|---|---|
| 6.1 | Tài khoản đã có trên danh sách. Đang tìm đúng tên đăng nhập vừa tạo. | Click ô tìm/lọc **Tên đăng nhập** → gõ `nguyenvana` |
| 6.2 | Dòng tài khoản hiện tên đăng nhập và vai trò đã gán. | Chuột chỉ dòng kết quả giữa khung — pause nhìn cột tên / vai |

---

### CẢNH 7 — Hành động + Sửa thông tin ngắn (~1–1.2 phút)

> **Luật cảnh này:** mở menu **Hành động** → **giới thiệu qua** các mục (chỉ rê/chỉ chuột) → **chỉ click Sửa** để demo. Không click Xóa, Quyền, Khóa, Đặt mật khẩu hay mục khác.

| # | Thoại (AI) | Chuột |
|---|---|---|
| 7.1 | Trên mỗi dòng tài khoản có nút Hành động. Bấm Hành động để mở danh sách thao tác với tài khoản đó. | Click **Hành động** trên dòng vừa tìm → đợi menu sổ xuống |
| 7.2 | Trong menu có các mục như Sửa, Quyền, Xóa, Đặt mật khẩu hoặc Khóa tài khoản tùy quyền. Tiếp theo chúng ta chọn Sửa để chỉnh thông tin tài khoản. | Chuột **chậm** chỉ lần lượt các mục trong menu; rồi chuẩn bị chọn **Sửa** |
| 7.3 | Chọn Sửa để mở form chỉnh thông tin đã lưu. | Click **Sửa** → đợi form mở |
| 7.4 | Đang sửa số điện thoại trên form, rồi bấm Lưu để cập nhật thông tin. | Click ô **Số điện thoại** → xóa/gõ `0912000222` → click **Lưu** (không đụng ô mật khẩu) |
| 7.5 | Thông tin đã được cập nhật trên danh sách. | Pause trên list / dòng user sau khi lưu |

---

### CẢNH 8 — Outro (~25s)

| # | Thoại (AI) | Chuột / màn |
|---|---|---|
| 8.1 | Tóm lại: mở Người dùng từ menu Quản lý danh tính; lọc bằng cách chọn điều kiện rồi kiểm tra kết quả; tạo tài khoản ở form ba mục Thông tin, Vai trò và Đơn vị; tìm lại rồi mở Hành động để sửa khi cần. Nếu không thấy nút Tạo hoặc Sửa — hãy liên hệ quản trị hệ thống. Cảm ơn bạn đã theo dõi. | Giữ danh sách Người dùng / fade out |

**Slide tóm tắt (tuỳ chọn):**
1. Menu → Quản lý danh tính → Người dùng  
2. Lọc: chọn dropdown → Lọc → đối chiếu kết quả  
3. Tạo: Thông tin → Vai trò → Đơn vị → Lưu  
4. Tìm lại → **Hành động** (giới thiệu) → **Sửa** → Lưu  

---

## D. Checklist trước khi bấm Record

- [ ] Thoại AI đã render đủ cảnh 0–8 (đúng script đã duyệt)
- [ ] Đã thử nhịp: phát 1 câu → thao tác khớp (không lệch)
- [ ] Đã biết trước giá trị sẽ chọn ở từng dropdown lọc (Vai trò / Đơn vị)
- [ ] User `nguyenvana` **chưa tồn tại** (hoặc đã xóa trước take)
- [x] Đơn vị tạo: **Bộ Chỉ huy Quân sự tỉnh**
- [ ] Cảnh 7: mở **Hành động** → giới thiệu mục → chỉ click **Sửa**
- [ ] Không kế hoạch demo Xóa / Quyền / Khóa / Đặt mật khẩu / Nhập / Xuất / đọc mật khẩu trong take chính
- [ ] Có kế hoạch cleanup user demo sau khi take đạt

---

## E. Chờ duyệt

Trang này = **bản sửa theo format HDSD Báo cáo** (thoại ↔ chuột đồng bộ, lọc thật, 1 clip dài). Sau khi bạn **OK**, mới:
1. Tạo file thoại AI trên EverAI (`https://www.everai.vn/text-to-speech`) — chọn giọng **Thùy Trang**, đúng cột **Thoại**
2. Quay màn hình **theo nhịp thoại** (lời tới đâu chuột tới đó)

