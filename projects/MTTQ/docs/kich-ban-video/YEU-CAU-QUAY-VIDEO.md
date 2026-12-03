# Yêu cầu khi quay video hướng dẫn — MTTQ

Chốt với QA ngày: **2026-12-02** · bổ sung feedback độ sâu **2026-12-03** (lần 3)  
File này **thắng** mặc định skill `hdsd-video` khi lệch.  
**QA 2026-12-03 tối — chia 2 phần Hồ sơ kiến nghị** (thắng «một clip dài» trước đó):  
- **Phần 1** ổn mới làm phần 2; ghép sau khi cả hai đạt.  
- Phần 1: mục đích → list/tìm/lọc → Thêm thủ công từng trường → Lưu → trang chi tiết có mã.  
- Phần 2: sửa/CK/phối hợp → luồng chuyển → nhập KQ → Công khai hồ sơ → Công khai kết quả.  
**Nhịp:** chuột tới + giữa màn rồi nói; dropdown/chip **nhìn thấy giá trị**; ô gõ không đọc lại; không im > 3s; **pad silence đủ để tiếng không chạy trước hình** (lệch A/V từ Lưu trở đi = FAIL).

## 1. Danh sách video

| # | Tên clip | File xuất | Menu / route | Phạm vi demo | Không demo |
|---|---|---|---|---|---|
| 1a | Hồ sơ kiến nghị — phần 1 | `Huong-dan-ho-so-kien-nghi-phan-1.mp4` | `/admin/Petitions` · CreateManual | Mục đích → list (tìm/lọc) → Thêm thủ công đủ trường → Lưu → chi tiết có mã | Không demo luồng chuyển / CK |
| 1b | Hồ sơ kiến nghị — phần 2 | `Huong-dan-ho-so-kien-nghi-phan-2.mp4` | Chi tiết hồ sơ | Sửa · phối hợp · chuyển → KQ → CK hồ sơ → CK kết quả (`D-35`) | Chỉ sau khi phần 1 QA đạt |
| 2 | Lập báo cáo | `Huong-dan-bao-cao-v1.mp4` | Màn Báo cáo (admin) | Lập báo cáo → gửi phê duyệt (một clip) | Không bắt buộc chờ HĐND duyệt xong trên hình trừ khi QA yêu cầu thêm |
| 3 | Quản trị tài khoản | `Huong-dan-tai-khoan-v1.mp4` | `/admin/Identity/Users` (và Roles nếu cần chỉ) | Tạo / sửa user + gán vai trò (một clip) | Không demo xóa hàng loạt; không hiện mật khẩu trên hình |

Thứ tự quay khi `both`: **1 → 2 → 3**.

## 2. Tài khoản / vai quay

| Alias | Vai trên hình | Ghi chú |
|---|---|---|
| `admin` | `ADMIN_SUPER` | Demo đủ đường hồ sơ bằng admin (đã đo được đi hết bước). Credential chỉ trong `account.md` |

Có thể bổ sung alias đơn vị khi clip báo cáo / tài khoản cần đúng vai — ghi rõ trước khi quay.

## 3. Giọng + tốc độ (nếu TTS)

- Giọng: **Thùy Trang** (mặc định kho)
- Tốc độ: **1.0**
- Confirm: nhãn UI + nghe câu mẫu → `speakerConfirm` trong `status.json`

## 4. Luật chuột / sync thoại / gõ / nhịp / độ sâu

- Overlay chuột: **có** — icon đủ lớn + ripple; **ẩn cursor OS** (`K-09`)
- Nói ↔ thao tác đồng bộ; chuột **đi tới** đúng control đang nhắc (`K-07`)
- Di chuyển chuột **từ từ vừa phải** (~450–700 ms/chặng) — không teleport, không lê quá chậm (`K-22`)
- Ô text đang demo: **gõ từng ký tự** nhìn thấy trên hình — cấm `fill()` (`K-23`)
- Nhịp: giữ màn hết audio; không tua/cắt chờ; **không qua loa** — `K-24` (feedback 2026-12-03 lần 2–3)
- Chuột **tới trước** thoại; vùng giới thiệu **giữa màn** (scroll); form L→R — `K-07` · `K-26`
- Độ sâu kịch bản: bắt buộc `S-07`/`S-08` / `do-sau-gioi-thieu.md`; chưa duyệt + PASS độ sâu → không quay — `K-25`
- Kịch bản Hồ sơ kiến nghị hiện tại: **v4 chờ duyệt** — không quay take cũ v3
- Thông số kỹ thuật: theo mặc định kho `hdsd-video` / `record-defaults.md` (1920×1080 · 30 fps)

## 5. Data trên hình + cleanup

- Nguồn data: `docs/kich-ban-video/data/`
- Cấm trên hình: tiền tố **`QA-AUTOTEST`**, email/SĐT/mật khẩu thật, tên tài khoản test kiểu `QA-AT-*` nếu có thể tránh (dùng tên demo HDSD)
- Cleanup sau quay: hồ sơ / báo cáo / user demo tạo trong clip → **xóa mềm hoặc xóa** sau khi có take đạt; tick «đã xóa/thu hồi» + Lọc nếu UI có (`D-01`/`D-02`)

## 6. Tải file / app ngoài trong clip

- [x] Cấm tải / mở file ngoài — chỉ rê chuột tới Sao chép / tải / Xuất nếu nhắc (`K-20`)
- [ ] Cho phép: không
