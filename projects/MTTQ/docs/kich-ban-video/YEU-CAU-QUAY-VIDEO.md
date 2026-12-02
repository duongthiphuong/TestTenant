# Yêu cầu khi quay video hướng dẫn — MTTQ

Chốt với QA ngày: **2026-12-02**  
File này **thắng** mặc định skill `hdsd-video` khi lệch.  
Đang theo: quyết định QA «mỗi màn 1 clip; hồ sơ kiến nghị **một clip dài**, không chia nhỏ».

## 1. Danh sách video

| # | Tên clip | File xuất | Menu / route | Phạm vi demo | Không demo |
|---|---|---|---|---|---|
| 1 | Hồ sơ kiến nghị | `Huong-dan-ho-so-kien-nghi-v1.mp4` | `/admin/Petitions` | **Một clip dài:** tạo hồ sơ → đi các bước xử lý chính trên admin → nhập kết quả → công khai hồ sơ → công khai kết quả (`D-35`) | Không demo dân gửi KN; không rẽ nhánh Trả lại / Trung ương trừ khi QA bổ sung |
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

## 4. Luật chuột / sync thoại / gõ

- Overlay chuột: **có** — icon rõ + ripple click (`K-09`)
- Nói ↔ thao tác đồng bộ; chuột **đi tới** đúng control đang nhắc (`K-07`)
- Di chuyển chuột **từ từ vừa phải** (~450–700 ms/chặng) — không teleport, không lê quá chậm (`K-22`)
- Ô text đang demo: **gõ từng ký tự** nhìn thấy trên hình — cấm `fill()` (`K-23`)
- Thông số kỹ thuật: theo mặc định kho `hdsd-video` / `record-defaults.md` (1920×1080 · 30 fps)

## 5. Data trên hình + cleanup

- Nguồn data: `docs/kich-ban-video/data/`
- Cấm trên hình: tiền tố **`QA-AUTOTEST`**, email/SĐT/mật khẩu thật, tên tài khoản test kiểu `QA-AT-*` nếu có thể tránh (dùng tên demo HDSD)
- Cleanup sau quay: hồ sơ / báo cáo / user demo tạo trong clip → **xóa mềm hoặc xóa** sau khi có take đạt; tick «đã xóa/thu hồi» + Lọc nếu UI có (`D-01`/`D-02`)

## 6. Tải file / app ngoài trong clip

- [x] Cấm tải / mở file ngoài — chỉ rê chuột tới Sao chép / tải / Xuất nếu nhắc (`K-20`)
- [ ] Cho phép: không
