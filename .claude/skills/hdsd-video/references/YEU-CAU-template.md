# Template `YEU-CAU-QUAY-VIDEO.md`

```markdown
# Yêu cầu khi quay video hướng dẫn — <DuAn>

Chốt với QA ngày: ____-__-__  
File này **thắng** mặc định skill `hdsd-video` khi lệch.

## 1. Danh sách video

| # | Tên clip | File xuất | Menu / route | Phạm vi demo | Không demo |
|---|---|---|---|---|---|
| 1 | | `Huong-dan-<ten>-v1.mp4` | | | |
| 2 | | | | | |

Thứ tự quay khi `both`: ____

## 2. Tài khoản / vai quay

| Alias | Vai trên hình | Ghi chú |
|---|---|---|
| | | Credential chỉ trong `account.md` |

## 3. Giọng + tốc độ (nếu TTS)

- Giọng: ________ (mặc định kho: Thùy Trang)
- Tốc độ: ________ (vd 1.0)
- Cách confirm: đọc nhãn UI + nghe câu mẫu cố định → ghi `speakerConfirm` trong `status.json`

## 4. Luật chuột / sync thoại / gõ / nhịp / độ sâu

- Overlay chuột: **có** (icon đủ lớn + ripple); **ẩn cursor OS** — `K-09`
- Nói ↔ thao tác đồng bộ; chuột chỉ đúng chỗ đang giới thiệu — `K-07`
- Tốc độ chuột: từ từ vừa phải (~450–700 ms/chặng), không teleport / không quá chậm — `K-22`
- Textbox demo: gõ từng ký tự trên hình, không `fill()` — `K-23`
- Nhịp: giữ màn hết audio; không tua/cắt chờ — `K-24`
- Độ sâu kịch bản: bắt buộc theo `hdsd-kich-ban` `S-07` / `do-sau-gioi-thieu.md`; chưa PASS → không quay — `K-25`
- Thông số lệch mặc định kho (nếu có): độ phân giải / fps / timeout / delay gõ / pause — ghi tại đây

## 5. Data trên hình + cleanup

- Nguồn data: `data/` / fixture …
- Cấm trên hình: `QA-AUTOTEST` / … (liệt kê)
- Cleanup sau quay: có / không · cách verify

## 6. Tải file / app ngoài trong clip

- [ ] Cấm tải / mở file ngoài — chỉ rê chuột tới Sao chép / tải (`K-20`)
- [ ] Cho phép: ________
```
