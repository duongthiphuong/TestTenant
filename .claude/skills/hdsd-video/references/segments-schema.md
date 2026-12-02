# Schema `segments-<ten>.json`

Mảng các đoạn thoại. Field bắt buộc đánh ★.

| Field | Bắt buộc | Kiểu | Mô tả |
|---|---|---|---|
| `id` ★ | có | string | Mã đoạn ổn định (`01`, `A1`…) — dùng làm key hash/`status.json` |
| `text` ★ | có | string | Lời thoại TTS (tiếng Việt có dấu) |
| `voice` | không | string | Mặc định theo YEU-CAU / kho (Thùy Trang) |
| `speed` | không | number | Tốc độ TTS; mặc định YEU-CAU hoặc **1.0** |
| `pauseAfterMs` | không | number | Nghỉ sau hết audio đoạn trước khi sang đoạn sau (ms) |
| `note` | không | string | Ghi chú producer (không đọc thành tiếng) |

## Ví dụ ngắn

```json
[
  {
    "id": "01",
    "text": "Sau đây là video hướng dẫn người dùng sử dụng chức năng ví dụ trên hệ thống.",
    "voice": "Thùy Trang",
    "speed": 1.0,
    "pauseAfterMs": 400,
    "note": "Cảnh mở đầu — warmup đã cắt khi mux"
  },
  {
    "id": "02",
    "text": "Người dùng chọn mục cần thao tác trên menu.",
    "pauseAfterMs": 300
  }
]
```

Hash segment (`status.json`): chuỗi ổn định `id|text|voice|speed` (bỏ `note` / `pauseAfterMs`). Đã chốt 2026-12-02.
